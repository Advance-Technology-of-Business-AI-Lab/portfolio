"use strict";

(() => {
    const mib = 1024 ** 2;
    const gib = 1024 ** 3;
    const defaultWindow = 2048;
    const systemReserve = 256 * mib;
    const projector = 557368096;
    const presets = [
        { id: "gemma4", name: "Gemma 4 E2B · Q4_0", weights: 2841481184, cacheKiB: 18, training: 131072 },
        { id: "gemma3", name: "Gemma 3 270M · Q8_0", weights: 291545600, cacheKiB: 18, training: 32768 },
        { id: "qwen3", name: "Qwen3 0.6B · Q4_0", weights: 428970080, cacheKiB: 112, training: 40960 },
    ];
    const get = id => document.getElementById("advisor-" + id);
    const mode = get("mode");
    const model = get("model");
    const windowField = get("window");
    const thermal = get("thermal");
    const source = get("source");
    const ram = get("ram");
    const apply = get("apply");
    const suggest = get("suggest");
    const applied = new Map();
    let preview;
    let rememberedModel = presets[0].id;
    const asGiB = bytes => (bytes / gib).toFixed(2) + " GiB";
    const asTokens = count => count.toLocaleString("en-US") + " token";

    function getEstimate({weights, cacheKiB}, vision, context) {
        const perToken = cacheKiB * 1024;
        const runtime = (vision ? 1024 : 768) * mib - perToken * defaultWindow;
        const files = weights + (vision ? projector : 0);
        const cache = perToken * context;
        return {files, cache, runtime, total: files + cache + runtime};
    }

    function recommend(preset, vision, available, heat) {
        // Mirror the Android CPU recommendation for the modeled inputs.
        const minimum = vision ? defaultWindow : 1024;
        const usable = available - systemReserve;
        if (heat >= 3 || usable < getEstimate(preset, vision, minimum).total) return null;

        const headroom = usable - getEstimate(preset, vision, defaultWindow).total;
        const constrained = headroom < 768 * mib || heat >= 2;
        const spacious = headroom >= 2048 * mib && !constrained;
        let context = constrained ? minimum : spacious ? 4096 : defaultWindow;
        while (context > minimum && getEstimate(preset, vision, context).total > usable) context /= 2;
        return {context, output: constrained ? 64 : spacious ? 256 : 128, threads: constrained ? 2 : spacious ? 6 : 4};
    }

    function option(value, label) {
        return new Option(label, String(value));
    }

    function setMode() {
        const vision = mode.value === "image";
        const previousWindow = Number(windowField.value) || defaultWindow;
        const supported = vision ? presets.slice(0, 1) : presets;
        model.replaceChildren(...supported.map(({id, name}) => option(id, name + (vision ? " + mmproj" : ""))));
        model.value = vision ? presets[0].id : rememberedModel;
        model.disabled = vision;
        const windows = vision ? [2048, 4096, 8192] : [1024, 2048, 4096, 8192];
        windowField.replaceChildren(...windows.map(value => option(value, asTokens(value))));
        windowField.value = String(windows.includes(previousWindow) ? previousWindow : defaultWindow);
        render();
    }

    function renderBar(id, segments, capacity) {
        const bar = get(id + "-bar");
        const legend = get(id + "-values");
        bar.setAttribute("aria-label", segments.map(({label, formula}) => label + " " + formula).join("，"));
        bar.replaceChildren(...segments.map(({bytes, color}) => {
            const segment = document.createElement("span");
            segment.className = "advisor-" + color;
            segment.style.width = (100 * bytes / capacity) + "%";
            return segment;
        }));
        legend.replaceChildren(...segments.map(({label, formula, color}) => {
            const item = document.createElement("div");
            const term = document.createElement("dt");
            const marker = document.createElement("span");
            marker.className = "advisor-swatch advisor-" + color;
            marker.setAttribute("aria-hidden", "true");
            term.append(marker, label);
            const value = document.createElement("dd");
            value.textContent = formula;
            item.append(term, value);
            return item;
        }));
    }

    function settingsLabel(data) {
        return asTokens(data.context) + " · " + data.threads + " 线程 · " + data.output + " 输出 token";
    }

    function render() {
        const vision = mode.value === "image";
        const preset = presets.find(value => value.id === model.value);
        const context = Number(windowField.value);
        const available = Number(ram.value) * gib;
        const heat = Number(thermal.value);
        const settings = recommend(preset, vision, available, heat);
        const estimate = getEstimate(preset, vision, context);
        const output = settings?.output ?? 128;
        const headroom = available - systemReserve - estimate.total;
        const segments = [
            {label: vision ? "权重与投影" : "模型权重", bytes: estimate.files, formula: asGiB(estimate.files), color: "files"},
            {label: "KV 缓存", bytes: estimate.cache, formula: (estimate.cache / mib) + " MiB", color: "cache"},
            {label: "运行时预留", bytes: estimate.runtime, formula: asGiB(estimate.runtime), color: "runtime"},
            {label: "系统预留", bytes: systemReserve, formula: asGiB(systemReserve), color: "system"},
        ];
        if (headroom > 0) segments.push({label: "预计余量", bytes: headroom, formula: asGiB(headroom), color: "spare"});

        renderBar("context", [
            {label: "输入预算", bytes: context - output, formula: asTokens(context - output), color: "files"},
            {label: "输出预留", bytes: output, formula: asTokens(output), color: "cache"},
        ], context);
        renderBar("memory", segments, Math.max(available, estimate.total + systemReserve));
        get("ram-value").textContent = asGiB(available);
        ram.setAttribute("aria-valuetext", asGiB(available));
        get("training").textContent = "模型训练窗口 " + asTokens(preset.training) + " · Pocket 上限 " + asTokens(8192);
        const summary = get("memory-summary");
        summary.textContent = "预计占用 " + asGiB(estimate.total) + " · 可用 " + asGiB(available) + " · "
            + (headroom < 0 ? "内存缺口 " + asGiB(-headroom) : "预计余量 " + asGiB(headroom));
        summary.dataset.state = headroom < 0 ? "shortage" : "fit";
        get("recommendation").textContent = settings ? settingsLabel(settings)
            : heat >= 3 ? "当前过热，冷却后重新评估。" : "可用内存不足，释放内存或选择较小模型。";
        const saved = applied.get(mode.value);
        get("applied").textContent = saved ? saved.name + " · " + settingsLabel(saved) : "等待应用";
        suggest.disabled = !settings;
        apply.disabled = source.value !== "imported" || !settings || headroom < 0;
        get("apply-help").textContent = source.value === "preset" ? "切到「已导入（模拟）」可体验应用参数。"
            : headroom < 0 ? "当前窗口超出预算，缩小窗口或增加模拟可用内存。"
            : !settings ? "当前条件不适合试跑。"
            : "应用会把所选窗口、建议线程数和输出上限保存为当前场景的演示参数。";
        preview = {recommended: settings?.context, name: preset.name, context, output, threads: settings?.threads ?? 4};
    }

    mode.addEventListener("change", setMode);
    model.addEventListener("change", () => {
        rememberedModel = model.value;
        render();
    });
    for (const field of [windowField, thermal, source]) field.addEventListener("change", render);
    ram.addEventListener("input", render);
    apply.addEventListener("click", () => {
        if (apply.disabled) return;
        applied.set(mode.value, preview);
        render();
    });
    suggest.addEventListener("click", () => {
        windowField.value = String(preview.recommended);
        render();
    });
    get("reset").addEventListener("click", () => {
        applied.clear();
        rememberedModel = presets[0].id;
        mode.value = "text";
        windowField.value = String(defaultWindow);
        thermal.value = "0";
        source.value = "preset";
        ram.value = "2.85";
        setMode();
    });

    setMode();
    get("ui").hidden = false;
})();
