"use strict";

const labArchitectures = {
    foogle: {
        label: "Foogle",
        nodes: {
            client: ["Web / Android", "React / Capacitor 共享界面，向 API 提交任务，通过 SSE 接收公开事件。"],
            api: ["FastAPI", "负责鉴权、创建会话和任务、读取事件。客户端重连可按事件游标续读。"],
            db: ["PostgreSQL", "保存任务队列、租约、会话和事件；数据库事务协调任务、消息与原生状态。"],
            worker: ["独立 Worker", "从队列领取任务、续租并写入终态。在客户端关闭后可继续已领取的任务。"],
            runner: ["ADK Runner", "按已发布版本装配模型和工具，管理调用结果及需要确认的工具操作。"],
            model: ["模型接口", "可接供应商模型，也可走 OpenAI 兼容接口连接本机 llama-server。"],
            tools: ["内置工具 / MCP", "模型提议调用后，由宿主执行获准的工具，例如 CSV 分析或文档对照。"],
            state: ["状态与产物", "托管状态 SDK 写入已提交事件和消息投影。需要确认的工具先进入审批，产物由平台保存。"],
        },
        track: ["client", "api", "db", "worker", "runner"],
        fork: { from: "runner", nodes: ["model", "tools", "state"] },
        note: "执行路径由客户端经过队列到 Worker。事件由 Worker 写回数据库，再由 API 向客户端推送。",
    },
    pocket: {
        label: "Pocket Lab",
        nodes: {
            entry: ["Android / 桌面 CLI", "Android 经 PocketSession 和 JNI 进入本机运行时；桌面 CLI 直接使用 C++ Session。"],
            session: ["C++ Session", "加载本地 GGUF，按模式处理文本、宿主工具或图像输入。"],
            decode: ["llama.cpp / CPU", "在设备上处理输入并生成输出。图像模式使用相匹配的视觉投影文件。"],
            output: ["流式输出与指标", "输出回答片段，并记录首段延迟、解码速度、运行时内存等指标。"],
            tools: ["本地工具", "运行时先校验工具名称和参数，宿主决定是否执行，再将结果交回 Session。"],
            vision: ["图像投影", "图像经 mtmd 与配套 mmproj 编码后，再进入生成阶段。"],
            weights: ["GGUF 与设备评估", "Android 可在下载前评估上下文及内存；权重通过 SHA-256 校验后启用。"],
        },
        track: ["entry", "session", "decode", "output"],
        fork: { from: "session", nodes: ["tools", "vision", "weights"] },
        note: "纯文本直接进入生成；工具结果和图像特征会回到运行链路，回答与指标留在设备上。",
    },
};

const labCases = [
    {
        id: "csv", label: "本地 Gemma 分析 CSV", system: "foogle", evidence: "Foogle × Pocket · 真实桌面联调",
        summary: "查看一次真实模型联调的记录。原始文档公布了输入行数、工具名和最大值。",
        steps: [
            ["提交数据", "client", "输入 3 行请求延迟 CSV，询问哪条请求最慢。", "CSV · 3 行"],
            ["任务入队", "db", "API 保存任务与事件，后台 Worker 领取这一轮执行。", "Worker → ADK Runner"],
            ["选择工具", "model", "本机 Gemma 4 E2B 经 llama-server 接收工具定义并选择数据分析。", "profile_tabular_data"],
            ["工具返回", "tools", "数据画像工具统计数值列，返回观察到的最大延迟。", "max = 520 ms"],
            ["流式回复", "client", "Web 调用图呈现工具节点，任务成功完成。", "message.delta · 最高延迟为 520 ms"],
        ],
    },
    {
        id: "diff", label: "对照两版文档", system: "foogle", evidence: "Foogle · 工具测试用例",
        summary: "按仓库中的文档差异测试重建。预览截断后，新增和删除总数仍保留。",
        steps: [
            ["提交两版文本", "client", "测试构造 20 个变更块，每块替换一行。", "OLD → NEW"],
            ["逐行对照", "tools", "工具定位新增、删除和替换，并生成变更块。", "compare_documents"],
            ["检视结果", "client", "查看预览中保留的变更块与统计总数。", "+20 行 / −20 行 · 预览 12 块 · 省略 8 块"],
        ],
    },
    {
        id: "approval", label: "处理评审审批", system: "foogle", evidence: "Foogle · 真实 Web 待审批记录",
        summary: "真实 qwen-plus 验证记录到等待审批。批准和拒绝是浏览器里的分支演示。",
        decision: true,
        steps: [
            ["提出评审请求", "client", "提交评审任务并请求保存评审记录。", "评审任务"],
            ["准备写入", "tools", "模型请求执行带审批的保存工具。", "save_review_record"],
            ["等待审批", "state", "记录显示任务停在待审批状态。请选择接下来的演示路径。", "waiting_approval"],
        ],
        approved: [
            ["批准续接", "worker", "演示批准后由 Worker 继续原调用，提交评审结果。", "演示 · 批准并保存"],
        ],
        rejected: [
            ["拒绝写入", "state", "演示拒绝后本次评审产物不会写入。", "演示 · 已拒绝"],
        ],
    },
    {
        id: "budget", label: "评估设备内存", system: "pocket", evidence: "Pocket · Android 模拟器评估",
        summary: "Android 15 模拟器飞行模式。展示下载前对 Gemma 4 E2B 的资源预算。",
        steps: [
            ["选择模型", "entry", "从模型卡片进入设备推理评估。", "Gemma 4 E2B · Q4_0"],
            ["预览上下文", "weights", "参考验证使用 2,048 token 窗口，预估模型和运行时用量为 3.40 GiB。", "预计占用 3.40 GiB"],
            ["比较内存", "weights", "可用 2.85 GiB，计入 0.25 GiB 系统预留。", "3.40 + 0.25 − 2.85 = 0.80 GiB 缺口"],
        ],
    },
    {
        id: "offline", label: "下载后断网推理", system: "pocket", evidence: "Pocket · Android 模拟器实测",
        summary: "模型在联网时准备，飞行模式重启后继续推理。回放聚焦部署和断网验证。",
        steps: [
            ["下载权重", "weights", "Android 下载 Gemma 3 270M 的预设 GGUF。", "291,545,600 bytes"],
            ["校验并启用", "weights", "下载完成后校验固定的 SHA-256，成功才启用模型。", "SHA-256 校验通过"],
            ["飞行模式重启", "entry", "关闭 Wi-Fi 和移动数据，重新打开控制台。", "No default network"],
            ["运行本地模型", "decode", "C++ 运行时读取已下载的 GGUF，直接生成回答。", "What is the capital of France?"],
            ["返回答案", "output", "Android 没有可用默认网络，文本用例仍返回正确结果。", "The capital of France is Paris."],
        ],
    },
    {
        id: "math", label: "执行符号计算", system: "foogle", evidence: "Foogle · 功能分支测试用例",
        summary: "展示工具测试和 MCP 用例中的精确结果。",
        steps: [
            ["输入定积分", "client", "对 sin(x) 使用定积分，变量为 x，区间为 0 到 π。", "∫₀^π sin(x) dx"],
            ["返回精确值", "tools", "SymPy 计算并返回精确结果。", "symbolic_math → 2"],
            ["经 MCP 求导", "tools", "另一用例通过 MCP 工具对 x³ 求导。", "d(x³)/dx = 3x²"],
        ],
    },
];
