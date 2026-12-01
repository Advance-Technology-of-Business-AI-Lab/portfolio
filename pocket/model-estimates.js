"use strict";

window.pocketModelEstimates = (() => {
"use strict";

const GIB = 1024 ** 3;
const ONNX_INT4_DIR = "cpu_and_mobile/cpu-int4-rtn-block-32-acc-level-4";

const MODEL_BACKENDS = {
    onnx: {
        label: "ONNX Runtime GenAI · CPU",
        reserve: 0.75,
        weightOverhead: 0.5,
        defaultKv: 256,
        quants: {int4: ["INT4", 5.5], int8: ["INT8", 9], fp16: ["FP16", 16], fp32: ["FP32", 32]},
    },
    gguf: {
        label: "llama.cpp · CPU",
        reserve: 0.5,
        weightOverhead: 0.15,
        defaultKv: 128,
        quants: {q4: ["Q4", 5], q5: ["Q5", 6], q8: ["Q8", 9], fp16: ["F16", 16]},
    },
};

// ONNX KV profiles assume FP32 cache, including two copies when past/present do not share buffers.
// Pocket CPU F16 cache measurements cover the Gemma and Qwen GGUF presets.
const MODEL_CATALOG = [
    {
        id: "qwen3-0.6b-int4", name: "Qwen3 0.6B", backend: "onnx", quant: "int4", variant: "INT4 RTN",
        params: 0.6, bytes: 405496708, kv: 224, context: 40960, vocab: 151936,
        repo: "xiaoyao9184/Qwen3-0.6B-onnx-genai", revision: "dfaa6540d16eb3e12eeac660ac80cf69cd5e282d",
        folder: ONNX_INT4_DIR,
    },
    {
        id: "llama-3.2-1b-int4", name: "Llama 3.2 1B Instruct", backend: "onnx", quant: "int4", variant: "INT4 RTN",
        params: 1, bytes: 1866089803, kv: 64, context: 131072, vocab: 128256,
        repo: "onnx-community/Llama-3.2-1B-Instruct-GENAI-ONNX", revision: "e983c740a38fcfa57fb4d124b18b644974c3d966",
        folder: ONNX_INT4_DIR,
    },
    {
        id: "llama-3.2-3b-int4", name: "Llama 3.2 3B Instruct", backend: "onnx", quant: "int4", variant: "INT4 RTN",
        params: 3, bytes: 3661006930, kv: 224, context: 131072, vocab: 128256,
        repo: "onnx-community/Llama-3.2-3B-Instruct-GENAI-ONNX", revision: "5db5cdb5b0c8c440264ca0f16f5ec3351e753add",
        folder: ONNX_INT4_DIR,
    },
    {
        id: "phi-3-mini-int4", name: "Phi-3 Mini 4K Instruct", backend: "onnx", quant: "int4", variant: "INT4 RTN",
        params: 3.8, bytes: 2.73e9, kv: 1536, context: 4096, vocab: 32064,
        repo: "microsoft/Phi-3-mini-4k-instruct-onnx", revision: "c0e881e1f47f4ef0b906d9dcee953284e01bc232",
        folder: ONNX_INT4_DIR,
    },
    {
        id: "mistral-7b-int4", name: "Mistral 7B Instruct v0.2", backend: "onnx", quant: "int4", variant: "INT4 RTN",
        params: 7.3, bytes: 4988651315, kv: 256, context: 32768, vocab: 32000,
        repo: "microsoft/mistral-7b-instruct-v0.2-ONNX", revision: "6d524105ea40470ca1897c97cc467f1f96a8a077",
        folder: "onnx/cpu_and_mobile/mistral-7b-instruct-v0.2-cpu-int4-rtn-block-32-acc-level-4",
    },
    {
        id: "phi-3-medium-int4", name: "Phi-3 Medium 4K Instruct", backend: "onnx", quant: "int4", variant: "INT4 RTN",
        params: 14, bytes: 9285352621, kv: 400, context: 4096, vocab: 32064,
        repo: "microsoft/Phi-3-medium-4k-instruct-onnx-cpu", revision: "165bf962a409d2fec064cc6bc82f1917afe9e7a8",
        folder: "cpu-int4-rtn-block-32-acc-level-4",
    },
    {
        id: "gemma3-270m", name: "Gemma 3 270M IT", backend: "gguf", quant: "q8", variant: "Q8_0",
        params: 0.27, bytes: 292e6, kv: 18, context: 32768, file: "gemma-3-270m-it-Q8_0.gguf",
    },
    {
        id: "qwen3-0.6b", name: "Qwen3 0.6B", backend: "gguf", quant: "q4", variant: "Q4_0",
        params: 0.6, bytes: 429e6, kv: 112, context: 40960, file: "Qwen3-0.6B-Q4_0.gguf",
    },
    {
        id: "gemma4-e2b", name: "Gemma 4 E2B IT", backend: "gguf", quant: "q4", variant: "Q4_0",
        params: 4.6, bytes: 2.84e9, kv: 18, context: 131072, file: "gemma-4-E2B-it-Q4_0.gguf",
    },
    {
        id: "smollm2-135m", name: "SmolLM2 135M Instruct", backend: "gguf", quant: "q4", variant: "Q4_K_M",
        params: 0.135, bytes: 105e6, kv: 22.5, context: 8192, file: "SmolLM2-135M-Instruct-Q4_K_M.gguf",
    },
];

function weightGiB(params, bits) {
    return params * 1e9 * bits / 8 / GIB;
}

function memoryEstimate(backend, weights, kvKiB, context, vocab = 0) {
    const {reserve, weightOverhead} = MODEL_BACKENDS[backend];
    const kv = kvKiB * 1024 * context / GIB;
    // A CPU ONNX export can materialize FP32 logits for every prompt token.
    const prefill = context * vocab * 4 / GIB;
    const runtime = Math.max(reserve, weights * weightOverhead) + prefill;
    return {weights, kv, runtime, total: weights + kv + runtime};
}

function memoryBudget(available, limit, probe) {
    const systemReserve = Math.max(0.5, available * 0.1);
    return {
        systemReserve,
        usable: Math.max(0, Math.min(available - systemReserve, limit ?? Infinity,
            (probe?.docker ?? Infinity) / GIB, (probe?.cgroup ?? Infinity) / GIB)),
    };
}

function parameterCeiling(backend, usable, bits, kvKiB, context) {
    const {kv} = memoryEstimate(backend, 0, kvKiB, context);
    const {reserve, weightOverhead} = MODEL_BACKENDS[backend];
    const afterCache = usable - kv;
    return Math.max(0, Math.min(afterCache - reserve, afterCache / (1 + weightOverhead))) / weightGiB(1, bits);
}

return {GIB, MODEL_BACKENDS, MODEL_CATALOG, weightGiB, memoryEstimate, memoryBudget, parameterCeiling};
})();
