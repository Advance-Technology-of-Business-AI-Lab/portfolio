from html import escape as e
def T(z,en,ja):return [z,en,ja]
# Contributions below describe inspectable documentation/design deliverables.
# They deliberately do not invent production ownership, dates or performance.
DATA={
'backend':[
T('统一模型服务的接入、访问权限、配额与用量结算，降低不同供应协议带来的集成成本。','Unify model access, permissions, quota and usage settlement across provider protocols.','提供元ごとのモデル接続、権限、クォータ、精算を統合します。'),
T('包含 AI 网关、身份权限、路由转发与平台账务；模型训练和供应服务作为相邻系统。','Covers the AI gateway, access control, routing and accounting; training and providers are adjacent systems.','AI ゲートウェイ、認可、経路、会計を対象とし、学習と提供元は隣接系とします。'),
T('可核对的个人交付：模型服务架构图谱、请求时序和逻辑数据建模；系统扩展按接口与机制展开。','Inspectable personal deliverables: model-service architecture atlas, request sequences and logical data modeling; extensions are explained by interface and mechanism.','確認可能な個人成果は構成図集、要求時系列、論理データモデルです。拡張は API と仕組みで説明します。'),
T('平台职责图、流式请求时序、身份与路由关系、结算状态机及任务提交方案。','Responsibility map, streaming sequence, identity/routing model, settlement state machine and task-commit design.','責務図、配信時系列、ID・経路モデル、精算状態遷移、タスク確定設計。'),
T('图谱包含版本化源码走读；租户扩展、账务一致性与目标环境性能需分别核验，不用组件能力代替个人实绩。','The atlas includes revision-specific source review; tenancy extensions, ledger consistency and target-host performance need separate validation.','版別ソース分析を含みます。テナント拡張、会計整合、対象環境性能は別途検証します。'),
T('断连后先核对供应方用量；同一操作 ID 避免重复结算；配置保存与实例生效分别回报。','Reconcile provider usage after disconnects; deduplicate settlement by operation ID; distinguish configuration save from application.','切断後の利用量照合、操作 ID による二重精算防止、保存と適用の別報告。')],
'cloud':[
T('让跨区域服务在配置变化、局部故障与观测过期时，仍能按明确边界调度和恢复。','Maintain scoped traffic decisions and recovery through configuration changes, regional failures and stale observations.','設定変更、地域障害、古い観測の下で範囲を限定した流量制御と復旧を行います。'),
T('GSLB 配置、状态传播、本地选址、健康判定与入口控制分开描述；业务端点和外部网络单独验证。','Separates GSLB configuration, replication, local selection, health and ingress control; endpoints and external paths are verified separately.','GSLB 設定、複製、選址、正常性、入口制御を分け、業務端点と外部経路を別検証します。'),
T('可核对的个人交付：GSLB 工程手册、算子矩阵与状态收敛设计整理，建立故障场景到控制动作的解释链。','Inspectable personal deliverables: GSLB handbook, operator matrix and convergence design, connecting failure scenarios to control actions.','確認可能な個人成果は GSLB 手引き、演算子表、収束設計と障害・操作の対応です。'),
T('多区域职责图、配置生效时序、健康与入口控制图、切换回切流程和引擎迁移方案。','Regional map, application sequence, health/ingress model, failover/failback flow and engine migration design.','地域構成、適用時系列、正常性・入口モデル、切替復帰フロー、移行設計。'),
T('资料明确区分 Accepted、Applied、Verified；恢复时延与路由收敛目标不能直接当作业务实测结果。','Materials distinguish Accepted, Applied and Verified; recovery targets are not production measurements.','Accepted・Applied・Verified を区別し、復旧目標を本番実測値とはしません。'),
T('过期观测进入 Unknown；复制成功不等于本地生效；单 AZ 故障仅在容量与外部证据满足时执行限定范围动作。','Expire observations to Unknown; separate replication from application; scope AZ actions using capacity and external evidence.','期限切れを Unknown とし、複製と適用を分離し、容量と外部根拠で AZ 操作を限定します。')],
'infra':[
T('把训练与推理的算力准入、运行环境、调度和恢复组织成可解释、可复现的执行链路。','Make training and serving admission, environments, scheduling and recovery reproducible and explainable.','学習・推論の受付、環境、実行管理、復旧を説明・再現可能にします。'),
T('训练基础设施管理作业与检查点；推理基础设施管理模型服务、请求调度与缓存。训练目标属于后训练专题。','Training infra owns jobs/checkpoints; serving infra owns deployment, scheduling and cache. Learning objectives belong to post-training.','学習基盤はジョブと保存点、推論基盤は配備・実行制御・キャッシュを管理します。'),
T('可核对的个人交付：推理部署复盘与技术讲义，梳理运行路径、指标口径、容量计算和异构适配条件。','Inspectable personal deliverables: deployment review and engineering notes covering execution, metrics, capacity and heterogeneous integration.','確認可能な個人成果は配備レビューと、実行・指標・容量・異種対応の技術資料です。'),
T('作业状态图、复现依赖链、Prefill／Decode 时序、KV 容量实验台与 CUDA／Ascend 分层对照。','Job states, reproducibility chain, prefill/decode timeline, KV workbench and CUDA/Ascend comparison.','ジョブ状態、再現関係、Prefill/Decode、KV 計算機、CUDA/Ascend 比較。'),
T('KV 和时序例题为理论示意；GPU 压测、集群发布和硬件支持必须绑定具体模型、版本与目标环境。','KV and timing examples are illustrative; GPU benchmarks, rollout and hardware support require pinned models, versions and hosts.','KV・時間例は模式例で、GPU 測定、配備、対応状況はモデル・版・環境を固定して検証します。'),
T('排队与首字延迟分开统计；检查点先校验再续训；缓存估算不把权重和临时空间混为可用容量。','Separate queueing from TTFT; validate checkpoints before resume; distinguish KV estimates from full device memory.','待機と TTFT を分け、保存点を検証して再開し、KV と装置全体の容量を区別します。')],
'agent':[
T('让多智能体任务在工具执行、委派、取消与中断恢复时保持清晰状态和可追踪结果。','Keep multi-agent tasks explicit and traceable across tools, delegation, cancellation and recovery.','ツール、委任、取消、復旧をまたいでタスクの状態と結果を追跡します。'),
T('应用目标、框架、执行内核、上下文与工具宿主分层；模型只提出候选动作，执行层核对权限。','Separate application, framework, core, context and tool host; the model proposes and execution checks authority.','アプリ、枠組み、コア、文脈、ツールを分け、モデル提案を実行層が認可します。'),
T('可核对的个人交付：Agent 内核讲义、任务交互与恢复机制说明；平台规划与样例实验分别标明。','Inspectable personal deliverables: runtime notes and task/recovery designs, with platform plans distinguished from sample experiments.','確認可能な個人成果は実行基盤資料とタスク・復旧設計です。計画と例題実験を区別します。'),
T('运行职责图、工具调用闭环、三类协作模式、恢复状态图、上下文生命周期与代码索引方案。','Runtime map, tool loop, collaboration modes, recovery states, context lifecycle and code-index design.','実行構成、ツールループ、協調方式、復旧状態、文脈とコード索引設計。'),
T('讲义记录了 CPU 样例、双进程交互和恢复练习；框架源码走读与生产服务运行结果分开描述。','Notes record CPU examples, two-process interaction and recovery exercises; source walkthroughs are distinct from production operation.','CPU 例題、2 プロセス連携、復旧演習の記録と、本番運用・ソース分析を区別します。'),
T('派发前保存动作意图；结果不确定时先按动作 ID 对账；工具结果进入上下文前保留来源和权限边界。','Save intent before dispatch; reconcile uncertain action IDs; retain provenance and authorization boundaries for tool outputs.','配信前の意図保存、不明な操作 ID の照合、ツール結果の出典・権限管理。')],
'posttraining':[
T('把模型能力目标转成样本、监督范围和评测规则，使版本迭代有可比较的依据。','Turn capability goals into examples, supervision and evaluation rules for comparable iteration.','能力目標をサンプル、監督範囲、評価規則へ落とし込みます。'),
T('包含样本设计、监督适配、小模型任务与效果评估；作业运行和硬件调度由 Infra 承担。','Covers examples, supervised adaptation, small-model tasks and evaluation; infra owns job execution and hardware.','サンプル、追加学習、小型タスク、評価を対象とし、実行と機器は基盤が管理します。'),
T('公开呈现的个人工作：训练任务拆解、样本与评测流程整理；通用方法和健康领域训练需求分开归档。','Personal work presented here: task decomposition and sample/evaluation workflow design, separating general methods from health requirements.','個人作業としてタスク分解とサンプル・評価手順を示し、汎用手法と健康要件を分けます。'),
T('能力矩阵、监督掩码示意、LoRA 更新图、NLU 任务结构、分组划分及发布门槛。','Capability matrix, supervision mask, LoRA updates, NLU structure, grouped splits and promotion gates.','能力表、監督マスク、LoRA、NLU 構造、グループ分割、公開基準。'),
T('当前公开内容为方法与设计；具体模型训练成绩、数据规模和增益需附实验记录，不用示例代替结果。','Public content describes methods/design; model scores, dataset sizes and gains require experiment records.','公開内容は手法・設計で、モデル成績、規模、改善幅には実験記録が必要です。'),
T('先分组再生成窗口；逐样本检查损失掩码；基座与候选在相同测试、模板和解码条件下比较。','Split groups before windows; inspect loss masks per sample; compare base/candidate with fixed tests, templates and decoding.','窓化前の分割、各サンプルのマスク点検、同条件での基盤・候補比較。')],
'data':[
T('把多源接入、清洗、任务调度和标注串成可追溯的数据生产流程。','Connect ingestion, cleaning, scheduling and annotation into traceable data production.','取込、洗浄、実行管理、ラベル付けを追跡可能な生産工程にします。'),
T('通用数据引擎管理内容、版本与执行；健康数据语义留在独立领域项目中。','The generic engine manages data, versions and execution; health semantics remain in the independent domain.','汎用エンジンはデータ・版・実行を管理し、健康固有の意味は独立案件に残します。'),
T('公开呈现的个人工作：数据平台需求梳理、执行边界与版本血缘设计；通用引擎是据需求抽象的设计视图。','Personal work presented here: requirements, execution boundaries and lineage design; the generic engine is a requirements-derived design view.','個人作業として要件、実行境界、系譜設計を示します。汎用図は要件から抽象化した設計です。'),
T('接入架构、CDC 位点时序、清洗 DAG、算子提交边界、标签修订与清单血缘图。','Ingestion map, CDC sequence, cleaning DAG, commit boundary, label revisions and manifest lineage.','取込図、CDC 時系列、洗浄 DAG、確定境界、ラベル改訂、清単系譜。'),
T('资料包含需求与建议选型；接口联通、数据规模和生产执行能力需要分别验收。','Materials include requirements and proposed choices; integration, scale and production execution need separate acceptance.','要件と候補構成を含み、API 連携、規模、本番実行は別々に検収します。'),
T('对象落盘后才提交可消费目录；异常记录隔离留因；冻结清单仍保留删除和授权撤回的影响追踪。','Expose catalog entries after object validation; quarantine with reasons; track deletion and revocation across frozen manifests.','保存後の検証・公開、異常理由の保持、固定清単に及ぶ削除・撤回の追跡。')],
'health':[
T('围绕生理观测、训练负荷和个体变化提供有证据的解释与可确认的调整建议。','Use physiological observations, load and personal change for grounded explanations and confirmable suggestions.','生理観測、運動負荷、個人変化から根拠ある説明と確認可能な提案を作ります。'),
T('算法 SDK、个体状态、AI Insight 与设备协同分别成项；独立于云服务与 AI 组织系列。','Treat algorithm SDK, personal state, AI Insight and device integration as separate topics, independent of the cloud/AI series.','アルゴリズム SDK、個人状態、AI Insight、機器連携を分け、クラウド系列から独立させます。'),
T('可核对的个人交付：算法能力分析图、云端算法与自适应计划设计、数据与训练需求整理。','Inspectable personal deliverables: algorithm capability analysis, cloud-algorithm/adaptive-plan design and data/training requirements.','確認可能な個人成果は算法機能分析、クラウド計算・適応計画設計、データ・学習要件です。'),
T('跨平台算法地图、输入输出契约、个体基线、负荷计划、证据洞察、模型适配和设备回执设计。','SDK map, I/O contract, baseline, load/plan, evidence insights, model adaptation and device receipts.','SDK 図、入出力契約、基準、負荷計画、根拠説明、モデル適応、機器応答設計。'),
T('SDK 图依据 v1.2.117 分析；确定性算法、合成曲线与模型设计不代表临床有效性或真实个体效果。','The SDK map follows v1.2.117 analysis; deterministic methods, synthetic curves and model designs are not clinical or individual validation.','SDK 図は v1.2.117 の分析に基づき、算法、合成曲線、設計を臨床・個人効果の検証とはしません。'),
T('质量不合格则输出无效原因；测量、估计与用户反馈分开存储；设备动作以回执而非云端发送成功作为依据。','Return reasons for invalid inputs; separate measurements, estimates and feedback; confirm actions from device receipts.','無効入力の理由を返し、測定・推定・反応を分離し、機器応答で操作結果を確認します。')]
}
HEADERS=[T('业务问题','Problem','課題'),T('系统边界','System boundary','システム境界'),T('个人工作与职责','Personal work & responsibilities','個人作業と責務'),T('可审视交付物','Inspectable deliverables','確認可能な成果物'),T('验证依据与状态','Evidence & validation status','根拠と検証状態'),T('关键处理与异常','Operational decisions & exceptions','主要処理と例外')]
def dossier(domain,L):
 return '<section class="project-dossier"><h2>'+T('项目档案','Project dossier','プロジェクト記録')[L]+'</h2><dl>'+''.join('<div><dt>'+e(h[L])+'</dt><dd>'+e(t[L])+'</dd></div>' for h,t in zip(HEADERS,DATA[domain]))+'</dl></section>'
