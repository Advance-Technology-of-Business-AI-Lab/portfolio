"""Landscape visual atlas. Public explanatory views, not deployment claims.

Material provenance is kept at document/topic level. No private Drive IDs,
company code, production data or unmeasured performance numbers are emitted.
"""
from html import escape as esc
import math
from atlas_i18n import localize
from diagram_layout import mobile

def T(zh,en,ja): return [zh,en,ja]
SPECS={}
SOURCES={
 'gslb':T('GSLB 工程资料：配置、状态、路由与恢复','GSLB engineering notes: configuration, state, routing and recovery','GSLB 技術資料：設定、状態、経路と復旧'),
 'gateway':T('模型服务架构图谱：组件、请求与逻辑数据模型','Model-service architecture atlas: components, requests and logical data model','モデルサービス構成図集：部品、リクエストと論理データモデル'),
 'runtime':T('Agent 与推理 Infra 技术讲义：执行、恢复与容量','Agent and inference engineering notes: execution, recovery and capacity','Agent・推論技術資料：実行、復旧と容量'),
 'health':T('运动健康算法与个体智能设计资料','Sports-health algorithm and personal-intelligence design notes','スポーツヘルスのアルゴリズムと個人知能の設計資料'),
 'sdk':T('STTAlgorithms v1.2.117 能力图：源码分析摘要','STTAlgorithms v1.2.117 capability map: source-analysis summary','STTAlgorithms v1.2.117 機能図：ソース分析の要約'),
 'data':T('数据平台需求与训练联通资料：版本、清单与权限','Data-platform and training-integration notes: versions, manifests and access','データ基盤と学習連携の資料：版、マニフェストと権限'),
 'technical':T('技术机制补充：实现与目标环境需单独验证','Technical design supplement: implementation and target environment require validation','技術設計補足：実装と対象環境は別途検証が必要')}

def add(domain,code,title,kind,items,main,bound,check,source='technical',edges=None,extra=None):
 SPECS.setdefault(domain,[]).append(dict(code=code,title=title,kind=kind,items=items,notes=[main,bound,check],source=source,edges=edges,extra=extra or {}))

# OVERVIEW — separate capability areas; the lifecycle is a reading aid.
add('overview','O01',T('七个技术方向与项目边界','Seven domains, explicit project boundaries','7 分野とプロジェクトの境界'),'map',
 ['Backend / Platform|APIs · tenancy · accounting','Cloud / Distributed|GSLB · state · recovery','Training / Inference|Jobs · serving · accelerators','Agent / Runtime|Coordination · tools · state','Post-training / Eval|SFT · adapters · regression','Data / Governance|CDC · cleaning · lineage','Sports Health|Algorithms · wearable intelligence'],
 T('前六个方向展示平台工程能力，运动健康作为另一家公司背景下的独立系列。','The first six domains cover platform engineering; sports health is a separate company and project series.','最初の 6 分野は基盤技術、スポーツヘルスは別会社の独立シリーズです。'),
 T('这些是能力目录，不表示所有项目共用一套系统或同一次交付。','This is a capability index, not a claim that all projects share one system or delivery.','能力の索引であり、全案件が一つのシステムや納品物という意味ではありません。'),
 T('进入各方向后，分别查看技术栈、机制、项目设计与验证条件。','Open a domain to inspect its stack, mechanisms, project design and validation conditions.','各分野で技術構成、仕組み、設計、検証条件を確認します。'),edges=[])
add('overview','O02',T('从数据到智能应用','From data to intelligent applications','データから知能アプリケーションへ'),'map',
 ['Data Assets|Versioned inputs + labels','Post-training|Frozen recipe + experiment','Model Artifacts|Base + adapter + tokenizer','Serving Infra|Admission + KV + scheduling','Model Gateway|Identity + routing + usage','Agent Applications|State + tools + evaluation','Observability|Traces + quality + failures','Feedback Review|Curate before next dataset'],
 T('数据、训练、模型资产、推理服务与应用形成可追溯的阅读路径。','Read the chain from data and training to model artifacts, serving and applications.','データ、学習、モデル成果物、推論、アプリケーションを追跡します。'),
 T('反馈需要审核与授权；不能直接把所有生产交互变成训练样本。','Feedback requires review and authorization before it becomes training data.','フィードバックは審査と認可を経て学習データにします。'),
 T('每次迭代关联数据集、配置、模型版本与同条件评测。','Link each iteration to dataset, configuration, model version and comparable evaluations.','各反復をデータセット、設定、モデル版、同条件評価に結び付けます。'),edges=[(0,1),(1,2),(2,3),(3,4),(4,5),(5,6),(6,7)])

# 01 BACKEND
add('backend','B01',T('模型服务平台职责图','Model-service platform boundaries','モデルサービスの責務'),'map',
 ['API Client|HTTP / SSE','Access Layer|Identity + model permission','Routing / Relay|Channel selection + adapter','Operator Console|Config + audit','Domain Services|Quota + usage ledger','Persistence|Users · keys · channels','Provider Services|External or self-hosted'],
 T('请求经鉴权与路由进入 Provider；控制台管理配置，账务与持久化各自承担独立职责。','Requests reach providers through access checks and routing; configuration, accounting and persistence have separate responsibilities.','認証と経路選択を経て Provider に接続し、設定、会計、永続化の責務を分けます。'),
 T('逻辑服务不等于独立微服务；租户和账务扩展也不自动等于组件原生能力。','Logical services need not be separate microservices; tenancy and ledger extensions require their own implementation.','論理サービスは独立マイクロサービスとは限らず、拡張機能には別途実装が必要です。'),
 T('核对接口权限、路由约束、存储边界与实际部署版本。','Verify interface permissions, routing constraints, storage boundaries and deployed revision.','API 権限、経路制約、保存範囲、配備版を確認します。'),'gateway',[(0,1),(1,2),(2,6),(3,4),(4,5),(1,5),(2,4)])
add('backend','B02',T('一次流式请求的时序','A streaming request, end to end','ストリーミング要求の時系列'),'sequence',
 ['Client','Gateway','Auth / Quota','Relay','Provider'],
 T('鉴权、模型授权和额度检查通过后选择通道，流式事件再逐步返回客户端。','Authenticate, authorize the model and check quota before selecting a channel and returning streamed events.','認証、モデル認可、クォータ確認後にチャネルを選び、イベントを返します。'),
 T('首段输出后不能盲目换路重放；断连与超时后仍要核对真实用量。','Do not blindly replay after output starts; reconcile actual usage after disconnects or timeouts.','出力開始後の安易な再送を避け、切断やタイムアウト後も実利用量を照合します。'),
 T('追踪请求 ID、首字延迟、取消传播、终态与结算记录。','Trace request ID, time to first token, cancellation propagation, terminal outcome and settlement.','要求 ID、初回トークン時間、取消伝播、終了状態、精算を追跡します。'),'gateway',extra={'messages':[(0,1,'POST model + credentials'),(1,2,'Authenticate / authorize / reserve'),(2,1,'Access context / reservation'),(1,3,'Eligible channel + request'),(3,4,'Provider-specific protocol'),(4,0,'SSE events via relay / gateway'),(0,1,'Disconnect / cancel',1),(1,2,'Reconcile usage + outcome',2)]})
add('backend','B03',T('身份、密钥与模型路由数据','Identity, keys and routing data','ID・キーとモデル経路データ'),'map',
 ['Tenant Scope|Extension boundary','User|Server-derived identity','Virtual Key / Token|Expiry · permissions','Group / Policy|Model access + budget','Channel|Provider credentials','Ability|Group + model + channel','Usage Record|Request + outcome','Ledger Entry|Operation + amount'],
 T('身份、访问令牌、模型策略、通道能力与账务记录形成逻辑关系。','Identity, tokens, model policies, channel capabilities and accounting records form a logical model.','ID、トークン、モデル方針、チャネル能力、会計記録を論理的に関連付けます。'),
 T('这是扩展后的概念模型，连线不证明数据库存在外键；Group 不能直接当作租户隔离。','This extended conceptual model does not prove physical foreign keys; a group is not tenant isolation.','拡張した概念モデルであり、物理外部キーや Group によるテナント分離を保証しません。'),
 T('验证跨租户读取、令牌撤销、模型白名单与请求到账务的可追溯性。','Test cross-tenant access, token revocation, model allowlists and request-to-ledger traceability.','越境アクセス、失効、許可モデル、要求から会計への追跡を試験します。'),'gateway',[(0,1),(1,2),(2,3),(3,5),(4,5),(2,6),(6,7)])
add('backend','B04',T('配额预扣、结算与补偿','Quota reservation and settlement','クォータの予約・精算・補償'),'state',
 ['Validated|Budget and rate checks','Reserved|Operation ID + amount','Executing|Provider may consume tokens','Settled|Actual usage recorded','Reconcile|Outcome / usage uncertain','Released / Refunded|Unused reserve or adjustment'],
 T('额度预扣和最终用量结算分开，差额以明确的释放或调整记录处理。','Reserve budget separately from final usage settlement; release or adjust the difference explicitly.','予算予約と最終利用量精算を分け、差額を明示的に解放・調整します。'),
 T('响应丢失不代表没有消耗；不确定结果进入对账，不能直接全额退款。','A lost response does not imply zero consumption; uncertain outcomes require reconciliation.','応答紛失は利用ゼロを意味せず、不明な結果は照合します。'),
 T('同一操作 ID 重放不会重复扣账；对照预扣、实耗、释放和余额守恒。','Replay one operation ID without double charging; reconcile reservation, usage, release and balance.','同じ操作 ID の再送で二重課金せず、予約・実耗・解放・残高を照合します。'),edges=[(0,1),(1,2),(2,3),(2,4),(4,3),(4,5),(3,5)])
add('backend','B05',T('配置版本与灰度发布','Versioned configuration rollout','設定版と段階的配信'),'state',
 ['Draft|Schema validation','Reviewed|Diff + approval','Canary|Small target set','Applied|Per-instance version','Verified|External behavior','Rollback|Compatible prior version'],
 T('版本经过校验和灰度后应用；对外行为验证通过才完成发布。','Validate and canary a version, apply it, then verify external behavior before promotion.','検証とカナリアを経て適用し、外部動作を確認して昇格します。'),
 T('控制台保存成功不代表所有实例已生效；回滚同样要记录版本与结果。','Saving in the console is not fleet-wide application; rollback also needs versioned outcomes.','管理画面での保存は全体適用ではなく、復旧にも版と結果を記録します。'),
 T('核对配置差异、生效回报、错误率门槛与回滚后的回归。','Check configuration diff, applied acknowledgements, error gates and rollback regression.','設定差分、適用応答、エラー基準、復旧後回帰を確認します。'),edges=[(0,1),(1,2),(2,3),(3,4),(2,5),(4,5)])
add('backend','B06',T('异步任务与可靠提交','Asynchronous work and durable commit','非同期タスクと永続コミット'),'sequence',
 ['API','Task Store','Broker','Worker','Artifacts'],
 T('先建立可查询的任务身份，Worker 按任务与尝试编号执行并提交产物。','Create a queryable task identity; workers execute and commit artifacts by task and attempt IDs.','照会可能なタスク ID を作成し、試行 ID とともに実行・成果物確定を行います。'),
 T('队列重投可能重复执行；ACK、任务终态和业务提交不是同一件事。','Redelivery may repeat execution; queue acknowledgement, task completion and business commit are distinct.','再配信は再実行を起こし得るため、ACK、終了状態、業務確定を分けます。'),
 T('注入 Worker 中断、重复消息和产物写入后崩溃，核对幂等与孤儿清理。','Inject worker interruption, duplicate messages and post-write crashes; check idempotency and orphan cleanup.','Worker 中断、重複配信、書込後停止で冪等性と孤立成果物を確認します。'),extra={'messages':[(0,1,'Create task / operation ID'),(0,2,'Publish / transactional outbox'),(2,3,'Deliver task + attempt'),(3,4,'Write staging artifact'),(3,1,'Commit result reference',2),(3,2,'ACK under configured policy'),(2,3,'Redelivery / retry',1)]})

# 02 CLOUD — GSLB first; query mechanics and ingress route control stay separate.
add('cloud','C01',T('GSLB 多区域职责与故障域','GSLB regions and failure domains','GSLB のリージョンと障害範囲'),'map',
 ['ConfigGW / Controller|Configuration + authorization','Global P2P|Cross-region state scope','Region P2P|Regional replication scope','Region A / AZ 1|Local executor + service','Region A / AZ 2|Local executor + service','Region B / AZ 1|Local executor + service','External Canary|Independent reachability','Observability|Versions + health + route state'],
 T('控制入口、全局与区域状态、本地执行器以及外部拨测按职责和故障域分开。','Separate configuration entry, global and regional state, local executors and external probes by responsibility and failure domain.','設定入口、全体・地域状態、ローカル実行、外部監視を障害範囲ごとに分けます。'),
 T('本地请求路径不逐次依赖跨区域控制面；图是逻辑拓扑，不宣称具体部署数量。','Local request handling does not require a cross-region control call per request; node counts are illustrative.','各要求で地域間制御を呼ばず、図中のノード数は説明用です。'),
 T('按 Region／AZ 核对配置版本、入口可达性、备用容量与撤宣作用域。','Verify configuration versions, reachability, spare capacity and withdrawal scope per Region/AZ.','Region/AZ ごとに設定版、到達性、予備容量、撤回範囲を確認します。'),'gslb',[(0,1),(1,2),(2,3),(2,4),(1,5),(3,7),(4,7),(5,7),(6,3),(6,5)])
add('cloud','C02',T('配置接收、复制与生效','Received, replicated, applied','設定の受信・複製・適用'),'sequence',
 ['Controller','P2P State','Local Executor','Service Engine','Status Store'],
 T('同一资源版本依次经历接收、传播、本地校验与应用，最后回报生效版本。','A resource version is accepted, replicated, validated locally, applied and reported.','資源の版を受信、複製、ローカル検証、適用し、適用版を報告します。'),
 T('复制成功不代表已生效；乱序版本不得覆盖新状态，分区期间按策略保留兼容旧配置。','Replication is not application; reject stale versions and retain compatible last-known-good configuration under policy.','複製と適用を区別し、古い版の上書きを防ぎ、方針に従って旧設定を保持します。'),
 T('分别观测 desired、replicated、applied 版本与时延，测试分区、重复与重连。','Track desired, replicated and applied versions and latency; test partitions, duplicates and reconnection.','desired・replicated・applied の版と遅延を記録し、分断、重複、再接続を試験します。'),'gslb',extra={'messages':[(0,1,'Validate + commit resource vN'),(1,2,'Replicate desired vN'),(2,3,'Validate / atomic apply vN'),(3,2,'Applied vN or failure'),(2,4,'Report applied version',2),(1,2,'Duplicate / stale vN-1',1),(2,4,'Reject stale / retain good version',1)]})
add('cloud','C03',T('本地选址与控制路径分离','Local address selection vs control','ローカル選址と制御経路の分離'),'map',
 ['Client / Resolver|Address lookup request','Local Service Engine|Applied policy snapshot','Candidate Targets|Health + weights + scope','Selected Address Set|Protocol response + TTL','Policy Controller|Desired version','Local Apply|Validate + atomic switch','Business Endpoint|Separate connection'],
 T('查询路径使用本地已生效策略返回目标地址；客户端再连接业务端点。','The lookup path uses a locally applied policy to return addresses; the client then connects to a business endpoint.','照会は適用済みローカル方針でアドレスを返し、クライアントが業務接続を行います。'),
 T('这里的协议适配属于 DNS；地址选择与 Advertiser／FRR 的服务入口路由控制分开。','The lookup adapter here is DNS-specific; address selection is separate from Advertiser/FRR ingress routing.','この照会アダプターは DNS 固有であり、Advertiser/FRR の入口経路制御と分けます。'),
 T('核对目标集、响应 TTL、配置版本及外部查询；缓存残留与已有连接单独观察。','Check targets, response TTL, applied version and external lookups; observe stale caches and existing connections separately.','対象、TTL、適用版、外部照会を確認し、キャッシュ残留と既存接続を別々に観測します。'),'gslb',[(0,1),(1,2),(2,3),(3,0),(0,6),(4,5),(5,1)])
add('cloud','C04',T('健康判定、入口控制与防抖','Health decisions and ingress control','正常性判定と入口制御'),'state',
 ['Probe|Service + path observations','Monitor|Freshness + aggregation','Healthy|Stable observations','Suspect / Unknown|Failure window / stale data','Advertiser / FRR|Scoped route intention + apply','Recovery Window|Canary + spare capacity'],
 T('Probe 提供观测，Monitor 判定状态，Advertiser 生成意图，FRR 执行入口路由动作。','Probes observe, Monitor decides, Advertiser forms intent and FRR applies ingress routing changes.','Probe が観測し、Monitor が判定、Advertiser が意図を生成し、FRR が適用します。'),
 T('观测过期进入 Unknown；单次失败不等于立即撤宣，恢复也需要稳定窗口与容量保护。','Expired observations become Unknown; neither withdrawal nor recovery should follow one unqualified sample.','期限切れ観測は Unknown とし、単発観測だけで撤回や復帰を行いません。'),
 T('关联探测时间、状态转移、路由意图、实际路由和外部 Canary，限定故障范围。','Correlate observations, state transitions, intended and actual routes and external canaries within a defined failure scope.','観測、状態遷移、経路意図、実経路、外部 Canary を同じ障害範囲で照合します。'),'gslb',[(0,1),(1,2),(1,3),(3,4),(4,5),(5,2)])
add('cloud','C05',T('切换、验证与分批回切','Failover, verification and failback','切替・検証・段階復帰'),'timeline',
 ['Detect|Fresh observations','Decide|Fault scope + capacity','Apply|Versioned switch / route action','Verify|External success + applied state','Stabilize|Recovery observation window','Failback|Gradual traffic restoration'],
 T('把检测、判定、执行、外部验证和回切分别计时，业务目标切换与入口路由动作分别验收。','Measure detection, decision, application, external verification and failback separately for target-policy and ingress changes.','検出、判定、適用、外部検証、復帰を分け、対象方針と入口経路を別々に検証します。'),
 T('不能用路由收敛时间代替端到端恢复；缓存与长连接可能延后业务恢复。','Route convergence is not end-to-end recovery; caches and long-lived connections may delay restoration.','経路収束は全体復旧ではなく、キャッシュや長時間接続が影響します。'),
 T('保存 operation ID、作用域、各阶段时间与回滚目标，不宣称未测量的秒级成绩。','Record operation ID, scope, phase timings and rollback target without claiming unmeasured recovery times.','操作 ID、範囲、各段階の時間、復旧先を記録し、未測定の時間を実績としません。'),'gslb')
add('cloud','C06',T('异构服务引擎迁移','Migrating heterogeneous service engines','異種サービスエンジン移行'),'state',
 ['Baseline|Current policy + response set','Adapter|Schema + atomic load','Shadow|Offline comparison','Canary|Limited scope / traffic','Expand|Observe error + latency','Rollback|Compatible engine + config'],
 T('统一策略 Schema 经适配层进入不同引擎，先影子对照，再灰度迁移。','Adapt a common policy schema to each engine; compare in shadow before canary migration.','共通方針 Schema を各エンジンへ変換し、影比較後に段階移行します。'),
 T('引擎兼容性涉及协议响应、缓存、插件和网络；容器启动成功不能代表迁移完成。','Compatibility includes protocol responses, caching, plugins and networking; a running container is insufficient.','互換性には応答、キャッシュ、プラグイン、ネットワークを含み、起動だけでは完了しません。'),
 T('复用同一测试查询集，对照响应、TTL、错误与回退路径，保留可执行回滚。','Reuse the same query set to compare responses, TTL, errors and fallback; retain an executable rollback.','同じ照会集合で応答、TTL、エラー、フォールバックを比較し、復旧手順を保持します。'),'gslb',[(0,1),(1,2),(2,3),(3,4),(3,5),(4,5)])

# 03 INFRA
add('infra','I01',T('训练任务与计算资源','Training jobs and compute resources','学習ジョブと計算資源'),'map',
 ['Job API|Image + dataset + recipe','Admission / Queue|Quota + priority + placement','Distributed Workers|Ranks + collective operations','Dataset Cache|Read-only manifest inputs','Checkpoint Store|Model + optimizer + RNG state','Experiment Registry|Metrics + artifact references','Accelerator Pool|GPU / Ascend by compatibility'],
 T('作业把固定输入与环境交给调度层，分布式 Worker 读取数据并产出检查点和实验记录。','A job binds inputs and environment; scheduled workers read data and produce checkpoints and experiment records.','入力と環境を固定して実行し、Worker がチェックポイントと実験記録を作成します。'),
 T('训练基础设施管理运行，不决定训练目标；不同硬件的兼容性逐模型和版本核对。','Infrastructure manages execution, not the learning objective; hardware compatibility is model- and version-specific.','基盤は実行を管理し、学習目標とは分離します。互換性はモデルと版ごとに確認します。'),
 T('核对配额、排队、公平性、失败恢复、检查点完整性与可复现实验标识。','Check quotas, queueing, fairness, recovery, checkpoint completeness and reproducible experiment IDs.','クォータ、待機、公平性、復旧、保存内容、再現可能な実験 ID を確認します。'),'technical',[(0,1),(1,2),(3,2),(2,4),(2,5),(1,6)])
add('infra','I02',T('训练作业状态与续训','Training-job states and resumption','学習ジョブ状態と再開'),'state',
 ['Submitted|Validate immutable recipe','Queued|Admission / resources','Running|Workers + progress','Succeeded|Artifacts committed','Interrupted|Failure / cancellation','Resume Candidate|Checkpoint + compatibility'],
 T('提交、排队、运行和终态明确分开，中断后从通过校验的检查点创建续训尝试。','Separate submission, queueing, running and terminal states; resume in a new attempt from a validated checkpoint.','投入、待機、実行、終了を分け、有効な保存点から新しい試行を開始します。'),
 T('取消不能伪装成成功；断点恢复不等于精确复现，采样器和随机状态也可能需要保存。','Cancellation is not success; exact replay may also require sampler and random-number state.','取消は成功ではなく、厳密な再現にはサンプラーや乱数状態も必要です。'),
 T('中断不同训练阶段，比较步数、优化器状态、产物引用与续训配置。','Interrupt different phases and compare step count, optimizer state, artifact references and resume configuration.','各段階で中断し、ステップ、最適化状態、成果物参照、再開設定を比較します。'),edges=[(0,1),(1,2),(2,3),(2,4),(4,5),(5,1)])
add('infra','I03',T('环境、数据与模型的复现链','Reproducibility dependency chain','環境・データ・モデルの再現関係'),'map',
 ['Experiment ID|Immutable run record','Environment Digest|Image + driver + libraries','Data Manifest|Objects + hashes + split','Training Recipe|Seed + schedule + hyperparams','Base / Tokenizer|Exact revisions + template','Checkpoint|Weights + optimizer + step','Evaluation Record|Fixed test + decoding config'],
 T('实验记录同时绑定环境、数据、训练配置、基座与评测条件。','Bind the environment, data, recipe, base model and evaluation conditions to one experiment record.','実験に環境、データ、学習設定、基盤モデル、評価条件を結び付けます。'),
 T('相同模型名称或镜像标签不足以复现；记录摘要与真实版本，说明非确定性。','A model name or image tag is insufficient; retain digests, exact revisions and nondeterminism limits.','モデル名やタグだけでは再現できず、ダイジェスト、版、非決定性を記録します。'),
 T('由另一名工程师按固定清单重建环境，核对输入、产物和评测结果。','Have another engineer reconstruct the run from the pinned manifest and compare inputs, artifacts and evaluations.','別の担当者が固定マニフェストから環境を再構築し、入力、成果物、評価を照合します。'),edges=[(0,1),(0,2),(0,3),(0,4),(3,5),(4,5),(5,6)])
add('infra','I04',T('Prefill、Decode 与可见延迟','Prefill, decode and visible latency','Prefill・Decode と可視遅延'),'timeline',
 ['Queue|Admission wait','Tokenize|Template + input IDs','Prefill|Prompt computation + KV','First Token|Server vs client boundary','Decode|Repeated generation steps','Stream Complete|Output + usage + cleanup'],
 T('把排队、输入处理、Prefill、首字、逐 Token 解码和流式返回分别观察。','Separate queueing, input processing, prefill, first token, decoding and streaming delivery.','待機、入力処理、Prefill、初回トークン、Decode、配信を分けます。'),
 T('服务端 TTFT 与客户端可见首字不同；TPOT、吞吐与满足延迟目标的 Goodput 分别报告。','Server TTFT differs from client-visible latency; report TPOT, throughput and SLO-qualified goodput separately.','サーバー TTFT と利用者の初回表示は異なり、TPOT、処理量、条件内 Goodput を分けます。'),
 T('固定请求长度、并发、输出长度和版本，报告分位数及失败请求。','Fix input/output lengths, concurrency and versions; report latency distributions and failed requests.','入力・出力長、並行数、版を固定し、遅延分布と失敗を報告します。'),'runtime')
add('infra','I05',T('KV Cache 与容量估算','KV cache and capacity estimation','KV Cache と容量推定'),'memory',
 ['Sequence A|Logical blocks 0 → 1 → 2','Sequence B|Logical blocks 0 → 1','Block Table|Logical → physical mapping','KV Pool|Paged allocation / release','Scheduler|Token budget + admission','Capacity|Live tokens × KV bytes'],
 T('逻辑序列经块表映射到物理 KV 空间；活跃 Token 数、KV 头数与精度共同决定容量。','Logical sequences map to physical KV blocks; live tokens, KV heads and precision determine capacity.','論理列を物理 KV ブロックへ対応付け、Token 数、KV ヘッド数、精度から容量を見積もります。'),
 T('计算器是单副本、无量化的 KV 理论示例，不含权重、临时缓冲、碎片与并行切分。','The calculator is an unquantized single-replica KV example; it excludes weights, workspaces, fragmentation and parallel sharding.','計算機は量子化なし単一複製の KV 理論例で、重み、作業領域、断片化、並列分割を含みません。'),
 T('使用模型配置核对层数、KV 头数、维度与字节数，再用目标环境实测验证余量。','Check layers, KV heads, head dimension and bytes against the model config, then validate headroom on target hardware.','モデル設定の層数、KV ヘッド、次元、バイト数を確認し、対象環境で余裕を測定します。'),'runtime')
add('infra','I06',T('CUDA 与 Ascend 软件栈','CUDA and Ascend deployment stacks','CUDA と Ascend の実行構成'),'matrix',
 ['Serving|vLLM / SGLang|Supported backend / plugin','Framework|PyTorch + CUDA stack|Compatible framework build','Kernels|CUDA kernels|Ascend-compatible kernels','Runtime|CUDA / driver|CANN / driver / firmware','Validation|Model + dtype + parallelism|Same workload, measured separately'],
 T('从服务引擎、框架、算子到驱动分层核对，两条硬件路径分别配置和验证。','Check engine, framework, kernels and drivers layer by layer; configure and validate each hardware path separately.','エンジン、フレームワーク、カーネル、ドライバーを層別に照合します。'),
 T('不宣称任意版本、模型与并行策略可直接互换；是否支持以对应版本矩阵为准。','Do not assume arbitrary versions, models or parallel strategies are interchangeable; use the relevant compatibility matrix.','任意の版、モデル、並列方式を交換可能とはせず、対応表を確認します。'),
 T('固定模型、精度、输入集与服务目标，分别记录正确性、稳定性和性能。','Pin model, precision, inputs and service targets; measure correctness, stability and performance separately.','モデル、精度、入力、目標を固定し、正確性、安定性、性能を測定します。'),extra={'columns':['Layer','CUDA path','Ascend path']})

# 04 AGENT
add('agent','A01',T('应用、框架与运行内核','Application, framework and runtime','アプリ・フレームワーク・実行基盤'),'map',
 ['Application / Harness|Objective + policies + skills','Agent Framework|Messages + model + tools','Runtime / Core|Tasks + steps + cancellation','Context Service|Facts + summaries + retrieval','Tool Host|Authorization + sandbox','Durable State|Checkpoint + events + results','Model Gateway|Model calls + stream','Evaluation / Trace|Quality + budget + failures'],
 T('应用定义目标，框架组织消息和工具，Runtime 管理状态与执行，Tool Host 承担实际操作。','The application defines goals, the framework organizes messages and tools, runtime manages execution, and the tool host performs actions.','目的、メッセージ編成、実行状態、実操作の責務を分けます。'),
 T('模型提出动作不等于拥有执行权限；框架、Harness、Runtime 与服务层不能混为一谈。','A model proposal does not grant authority; distinguish framework, harness, runtime and service responsibilities.','モデルの提案は実行権限を与えず、各層の責務を区別します。'),
 T('按一次任务追踪决策、授权、工具结果、检查点与终止原因。','Trace decisions, authorization, tool results, checkpoints and stopping reasons for one task.','一つのタスクの判断、認可、結果、保存点、終了理由を追います。'),'runtime',[(0,1),(1,2),(2,3),(2,4),(2,5),(1,6),(2,7)])
add('agent','A02',T('一次工具调用的完整闭环','The complete tool-call loop','ツール呼出しの完全なループ'),'sequence',
 ['User','Runtime','Model','Policy / Tool Host','State Store'],
 T('Runtime 组装上下文，模型返回候选动作，通过校验后执行，结果再进入下一轮上下文。','Runtime assembles context, validates a model-proposed action, executes it and feeds the result into the next turn.','文脈を構成し、提案された操作を検証・実行して結果を次の入力にします。'),
 T('工具结果是不可信输入；权限、参数、预算和必要的人工确认由执行层检查。','Tool output is untrusted input; execution checks permissions, arguments, budgets and required human confirmation.','ツール結果を無条件に信用せず、権限、引数、予算、必要な承認を確認します。'),
 T('保留 call ID、策略决策、参数摘要、执行结果与最终事实依据。','Retain call ID, policy decision, argument summary, execution result and final supporting facts.','呼出 ID、方針判断、引数要約、実行結果、回答根拠を保持します。'),'runtime',extra={'messages':[(0,1,'Objective + authenticated principal'),(1,2,'Messages + tool schemas'),(2,1,'Proposed tool call'),(1,3,'Validate / authorize / execute',1),(3,1,'Structured result or error'),(1,4,'Persist event + result',2),(1,2,'Next context + tool result'),(1,0,'Grounded answer / clarification')]})
add('agent','A03',T('顺序、并行与委派协作','Sequential, parallel and delegated work','逐次・並列・委任による協調'),'matrix',
 ['Sequential|A → B → C|Dependent intermediate outputs','Parallel|Planner → A + B → Join|Independent work + aggregation','Delegation|Parent → Child task → Parent|Task identity + polling / cancel','Stopping|Budget + completion rule|Bound every collaboration mode'],
 T('按任务依赖选择顺序、并行或委派；委派的子任务有独立身份和状态。','Choose sequential, parallel or delegated work by dependency; delegated tasks have independent identities and states.','依存関係に応じて方式を選び、委任先には独立した ID と状態を持たせます。'),
 T('多 Agent 不自动提升质量；并行需要合并规则，委派需要超时、取消与重复结果处理。','More agents do not guarantee quality; define merging, timeout, cancellation and duplicate-result handling.','Agent 数は品質を保証せず、統合、期限、取消、重複結果の扱いを定義します。'),
 T('以单 Agent 或固定工作流为基线，对照质量、延迟、成本和失败率。','Compare quality, latency, cost and failure rate against a single agent or fixed workflow.','単一 Agent や固定フローを基準に品質、時間、費用、失敗を比較します。'),'runtime',extra={'columns':['Mode','Control shape','Design focus']})
add('agent','A04',T('检查点、崩溃恢复与副作用','Checkpoints, recovery and side effects','保存点・復旧と副作用'),'state',
 ['Intent Saved|Action ID + arguments','Dispatched|External call may execute','Result Persisted|Outcome + receipt','Checkpointed|Committed next state','Uncertain|Crash / timeout after dispatch','Reconcile|Query by action ID'],
 T('先持久化动作意图，再执行并保存结果；恢复从已确认状态继续。','Persist intent before execution, then save the outcome; resume from confirmed state.','意図を永続化してから実行・結果保存し、確認済み状態から再開します。'),
 T('本地检查点无法独自保证外部写入恰好一次；不确定结果先查询或对账。','A local checkpoint cannot guarantee exactly-once external writes; reconcile uncertain outcomes first.','ローカル保存だけで外部書込の一度限り実行は保証できず、不明結果を先に照合します。'),
 T('在派发前后和结果保存前后注入崩溃，核对外部操作次数与恢复轨迹。','Crash before/after dispatch and result persistence; verify external action count and recovery trace.','派発や保存の前後で停止させ、外部操作回数と復旧履歴を確認します。'),'runtime',[(0,1),(1,2),(2,3),(1,4),(4,5),(5,2)])
add('agent','A05',T('上下文、摘要与长期记忆','Context, summaries and durable memory','文脈・要約と長期記憶'),'map',
 ['Authoritative Records|Fresh facts + access rules','Retrieval|Scope + relevance + timestamp','Working Context|System + user + tool messages','Derived Summary|Compact, versioned, lossy','Durable Memory|Approved reusable information','Model Decision|Cite current evidence','Retention / Deletion|Invalidate derived copies'],
 T('按权限读取权威事实，检索后装配工作上下文；摘要与长期记忆有独立版本和保留策略。','Retrieve authorized facts into working context; summaries and durable memory need separate versions and retention.','認可された事実を取得して文脈を構成し、要約と記憶の版・保持を管理します。'),
 T('摘要可能丢失细节，记忆可能过期；不得取代实时权限与权威数据。','Summaries are lossy and memories can expire; neither replaces current authorization or authoritative records.','要約は情報を落とし、記憶は古くなるため、最新の権限や正本を代替しません。'),
 T('测试事实更新、权限撤销、摘要失真、删除传播和 Token 预算。','Test fact updates, access revocation, summary distortion, deletion propagation and token budgets.','事実更新、権限取消、要約の歪み、削除伝播、Token 予算を試験します。'),'runtime',[(0,1),(1,2),(2,3),(3,4),(4,1),(2,5),(6,3),(6,4)])
add('agent','A06',T('Codebase 索引与受控执行','Codebase indexing and controlled execution','コード索引と制御された実行'),'map',
 ['Repository Snapshot|Commit + access scope','Incremental Parser|AST + symbols + references','Code Index|Text + structure + revision','Retriever|Cross-file evidence','Code Agent|Propose change + explanation','Sandbox / Tools|Apply + run scoped checks','Review / Artifact|Diff + test evidence'],
 T('索引绑定仓库提交，结合文本与结构检索支持跨文件分析，执行结果回到可审视的 Diff。','Bind the index to a repository revision; combine text and structure for cross-file analysis and reviewable diffs.','索引をコミットに固定し、文と構造の検索から確認可能な差分へつなげます。'),
 T('索引更新有延迟；仓库文本和脚本不能被当作越权操作指令。','Indexes can be stale; repository text and scripts do not grant authority for unrelated actions.','索引の古さを考慮し、リポジトリ内の文やスクリプトを無関係な権限付与としません。'),
 T('核对提交一致性、符号引用、跨文件证据、执行边界和必要检查。','Verify revision consistency, symbol references, cross-file evidence, execution scope and relevant checks.','版の整合、シンボル参照、根拠、実行範囲、必要な検査を確認します。'),edges=[(0,1),(1,2),(2,3),(3,4),(4,5),(5,6)])

# 05 POST-TRAINING
add('posttraining','P01',T('目标能力、样本与评测矩阵','Capabilities, examples and metrics','目標能力・サンプル・評価指標'),'matrix',
 ['Structured output|Schema-constrained examples|Parse rate + field correctness','Tool use|Valid arguments + negative cases|Selection + execution success','Classification|Class-balanced labeled cases|Macro F1 + per-class errors','Grounded response|Evidence-linked answers|Fact correctness + abstention','Constraints|Positive + refusal boundaries|Constraint adherence + regressions'],
 T('每项能力对应明确的训练样本、失败样本和效果指标。','Map each target capability to training examples, negative cases and measurable outcomes.','各能力を学習例、失敗例、測定可能な指標に対応付けます。'),
 T('训练 Loss 不能代替业务效果；不同任务不能用一个总分掩盖退化。','Training loss is not task quality; aggregate scores must not hide task-specific regressions.','学習 Loss は業務品質ではなく、総合点で個別退化を隠しません。'),
 T('固定独立测试集与判断规则，对比基线和候选版本，并保留逐样本错误。','Fix an independent test set and scoring rules, compare baseline and candidate, and retain per-example errors.','独立テストと採点規則を固定し、基準・候補と個別誤りを比較します。'),extra={'columns':['Capability','Example recipe','Evaluation']})
add('posttraining','P02',T('样本序列化与损失掩码','Serialization and loss masks','サンプル直列化と損失マスク'),'tokens',
 ['System|Policy / instructions','User|Input + evidence','Assistant|Target response','EOS|Completion boundary'],
 T('消息经模板与 Tokenizer 变成训练序列；监督哪些 Token 由任务目标与模板共同决定。','A template and tokenizer serialize messages; the objective and template determine supervised tokens.','テンプレートと Tokenizer で系列化し、目標に応じて監督対象を定めます。'),
 T('图示为仅回答部分计损失的示例；不是所有模板或训练器默认行为，截断不能破坏关键边界。','This is an answer-only loss example, not a universal trainer default; truncation must preserve required boundaries.','回答部分のみの損失例であり、全学習器の既定ではなく、切詰め時も境界を保持します。'),
 T('解码抽查 input_ids 与 labels，核对 -100 掩码、EOS、工具消息和被截断样本。','Decode samples and inspect input_ids and labels, including -100 masks, EOS, tool messages and truncation.','input_ids と labels を復号し、-100、EOS、ツール文、切詰めを確認します。'))
add('posttraining','P03',T('LoRA 参数更新路径','LoRA parameter update path','LoRA のパラメーター更新'),'map',
 ['Input x|Hidden representation','Frozen Base W|No base weight update','Low-rank A|Trainable down projection','Low-rank B|Trainable up projection','Add / Scale|W x + scale · B A x','Output|Task loss backpropagation','Adapter Artifact|Base revision + target modules'],
 T('冻结基座，通过低秩分支学习增量；部署记录基座、目标模块和适配器配置。','Freeze base weights and learn a low-rank update; record base revision, target modules and adapter configuration.','基盤重みを固定し、低ランク更新を学習して基盤版と対象層を記録します。'),
 T('LoRA 减少可训练参数，但激活、优化器和序列长度仍影响显存；不保证自动提升效果。','LoRA reduces trainable parameters, but activations, optimizer and sequence length still affect memory and quality.','学習パラメーターは減っても、活性、最適化器、系列長がメモリや品質に影響します。'),
 T('核对可训练参数、梯度、保存与重新加载，并对照基座和候选适配器。','Inspect trainable parameters and gradients, save/reload the adapter and compare against the base model.','学習対象と勾配、保存・再読込、基盤との比較を確認します。'),edges=[(0,1),(0,2),(2,3),(1,4),(3,4),(4,5),(3,6)])
add('posttraining','P04',T('小模型 NLU 与多任务头','Small-model NLU and task heads','小型 NLU とマルチタスクヘッド'),'map',
 ['Text Input|Normalize + tokenize','Shared Encoder|Compact representation','Intent Head|Sequence classification','Slot Head|Token-level labels','Constraint Layer|Schema + valid combinations','Serving Artifact|Quantized or full precision','Evaluation|Per-task + end-to-end'],
 T('共享编码器支撑意图和槽位任务，通过结构约束形成可执行语义。','A shared encoder supports intent and slot tasks; structural constraints produce actionable semantics.','共有エンコーダーから意図とスロットを推定し、構造制約で実行可能な意味へ変換します。'),
 T('分类准确率不代表槽位完全正确；量化与 CPU 部署需重新验证延迟和效果。','Intent accuracy does not prove correct slots; quantization and CPU deployment need renewed evaluation.','意図精度はスロットの完全性を保証せず、量子化と CPU 配備を再評価します。'),
 T('报告类别指标、槽位跨度指标、整句成功率和目标设备延迟。','Report per-class metrics, slot-span quality, whole-utterance success and target-device latency.','分類別指標、スロット範囲、発話全体成功率、対象機器遅延を報告します。'),edges=[(0,1),(1,2),(1,3),(2,4),(3,4),(4,5),(5,6)])
add('posttraining','P05',T('分组划分与数据泄漏防线','Group splits and leakage prevention','グループ分割と情報漏洩防止'),'map',
 ['Source Groups|User / patient / document','Group Assignment|Freeze train / valid / test IDs','Train Windows|Only from train groups','Validation Windows|Tune without touching test','Test Windows|Independent held-out groups','Leakage Audit|Duplicates + overlap + time','Frozen Manifests|IDs + hashes + recipe'],
 T('先按实体或业务边界分组，再生成窗口和增强样本，测试集保持独立。','Split by entity or business boundary before windowing and augmentation; keep the test set independent.','エンティティ単位で分けてから窓化・拡張し、テストを独立させます。'),
 T('不能先切重叠窗口再随机划分；同源记录、近重复与未来信息也可能泄漏。','Do not randomly split overlapping windows; shared sources, near-duplicates and future information can leak.','重複窓を作ってからランダム分割せず、同源、近似重複、未来情報を点検します。'),
 T('检查组交集、哈希近重复、时间边界和训练进程对测试集的访问权限。','Audit group overlap, duplicate hashes, temporal boundaries and training access to test data.','グループ交差、重複、時間境界、テストへの学習権限を監査します。'),edges=[(0,1),(1,2),(1,3),(1,4),(2,5),(3,5),(4,5),(5,6)])
add('posttraining','P06',T('基线、候选与发布门槛','Baseline, candidate and promotion gates','基準・候補と公開判定'),'state',
 ['Baseline|Pinned model + settings','Candidate|Training run + artifacts','Fixed Evaluation|Same test + prompt + decoding','Error Review|Hard cases + regressions','Promotion Gate|Quality + operational checks','Release / Reject|Version + rollback target'],
 T('同一评测条件下比较基线和候选，逐项审查退化后决定发布或拒绝。','Compare baseline and candidate under identical evaluation conditions, review regressions, then promote or reject.','同じ条件で基準と候補を比較し、退化を確認して公開判断します。'),
 T('更低 Loss 或少量好看示例不足以发布；保留失败样本与既有能力回归。','Lower loss or selected good examples are insufficient; retain failures and regression tests.','低 Loss や選択した成功例だけで公開せず、失敗と回帰を保持します。'),
 T('保存评分规则、样本级结果、审核记录、发布版本和可用回滚产物。','Save scoring rules, example-level results, review records, release version and a usable rollback artifact.','採点規則、個別結果、審査、公開版、復旧成果物を保存します。'),edges=[(0,2),(1,2),(2,3),(3,4),(4,5)])

# 06 DATA — generic engine, distinct from the health-domain semantics.
add('data','D01',T('数据中台与执行引擎边界','Data platform and execution engine','データ基盤と実行エンジンの境界'),'map',
 ['Ingress|Files · API · CDC','Raw Object Store|Immutable source objects','Metadata / Catalog|Schema + ownership + versions','Cleaning Engine|Parse + validate + transform','Task Scheduler|Celery workers + dependencies','Annotation / Review|Independent label revisions','Dataset Service|Split + freeze + manifests','Governance|Access + audit + deletion'],
 T('对象保存原始内容，元数据描述来源与版本，执行引擎负责转换，数据集服务输出固定清单。','Objects hold source content, metadata records provenance, the engine transforms data and datasets expose frozen manifests.','原本、出典メタデータ、変換実行、固定マニフェストを分けます。'),
 T('通用平台图不包含某一健康业务的私有语义；调度器不等于清洗规则或治理本身。','This generic view excludes private health semantics; scheduling is distinct from cleaning rules and governance.','汎用図に健康業務固有の意味を混ぜず、実行管理と品質・統治を分けます。'),
 T('从输入对象追到算子、任务、标签和最终清单，检查访问控制与失败隔离。','Trace source objects through operators, tasks, labels and manifests; verify access controls and failure isolation.','入力から演算子、タスク、ラベル、清単を追い、権限と障害分離を確認します。'),'technical',[(0,1),(0,2),(1,3),(4,3),(3,5),(5,6),(2,6),(7,2),(7,6)])
add('data','D02',T('CDC 快照、位点与恢复','CDC snapshots, offsets and recovery','CDC スナップショット・位置と復旧'),'sequence',
 ['Source DB','CDC Connector','Event Log','Consumer','Sink / Offset'],
 T('初始快照与后续变更通过位点衔接，消费端把事件应用与位点推进纳入一致的提交边界。','Join the initial snapshot to the change stream by position; coordinate sink application and offset advancement.','初期スナップショットを変更位置で接続し、反映と位置更新の確定範囲を管理します。'),
 T('源端和传输保证不自动变成端到端恰好一次；重复、删除、Schema 演进与日志保留都需处理。','Transport guarantees alone do not provide end-to-end exactly-once behavior; handle duplicates, deletes, schema changes and retention.','転送保証だけで全体の一度限り処理とはならず、重複、削除、Schema、保存期間を扱います。'),
 T('模拟快照中断、重放和长时间停机，核对主键状态、位点与目标数据。','Interrupt snapshots, replay events and simulate extended downtime; compare keys, offsets and sink state.','初期取得中断、再送、長期停止でキー、位置、保存先を照合します。'),extra={'messages':[(1,0,'Consistent snapshot + position'),(0,1,'Rows + change records'),(1,2,'Key + operation + source position'),(2,3,'Deliver / redeliver'),(3,4,'Idempotent apply + offset commit',2),(2,3,'Duplicate / schema transition',1)]})
add('data','D03',T('清洗 DAG 与异常隔离','Cleaning DAG and quarantine','クリーニング DAG と隔離'),'map',
 ['Raw Batch|Source hash + schema','Parse / Normalize|Types + units + encoding','Validate|Required fields + quality rules','Transform|Map + deduplicate + derive','Accepted Partition|Versioned outputs','Quarantine|Reason + original reference','Repair / Replay|New rule version + attempt','Quality Report|Counts + rejection reasons'],
 T('原始批次经解析、校验与转换进入有效分区，异常记录保留原因和原始引用。','Parse, validate and transform a batch into accepted outputs; quarantine rejected records with reasons and source references.','バッチを解析・検証・変換し、異常を理由と原本参照付きで隔離します。'),
 T('坏数据不能静默丢失或伪造补值；规则修改后通过新版本重跑，而非覆盖历史。','Do not silently drop bad records or fabricate values; rerun new rule versions without overwriting history.','不正データを黙って削除・捏造せず、新ルール版で履歴を保って再処理します。'),
 T('检查输入数与有效、隔离记录数守恒，核对算子版本、重跑结果和质量报告。','Reconcile input counts against accepted and quarantined records; check operator versions, replays and quality reports.','入力と正常・隔離件数を照合し、演算子版、再処理、品質報告を確認します。'),edges=[(0,1),(1,2),(2,3),(3,4),(1,5),(2,5),(5,6),(6,1),(4,7),(5,7)])
add('data','D04',T('算子任务的提交边界','Operator tasks and commit boundaries','演算子タスクとコミット境界'),'sequence',
 ['Scheduler','Task Store','Celery Worker','Object Store','Catalog'],
 T('Worker 写入暂存产物并校验，再由受控提交生成可消费的目录版本。','Workers stage and validate artifacts before a controlled commit exposes a catalog version.','成果物を一時保存・検証した後、制御された確定で公開版を作ります。'),
 T('对象写入成功不代表目录已提交；消息重投与部分产物需要幂等、租约或去重设计。','Object writes are not catalog commits; redelivery and partial outputs require idempotency, leases or deduplication.','オブジェクト保存と公開確定を区別し、再送と部分成果物を扱います。'),
 T('故障注入覆盖写入前后、提交前后与 ACK 前后，检查仅一个有效提交。','Inject failures around writes, commit and acknowledgement; verify one valid committed result.','書込、確定、ACK の前後に障害を入れ、有効な確定結果を確認します。'),extra={'messages':[(0,1,'Create batch + operator version'),(0,2,'Task + attempt ID'),(2,3,'Write staging outputs'),(2,3,'Validate hashes / counts'),(2,4,'Conditional catalog commit',2),(4,1,'Committed output reference',2),(2,0,'ACK / completion'),(0,2,'Retry same logical task',1)]})
add('data','D05',T('预标注、复核与标签修订','Prelabels, review and label revisions','事前ラベル・審査と改訂'),'state',
 ['Prepared|Authorized data slice','Prelabelled|Model / rule provenance','Submitted|Annotator proposal','Reviewed|Accept / reject / adjudicate','Revision Published|Immutable label version','Superseded|New revision, keep history'],
 T('预标注是候选，人工提交与审核通过分开记录，只有有效修订可进入数据集清单。','Prelabels are proposals; distinguish submission from approval and reference only valid revisions in dataset manifests.','事前ラベルは候補であり、提出と承認を分け、有効版をデータセットに参照します。'),
 T('Webhook 接收成功不等于标签审核完成；冲突标签保留分歧与裁决。','Webhook receipt is not label approval; preserve disagreements and adjudication.','Webhook 受信は審査完了ではなく、競合と裁定を保存します。'),
 T('核对事件去重、抽检、标注者权限、修订关系和旧数据集的稳定性。','Check event deduplication, sampling review, annotator access, revision chains and stability of old datasets.','重複排除、抽検、権限、改訂関係、旧データセットの安定性を確認します。'),'technical',[(0,1),(1,2),(2,3),(3,4),(4,5),(3,2)])
add('data','D06',T('清单冻结、血缘与删除追踪','Frozen manifests, lineage and deletion','マニフェスト固定・系譜と削除追跡'),'map',
 ['Source Object|Record ID + content hash','Transform Run|Operator + parameters','Label Revision|Reviewed immutable version','Dataset Manifest|Objects + labels + split','Training Run|Manifest + recipe','Model / Evaluation|Artifact + test manifest','Deletion Request|Authorized subject scope','Impact Index|Derived copies + restrictions'],
 T('数据集冻结输入引用、标签版与划分，实验和模型继续引用这些不可变版本。','Freeze input references, label revisions and splits; experiments and models reference those immutable versions.','入力参照、ラベル版、分割を固定し、実験とモデルから参照します。'),
 T('冻结不等于永远保留；删除与授权撤回必须定位派生副本，并明确历史模型的处理政策。','Frozen does not mean retained forever; deletion and revocation need derivative discovery and an explicit model-retention policy.','固定は永久保存ではなく、削除・撤回では派生物とモデルの扱いを明示します。'),
 T('由任一模型反查数据和标签，由任一删除请求追踪对象、导出与派生影响。','Trace any model back to data and labels, and any deletion request forward to objects, exports and derivatives.','モデルからデータ・ラベルへ、削除要求から原本・輸出・派生物へ追跡します。'),edges=[(0,1),(1,3),(2,3),(3,4),(4,5),(6,7),(7,0),(7,3),(7,5)])

# 07 HEALTH — separate employment context; algorithms are not Agent SDKs.
add('health','H01',T('运动健康领域的系统边界','Sports-health system boundaries','スポーツヘルスのシステム境界'),'map',
 ['Wearable / App|Signals + ownership + consent','Observation Layer|Time mapping + quality','Algorithm SDK|Deterministic physiological methods','Personal State|Baseline + trends + coverage','Insight Service|Evidence-grounded explanation','Training Plan|Constraints + user confirmation','Domain Data / Models|Reviewed datasets + evaluation','Device Interaction|Action + acknowledgement'],
 T('围绕观测、算法、个体状态、解释和设备交互组织独立领域系列。','Organize this independent domain around observations, algorithms, personal state, explanations and device interaction.','観測、アルゴリズム、個人状態、説明、機器連携で独立分野を構成します。'),
 T('观测、估计与建议分别表达；算法 SDK 与 Agent 编排 SDK 是不同项目。','Distinguish observations, estimates and suggestions; the algorithm SDK is separate from agent orchestration.','観測、推定、提案を分け、アルゴリズム SDK と Agent 編成を区別します。'),
 T('按时间窗、用户归属、质量、算法版本与输出依据逐项追溯。','Trace time window, user ownership, quality, algorithm version and supporting evidence.','時間窓、利用者帰属、品質、アルゴリズム版、根拠を追跡します。'),'health',[(0,1),(1,2),(2,3),(3,4),(3,5),(6,2),(4,7)])
add('health','H02',T('算法 SDK：跨平台能力地图','Algorithm SDK: a multiplatform capability map','アルゴリズム SDK の機能地図'),'matrix',
 ['Recovery / Baseline|Recovery score · RHR · HRV|Quality + individual reference','Training Load|TSS · TRIMP · DDFA|Sport / input-specific methods','Environment / Pace|Heat · GAP · gradient|Conditions + units + scope','Running / Coaching|VDOT · rules · planner|Predictions vs recommendations','Signal / Geometry|Filters · interpolation · route|Parameters + numerical tests','Kotlin Multiplatform|commonMain · commonTest|Android / iOS / backend adapters'],
 T('依据 v1.2.117 能力图，按生理状态、负荷、环境、跑步和信号处理归类，核心由跨平台代码复用。','The v1.2.117 map groups physiological state, load, environment, running and signal methods around shared multiplatform code.','v1.2.117 の資料から生理状態、負荷、環境、走行、信号処理を分類します。'),
 T('以确定性数学、统计、信号处理和规则为主；源码分析摘要不等于临床或个体效果验证。','The SDK is primarily deterministic mathematics, statistics, signal processing and rules; source analysis is not clinical or individual validation.','主に決定論的な数学・統計・信号・規則であり、ソース分析は臨床効果の検証ではありません。'),
 T('为每个模块保存输入单位、适用条件、参数、数值回归与平台一致性结果。','For each module, retain input units, applicability, parameters, numerical regression and cross-platform consistency.','各機能の単位、適用条件、パラメーター、数値回帰、機種間整合を保持します。'),'sdk',extra={'columns':['Capability family','Methods','Contract / validation']})
add('health','H03',T('单个生理算法的输入输出契约','A physiological algorithm contract','生理アルゴリズムの入出力契約'),'map',
 ['Observation Window|Samples + timestamps + units','Input Validation|Coverage + range + ownership','Algorithm Configuration|Version + parameters + scope','Deterministic Compute|Formula / filter / rule','Result + Quality|Estimate + validity + reasons','Numerical Regression|Known cases + boundaries','Domain Validation|Separate evidence requirement'],
 T('把单个算法拆成输入质量、参数版本、确定性计算与带有效性说明的输出。','Describe one algorithm through input quality, versioned parameters, deterministic computation and qualified outputs.','入力品質、版付き設定、決定的計算、有効性付き出力で定義します。'),
 T('无效或缺失输入不能强行生成可信评分；公式正确也不能独自证明预测有效。','Invalid or missing inputs must not become confident scores; a correct formula does not prove predictive validity.','欠測や無効入力を確信的スコアにせず、数式正当性と予測妥当性を分けます。'),
 T('核对单位、极值、缺测、时区、参数边界及 Android／iOS／后端一致性。','Test units, extremes, missingness, time zones, parameter boundaries and Android/iOS/backend consistency.','単位、極値、欠測、時区、設定境界、各プラットフォーム整合を試験します。'),'sdk',[(0,1),(1,3),(2,3),(3,4),(3,5),(4,6)])
add('health','H04',T('个体基线与纵向变化','Individual baselines and longitudinal change','個人基準と長期変化'),'timeseries',
 ['Observations|Quality-qualified windows','Baseline|Personal reference interval','Deviation|Compare against own history','Coverage|Missing / cold-start flags','Interpretation|Trend + uncertainty, not diagnosis'],
 T('使用质量合格的历史观测形成个体参考，解释相对自身历史的变化。','Build personal references from quality-qualified history and describe change relative to that person.','品質条件を満たす履歴から個人基準を作り、本人内の変化を説明します。'),
 T('图中曲线为合成示意，不是真实用户数据；冷启动、缺测和设备变化影响可比性。','The curve is synthetic, not user data; cold starts, missingness and device changes affect comparability.','曲線は合成例であり、初期状態、欠測、機器変更が比較に影響します。'),
 T('检查基线窗口、有效覆盖、更新策略、异常观测与版本回放。','Check reference windows, valid coverage, update policy, outlier handling and versioned replay.','基準窓、有効範囲、更新方針、外れ値、版付き再計算を確認します。'),'health')
add('health','H05',T('负荷建模与训练调整','Load modeling and plan adjustment','負荷モデルとトレーニング調整'),'map',
 ['Workout Observations|Sport + duration + intensity','Load Model|Input-specific TSS / TRIMP','Longitudinal State|Baseline + recent load','Plan Constraints|Available time + stage + limits','Candidate Adjustment|Volume / intensity / recovery','User Confirmation|Accept / edit / decline','Plan Version|New schedule + rationale'],
 T('从运动负荷和近期状态出发，在时间、阶段和强度约束下提出训练调整。','Use workout load and recent state to propose adjustments within time, phase and intensity constraints.','運動負荷と最近の状態から、時間・段階・強度制約内の調整を提案します。'),
 T('不同负荷算法不可无条件混用；候选建议需用户确认，不能包装成医学处方。','Load methods are not freely interchangeable; proposed adjustments require confirmation and are not medical prescriptions.','負荷方式を無条件に混ぜず、提案は確認を経て扱い、医療処方としません。'),
 T('核对负荷输入、缺失状态、残周约束、版本变更与用户反馈。','Check load inputs, missing state, remaining-week constraints, plan changes and user feedback.','負荷入力、欠測、残週制約、版更新、フィードバックを確認します。'),'health',[(0,1),(1,2),(2,4),(3,4),(4,5),(5,6)])
add('health','H06',T('AI Insight 的事实与建议边界','Facts and suggestions in AI Insight','AI Insight の事実と提案の境界'),'map',
 ['Observation Facts|Values + windows + quality','Evidence Package|IDs + algorithm versions','Domain Rules|Constraints + valid inferences','Language Model|Explain supplied evidence','Output Validator|Numbers + claims + schema','User-facing Insight|Facts / estimates / suggestions','Feedback Record|Confirmation is not measurement'],
 T('先形成带来源和质量的事实证据包，再让模型解释，并检查数字和结论是否受证据支持。','Build an evidence package before generation, then validate numbers and whether claims are supported.','生成前に根拠をまとめ、数値と主張が証拠に支えられるか検証します。'),
 T('不能把心率变化直接解释为情绪或病因；用户确认也不能覆盖原始测量。','Do not infer emotion or disease causes directly from heart-rate change; user feedback must not overwrite measurements.','心拍変化から感情や病因を直結せず、確認で測定原本を上書きしません。'),
 T('逐条追溯数值、时间窗、算法版本、缺测说明和不受支持的结论。','Trace each value, window, algorithm revision, missing-data statement and unsupported conclusion.','各数値、時間窓、アルゴリズム版、欠測説明、根拠のない結論を点検します。'),'health',[(0,1),(1,3),(2,3),(3,4),(4,5),(5,6)])
add('health','H07',T('健康领域样本与模型适配','Health-domain examples and adaptation','健康分野のサンプルとモデル適応'),'map',
 ['Authorized Signals|Purpose scope + quality','Group Split|Patient / user before windows','Reviewed Targets|Verifiable facts + uncertainty','Frozen Dataset|Manifest + label revisions','SFT / LoRA|Pinned base + template','Independent Evaluation|Numbers + trends + abstention','Reviewed Demo|Human gate + artifact version'],
 T('领域训练从授权数据、按人划分和可核验目标开始，经固定数据集与独立评测后进入演示。','Start with authorized data, person-level splits and verifiable targets; use frozen datasets and independent evaluation before a reviewed demo.','認可データ、個人単位分割、検証可能な目標から、固定データと独立評価を経て Demo に進みます。'),
 T('这一视图是需求与设计链路，不代表已具备生产发布或临床有效性。','This is a requirements/design chain, not evidence of production deployment or clinical validity.','要件・設計の流れであり、本番配備や臨床妥当性の実績ではありません。'),
 T('同条件比较基座与适配器，检查数值、趋势、Schema、缺测处理和越界推断。','Compare base and adapter under fixed conditions; evaluate values, trends, schema, missingness and unsupported inference.','同条件で基盤と適応を比較し、数値、傾向、Schema、欠測、過剰推論を評価します。'),'data',[(0,1),(1,2),(2,3),(3,4),(4,5),(5,6)])
add('health','H08',T('设备动作、回执与端云同步','Device actions, acknowledgements and sync','機器操作・応答と端末クラウド同期'),'sequence',
 ['App / Agent','Policy Service','Device Link','Wearable','State Store'],
 T('将建议动作转为授权命令，携带命令 ID 和版本，按设备回执更新实际状态。','Turn a suggestion into an authorized command with ID and version; update actual state from device receipts.','提案を ID・版付きの認可命令へ変換し、機器応答から実状態を更新します。'),
 T('云端发送成功不等于设备执行；离线、超时和重复命令需要显式状态。','Cloud delivery is not device execution; model offline, timeout and duplicate-command outcomes explicitly.','送信成功は機器実行ではなく、オフライン、期限切れ、重複を明示します。'),
 T('核对 command ID、目标设备、权限、过期时间、回执和重连后的状态一致性。','Check command ID, target, authorization, expiry, receipt and post-reconnection consistency.','命令 ID、対象、権限、期限、応答、再接続後の整合を確認します。'),'health',extra={'messages':[(0,1,'Proposed action + user scope'),(1,2,'Authorized command ID + version'),(2,3,'Send command + expiry'),(3,2,'Executed / rejected receipt'),(2,4,'Actual state + receipt',2),(2,4,'Timeout / offline / uncertain',1),(0,4,'Read confirmed state')]})

LABELS={
 'main':T('主链路','Main path','主経路'),'boundary':T('异常与边界','Failure & boundary','障害と境界'),'check':T('验证方式','Validation','検証方法'),
 'gallery':T('图解目录','Diagram atlas','図解一覧'),'basis':T('资料依据','Material basis','参照資料'),'zoom':T('放大图解 ↗','Enlarge diagram ↗','図を拡大 ↗'),
 'prev':T('← 上一张','← Previous diagram','← 前の図'),'next':T('下一张 →','Next diagram →','次の図 →'),'restart':T('重置讲解 ↺','Reset walkthrough ↺','説明をリセット ↺'),
 'note':T('按图切换视角，再逐步阅读主链路、异常边界与验证方法。技术标识保留原文。','Choose a view, then inspect its main path, boundaries and validation. Technical identifiers retain their original form.','図を選び、主経路、境界、検証方法を確認します。技術識別子は原文のままです。'),
 'design':T('机制设计图 · 不代表现网部署或性能实测','Mechanism design · not a production topology or benchmark','仕組みの設計図・本番構成や実測値ではありません'),
 'review':T('据现有材料重绘 · 实现细节需结合版本核验','Redrawn from existing materials · verify implementation against its revision','既存資料から再構成・実装詳細は版に照らして確認'),
 'legend':T('蓝：主链路　橙：异常与约束　绿：验证与结果','Blue: main path · Orange: exceptions / constraints · Green: validation / results','青：主経路　橙：例外・制約　緑：検証・結果')}

def stext(x,y,label,css='',anchor='start'):
 return f'<text x="{x}" y="{y}" class="{css}" text-anchor="{anchor}">{esc(label)}</text>'

def _draw(spec,L):
 def stext(x,y,label,css='',anchor='start'):
  label=localize(label,L)
  return f'<text x="{x}" y="{y}" class="{css}" text-anchor="{anchor}">{esc(label)}</text>'

 code=spec['code']; kind=spec['kind']; items=spec['items']; parts=[]
 def group(body,reading=0):return f'<g class="atlas-focus" data-reading="{reading}">{body}</g>'
 def box(x,y,w,h,label,i,reading=0):
  ls=[localize(t,L) for t in label.split('|')]; b=f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="10"/>'
  b+=stext(x+14,y+23,ls[0],'atlas-label')
  for j,line in enumerate(ls[1:]):
   if len(line)>37:
    words=line.split(); half=len(words)//2; lines=[' '.join(words[:half]),' '.join(words[half:])]
   else:lines=[line]
   for k,t in enumerate(lines):b+=stext(x+14,y+44+j*14+k*14,t,'atlas-sub')
  return group(b,reading)
 def edge(x1,y1,x2,y2,label='',reading=0):
  return group(f'<path class="atlas-edge" d="M{x1} {y1}L{x2} {y2}" marker-end="url(#arr-{code})"/>'+ (stext((x1+x2)/2,(y1+y2)/2-7,label,'atlas-sub','middle') if label else ''),reading)
 height=390
 if kind=='sequence':
  messages=spec['extra']['messages']; height=100+len(messages)*42
  xs=[55+i*(850/(len(items)-1)) for i in range(len(items))]
  for x,item in zip(xs,items):
   parts.append(stext(x,30,item,'atlas-label','middle'))
   parts.append(f'<path class="atlas-lifeline" d="M{x} 50V{height-20}"/>')
  for i,msg in enumerate(messages):
   a,b,label,*reading=msg;y=80+i*42;r=reading[0] if reading else 0
   parts.append(edge(xs[a],y,xs[b],y,f'{i+1:02d}  {label}',r))
 elif kind=='matrix':
  cols=spec['extra'].get('columns',['Layer','Mechanism','Evidence']);height=75+len(items)*53
  xs=[22,260,574]; widths=[225,300,345]
  for x,label in zip(xs,cols):parts.append(stext(x+10,29,label,'atlas-label'))
  for i,item in enumerate(items):
   row=item.split('|');y=45+i*53
   for j,(x,w,label) in enumerate(zip(xs,widths,row)):parts.append(box(x,y,w,46,label,i,2 if j==2 else 0))
 elif kind=='timeline':
  height=310
  for i,item in enumerate(items):
   x=24+i*153;ls=[localize(t,L) for t in item.split('|')];y=85+(i%2)*90
   parts.append(group(f'<circle cx="{x+65}" cy="{y}" r="13"/>'+stext(x+65,y+5,str(i+1),'atlas-label','middle'),2 if i==len(items)-1 else 0))
   parts.append(stext(x+65,y+42,ls[0],'atlas-label','middle'))
   words=ls[1].split();half=max(1,len(words)//2)
   for j,line in enumerate([' '.join(words[:half]),' '.join(words[half:])]):parts.append(stext(x+65,y+61+16*j,line,'atlas-sub','middle'))
   if i<len(items)-1:parts.append(edge(x+80,y,x+138,85+((i+1)%2)*90,reading=0))
  parts.append(stext(24,30,'PHASE ORDER  /  NOT TO SCALE','atlas-sub'))
 elif kind=='tokens':
  height=300
  for i,item in enumerate(items):
   x=24+i*228;parts.append(box(x,50,210,80,item,i,0 if i<2 else 2))
   parts.append(group(f'<rect x="{x}" y="170" width="210" height="50" rx="5"/>'+stext(x+105,201,'labels = -100' if i<2 else 'labels = token IDs','atlas-label','middle'),1 if i<2 else 2))
  parts.append(stext(24,30,'CHAT TEMPLATE → TOKEN IDS','atlas-sub'))
  parts.append(stext(24,260,'EXAMPLE ONLY  /  ASSISTANT-ONLY SUPERVISION + EOS','atlas-sub'))
 elif kind=='timeseries':
  height=380
  parts.append(f'<rect class="atlas-band" x="80" y="125" width="810" height="90" rx="0"/>')
  parts.append(f'<path class="atlas-lifeline" d="M80 50V295H900"/>')
  pts=[(80+i*29,168+math.sin(i*.65)*21+(math.sin(i*.22)*32)) for i in range(28)]
  parts.append(group('<path class="atlas-series" d="M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in pts)+'"/>'))
  parts.append(stext(85,85,'SYNTHETIC SERIES / PERSONAL REFERENCE','atlas-label'))
  parts.append(stext(90,144,'Baseline interval (illustrative)','atlas-sub'))
  parts.append(group('<circle cx="660" cy="100" r="7"/>'+stext(680,105,'Deviation requires context','atlas-sub'),1))
  parts.append(stext(80,330,'Time →  /  missingness and device changes tracked separately','atlas-sub'))
 elif kind=='memory':
  height=380
  for i,label in enumerate(items[:3]):parts.append(box(24,30+i*100,275,75,label,i))
  for row in range(3):
   for col in range(6):
    n=row*6+col;x=430+col*75;y=40+row*72
    parts.append(group(f'<rect x="{x}" y="{y}" width="60" height="48" rx="5"/>'+stext(x+30,y+29,f'P{n:02d}','atlas-label','middle'),1 if n>=14 else 0))
  parts.append(edge(300,166,416,166,'map'))
  parts.append(stext(430,290,'PHYSICAL KV POOL  /  allocation is illustrative','atlas-sub'))
  parts.append(stext(24,355,'KV bytes ≈ 2 × layers × KV heads × head dim × live tokens × bytes','atlas-label'))
 else:
  coords=[]
  for i,item in enumerate(items):
   col=i%3;row=i//3;x=24+col*310;y=38+row*112;coords.append((x,y))
  height=max(270,80+math.ceil(len(items)/3)*112)
  for a,b in spec['edges'] or []:
   x1,y1=coords[a];x2,y2=coords[b]
   if y1==y2:
    if x2>x1:x1+=278;y1+=38;y2+=38
    else:x1+=0;y1+=38;x2+=278;y2+=38
   else:
    x1+=139;y1+=76 if y2>y1 else 0;x2+=139;y2+=0 if y2>coords[a][1] else 76
   parts.append(edge(x1,y1,x2,y2,reading=1 if b==4 and kind=='state' else 0))
  for i,(item,(x,y)) in enumerate(zip(items,coords)):
   r=2 if any(w in item.lower() for w in ['verify','evaluation','receipt','report','registry','checkpointed','quality report','committed']) else 1 if any(w in item.lower() for w in ['uncertain','unknown','quarantine','rollback','interrupted','deletion','retention','policy','reconcile']) else 0
   parts.append(box(x,y,278,78,item,i,r))
 title=esc(spec['title'][L]); return f'<svg class="architecture atlas-svg" viewBox="0 0 960 {height}" role="img" aria-labelledby="title-{code}-{L}"><title id="title-{code}-{L}">{title}</title><defs><marker id="arr-{code}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M1 1L9 5L1 9"/></marker></defs>'+''.join(parts)+'</svg>'

def draw(spec,L):
 desktop=_draw(spec,L).replace('atlas-svg"','atlas-svg atlas-desktop"')
 return desktop+mobile(spec,L)

def calculator(L):
 def t(z,en,ja):return esc(T(z,en,ja)[L])
 return '<div class="atlas-calculator"><h3>'+t('KV 容量实验台','KV capacity workbench','KV 容量ワークベンチ')+'</h3><p>'+t('示例配置：32 层、8 个 KV 头、维度 128、每元素 2 字节。只估算 KV，不代表硬件可用容量。','Example: 32 layers, 8 KV heads, dimension 128, 2 bytes per element. KV only; this is not available device capacity.','例：32 層、KV ヘッド 8、次元 128、各要素 2 バイト。KV のみで、機器の利用可能容量ではありません。')+'</p><label>'+t('每条序列 Token 数','Tokens per sequence','系列あたり Token 数')+' <output id="context-value">8,192</output><input id="context-range" type="range" min="1024" max="32768" step="1024" value="8192"></label><label>'+t('并发序列数','Concurrent sequences','同時系列数')+' <output id="batch-value">4</output><input id="batch-range" type="range" min="1" max="32" value="4"></label><p class="atlas-calc-result"><output id="kv-result">4.00</output> GiB <small>'+t('理论 KV 占用','theoretical KV footprint','理論 KV 使用量')+'</small></p></div>'

def gallery(domain,L):
 specs=SPECS[domain]
 def tr(k):return esc(LABELS[k][L])
 buttons=''.join(f'<button type="button" data-diagram="{s["code"]}" aria-controls="diagram-{s["code"]}" aria-pressed="{str(i==0).lower()}"><span>{s["code"]}</span>{esc(s["title"][L])}</button>' for i,s in enumerate(specs))
 panels=[]
 for s in specs:
  code=s['code'];notes=''.join(f'<section data-reading-note="{i}"><h4>{tr(k)}</h4><p>{esc(s["notes"][i][L])}</p></section>' for i,k in enumerate(['main','boundary','check']))
  controls=''.join(f'<button type="button" data-reading-step="{i}" aria-pressed="{str(i==0).lower()}">{i+1:02d} {tr(k)}</button>' for i,k in enumerate(['main','boundary','check']))
  status=tr('design' if s['source']=='technical' else 'review')
  panels.append(f'<article class="diagram-unit" id="diagram-{code}" data-diagram-panel="{code}" aria-labelledby="heading-{code}"><div class="atlas-heading"><p class="eyebrow">FIG. {code} / {s["kind"].upper()}</p><h3 id="heading-{code}">{esc(s["title"][L])}</h3><p class="atlas-status">{status}</p></div><figure class="technical-figure"><div class="diagram-toolbar"><span>{tr("legend")}</span><button type="button" class="text-button zoom-figure">{tr("zoom")}</button></div><p class="diagram-hint">{T("窄屏可上下阅读；复杂图可横向拖动，或点击放大后缩放。","Read vertically on narrow screens; pan complex diagrams or enlarge and zoom.","狭い画面では縦読み。複雑な図は横に移動するか、拡大して倍率を調整できます。")[L]}</p><div class="diagram-scroll">{draw(s,L)}</div><figcaption>{tr("basis")} · {esc(SOURCES[s["source"]][L])}</figcaption></figure><div class="reading-controls" role="group" aria-label="{tr("gallery")}">{controls}</div><div class="atlas-notes" aria-live="polite">{notes}</div><button type="button" class="text-button atlas-reset">{tr("restart")}</button>'+ (calculator(L) if code=='I05' else '') +'</article>')
 return f'<div class="diagram-gallery" data-diagram-gallery="{domain}"><div class="atlas-intro"><p class="eyebrow">VISUAL ATLAS / {len(specs):02d} VIEWS</p><p>{tr("note")}</p></div><nav class="atlas-picker" aria-label="{tr("gallery")}">{buttons}</nav><div class="atlas-pages">'+''.join(panels)+f'</div><div class="atlas-pagination"><button type="button" class="text-button" data-diagram-prev>{tr("prev")}</button><output class="atlas-position" aria-live="polite">01 / {len(specs):02d}</output><button type="button" class="text-button" data-diagram-next>{tr("next")}</button></div></div>'
