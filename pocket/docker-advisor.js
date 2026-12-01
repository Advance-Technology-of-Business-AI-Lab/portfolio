"use strict";

(() => {
    const {GIB, MODEL_BACKENDS, MODEL_CATALOG, weightGiB, memoryEstimate, memoryBudget, parameterCeiling} = window.pocketModelEstimates;
    const element = (name) => document.getElementById(`docker-${name}`);
    const form = element("form");
    const ram = element("ram");
    const backend = element("backend");
    const quant = element("quant");
    const kv = element("kv");
    const size = element("size");
    const bitsInput = element("bits");
    const candidates = element("candidates");
    const onnxFiles = element("onnx-folder");
    const ggufFiles = element("gguf-files");
    let selected = null;
    let localProfile = null;
    let fileSelection = 0;

    const gib = (amount) => `${amount.toFixed(2)} GiB`;
    const difference = (amount) => amount > 0 && amount < 0.005 ? "<0.01 GiB" : gib(amount);
    const value = (input) => input.value !== "" && input.validity.valid ? input.valueAsNumber : null;

    function setBackend() {
        const profile = MODEL_BACKENDS[backend.value];
        quant.replaceChildren(...Object.entries(profile.quants).map(([id, [label]]) => new Option(label, id)),
            new Option("自定义", "custom"));
        kv.value = profile.defaultKv;
        onnxFiles.value = "";
        ggufFiles.value = "";
        size.value = "";
        localProfile = null;
        fileSelection += 1;
        element("onnx-picker").hidden = backend.value !== "onnx";
        element("gguf-picker").hidden = backend.value !== "gguf";
        element("file-note").textContent = backend.value === "onnx"
            ? "文件仅在浏览器内读取。请选择包含外部权重分片的单个 ONNX 导出目录。"
            : "文件仅在浏览器内读取。请包含全部 GGUF 权重分片。";
        selected = null;
    }

    function plan(model, context, budget) {
        const flags = `--context ${context} --memory-mib ${Math.floor(budget * 1024)}`;
        if (model.repo) {
            return `hf download ${model.repo} --revision ${model.revision} \\\n  --include '${model.folder}/*' --local-dir ./models/${model.id} && \\\nbash tools/serve-docker.sh --model ./models/${model.id}/${model.folder} \\\n  --model-id pocket-${model.id} ${flags}`;
        }
        if (model.file) {
            return `bash tools/download-model.sh ${model.id} ./models --text-only && \\\nbash tools/serve-docker.sh --backend gguf --model ./models/${model.file} \\\n  --model-id pocket-${model.id} ${flags}`;
        }
        const path = backend.value === "onnx" ? "/path/to/onnx-export" : "/path/to/model.gguf";
        return `bash tools/serve-docker.sh --backend ${backend.value} --model "${path}" ${flags}`;
    }

    function candidateRow({model, estimate, fits, contextFits}, usable) {
        const fit = !contextFits ? `模型上限 ${model.context.toLocaleString()} token`
            : usable === null ? "请输入可用内存"
            : fits ? `余量 ${difference(usable - estimate.total)}`
            : `缺口 ${difference(estimate.total - usable)}`;
        const row = document.createElement("tr");
        for (const text of [`${model.name} · ${model.variant}`, gib(estimate.weights),
            contextFits ? gib(estimate.total) : "—", fit]) {
            row.insertCell().textContent = text;
        }
        const button = document.createElement("button");
        button.type = "button";
        button.className = "button";
        button.textContent = "生成命令";
        button.disabled = !fits;
        button.setAttribute("aria-label", `生成 ${model.name} 部署命令`);
        button.addEventListener("click", () => {
            selected = model.id;
            render();
            element("plan-title").focus();
        });
        row.insertCell().append(button);
        return row;
    }

    function render() {
        const profile = MODEL_BACKENDS[backend.value];
        const customQuant = quant.value === "custom";
        element("custom-bits").hidden = !customQuant;
        bitsInput.disabled = !customQuant;
        const bits = customQuant ? value(bitsInput) : profile.quants[quant.value][1];
        const context = value(element("context"));
        const cache = value(kv);
        const available = value(ram);
        const limitInput = element("limit");
        const hasBudget = available !== null && limitInput.validity.valid;
        const budget = hasBudget ? memoryBudget(available, value(limitInput), null) : null;
        const usable = budget?.usable ?? null;

        const catalog = MODEL_CATALOG.filter(model => model.backend === backend.value && model.quant === quant.value);
        const scored = context === null ? [] : catalog.map(model => {
            const estimate = memoryEstimate(model.backend, model.bytes / GIB, model.kv, context, model.vocab);
            const contextFits = context <= model.context;
            return {model, estimate, contextFits, fits: contextFits && usable !== null && estimate.total <= usable};
        });
        const fits = scored.filter(item => item.fits);
        const largest = fits.reduce((best, item) => !best || item.model.params > best.model.params ? item : best, null);
        const starter = fits.reduce((best, item) => !best || item.estimate.total < best.estimate.total ? item : best, null);

        const sizeGiB = value(size);
        const paramCount = value(element("params"));
        const weights = sizeGiB ?? (paramCount === null || bits === null ? null : weightGiB(paramCount, bits));
        const custom = weights === null || context === null || cache === null || !size.validity.valid
            ? null : memoryEstimate(backend.value, weights, cache, context, localProfile?.vocab);
        const ownContextFits = !localProfile?.context || context <= localProfile.context;
        const ownFit = custom && ownContextFits && usable !== null && custom.total <= usable;

        element("budget").textContent = budget ? gib(usable) : "—";
        const ceiling = budget && bits !== null && cache !== null && context !== null
            ? parameterCeiling(backend.value, usable, bits, cache, context) : null;
        element("ceiling").textContent = ceiling === null ? "—" : `${Math.floor(ceiling * 10) / 10}B`;
        element("largest").textContent = largest?.model.name ?? "—";
        element("assumptions").textContent = budget && bits !== null && cache !== null
            ? `参数上限按 ${bits} 有效 bits/weight、每 token ${cache} KiB KV 缓存估算。系统预留 ${gib(budget.systemReserve)}，候选模型另按各自配置计算。`
            : "请填写有效的可用内存与上下文窗口。";
        element("recommendation").textContent = starter
            ? `可从 ${starter.model.name} ${starter.model.variant} 起步，它在当前候选中预计内存需求最低。`
            : !catalog.length ? "此量化没有预置候选，可在下方估算自己的兼容模型。"
            : usable === null || context === null ? "" : "没有候选能容纳当前配置。可缩短上下文或切换量化。";

        element("custom-result").textContent = custom
            ? `预计内存 ${gib(custom.total)} · 权重 ${gib(custom.weights)} · KV ${gib(custom.kv)} · 运行时 ${gib(custom.runtime)}` +
                (!ownContextFits ? ` · 模型上限 ${localProfile.context.toLocaleString()} token`
                    : usable === null ? "" : ownFit ? ` · 余量 ${difference(usable - custom.total)}`
                    : ` · 缺口 ${difference(custom.total - usable)}`)
            : "填写参数量、完整权重大小，或选择本地文件。";
        element("plan-own").disabled = !ownFit;
        element("table").hidden = !scored.length;
        candidates.replaceChildren(...scored.map(item => candidateRow(item, usable)));

        const target = fits.find(item => item.model.id === selected)?.model ?? starter?.model;
        const deployment = ownFit && (selected === "own" || !target) ? {name: "自选模型"} : target;
        element("plan").hidden = !deployment;
        if (deployment) {
            element("plan-title").textContent = `部署 ${deployment.name}`;
            element("plan-note").textContent = deployment.repo
                ? "在 WSL 的 Pocket 本地工作目录运行；需要 Linux Docker 和 Hugging Face CLI。"
                : "在 WSL 的 Pocket 本地工作目录运行；需要 Linux Docker。";
            if (backend.value === "onnx") {
                element("plan-note").textContent += " ONNX 接口提供文本对话。Foogle Agent 工具入口请选 GGUF。";
            }
            element("command").textContent = plan(deployment, context, usable);
        }
        element("copy-status").textContent = "";
    }

    for (const input of [onnxFiles, ggufFiles]) {
        input.addEventListener("change", async () => {
            const selection = ++fileSelection;
            const files = [...input.files];
            const bytes = files.reduce((total, file) => total + file.size, 0);
            if (localProfile && value(kv) === localProfile.cache) kv.value = MODEL_BACKENDS[backend.value].defaultKv;
            localProfile = null;
            size.value = bytes ? bytes / GIB : "";
            element("file-note").textContent = bytes
                ? `${files.length} 个本地文件 · ${gib(bytes / GIB)}`
                : "请选择完整的权重文件。";
            render();
            if (input !== onnxFiles) return;
            const configs = files.filter(file => file.name === "genai_config.json" && file.size <= 1024 * 1024);
            if (configs.length !== 1) return;
            try {
                const config = JSON.parse(await configs[0].text());
                if (selection !== fileSelection) return;
                const {decoder, context_length: context, vocab_size: vocab} = config.model;
                const geometry = [decoder.head_size, decoder.num_hidden_layers, decoder.num_key_value_heads];
                if (!geometry.every(n => Number.isSafeInteger(n) && n > 0)) return;
                const copies = config.search?.past_present_share_buffer === true ? 1 : 2;
                const cache = geometry.reduce((product, n) => product * n, 8 * copies / 1024);
                if (cache > 65536) return;
                localProfile = {
                    cache,
                    context: Number.isSafeInteger(context) && context > 0 ? context : null,
                    vocab: Number.isSafeInteger(vocab) && vocab > 0 && vocab <= 1000000 ? vocab : 0,
                };
                kv.value = cache;
                element("file-note").textContent += " · 已按 GenAI 配置估算 FP32 KV 缓存";
                render();
            } catch {
                // A folder without usable metadata can still be estimated from size and manual KV.
            }
        });
    }
    form.addEventListener("input", (event) => {
        if (event.target === backend) setBackend();
        if (event.target === quant) selected = null;
        render();
    });
    form.addEventListener("submit", (event) => event.preventDefault());
    element("plan-own").addEventListener("click", () => {
        selected = "own";
        render();
        element("plan-title").focus();
    });
    element("copy").addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText(element("command").textContent);
            element("copy-status").textContent = "已复制。";
        } catch {
            const range = document.createRange();
            range.selectNodeContents(element("command"));
            const selection = window.getSelection();
            selection.removeAllRanges();
            selection.addRange(range);
            element("copy-status").textContent = "已选中命令，请复制所选文本。";
        }
    });

    setBackend();
    element("panel").hidden = false;
    render();
})();
