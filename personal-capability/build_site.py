from pathlib import Path
from html import escape as e
import json
from diagram_specs import gallery
from project_dossiers import dossier
from datetime import datetime,timezone
RELEASE="r8-"+datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
UPDATED=datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
P=Path(__file__).parent
B='https://advance-technology-of-business-ai-lab.github.io/portfolio/'
def T(zh,en,ja):return [zh,en,ja]
# Public explanatory projects, not a reproduction of the private resume or internal source.
D=[
('backend',T('后端与平台工程','Backend & Platform Engineering','バックエンドとプラットフォーム'),T('围绕模型服务，组织接入、租户、账务、配置和异步任务。','Model services connect APIs, tenancy, accounting, configuration and asynchronous work.','モデルサービスを中心に、API、テナント、会計、設定、非同期処理を構成します。'),[
(T('统一模型服务后端','Model service backend','統合モデルサービス'),T('AI 网关与模型服务统一接入','AI gateway and unified model-service access','AI ゲートウェイとモデルサービス統合接続'),T('统一输入、模型能力和流式事件；保留供应商行为差异。','Normalize inputs, capabilities and streaming events while retaining provider differences.','入力、モデル機能、ストリームイベントを統一し、プロバイダーごとの違いを保持します。')),
(T('身份与多租户','Identity & tenancy','認証とマルチテナント'),T('云服务资源平台：身份权限与多租户管理','Cloud resource platform: identity, access and tenancy','クラウド資源基盤の ID・権限・テナント管理'),T('服务端派生访问范围，隔离模型权限、密钥和资源。','Derive access scope on the server; isolate permissions, credentials and resources.','サーバー側でアクセス範囲を決定し、権限、認証情報、リソースを分離します。')),
(T('配额与计费','Quota & billing','クォータと課金'),T('模型服务计量计费与配额管理','Model-service metering, billing and quota management','モデルサービスの利用計測・課金・クォータ管理'),T('拆开限流、预算预扣、用量结算、退款和幂等对账。','Separate rate limits, reservations, usage settlement, refunds and idempotent reconciliation.','レート制限、予算予約、利用量精算、返金、冪等な照合を分離します。')),
(T('配置控制台','Configuration control','設定管理'),T('平台配置管理与变更审计','Platform configuration management and change auditing','基盤設定管理と変更監査'),T('配置版本化、策略发布、热更新和操作审计。','Version configuration, publish policies and audit live changes.','設定を版管理し、ポリシー配信、動的更新、操作監査を行います。')),
(T('异步任务服务','Asynchronous services','非同期タスクサービス'),T('后台任务调度与异步服务治理','Background task scheduling and asynchronous service operations','バックグラウンド処理と非同期サービスの運用管理'),T('持久任务状态、重试、幂等、失败补偿和产物管理。','Persist task state and manage retries, idempotency, compensation and artifacts.','タスク状態を永続化し、再試行、冪等性、補償処理、成果物を管理します。'))],
['API Request','Identity / Quota','Model Routing','Provider Adapter','Usage / Response'],
T('代表项目：统一模型服务与治理平台。结合模型服务架构图谱，分别讲解平台扩展、接口设计与运行验证。','Representative project: a unified model service and governance platform. The model-service architecture atlas supports discussion of platform extensions, interfaces and operational validation.','代表プロジェクトは統合モデルサービスとガバナンス基盤です。New API を公開参照とし、拡張設計、インターフェース、動作検証を説明します。'),
[('New API','https://github.com/QuantumNous/new-api'),('Celery','https://docs.celeryq.dev/')]),
('cloud',T('云服务与分布式系统','Cloud & Distributed Systems','クラウドと分散システム'),T('沿资源、配置、流量和故障域，解释服务的发布与恢复。','Follow resources, configuration, traffic and failure domains through release and recovery.','リソース、設定、トラフィック、障害ドメインから、配信と復旧を説明します。'),[
(T('云资源管理','Cloud resource management','クラウドリソース管理'),T('云服务资源平台与全生命周期管理','Cloud resource platform and lifecycle management','クラウド資源基盤とライフサイクル管理'),T('资源生命周期、部署、变更、巡检和拨测。','Manage resource lifecycles, deployment, changes, inspections and synthetic probes.','ライフサイクル、配備、変更、点検、外形監視を管理します。')),
(T('配置与状态','Configuration & state','設定と状態'),T('分布式配置管理与跨区域状态协同','Distributed configuration and cross-region state coordination','分散設定管理とリージョン間状態連携'),T('区分接收、复制与生效，处理分区、乱序和恢复。','Distinguish receipt, replication and application; handle partitions, reordering and recovery.','受信、複製、適用を区別し、分断、順序逆転、復旧を扱います。')),
(T('全局流量调度','Global traffic management','グローバルトラフィック'),T('全局流量调度与服务选址','Global traffic scheduling and service-location selection','グローバルトラフィック制御とサービス選址'),T('配置适配、解析策略、健康判定与迁移验证。','Adapt configuration, resolve traffic policies and validate health and migration.','設定変換、トラフィック方針、正常性判定、移行検証を扱います。')),
(T('跨区域容灾','Cross-region recovery','リージョン間の災害復旧'),T('跨区域容灾与业务连续性保障','Cross-region recovery and business continuity','リージョン間復旧と事業継続の確保'),T('限定故障域，验证备用容量、切换与回滚。','Constrain failure scope and verify spare capacity, failover and rollback.','障害範囲を限定し、予備容量、切替、ロールバックを検証します。')),
(T('统一可观测性','Unified observability','統合オブザーバビリティ'),T('统一运行监控与故障诊断','Unified operational monitoring and fault diagnosis','統合運用監視と障害診断'),T('关联指标、日志、Trace 与变更事件，定位故障链路。','Correlate metrics, logs, traces and change events to locate failures.','メトリクス、ログ、トレース、変更イベントを関連付けて障害を特定します。'))],
['Configuration','Version / Replication','Local Apply','External Probe','Recovery Check'],
T('代表项目：云资源管理、GSLB 全局流量调度与跨区域容灾。配置控制、本地选址和入口路由使用独立视图，避免混淆数据面与控制面。','Representative projects: cloud resource management, GSLB global traffic management and cross-region recovery. Configuration, local address selection and ingress routing are documented in separate views.','代表例はクラウドリソース管理、GSLB グローバルトラフィック、リージョン間復旧です。設定制御、ローカル選址、入口ルーティングを別のビューで説明します。'),
[('CoreDNS','https://coredns.io/manual/toc/'),('OpenTelemetry','https://opentelemetry.io/docs/concepts/')]),
('infra',T('训练与推理 Infra','Training & Inference Infrastructure','学習と推論のインフラ'),T('训练与推理分开组织，关注任务如何可靠运行与复现。','Separate training and serving, focusing on reliable execution and reproducibility.','学習と推論を分け、信頼性のある実行と再現性に注目します。'),[
(T('训练作业管理','Training job management','学習ジョブ管理'),T('训练作业管理与算力资源调度','Training-job management and compute-resource scheduling','学習ジョブ管理と計算資源スケジューリング'),T('作业提交、资源配额、排队、取消与终态管理。','Submit jobs, allocate quotas and manage queues, cancellation and terminal states.','ジョブ投入、クォータ、待ち行列、キャンセル、終了状態を管理します。')),
(T('环境与恢复','Environment & recovery','環境と復旧'),T('训练环境管理与中断恢复','Training-environment management and interruption recovery','学習環境管理と中断復旧'),T('冻结镜像与依赖，管理分布式作业、检查点和续训。','Pin images and dependencies; manage distributed jobs, checkpoints and resumption.','イメージと依存関係を固定し、分散ジョブ、チェックポイント、再開を扱います。')),
(T('推理服务','Inference serving','推論サービス'),T('模型推理服务平台与部署管理','Model-inference service platform and deployment management','モデル推論サービス基盤と配備管理'),T('模型加载、服务配置、流式接口、部署与回滚。','Load models, configure serving and manage streaming, deployment and rollback.','モデル読込、サービス設定、ストリーミング、配備、ロールバックを行います。')),
(T('调度与缓存','Scheduling & cache','スケジューリングとキャッシュ'),T('推理时序调度与缓存资源管理','Inference execution scheduling and cache-resource management','推論の実行順序制御とキャッシュ資源管理'),T('比较并发、缓存、并行通信和容量之间的取舍。','Compare concurrency, cache capacity and parallel communication trade-offs.','同時実行、キャッシュ容量、並列通信のトレードオフを比較します。')),
(T('异构与性能','Heterogeneity & performance','異種環境と性能'),T('异构算力适配与性能治理','Heterogeneous-compute integration and performance management','異種計算資源への適応と性能管理'),T('按模型、硬件和版本核对支持；测量 TTFT、TPOT 与 Goodput。','Check support by model, hardware and version; measure TTFT, TPOT and goodput.','モデル、ハードウェア、版ごとに対応を確認し、TTFT、TPOT、Goodput を測定します。'))],
['Job / Request','Resource Admission','Training / Serving','Checkpoint / KV','Metrics / Artifacts'],
T('项目分为训练基础设施与推理基础设施。这里讲解算力、环境、调度和运行可靠性；训练目标、样本配方与效果放在后训练专题。','Two projects cover training infrastructure and inference infrastructure. This section addresses compute, environments, scheduling and reliability; objectives, data recipes and model quality belong to post-training.','学習基盤と推論基盤を独立したプロジェクトとして扱います。ここでは計算資源、環境、スケジューリング、信頼性を扱い、学習目標や品質はポストトレーニングで説明します。'),
[('vLLM','https://docs.vllm.ai/'),('SGLang','https://docs.sglang.io/'),('vLLM Ascend','https://docs.vllm.ai/projects/ascend/en/latest/')]),
('agent',T('Agent 应用与运行平台','Agent Applications & Runtime','Agent アプリケーションと実行基盤'),T('从经典多 Agent 协作，走到有状态、可追踪的应用平台。','From classic multi-agent collaboration to stateful, observable application platforms.','従来型のマルチ Agent 協調から、状態管理と観測性を備えたアプリケーション基盤へ。'),[
(T('多 Agent 编排','Multi-agent orchestration','マルチ Agent 編成'),T('多智能体协同与任务编排','Multi-agent collaboration and task orchestration','マルチ Agent 協調とタスク編成'),T('任务拆解、顺序与并行协作、委派、汇总和终止条件。','Decompose tasks, coordinate sequential and parallel work, delegate, aggregate and stop.','タスク分解、逐次・並列協調、委任、集約、終了条件を設計します。')),
(T('运行时','Runtime','ランタイム'),T('智能体任务运行与生命周期管理','Agent-task execution and lifecycle management','Agent タスク実行とライフサイクル管理'),T('管理执行状态、事件、等待、取消与恢复边界。','Manage execution state, events, waiting, cancellation and recovery boundaries.','実行状態、イベント、待機、キャンセル、復旧範囲を管理します。')),
(T('上下文与记忆','Context & memory','コンテキストとメモリ'),T('上下文组织与长期记忆管理','Context organization and long-term memory management','コンテキスト構成と長期メモリ管理'),T('区分工作上下文、派生摘要、长期记忆与数据权威源。','Separate working context, derived summaries, durable memory and authoritative data.','作業コンテキスト、派生要約、長期メモリ、正本データを区別します。')),
(T('工具与技能','Tools & skills','ツールとスキル'),T('工具服务接入与执行权限治理','Tool-service integration and execution-access governance','ツールサービス連携と実行権限管理'),T('工具目录、权限、版本、隔离执行和具体操作审批。','Govern tool catalogs, permissions, versions, sandboxing and action-specific approval.','ツール一覧、権限、版、隔離実行、操作ごとの承認を管理します。')),
(T('代码与评测','Code & evaluation','コードと評価'),T('代码知识服务与应用质量评估','Code-knowledge services and application-quality evaluation','コード知識サービスとアプリ品質評価'),T('增量索引、代码拓扑、跨文件问答与任务质量评测。','Index changes, preserve code topology and evaluate cross-file assistance and tasks.','差分索引、コード構造、ファイル横断支援、タスク品質を評価します。'))],
['Task Input','Runtime / State','Agent Decision','Policy / Tool','Host Execution'],
T('代表项目：多 Agent 应用、运行平台、Context Service、Skills 与 CodeAgent。AgentScope 等组件用于解释框架机制，个人设计与集成扩展单独说明。','Representative projects include multi-agent applications, runtime services, context, skills and coding agents. Framework mechanisms are separated from personal design and integration work.','マルチ Agent アプリ、実行基盤、Context Service、Skills、CodeAgent を扱います。フレームワークの仕組みと個人の設計・統合作業を分けて説明します。'),
[('AgentScope','https://github.com/agentscope-ai/agentscope'),('MCP','https://modelcontextprotocol.io/')]),
('posttraining',T('模型后训练与评测','Post-training & Evaluation','ポストトレーニングと評価'),T('围绕任务、样本、训练目标和回归证据组织模型迭代。','Organize model iteration around tasks, examples, training objectives and regression evidence.','タスク、サンプル、学習目標、回帰検証の証拠からモデル改善を構成します。'),[
(T('任务与数据配方','Tasks & data recipes','タスクとデータ設計'),T('目标能力规划与训练样本建设','Capability planning and training-example development','目標能力の計画と学習サンプル整備'),T('定义目标能力、样本结构、比例、模板与训练边界。','Define target capabilities, example formats, mixtures, templates and scope.','目標能力、サンプル形式、混合比、テンプレート、学習範囲を定義します。')),
(T('SFT 与领域适配','SFT & adaptation','SFT と適応'),T('模型监督微调与领域能力适配','Supervised model adaptation and domain-capability development','教師あり微調整と分野能力への適応'),T('组织监督目标、参数高效适配和训练配置。','Configure supervised objectives, parameter-efficient adaptation and training.','教師あり目標、パラメータ効率の高い適応、学習設定を構成します。')),
(T('小模型与 NLU','Small models & NLU','小規模モデルと NLU'),T('轻量语义理解与边缘部署','Lightweight language understanding and edge deployment','軽量な意味理解とエッジ配備'),T('联合识别、数据标注、量化与 CPU 部署。','Joint recognition, annotation, quantization and CPU deployment.','共同認識、アノテーション、量子化、CPU 配備を扱います。')),
(T('效果评测','Quality evaluation','品質評価'),T('模型能力评估与输出质量管理','Model-capability evaluation and output-quality management','モデル能力評価と出力品質管理'),T('检查识别效果、结构化输出、工具调用和约束遵循。','Assess recognition, structured outputs, tool use and constraint adherence.','認識性能、構造化出力、ツール利用、制約遵守を評価します。')),
(T('迭代与发布','Iteration & release','反復改善とリリース'),T('模型版本迭代与发布管理','Model-version iteration and release management','モデル版の改善とリリース管理'),T('基线对照、难例分析、候选版本、回归和发布门槛。','Compare baselines, analyze hard cases and gate candidate releases with regression tests.','ベースライン比較、難例分析、候補版、回帰検証、公開条件を管理します。'))],
['Task Definition','Frozen Dataset','SFT / Adaptation','Evaluation','Candidate Release'],
T('本专题呈现通用的模型适配、小模型训练和评测方法。健康领域的任务与后训练案例保留在独立健康系列中。','This topic covers general adaptation, small-model training and evaluation. Health-specific tasks and post-training cases remain in the independent health series.','汎用のモデル適応、小規模モデル学習、評価を扱います。健康分野のタスクと追加学習事例は独立シリーズに配置します。'),
[('TRL SFTTrainer','https://huggingface.co/docs/trl/sft_trainer'),('PEFT','https://huggingface.co/docs/peft/')]),
('data',T('数据治理与数据引擎','Data Governance & Processing','データガバナンスと処理基盤'),T('从接入、清洗与标注，形成可追溯、可重建的数据集。','Build traceable, reconstructable datasets through ingestion, cleaning and annotation.','取込、クレンジング、アノテーションから、追跡・再構築可能なデータセットを作ります。'),[
(T('接入与同步','Ingestion & synchronization','取込と同期'),T('多源数据接入与增量同步','Multi-source data ingestion and incremental synchronization','複数ソースのデータ取込と増分同期'),T('接入文件、API 和数据库变更，保留来源、版本与断点。','Ingest files, APIs and database changes, retaining provenance, versions and offsets.','ファイル、API、DB 変更を取り込み、出所、版、オフセットを保持します。')),
(T('存储与元数据','Storage & metadata','ストレージとメタデータ'),T('数据资产存储与元数据管理','Data-asset storage and metadata management','データ資産保存とメタデータ管理'),T('管理原始记录、结构化数据、目录、分区和版本。','Manage raw records, structured data, catalogs, partitions and versions.','原記録、構造化データ、カタログ、パーティション、版を管理します。')),
(T('清洗与转换','Cleaning & transformation','クレンジングと変換'),T('数据清洗转换与质量治理','Data cleaning, transformation and quality governance','データの洗浄・変換と品質管理'),T('解析、映射、去重、质量校验与异常数据隔离。','Parse, map, deduplicate, validate quality and quarantine invalid data.','解析、マッピング、重複除去、品質検査、不正データの隔離を行います。')),
(T('任务与算子调度','Task & operator execution','タスクと演算子実行'),T('数据任务时序调度与分布式算子执行','Data-task sequencing and distributed operator execution','データタスクの実行順序制御と分散演算子実行'),T('管理批次、依赖、并发、进度、重试和失败补偿。','Manage batches, dependencies, concurrency, progress, retries and compensation.','バッチ、依存、並行数、進捗、再試行、補償処理を管理します。')),
(T('标注与复核','Annotation & review','アノテーションとレビュー'),T('数据标注生产与质量复核','Data-annotation operations and quality review','データアノテーション運用と品質審査'),T('模型预标注、人工复核、冲突裁决、标签修订和抽检。','Combine model pre-labeling, human review, adjudication, revisions and sampling.','モデル事前ラベル、人手レビュー、裁定、改訂、抽出検査を組み合わせます。')),
(T('数据集与血缘','Datasets & lineage','データセットとリネージ'),T('数据集版本管理与全链路追溯','Dataset version management and end-to-end traceability','データセット版管理と全工程の追跡'),T('划分与冻结数据，记录血缘、权限、审计及删除影响。','Split and freeze datasets; track lineage, access, auditing and deletion impact.','データを分割・固定し、系譜、アクセス、監査、削除影響を追跡します。'))],
['Ingestion / CDC','Quality / Cleaning','Annotation / Review','Dataset Freeze','Controlled Export'],
T('代表项目：数据接入平台、清洗算子引擎、标注服务与数据集管理。CDC 捕获变化，Celery 执行任务，清洗逻辑与标签语义由各自服务负责。','Representative projects cover ingestion, cleaning operators, annotation and datasets. CDC captures changes; Celery runs tasks; domain services own transformation and label semantics.','取込基盤、クレンジング演算子、アノテーション、データセット管理を扱います。CDC は変更を捕捉し、Celery はタスクを実行し、各サービスが変換とラベルの意味を担います。'),
[('Debezium','https://debezium.io/documentation/'),('Celery','https://docs.celeryq.dev/'),('Apache Arrow','https://arrow.apache.org/docs/')]),
('health',T('运动健康与可穿戴智能','Sports Health & Wearable Intelligence','スポーツヘルスとウェアラブル知能'),T('独立健康系列：以运动科学、生理时序和个人智能组织项目。','An independent health series grounded in sports science, physiological time series and personal intelligence.','独立した健康シリーズとして、スポーツ科学、生理時系列、個人向け知能を扱います。'),[
(T('生理数据与质量','Physiological data & quality','生理データと品質'),T('生理时序数据管理与观测质量评估','Physiological time-series management and observation-quality assessment','生理時系列の管理と観測品質評価'),T('处理有效观测、缺失、佩戴归属、来源和时间对齐。','Handle valid observations, missing data, wearer attribution, provenance and alignment.','有効観測、欠測、装着者、出所、時刻整合を扱います。')),
(T('个体基线与状态','Personal baseline & state','個人ベースラインと状態'),T('个体基线建模与纵向状态分析','Individual-baseline modeling and longitudinal-state analysis','個人基準のモデル化と長期状態分析'),T('建立个体参照，解释基线偏离、恢复趋势与不确定性。','Establish individual references and interpret deviations, recovery trends and uncertainty.','個人の基準を作り、偏差、回復傾向、不確実性を解釈します。')),
(T('运动负荷与计划','Training load & planning','トレーニング負荷と計画'),T('运动负荷评估与训练计划调整','Training-load assessment and plan adjustment','運動負荷評価とトレーニング計画調整'),T('连接负荷、训练阶段、时长、强度与计划调整。','Connect training load, phases, duration and intensity to plan adjustments.','負荷、段階、時間、強度を計画調整につなげます。')),
(T('洞察与个人教练','Insight & personal coaching','インサイトと個人コーチ'),T('健康洞察生成与个人教练服务','Health-insight generation and personal-coaching services','健康インサイト生成と個人コーチサービス'),T('计算产生结构化事实，解释附带证据，行动经过用户确认。','Compute structured facts, explain with evidence and require user confirmation for actions.','構造化事実を計算し、証拠付きで説明し、行動には利用者の確認を求めます。')),
(T('健康领域模型','Health-domain models','健康分野のモデル'),T('健康领域样本建设与模型适配','Health-domain example development and model adaptation','健康分野サンプル整備とモデル適応'),T('组织健康领域样本、后训练与场景评测，保留数据和效果边界。','Organize health examples, post-training and scenario evaluation with explicit data and validity limits.','健康サンプル、追加学習、場面別評価を構成し、データと有効性の範囲を明示します。')),
(T('设备与端云应用','Devices & edge–cloud apps','デバイスとエッジ・クラウド'),T('可穿戴设备交互与端云协同','Wearable-device interaction and edge-cloud coordination','ウェアラブル機器連携と端末・クラウド協調'),T('展示语音动作、设备回执、本地推理、同步和个人数据交互。','Explore voice actions, device acknowledgements, local inference, synchronization and personal-data interaction.','音声操作、デバイス応答、ローカル推論、同期、個人データ操作を扱います。'))],
['Observation','Quality / Baseline','State / Evidence','Insight / Candidate','User Feedback'],
T('本系列围绕运动健康公司的领域研发工作展开。Vantage 与 Pocket 作为应用入口，生理算法、领域模型和设备集成分别展开。','This series explores domain R&D in the sports-health industry. Vantage and Pocket provide application entry points, with dedicated topics for physiological algorithms, domain models and device integration.','スポーツヘルス企業での分野研究開発を背景とします。Vantage と Pocket を入口に、生理アルゴリズム、分野モデル、デバイス統合を個別に説明します。'),
[('Vantage',B+'vantage/'),('Pocket',B+'pocket/'),('PhysioNet','https://physionet.org/')])]

ROW_REFS={
 'backend':[['New API'],['New API'],['New API'],['New API'],['Celery']],
 'cloud':[[],[],[],[],['OpenTelemetry']],
 'infra':[[],[],['vLLM','SGLang'],['vLLM','SGLang'],['vLLM Ascend','SGLang']],
 'agent':[['AgentScope'],['AgentScope'],[],['MCP'],[]],
 'posttraining':[['TRL SFTTrainer'],['PEFT'],[],[],[]],
 'data':[['Debezium'],['Apache Arrow'],[],['Celery'],[],['Apache Arrow']],
 'health':[[],[],[],[],[],[]],
}

UI={
'overview':T('项目概览','Project overview','プロジェクト概要'),'contents':T('技术方向','Technical domains','技術分野'),'portfolio':T('工程作品集','Portfolio','作品集'),'scope':T('项目背景与公开范围','Context & public scope','背景と公開範囲'),'stack':T('技术栈与小模块','Stack & submodules','技術構成とサブモジュール'),'mechanism':T('核心机制','Mechanisms','主要な仕組み'),'practice':T('项目设计','Project design','プロジェクト設計'),'evidence':T('参考与验证','References & validation','参考資料と検証'),'layer':T('小模块','Submodule','サブモジュール'),'tech':T('能力定位','Capability focus','能力の位置付け'),'role':T('职责与设计重点','Responsibilities & design focus','責務と設計上の要点'),'context':T('云服务与 AI 组织','Cloud Services & AI Organization','クラウドサービス・AI 組織'),'healthcontext':T('运动健康研发 · 独立项目系列','Sports-health R&D · Independent project series','独立したスポーツヘルス分野・別の会社'),'explain':T('图解表示职责顺序，不代表内部部署拓扑或所有组件必须串行执行。','The diagram explains responsibilities, not an internal deployment topology or mandatory serial execution.','図は責務の流れを説明するもので、内部の配備構成や必須の直列実行を示しません。'),'boundary':T('公开项目说明区分组件机制、个人设计与集成、设计方案和已验证结果。框架版本、实现状态与性能结论以具体项目证据为准。','Public descriptions distinguish component mechanisms, personal design and integration, design proposals and validated results. Versions, implementation status and performance claims require project-specific evidence.','公開説明では、部品の仕組み、個人の設計・統合、設計案、検証済み結果を区別します。版、実装状態、性能は案件ごとの証拠に基づきます。'),'method':T('场景与约束 → 架构与机制 → 实现与验证','Scenario & constraints → Architecture & mechanisms → Implementation & validation','場面と制約 → 構成と仕組み → 実装と検証'),'validation':T('验证提纲','Validation outline','検証項目'),'validtext':T('功能与协议正确性、权限与隔离、重试与恢复、容量与性能、版本与复现条件。设计目标和真实测量分别展示。','Validate function and protocol correctness, authorization and isolation, retries and recovery, capacity and performance, versions and reproducibility. Separate targets from measurements.','機能とプロトコル、認可と分離、再試行と復旧、容量と性能、版と再現条件を検証し、目標と実測を区別します。'),'zoom':T('放大图解 ↗','Enlarge diagram ↗','図を拡大 ↗'),'nextstep':T('下一步 →','Next step →','次のステップ →'),'previous':T('← 上一章','← Previous','← 前へ'),'next':T('下一章 →','Next →','次へ →'),'present':T('演示模式','Present','プレゼン'),'fullscreen':T('全屏 ↗','Fullscreen ↗','全画面 ↗'),'close':T('关闭 ×','Close ×','閉じる ×'),'menu':T('章节目录 ☰','Contents ☰','目次 ☰'),'help':T('阅读与演示','Reading & presentation','閲覧とプレゼン'),'helptext':T('← / → 切换章节；标签获焦时切换视图。P 演示，F 全屏，Esc 关闭。','← / → navigate chapters; focused tabs switch views. P presents, F toggles fullscreen, Esc closes.','← / → で章を移動。タブにフォーカス中はビューを切替。P はプレゼン、F は全画面、Esc は終了。'),'figure':T('技术机制图解','Technical diagram','技術図解'),'skip':T('跳到正文','Skip to content','本文へ'),'hero':T('按技术方向，阅读工程项目','Explore engineering by technical domain','技術分野からプロジェクトを読む'),'intro':T('后端、分布式系统、训练与推理、Agent、后训练和数据治理构成平台工程主线。运动健康形成独立系列，保留自己的领域语义与项目背景。','Backend systems, distributed services, infrastructure, agents, post-training and data governance form the platform-engineering thread. Sports health is an independent series with its own domain language and context.','バックエンド、分散サービス、インフラ、Agent、追加学習、データガバナンスを基盤技術の主軸とし、スポーツヘルスは独自の文脈を持つ別シリーズとして構成します。'),'open':T('进入项目 →','Explore project →','プロジェクトへ →'),'reference':T('技术参考资料','Technical references','技術参考資料'),'resume':T('技术项目目录','Technical project index','技術プロジェクト一覧')}

for L,lang,filename in [(1,'en','index.html'),(0,'zh-CN','zh.html'),(2,'ja','ja.html')]:
 def tr(key):return UI[key][L]
 def text(x):return e(x[L] if isinstance(x,list) else x)
 def rowrefs(domain,index,references):
  return ''
  selected=ROW_REFS[domain][index]
  links=[f'<a href="{e(url,quote=True)}" target="_blank" rel="noopener noreferrer">{e(name)}</a>' for name,url in references if name in selected]
  return '<small class="component-ref">ref: '+', '.join(links)+'</small>' if links else ''
 def links():return '<select id="language-select" aria-label="Language / 语言 / 言語">'+''.join(f'<option value="{f}"'+(' selected' if f==filename else '')+f'>{n}</option>' for f,n in [('index.html','English'),('zh.html','简体中文'),('zh-Hant.html','繁體中文'),('ja.html','日本語')])+'</select>'
 nav='<a href="#overview" data-nav="overview"><span class="nav-num">00</span><span>'+tr('overview')+'<small>OVERVIEW</small></span><span class="nav-arrow">↗</span></a>'
 cards=''
 for n,d in enumerate(D,1):
  id,title,intro,rows,flow,work,refs=d
  nav+=f'<a href="#{id}" data-nav="{id}"><span class="nav-num">{n:02d}</span><span>{text(title)}<small>PROJECT SERIES {n:02d}</small></span><span class="nav-arrow">↗</span></a>'
  cards+=f'<a href="#{id}" data-goto="{id}"><span>{n:02d} / '+('HEALTH' if id=='health' else 'PLATFORM')+f'</span><h3>{text(title)}</h3><p>{text(intro)}</p><b>↗</b></a>'
 overview=f'<section class="chapter overview" id="overview" data-chapter="overview"><p class="eyebrow">ENGINEERING PROJECTS / 2026</p><p class="author">Friedrich · Vladimir · Fuh · von · Blücher</p><div class="hero-copy"><h1>Systems, Models<br><em>&amp; Intelligence.</em></h1><p class="hero-zh">{tr("hero")}</p><p class="hero-intro">{tr("intro")}</p></div><div class="overview-topics project-index">{cards}</div></section>'
 overview=overview[:-10]+gallery('overview',L)+'</section>'
 chapters=''
 for n,d in enumerate(D,1):
  id,title,intro,rows,flow,work,refs=d
  status=tr('healthcontext' if id=='health' else 'context')
  tabs=''.join(f'<button type="button" role="tab" id="tab-{id}-{v}" data-view="{v}" aria-controls="panel-{id}-{v}" aria-selected="{str(i==0).lower()}" tabindex="{0 if i==0 else -1}">{i+1:02d} {tr(v)}</button>' for i,v in enumerate(['stack','mechanism','practice','evidence']))
  table='<div class="table-scroll"><table class="stack-table"><thead><tr>'+''.join('<th>'+tr(k)+'</th>' for k in ['layer','tech','role'])+'</tr></thead><tbody>'+''.join('<tr><td>'+text(a)+'</td><td><span class="capability-focus">'+text(b)+'</span>'+rowrefs(id,i,refs)+'</td><td>'+text(c)+'</td></tr>' for i,(a,b,c) in enumerate(rows))+'</tbody></table></div>'
  nodes='';arrows=''
  for i,label in enumerate(flow):
   x=24+i*180
   nodes+=f'<g class="graph-node" data-node="{i}"><rect x="{x}" y="45" width="164" height="75"/><text x="{x+12}" y="69" class="svg-num">0{i+1}</text><text x="{x+12}" y="96">{e(label)}</text></g>'
   if i<4:arrows+=f'<path d="M{x+164} 82h16" marker-end="url(#arrow-{id})"/>'
  svg=f'<svg class="architecture" viewBox="0 0 940 155" role="img" aria-labelledby="diagram-title-{id}"><title id="diagram-title-{id}">{text(title)}</title><defs><marker id="arrow-{id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M1 1L9 5L1 9"/></marker></defs>{arrows}{nodes}</svg>'
  stepbuttons=''.join(f'<button class="flow-step" type="button" data-step="{i}" aria-pressed="{str(i==0).lower()}"><span>0{i+1}</span>{text(rows[min(i,len(rows)-1)][0])}</button>' for i in range(5))
  notes=''.join(f'<p data-step-note="{i}"'+(' hidden' if i else '')+'>'+text(rows[min(i,len(rows)-1)][2])+'</p>' for i in range(5))
  panels={'stack':table,'mechanism':f'<figure class="technical-figure"><div class="diagram-toolbar"><span>FIG. {n:02d} / RESPONSIBILITY MAP</span><button type="button" class="text-button zoom-figure">{tr("zoom")}</button></div><div class="diagram-scroll">{svg}</div><figcaption>{tr("explain")}</figcaption></figure><div class="flow-controls">{stepbuttons}</div><div class="step-explanation" aria-live="polite">{notes}</div><div class="step-actions"><span>{tr("method")}</span><button type="button" class="button next-step">{tr("nextstep")}</button></div>',
  'practice':f'<div class="panel-intro"><h2>{tr("scope")}</h2><p>{text(work)}</p></div><div class="decision-list">'+''.join(f'<article><span class="decision-index">{i+1:02d}</span><div><h3>{text(a)}</h3><p>{text(c)}</p><p class="capability-label">{text(b)}</p>{rowrefs(id,i,refs)}</div></article>' for i,(a,b,c) in enumerate(rows))+'</div>',
  'evidence':f'<div class="evidence-grid"><div><p class="eyebrow">EVIDENCE / SCOPE</p><h2>{tr("validation")}</h2><p>{tr("validtext")}</p><p>{tr("boundary")}</p><p>{status}</p></div><aside class="references"><h3>{tr("reference")}</h3><ol>'+''.join(f'<li><a href="{url}" target="_blank" rel="noopener noreferrer">ref: {e(t)} ↗</a></li>' for t,url in refs)+'</ol></aside></div>'}
  panels['mechanism']=gallery(id,L)
  panels['practice']=dossier(id,L)+panels['practice']
  panels['stack']+='<a class="dossier-link" href="#'+id+'/practice" data-open-view="practice">'+T('查看项目档案与关键处理 →','View project dossier and operational decisions →','記録と主要処理を見る →')[L]+'</a>'
  chapters+=f'<section class="chapter" id="{id}" data-chapter="{id}" aria-labelledby="heading-{id}"><div class="chapter-heading"><p class="eyebrow">{n:02d} / PROJECT SERIES</p><p class="project-context">{status}</p><h1 id="heading-{id}">{text(title)}</h1><p class="chapter-lead">{text(intro)}</p></div><div class="view-tabs" role="tablist" aria-label="{text(title)}">{tabs}</div>'+''.join(f'<div class="view-panel" role="tabpanel" id="panel-{id}-{v}" data-panel="{v}" aria-labelledby="tab-{id}-{v}">{c}</div>' for v,c in panels.items())+'</section>'
 ui={key:tr(key) for key in UI}
 ui.update({'again':T('重新讲解 ↺','Restart ↺','最初から ↺')[L],'exitpresent':T('退出演示','Exit presentation','プレゼン終了')[L],'exitfull':T('退出全屏 ↙','Exit fullscreen ↙','全画面終了 ↙')[L],'unavailable':T('全屏不可用','Fullscreen unavailable','全画面は利用できません')[L]})

 ui.update({
 'version':RELEASE,'updated':UPDATED,
 'checkupdate':T('检查更新','Check for updates','更新を確認')[L],
 'checking':T('正在检查…','Checking…','確認中…')[L],
 'current':T('已是最新版本','You are up to date','最新版です')[L],
 'updatefailed':T('检查失败，请重试','Check failed; try again','確認失敗・再試行してください')[L],
 'loadnew':T('加载新版本 →','Load new version →','新版を読み込む →')[L],
 'fit':T('适配屏幕','Fit to screen','画面に合わせる')[L],
 'scale':T('图解缩放','Diagram zoom','図の拡大率')[L]
 })
 releasebar=f'<div class="release-bar"><span>{RELEASE} · {UPDATED}</span><button type="button" id="check-update" class="text-button">{ui["checkupdate"]}</button><span id="update-status" role="status"></span><a id="load-update" hidden>{ui["loadnew"]}</a></div>'
 zoomtools=f'<div class="figure-zoom-controls"><label for="figure-scale">{ui["scale"]}</label><input id="figure-scale" type="range" min="50" max="300" step="25" value="100"><output id="figure-scale-value">100%</output><button type="button" class="text-button" id="figure-fit">{ui["fit"]}</button></div>'
 switch=''.join(f'<link rel="alternate" hreflang="{code}" href="{B}landscape/{f}">' for code,f in [('en','index.html'),('zh-CN','zh.html'),('zh-Hant','zh-Hant.html'),('ja','ja.html')])
 h=f'''<!doctype html><html lang="{lang}" data-theme="google"><head><meta charset="utf-8"><script>try{{document.documentElement.dataset.theme=localStorage.getItem("landscape-theme")==="academic"?"academic":"google"}}catch{{}}</script><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="{e(tr('intro'))}"><meta name="theme-color" content="#f7f7f2"><title>{tr('overview')} · Friedrich von Blücher</title>{switch}<link rel="stylesheet" href="style.css?v={RELEASE}"><script id="site-locale" type="application/json">{json.dumps(ui,ensure_ascii=False)}</script><script src="site.js?v={RELEASE}" defer></script></head><body><a class="skip-link" href="#main">{tr('skip')}</a><header class="site-header"><a class="brand" href="#overview" data-goto="overview">F. V. F. VON BLÜCHER<span>ENGINEERING &amp; RESEARCH</span></a><nav><a href="{B}">{tr('portfolio')} ↗</a><a href="https://github.com/Advance-Technology-of-Business-AI-Lab">GitHub ↗</a></nav>{links()}<select id="theme-select" aria-label="{T('视觉风格','Visual style','表示スタイル')[L]}"><option value="google">Google</option><option value="academic">{T('学术风格','Academic','学術スタイル')[L]}</option></select><button type="button" class="mobile-menu text-button" aria-expanded="false" aria-controls="chapter-sidebar">{tr('menu')}</button></header><div class="site-layout"><aside class="sidebar" id="chapter-sidebar"><p class="eyebrow">{tr('contents')}</p><nav aria-label="{tr('contents')}">{nav}</nav><div class="sidebar-edition"><span>ENGINEERING PROJECT DOSSIER</span><span>2026 / EDITION 05</span></div></aside><div class="main-shell"><div class="reader-toolbar"><div><span id="chapter-counter" class="toolbar-index">01 / 08</span><span id="toolbar-title" class="toolbar-title">{tr('overview')}</span></div><div class="reader-actions"><button type="button" id="present-toggle" aria-pressed="false">{tr('present')}</button><button type="button" id="fullscreen-toggle" aria-pressed="false">{tr('fullscreen')}</button><button type="button" id="help-toggle" aria-label="{tr('help')}">?</button></div></div><main id="main" tabindex="-1">{overview}{chapters}</main><footer class="chapter-footer"><p id="chapter-position"></p><div><button type="button" id="previous-chapter" class="text-button">{tr('previous')}</button><button type="button" id="next-chapter" class="button">{tr('next')}</button></div></footer>{releasebar}<div class="site-colophon"><span>Friedrich · Vladimir · Fuh · von · Blücher</span><span>SYSTEMS / MODELS / INTELLIGENCE</span></div></div></div><dialog id="figure-dialog" aria-labelledby="figure-title"><div class="dialog-head"><h2 id="figure-title">{tr('figure')}</h2><button type="button" class="text-button" data-close>{tr('close')}</button></div>{zoomtools}<div id="figure-content" tabindex="0"></div></dialog><dialog id="help-dialog" aria-labelledby="help-title"><div class="dialog-head"><h2 id="help-title">{tr('help')}</h2><button type="button" class="text-button" data-close>{tr('close')}</button></div><p>{tr('helptext')}</p></dialog></body></html>'''
 (P/filename).write_text(h,encoding='utf-8')
 # The old capability-resume route remains a project index, without private resume content.
 if L==1:(P/'resume.html').write_text(h.replace('href="en.html"','href="en.html"'),encoding='utf-8')
(P/'version.json').write_text(json.dumps({'version':RELEASE,'updatedAt':UPDATED}),encoding='utf-8')
print('Built three complete localized editions and project-index compatibility route.')

# Windows native conversion is deterministic and requires no external translation service.
import ctypes
def traditional(s):
    api=ctypes.windll.kernel32.LCMapStringEx
    size=api('zh-TW',0x04000000,s,len(s),None,0,None,None,0)
    if not size: raise RuntimeError('Traditional Chinese conversion failed')
    buf=ctypes.create_unicode_buffer(size)
    api('zh-TW',0x04000000,s,len(s),buf,size,None,None,0)
    return buf[:size].replace('后','後').replace('云','雲')
source=(P/'zh.html').read_text(encoding='utf-8')
# Convert visible prose, metadata, UI dictionaries and accessibility labels, not URLs or selectors.
from html.parser import HTMLParser
import re
class Convert(HTMLParser):
    def __init__(self):super().__init__(convert_charrefs=False);self.out=[];self.script=False;self.locale=False
    def handle_decl(self,d):self.out.append('<!'+d+'>')
    def handle_starttag(self,tag,attrs):
        self.script=tag=='script' if tag=='script' else self.script
        if tag=='script':self.locale=dict(attrs).get('id')=='site-locale'
        raw=self.get_starttag_text()
        if tag=='html':raw=raw.replace('zh-CN','zh-Hant')
        for key,value in attrs:
            if value and key in ['aria-label','content'] and re.search('[\u4e00-\u9fff]',value):raw=raw.replace(value,traditional(value))
        if tag=='option':
            raw=raw.replace('value="zh.html" selected','value="zh.html"').replace('value="zh-Hant.html"','value="zh-Hant.html" selected')
        self.out.append(raw)
    def handle_endtag(self,tag):
        self.out.append('</'+tag+'>')
        if tag=='script':self.script=False;self.locale=False
    def handle_data(self,d):
        if self.locale:
            values=json.loads(d);self.out.append(json.dumps({k:traditional(v) for k,v in values.items()},ensure_ascii=False))
        elif self.script:self.out.append(d)
        else:self.out.append(traditional(d) if re.search('[\u4e00-\u9fff]',d) else d)
    def handle_entityref(self,n):self.out.append('&'+n+';')
    def handle_charref(self,n):self.out.append('&#'+n+';')
c=Convert();c.feed(source);(P/'zh-Hant.html').write_text(''.join(c.out),encoding='utf-8')
(P/'en.html').write_text((P/'index.html').read_text(encoding='utf-8'),encoding='utf-8')
print('Default English; Simplified Chinese, Traditional Chinese and Japanese editions built.')
