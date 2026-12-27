# 88 个开放 PR 逐项审查

**第三轮更新**　下列旧评分按当时审查结论保留。[9 项复核后的分数和本地提交](ROUND3.md)取代这些条目的原决定。原实验 #607、#1209、#1416、#1351 和原暂缓 #819、#1021、#1104、#1105、#1176 已适配合入。88 项中合入 37、覆盖 9、实验 4、暂缓 38。其余实验为 #1408、#1314、#1213 和 #919。

2026-12-27 UTC 核验 [rybbit-io/rybbit](https://github.com/rybbit-io/rybbit/pulls) 的开放 PR，含 1 个草稿。自有仓库无待合并 PR。首次清点与交付复核的 88 个编号、Head 一致。以 `d67a7430` 为本轮集成起点，应用提交止于 `19342eec`。原作者的分支和上游 PR 状态均未修改。

| 本轮 76 项新审 | 数量 | 决定 |
|---|---:|---|
| 原补丁 | 3 | #1419、#1418、#1410 的稳定 patch-id 与来源一致 |
| 适配后合入 | 20 | 只取通过审查的部分。上游整份 PR 仍可能和当前版本冲突 |
| 已覆盖 | 9 | 现有行为已满足需求，含由同批 #270 覆盖的 #965 |
| 实验 | 6 | #1408、#1314、#1213、#1209、#919、#607 保留在独立分支 |
| 暂不采用 | 38 | 逐项说明兼容性、维护、许可、数据保护或业务价值方面的原因 |

首轮另有 12 个仍开放的 PR，5 项已合入、2 项实验、5 项暂缓。两轮合计 28 项合入、9 项已覆盖、8 项实验、43 项暂不采用。首轮[另外 12 个已在基线的历史贡献](PR-REVIEW.md)不属于开放队列。两份记录共 100 个不同 PR。

## 如何读这份记录

- 每项按安全与数据保护 30、代码质量 15、兼容性 15、完整性 15、测试与稳定性 10、长期维护 10、业务价值 5 打分。合入项评估验收的实际代码。已覆盖项只记录原案，不重复合入。身份权限、数据、商业边界及不可接受的回归可否决。90 分起优先合入，80 至 89 分经适配和验证后合入，70 至 79 分保留实验，低于 70 暂不采用。
- 日期依次为创建、最后更新，均为 UTC。文件数及增删行是 GitHub 来源差异，非本地适配规模。所有 PR 均为开放状态，#829 是草稿。合并性反映上游目标，不能用来断定是否适合 Enhanced。#1291 和 #1292 指向功能分支。其他项均指向 master。
- 仅列出该 Head 上能查到的上游 Actions，重复运行合并展示，待批准、跳过、无记录都不算通过。没有发现正式通过或要求修改的人工 Review。列出协作者的具体反馈，机器人评论和作者自评不算官方同意。GitHub 标题按原文记录。
- 除条目注明的交集，未发现本次采纳必须另行合入的开放 PR。日期导航基于首轮 #1428。#1430 先补跨会话漏斗，再合 #1261 的 11 个词条。#1415 先修采集与入库，#1129 后重建脚本，再将 #710 的连接重试接在字符修复后。#531 与 #428 只改变安装时的配置保护和文件模式。#270 保留单独的查询账号。未升级运行依赖，未引入数据库迁移。
- 代码以 `review/pr-编号` 固定，实验另存 `experiment/pr-编号`。这些引用留在工作区，源码 ZIP 和增强版增量包只包含集成成果。上游改动后需从记录的 SHA 重新比对。完整回归、部署与限制见[验收报告](TEST-REPORT.md)。

## 原补丁合入 · 3 项

### [#1419](https://github.com/rybbit-io/rybbit/pull/1419)　fix(client): stop the forward arrow at the current week, month and year

davidcelekli · 2026-12-11 → 2026-12-24 · `master` 可合并 · 2 文件 +19 / −3

- 来源 `90e16e2f27431d4fbbf737e56a3431abe05e9c11` · 本地 `b2995fa9`
- 上游 CI　Docker待批准、Tests待批准。
- **96** · 30/14/15/14/9/10/4　按站点时区与当前周、月、年比较前进按钮的目标区间，衔接已合入的 #1428。保留跨边界日期范围及自定义区间行为。
- 验证　time.test.ts 共 59 项通过，覆盖东京与 UTC 等时区边界。

### [#1418](https://github.com/rybbit-io/rybbit/pull/1418)　fix(client): round short durations before splitting into minutes

davidcelekli · 2026-12-11 → 2026-12-11 · `master` 可合并 · 2 文件 +9 / −2

- 来源 `dee956b5f2350fb98cd1f0125765351bd2e3e4e8` · 本地 `a362bfa3`
- 上游 CI　Docker待批准、Tests待批准。
- **97** · 30/15/15/15/9/10/3　先对总秒数舍入再拆为分秒，避免显示 1m 60s。仅改变界面短时长格式，不修改实际统计。
- 验证　dateTimeUtils.test.ts 30 项通过，含 59.6 秒和 119.6 秒进位。

### [#1410](https://github.com/rybbit-io/rybbit/pull/1410)　fix(server): parse a fenced SQL completion in linear time

ofri-peretz · 2026-12-06 → 2026-12-08 · `master` 可合并 · 2 文件 +81 / −3

- 来源 `eac3a7d70228710fc1bfbc1e72ea5cffa55cdaf1` · 本地 `2379292d`
- 上游 CI　Claude Code跳过。
- **94** · 29/14/15/15/9/9/3　用定界符位置提取第一段 SQL，保留原规范化和只读校验。没有新模型调用、外发或权限变化。
- 验证　customQueryExecution.test.ts 31 项通过，含 66,430 个短输入对照和长空白场景。不需要真实模型。

## 适配后合入 · 20 项

### [#1430](https://github.com/rybbit-io/rybbit/pull/1430)　feat(i18n): add Traditional Chinese (zh-TW) translation

alanchan-io · 2026-12-25 → 2026-12-25 · `master` 可合并 · 6 文件 +2829 / −8

- 来源 `1533ada218a033771a51834b5219d5b008a13ea3` · 本地 `c6fb8643`
- 上游 CI　Docker待批准、Tests待批准。
- **95** · 29/14/15/14/9/9/5　client/messages/zh-TW.json 配合 LanguageSwitcher、request.ts 及两处提取配置。原 2811 键相对 d67a7430 补 16 个跨会话漏斗词条并去掉 3 个过期键。显式 NEXT_LOCALE 优先，支持 zh-TW/HK/MO/Hant，保留简中回退并排除无效权重。CodeRabbit 指出的 CLI 漏登记已在来源 HEAD 修正。未改上游 master 翻译工作流，不增加 AI 调用、依赖或对外请求。仅仪表板，未覆盖官网，文案未做全量母语审校。独立提交 c6fb8643。
- 验证　corepack pnpm run extract、tsc --noEmit 通过。11 项 Vitest 语言协商测试通过。繁中 2824 条 ICU 语法、参数及富文本标签均与当时英文目录一致，后续 #1261 后复核 2835 条。实际浏览器验证 zh-TW 漏斗列表。上游 Tests/Docker 等待批准。

### [#1426](https://github.com/rybbit-io/rybbit/pull/1426)　fix(clickhouse): use clickhouse client for the healthcheck so it works on 26.12+ images

iamtechnyx · 2026-12-21 → 2026-12-21 · `master` 可合并 · 6 文件 +6 / −6

- 来源 `71836c69f00e40a489531f2a68dc641ad4b8b65b` · 本地 `a268182e`
- 上游 CI　Docker通过、Tests通过。
- **90** · 29/14/14/13/7/9/4　在隔离预览、独立 ClickHouse Compose 及三份部署示例中使用镜像自带客户端 SELECT 1。避免依赖 wget，保留生产与云端 Compose。
- 验证　两个 Compose 配置解析、预览 26.3.62.3 实际查询通过。未另建 26.12 实例，既有容器沿用原健康检查直至重建。

### [#1415](https://github.com/rybbit-io/rybbit/pull/1415)　fix: don't lose events that contain half an emoji

Gratenes · 2026-12-08 → 2026-12-08 · `master` 可合并 · 13 文件 +150 / −21

- 来源 `1ba2de4c37ea00acb20aae90baf1d87d269ad200` · 本地 `bee9d076`
- 上游 CI　Claude Code待批准、Docker待批准、Tests待批准。
- **93** · 29/13/14/14/9/9/5　点击、复制和错误采集复用现有截断方法。入库前对事件、机器人和批量导入的字符串值及键修复残缺代理项，保留合法键，普通事件对象无需复制。两个浏览器产物由受审源码生成。
- 验证　10 文件 163 项、键冲突和空原型对象核对通过。修复 Object.hasOwn 与当前 TS lib 不兼容后类型检查通过。与 #710 联测通过。

### [#1413](https://github.com/rybbit-io/rybbit/pull/1413)　feat(server): support a Redis ACL username and TLS

Arthurdw · 2026-12-07 → 2026-12-08 · `master` 可合并 · 3 文件 +12 / −1

- 来源 `d8653422f9a886021ed1d289daf73ae0be8b78d3` · 本地 `acf13379`
- 上游 CI　Docker待批准、Tests待批准。
- **95** · 29/14/15/15/9/9/4　6 组 ioredis 连接共用可选 ACL 账号及 TLS 配置。域名发送 SNI，数字地址不发 SNI，仍检查证书。无环境变量时保留默认行为，仅微调说明。
- 验证　Redis 用例 32 项。独立 Redis 8.6.4 禁用默认用户，6 类客户端各经 localhost 和 127.0.0.1 实测 PING、WHOAMI、证书通过。未用外部托管服务。

### [#1409](https://github.com/rybbit-io/rybbit/pull/1409)　Harden self-hosted runtime images and dependencies

SeerKan · 2026-12-06 → 2026-12-06 · `master` 可合并 · 12 文件 +89 / −43

- 来源 `c93f6586e28bc5225659c27c650e66c4c9b32657` · 本地 `8de08fb2`
- 上游 CI　Claude Code待批准、Docker待批准、Tests待批准。
- **90** · 28/13/15/13/8/9/4　仅改 client/src/app/login/page.tsx。等配置加载且 disableSignup 明确为 false 才显示注册链接，与 getConfig.ts、auth.ts 和注册页判断一致，原有登录可用。未并入基础镜像、Go 重编译、依赖覆盖及 IP 解析等无关变动。
- 验证　登录、注册页 Vitest 8/8，覆盖加载、缺失、允许和禁止注册。预览中 DISABLE_SIGNUP=true，登录页不显示注册入口。客户端 tsc 通过。

### [#1400](https://github.com/rybbit-io/rybbit/pull/1400)　fix(import): map all Umami Windows releases to Windows with their version

adityajai119 · 2026-12-01 → 2026-12-22 · `master` 可合并 · 2 文件 +21 / −4

- 来源 `c26ed58e681daa347a47bbe09921ce40da9b365f` · 本地 `235a493c`
- 上游 CI　Claude Code待批准、Docker待批准、Tests待批准。
- **94** · 30/14/15/14/9/9/3　Umami 导入保留数字版本、XP、Vista、ME 的 Windows 归类，改用明确的 switch 分支，保留 Server 2003 与其他系统的语义。只影响新导入。
- 验证　Umami 映射 25 项通过，未进行真实数据回填。

### [#1399](https://github.com/rybbit-io/rybbit/pull/1399)　fix(tracker): treat www and apex hostnames as the same site when clearing self-referrers

adityajai119 · 2026-12-01 → 2026-12-22 · `master` 可合并 · 2 文件 +7 / −1

- 来源 `e27baee59ef211f50be078baf29020cc6c2cdd32` · 本地 `3a4ea39b`
- 上游 CI　Docker待批准、Tests待批准。
- **92** · 29/14/14/14/8/9/4　清理本站来源时两侧统一小写并移除单个 www 前缀。保留其他子域与无效 URL，不改原渠道判断和历史数据。
- 验证　4 文件 81 项通过，含 Plausible 导入与既有渠道分类。

### [#1261](https://github.com/rybbit-io/rybbit/pull/1261)　feat(query): show running queries with a live timer, cancel and Cmd/Ctrl+Enter

goldflag · 2026-09-28 → 2026-09-30 · `master` 有冲突 · 19 文件 +1330 / −131

- 来源 `a300ca0894e932d81eedf2ca9b776a205dcd4c96` · 本地 `6ff93aa5`
- 上游 CI　Docker失败、Tests失败。
- **90** · 28/13/14/13/9/8/5　保留基线 QueryEditor 和 QueryTabs 样式。useRunTracker 按页签隔离，换站丢弃旧草稿、结果并中止等待。快捷键避开输入法组合和长按。只经 authedFetch 传 AbortSignal，界面明确“停止等待”，服务器仍可能执行至现有 60 秒限制。未更改 sql:read、站点授权、ClickHouse 行策略、只读限制、AI 服务配置。2.10 侧栏与 dashboards.mdx 明示自托管可用。Beautiful UI 已列入 interior/THIRD_PARTY_LICENSES.md 的 MIT 许可，未引入新依赖。按 #1430 后 13 语补 11 个键。独立提交 6ff93aa5。
- 验证　7 个测试文件 50 项 Vitest 通过，覆盖并发、取消、跨站切换、成败、快捷键、计时与标题。tsc、extract、13 语新增键 ICU 检查通过。浏览器用快捷键运行真实只读 SQL，再对延迟的模拟请求停止等待，前次数据保留。不会强制终止服务端执行。此前上游 Client 和 amd64 Client Build 失败。

### [#1227](https://github.com/rybbit-io/rybbit/pull/1227)　fix: keep first visit independent of the selected range

zawasp · 2026-09-27 → 2026-10-02 · `master` 有冲突 · 7 文件 +119 / −8

- 来源 `c93d07b257e803c1cb14671eea902c4a4192f9ba` · 本地 `a4c6d33a`
- 上游 CI　Docker失败、Tests失败。
- **89** · 27/13/13/14/9/8/5　按站点及有效身份找最早事件。先筛人，再查本页首访，按首访排序时先查全体入选身份再分页。详情沿用匿名设备保护和空结果逻辑。保留 90 天新客回看、归因与留存定义。大站全历史扫描仍需压测。
- 验证　用户查询 9 文件 110 项通过，含独立 ClickHouse 的 19 项。新用例检查跨期排序、计数和偏移，兼容两种 64 位数字输出。实测 12 月 23 日起筛选后首访仍为 12 月 2 日。

### [#1178](https://github.com/rybbit-io/rybbit/pull/1178)　feat(sidebar): pick organization from the site selector

alisaitteke · 2026-09-09 → 2026-09-12 · `master` 有冲突 · 14 文件 +266 / −7

- 来源 `b2e7e217b52448811c2d19031475c8afce33514a` · 本地 `794b3d3a`
- 上游 CI　Docker失败、Tests失败。
- **89** · 28/13/14/12/8/9/5　在 SiteSelector.tsx 复用现有 OrganizationSelector、useUserOrganizations 与 Better Auth setActive，等待成功后整页返回 /，不继承旧站 URL、筛选或内存缓存。请求被拒或断网时恢复选择并提示。仅多组织且具站点角色的登录成员显示，排除 demo、嵌入及私链。上游已修复空翻译和未等待激活的问题。本适配沿用既有 13 语标签，不复制悬停子菜单。新建组织保留在首页。无权限、服务器或数据库变更。独立提交 794b3d3a。
- 验证　真实 Radix 控件和模拟 API 的 8 项组件测试加 2 项现有组织 hook 测试通过，覆盖共享、单组织、嵌入、成功回调与失败恢复。tsc 和 extract 通过。浏览器实测两个模拟组织切换，确认会话中的 activeOrganizationId 改变，随后恢复原组并清理临时空组织。上游 Tests 和 Docker 失败。

### [#1129](https://github.com/rybbit-io/rybbit/pull/1129)　fix(replay): prevent overlapping uploads and quadratic metadata scans

ColbyAttack · 2026-08-19 → 2026-08-21 · `master` 有冲突 · 12 文件 +621 / −15

- 来源 `81b909f7617bd9ca0465affd719436bf66553d1a` · 本地 `8b98cb02` 及修复 `19342eec`
- 上游 CI　Claude Code失败、Docker失败、Tests失败。
- **90** · 28/13/14/13/8/9/5　仅采用串行发送与明确拒收停录，评分针对 8b98cb02 和 19342eec。原 Head 的 sessionReplayIngestService.ts 在旧表 FINAL 查询中残留 v2 方法签名，不能编译。现有 session_replay_metadata_v2 已按批次追加聚合，保留它和现有配额、脱敏、快照及重试策略，不引入 Redis 锁。sessionReplay.ts 在身份变更前固定批次，平时顺序发送，pagehide 仍立即提交未发批次以保留离页尾段。recordSessionReplay.ts 对禁用、超限、排除及被拦机器人返回 stopRecording，清空待发数据。站点配置临时缺失只跳过本批，恢复后可继续接收。单页应用命中排除后在当前文档内持续停录，重新加载才恢复。没有增加新重试条件。
- 验证　原 Head 的 Tests、Docker Publish 等失败。适配版 8 个文件 127 项通过，包括站点配置恢复、拒收后丢弃、切换身份、失败等待、离页和全量快照。服务端 tsc 与本地脚本构建通过，已从集成源码统一重建脚本。浏览器验证拒收后不再发包及正常时五批上传并播放。未做长会话压力测试。

### [#1113](https://github.com/rybbit-io/rybbit/pull/1113)　Fix widget API routing and hex site ID resolution

pedrocasado · 2026-08-14 → 2026-08-14 · `master` 合并性未知 · 3 文件 +14 / −12

- 来源 `7bf802581fc9b8b03018e215b6818d21e56a4485` · 本地 `22a8b2e2`
- 上游 CI　Docker通过。
- **91** · 29/14/15/13/8/9/3　22a8b2e2 仅适配嵌入统计的数字站点 ID 一致性。现行 widget/[siteId]/route.ts 已走 BACKEND_URL，api/routes.ts 已使用 resolveSiteId 解析文本跟踪 ID。getEmbedStats.ts 将规范化结果作为数字读取站点配置，让 embedEnabled 判断、缓存键、并发请求和三项参数化查询使用同一配置 ID。避免二次按数字字符串查找文本标识，不增加原补丁的全局开发代理，也不修改生产源站。
- 验证　4 文件 63 项通过，覆盖跟踪 ID、数字别名、并发读和命中缓存前禁用嵌入返回 403。服务端 tsc 通过，未实测外部嵌入页。

### [#1109](https://github.com/rybbit-io/rybbit/pull/1109)　Allow Shopify pixels to send events from sandboxed contexts

Nicell · 2026-08-11 → 2026-09-23 · `master` 有冲突 · 2 文件 +49 / −1

- 来源 `61c6b72fffecc7627b49fd93ff3ea8781c631bcc` · 本地 `ce16653b`
- 上游 CI　Docker失败。
- **88** · 28/13/14/13/8/9/3　ce16653b 将原 PR 对全部公共路径的放行缩小至服务器 src/lib/cors.ts 的精确 /api/track。仅显式设置 ALLOW_OPAQUE_TRACKING_ORIGIN=true 时允许 Origin 为字面量 null 的 POST 及其预检，仅允许 Content-Type，不启用跨域凭据。默认关闭，既有鉴权、站点、MCP、回放和读取策略不变。此类来源无法证明具体平台，只有需要沙箱像素时才宜启用。环境示例已补齐，容器部署需显式向后端注入变量。
- 验证　3 文件 61 项通过，包括默认关闭、显式开关、OPTIONS/POST、无凭据以及管理、会话、回放路径不扩大。服务端 tsc 通过。未连接真实 Shopify。

### [#1056](https://github.com/rybbit-io/rybbit/pull/1056)　test(server): cover the feature flag regex helpers

mariazuheros · 2026-07-17 → 2026-07-26 · `master` 有冲突 · 1 文件 +118 / −0

- 来源 `468d48aec23fdb1fb6c8137ecf2d695852556ee5` · 本地 `b9d79878`
- 上游 CI　无记录。
- **90** · 30/13/13/13/9/9/3　现有文件已有正则校验和长度限制。仅移植尚无直接覆盖的缓存复用、多值规则、条件组与缺失规则用例。不修改运行逻辑。
- 验证　原有和补充的 Feature Flag 正则测试 17 项通过。

### [#1002](https://github.com/rybbit-io/rybbit/pull/1002)　fix: add global setErrorHandler and harden getLiveUsercount against ClickHouse failures

calebcgates · 2026-05-20 → 2026-07-26 · `master` 合并性未知 · 2 文件 +57 / −12

- 来源 `a44b9a0c6e81a5bddd32c10c20583444f06cf7a0` · 本地 `93f9e84c`
- 上游 CI　无记录。
- **89** · 28/13/14/13/8/9/4　只取正整数验证与空结果回退。保留按有效用户计数和 analyticsRoute 错误边界，不还原旧会话计数，不增加记录整个 URL 的全局处理器。默认 5 分钟。
- 验证　路由和通用查询 17 项、独立模拟的 9 个处理器场景通过，含非法输入、空结果、默认值和数据库失败。预览实测 3 个合法参数及 5 个错误请求。

### [#743](https://github.com/rybbit-io/rybbit/pull/743)　Add goal filter button functionality

IncreaseWebDev · 2025-12-03 → 2026-07-26 · `master` 合并性未知 · 2 文件 +51 / −5

- 来源 `f32a21b7b5b405ca34f7a546f446442573ebefe6` · 本地 `326e0f2c`
- 上游 CI　无记录。
- **91** · 29/14/14/13/8/9/4　326e0f2c 将已删除的 GoalCard 入口移至 GoalExpanded.tsx 的目标展开行，复用 PivotButton、goalPivotFilters 和 pivots.ts。点击 Main 可按事件或路径筛选总览，保留站点、私有链接、比较区间和其他筛选。通配路径沿用已有正则转换，无法准确表示的属性目标、自动采集目标不显示入口。没有采用原 PR 对全局 addFilter 的无条件并集，避免改变其他仪表盘的筛选口径。无权限、数据库或依赖变化。
- 验证　客户端 pivots、PivotActions、goalLedger 与 GoalsLedger 共 85 项通过，包含私有链接与目标筛选回读。tsc --noEmit 及提取文案通过，未产生翻译变更。ESLint 返回 0 但现有配置为空，浏览器已从购买目标跳转到带 purchase 过滤的 Main。

### [#710](https://github.com/rybbit-io/rybbit/pull/710)　Re-queue failed pageview batch for retry on next interval

rockinrimmer · 2025-11-18 → 2026-07-26 · `master` 有冲突 · 2 文件 +29 / −5

- 来源 `f4efd7f4364eeef9431cf966700aed9ede53ba78` · 本地 `395e69be`
- 上游 CI　无记录。协作者 goldflag 建议考虑最多三次重试，并要求说明故障成因。
- **88** · 28/13/14/11/8/9/5　395e69be 在 server/src/services/tracker/pageviewQueue.ts 仅对 syscall=connect 且 code=ECONNREFUSED 的建连失败复用已准备好的行。PAGEVIEW_QUEUE_MAX_RETRIES 默认为 0，仅接受 1、2、3，按 1、2、4 秒等待。保留现行 JSON 写入设置及 drain。原方案默认重试所有失败，超时或已落库但应答丢失可能重复计数，已排除这些情况。仍是内存队列，等待期间可能积压，耗尽次数后按原错误路径处理。关闭配置即可恢复原行为。
- 验证　向自行创建并关闭的本地临时监听地址用现有 @clickhouse/client 验证 connect ECONNREFUSED。适配版 4 文件 45 项通过，覆盖次数、退避、恢复、关闭和不确定写入不重试。服务端 tsc 通过。没有对真实 ClickHouse 做故障注入。

### [#531](https://github.com/rybbit-io/rybbit/pull/531)　Modify setup.sh script to include--insecure and --force flags

SmartArray · 2025-08-04 → 2026-07-26 · `master` 合并性未知 · 1 文件 +52 / −10

- 来源 `565b5a3a5d16c3d31c747b1a595b58815474dc21` · 本地 `dab271d7`
- 上游 CI　无记录。
- **89** · 29/13/14/12/7/9/5　只保留 setup.sh 拒绝覆盖已有 .env 的意图，含链接与并发创建保护，新配置权限 0600，同步故障排除指南。旧卷凭据须沿用，未加入 --force、--insecure 或自动改库密码，原升级和重启脚本不变。
- 验证　bash -n 通过。临时目录内自编配置片段用合成值核验首次创建、重跑、并发、有效及悬空链接 5 项。未运行社区脚本或 Docker。

### [#428](https://github.com/rybbit-io/rybbit/pull/428)　change setup.sh permission to +x & change stop.sh shell to sh

js0205 · 2025-06-28 → 2026-07-26 · `master` 有冲突 · 2 文件 +2 / −2

- 来源 `715ad2ff93774f1581d15def3ad7e8e740eb7f68` · 本地 `7bd15c57`
- 上游 CI　无记录。
- **88** · 28/13/15/12/7/10/3　保留 setup.sh 对应文档中 ./setup.sh 的可执行位。原 PR 的 stop.sh 已移除，补丁将其解释器写成 /bin/ah，未恢复该脚本。
- 验证　bash -n 及 Git 暂存模式 100755 通过，脚本内容零行差异。

### [#270](https://github.com/rybbit-io/rybbit/pull/270)　fix(env): added missing CLICKHOUSE_USER environment variable

nktnet1 · 2025-05-16 → 2026-09-14 · `master` 合并性未知 · 8 文件 +1365 / −0

- 来源 `0ea9b6285c101bc28399342c0f82e5a2a5514c2f` · 本地 `a4353d37`
- 上游 CI　Docker通过、Tests失败。
- **89** · 27/13/14/13/8/9/5　db/clickhouse/client.ts 仅读取写入用 CLICKHOUSE_USER，空值沿用 default，保留 CLICKHOUSE_QUERY_USER。阻止账号重合及 URL 内凭据覆盖，文档提供外置 Compose override。未合并旧 mockdata/index.js 批量写入脚本或改主 Compose。
- 验证　服务端 tsc 和数据库测试 30/30。用真实客户端向本机 HTTP 替身发 6 次合成请求，核对未设、空白和自定义写账号下的读写分离。另用独立 ClickHouse 的两个命名账号写入和读取一条模拟数据，currentUser() 结果符合预期。

## 已有实现或同批覆盖 · 9 项

### [#1181](https://github.com/rybbit-io/rybbit/pull/1181)　leaner self hosting

goldflag · 2026-09-12 → 2026-09-12 · `master` 可合并 · 5 文件 +27 / −15

- 来源 `cccb0d449d63752c5353412840e4999aea72d8a4`
- 上游 CI　Claude Code跳过、Docker通过、Tests通过。
- **82** · 28/12/13/11/6/8/4　COMMUNITY.md 已提供 docker compose pull backend client 和 up -d --no-deps --no-build backend client。原案改写官方稀疏克隆指南与 setup、restart、update 三脚本，全局禁止构建会影响源码部署。保留现有按需选项。
- 验证　仅静态核对社区镜像、构建上下文及脚本参数。未拉取镜像。

### [#1126](https://github.com/rybbit-io/rybbit/pull/1126)　Modify custom Nginx config for OIDC Discovery support

Harry-Chen · 2026-08-19 → 2026-08-19 · `master` 合并性未知 · 1 文件 +2 / −1

- 来源 `b41a9c617b0a8ab07602b45f3dc4e3964fe3cf1e`
- 上游 CI　无记录。
- **86** · 28/13/13/12/7/9/4　custom-nginx.mdx 两处已按 API、OAuth 发现及 OpenID 配置路径转发到后端。原案扩大到整个 .well-known，可能干扰由入口处理的 ACME 验证。
- 验证　两处 location 正则均命中 4 类所需路径且排除 ACME。基线 wellKnown 测试 6/6，未启动 Nginx。

### [#1049](https://github.com/rybbit-io/rybbit/pull/1049)　test(server): cover ipUtils IP matching helpers

mariazuheros · 2026-07-14 → 2026-07-26 · `master` 合并性未知 · 1 文件 +96 / −0

- 来源 `e97758206b68d2afce6024b4aa715333791ad39d`
- 上游 CI　无记录。
- **87** · 30/13/11/14/9/9/1　原案新增同名 ipUtils.test.ts，当前 205 行版本已覆盖 IPv4、IPv6、网段、范围、边界与无效输入，避免重复替换。
- 验证　运行当前 ipUtils 的 29 项用例，全部通过。

### [#965](https://github.com/rybbit-io/rybbit/pull/965)　feat(clickhouse): Add ability to use custom clickhouse user

porthorian · 2026-04-06 → 2026-07-26 · `master` 有冲突 · 1 文件 +10 / −2

- 来源 `7322856ed11beddc7a9d50c160a7d0fe17ca2c63`
- 上游 CI　无记录。
- **75** · 26/12/9/10/5/8/5　原改动仍针对旧 db/clickhouse/clickhouse.ts。写账号配置由本批 #270 在当前 client.ts 统一完成，保留单独 SQL 查询账号。无需重复引入旧初始化代码。
- 验证　复用 #270 的 30 项数据库回归及本地客户端请求核验。

### [#946](https://github.com/rybbit-io/rybbit/pull/946)　Enhance Docker entrypoint and update migration process

goldflag · 2026-03-20 → 2026-07-26 · `master` 合并性未知 · 6 文件 +3192 / −9

- 来源 `c9592787eb0f4ce75c4fcfefd38c33eaaa179793`
- 上游 CI　无记录。
- **59** · 21/10/5/10/4/6/3　当前 server/docker-entrypoint.sh 已用 pg_isready 和 drizzle-kit migrate，打包清单包含 drizzle。原案 0000_magenta_firebird 含 26 表，和当前 0000_premium_jubilee 至 0024 的迁移链不一致，还改变旧用户字段和外键级联。保留现有链。
- 验证　静态核对快照、SQL、容器入口与打包清单，未执行旧迁移。

### [#846](https://github.com/rybbit-io/rybbit/pull/846)　Bump rrweb from 2.0.0-alpha.18 to 2.0.0-alpha.20 in /server

app/dependabot · 2026-02-06 → 2026-07-26 · `master` 合并性未知 · 2 文件 +22 / −22

- 来源 `08f040a61182717f614cc4874d3c38af973c65b3`
- 上游 CI　无记录。
- **81** · 28/12/10/13/8/9/1　server/package.json 与工作区锁文件已经使用 rrweb 2.0.0-alpha.20。重复引入旧 npm 锁没有收益。
- 验证　核对锁定版本，在现版本执行回放回归。

### [#584](https://github.com/rybbit-io/rybbit/pull/584)　optimize session replay

goldflag · 2025-09-14 → 2026-07-26 · `master` 有冲突 · 3 文件 +81 / −32

- 来源 `eb8ec787181fd3d883df2bb968ba812b44c96008`
- 上游 CI　无记录。
- **86** · 28/12/14/13/7/8/4　基线 server/src/analytics-script/sessionReplay.ts 已关闭 Canvas 和鼠标移动，按 60 秒或 500 事件快照，滚动间隔 500 ms，保留输入脱敏与媒体采样。config.ts 支持 data-replay-block-selector、data-replay-ignore-selector、data-replay-sampling 及 data-replay-slim-dom-options。旧补丁的 300 事件和滚动 200 ms 会增加频次，固定排除轮播和加载组件还可能漏录真实交互，不替换现有脚本。
- 验证　核对源代码及两份浏览器产物差异，现行配置 32 项和适配后录制器 13 项通过。未运行原补丁或做存储节省测量。

### [#568](https://github.com/rybbit-io/rybbit/pull/568)　fix props

goldflag · 2025-08-31 → 2026-07-26 · `master` 合并性未知 · 2 文件 +3 / −10

- 来源 `706f6375e092935e1347861e795e0570145494b3`
- 上游 CI　无记录。
- **93** · 29/14/15/14/8/9/4　评分针对当前实现。server/src/services/tracker/utils.ts 的 parseEventProperties 已将属性字符串解析为对象，并过滤无效 JSON、数组和标量。pageviewQueue.ts 保留事件且使用批量写入保护。原补丁把未经解析的字符串或 null 放入 ClickHouse 的 JSON 物件列，另改 .claude/settings.local.json 的工具权限，均不接收。
- 验证　复核原始两文件，当前 pageviewQueue.test.ts 28 项通过，包含混合有效属性和无效属性的批次。未运行旧补丁。

### [#105](https://github.com/rybbit-io/rybbit/pull/105)　remove cloud

goldflag · 2025-05-03 → 2026-07-26 · `master` 合并性未知 · 3 文件 +0 / −3

- 来源 `2e8c41bd8aee4aa2a7f879dce97bbdc96012e93f`
- 上游 CI　无记录。
- **74** · 25/12/12/11/3/9/2　client/Dockerfile 和自托管 Compose 已无原案移除的裸 CLOUD 环境项。现存 NEXT_PUBLIC_CLOUD 是独立构建配置，服务端授权判断保持原样。
- 验证　仅静态核对 Dockerfile 与自托管 Compose。

## 保留独立实验 · 6 项

### [#1408](https://github.com/rybbit-io/rybbit/pull/1408)　feat(i18n): add Arabic (ar) locale

moamen-ui · 2026-12-05 → 2026-12-24 · `master` 可合并 · 6 文件 +2820 / −5

- 来源 `0bb35c44b108a94cc2eee7f0fcffe6e6c0b5d3bf`
- 上游 CI　Docker待批准、Tests待批准。
- **73** · 28/13/12/8/5/6/1　client/messages/ar.json、LanguageSwitcher 与提取配置齐备，更新了机器人指出的翻译问题。作者在讨论中明确把 RTL 留到后续。未提供页面 dir、图表、日期控件或侧栏的双向排版验证。自动按浏览器语言启用将使部分访客进入未经验证的混合方向界面，与 #1430 也会改动同一组语言列表。没有新增运行时服务。
- 验证　仅静态。原 2811 条 ICU 可解析，共有键的参数和标签一致。相对 d67a7430 缺 16、多 3。相对新增查询文案还需补 11 条。上游 Tests/Docker 等待批准。

### [#1314](https://github.com/rybbit-io/rybbit/pull/1314)　perf(db): index the Postgres columns hit on every access-cache miss

goldflag · 2026-10-19 → 2026-10-19 · `master` 有冲突 · 10 文件 +5111 / −62

- 来源 `a289b6abb07b03955e06bfe28b16a6eb59c0819a`
- 上游 CI　Claude Code跳过、Docker通过、Tests失败。
- **75** · 22/12/11/12/7/7/4　0025_hot_path_indexes.sql 和快照增加 7 个索引，含组织、成员与 API Key。首次构建会持有 ShareLock，且与 #1351 同用 0025。access.ts、auth.ts 及 activate.ts 以最早成员记录决定重复角色，属权限语义变更，需确认旧数据与全部授权路径。
- 验证　静态核对 0024→0025 快照仅有 7 个索引及版本标识变化，审阅 PGlite 锁与角色用例。上游测试失败，未执行迁移。

### [#1213](https://github.com/rybbit-io/rybbit/pull/1213)　perf(dashboard): add long-range rollups and route groups

goldflag · 2026-09-21 → 2026-09-21 · `master` 有冲突 · 44 文件 +1476 / −13

- 来源 `5a51fd0c75115d26175d3356084c95556ed0a6ac`
- 上游 CI　Claude Code跳过、Docker通过、Tests通过。
- **77** · 24/12/9/13/8/6/5　dashboardRollups 增加长周期快照、模板分组及投影，默认关闭，依赖现有 Lite 回填。每小时又全量读取 sessions_mv_target FINAL，用户估算从 uniq 改为 uniqCombined64，关开关后刷新和存储仍存在。现有路由移至 api/routes.ts，需重接 analytics:read 和缓存并验证删除一致性。
- 验证　静态核对 DDL、回填、分组规则、时区与组件用例。真实 ClickHouse 用例依赖专用测试地址，未运行或压测。

### [#1209](https://github.com/rybbit-io/rybbit/pull/1209)　feat(geo): support trusted Cloudflare visitor location headers

bm1016bm-svg · 2026-09-18 → 2026-10-15 · `master` 可合并 · 13 文件 +328 / −3

- 来源 `b28bf6ac51bf682f762105376824afc05785e0d2`
- 上游 CI　Claude Code跳过、Docker通过、Tests通过。
- **77** · 22/13/12/12/7/7/4　db/geolocation/cloudflare.ts 默认关闭，按 socket 地址白名单、CF-Connecting-IP 与解析结果决定是否采用地理头。基线 Fastify trustProxy 为 true，缺少可复用的直连代理白名单，入口清洗要求未验证，站点排除与事件、机器人日志还会使用不同定位来源。
- 验证　隔离工作树移植服务端，保留现有队列时间断言后 tsc 通过。未连接 Cloudflare、未验证真实代理链。

### [#919](https://github.com/rybbit-io/rybbit/pull/919)　Add Czech locale to the docs site

lukyrys · 2026-02-26 → 2026-12-25 · `master` 可合并 · 9 文件 +436 / −7

- 来源 `d2428f389484f7cbe090c5c9533876b5f976b85d`
- 上游 CI　Docker通过、Tests通过。
- **79** · 28/13/14/10/7/6/1　本次 HEAD 只向 docs 注册捷克语、路由与 Markdown 代理语言列表并扩展上游翻译工作流，客户端捷克语已存在。docs/messages/cs.json 是首页和站点界面词典，未新增捷克语正文。官网独立于自托管镜像，扩大翻译维护面却不改善当前中文仪表板。保留独立来源分支。
- 验证　仅本地静态。现有英文和来源捷克语均为 424 条，ICU 参数和富文本标签一致。来源 GitHub Tests、Docker 成功，Vercel 状态失败。未安装或运行独立官网。

### [#607](https://github.com/rybbit-io/rybbit/pull/607)　feat: allow for postgres ssl connections

JGaudette · 2025-09-29 → 2026-11-21 · `master` 可合并 · 7 文件 +52 / −1

- 来源 `b6fb37a659b4bc0bfd36383518758dd40565483b`
- 上游 CI　Claude Code失败、Docker失败、Tests失败。
- **72** · 22/10/13/11/4/7/5　postgres.ts、lib/auth.ts 的 pg.Pool 及 drizzle.config.ts 各写一份 TLS/CA 解析，禁用时传值不同，可配置跳过证书校验。托管 PostgreSQL 有价值，需统一强制校验和可选私有 CA 并核对三条连接路径。
- 验证　仅静态核对 postgres.js、pg 及 Drizzle 配置。上游测试与 Docker 不通过，未完成隔离 PostgreSQL TLS 联调。

## 暂不采用 · 38 项

### [#1407](https://github.com/rybbit-io/rybbit/pull/1407)　docs: add Appdonia self-hosting guide

dimovdaniel · 2026-12-05 → 2026-12-05 · `master` 可合并 · 2 文件 +67 / −1

- 来源 `7c6ecf90bfe89e33ce7f96c5ea883242d690b0aa`
- 上游 CI　Claude Code待批准、Tests待批准。
- **65** · 23/12/12/8/3/6/1　docs/content/docs/(docs)/self-hosting-guides/appdonia.mdx 与目录索引介绍第三方部署。依赖站点账号、所连服务器、外部域名与由平台生成的凭据，默认指向官方镜像。审查评论提示同域 /api 和双地址模板描述有出入，未独立核实。与现有本机隔离 Compose、增强镜像和私网入口不匹配。
- 验证　仅静态。两份文档补丁可应用。未连接第三方服务器或验证模板，来源 Tests 等待批准。

### [#1406](https://github.com/rybbit-io/rybbit/pull/1406)　build(deps): bump @nivo/line from 0.96.0 to 0.99.0

app/dependabot · 2026-12-04 → 2026-12-04 · `master` 可合并 · 2 文件 +331 / −29

- 来源 `ca39957acd4f1bd5f7fc6a0c9e43a561ddb57940`
- 上游 CI　Docker通过、Tests通过。
- **67** · 25/12/9/8/6/6/1　折线图库单独升级到 0.99，其他 Nivo 组件仍为 0.96。新增另一套核心和动画组件，缺少统一图表升级需求与对照。
- 验证　核对依赖清单、锁文件变更、包来源及完整性字段，未安装候选版本。

### [#1405](https://github.com/rybbit-io/rybbit/pull/1405)　build(deps): bump @fastify/rate-limit from 10.3.0 to 11.3.0

app/dependabot · 2026-12-04 → 2026-12-04 · `master` 可合并 · 2 文件 +15 / −8

- 来源 `eb0191fc87616b6df934db8e907c298b6dac2852`
- 上游 CI　Docker通过、Tests通过。
- **69** · 25/12/9/9/6/6/2　限流中间件跨主版本。现有 Redis 共享配额、代理标识及 MCP 速率限制需要专门回归，当前合入内容未依赖新版。
- 验证　核对依赖清单、锁文件变更、包来源及完整性字段，未安装候选版本。

### [#1404](https://github.com/rybbit-io/rybbit/pull/1404)　build(deps): bump postgres from 3.4.5 to 4.2.0

app/dependabot · 2026-12-04 → 2026-12-04 · `master` 可合并 · 2 文件 +38 / −38

- 来源 `4b52ad61fa4dc1412d37a3231982320f8119aa3f`
- 上游 CI　Docker通过、Tests通过。
- **68** · 25/12/8/9/6/6/2　postgres.js 3 升 4，涉及 Drizzle、连接池与启动迁移。CI 成功，缺少升级及回退数据库验证，非本批功能依赖。
- 验证　核对依赖清单、锁文件变更、包来源及完整性字段，未安装候选版本。

### [#1345](https://github.com/rybbit-io/rybbit/pull/1345)　build(deps): bump @radix-ui/react-label from 2.1.6 to 2.1.17

app/dependabot · 2026-11-02 → 2026-11-02 · `master` 可合并 · 2 文件 +7 / −7

- 来源 `83cbbdc89eea69527d92432ba8f50bdf855cf4b7`
- 上游 CI　Docker通过、Tests通过。
- **68** · 28/12/11/6/4/6/1　Radix Label 的独立补丁升级，无上游问题复现或本批功能依赖，保留为独立依赖更新。未提供任何特定界面场景的验证。
- 验证　核对依赖清单、锁文件变更、包来源及完整性字段，未安装候选版本。

### [#1344](https://github.com/rybbit-io/rybbit/pull/1344)　build(deps): bump node from 24.22.1-alpine to 25.9.0-alpine in /server

app/dependabot · 2026-11-02 → 2026-11-02 · `master` 可合并 · 1 文件 +2 / −2

- 来源 `f5f19586a5742f98b3f4c47d16253513b31e3d3e`
- 上游 CI　Docker失败、Tests通过。
- **55** · 22/11/6/7/3/5/1　后端将 Node 24 LTS 换为非 LTS 的 25，Docker 工作流失败。运行版本和跨平台构建应成套验证。
- 验证　核对两个构建阶段及上游运行状态，未采用新镜像。

### [#1343](https://github.com/rybbit-io/rybbit/pull/1343)　build(deps): bump node from 24.22.1-alpine to 25.9.0-alpine in /client

app/dependabot · 2026-11-02 → 2026-11-02 · `master` 可合并 · 1 文件 +2 / −2

- 来源 `aeb50aa863019418d68dc34fe8c9334919bf8365`
- 上游 CI　Docker失败、Tests失败。
- **52** · 22/11/5/7/1/5/1　客户端单独更换基础镜像至非 LTS 的 Node 25，测试及 Docker 均失败。保留 24 系列。
- 验证　核对两个构建阶段及上游运行状态，未采用新镜像。

### [#1293](https://github.com/rybbit-io/rybbit/pull/1293)　feat(i18n): add Turkish language support

codedByCan · 2026-10-02 → 2026-10-02 · `master` 可合并 · 13 文件 +2541 / −9

- 来源 `a82eedb1644706cfa3dfffe2ba154e23005bb5bb`
- 上游 CI　Claude Code失败、Docker失败、Tests失败。
- **59** · 28/9/7/6/3/5/1　client/messages/tr.json、docs/messages/tr.json 及语言列表可定位，但客户端词典已明显落后。docs/src/app/[locale]/layout.tsx、api/agent/markdown/route.ts 与翻译工作流也未配套，CLAUDE.md 标注的语言数量不一致。填补数百条译文并验证双端不属于小规模适配。
- 验证　仅静态。客户端 2098 键对 d67a7430 缺 877、多 151，官网 428 键缺 9、多 13。共有键 ICU 检查通过。来源 Tests 和 Docker 均失败。

### [#1292](https://github.com/rybbit-io/rybbit/pull/1292)　Globe: one toolbar, a ranked list beside the map, and replay in every breakdown

goldflag · 2026-10-01 → 2026-10-01 · `claude/site-pages-foundation` 有冲突 · 60 文件 +4843 / −2458

- 来源 `8a76d54977885285a1d61062487a9f7d1868a0ec`
- 上游 CI　无记录。
- **65** · 22/12/6/11/6/4/4　基于 #1280 的 Globe 全页重做。基线已含 7c749336 和后续修正，剔除共用提交 5eb05369 后仍有 60 个文件。getGeoBreakdown.ts 经 cachedAnalyticsRead，按站点限制、校验维度和上限 5000，并行两次会话聚合。useReplaySessions.ts 按需分 10 页最多读 10 万条会话，属于地图时间线，不是 rrweb 录像。useOnlineLocations.ts 每 30 秒另查位置，仍依赖 OpenFreeMap 或 Mapbox 底图。新增聚合坐标在公开分享下的展示、内存和查询成本尚未验证，不能用旧图层覆盖基线后续调整。
- 验证　仅静态。相对真实 PR 基点的补丁在当前代码有 12 个上下文失败，涉及双地图图层、时间线、路由和快照。作者注明未验证 3D，未见该 HEAD 的 Tests/Docker 运行，未执行 PR。

### [#1291](https://github.com/rybbit-io/rybbit/pull/1291)　Bots: one stat band, purpose chart with comparison, and an operator table that opens to its bots

goldflag · 2026-10-01 → 2026-10-01 · `claude/site-pages-foundation` 可合并 · 46 文件 +4073 / −899

- 来源 `f6b8aff80df054ef8ba92d0870fe138044cdc5b2`
- 上游 CI　无记录。
- **62** · 22/12/6/9/6/4/3　Bots 仍在自托管商业边界外。#1280 已以 7c749336 合入，扣除通用底座后仍有 46 文件。新增 bots/ai-pages 走 publicAnalyticsRead 并按站点限制，分页最多 100。botSource.ts 只按当前拦截开关选 bot_events 或 bot_observations，跨配置切换的历史不完整。AI 来源、按会话归因和趋势增加聚合成本，botsData.ts 仅按英语 signup 规则猜测注册目标，中文站点有漏计风险。未调整 IS_CLOUD。
- 验证　仅静态。剔除 5eb05369 后仍有 8 处上下文失败，含 BotChart、AI 汇总和服务端路由。来源分支可合并指其非 master 的目标分支，不能代表兼容当前基线。未见该 HEAD 的 Tests/Docker 运行。

### [#1250](https://github.com/rybbit-io/rybbit/pull/1250)　docs(seo): approve voice kit opinions and stories

goldflag · 2026-09-28 → 2026-09-28 · `master` 可合并 · 2 文件 +16 / −16

- 来源 `85926c0ef1636d21eba6c31a4b22e10bd7664edd`
- 上游 CI　无记录。
- **67** · 21/12/15/9/3/7/0　ops/seo/voice/opinions.md 和 stories.md 仅标记上游品牌观点、工程案例的编辑批准及披露条件。没有产品功能、运行时代码、依赖或接口变更，不应把上游作者的发布批准当作本仓库授权。保留现有材料及披露限制。
- 验证　仅静态。复核两份 Markdown 的 16 行替换，可应用。该 HEAD 未见 Tests/Docker 运行。

### [#1184](https://github.com/rybbit-io/rybbit/pull/1184)　feat(geoip): auto-update GeoLite2 databases from a keyless public mirror

goldflag · 2026-09-12 → 2026-09-12 · `master` 合并性未知 · 18 文件 +773 / −33

- 来源 `f5fd14694e8060a383ddf7c19c646a315e5ca481`
- 上游 CI　Claude Code跳过、Docker通过、Tests失败。
- **59** · 15/11/9/10/6/5/3　geolite-mirror.yml 仅在上游仓库运行，要求 MaxMind 密钥和发布写权限。updater.ts 默认每日外连 GitHub，校验值与文件同源，落盘失败仍可通知集群重载。公开再分发授权、国内可达性和多进程版本一致性未确认。附带的 MCP 字段裁剪与时区校验基线已有。
- 验证　静态核对工作流、下载与热重载路径、模拟镜像测试及现有 MCP。未联网下载或发布数据库。

### [#1092](https://github.com/rybbit-io/rybbit/pull/1092)　Bump @radix-ui/react-dialog from 1.1.13 to 1.1.21 in /client

app/dependabot · 2026-07-24 → 2026-08-28 · `master` 合并性未知 · 2 文件 +340 / −24

- 来源 `4d36e12f5ae0d61de1ac33cb5ce8ad3974c7ad6d`
- 上游 CI　Docker通过。
- **59** · 25/11/5/8/4/5/1　Dialog 1.1.21 会带入多组嵌套的 Radix 包。本项目已迁移至 pnpm，旧 npm 锁不能用于冻结安装，没必要只改一处弹窗依赖。
- 验证　核对依赖清单、锁文件变更、包来源及完整性字段，未安装候选版本。

### [#1030](https://github.com/rybbit-io/rybbit/pull/1030)　Implement managed proxy support for Cloudflare custom hostnames

goldflag · 2026-06-25 → 2026-07-26 · `master` 合并性未知 · 32 文件 +19646 / −18005

- 来源 `65d3cc685e0c0566e36f823bed7a13db9d1c1ebe`
- 上游 CI　Docker通过。
- **42** · 12/9/5/8/2/4/2　api/sites/proxy 使用管理员路由，却同时改写 Host 路由、引入 Cloudflare for SaaS 写权限和 Stripe 退订清理。schema.ts 增 4 列及唯一约束但无配套迁移。定时任务按整个区域清理未匹配域名，缺少本实例所有权保证，误删及回滚风险不可接受。
- 验证　静态核对 API、定时任务、删除流程和 12 种语言差异，每种新增 30 键。未调用 Cloudflare、Stripe 或数据库。

### [#921](https://github.com/rybbit-io/rybbit/pull/921)　Native SDK metadata, app icons, and per-platform filters for mobile sites

lukyrys · 2026-02-26 → 2026-12-25 · `master` 可合并 · 99 文件 +6967 / −246

- 来源 `aebf31705b9df142cf0206ffca05a4d3950766b3`
- 上游 CI　Docker通过、Tests通过。
- **69** · 18/12/14/11/8/4/2　99 文件联动 Flutter 说明、原生设备信息、移动界面与图标。trackingRequest.ts 仅在移动站接受符合格式的客户端 UA，不信任其 IP，但新增设备型号、应用版本会扩展采集范围。siteIcon.ts 的写删使用 sites:configure，50 KB 限制和响应保护头存在，读取却为公开路由，未核实私有站点图标的公开授权，写入也未在服务端限制为移动站点。新增 PG 0025 sites.icon bytea 和 ClickHouse 两列，回滚涉及已上传文件及历史元数据。当前需求以网站与 SaaS 为主，先拆分图标授权与原生数据范围再评估。
- 验证　上游 Tests 和 Docker Publish 成功，Vercel 状态失败。本地仅静态审查，核对迁移快照、新旧字段和 12 份语言文件的 34 个新增键。未执行迁移、Flutter SDK 或设备联调。

### [#887](https://github.com/rybbit-io/rybbit/pull/887)　Bump @nivo/calendar from 0.96.0 to 0.99.0 in /client

app/dependabot · 2026-02-17 → 2026-07-26 · `master` 有冲突 · 2 文件 +261 / −22

- 来源 `8d4e95e3d57fa173b685664c63f86ace56b0d78e`
- 上游 CI　无记录。
- **56** · 25/11/5/7/2/5/1　日历图单独切换 Nivo 0.99，与折线图 #1406 交叠，未对齐现有图表生态。依赖变更基于旧 npm 锁。
- 验证　核对依赖清单、锁文件变更、包来源及完整性字段，未安装候选版本。

### [#886](https://github.com/rybbit-io/rybbit/pull/886)　Bump @types/papaparse from 5.5.1 to 5.5.2 in /client

app/dependabot · 2026-02-17 → 2026-07-26 · `master` 合并性未知 · 2 文件 +5 / −5

- 来源 `0534515873b78345b2a6b2641cdd19ed9efaf104`
- 上游 CI　无记录。
- **63** · 28/12/6/8/2/6/1　仅升级 CSV 类型声明至 5.5.2，旧 npm 锁不适用，当前导入修复无需对应类型变化。
- 验证　核对依赖清单、锁文件变更、包来源及完整性字段，未安装候选版本。

### [#884](https://github.com/rybbit-io/rybbit/pull/884)　Bump react-dom from 19.2.1 to 19.2.4 in /server

app/dependabot · 2026-02-17 → 2026-07-26 · `master` 合并性未知 · 2 文件 +46 / −117

- 来源 `700ca15ea2782951c97525eae2818f12e7e204cc`
- 上游 CI　无记录。
- **53** · 24/10/5/6/2/5/1　只升后端 react-dom 会让其和 React 版本错开。旧 npm 锁中大量其他条目随之变化，与 #853 需要配套评估。
- 验证　核对依赖清单、锁文件变更、包来源及完整性字段，未安装候选版本。

### [#883](https://github.com/rybbit-io/rybbit/pull/883)　Bump ldrs from 1.1.7 to 1.1.9 in /client

app/dependabot · 2026-02-17 → 2026-07-26 · `master` 合并性未知 · 2 文件 +5 / −5

- 来源 `91b5f9179ece481291b4c1179fc2c2e0ec681a88`
- 上游 CI　无记录。
- **60** · 26/12/6/7/2/6/1　旧 npm 锁中单独升级 ldrs。查询加载动画复用项目内部组件，不依赖此次升级。
- 验证　核对依赖清单、锁文件变更、包来源及完整性字段，未安装候选版本。

### [#882](https://github.com/rybbit-io/rybbit/pull/882)　Bump pg from 8.16.0 to 8.18.0 in /server

app/dependabot · 2026-02-17 → 2026-07-26 · `master` 合并性未知 · 2 文件 +22 / −22

- 来源 `ff897e6d56a89661a86fd9d3d660df17c2063e5c`
- 上游 CI　无记录。
- **58** · 25/11/5/8/2/5/2　仅调整 pg 和连接协议相关的旧 npm 锁，缺少当前工作区中的连接池、迁移及 SSL 一致性验证。
- 验证　核对依赖清单、锁文件变更、包来源及完整性字段，未安装候选版本。

### [#853](https://github.com/rybbit-io/rybbit/pull/853)　Bump react and @types/react in /server

app/dependabot · 2026-02-06 → 2026-07-26 · `master` 合并性未知 · 2 文件 +10 / −10

- 来源 `2492b9a427a84c1ab9942f733e7a0018bc0fdde6`
- 上游 CI　无记录。
- **56** · 25/11/5/7/2/5/1　后端 React 和类型声明更新，未一起对齐 react-dom。使用过期 npm 锁，与 #884 应在单独的依赖更新中联测。
- 验证　核对依赖清单、锁文件变更、包来源及完整性字段，未安装候选版本。

### [#851](https://github.com/rybbit-io/rybbit/pull/851)　Bump postgres from 3.4.5 to 3.4.8 in /server

app/dependabot · 2026-02-06 → 2026-07-26 · `master` 合并性未知 · 2 文件 +45 / −116

- 来源 `08e8ab47b417738723d9daddbb022e62642f592f`
- 上游 CI　无记录。
- **54** · 24/10/5/7/2/5/1　postgres.js 3.4.8 的旧 npm 锁重写大量其他条目，与 #1404 版本目标不一致，当前改动无需升级。
- 验证　核对依赖清单、锁文件变更、包来源及完整性字段，未安装候选版本。

### [#829](https://github.com/rybbit-io/rybbit/pull/829)　Matomo import

ECuiDev · 2026-01-26 → 2026-10-03 · `master` 有冲突 · 16 文件 +5805 / −21

- 来源 `751c733cc73ac87d44b3eb3b7c99f7f1745dc5a0`
- 上游 CI　无记录。
- **61** · 23/11/5/11/5/4/2　草稿。csvParser.ts 支持 UTF-16 与逐访问展开，matomo.ts 映射事件和 UTM，batchImportEvents.ts 保留站点归属校验。旧分支使用 Papa worker 异步上传，当前基线已改为 pause/resume 串行并在最后完成导入，配额也已改成异步 reserveBatch。原始 idVisit 直接作为会话键，未验证多文件重叠或重复导入，引入的 0021 枚举迁移还与现行站点授权迁移同号。需要重排迁移、核对身份去重、导入进度与撤销后再评估。
- 验证　核对 CSV 与映射测试源码、PostgreSQL 快照及现行导入协议。无当前 Head 的可复核构建测试。本地未导入、未运行迁移，未使用 Matomo 凭据。

### [#719](https://github.com/rybbit-io/rybbit/pull/719)　Add support for OpenID Connect authentication

acvigue · 2025-11-22 → 2026-10-03 · `master` 有冲突 · 12 文件 +332 / −143

- 来源 `e11ed14d32ea112f581294026d2dc6e29e5e88c1`
- 上游 CI　无记录。
- **52** · 16/9/6/9/2/5/5　lib/const.ts 从环境变量推导多 OIDC 提供商，auth.ts 同时允许关闭邮箱登录和 OTP。邀请页固定选第一家且无可用提供商时缺少恢复保证。与 #1416 范围重叠，未建立禁注册、账号关联、邀请和 #1351 二次验证的统一测试。
- 验证　仅静态核对登录、注册、邀请、回调及提供商配置。未连接身份服务。

### [#705](https://github.com/rybbit-io/rybbit/pull/705)　Adding Updates Section, fixing documentation error.

JMeng1 · 2025-11-16 → 2026-07-26 · `master` 合并性未知 · 28 文件 +1222 / −54

- 来源 `8fd7ffbdef08abae635faf7c8f783705c4c8126b`
- 上游 CI　无记录。
- **38** · 13/8/4/7/2/3/1　docs 更新页同时引入 NewsletterPopup、/api/subscribe 和 resend 依赖，提交邮箱至外部联系人及分组服务，写一年订阅 Cookie、记录部分邮箱信息，使用单进程内存计数。无独立默认关闭开关，联系人和分组写入可能部分成功。旧文档目录和锁文件均已变化。不能把营销订阅当成自托管邮件报告。
- 验证　仅静态。检查旧 MDX、路由、依赖与锁文件。路径和包文件上下文冲突，评论还指出 409 处理与服务端返回不符。未运行订阅服务或外发数据。

### [#590](https://github.com/rybbit-io/rybbit/pull/590)　Implement site limit checks in tracking and API routes

goldflag · 2025-09-15 → 2026-07-26 · `master` 合并性未知 · 5 文件 +109 / −1

- 来源 `cd1f18227800ae26be095d903591c5d48fedb4c5`
- 上游 CI　无记录。
- **52** · 19/9/7/8/2/5/2　tracking.ts 与两个产物在初始化时额外请求公开站点额度接口，结果返回前仍可能发送事件和回放。当前 ingestEvent.ts 已在服务端执行用量检查，客户端增加网络往返与额度信息披露，无法替代强制控制。
- 验证　仅静态核对源文件、两份构建产物及当前 ingestEvent 分支。

### [#549](https://github.com/rybbit-io/rybbit/pull/549)　Corrected World map with official Indian boundary.

gh05t-4 · 2025-08-13 → 2026-07-26 · `master` 有冲突 · 2 文件 +358 / −26254

- 来源 `dfe03cc09e63459527515e8d8f89c6fc5f6eaeef`
- 上游 CI　无记录。协作者 goldflag 留有简短评论，未给出技术结论。
- **38** · 18/6/3/5/2/3/1　client/public/countries.json 是 geoStore.ts 实际加载的底图数据。PR 同时替换两份地理资源，超出单一边界调整。覆盖当前版本会把 235 个要素减至 177 个，所有新要素缺少当前类型中的 ADMIN 与 BORDER，且有两个 ISO_A2 为 -99。数据来源、再分发许可和适用地区要求未充分确认，不替换现有底图。
- 验证　仅静态。两份 GeoJSON 均已解析并逐要素比对字段、数量与代码唯一性。当前 countries.json 上下文冲突。未验证地图渲染。

### [#419](https://github.com/rybbit-io/rybbit/pull/419)　sc

goldflag · 2025-06-22 → 2026-07-26 · `master` 合并性未知 · 1 文件 +90 / −0

- 来源 `dc3be437a00f3ef3771612b266458108baff11ec`
- 上游 CI　无记录。
- **38** · 17/6/7/4/1/3/0　docs/src/app/sc/page.jsx 是独立展示页面，用 next/font/google 的 Tilt Warp 和外部 demo.rybbit.io iframe。留有注释掉的按钮、图片和旧版固定布局。访问者会连接外部演示站，国内可用性和隐私不符合当前本机预览要求，无统计或业务增强。
- 验证　仅静态。90 行页面补丁可应用。未请求演示站或 Google 字体，未见该 HEAD 的 Actions 记录。

### [#405](https://github.com/rybbit-io/rybbit/pull/405)　Implement devcontainer and development docs

FoxxMD · 2025-06-12 → 2026-07-26 · `master` 有冲突 · 11 文件 +569 / −4

- 来源 `e1223a4a25efdb39877d1e38b504d07512ecfafb`
- 上游 CI　无记录。协作者 goldflag 表示稍后复核，未给出合入结论。
- **37** · 12/8/4/6/1/4/2　.devcontainer/compose.dev.yaml 与 VS Code 任务依赖旧版 Node 20、npm、ClickHouse 25.4 和已移除的配置目录，未配 Redis。转发端口到所有接口，默认初始化包含强制 db:push，.gitignore 还拟忽略 drizzle 迁移。与 pnpm 和文件迁移流程不符。
- 验证　仅静态检查容器、编辑器任务与开发文档，未运行初始化或数据库命令。

### [#384](https://github.com/rybbit-io/rybbit/pull/384)　feat(server): allow dynamic origins using regexp

Timeraa · 2025-06-08 → 2026-07-26 · `master` 合并性未知 · 7 文件 +48 / −3

- 来源 `af9626b3a92c431f8fdd55c51dfb57b0b3141a67`
- 上游 CI　无记录。
- **43** · 15/8/4/7/2/5/2　allowedDomains.ts 和旧 tracker/trackEvent.ts 将全局正则同时用于浏览器 CORS 与站点事件来源放行。当前 lib/cors.ts 使用分路由控制，缺少按站点授权扩展来源与回归保障，保留现有边界。
- 验证　审阅差异，当前 CORS 测试 12/12。未执行旧补丁。

### [#349](https://github.com/rybbit-io/rybbit/pull/349)　refactor(tracking): enhance tracking data sending mechanism

goldflag · 2025-05-31 → 2026-07-26 · `master` 合并性未知 · 2 文件 +16 / −3

- 来源 `267d984ffc7bbb9e710a67dc48b18b5bd3ba5070`
- 上游 CI　无记录。
- **40** · 14/8/3/8/1/4/2　只改 server/public/script-full.js 和 script.js，现有 TypeScript 构建会覆盖。sendBeacon 优先分支没有处理同步异常，回退 fetch 强制 credentials: include，改变跨域凭据策略，与公共统计默认无跨域凭据的设计不一致。现有 tracking.ts 已用 keepalive 发送，未发现值得更换发送方式的实测依据。
- 验证　静态核对两个产物。现有 tracking.test.ts 44 项通过，原 Beacon 方案未执行。

### [#312](https://github.com/rybbit-io/rybbit/pull/312)　feat(tracking): implement global properties management for tracking e…

goldflag · 2025-05-24 → 2026-07-26 · `master` 合并性未知 · 3 文件 +234 / −6

- 来源 `082acf9f413003b024c95c320f3953faf1eec951`
- 上游 CI　无记录。
- **40** · 14/8/3/7/1/3/4　仅改旧版 server/public/script*.js 和文档，未接入当前 analytics-script 的类型及构建。用固定 rybbit-global-properties 键跨页面持久化，缺少站点隔离、换账号清除及大小控制。所有事件都附带这些属性，可能随下一位用户上报，或超过 trackingPayload.ts 的 2048 字符限制。未来可以独立评估按站点、仅内存、明确生命周期的公共属性接口。
- 验证　仅静态核对完整差异与当前载荷契约。无可复核的 Head 测试，未执行旧脚本。

### [#304](https://github.com/rybbit-io/rybbit/pull/304)　Allow self-hosted instances to use Resend

the-louie · 2025-05-23 → 2026-07-26 · `master` 有冲突 · 3 文件 +7 / −4

- 来源 `d90ca8ff71542a4a3d06ff1405c2d133ff6fd6c3`
- 上游 CI　无记录。
- **48** · 17/9/4/8/2/5/3　旧 lib/resend.ts 以是否存在密钥替换云端发信条件。当前 lib/email/email.ts 仍有 IS_CLOUD 约束。仅改发件人和密钥无法保证授权范围、邮件触发控制及收件信息外发合规。
- 验证　仅静态，对照现有发信条件，未调用 Resend。

### [#202](https://github.com/rybbit-io/rybbit/pull/202)　disable async logs

goldflag · 2025-05-10 → 2026-07-26 · `master` 有冲突 · 1 文件 +4 / −0

- 来源 `5cf4801b2d60ca799478284e5ebf3216e2aeb8e6`
- 上游 CI　无记录。协作者 smileBeda 报告 ClickHouse 因异步指标配置报错。
- **42** · 21/7/3/5/1/4/1　旧 clickhouse_config/logging_rules.xml 已移除。当前 Compose 已关闭 asynchronous_metric_log。将 asynchronous_metrics_update_period_s 设为 0 还会影响指标采集，讨论中已有启动失败反馈。
- 验证　仅静态核对现有嵌入式 XML 和上游反馈，未启动数据库。

### [#152](https://github.com/rybbit-io/rybbit/pull/152)　docs: update self-hosting guide

yangchuansheng · 2025-05-08 → 2026-07-26 · `master` 合并性未知 · 1 文件 +6 / −0

- 来源 `b16ba10b707e23ae1fe9eeb766abfff0ae5a5fc9`
- 上游 CI　无记录。
- **46** · 21/10/2/5/2/5/1　只在已移除的 docs/src/content/self-hosting.mdx 增加 Sealos 一键模板和远程 SVG。无可复核的模板内容、版本或增强镜像配置。页面会加载外部图片，第三方部署也不属于当前隔离 NAS 方案。
- 验证　仅静态。基线缺少目标文件，未打开或执行外部模板。未见来源 HEAD 的 Actions 记录。

### [#116](https://github.com/rybbit-io/rybbit/pull/116)　move dev docker composes

goldflag · 2025-05-05 → 2026-07-26 · `master` 合并性未知 · 2 文件 +8 / −8

- 来源 `707f52039944b98932d19c00ca46556a5f049a34`
- 上游 CI　无记录。
- **51** · 25/9/4/7/1/4/1　拟把开发及云 Compose 挪到 internal 并改相对挂载路径。当前开发 Compose 已移除，镜像以 monorepo 根为上下文，原案仍用单包目录且引用旧 ClickHouse 配置。
- 验证　仅静态核对文件名、挂载与构建路径。

### [#93](https://github.com/rybbit-io/rybbit/pull/93)　readonly db user

goldflag · 2025-04-20 → 2026-07-26 · `master` 合并性未知 · 5 文件 +36 / −12

- 来源 `2d68ec1fddc130921a256ff677be389c68f9ca51`
- 上游 CI　无记录。
- **41** · 15/7/4/5/2/4/4　旧 clickhouse.ts 使用只读客户端执行账号和建表命令，并给整库 SELECT。当前 queryUser.ts 已有专用查询账号、按站点行策略及限定授权。保留现有策略与 #270 的写账号分离。
- 验证　仅静态审阅旧方案，当前查询账号回归计入 #270。

### [#78](https://github.com/rybbit-io/rybbit/pull/78)　Ai

goldflag · 2025-04-07 → 2026-07-26 · `master` 合并性未知 · 23 文件 +11068 / −3830

- 来源 `e9908c74755416f39e914e27572054928950bd78`
- 上游 CI　无记录。
- **39** · 12/8/3/8/1/3/4　api/ai/handleMessage.ts 校验站点后向可配置模型提交对话与统计工具结果。缺少外发最小化、独立授权和成本控制。改动沿用旧查询及 npm，基线已有按作用域的 MCP 和可选 generateCustomQuery。引入多家模型 SDK 与聊天组件成本高。
- 验证　静态核对工具、模型、UI 及两份 npm 锁文件，新增客户端 151、服务端 233 条包路径。未安装、未发送数据。

## 首轮已合入 · 5 项

### [#1431](https://github.com/rybbit-io/rybbit/pull/1431)　fix(server): remove stale source map reference from replay script

lv-xiaoke · 2026-12-26 → 2026-12-26 · `master` 可合并 · 1 文件 +0 / −1

- 来源 `d3517ed4d2007ae661fe5ab4297a49c456d19888` · 本地 `251a0c9f`
- 上游 CI　Docker待批准、Tests待批准。
- **94** · 30/15/15/14/7/10/3　回放脚本映射。执行体相同。直接。原提交未改变，沿用[首轮依据](PR-REVIEW.md)。
- 验证　逐字节及浏览器回放。

### [#1428](https://github.com/rybbit-io/rybbit/pull/1428)　fix(client): step date ranges by their full length so the boundary day is not counted twice

rafiferdos · 2026-12-25 → 2026-12-25 · `master` 可合并 · 2 文件 +20 / −24

- 来源 `9a8834328857f4c04b1dc9a75cdbd18c33d4e703` · 本地 `15407d22`
- 上游 CI　Docker待批准、Tests待批准。
- **96** · 30/14/15/14/9/9/5　完整日期区间。沿用过滤范围。直接。原提交未改变，沿用[首轮依据](PR-REVIEW.md)。
- 验证　57 例及 UI 往返。

### [#1423](https://github.com/rybbit-io/rybbit/pull/1423)　fix(admin): query events table on self-hosted in getAdminSites

rodrigomcps · 2026-12-18 → 2026-12-18 · `master` 可合并 · 2 文件 +502 / −29

- 来源 `39825124e411693758688a83f979acca3b4aafac` · 本地 `e03e87b5`
- 上游 CI　Docker待批准、Tests待批准。
- **93** · 29/13/15/15/8/8/5　自托管站点管理。原管理员门禁。直接。原提交未改变，沿用[首轮依据](PR-REVIEW.md)。
- 验证　空站、实数、角色、异常。

### [#1420](https://github.com/rybbit-io/rybbit/pull/1420)　fix(tracker): lowercase the mobile app IDs that had capitals

davidcelekli · 2026-12-11 → 2026-12-24 · `master` 可合并 · 2 文件 +19 / −9

- 来源 `09c86cb3027980ad54b42642a395747d1a3b0869` · 本地 `f2fc4ba2`
- 上游 CI　Docker待批准、Tests待批准。
- **96** · 30/14/15/14/9/10/4　应用 ID 大小写。仅常量。测试自动合并。原提交未改变，沿用[首轮依据](PR-REVIEW.md)。
- 验证　21 例及 Email 入库。

### [#1417](https://github.com/rybbit-io/rybbit/pull/1417)　fix(tracker): classify paid mobile-app traffic as paid

davidcelekli · 2026-12-11 → 2026-12-24 · `master` 可合并 · 2 文件 +44 / −7

- 来源 `cc4adf491fae1aa28ddeacbe82550216d716e0f7` · 本地 `2619fafb`
- 上游 CI　Claude Code待批准、Docker待批准、Tests待批准。
- **95** · 29/14/15/14/9/9/5　付费应用渠道。本地判定。两次提交合一。原提交未改变，沿用[首轮依据](PR-REVIEW.md)。
- 验证　20 例及 Paid AI 入库。

## 首轮保留实验 · 2 项

### [#1416](https://github.com/rybbit-io/rybbit/pull/1416)　feat(auth): sign in with an OpenID Connect provider on self-hosted in…

5ym · 2026-12-08 → 2026-12-21 · `master` 可合并 · 38 文件 +1644 / −48

- 来源 `b977a8a03095d48a21ecefdd28395156d1628605`
- 上游 CI　Claude Code待批准、Docker待批准、Tests待批准。
- **77** · 21/12/14/12/6/7/5　OIDC。绑定与令牌未验证。可三方合并。原提交未改变，沿用[首轮依据](PR-REVIEW.md)。
- 验证　仅静态。

### [#1351](https://github.com/rybbit-io/rybbit/pull/1351)　feat: two-factor authentication for password sign-in

stijnie2210 · 2026-11-04 → 2026-11-18 · `master` 有冲突 · 46 文件 +7384 / −70

- 来源 `bc479f578a4dc5e49596bd85d7936b0204157e41`
- 上游 CI　Docker通过、Tests通过。
- **73** · 22/12/8/12/8/6/5　TOTP。恢复与迁移未验证。登录、多语冲突。原提交未改变，沿用[首轮依据](PR-REVIEW.md)。
- 验证　仅静态。

## 首轮暂不采用 · 5 项

### [#1176](https://github.com/rybbit-io/rybbit/pull/1176)　fix(gsc): show Search Console on self-hosted installs with Google OAuth

differ-to-name · 2026-09-08 → 2026-09-08 · `master` 可合并 · 8 文件 +25 / −5

- 来源 `abeba7196861fabac959dbe6bc6ec198b0abf4b7`
- 上游 CI　Claude Code失败、Docker失败、Tests失败。
- **54** · 17/11/8/7/2/6/3　GSC。授权与公开范围未确认。部分入口缺失。原提交未改变，沿用[首轮依据](PR-REVIEW.md)。
- 验证　仅静态。

### [#1105](https://github.com/rybbit-io/rybbit/pull/1105)　fix(self-host): link Pages and Bots in the sidebar on self-hosted installs

TimBroddin · 2026-08-05 → 2026-10-13 · `master` 有冲突 · 3 文件 +17 / −20

- 来源 `b06629aa8bdf2d4b959c1a80594a4414d3d9ee98`
- 上游 CI　Docker失败、Tests失败。
- **68** · 20/13/8/12/4/7/4　Pages、Bots 导航。云端边界未满足。旧导航断言冲突。原提交未改变，沿用[首轮依据](PR-REVIEW.md)。
- 验证　仅静态。

### [#1104](https://github.com/rybbit-io/rybbit/pull/1104)　fix(self-host): show Web Vitals and Search Console on self-hosted installs

TimBroddin · 2026-08-05 → 2026-12-10 · `master` 有冲突 · 15 文件 +148 / −12

- 来源 `0b821e6b3331a188f6cd4c5093a62f4f6a0f4ab6`
- 上游 CI　Claude Code失败、Docker失败、Tests失败。
- **57** · 17/11/7/9/4/5/4　Web Vitals、GSC。云端边界未满足。文档冲突。原提交未改变，沿用[首轮依据](PR-REVIEW.md)。
- 验证　仅静态。

### [#1021](https://github.com/rybbit-io/rybbit/pull/1021)　feat(storage): support any S3-compatible provider for session replays

DanielvdSpoel · 2026-06-08 → 2026-07-26 · `master` 有冲突 · 5 文件 +169 / −96

- 来源 `25adee315b958d250812c87494c6d9e9d4d3c5e8`
- 上游 CI　无记录。
- **45** · 14/9/5/8/0/4/5　S3 回放。混存与回退风险。存储契约变化。原提交未改变，沿用[首轮依据](PR-REVIEW.md)。
- 验证　仅静态。

### [#819](https://github.com/rybbit-io/rybbit/pull/819)　heatmaps

goldflag · 2026-01-22 → 2026-07-26 · `master` 有冲突 · 19 文件 +1098 / −1

- 来源 `680f6a841378406ee8efe2792e3454c980258821`
- 上游 CI　无记录。
- **42** · 16/8/3/7/0/4/4　点击热图。授权和删除未闭环。旧回放表。原提交未改变，沿用[首轮依据](PR-REVIEW.md)。
- 验证　仅静态。
