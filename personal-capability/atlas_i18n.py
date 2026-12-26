"""Local diagram vocabulary. Identifiers stay stable; explanatory text is localized."""
import re
DATA=r'''
Backend / Platform|后端与平台|バックエンドと基盤
APIs · tenancy · accounting|接口、租户与账务|API・テナント・会計
Cloud / Distributed|云服务与分布式|クラウドと分散処理
GSLB · state · recovery|GSLB、状态与恢复|GSLB・状態・復旧
Training / Inference|训练与推理|学習と推論
Jobs · serving · accelerators|作业、服务与加速器|ジョブ・サービス・計算機器
Agent / Runtime|智能体与运行平台|Agent と実行基盤
Coordination · tools · state|协同、工具与状态|協調・ツール・状態
Post-training / Eval|后训练与评测|追加学習と評価
SFT · adapters · regression|SFT、适配器与回归|SFT・アダプター・回帰
Data / Governance|数据与治理|データとガバナンス
CDC · cleaning · lineage|CDC、清洗与血缘|CDC・洗浄・系譜
Sports Health|运动健康|スポーツヘルス
Algorithms · wearable intelligence|算法与可穿戴智能|アルゴリズムとウェアラブル知能
Data Assets|数据资产|データ資産
Versioned inputs + labels|版本化输入与标签|版付き入力とラベル
Post-training|模型后训练|モデル追加学習
Frozen recipe + experiment|固定配方与实验|固定レシピと実験
Model Artifacts|模型资产|モデル成果物
Base + adapter + tokenizer|基座、适配器与分词器|基盤・アダプター・Tokenizer
Serving Infra|推理基础设施|推論基盤
Admission + KV + scheduling|准入、KV 与调度|受付制御・KV・実行制御
Model Gateway|模型网关|モデルゲートウェイ
Identity + routing + usage|身份、路由与用量|ID・経路・利用量
Agent Applications|智能体应用|Agent アプリ
State + tools + evaluation|状态、工具与评测|状態・ツール・評価
Observability|可观测性|可観測性
Traces + quality + failures|轨迹、质量与故障|履歴・品質・障害
Feedback Review|反馈审核|フィードバック審査
Curate before next dataset|审核后纳入后续数据集|審査後に次のデータへ
API Client|API 客户端|API クライアント
Access Layer|接入层|アクセス層
Identity + model permission|身份与模型权限|ID とモデル権限
Routing / Relay|路由与转发|経路選択と中継
Channel selection + adapter|通道选择与适配|チャネル選択と適応
Operator Console|运维控制台|運用コンソール
Config + audit|配置与审计|設定と監査
Domain Services|领域服务|ドメインサービス
Quota + usage ledger|配额与用量账本|クォータと利用台帳
Persistence|持久化存储|永続ストレージ
Users · keys · channels|用户、密钥与通道|利用者・キー・チャネル
Provider Services|模型供应服务|モデル提供サービス
External or self-hosted|外部服务或自托管|外部または自己運用
Client|客户端|クライアント
Gateway|服务网关|ゲートウェイ
Auth / Quota|鉴权与配额|認可とクォータ
Relay|协议转发|プロトコル中継
Provider|模型供应方|モデル提供元
POST model + credentials|提交模型与凭据|モデルと認証情報を送信
Authenticate / authorize / reserve|鉴权、授权与预扣|認証・認可・予約
Access context / reservation|访问上下文与预扣记录|アクセス文脈と予約記録
Eligible channel + request|可用通道与请求|利用可能チャネルと要求
Provider-specific protocol|供应方协议请求|提供元固有の要求
SSE events via relay / gateway|经转发与网关返回 SSE|中継・ゲートウェイ経由の SSE
Disconnect / cancel|连接断开或取消|切断または取消
Reconcile usage + outcome|核对用量与结果|利用量と結果の照合
Tenant Scope|租户范围|テナント範囲
Extension boundary|扩展能力边界|拡張機能の境界
User|用户|利用者
Server-derived identity|服务端确定身份|サーバー側で確定する ID
Virtual Key / Token|虚拟密钥与令牌|仮想キーとトークン
Expiry · permissions|有效期与权限|有効期限と権限
Group / Policy|分组与策略|グループと方針
Model access + budget|模型访问与预算|モデル利用と予算
Channel|服务通道|サービスチャネル
Provider credentials|供应方凭据|提供元の認証情報
Ability|通道能力|チャネル能力
Group + model + channel|分组、模型与通道|グループ・モデル・チャネル
Usage Record|用量记录|利用量記録
Request + outcome|请求与结果|要求と結果
Ledger Entry|账本条目|台帳の項目
Operation + amount|操作与金额|操作と金額
Validated|校验通过|検証済み
Budget and rate checks|预算与速率检查|予算とレートの確認
Reserved|已预扣|予約済み
Operation ID + amount|操作 ID 与金额|操作 ID と金額
Executing|正在执行|実行中
Provider may consume tokens|供应方可能产生用量|提供元で利用が発生し得る
Settled|已结算|精算済み
Actual usage recorded|记录实际用量|実利用量を記録
Reconcile|结果对账|結果の照合
Outcome / usage uncertain|结果或用量不确定|結果または利用量が不明
Released / Refunded|释放或退款|解放または返金
Unused reserve or adjustment|未用预扣与差额调整|未使用予約と差額調整
Draft|配置草稿|設定の草案
Schema validation|结构校验|構造の検証
Reviewed|审核通过|審査済み
Diff + approval|差异与审批|差分と承認
Canary|灰度验证|カナリア検証
Small target set|少量目标实例|少数の対象インスタンス
Applied|已经生效|適用済み
Per-instance version|各实例生效版本|各インスタンスの適用版
Verified|验证通过|検証完了
External behavior|外部行为验证|外部動作の確認
Rollback|回滚恢复|ロールバック
Compatible prior version|兼容的历史版本|互換性のある旧版
Task Store|任务存储|タスクストア
Broker|消息队列|メッセージキュー
Worker|执行节点|実行ノード
Artifacts|结果产物|成果物
Create task / operation ID|创建任务与操作 ID|タスクと操作 ID を作成
Publish / transactional outbox|发布或事务发件箱|配信またはトランザクション送信箱
Deliver task + attempt|投递任务与尝试编号|タスクと試行番号を配信
Write staging artifact|写入暂存产物|一時成果物を書込
Commit result reference|提交结果引用|結果参照を確定
ACK under configured policy|按配置策略确认消息|設定方針に従って ACK
Redelivery / retry|重新投递或重试|再配信または再試行
ConfigGW / Controller|配置网关与控制器|設定ゲートウェイと制御器
Configuration + authorization|配置与授权|設定と認可
Global P2P|全局 P2P 状态|全体 P2P 状態
Cross-region state scope|跨区域状态范围|リージョン間の状態範囲
Region P2P|区域 P2P 状态|地域 P2P 状態
Regional replication scope|区域内复制范围|地域内の複製範囲
Region A / AZ 1|区域 A／可用区 1|地域 A／可用域 1
Region A / AZ 2|区域 A／可用区 2|地域 A／可用域 2
Region B / AZ 1|区域 B／可用区 1|地域 B／可用域 1
Local executor + service|本地执行器与服务|ローカル実行器とサービス
External Canary|外部拨测|外部プローブ
Independent reachability|独立检查入口可达性|独立した到達性確認
Versions + health + route state|版本、健康与路由状态|版・正常性・経路状態
Controller|控制器|制御器
P2P State|P2P 状态存储|P2P 状態ストア
Local Executor|本地执行器|ローカル実行器
Service Engine|服务引擎|サービスエンジン
Status Store|状态存储|状態ストア
Validate + commit resource vN|校验并提交资源 vN|資源 vN を検証・確定
Replicate desired vN|复制期望版本 vN|期待版 vN を複製
Validate / atomic apply vN|校验并原子应用 vN|vN を検証・原子的に適用
Applied vN or failure|已生效 vN 或失败结果|適用版 vN または失敗結果
Report applied version|回报生效版本|適用版を報告
Duplicate / stale vN-1|重复或过期版本 vN-1|重複または旧版 vN-1
Reject stale / retain good version|拒绝旧版并保留有效配置|旧版を拒否し有効設定を保持
Client / Resolver|客户端与查询端|クライアントと照会側
Address lookup request|地址查询请求|アドレス照会要求
Local Service Engine|本地服务引擎|ローカルサービスエンジン
Applied policy snapshot|已生效策略快照|適用済み方針のスナップショット
Candidate Targets|候选业务目标|候補の業務接続先
Health + weights + scope|健康、权重与范围|正常性・重み・範囲
Selected Address Set|选定目标地址集|選択されたアドレス集合
Protocol response + TTL|协议响应与 TTL|プロトコル応答と TTL
Policy Controller|策略控制器|方針制御器
Desired version|期望版本|期待する版
Local Apply|本地生效|ローカル適用
Validate + atomic switch|校验与原子切换|検証と原子的切替
Business Endpoint|业务服务端点|業務サービスの接続先
Separate connection|独立建立业务连接|業務接続は別に確立
Probe|探测器|プローブ
Service + path observations|服务与链路观测|サービスと経路の観測
Monitor|健康监控|正常性の監視
Freshness + aggregation|观测新鲜度与聚合|観測の鮮度と集約
Healthy|健康状态|正常状態
Stable observations|稳定健康观测|安定した正常観測
Suspect / Unknown|疑似故障或未知|障害疑いまたは不明
Failure window / stale data|失败窗口或过期数据|失敗期間または期限切れデータ
Advertiser / FRR|路由发布器／FRR|経路広告器／FRR
Scoped route intention + apply|限定范围的路由意图与执行|範囲を限定した経路意図と適用
Recovery Window|恢复观察窗口|復旧の観測期間
Canary + spare capacity|外部验证与备用容量|外部検証と予備容量
Detect|故障检测|障害検出
Fresh observations|新鲜观测|新しい観測
Decide|切换决策|切替判断
Fault scope + capacity|故障范围与容量|障害範囲と容量
Apply|执行变更|変更適用
Versioned switch / route action|版本化切换或路由动作|版付き切替または経路操作
Verify|外部验证|外部検証
External success + applied state|外部成功与生效状态|外部成功と適用状態
Stabilize|稳定观察|安定性観測
Recovery observation window|恢复稳定窗口|復旧の安定観測期間
Failback|分批回切|段階的な復帰
Gradual traffic restoration|逐步恢复流量|段階的な流量回復
PHASE ORDER  /  NOT TO SCALE|阶段顺序示意，非等比例时间|段階順の説明・時間比率は模式図
Baseline|基线版本|基準版
Current policy + response set|现有策略与响应集合|現行方針と応答集合
Adapter|适配层|アダプター
Schema + atomic load|统一结构与原子装载|共通構造と原子的読込
Shadow|影子对照|シャドー比較
Offline comparison|离线对照验证|オフライン比較
Limited scope / traffic|限定范围与流量|限定された範囲と流量
Expand|分批扩展|段階的な拡大
Observe error + latency|观测错误与延迟|エラーと遅延を観測
Compatible engine + config|兼容引擎与配置|互換エンジンと設定
Job API|作业接口|ジョブ API
Image + dataset + recipe|镜像、数据集与配方|イメージ・データ・レシピ
Admission / Queue|资源准入与排队|受付制御と待機列
Quota + priority + placement|配额、优先级与放置|クォータ・優先度・配置
Distributed Workers|分布式训练节点|分散学習ノード
Ranks + collective operations|进程编号与集合通信|プロセス番号と集合通信
Dataset Cache|数据集缓存|データセットキャッシュ
Read-only manifest inputs|只读数据清单输入|読取専用マニフェスト入力
Checkpoint Store|检查点存储|チェックポイント保存
Model + optimizer + RNG state|模型、优化器与随机状态|モデル・最適化器・乱数状態
Experiment Registry|实验登记|実験レジストリー
Metrics + artifact references|指标与产物引用|指標と成果物参照
Accelerator Pool|加速算力资源池|加速計算資源プール
GPU / Ascend by compatibility|按兼容条件选择 GPU／Ascend|互換条件による GPU／Ascend 選択
Submitted|已提交|提出済み
Validate immutable recipe|校验固定训练配方|固定学習レシピを検証
Queued|排队等待|待機中
Admission / resources|准入与资源分配|受付と資源配分
Running|运行中|実行中
Workers + progress|执行节点与进度|実行ノードと進捗
Succeeded|成功完成|正常完了
Artifacts committed|产物提交完成|成果物の確定完了
Interrupted|执行中断|実行中断
Failure / cancellation|失败或取消|失敗または取消
Resume Candidate|续训候选|再開候補
Checkpoint + compatibility|检查点与兼容条件|保存点と互換条件
Experiment ID|实验 ID|実験 ID
Immutable run record|不可变运行记录|変更不可の実行記録
Environment Digest|环境摘要|環境ダイジェスト
Image + driver + libraries|镜像、驱动与依赖库|イメージ・ドライバー・ライブラリー
Data Manifest|数据清单|データマニフェスト
Objects + hashes + split|对象、哈希与划分|オブジェクト・ハッシュ・分割
Training Recipe|训练配方|学習レシピ
Seed + schedule + hyperparams|随机种子、调度与超参数|乱数種・スケジュール・学習設定
Base / Tokenizer|基座与分词器|基盤モデルと Tokenizer
Exact revisions + template|精确版本与模板|厳密な版とテンプレート
Checkpoint|检查点|チェックポイント
Weights + optimizer + step|权重、优化器与步数|重み・最適化器・ステップ
Evaluation Record|评测记录|評価記録
Fixed test + decoding config|固定测试集与解码配置|固定テストと生成設定
Queue|请求排队|要求待機
Admission wait|资源准入等待|資源受付の待機
Tokenize|输入分词|入力の Token 化
Template + input IDs|模板与输入 Token ID|テンプレートと入力 Token ID
Prefill|预填充计算|Prefill 計算
Prompt computation + KV|输入计算与 KV 构建|入力計算と KV 構築
First Token|首个输出 Token|最初の出力 Token
Server vs client boundary|服务端与客户端边界|サーバー側と利用側の境界
Decode|逐步解码|段階的な生成
Repeated generation steps|重复生成步骤|繰返し生成ステップ
Stream Complete|流式结束|配信完了
Output + usage + cleanup|输出、用量与资源回收|出力・利用量・資源回収
Sequence A|请求序列 A|要求系列 A
Sequence B|请求序列 B|要求系列 B
Logical blocks 0 → 1 → 2|逻辑块 0 → 1 → 2|論理ブロック 0 → 1 → 2
Logical blocks 0 → 1|逻辑块 0 → 1|論理ブロック 0 → 1
Block Table|块映射表|ブロック対応表
Logical → physical mapping|逻辑块到物理块映射|論理・物理ブロックの対応
map|映射|対応
PHYSICAL KV POOL  /  allocation is illustrative|物理 KV 空间／分配仅为示意|物理 KV 空間／割当は模式例
KV bytes ≈ 2 × layers × KV heads × head dim × live tokens × bytes|KV 字节数 ≈ 2 × 层数 × KV 头数 × 头维度 × 活跃 Token × 元素字节|KV バイト ≈ 2 × 層数 × KV ヘッド × 次元 × 有効 Token × 要素バイト
Layer|层次|階層
CUDA path|CUDA 路径|CUDA 経路
Ascend path|Ascend 路径|Ascend 経路
Serving|服务引擎|サービスエンジン
Supported backend / plugin|受支持的后端与插件|対応するバックエンドと拡張
Framework|计算框架|計算フレームワーク
PyTorch + CUDA stack|PyTorch 与 CUDA 软件栈|PyTorch と CUDA 構成
Compatible framework build|兼容的框架构建版本|互換性のあるフレームワーク版
Kernels|计算算子|計算カーネル
CUDA kernels|CUDA 算子|CUDA カーネル
Ascend-compatible kernels|Ascend 兼容算子|Ascend 対応カーネル
Runtime|运行环境|実行環境
CUDA / driver|CUDA 与驱动|CUDA とドライバー
CANN / driver / firmware|CANN、驱动与固件|CANN・ドライバー・ファームウェア
Validation|验证条件|検証条件
Model + dtype + parallelism|模型、精度与并行方式|モデル・精度・並列方式
Same workload, measured separately|相同负载，分别测量|同じ負荷で個別に測定
Application / Harness|应用与执行配置|アプリと実行設定
Objective + policies + skills|目标、策略与技能|目的・方針・スキル
Agent Framework|智能体框架|Agent フレームワーク
Messages + model + tools|消息、模型与工具|メッセージ・モデル・ツール
Runtime / Core|执行内核|実行コア
Tasks + steps + cancellation|任务、步骤与取消|タスク・ステップ・取消
Context Service|上下文服务|コンテキストサービス
Facts + summaries + retrieval|事实、摘要与检索|事実・要約・検索
Tool Host|工具执行宿主|ツール実行ホスト
Authorization + sandbox|授权与隔离环境|認可と隔離環境
Durable State|持久执行状态|永続実行状態
Checkpoint + events + results|检查点、事件与结果|保存点・イベント・結果
Model calls + stream|模型调用与流式事件|モデル呼出しと配信
Evaluation / Trace|评测与执行轨迹|評価と実行履歴
Quality + budget + failures|质量、预算与失败|品質・予算・失敗
Model|模型服务|モデルサービス
Policy / Tool Host|策略与工具执行|方針とツール実行
State Store|状态存储|状態ストア
Objective + authenticated principal|目标与已认证身份|目的と認証済みの主体
Messages + tool schemas|消息与工具结构定义|メッセージとツール定義
Proposed tool call|模型提出工具调用|モデルによるツール呼出し案
Validate / authorize / execute|校验、授权与执行|検証・認可・実行
Structured result or error|结构化结果或错误|構造化結果またはエラー
Persist event + result|持久化事件与结果|イベントと結果の永続化
Next context + tool result|下一轮上下文与工具结果|次の文脈とツール結果
Grounded answer / clarification|有据回答或补充询问|根拠付き回答または確認質問
Mode|协作方式|協調方式
Control shape|控制结构|制御構造
Design focus|设计重点|設計上の要点
Sequential|顺序协作|逐次協調
Dependent intermediate outputs|依赖前序中间结果|先行する中間結果に依存
Parallel|并行协作|並列協調
Planner → A + B → Join|规划器 → A 与 B → 汇总|計画器 → A と B → 集約
Independent work + aggregation|独立任务与结果汇总|独立作業と結果集約
Delegation|任务委派|タスク委任
Parent → Child task → Parent|父任务 → 子任务 → 返回|親 → 子タスク → 親
Task identity + polling / cancel|任务身份、轮询与取消|タスク ID・照会・取消
Stopping|停止条件|停止条件
Budget + completion rule|预算与完成规则|予算と完了規則
Bound every collaboration mode|为每种协作设置边界|全ての協調に境界を設定
Intent Saved|意图已保存|意図を保存済み
Action ID + arguments|动作 ID 与参数|操作 ID と引数
Dispatched|已派发执行|実行要求を配信済み
External call may execute|外部调用可能已经执行|外部呼出しは実行済みの可能性
Result Persisted|结果已保存|結果を保存済み
Outcome + receipt|结果与执行回执|結果と実行応答
Checkpointed|检查点已提交|保存点の確定済み
Committed next state|已确认的后续状态|確定した次の状態
Uncertain|结果不确定|結果が不明
Crash / timeout after dispatch|派发后崩溃或超时|配信後の停止または期限切れ
Query by action ID|按动作 ID 查询结果|操作 ID で結果を照会
Authoritative Records|权威数据记录|正本データ
Fresh facts + access rules|最新事实与访问规则|最新の事実とアクセス規則
Retrieval|证据检索|根拠の検索
Scope + relevance + timestamp|范围、相关度与时间戳|範囲・関連性・時刻
Working Context|工作上下文|作業コンテキスト
System + user + tool messages|系统、用户与工具消息|システム・利用者・ツールの文
Derived Summary|派生摘要|派生要約
Compact, versioned, lossy|压缩、版本化且可能有损|圧縮・版付き・情報損失あり
Durable Memory|长期记忆|長期メモリ
Approved reusable information|获准复用的信息|再利用を承認した情報
Model Decision|模型决策|モデル判断
Cite current evidence|引用当前有效证据|現在有効な根拠を引用
Retention / Deletion|保留与删除|保持と削除
Invalidate derived copies|使派生副本失效|派生コピーを無効化
Repository Snapshot|代码仓库快照|リポジトリのスナップショット
Commit + access scope|提交版本与访问范围|コミット版とアクセス範囲
Incremental Parser|增量解析器|差分パーサー
AST + symbols + references|语法树、符号与引用|AST・シンボル・参照
Code Index|代码索引|コード索引
Text + structure + revision|文本、结构与版本|本文・構造・版
Retriever|代码检索器|コード検索器
Cross-file evidence|跨文件证据|ファイル横断の根拠
Code Agent|代码智能体|コード Agent
Propose change + explanation|提出修改与解释|変更案と説明
Sandbox / Tools|隔离环境与工具|隔離環境とツール
Apply + run scoped checks|应用修改并运行限定检查|変更適用と範囲内の検査
Review / Artifact|审阅与产物|審査と成果物
Diff + test evidence|差异与测试依据|差分とテスト根拠
Capability|目标能力|目標能力
Example recipe|样本配方|サンプルレシピ
Evaluation|评测方法|評価方法
Structured output|结构化输出|構造化出力
Schema-constrained examples|满足结构约束的样本|構造制約を満たすサンプル
Parse rate + field correctness|解析成功率与字段正确性|解析成功率と項目の正確性
Tool use|工具使用|ツール利用
Valid arguments + negative cases|有效参数与反例|有効な引数と反例
Selection + execution success|选择正确性与执行成功率|選択の正確性と実行成功率
Classification|分类能力|分類能力
Class-balanced labeled cases|类别均衡的标注样本|分類の均衡したラベル例
Macro F1 + per-class errors|宏平均 F1 与分类错误|Macro F1 と分類別エラー
Grounded response|基于证据的回答|根拠に基づく回答
Evidence-linked answers|关联证据的答案|根拠に結び付く回答
Fact correctness + abstention|事实正确性与恰当拒答|事実の正確性と適切な保留
Constraints|约束遵循|制約遵守
Positive + refusal boundaries|正例与拒答边界|正常例と拒否の境界
Constraint adherence + regressions|约束遵循与能力回归|制約遵守と能力回帰
System|系统消息|システムメッセージ
Policy / instructions|规则与指令|方針と指示
Input + evidence|输入与证据|入力と根拠
Assistant|助手消息|助手メッセージ
Target response|目标回答|目標回答
labels = token IDs|labels = 目标 Token ID|labels = 目標 Token ID
Completion boundary|完成边界|完了の境界
CHAT TEMPLATE → TOKEN IDS|对话模板 → Token ID|対話テンプレート → Token ID
EXAMPLE ONLY  /  ASSISTANT-ONLY SUPERVISION + EOS|仅为示例：监督助手回答与 EOS|模式例：助手回答と EOS のみを監督
Input x|输入 x|入力 x
Hidden representation|隐层表示|隠れ表現
Frozen Base W|冻结的基座 W|固定した基盤 W
No base weight update|基座权重不更新|基盤重みは更新しない
Low-rank A|低秩矩阵 A|低ランク行列 A
Trainable down projection|可训练降维投影|学習対象の低次元射影
Low-rank B|低秩矩阵 B|低ランク行列 B
Trainable up projection|可训练升维投影|学習対象の高次元射影
Add / Scale|缩放与相加|尺度調整と加算
Output|输出结果|出力結果
Task loss backpropagation|任务损失反向传播|タスク損失の逆伝播
Adapter Artifact|适配器产物|アダプター成果物
Base revision + target modules|基座版本与目标模块|基盤の版と対象モジュール
Text Input|文本输入|テキスト入力
Normalize + tokenize|规范化与分词|正規化と Token 化
Shared Encoder|共享编码器|共有エンコーダー
Compact representation|紧凑语义表示|軽量な意味表現
Intent Head|意图分类头|意図分類ヘッド
Sequence classification|序列分类|系列分類
Slot Head|槽位识别头|スロット識別ヘッド
Token-level labels|Token 级标签|Token 単位のラベル
Constraint Layer|输出约束层|出力制約層
Schema + valid combinations|结构与有效组合|構造と有効な組合せ
Serving Artifact|部署产物|配備成果物
Quantized or full precision|量化或原始精度|量子化または元の精度
Per-task + end-to-end|分任务与端到端评测|タスク別と全体の評価
Source Groups|原始分组|元データのグループ
User / patient / document|用户、患者或文档|利用者・患者・文書
Group Assignment|分组划分|グループ割当
Freeze train / valid / test IDs|固定训练、验证与测试 ID|学習・検証・テスト ID を固定
Train Windows|训练窗口|学習用の窓
Only from train groups|仅从训练分组生成|学習グループのみから生成
Validation Windows|验证窗口|検証用の窓
Tune without touching test|调参不访问测试集|テストを使わず調整
Test Windows|测试窗口|テスト用の窓
Independent held-out groups|独立留出的测试分组|独立して確保したテスト群
Leakage Audit|泄漏检查|漏洩の監査
Duplicates + overlap + time|重复、重叠与时间边界|重複・重なり・時間境界
Frozen Manifests|冻结数据清单|固定マニフェスト
IDs + hashes + recipe|编号、哈希与生成配方|ID・ハッシュ・生成レシピ
Pinned model + settings|固定模型与设置|固定モデルと設定
Candidate|候选版本|候補版
Training run + artifacts|训练记录与产物|学習記録と成果物
Fixed Evaluation|固定条件评测|固定条件の評価
Same test + prompt + decoding|相同测试、提示与解码|同じテスト・指示・生成条件
Error Review|错误分析|誤りの審査
Hard cases + regressions|难例与回归情况|難例と回帰状況
Promotion Gate|发布门槛|公開の判定基準
Quality + operational checks|效果与运行检查|品質と運用の確認
Release / Reject|发布或拒绝|公開または却下
Version + rollback target|发布版本与回滚目标|公開版と復旧先
Ingress|数据接入|データ取込
Files · API · CDC|文件、API 与 CDC|ファイル・API・CDC
Raw Object Store|原始对象存储|元オブジェクト保存
Immutable source objects|不可变原始对象|変更不可の元データ
Metadata / Catalog|元数据与目录|メタデータとカタログ
Schema + ownership + versions|结构、归属与版本|構造・帰属・版
Cleaning Engine|清洗引擎|洗浄エンジン
Parse + validate + transform|解析、校验与转换|解析・検証・変換
Task Scheduler|任务调度器|タスク管理器
Celery workers + dependencies|Celery 执行器与依赖|Celery 実行器と依存関係
Annotation / Review|标注与复核|ラベル付けと審査
Independent label revisions|独立的标签修订|独立したラベル改訂
Dataset Service|数据集服务|データセットサービス
Split + freeze + manifests|划分、冻结与数据清单|分割・固定・マニフェスト
Governance|数据治理|データガバナンス
Access + audit + deletion|访问、审计与删除|アクセス・監査・削除
Source DB|源数据库|元データベース
CDC Connector|CDC 连接器|CDC コネクター
Event Log|事件日志|イベントログ
Consumer|消费端|消費側
Sink / Offset|目标存储与位点|保存先とオフセット
Consistent snapshot + position|一致性快照与位点|一貫したスナップショットと位置
Rows + change records|数据行与变更记录|行データと変更記録
Key + operation + source position|主键、操作与源端位点|キー・操作・元の位置
Deliver / redeliver|投递或重新投递|配信または再配信
Idempotent apply + offset commit|幂等写入与位点提交|冪等な反映と位置確定
Duplicate / schema transition|重复事件或结构变更|重複イベントと構造変更
Raw Batch|原始批次|元バッチ
Source hash + schema|原始哈希与结构|元ハッシュと構造
Parse / Normalize|解析与规范化|解析と正規化
Types + units + encoding|类型、单位与编码|型・単位・文字コード
Validate|规则校验|規則の検証
Required fields + quality rules|必要字段与质量规则|必須項目と品質規則
Transform|数据转换|データ変換
Map + deduplicate + derive|映射、去重与派生|対応付け・重複除去・派生
Accepted Partition|有效数据分区|有効データ区画
Versioned outputs|版本化输出|版付き出力
Quarantine|异常隔离|異常データ隔離
Reason + original reference|异常原因与原始引用|異常理由と原本参照
Repair / Replay|修复与重放|修正と再処理
New rule version + attempt|新规则版本与执行尝试|新規則の版と実行試行
Quality Report|质量报告|品質報告
Counts + rejection reasons|记录数量与拒绝原因|件数と拒否理由
Scheduler|任务调度|タスク管理
Celery Worker|Celery 执行器|Celery 実行器
Object Store|对象存储|オブジェクト保存
Catalog|数据目录|データカタログ
Create batch + operator version|创建批次与算子版本|バッチと演算子版を作成
Task + attempt ID|任务与尝试 ID|タスクと試行 ID
Write staging outputs|写入暂存结果|一時結果を書込
Validate hashes / counts|校验哈希与数量|ハッシュと件数を検証
Conditional catalog commit|条件式提交目录版本|条件付きでカタログを確定
Committed output reference|已提交的结果引用|確定した結果参照
ACK / completion|消息确认与完成|ACK と完了
Retry same logical task|重试同一逻辑任务|同じ論理タスクを再試行
Prepared|数据已准备|データ準備済み
Authorized data slice|已授权数据切片|認可済みのデータ切片
Prelabelled|预标注完成|事前ラベル完了
Model / rule provenance|模型或规则来源|モデルまたは規則の出典
Annotator proposal|标注人员提交候选|担当者によるラベル案
Accept / reject / adjudicate|接受、拒绝或裁决|承認・却下・裁定
Revision Published|修订版已发布|改訂版を公開済み
Immutable label version|不可变标签版本|変更不可のラベル版
Superseded|已被新版替代|新版に置換済み
New revision, keep history|生成新版并保留历史|新版を作成し履歴を保持
Source Object|来源对象|元オブジェクト
Record ID + content hash|记录 ID 与内容哈希|記録 ID と内容ハッシュ
Transform Run|转换运行记录|変換実行の記録
Operator + parameters|算子与参数|演算子とパラメーター
Label Revision|标签修订|ラベル改訂
Reviewed immutable version|经审核的不可变版本|審査済みの変更不可な版
Dataset Manifest|数据集清单|データセットマニフェスト
Objects + labels + split|对象、标签与划分|オブジェクト・ラベル・分割
Training Run|训练运行记录|学習実行の記録
Manifest + recipe|清单与训练配方|マニフェストと学習レシピ
Model / Evaluation|模型与评测|モデルと評価
Artifact + test manifest|产物与测试清单|成果物とテスト清単
Deletion Request|删除请求|削除要求
Authorized subject scope|已授权的数据主体范围|認可された対象者範囲
Impact Index|影响索引|影響索引
Derived copies + restrictions|派生副本与限制|派生コピーと制限
Wearable / App|可穿戴设备与应用|ウェアラブル機器とアプリ
Signals + ownership + consent|信号、归属与授权|信号・帰属・同意
Observation Layer|观测数据层|観測データ層
Time mapping + quality|时间映射与质量|時刻の対応と品質
Algorithm SDK|算法 SDK|アルゴリズム SDK
Deterministic physiological methods|确定性生理计算方法|決定論的な生理計算法
Personal State|个体状态|個人状態
Baseline + trends + coverage|基线、趋势与覆盖率|基準・傾向・観測範囲
Insight Service|洞察服务|インサイトサービス
Evidence-grounded explanation|基于证据的解释|根拠に基づく説明
Training Plan|训练计划|トレーニング計画
Constraints + user confirmation|约束与用户确认|制約と利用者確認
Domain Data / Models|领域数据与模型|分野データとモデル
Reviewed datasets + evaluation|经审查的数据集与评测|審査済みデータと評価
Device Interaction|设备交互|機器との連携
Action + acknowledgement|动作与执行回执|操作と実行応答
Capability family|能力分类|能力分類
Methods|计算方法|計算方法
Contract / validation|接口契约与验证|入出力契約と検証
Recovery / Baseline|恢复与个体基线|回復と個人基準
Recovery score · RHR · HRV|恢复评分、RHR 与 HRV|回復スコア・RHR・HRV
Quality + individual reference|质量与个体参考|品質と個人基準
Training Load|运动训练负荷|運動トレーニング負荷
Sport / input-specific methods|按运动与输入选择方法|種目と入力に応じた方法
Environment / Pace|环境与配速|環境とペース
Heat · GAP · gradient|热应激、GAP 与坡度|暑熱・GAP・勾配
Conditions + units + scope|条件、单位与范围|条件・単位・範囲
Running / Coaching|跑步与训练指导|走行と指導
VDOT · rules · planner|VDOT、规则与计划|VDOT・規則・計画
Predictions vs recommendations|区分预测与建议|予測と提案を区別
Signal / Geometry|信号与轨迹处理|信号と軌跡の処理
Filters · interpolation · route|滤波、插值与路线|フィルター・補間・経路
Parameters + numerical tests|参数与数值测试|設定と数値テスト
Android / iOS / backend adapters|Android／iOS／后端适配|Android／iOS／サーバー適応
Observation Window|观测时间窗口|観測時間窓
Samples + timestamps + units|样本、时间戳与单位|サンプル・時刻・単位
Input Validation|输入校验|入力検証
Coverage + range + ownership|覆盖、范围与归属|観測範囲・値域・帰属
Algorithm Configuration|算法配置|アルゴリズム設定
Version + parameters + scope|版本、参数与适用范围|版・設定・適用範囲
Deterministic Compute|确定性计算|決定論的な計算
Formula / filter / rule|公式、滤波或规则|数式・フィルター・規則
Result + Quality|结果与质量|結果と品質
Estimate + validity + reasons|估计、有效性与原因|推定・有効性・理由
Numerical Regression|数值回归|数値回帰
Known cases + boundaries|已知样例与边界|既知の例と境界
Domain Validation|领域效果验证|分野上の有効性検証
Separate evidence requirement|需要独立验证依据|独立した検証根拠が必要
SYNTHETIC SERIES / PERSONAL REFERENCE|合成时序／个体参考|合成時系列／個人基準
Baseline interval (illustrative)|基线区间，仅为示意|基準区間・模式例
Deviation requires context|偏离需结合上下文|偏差は文脈と併せて解釈
Time →  /  missingness and device changes tracked separately|时间 →／缺测与设备变化另行记录|時間 →／欠測と機器変更は別途記録
Workout Observations|运动观测|運動観測
Sport + duration + intensity|运动、时长与强度|種目・時間・強度
Load Model|负荷模型|負荷モデル
Input-specific TSS / TRIMP|按输入条件选择 TSS／TRIMP|入力に応じた TSS／TRIMP
Longitudinal State|纵向状态|長期状態
Baseline + recent load|基线与近期负荷|基準と最近の負荷
Plan Constraints|计划约束|計画の制約
Available time + stage + limits|可用时间、阶段与限制|利用可能時間・段階・制限
Candidate Adjustment|候选调整建议|調整の候補案
Volume / intensity / recovery|训练量、强度与恢复|運動量・強度・回復
User Confirmation|用户确认|利用者確認
Accept / edit / decline|接受、编辑或拒绝|承認・編集・拒否
Plan Version|计划版本|計画の版
New schedule + rationale|新计划与调整理由|新計画と変更理由
Observation Facts|观测事实|観測事実
Values + windows + quality|数值、窗口与质量|数値・窓・品質
Evidence Package|证据包|根拠のパッケージ
IDs + algorithm versions|证据 ID 与算法版本|根拠 ID とアルゴリズム版
Domain Rules|领域规则|分野の規則
Constraints + valid inferences|约束与有效推断|制約と妥当な推論
Language Model|语言模型|言語モデル
Explain supplied evidence|解释已提供的证据|提供された根拠を説明
Output Validator|输出校验器|出力検証器
Numbers + claims + schema|数字、结论与结构|数値・主張・構造
User-facing Insight|面向用户的洞察|利用者向けインサイト
Facts / estimates / suggestions|事实、估计与建议|事実・推定・提案
Feedback Record|反馈记录|フィードバック記録
Confirmation is not measurement|用户确认不等于测量|確認は測定ではない
Authorized Signals|已授权生理信号|認可済み生理信号
Purpose scope + quality|用途范围与质量|利用目的の範囲と品質
Group Split|按人分组划分|個人単位の分割
Patient / user before windows|先按人划分，再生成窗口|窓化前に個人単位で分割
Reviewed Targets|经审核训练目标|審査済み学習目標
Verifiable facts + uncertainty|可验证事实与不确定性|検証可能な事実と不確実性
Frozen Dataset|冻结数据集|固定データセット
Manifest + label revisions|数据清单与标签修订|マニフェストとラベル改訂
Pinned base + template|固定基座与模板|固定基盤とテンプレート
Independent Evaluation|独立效果评测|独立した効果評価
Numbers + trends + abstention|数值、趋势与恰当拒答|数値・傾向・適切な保留
Reviewed Demo|经审查的演示|審査済み Demo
Human gate + artifact version|人工审核与产物版本|人による審査と成果物版
App / Agent|应用与智能体|アプリと Agent
Policy Service|策略服务|方針サービス
Device Link|设备连接|機器の接続
Wearable|可穿戴设备|ウェアラブル機器
Proposed action + user scope|候选动作与用户范围|操作案と利用者範囲
Authorized command ID + version|授权命令 ID 与版本|認可済み命令 ID と版
Send command + expiry|下发命令与有效期|命令と有効期限を送信
Executed / rejected receipt|执行或拒绝回执|実行または拒否の応答
Actual state + receipt|实际状态与回执|実状態と応答
Timeout / offline / uncertain|超时、离线或未知|期限切れ・オフライン・不明
Read confirmed state|读取已确认状态|確認済み状態を取得
KV Pool|KV 资源池|KV 資源プール
Paged allocation / release|分页分配与释放|ページ単位の割当と解放
Token budget + admission|Token 预算与准入|Token 予算と受付制御
Capacity|容量估算|容量推定
Live tokens × KV bytes|活跃 Token × 单位 KV 字节|有効 Token × 単位 KV バイト
'''
WORDS={}
for line in DATA.strip().splitlines():
 parts=line.split('|')
 assert len(parts)==3,line
 WORDS[parts[0]]=(parts[1],parts[2])
KEEP={'HTTP / SSE','API','vLLM / SGLang','A → B → C','labels = -100','EOS','W x + scale · B A x','TSS · TRIMP · DDFA','Kotlin Multiplatform','commonMain · commonTest','SFT / LoRA'}
def localize(label,L):
 if L==1 or not label or re.search('[\u3400-\u9fff\u3040-\u30ff]',label):return label
 m=re.match(r'^(\d{2}\s+)(.*)$',label)
 if m:return m[1]+localize(m[2],L)
 if label in WORDS:return WORDS[label][0 if L==0 else 1]
 if label in KEEP or label=='Token ID' or re.fullmatch(r'\d+|P\d+',label):return label
 if '|' in label:return '|'.join(localize(x,L) for x in label.split('|'))
 raise ValueError('Untranslated diagram text: '+repr(label))
