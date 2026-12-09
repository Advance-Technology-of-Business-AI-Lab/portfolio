import { writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const groups = [
  [
    "Engineering Foundation",
    "Java|Python|Spring Boot|Spring Cloud|MVC|DDD|Microservices|RPC|Distributed Transaction|XXL-JOB|MySQL|PostgreSQL|Redis|SQLite|Room",
    "https://docs.spring.io/spring-framework/reference/",
  ],
  [
    "Distributed Systems and Cloud Native",
    "Kubernetes|Docker|GSLB|CDN|DCN|Prometheus|Grafana|Tracing|Rate Limiting|Circuit Breaker|Idempotency|Consistency|Multi-tenancy",
    "https://kubernetes.io/docs/concepts/",
  ],
  [
    "MaaS Infrastructure",
    "MaaS Gateway|Provider Adapter|Model Routing|Intent Routing|SSE|Reasoning Effort|Token Accounting|Guardrails|Evaluation|Cache-aware Routing",
    "https://platform.openai.com/docs/api-reference",
  ],
  [
    "Agent Runtime and Harness",
    "AgentScope|Google ADK|LangGraph|Deep Agents|Koog|A2A|Multi-Agent|Tool Calling|Agent Loop|Session|Workspace|Checkpoint|Handoff|Sandbox|Runtime Recovery",
    "https://google.github.io/adk-docs/",
  ],
  [
    "LLM Inference",
    "vLLM|SGLang|TensorRT-LLM|vLLM-Ascend|MindIE|Scheduler|Model Runner|Continuous Batching|PagedAttention|FlashAttention|KV Cache|Prefix Cache|Chunked Prefill|Speculative Decoding|Preemption",
    "https://docs.vllm.ai/en/latest/",
  ],
  [
    "Distributed Inference",
    "TP|PP|DP|EP|PD Disaggregation|NCCL|HCCL|RDMA|RoCE|Mooncake|KV Transfer|AllReduce|AllGather|AllToAll",
    "https://docs.nvidia.com/deeplearning/nccl/user-guide/docs/",
  ],
  [
    "Model Architecture",
    "CNN|RNN|LSTM|BERT|Transformer|Attention|MHA|GQA|MLA|FFN|RoPE|RMSNorm|MoE",
    "https://pytorch.org/docs/stable/nn.html",
  ],
  [
    "Model Post-training",
    "SFT|DPO|PPO|GRPO|RLHF|LoRA|QLoRA|Distillation|Agentic RL|Reward Design|Model Evaluation",
    "https://huggingface.co/docs/trl/index",
  ],
  [
    "NVIDIA CUDA",
    "CUDA Runtime|CUDA C++|cuBLAS|cuDNN|CUTLASS|Triton|CUDA Graph|NVCC|PTX|SM|Warp|Tensor Core|Shared Memory|HBM",
    "https://docs.nvidia.com/cuda/",
  ],
  [
    "Huawei Ascend CANN",
    "CANN|torch_npu|Ascend C|AscendCL|ACLNN|Triton Ascend|GE|BiSheng Compiler|ACL Graph|AI Core|Cube|Vector|UB|Tiling|DataCopy|Double Buffer",
    "https://www.hiascend.com/document",
  ],
  [
    "Profiling and Troubleshooting",
    "Nsight Systems|Nsight Compute|PyTorch Profiler|Perfetto|CUPTI|Triton Proton|msProf|MindStudio Insight|msOpProf|msDebug|msSanitizer|msProbe",
    "https://docs.nvidia.com/nsight-systems/",
  ],
  [
    "Wearable AI and Vertical Intelligence",
    "Physiological Data Modeling|HRV|RMSSD|RHR|Sleep|CTL|ATL|TSB|Personal Baseline|Cold Start|Time-series Analytics|AI Insight|Training Plan|Edge-Cloud Agent",
    "https://physionet.org/",
  ],
  [
    "Audio and Media Engineering",
    "ASR|TTS|NLU|Audio Streaming|Video Encoding|H.264|H.265|RTMP|HLS|WebRTC",
    "https://www.w3.org/TR/webrtc/",
  ],
];
const id = (name) =>
  name
    .toLowerCase()
    .replaceAll("+", "plus")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-$/, "");
const charts = [
  "pie",
  "donut",
  "radar",
  "bar",
  "stacked",
  "treemap",
  "sunburst",
  "heatmap",
  "sankey",
  "timeline",
  "network",
  "architecture",
  "swimlane",
];
const explanations = {
  TP: "Tensor parallelism partitions a layer across devices.",
  PP: "Pipeline parallelism partitions model layers into stages.",
  DP: "Data parallelism replicates execution across distinct input batches.",
  EP: "Expert parallelism distributes MoE experts across devices.",
  "PD Disaggregation":
    "Separates prefill and decode workers and transfers KV state between them.",
  GSLB: "Global server load balancing across geographic endpoints.",
  DCN: "Data center networking and interconnect topology.",
  MHA: "Multi-head attention with distinct key and value heads.",
  GQA: "Grouped-query attention shares key/value heads among groups of query heads.",
  MLA: "Multi-head latent attention compresses key/value representations.",
  HRV: "Heart rate variability, interpreted against individual baselines.",
  RMSSD: "Root mean square of successive differences in beat intervals.",
  CTL: "Chronic training load, a longer-term workload indicator.",
  ATL: "Acute training load, a short-term workload indicator.",
  TSB: "Training stress balance, typically CTL minus ATL.",
  RHR: "Resting heart rate.",
  UB: "Unified Buffer in the Ascend on-chip memory hierarchy.",
  "Numerical Parity":
    "Agreement of numerical outputs within stated tolerances.",
  "Reasoning Effort":
    "Provider-specific control over reasoning computation and its protocol mapping.",
  "Cache-aware Routing":
    "Routes requests with awareness of prefix locality and cached KV state.",
  "KV Cache":
    "Attention keys and values retained across autoregressive decoding steps.",
  "Prefix Cache": "Reusable KV state for shared prompt prefixes.",
  PagedAttention: "Paged allocation and addressing of attention KV cache.",
  FlashAttention:
    "IO-aware exact attention with reduced high-bandwidth memory traffic.",
  "CUDA Graph":
    "Captures and replays GPU operations to reduce launch overhead.",
  "ACL Graph": "Ascend graph capture and execution through the ACL runtime.",
  SSE: "Server-Sent Events for incremental HTTP response delivery.",
};
const stages = [0, 1, 2, 3, 4, 4, 2, 3, 5, 5, 5, 6, 1];
const technologies = groups.flatMap(([category, names, reference], i) =>
  names.split("|").map((name) => ({
    id: id(name),
    name,
    category,
    subcategory:
      i === 4 &&
      ["vLLM", "SGLang", "TensorRT-LLM", "vLLM-Ascend", "MindIE"].includes(name)
        ? "Inference Engine"
        : category,
    description:
      explanations[name] ||
      name +
        " is included in the " +
        category +
        " research scope. Open the reference for primary technical documentation.",
    visible: true,
    weight: 1,
    status: "research",
    dimensions: {
      theory: null,
      architecture: null,
      implementation: null,
      troubleshooting: null,
      optimization: null,
    },
    display: Object.fromEntries(charts.map((c) => [c, c !== "swimlane" || ["NVIDIA CUDA", "Huawei Ascend CANN", "Profiling and Troubleshooting", "Distributed Inference", "LLM Inference"].includes(category)])),
    references: [reference],
    stage: stages[i],
  })),
);
const namedLinks = [
  ["Java", "Spring Boot"],
  ["Spring Boot", "Microservices"],
  ["Microservices", "Kubernetes"],
  ["Kubernetes", "MaaS Gateway"],
  ["MaaS Gateway", "Provider Adapter"],
  ["Provider Adapter", "Model Routing"],
  ["Model Routing", "vLLM"],
  ["Model Routing", "SGLang"],
  ["Google ADK", "Tool Calling"],
  ["Tool Calling", "MaaS Gateway"],
  ["Agent Loop", "Checkpoint"],
  ["Checkpoint", "Runtime Recovery"],
  ["Transformer", "Attention"],
  ["Attention", "GQA"],
  ["GQA", "KV Cache"],
  ["KV Cache", "PagedAttention"],
  ["KV Cache", "Prefix Cache"],
  ["vLLM", "Continuous Batching"],
  ["vLLM", "CUDA Runtime"],
  ["vLLM-Ascend", "CANN"],
  ["CANN", "Ascend C"],
  ["CUDA Runtime", "CUDA Graph"],
  ["PD Disaggregation", "KV Transfer"],
  ["KV Transfer", "RDMA"],
  ["TP", "AllReduce"],
  ["EP", "AllToAll"],
  ["NCCL", "RDMA"],
  ["HCCL", "RoCE"],
  ["Physiological Data Modeling", "Personal Baseline"],
  ["Personal Baseline", "AI Insight"],
  ["AI Insight", "Training Plan"],
  ["Training Plan", "Edge-Cloud Agent"],
];
const definitions = [
  ["full", "Full Technical Landscape", groups.map((g) => g[0])],
  ["ai-infra", "AI Infrastructure", groups.slice(1, 11).map((g) => g[0])],
  [
    "inference",
    "LLM Inference Engineer",
    [groups[4][0], groups[5][0], groups[6][0], groups[10][0]],
  ],
  [
    "agent",
    "Agent Runtime Architect",
    [groups[2][0], groups[3][0], groups[1][0]],
  ],
  [
    "cuda-cann",
    "CUDA/CANN Engineering",
    [groups[8][0], groups[9][0], groups[10][0], groups[5][0]],
  ],
  ["wearable", "Wearable AI", [groups[11][0], groups[3][0], groups[6][0]]],
  [
    "backend",
    "Backend Engineering",
    [groups[0][0], groups[1][0], groups[12][0]],
  ],
  ["custom", "Custom Profile", [groups[2][0]]],
];
const profiles = definitions.map(([id, title, categories]) => ({
  id,
  title,
  subtitle: "From Distributed Systems to Heterogeneous Computing",
  published: id !== "custom",
  categories,
  selected: technologies
    .filter((t) => categories.includes(t.category))
    .map((t) => t.id),
  weights: {},
  charts,
  defaultChart: "treemap",
  width: 1920,
  height: 1080,
  style: "light",
  color: "#426aa7",
  sizing: "comfortable",
  weighting: "count",
}));
const cases = [
  [
    "GPU Busy vs effective utilization",
    ["SM", "Tensor Core", "Nsight Compute"],
    "Busy kernels can be memory-bound, communication-bound or under-occupied. Compare achieved FLOP/s, bandwidth and occupancy.",
    "Nsight Systems, Nsight Compute",
  ],
  [
    "KV Cache Preemption",
    ["KV Cache", "Preemption"],
    "KV allocation pressure can evict or recompute requests. Inspect cache pressure, concurrent token budgets and scheduler decisions.",
    "vLLM metrics, scheduler logs",
  ],
  [
    "Prefix Cache Invalidation",
    ["Prefix Cache", "Cache-aware Routing"],
    "Prompt formatting, model revisions and routing locality can reduce cache reuse. Check exact prefix identity and hit rates.",
    "Engine cache metrics, request traces",
  ],
  [
    "CUDA Graph Replay",
    ["CUDA Graph", "CUDA Runtime"],
    "Dynamic shapes, allocations or unsupported operators may trigger fallback. Inspect captured sizes and launch traces.",
    "Nsight Systems, CUPTI",
  ],
  [
    "ACL Graph Capture",
    ["ACL Graph", "AscendCL"],
    "Unsupported operations or dynamic allocation may prevent capture. Check operator support and shape constraints.",
    "msProf, MindStudio Insight",
  ],
  [
    "NCCL / HCCL Timeout",
    ["NCCL", "HCCL", "RDMA"],
    "Collective ordering, rank failure and network faults can stall communication. Correlate rank logs and transport health.",
    "NCCL debug logs, HCCL logs, fabric counters",
  ],
  [
    "PD resource reclamation",
    ["PD Disaggregation", "KV Transfer"],
    "Canceled requests may retain remote KV blocks or transfer handles. Trace ownership and release acknowledgements.",
    "Distributed traces, allocator metrics",
  ],
  [
    "SSE Cancellation Propagation",
    ["SSE", "Scheduler"],
    "A disconnected client may leave upstream generation active. Trace cancellation from HTTP stream to scheduler.",
    "Request traces, engine active-request metrics",
  ],
  [
    "Quantization Performance Regression",
    ["Model Runner", "Tensor Core"],
    "Quantized kernels may fall back or add dequantization overhead. Compare shapes, kernel choice and end-to-end throughput.",
    "Nsight Compute, PyTorch Profiler",
  ],
  [
    "Numerical Parity",
    ["CUDA Runtime", "CANN"],
    "Dtype, accumulation order and kernel semantics can shift results. Compare against explicit absolute and relative tolerances.",
    "PyTorch Profiler, msProbe",
  ],
  [
    "Kernel Bottleneck",
    ["Triton", "Ascend C", "Tiling"],
    "Memory traffic, occupancy and tiling can limit throughput. Establish a workload-specific roofline.",
    "Nsight Compute, msOpProf, Triton Proton",
  ],
  [
    "Scheduler Long-tail Latency",
    ["Scheduler", "Chunked Prefill", "Continuous Batching"],
    "Large prefills, queue imbalance and preemption may increase tail latency. Separate queue, prefill and decode timings.",
    "Engine metrics, request traces",
  ],
  [
    "Reasoning Effort Protocol Mapping",
    ["Reasoning Effort", "Provider Adapter"],
    "Provider enums, unsupported fields and defaults can change request semantics. Validate adapters against provider documentation.",
    "Protocol fixtures, request traces",
  ],
];
const config = {
  version: 1,
  author: "Friedrich·Vladimir·Fuh·von·Blücher",
  date: "2026-12-09",
  editKeyDigest: createHash("sha256").update("landscape-edit").digest("hex"),
  categories: groups.map((g) => ({ id: g[0], visible: true })),
  technologies,
  profiles,
  links: namedLinks.map(([source, target]) => ({
    source: id(source),
    target: id(target),
  })),
  problems: cases.map(([title, names, cause, tools]) => ({
    id: id(title),
    title,
    visible: true,
    technologies: names.map(id),
    cause,
    tools,
    references: [
      ...new Set(
        names
          .map(
            (name) => technologies.find((t) => t.name === name)?.references[0],
          )
          .filter(Boolean),
      ),
    ],
  })),
};
config.profiles = config.profiles.filter((p) => p.published);
writeFileSync(
  "public/data/public-profile.json",
  JSON.stringify(config, null, 2) + "\n",
);
console.log(
  technologies.length + " technologies / " + groups.length + " domains",
);
