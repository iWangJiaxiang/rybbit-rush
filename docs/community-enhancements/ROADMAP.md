# 社区增强路线图

**第三轮更新**　[自托管分析、身份和存储](ROUND3.md)已落地。点击热力图目前按视口抽样。下一步优先补充经脱敏的 SPA 路由标记，再扩展跨产品留存、付费与退款归因、AI 任务成本和实验保护指标。保留只读、站点隔离的设计，先测量读取成本再扩大样本。

`enhanced` 已支持[已识别用户跨会话漏斗](CROSS-SESSION-FUNNELS.md)。最有用的问题是，公众号、B 站、小红书、知乎分别带来了多少完成首次 AI 任务的用户，其中多少人在 7 天内再次成功使用、30 天内首次付费。先在单个产品内算清这条路径，再做跨产品去重、收入和模型成本分析。7 天和 30 天为建议观察窗，可按产品调整。

## 本轮之后的优先项

第二轮已补齐同站历史首访、目标筛选跳转、SQL 反馈、繁中和组织切换。[88 项审查](OPEN-PRS.md)没有改变授权范围，也没有引入跨产品统一身份。下一项优先开发**按事件定义的用户留存**。在同一站点用首次成功任务作为起点，用再次成功任务作为返回事件，观察第 1、7、30 天留存，按首访渠道和套餐分组。用准时、晚到、重复事件和无标识事件核对分母，未满观察周期的单元格显示尚未成熟。

与 PostHog 的主要差距仍在灵活的留存与生命周期分析、跨产品身份映射、收入与退款归因、AI 调用成本和追踪、实验保护指标、热图与告警。上述能力在本轮没有作为可用功能发布。

## 先做什么，怎样算完成

| 顺序 | 可独立交付的工作 | 建议验收 |
|---|---|---|
| 0 · 数据保护 | NAS 定时备份及恢复演练，明确事件、回放和备份各自的保留期限。云端反代只负责转发。固定渠道字典并检查微信内置浏览器、二维码和应用跳转的参数保留情况 | 用新的数据库卷恢复模拟站点，核对组织、成员权限、事件数、时间范围、目标和回放索引。外部服务断开时仍能采集和查数 |
| 1 · 漏斗，已完成 | 默认会话模式和已识别用户模式并存，支持转化时间窗。复用漏斗步骤条件、站点权限与筛选，先支持同一站点 | 同一账户分两次访问完成，旧口径 0、新口径 1。同 ID 的另一站点、早于首步或超窗的事件均不计。重复付款只计一次付费用户。后续再单列匿名覆盖率及观察窗未满的人群 |
| 2 · 留存和生命周期 | 起始事件选首次任务成功，返回事件选再次成功。支持 1、7、30 天回访及按周新增、持续、复活、沉默，切分产品、渠道、套餐和免费额度 | 一次单纯打开页面不计再次成功。按站点时区对照用户清单，补录、跨日、历史不全和无数据时明确区分 0 与未知 |
| 3 · 支付归因 | 从业务服务接收已核验的首购、续费、退款，按不透明订单标识去重。记录币种、最小货币单位、业务发生时间和归因规则版本 | 用模拟订单核对支付台账。重试或乱序不会重复记账，首购与续费分开，退款可追溯。回调无法关联访客时保留“未归因” |
| 4 · AI 用量和成本 | 先汇总每次模型调用的提供商、模型版本、输入、输出和缓存 Token、计价版本、首字延迟、总延迟、状态、重试及匿名任务标识。其后才建 Agent 的 Trace / Span 关系 | 同一任务失败后重试成功，计两次调用和一次成功任务，两次实际成本都计入。缺价单列。按模型核对成功率、P95 延迟、每次成功任务成本和用户付费后的贡献毛利 |
| 5 · 跨产品与实验 | 经授权在同一组织内引入明确的成员标识映射，再给实验增加次指标和保护指标 | 同一账户在两个产品分别算 1 人，授权合计去重为 1。撤销权限后重新计算。实验同时观察付费率、退款率、任务失败率、模型成本，事先固定主指标和停止条件 |

业务归因以明确的账户和订单关系为准。不要用回调服务器的 IP 或浏览器指纹猜测买家。首版先比较首次渠道和最后非直接渠道，并展示未归因占比。国内渠道可优先使用 [已有的来源枚举](../../server/src/services/tracker/const.ts) `wechat`、`bilibili`、`xiaohongshu`、`zhihu`。URL 中只放非敏感活动代号。明确授权后再采集跨设备标识，关闭身份关联时仍保留原始会话口径。

模型调用统计只需结构化元数据。默认丢弃提示词、响应正文、工具参数、请求头、源代码和附件。区分真实费用与按单价表估算的费用，避免同时累加已包含的缓存 Token。高频追踪与网站采集分开限流和保留，优先在 NAS 进行聚合。任何外部模型、邮件、告警、对象存储服务不可用时，核心采集都应能独立运行。

## 对照 PostHog 的能力差距

以下按社区基线 `aea6cd97` 的代码判断。增强版实际差异见 [变更记录](CHANGELOG.md)，运行结果见 [测试报告](TEST-REPORT.md)。PostHog 一栏依据 [官方文档源](https://github.com/PostHog/posthog.com/tree/f2894f028a9efde04145a2224e6a8d0c7b438a38/contents/docs) 对照产品能力。各项的价格、配额和[自托管支持范围](https://posthog.com/docs/self-host)需分别查证。

| 方向 | Rybbit 现状及证据 | 仍需补齐 |
|---|---|---|
| 漏斗与身份 | [普通漏斗](../../server/src/api/analytics/funnels/getFunnel.ts)以会话为单位。[A/B 结果](../../server/src/api/experiments/getExperimentResults.ts)用浏览器 `visitor_id`，缺失时退回会话。[用户查询](../../server/src/api/analytics/utils/effectiveUserId.ts)在同站点可结合 `identify()` 识别多设备。[Rollup](../../client/src/app/rollup/hooks/useRollupOverview.ts)对各站点独立访客数求和 | [按用户限定转化窗](https://posthog.com/docs/product-analytics/funnels)、[身份关联](https://posthog.com/docs/product-analytics/identity-resolution)和跨产品去重。多产品统一要先设计组织授权及删除传播 |
| 留存、分群与生命周期 | [留存](../../server/src/api/analytics/getRetention.ts)按天或周分组，向前看 90 天，过滤器选首个会话，返回可为任意活动。[Segment](../../server/src/api/analytics/segments/segmentSchema.ts)保存站点或组织过滤条件。[用户摘要](../../server/src/api/analytics/users/getUsersSummary.ts)已有新访、回访和高频用户 | 独立[起始与回访事件](https://posthog.com/docs/product-analytics/retention)、[静态名单和动态行为 Cohort](https://posthog.com/docs/data/cohorts)、[复活与沉默](https://posthog.com/docs/product-analytics/lifecycle)。90 天外未出现过的回访者可能被算作新用户 |
| 实验 | [统计模块](../../shared/src/experimentStats.ts)支持贝叶斯比较、风险与样本比例检查。每个实验只关联一个主目标 | [主次指标](https://posthog.com/docs/experiments/metrics)、长期影响、分流规则历史和人均成本等连续指标。多变体与多指标需分别处理 |
| 收入与支付 | 可用自定义事件、目标和 SQL 看购买次数。[Stripe 与 AppSumo 路由](../../server/src/api/routes.ts)用于 Rybbit 自身云端订阅 | [经常性收入、流失和收入生命周期](https://posthog.com/docs/revenue-analytics/revenue-metrics)、[活动归因](https://posthog.com/docs/web-analytics/marketing-analytics)及多币种对账。中国支付渠道由业务后端提供最小化事件 |
| AI 分析 | [AI Bots](../../server/src/api/analytics/bots/getBotAiSummary.ts)统计爬虫和来源。[自定义事件](../../server/src/services/tracker/trackingPayload.ts)可承载小型任务摘要 | 按[模型调用](https://posthog.com/docs/ai-observability/generations)分析 Token、延迟和成功率，支持[计价](https://posthog.com/docs/ai-observability/calculating-costs)、[Agent 调用链](https://posthog.com/docs/ai-observability/traces)和失败定位 |
| MCP 和自然语言 | [官方 MCP](../../server/src/mcp/tools/index.ts)按作用域注册工具，含部分写操作。[生成 SQL](../../server/src/api/analytics/generateCustomQuery.ts)配置后向 [OpenRouter](../../server/src/lib/openrouter.ts)提交问题、历史、当前 SQL 和结构信息 | 按 [MCP 工具](https://posthog.com/docs/model-context-protocol/tools)和[自然语言分析](https://posthog.com/docs/posthog-ai)补充本地只读聚合、可复核的查询与结果。先不给原始事件、用户写入和任意 SQL 权限。保持外部生成服务未配置 |
| 软件监控 | [错误事件](../../server/src/api/analytics/getErrorEvents.ts)和浏览器手动上报已有实现。[采集接口](../../server/src/services/tracker/trackingRequest.ts)可接服务端流量。[Web Vitals](../../server/src/analytics-script/webVitals.ts)在前 20 秒或页面转入后台时发送一次快照，含 LCP、CLS、INP、FCP、TTFB | [版本与 Source Map](https://posthog.com/docs/error-tracking/releases)、后端异常适配、问题去重与指派、[日志](https://posthog.com/docs/logs)、[异常告警](https://posthog.com/docs/error-tracking/alerts)。#1431 仅清理回放脚本失效引用。真实[性能指标](https://posthog.com/docs/web-analytics/web-vitals)仍需分别核对采样覆盖和空值 |
| 回放与热图 | [回放](../../server/src/analytics-script/sessionReplay.ts)支持采样、输入遮罩及指定文本区域。#819、#1021 的限制见 [PR 审阅](PR-REVIEW.md) | [点击与滚动热图](https://posthog.com/docs/toolbar/heatmaps)需区别移动视口和响应式布局。先评估仅记录坐标、页面版本和视口的方案，避免为热图扩大录像采集 |
| 组织和运维 | [权限表](../../shared/src/permissions.ts)含五级组织角色、团队及站点授权。[认证](../../server/src/lib/auth.ts)已有登录和社交提供商配置。客户端有[简体中文](../../client/src/i18n/request.ts) | 对照[访问控制](https://posthog.com/docs/settings/access-control)补齐统一登录、二次验证恢复、管理员操作审计与导出。优先记录操作者、目标、动作、结果和时间，避免保存请求正文。新增术语与邮件做中文校对 |
| 数据保留与通知 | [ClickHouse 建表](../../server/src/db/clickhouse/schema/core.ts)中通用事件没有表级 TTL，回放事件及元数据设为 30 天，实际清理受后台合并影响。[周报任务](../../server/src/cluster.ts)按云端条件启动 | 逐类[事件保留](https://posthog.com/docs/data/events-retention)与[录像保留](https://posthog.com/docs/session-replay/recording-retention)、[订阅报告](https://posthog.com/docs/product-analytics/subscriptions)、[阈值告警](https://posthog.com/docs/alerts)和[出站 Webhook](https://posthog.com/docs/data-pipelines/destinations/webhook)。先在独立测试接收端核对签名、重试去重、停用和最小化载荷 |

## 社区调研记录

2026-12-27 查看上游公开列表，覆盖 [开放 PR](https://github.com/rybbit-io/rybbit/pulls?q=is%3Apr+is%3Aopen) 88 条、[已合并](https://github.com/rybbit-io/rybbit/pulls?q=is%3Apr+is%3Amerged) 601 条、[关闭未合并](https://github.com/rybbit-io/rybbit/pulls?q=is%3Apr+is%3Aclosed+is%3Aunmerged) 281 条、[开放 Issue](https://github.com/rybbit-io/rybbit/issues?q=is%3Aissue+is%3Aopen) 143 条、[Discussion](https://github.com/rybbit-io/rybbit/discussions) 94 条。按最新和星标各看 100 个 Fork，去重后 190 个。另检索到 69 个相关仓库，含主仓和官方 SDK。数量是检索快照，以下区分正式审阅与调研线索。

**首轮新增正式候选**仅有 [#1417 移动应用付费归因](https://github.com/rybbit-io/rybbit/pull/1417)、[#1420 应用标识大小写](https://github.com/rybbit-io/rybbit/pull/1420)、[#1428 日期区间边界](https://github.com/rybbit-io/rybbit/pull/1428)、[#1431 回放脚本引用](https://github.com/rybbit-io/rybbit/pull/1431)。原清单与这四项的具体决策统一见 [PR 审阅](PR-REVIEW.md)。后续线索只按元数据、相关讨论和选定文件核实方向，均不计入正式审阅、测试或集成数量。

### 复用上游与跟进需求

- **统计口径**　已合并 [#1045 会话与身份](https://github.com/rybbit-io/rybbit/pull/1045)、[#1165 保存分群](https://github.com/rybbit-io/rybbit/pull/1165)、[#1283 留存](https://github.com/rybbit-io/rybbit/pull/1283)、[#1285 漏斗对比](https://github.com/rybbit-io/rybbit/pull/1285)。跟进 [#1098 匿名身份关联](https://github.com/rybbit-io/rybbit/issues/1098)、[#1222 首访口径](https://github.com/rybbit-io/rybbit/issues/1222) 和 [#1227](https://github.com/rybbit-io/rybbit/pull/1227)，先对照当前回看窗口和真实样例再决定是否仍有差异。
- **付款路径**　[#1097](https://github.com/rybbit-io/rybbit/discussions/1097) 记录业务后端收到支付回调后另起会话的问题，[#366](https://github.com/rybbit-io/rybbit/discussions/366) 讨论每访客收入。先独立核实订单归属，再用漏斗解释行为。
- **采集稳定性**　中文内容、表情截断和自定义事件列表优先观察 [#1414](https://github.com/rybbit-io/rybbit/issues/1414)、[#1415](https://github.com/rybbit-io/rybbit/pull/1415)、[#1411](https://github.com/rybbit-io/rybbit/issues/1411)。回放上传和长时间窗成本可跟进 [#1129](https://github.com/rybbit-io/rybbit/pull/1129)、[#1213](https://github.com/rybbit-io/rybbit/pull/1213)。先量化丢弃事件、查询读行数和峰值内存，避免盲加物化视图。
- **自托管**　[#1295](https://github.com/rybbit-io/rybbit/issues/1295) 仍在讨论自托管的功能边界，不能以界面代码存在推定授权。关注 [#1194 保留期](https://github.com/rybbit-io/rybbit/issues/1194)、[#701 S3](https://github.com/rybbit-io/rybbit/discussions/701)、[#983 备份](https://github.com/rybbit-io/rybbit/discussions/983)、[#562 邮报](https://github.com/rybbit-io/rybbit/discussions/562)、[#1202 异常跟踪](https://github.com/rybbit-io/rybbit/discussions/1202)、[#1401 双因素](https://github.com/rybbit-io/rybbit/issues/1401) 和 [#1430 繁体中文](https://github.com/rybbit-io/rybbit/pull/1430)。
- **关闭未合并的经验**　[#1043](https://github.com/rybbit-io/rybbit/pull/1043/files) 有 ClickHouse 定时备份与恢复示例。优先参考基线 [ops/backups](../../ops/backups/README.md) 的 `pg_dump`、原生 `BACKUP` 和 systemd 方案，单独适配 NAS 调度、私有存储和恢复演练，避免直接照搬 B2 或 Hetzner 的部署路径。[#1051](https://github.com/rybbit-io/rybbit/pull/1051/files) 的只读 MCP 测试可补充已有 [#1050](https://github.com/rybbit-io/rybbit/pull/1050) 的权限回归。[#916](https://github.com/rybbit-io/rybbit/pull/916/files) 旧版多提供商登录涉及其他表单和旧锁文件。[#1421](https://github.com/rybbit-io/rybbit/pull/1421/files) 的数据库 TLS 选项可作远程部署参考，需同时覆盖迁移、应用和认证连接。

### 有独立提交的 Fork 和配套工具

按公开默认分支的具体提交与文件抽查。与 `upstream/master@17844aae` 比较时，领先、落后分别表示两侧独有提交数。外部代码都未运行。引入前需重新固定完整 SHA、审查代码和依赖许可、按最小权限做独立验证。

| 项目和时间 | 核实到的工作 | 适配判断 |
|---|---|---|
| [Wolframko/rybbit](https://github.com/Wolframko/rybbit/commit/d60e3d66a2c50cae7a47c765a8125873a41c9d2f) · 12 月 27 日，AGPL-3.0 | 领先 9、落后 1，差异涉及 180 个文件。12 月 9 日加入 [OTLP 与 AI 分析](https://github.com/Wolframko/rybbit/commit/724f1557d88d70bd963d106860e7ce485c266168)，12 日加入 [异常、版本和告警](https://github.com/Wolframko/rybbit/commit/6c865d7f578b4846c15a3891ff5a21653b0bae52)，27 日修订时间写入 | 优先参考字段和聚合逻辑。[解析器](https://github.com/Wolframko/rybbit/blob/d60e3d66a2c50cae7a47c765a8125873a41c9d2f/server/src/services/ai/otlpParser.ts)还可处理原始输入输出。需先剔除正文，单独限定采集权限和保留期，核验双库迁移、Source Map 读权限与外发告警 |
| [orges/rybbit](https://github.com/orges/rybbit/commit/0c688bff6b4f3dee4a99f7aafdab8a1ba2dcca80) · 12 月 22 日，AGPL-3.0 | 领先 146、落后 0，差异涉及 132 个文件。9 至 10 月连续修订[分析助手](https://github.com/orges/rybbit/blob/0c688bff6b4f3dee4a99f7aafdab8a1ba2dcca80/server/src/api/analytics/ai/agent.ts)，12 月同步 2.10.0 | 可参考工具调用次数上限与结果呈现。涉及 OpenRouter、会话上下文及工具结果回传，优先设计本地只读版本 |
| [Swalha Analytics](https://github.com/swalha-software/swalha-analytics/blob/a9220adaf1660842fa2e5982a74f995f7d75fa4a/UPSTREAM_SYNC.md) · 11 月 29 日，AGPL-3.0 | 独立衍生仓库，8 月有 [R2 回放](https://github.com/swalha-software/swalha-analytics/commit/7f979eba6eb0cab38a6f9c2d784c46d515e1409e)，11 月记录整合上游，另有组织同步 Webhook | 可借鉴同步记录。R2 使用供应商专属地址，未证实支持 MinIO。组织同步依赖其身份系统，不能替换现有组织权限 |
| [rybbit-io/rybbit-node](https://github.com/rybbit-io/rybbit-node/commit/f994daea99f069b7c5e82b1bf1a7099e64fd1437) · 11 月 18 日，AGPL-3.0 | 官方 SDK 源码已改用 Bearer 请求头，关联 [#1353](https://github.com/rybbit-io/rybbit/issues/1353) | 未核实发布包是否包含修复。支付服务独立测试事件格式及 `ingest:write`，不要从浏览器下发凭据 |
| [nks-hub/rybbit-mcp](https://github.com/nks-hub/rybbit-mcp/blob/06867ed34c04e085a146c1e289ee0d76fdf1151c/src/http.ts) · 12 月 27 日，MIT | 0.9.3 发布提交前调整 HTTP 访问要求，含事件、用户、错误、性能和旅程工具 | 优先使用内置 MCP。额外服务增加鉴权与升级面，接入时需逐工具对照角色、站点、作用域和返回字段 |
| [stijnie2210/rybbit-flutter](https://github.com/stijnie2210/rybbit-flutter/blob/f339e48d500e050174a78742106f51ac5a337d20/lib/src/feature_flags.dart) · 12 月 3 日，MIT | 0.10.0 发布提交前追加移动端 Feature Flags 和实验 | 移动应用有实际需求时核对服务端版本、访客标识生命周期、退出登录及曝光去重 |
| [FoxxMD/traefik-rybbit-feeder](https://github.com/FoxxMD/traefik-rybbit-feeder/blob/eb4d03025ca5a4d446ffa26a3312d0f7a924dcc1/umami_worker.go) · 11 月 17 日，MIT | 2 月调整请求头，11 月有后续提交。代理可上报路径、IP、User-Agent 和来源 | 仅作为代理层统计参考。与浏览器重复计数、IP 最小化、机器人识别以及公网机器负载需先验证，不更改现有反代 |
