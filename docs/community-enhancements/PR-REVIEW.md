# 社区 PR 审查

## 第三轮 · 重新适配九个候选

[逐项记录](ROUND3.md)包含固定 SHA、上游状态、作者、本地提交、七项评分和适配理由。新增自托管功能使用开源仓库内已有权限边界。以下各轮记录保留当时的分数与结论。

## 第二轮 · 开放 PR 全量清单

[逐项审查与验收](OPEN-PRS.md)覆盖 88 个开放 PR，每项标明作者、原始 SHA、上游状态、代码规模、七维分数、适配和风险、测试证据及决定。下表保留第一轮 24 个 PR 的历史记录。两轮有 12 个 PR 重合。

| 决定 | 本轮新增 PR |
|---|---|
| 原补丁合入 | #1419、#1418、#1410 |
| 适配合入 | #1430、#1426、#1415、#1413、#1409、#1400、#1399、#1261、#1227、#1178、#1129、#1113、#1109、#1056、#1002、#743、#710、#531、#428、#270 |
| 已覆盖 | #1181、#1126、#1049、#965、#946、#846、#584、#568、#105 |
| 独立实验 | #1408、#1314、#1213、#1209、#919、#607 |
| 暂不采用 | [38 项及各自原因](OPEN-PRS.md) |

## 第一轮 · 24 项社区贡献

2026-12-27 UTC。以社区基线 `aea6cd97` 对比每个 PR 的共同祖先、原始 Head 及当前调用链。原始引用保存在本地 `review/pr-编号`，审批以表内 SHA 为准。GitHub 标题、讨论和自动机器人意见只作线索。未执行外部 PR 的脚本、工作流或容器。历史贡献核对上游合入提交和现实现，没有把旧版检出后重新部署。更多检索线索见[路线图](ROADMAP.md)，未计为正式审查。

优先保证权限、数据完整性及稳定性。表中分数依次为安全和数据保护 30、质量 15、兼容性 15、完整性 15、测试 10、维护 10、业务价值 5。90 分起优先引入，80 至 89 分要求补齐适配和回归，70 至 79 分仅留实验，更低暂不采用。关键控制不明确或存在不可接受的数据风险会直接否决。历史贡献的分数仅用于维护排序。除明确记为实测的结果，均为代码、历史检查或架构判断。详见[验收报告](TEST-REPORT.md)。

## 准入表

| PR | 功能 | 作者 | 来源 SHA | 安全审核 | 兼容性 | 测试结果 | 评分 | 最终决定 |
|---|---|---|---|---|---|---|---|---|
| [#1423](https://github.com/rybbit-io/rybbit/pull/1423) | 自托管站点管理 | rodrigomcps | `39825124e411693758688a83f979acca3b4aafac` | 原管理员门禁 | 直接 | 空站、实数、角色、异常 | **93** · 29/13/15/15/8/8/5 | 本地合入 |
| [#1417](https://github.com/rybbit-io/rybbit/pull/1417) | 付费应用渠道 | davidcelekli | `cc4adf491fae1aa28ddeacbe82550216d716e0f7` | 本地判定 | 两次提交合一 | 20 例及 Paid AI 入库 | **95** · 29/14/15/14/9/9/5 | 本地合入 |
| [#1420](https://github.com/rybbit-io/rybbit/pull/1420) | 应用 ID 大小写 | davidcelekli | `09c86cb3027980ad54b42642a395747d1a3b0869` | 仅常量 | 测试自动合并 | 21 例及 Email 入库 | **96** · 30/14/15/14/9/10/4 | 本地合入 |
| [#1431](https://github.com/rybbit-io/rybbit/pull/1431) | 回放脚本映射 | lv-xiaoke | `d3517ed4d2007ae661fe5ab4297a49c456d19888` | 执行体相同 | 直接 | 逐字节及浏览器回放 | **94** · 30/15/15/14/7/10/3 | 本地合入 |
| [#1428](https://github.com/rybbit-io/rybbit/pull/1428) | 完整日期区间 | rafiferdos | `9a8834328857f4c04b1dc9a75cdbd18c33d4e703` | 沿用过滤范围 | 直接 | 57 例及 UI 往返 | **96** · 30/14/15/14/9/9/5 | 本地合入 |
| [#1104](https://github.com/rybbit-io/rybbit/pull/1104) | Web Vitals、GSC | TimBroddin | `0b821e6b3331a188f6cd4c5093a62f4f6a0f4ab6` | 云端边界未满足 | 文档冲突 | 仅静态 | **57** · 17/11/7/9/4/5/4 | 暂不采用 |
| [#1105](https://github.com/rybbit-io/rybbit/pull/1105) | Pages、Bots 导航 | TimBroddin | `b06629aa8bdf2d4b959c1a80594a4414d3d9ee98` | 云端边界未满足 | 旧导航断言冲突 | 仅静态 | **68** · 20/13/8/12/4/7/4 | 暂不采用 |
| [#1176](https://github.com/rybbit-io/rybbit/pull/1176) | GSC | differ-to-name | `abeba7196861fabac959dbe6bc6ec198b0abf4b7` | 授权与公开范围未确认 | 部分入口缺失 | 仅静态 | **54** · 17/11/8/7/2/6/3 | 暂不采用 |
| [#819](https://github.com/rybbit-io/rybbit/pull/819) | 点击热图 | goldflag | `680f6a841378406ee8efe2792e3454c980258821` | 授权和删除未闭环 | 旧回放表 | 仅静态 | **42** · 16/8/3/7/0/4/4 | 暂不采用 |
| [#1021](https://github.com/rybbit-io/rybbit/pull/1021) | S3 回放 | DanielvdSpoel | `25adee315b958d250812c87494c6d9e9d4d3c5e8` | 混存与回退风险 | 存储契约变化 | 仅静态 | **45** · 14/9/5/8/0/4/5 | 暂不采用 |
| [#1416](https://github.com/rybbit-io/rybbit/pull/1416) | OIDC | 5ym | `b977a8a03095d48a21ecefdd28395156d1628605` | 绑定与令牌未验证 | 可三方合并 | 仅静态 | **77** · 21/12/14/12/6/7/5 | 独立实验 |
| [#1351](https://github.com/rybbit-io/rybbit/pull/1351) | TOTP | stijnie2210 | `bc479f578a4dc5e49596bd85d7936b0204157e41` | 恢复与迁移未验证 | 登录、多语冲突 | 仅静态 | **73** · 22/12/8/12/8/6/5 | 独立实验 |
| [#1240](https://github.com/rybbit-io/rybbit/pull/1240) | 实验跨会话 | stijnie2210 | `37d75e5e32ad055b76f458b109e9bd2b5c786159` | 持久标识需告知 | 访客或会话 | 曝光与转化对账 | **88** · 26/13/15/13/8/8/5 | 已在基线 |
| [#925](https://github.com/rybbit-io/rybbit/pull/925) | 用户资料补充 | lukyrys | `1522c46bbd27137e23d050faf94b0eb515aa3564` | 分享前复核字段 | 会话漏斗 | 画像和漏斗，跨端仅测表达式 | **83** · 23/14/15/13/5/9/4 | 已在基线 |
| [#800](https://github.com/rybbit-io/rybbit/pull/800) | URL 条件 | stijnie2210 | `b846a292582e76d092d2adb73b0bc5497357d86d` | 参数最小化 | 旧格式可读 | 条件用例 | **86** · 26/12/15/14/6/8/5 | 已在基线 |
| [#1102](https://github.com/rybbit-io/rybbit/pull/1102) | 自定义 UTM 回退 | vicke4 | `e8e6406a09ce267220f018da06cbee43fdcc5b4e` | 无新权限 | 已有后续调整 | 渠道用例 | **95** · 30/14/15/14/8/9/5 | 已在基线 |
| [#529](https://github.com/rybbit-io/rybbit/pull/529) | 手动错误上报 | SmartArray | `c7a46a6bbb81d23ac78390860bf38fb482ff66e3` | 日志需去敏 | 沿用错误事件 | 采集脚本用例 | **83** · 25/12/15/13/6/7/5 | 已在基线 |
| [#505](https://github.com/rybbit-io/rybbit/pull/505) | 错误时间线 | rockinrimmer | `26ee6fc72d76284c111ce0bea5684ad7772ed0ca` | 堆栈需去敏 | 已有 | 未单测该 UI | **86** · 26/13/15/14/6/8/4 | 已在基线 |
| [#640](https://github.com/rybbit-io/rybbit/pull/640) | 回放文本遮盖 | stijnie2210 | `35b1a4c6ca4b0ac79ce60697b9ddff2eeacf914c` | 按选择器 | 已有 | 配置解析，未验所有遮盖 | **89** · 27/13/15/13/7/9/5 | 已在基线 |
| [#681](https://github.com/rybbit-io/rybbit/pull/681) | 回放单条删除 | stijnie2210 | `613f04868008ab5db0f52df9ba67f732f4bdee56` | 外部对象需对账 | 已有 v2 | 未执行删除 | **82** · 24/12/15/12/6/8/5 | 已在基线 |
| [#895](https://github.com/rybbit-io/rybbit/pull/895) | 多域名链接 | lukyrys | `38a4f492e9d16bd46b3b158ff1fbf6794029d8aa` | 站点隔离 | 同路径可合计 | 指标用例 | **86** · 28/12/15/11/7/9/4 | 已在基线 |
| [#814](https://github.com/rybbit-io/rybbit/pull/814) | 事件趋势 | rockinrimmer | `7e4b90f0ebec4e450a7b2d606d5e6bf22f5530b5` | 原事件权限 | 次数口径 | 事件查询用例 | **90** · 28/13/15/14/7/8/5 | 已在基线 |
| [#975](https://github.com/rybbit-io/rybbit/pull/975) | Android WebView | IceCream0910 | `2b72b131e72d0cdb4cbae585edff466bc36b4d7d` | 不改变其他信号 | 已有 | 未测真机 | **89** · 28/13/15/13/6/9/5 | 已在基线 |
| [#1306](https://github.com/rybbit-io/rybbit/pull/1306) | MCP 数字总数 | Marsax110 | `3bf9919e735f291684487419fd1db83bae9c795d` | 只读范围 | 已有 | MCP 和 REST 对照 | **93** · 29/15/15/14/6/10/4 | 已在基线 |

## 原始标题、维护及检查记录

24 项均以 `rybbit-io/rybbit:master` 为目标。时间为 GitHub 创建及最后更新日，已合入记录列出实际合入提交。维护者意见区分正式批准和讨论。上游 checks 与本地验收分别记录。`action_required` 表示等待授权，Vercel 部署权限和机器人状态都不能证明构建是否成功。未返回记录不代表通过。仅列与构建、测试和审阅相关的检查。

| PR 和原始标题 | 创建 / 更新 | 状态和合入点 | 文件 · 增删行 | 人工 Review | 该 Head 的上游检查 |
|---|---|---|---|---|---|
| #1423 · fix(admin): query events table on self-hosted in getAdminSites | 2026-12-18 / 2026-12-18 | OPEN | 2 · +502 / −29 | 未见维护者正式批准 | [Docker action_required](https://github.com/rybbit-io/rybbit/actions/runs/50212874992)<br>[Tests action_required](https://github.com/rybbit-io/rybbit/actions/runs/50212874947)<br>Vercel FAILURE |
| #1417 · fix(tracker): classify paid mobile-app traffic as paid | 2026-12-11 / 2026-12-24 | OPEN | 2 · +44 / −7 | 未见维护者正式批准 | [Docker action_required](https://github.com/rybbit-io/rybbit/actions/runs/49629004461)<br>[Tests action_required](https://github.com/rybbit-io/rybbit/actions/runs/49629004436)<br>Vercel FAILURE |
| #1420 · fix(tracker): lowercase the mobile app IDs that had capitals | 2026-12-11 / 2026-12-24 | OPEN | 2 · +19 / −9 | 未见维护者正式批准 | [Tests action_required](https://github.com/rybbit-io/rybbit/actions/runs/48777201843)<br>[Docker action_required](https://github.com/rybbit-io/rybbit/actions/runs/48777201715)<br>Vercel FAILURE |
| #1431 · fix(server): remove stale source map reference from replay script | 2026-12-26 / 2026-12-26 | OPEN | 1 · +0 / −1 | 未见维护者正式批准 | [Docker action_required](https://github.com/rybbit-io/rybbit/actions/runs/51903892261)<br>[Tests action_required](https://github.com/rybbit-io/rybbit/actions/runs/51903892262)<br>Vercel FAILURE |
| #1428 · fix(client): step date ranges by their full length so the boundary day is not counted twice | 2026-12-25 / 2026-12-25 | OPEN | 2 · +20 / −24 | 未见维护者正式批准 | [Docker action_required](https://github.com/rybbit-io/rybbit/actions/runs/51734833490)<br>[Tests action_required](https://github.com/rybbit-io/rybbit/actions/runs/51734833494)<br>Vercel FAILURE |
| #1104 · fix(self-host): show Web Vitals and Search Console on self-hosted installs | 2026-08-05 / 2026-12-10 | OPEN | 15 · +148 / −12 | 未见维护者正式批准 | [Tests failure](https://github.com/rybbit-io/rybbit/actions/runs/38439415672)<br>[Docker failure](https://github.com/rybbit-io/rybbit/actions/runs/38439415475)<br>Vercel FAILURE<br>CodeRabbit SUCCESS |
| #1105 · fix(self-host): link Pages and Bots in the sidebar on self-hosted installs | 2026-08-05 / 2026-10-13 | OPEN | 3 · +17 / −20 | 未见维护者正式批准 | [Tests failure](https://github.com/rybbit-io/rybbit/actions/runs/38441054998)<br>[Docker failure](https://github.com/rybbit-io/rybbit/actions/runs/38441054743)<br>Vercel FAILURE<br>CodeRabbit SUCCESS |
| #1176 · fix(gsc): show Search Console on self-hosted installs with Google OAuth | 2026-09-08 / 2026-09-08 | OPEN | 8 · +25 / −5 | 未见维护者正式批准 | [Tests failure](https://github.com/rybbit-io/rybbit/actions/runs/34213339367)<br>[Docker failure](https://github.com/rybbit-io/rybbit/actions/runs/34213339369) |
| #819 · heatmaps | 2026-01-22 / 2026-07-26 | OPEN | 19 · +1098 / −1 | 未见维护者正式批准 | 未返回有效记录 |
| #1021 · feat(storage): support any S3-compatible provider for session replays | 2026-06-08 / 2026-07-26 | OPEN | 5 · +169 / −96 | 未见维护者正式批准 | 未返回有效记录 |
| #1416 · feat(auth): sign in with an OpenID Connect provider on self-hosted in… | 2026-12-08 / 2026-12-21 | OPEN | 38 · +1644 / −48 | 未见维护者正式批准 | [Docker action_required](https://github.com/rybbit-io/rybbit/actions/runs/48190910248)<br>[Tests action_required](https://github.com/rybbit-io/rybbit/actions/runs/48190910195)<br>Vercel FAILURE |
| #1351 · feat: two-factor authentication for password sign-in | 2026-11-04 / 2026-11-18 | OPEN | 46 · +7384 / −70 | 未见维护者正式批准 | [Docker success](https://github.com/rybbit-io/rybbit/actions/runs/44249803698)<br>[Tests success](https://github.com/rybbit-io/rybbit/actions/runs/44249803695)<br>Vercel FAILURE |
| #1240 · Finish A/B experiments | 2026-09-28 / 2026-11-01 | MERGED · ee99b0a5 | 53 · +3088 / −413 | 未见维护者正式批准 | [Docker success](https://github.com/rybbit-io/rybbit/actions/runs/41261988033)<br>[Tests failure](https://github.com/rybbit-io/rybbit/actions/runs/41261988012)<br>Vercel FAILURE |
| #925 · Add user traits to events and funnel step sessions | 2026-02-28 / 2026-03-10 | MERGED · 4194c97c | 5 · +13 / −7 | 未见维护者正式批准 | 未返回有效记录 |
| #800 · Enable filtering on pageview properties | 2026-01-07 / 2026-01-16 | MERGED · 46139f98 | 13 · +472 / −157 | 未见维护者正式批准 | 未返回有效记录 |
| #1102 · fix(tracker): fall back custom UTM traffic without HTTP referrer to Referral instead of Unknown | 2026-08-02 / 2026-08-07 | MERGED · 9597d068 | 2 · +28 / −3 | 未见维护者正式批准 | [Docker success](https://github.com/rybbit-io/rybbit/actions/runs/30766024504) |
| #529 · Add ability to track custom errors | 2025-08-04 / 2025-08-08 | MERGED · c8119816 | 5 · +145 / −104 | 未见维护者正式批准 | 未返回有效记录 |
| #505 · Handle errors in the session timeline. These were previously treated … | 2025-07-26 / 2025-07-30 | MERGED · b6f7eb37 | 5 · +92 / −13 | goldflag 批准 | 未返回有效记录 |
| #640 · Adds session replay text masking | 2025-10-19 / 2025-10-19 | MERGED · dcd4a24c | 8 · +63 / −10 | 未见维护者正式批准 | 未返回有效记录 |
| #681 · feat: delete session replays | 2025-11-10 / 2025-11-11 | MERGED · 3e3c0220 | 5 · +202 / −4 | goldflag 批准 | 未返回有效记录 |
| #895 · feat: include hostname in pages metric for multi-domain sites | 2026-02-20 / 2026-02-22 | MERGED · 9934b971 | 5 · +37 / −6 | 未见维护者正式批准 | 未返回有效记录 |
| #814 · Add bucketed events chart to the Events page | 2026-01-15 / 2026-01-16 | MERGED · 7575c445 | 8 · +466 / −2 | 未见维护者正式批准 | 未返回有效记录 |
| #975 · Update bot detection to reduce WebView false positives | 2026-04-26 / 2026-05-06 | MERGED · 3c8c2bd2 | 2 · +17 / −14 | 未见维护者正式批准 | 未返回有效记录 |
| #1306 · fix(mcp): coerce get_goals meta.total to a number | 2026-10-13 / 2026-10-16 | MERGED · e6b9f41d | 1 · +1 / −1 | 未见维护者正式批准 | [Docker failure](https://github.com/rybbit-io/rybbit/actions/runs/38417101846)<br>[Tests failure](https://github.com/rybbit-io/rybbit/actions/runs/38417101825)<br>Vercel FAILURE<br>CodeRabbit SUCCESS |

## 主动发现并进入准入审查的四项修复

逐个核对共同祖先到 Head 的全部文件。四项都无强制前置 PR，基线没有等效修复。无依赖、锁文件、安装钩子、CI、镜像、外部连接、权限、表结构、Redis、任务或保留期限变化。无身份或存储开关。维护者尚未正式批准，Tests 和 Docker 均待授权。先固定独立审查分支，再在逐项累加的集成分支验证。提交映射见[变更记录](CHANGELOG.md)。

### #1417 应用渠道和付费意图

29 / 14 / 15 / 14 / 9 / 9 / 5。读事件已有的 UTM、gclid、gad_source。原 `getChannel.ts` 先返回应用的自然分类，付费意图无法生效。新逻辑先判付费，再映射社交、视频、AI、搜索和购物。不能映射的邮箱、新闻、办公应用继续按 medium 判定。CodeRabbit 提到应用包名中的域名可能触发搜索分支，作者第二次提交已排除已知应用的域名回退，并补上 Docs 等用例。两个提交完整保留，未只取首版。映射键仍是字符串，未来分类改名要同步常量和测试。每条事件只多做有限判断，不追溯旧数据。20 个分类用例通过，浏览器付费 ChatGPT 来源实测入库 `Paid AI`。未知广告网络和国内应用全量映射未验证。

### #1420 应用 ID 大小写

30 / 14 / 15 / 14 / 9 / 10 / 4。解析器已把来源转小写，常量中七个混合大小写条目无法匹配。统一格式并去掉重复的 Outlook 条目。保留别名和既有渠道，没有运行时标准化新开销。只与 #1417 共改测试文件，自动合并后检查两批断言均保留。无未解决的人工修改请求。21 个用例覆盖常见来源，五个混合大小写示例在同一用例内。浏览器从 `com.google.Gmail` 进入实测归为 `Email`。尚未覆盖每个应用商店的真实跳转。

### #1431 回放脚本的失效 Source Map 引用

30 / 15 / 15 / 14 / 7 / 10 / 3。发布包中没有对应 map 文件。删除 `server/public/rrweb.min.js` 末行调试注释，逐字节检查去掉末行后与基线一致。未变动许可证声明、采集、遮盖、播放器逻辑、压缩或存储。没有新增自动测试，CodeRabbit 跳过，故另核对 JS 语法、HTTP 响应、录制与回放。减少开发工具无效请求，不能还原应用错误堆栈。将来替换 rrweb 需再检查文件尾。直达回放页面的服务端渲染故障在原版已复现，由独立本地修复处理。

### #1428 整日区间切换

30 / 14 / 15 / 14 / 9 / 9 / 5。客户端 `time.ts` 以结束日与开始日相差天数加一计算区间长度，切换时两个端点同量平移。保留整段位于未来时的保护。旧测试预期有一天重叠，两个断言随语义修正并补两天的往返用例。未扩大站点、数据权限或单次请求天数。单日仍平移一天，带时分区间走原分支。静态检查未见未完成路径。57 个时间用例和上海时区界面验证见验收报告。夏令时切换日的浏览器组合未穷举。没有待解决的人工修改请求。

## 自托管候选

逐文件比对了以下四个 PR 的共同祖先至固定头提交的差异，并在 `aea6cd97` 上检查了调用链。四项均指向 `master`，互不依赖，没有维护者批准记录。均未变更依赖、锁文件、安装脚本、CI、Dockerfile、数据库结构、录像脱敏或保留策略。#1104 和 #1176 的 Compose 变更只给后端传入 Google 变量，没有改挂载、网络或容器权限。分项依次为安全、质量、兼容、完整性、测试、维护、业务价值。

**版本边界。** 官方 [#1340](https://github.com/rybbit-io/rybbit/pull/1340) 的 `10195321` 已更正早期文档。[当前对照表第 28–32 行](https://github.com/rybbit-io/rybbit/blob/17844aae6586c70630b0f499bb3b057c8b475fa0/docs/content/docs/%28docs%29/self-host-vs-cloud.mdx#L28-L32) 将 Pages View、Web Vitals、Search Console 和 Bots 页面列为云端功能，`feature-guides/performance.mdx`、`feature-guides/main-tab.mdx` 和 `feature-guides/bots.mdx` 也标明对应范围。部分后端能力已随开源代码分发，产品版本说明与 AGPL 授权分别判断。按照本项目保留现有商业与权限边界的要求，暂不改变这些入口。普通页面排行仍可从主面板查看。Query 和 Dashboards 则有更具体的 `docs/content/docs/(docs)/dashboards.mdx` 与当前导航代码佐证，2.10 已支持自托管。

#### [#1423](https://github.com/rybbit-io/rybbit/pull/1423) 自托管管理员站点统计 · 93 分

- **问题仍存在。** [#1422](https://github.com/rybbit-io/rybbit/issues/1422) 报告站点列表返回 500。PR 基于稳定版 `333fd111`，基线 `server/src/api/admin/getAdminSites.ts` 与其父提交相同。旧代码无条件读取 `hourly_events_by_site_mv_target`。对照 `server/src/db/clickhouse/clickhouse.ts` 和 `schema/cloud.ts`，仅云端初始化该表。上游尚无替代修复，该补丁可直接应用。
- **控制与统计口径。** `server/src/api/routes.ts` 的 `/admin/sites` 仍走 `systemAdmin`，`auth-middleware.ts` 中的 `requireAdmin` 要求系统管理员会话。站点权限、账户、组织所有者、订阅、目标和漏斗数据读取均未改动。新逻辑只使用服务器计算的 UTC 时间常量，无外部输入、额外服务或写入。自托管用一次查询按站点聚合 `events`，以闭区间计算近 30 天全部事件，用 `countIf` 取其中近 24 小时的数据。该口径包括非浏览事件，与访问量及可计费事件数有别。零流量站点补零，UInt64 结果转为 JS 数值，数据库故障继续向上传播。
- **成本与验证。** 自托管查询只需读取站点和时间列，按月分区筛选。管理员每次打开列表仍会扫描近 30 天跨站明细，需在目标规模上量测耗时和内存。云端沿用两次小时汇总查询。PR 内的 3 项测试使用 PGlite 和模拟 ClickHouse，覆盖窗口边界、安静站点、云端分支与故障传播。测试依赖匹配 SQL 文本，另用真实 ClickHouse 和角色完成了回归。相邻的 `getAdminOrganizations.ts` 保留原行为，缺表时会记录警告并回落零计数，不能据此判断站点无流量。
- **准入。** 29 / 13 / 15 / 15 / 8 / 8 / 5。已先复现故障再验证补丁，实际执行情况见测试报告。无新开关，沿用 `IS_CLOUD`，回滚仅需还原该提交，无数据回填。作者自测不能替代本轮验收。上游 [Tests](https://github.com/rybbit-io/rybbit/actions/runs/50212874947) 和 [Docker Publish](https://github.com/rybbit-io/rybbit/actions/runs/50212874992) 均为 `action_required`，Vercel 等待团队授权，CodeRabbit 无阻断意见。

#### [#1104](https://github.com/rybbit-io/rybbit/pull/1104) Web Vitals 与 Search Console · 57 分

- **变更与兼容。** 15 个文件同时调整侧栏、命令面板、站点设置、主页、配置 API、GSC 回调、部署和文档。作者在讨论中明确没有验证 2.10.0。命令面板与自托管手册的上下文已经变化，三方比较显示手册内存在冲突。CodeRabbit 还指出，移动站点元数据未返回时应避免提前展示性能入口。
- **性能数据。** PR 只改变 Web Vitals 入口。基线 `server/src/analytics-script/webVitals.ts` 已通过本地打包的 `web-vitals` 库采集 LCP、CLS、INP、FCP、TTFB，首次隐藏或 20 秒时发送一次快照。无交互等情况下指标可能为空。现有 `getPerformanceOverview.ts` 按站点和过滤条件统计分位数。启用后可能增加性能事件行、前端监听和分位数查询开销。此链路不需要 Google 服务，本轮未打开该入口，也没有用模拟值证明真实采集。
- **GSC。** 配置接口仅返回布尔值，新增 6 项测试覆盖缺少配置及响应不含凭据。设置页仍检查 `gsc:write`。但只要配齐 OAuth 凭据就显示 GSC，未独立区分 Better Auth 的 Google 登录。回调地址改为优先显式 URI，再取 `BASE_URL`，不再兼容已有 `SERVER_URL` 回退。无可选资源时仍依赖 `CLIENT_URL`。客户端查询与核心采集分离，连接、令牌刷新及 Google 网络故障的隔离效果未验证。
- **决定。** 17 / 11 / 7 / 9 / 4 / 5 / 4。暂不采用，保留现有版本入口，未新增环境变量。上游 [Tests](https://github.com/rybbit-io/rybbit/actions/runs/38439415672) 和 [Docker Publish](https://github.com/rybbit-io/rybbit/actions/runs/38439415475) 为 `failure`，未返回可归因的作业明细。

#### [#1105](https://github.com/rybbit-io/rybbit/pull/1105) Pages 和 Bots 导航 · 68 分

- **范围。** 仅改侧栏、命令面板和一项导航测试，移除两处云端显示条件。旧测试仍断言 Query 在自托管下隐藏，与基线 `CommandPalette.test.tsx` 第 199–202 行的可见性规则冲突。讨论有用户询问进度，未见维护者批准或 2.10 回归。该变更没有为两项功能提供独立配置。
- **后端与权限。** `server/src/api/routes.ts` 已注册 Pages 列表、汇总、趋势及 Bots 概览、时间序列、维度、AI 汇总。经站点解析和 `analytics:read` 授权，仅在既有公开分享规则下允许公开读取。查询按 `site_id` 限定，并保留时间和过滤条件。未新增组织跨站访问或外部服务，未实测新入口的角色矩阵。
- **口径与成本。** `getPages.ts` 按会话内前后浏览计算出入口，退出页不计平均停留，单次停留上限 1,800 秒。窗口排序开销随流量增长，沿用现有仪表盘缓存。`ingestEvent.ts` 与 `bots/getBotOverview.ts` 表明只有拦截的机器人进入 `bot_events`，机器人占比的分母为全部拦截请求与正常事件之和。关闭拦截后，检测记录只会进入普通事件和观察表，不能把报表零值解释为没有机器人。
- **决定。** 20 / 13 / 8 / 12 / 4 / 7 / 4。暂不采用，不变更采集、权限或统计入口。上游 [Tests](https://github.com/rybbit-io/rybbit/actions/runs/38441054998) 和 [Docker Publish](https://github.com/rybbit-io/rybbit/actions/runs/38441054743) 为 `failure`，未返回可归因的作业明细。

#### [#1176](https://github.com/rybbit-io/rybbit/pull/1176) 独立 GSC 方案 · 54 分

- **比较。** 仅 8 个文件，保留原云端首页卡片，Compose 提供空值默认，兼顾旧的服务器和客户端 URL，并修正无资源分支的回退。未同步站点设置的集成入口，未新增自动测试。普通补丁检查因 Compose 上下文变化失败，三方比较可自动对齐。作者报告自行部署验证，未见上游维护者确认。CodeRabbit 指出还需验证回调 URI。
- **两案的共同前提。** 当前 `server/src/api/gsc/connect.ts` 使用只读 Google Webmasters 范围，`callback.ts` 验证签名状态、发起会话、站点权限及组织归属，写令牌前再次锁定所有权。两案都未新增权限。现有 `publicGscRead` 允许按站点公开分享规则读取状态和数据。Google 配置同时供 `server/src/lib/auth.ts` 的社会化登录读取。凭据存在只说明配置齐全，不能确认站点所有者同意公开搜索词，也无法独立关闭 GSC 而保留相同 Google 登录配置。
- **国内网络与数据保护。** 两案都需要 Google 账号服务、OAuth 令牌端点和 Search Console API。读取和刷新路径未新增明确的超时控制。令牌保存在现有 PostgreSQL 连接表，失败日志最小化、断开后撤销和删除、角色控制、公开站点可见性及网络故障行为均需在隔离配置继续验证。本轮未提供凭据、未发起 Google 授权，未写入任何连接数据。
- **决定。** 17 / 11 / 8 / 7 / 2 / 6 / 3。暂不采用。较 #1104 的组合方案更聚焦，后续可优先参考其 URL 兼容处理及 #1104 的配置响应测试。两案改动重叠，不能叠加。上游 [Tests](https://github.com/rybbit-io/rybbit/actions/runs/34213339367) 和 [Docker Publish](https://github.com/rybbit-io/rybbit/actions/runs/34213339369) 为 `failure`，未返回可归因的作业明细。

## 身份验证候选

### [#1416](https://github.com/rybbit-io/rybbit/pull/1416) · 自托管单一 OIDC 身份提供商

**77 分，保留 `review/pr-1416`。** 权限、令牌保护和身份提供商故障时的实际行为尚未验证。本轮未安装、编译、运行或部署此 PR。

- **来源与维护**　5ym，2026-12-08 创建，2026-12-21 更新，OPEN → `master`。审查 [b977a8a03095d48a21ecefdd28395156d1628605](https://github.com/rybbit-io/rybbit/commit/b977a8a03095d48a21ecefdd28395156d1628605)，38 个文件，+1644/−48。基点为 `333fd111`，与社区基线三方合并模拟无冲突。未见维护者批准。末次修订回应了 CodeRabbit 关于标准声明和发行方未知时连接状态的意见。[Tests](https://github.com/rybbit-io/rybbit/actions/runs/48190910195) 与 [Docker](https://github.com/rybbit-io/rybbit/actions/runs/48190910248) 均为 `action_required`，Vercel 要求团队授权。机器人检查通过不能代替执行测试。
- **安全与数据 21/30**　`server/src/lib/oidc.ts` 依托 Better Auth 1.7.25 的 `genericOAuth`，要求 ID 令牌验证，按发行方与主体标识关联账号，只允许重定向登录，创建时检查标准邮箱验证声明并沿用 `DISABLE_SIGNUP`。公开配置只增加名称和发行方，客户端未引入服务端密钥。上游仍会把首个用户设为系统管理员，需先建立独立的本地管理员。非本机 HTTP 发现地址默认拒绝，但发现文档列出的 HTTP 端点及跳转只告警。现有 `account` 表含 OAuth 令牌字段，基线与补丁均未显式启用 Better Auth 的 `account.encryptOAuthTokens`。实际令牌保存范围、日志脱敏和备份保护未验证。
- **质量 12/15、兼容 14/15**　登录、注册、邀请、站点转移、认领、账户关联都有界面处理。12 套语言各增加 14 项，键与占位符一致。未改授权中间件、组织关系、站点角色、API Key、MCP、采集脚本或回放。没有新依赖、迁移、容器权限、挂载或 CI 改动。只向后端透传七项 OIDC 配置。无必需的前置 PR，基线已有 OAuth 服务端能力，但没有这项外部 IdP 登录。
- **完整度 12/15、测试 6/10**　未配置时不注册插件，部分配置会使后端停止启动。支持本地密码账号显式关联和双方已验证邮箱的匹配。退出仅结束 Rybbit 会话。PR 新增 28 个测试用例，含回环地址模拟 IdP、PGlite 和前端模拟。服务端套件创建精简版 Better Auth，未覆盖完整组织邀请、站点角色、MCP、退出或多进程重启。慢发现测试检查的是 `/api/auth/ok`，不能据此证明密码登录及核心采集可用。
- **维护 7/10、价值 5/5**　便于多产品统一登录。可自建 IdP，不强制依赖 Google 或第三方 CDN。需要访问发现、授权、令牌与密钥端点，头像也可能指向 IdP 外部资源。启动时各工作进程执行发现，主进程另做一次检查。超时封装依赖框架内部 `genericOAuthPendingDiscovery`，10 秒只限制初始化等待，不能保证取消原始请求。没有 ClickHouse、Redis 或事件体积变化。
- **准入与回退**　仅在隔离 IdP 和新测试账号上验证同邮箱关联、发行方切换、退出、本地登录、无网络与受限成员的站点列表和邀请权限。先确认发现链路使用 HTTPS、令牌与备份的保留策略，再考虑集成。回退前确认管理员仍可密码登录，并给仅用 OIDC 的账号安排可行的登录方式。移除提供商配置后重启，不应直接删除账号关联。

### [#1351](https://github.com/rybbit-io/rybbit/pull/1351) · 密码登录的 TOTP 双因素验证

**73 分，保留 `review/pr-1351`。** 需适配登录页和认证策略。独立数据库迁移、恢复流程及 OIDC 联合行为未验证。本轮未应用迁移、编译、运行或部署此 PR。

- **来源与维护**　stijnie2210，2026-11-04 创建，2026-11-18 更新，OPEN → `master`。审查 [bc479f578a4dc5e49596bd85d7936b0204157e41](https://github.com/rybbit-io/rybbit/commit/bc479f578a4dc5e49596bd85d7936b0204157e41)，46 个文件，+7384/−70，含 4803 行 Drizzle 快照。未见维护者批准。作者修复了翻译、交互、可信设备和唯一索引等问题，[明确保留](https://github.com/rybbit-io/rybbit/pull/1351#discussion_r4474363130)管理员重置与首次启用并发时可能需要二次重置的情况。该提交的 [Tests](https://github.com/rybbit-io/rybbit/actions/runs/44249803695) 与 [Docker](https://github.com/rybbit-io/rybbit/actions/runs/44249803698) 上游检查通过，清单发布跳过，Vercel 要求授权。
- **安全与数据 22/30**　`server/src/lib/twoFactor.ts` 使用基线同版 Better Auth 1.7.25，内置插件默认加密 TOTP 密钥和备用码。启用成功时清理既往可信设备，对已开启用户限制邮件验证码登录。重置路由沿用 `systemAdmin` 与 `requireAdmin`，在单个事务中重置目标用户和可信设备记录。日志记录管理员及目标 ID。客户端本地绘制二维码，允许用户复制或下载明文备用码，浏览器终端和备份都要按敏感材料管理。服务端密钥变更后的恢复、管理员核验流程与并发重置结果未验证。
- **质量 12/15、兼容 8/15**　以 `79a42781` 为共同基点，社区基线另有 45 个提交。直接应用还会卡在 `client/package.json`，三方合并模拟仍有 12 个语言文件及登录页冲突。每种语言新增 52 项，键和占位符一致。PR 的登录完成逻辑在 `client/src/app/login/page.tsx` 第 70、107 行仍使用 `router.push`，必须保留基线 [#1352](https://github.com/rybbit-io/rybbit/pull/1352) 在登录后刷新组织状态的整页跳转。
- **完整度 12/15、测试 8/10**　覆盖密码登录、邀请、首次绑定、备用码、30 天可信设备与管理员重置。用户字段默认关闭，插件与路由始终注册，缺少实例级准入控制。加入后不能简单关闭已启用用户的验证。PR 新增 34 个测试，涵盖 PGlite 迁移重跑、单用户唯一性、密码登录、可信设备、MCP OAuth 授权恢复与组件交互。管理员处理器测试直接使用模拟请求，不能代替真实角色回归。没有组织级强制策略。与 #1416 无硬依赖，二者重叠修改登录、邀请和账户页。无密码用户的提示只提到 Google 或 GitHub，OIDC 的二次验证应由 IdP 执行。
- **维护 6/10、价值 5/5**　对公网管理入口有用。锁文件仅新增 [qrcode.react 4.2.0](https://www.npmjs.com/package/qrcode.react/v/4.2.0)，ISC 许可，npm 元数据中该版本于 2024-12-11 发布，核查时仍是 latest，完整性字段与锁文件一致，无安装生命周期脚本。无新外部网络依赖、遥测、Docker 或 CI 变化。逐字段比较 `0024` 和 `0025` 快照，除快照标识外仅新增 `user.twoFactorEnabled` 与 `twoFactor` 表，含用户唯一索引、密钥索引及级联删除。状态开销随用户及可信设备增长，无 ClickHouse、Redis 或采集热路径变化。
- **准入与回退**　在独立 PostgreSQL 上验证迁移重跑、旧用户、管理员与普通成员、组织和站点权限、MCP、恢复码、设备取消信任及并发重置。引入 #1416 时还需单独验证 IdP 与本地账户并存。回退前先完成替代认证和恢复演练，保留数据和匹配的服务端密钥。旧版不执行新验证，不能只换回旧镜像或删除表。

## 回放候选的静态审查

以 `aea6cd97` 为基线，使用每个 PR 的共同祖先到固定 Head 的完整差异。八项的 GitHub Head、远端 `refs/pull/*/head`、本地审查分支及增删行数均核对一致。未执行候选脚本，未接触生产录像或对象存储。分项按安全与数据、质量、兼容、完整、测试、维护、价值排列。

### [#819 点击热图](https://github.com/rybbit-io/rybbit/pull/819) · 42 分，否决

**16 / 8 / 3 / 7 / 0 / 4 / 4**。用户希望知道不同设备的点击位置，界面和采集两端都有实现。当前方案无法保证页面归属和删除语义。GitHub 显示冲突，审查提交与基线各自独有 1 和 888 个提交。对基线执行 `git apply --check` 时，端点导出、侧栏、ClickHouse 初始化、路由和摄入五个文件均不匹配。

- **统计可信度。** `server/src/services/heatmap/clickHeatmapService.ts:69–157` 按站点及会话联表。列表的时间条件写成 `sre.timestamp`，表的别名却是 `src`。三个查询仍读 `session_replay_metadata`，基线摄入已写 `session_replay_metadata_v2`。单纯改表名仍不足以归属每次点击。新点击表没有逐次点击的主机或页面，整段会话共享页面地址，模糊匹配可能混淆相邻路径，根路径又按完整 URL 等于 `/` 比较。网格和总量对越界坐标的处理也不一致。界面传递的通用筛选条件没有完整落到查询。
- **权限与隐私。** SQL 有站点条件并参数化，接口仅返回聚合值。原补丁的两个读取接口使用老版 `publicSite`，并添加私密链接路由，尚未映射到基线 `server/src/api/routes.ts:313,485–487` 的 `replay:read` 与 `replay:delete`。新表按会话保存坐标、时间和屏幕尺寸，固定 30 天 TTL，未接入单条录像和站点删除。保留了原始文字脱敏路径，但无法确认衍生数据满足同一授权、删除和保留规则。页面还残留 `console.info(pagesData)`。
- **开销与国内可用性。** 从 rrweb 增量事件提取单击及双击，不新增采集 SDK，按点击量增加存储。原录像入库与元数据更新之间多一次等待写入，出错会中断后续处理。详情并发运行两次联表聚合，网格上限 10,000 行未限制扫描量。没有历史回填。移动、平板和桌面筛选使用批次尺寸，基线跟踪脚本实际取 `screen.width/height`，没有处理滚动和窗口变化。侧栏在小屏隐藏，预览通过 iframe 请求站点实时页面，国内可用性随站点及其资源变化，脚本渲染或禁止嵌入的页面未验证。
- **再次评审条件。** 先定义逐页归属、去重、权限、可独立关闭的采集方式和衍生数据删除协议，再接入新的 UTC 时间窗口与建表方式。随后在独立 ClickHouse 以模拟点击验证多页、滚动、移动端、权限和资源预算。无新增依赖、锁文件、PostgreSQL 迁移、Redis 操作、Docker 或 CI 变更，无独立开关和新增测试。CodeRabbit 提交了 10 条行内意见，包括参数校验和预览状态。未见人工批准或可复核的 Head 检查结果。未建表、未运行该补丁，当前没有热图数据需要回滚。

### [#1021 S3 兼容录像存储](https://github.com/rybbit-io/rybbit/pull/1021) · 45 分，否决

**14 / 9 / 5 / 8 / 0 / 4 / 5**。NAS 对象存储很有价值，复用了已有 AWS SDK、Smithy 和 zstd。变更涉及存储协议和恢复流程，不能按普通环境变量改造处理。GitHub 显示冲突，审查提交与基线各自独有 1 和 496 个提交。`git apply --check` 在 Compose、文档、摄入、查询和存储服务五项均未通过。与 #819 共改摄入服务，两者没有声明互相依赖。

- **配置与数据边界。** `server/src/services/storage/s3StorageService.ts:29–107` 将 `S3_*` 与老的 `R2_*` 按字段回退，Compose 只给后端传入六项配置。未改客户端、API 权限、镜像权限或宿主机挂载。凭据齐全即自动切换，去除了原 `IS_CLOUD` 判断，没有单独的默认关闭开关。未指定本地端点时存在指向云端的配置路径，初始化日志含端点与桶名，未验证端点脱敏和不同提供商下的完整性校验。未确认这些调整满足原有云端功能边界。
- **写入与读取。** `sessionReplayIngestService.ts:51–88` 先写对象，失败回退 ClickHouse，成功只留键和批次序号，正文为空。索引写入失败后没有配套的孤立对象清理。`sessionReplayQueryService.ts:190–263` 对象读取按 50 个一组并发，失败时跳过该批次，可能返回不完整录像。旧版 JSON、gzip 和 zstd 有解析代码，但对象键不标供应商或桶。切换端点后缺少原桶路由，关闭对象服务后带键行会进入本地 JSON 解析路径。仅撤回配置无法保证旧录像可读。
- **删除与保留。** `s3StorageService.ts:233–249` 和 `sessionReplayQueryService.ts:280–322` 继承了删除对象失败后仍可删除数据库索引的处理方式。ClickHouse TTL 也不会联动清理外部桶。没有持久化重试、对账或同步保留策略。站点和会话参数约束存在，仍无法确认删除结果及可逆性。
- **升级成本。** 基线已在会话预算检查前统一序列化，传入 `string[]`，并将回放元数据升级到 v2。原补丁按 `any[]` 重新序列化，直接替换会与当前调用及 `r2StorageService.test.ts`、`sessionReplayIngestService.test.ts` 的契约不符。未新增依赖、锁文件、安装脚本、工作流、数据库迁移或 Redis 操作。未见人工批准和可复核的 Head CI，作者仅报告旧版类型检查。静态否决后未启动 MinIO 或建立测试桶，未验证访问授权、往返读写、断网降级、混存、生命周期和恢复。未迁移任何对象。后续应在独立桶先验证显式启用、允许停止新写入同时保留旧读取、删除对账和恢复流程。

## 已包含的六项贡献

六项合入提交均通过 `git merge-base --is-ancestor <合入提交> aea6cd97` 核验，并对照了原始差异与当前调用链。历史分数评价当前实现及可见测试证据，只用于判断维护优先级，均不重复移植。它们没有引入包清单、锁文件、构建工作流、容器权限或数据库结构变化。除 #1306 外，当前 GitHub 未返回这六项原 Head 的有效检查结果，不能推断当时测试通过。

| PR 与基线合入提交 | 七维分数 | 总分 | 实现证据和边界 |
|---|---|---:|---|
| [#640](https://github.com/rybbit-io/rybbit/pull/640) · `dcd4a24c` | 27 / 13 / 15 / 13 / 7 / 9 / 5 | 89 | `server/src/analytics-script/config.ts:143` 读取 `data-replay-mask-text-selectors`，`sessionReplay.ts:193–206` 把选择器传给同源提供的 rrweb，默认遮盖输入框。普通文字需要显式指定选择器，不能当作全文脱敏或历史录像清洗。原贡献包含配置解析测试和重新生成的脚本，维护者 goldflag 曾要求重建脚本，作者随后更新。 |
| [#681](https://github.com/rybbit-io/rybbit/pull/681) · `3e3c0220` | 24 / 12 / 15 / 12 / 6 / 8 / 5 | 82 | goldflag 批准。当前 `ReplayCard.tsx:76` 和 `server/src/api/routes.ts:487` 使用 `replay:delete`，路由快照标明 editor 及以上。查询服务按站点和会话删除事件与 v2 元数据，界面有确认框。对象删除为尽力处理，调用结果不能证明桶中对象已经清除。维护时保留新版权限和 v2 表。 |
| [#895](https://github.com/rybbit-io/rybbit/pull/895) · `9934b971` | 28 / 12 / 15 / 11 / 7 / 9 / 4 | 86 | `server/src/api/analytics/getMetric.ts:248,326` 按路径分组并取 `anyHeavy(hostname)`，`Pages.tsx` 优先用该值生成链接，缺失时回退站点域名。`getMetric.test.ts:117` 校验聚合表达式。多个域名的同名路径可能合计，区分时需额外按 hostname 筛选。 |
| [#814](https://github.com/rybbit-io/rybbit/pull/814) · `7575c445` | 28 / 13 / 15 / 14 / 7 / 8 / 5 | 90 | 维护者给出正面评论。当前 `CustomEventsChart.tsx` 与 `server/src/api/routes.ts:368` 的 `events/time-series` 实现趋势图，复用 `events:read`。`getEventBucketed.ts` 按站点、时间、筛选条件选择 1 至 10 个热门事件，再按时间桶统计次数。两次读取事件表，长窗口仍有成本。`getEvents.test.ts` 包含筛选测试。该值不等于独立用户数或留存。 |
| [#975](https://github.com/rybbit-io/rybbit/pull/975) · `3c8c2bd2` | 28 / 13 / 15 / 13 / 6 / 9 / 5 | 89 | `server/src/analytics-script/botSignals.ts:68,132,172` 识别 Android WebView 时不叠加缺少 Chrome 对象和插件的两项分值，其他信号仍生效。包含源文件和脚本产物改动，原 PR 无专项用例。基线有服务端 WebView 分类测试，未做微信或国内 Android 实机验证。 |
| [#1306](https://github.com/rybbit-io/rybbit/pull/1306) · `e6b9f41d` | 29 / 15 / 15 / 14 / 6 / 10 / 4 | 93 | `server/src/api/analytics/goals/getGoals.ts:168` 转换总数为数字，与 `server/src/mcp/tools/goals.ts` 的 `meta.total` 类型一致。沿用 `goals:read` 和站点约束，未增加写权限。基线 MCP 测试包含工具列表和角色拒绝场景，原提交没有为总数转换新增测试。历史状态为 CodeRabbit 成功、Vercel 授权检查失败。 |

## 已包含的其他六项贡献

### 渠道与错误追踪的历史贡献

三项都已经合入上游 `master`。分别核对了原始 PR 差异、上游合入差异与 `aea6cd97` 的现实现。三组 `git patch-id --stable` 各自一致，`git merge-base --is-ancestor` 也确认三个合入提交均为基线祖先。均没有新增依赖、迁移、容器权限、第三方外发地址或授权机制。下列评分衡量现有能力，避免重复应用旧补丁。分项依次为安全、质量、兼容、完整性、测试、维护、价值。

#### [#1102](https://github.com/rybbit-io/rybbit/pull/1102) 自定义 UTM 渠道回退 · 95 分

- 上游合入 `9597d068`。CodeRabbit 要求覆盖仅传 campaign 和站内来源的情况，作者末次提交已补齐条件和断言。[Docker Publish](https://github.com/rybbit-io/rybbit/actions/runs/30766024504) 四项构建成功，清单发布跳过。未见维护者独立书面评语。
- `server/src/services/tracker/pageviewQueue.ts` 在事件入库时调用 `getChannel.ts`。若更具体的规则均未命中，带有自定义 source、medium 或 campaign 且非站内引荐的访问回退到 Referral。仅传 campaign 时不会再被过早判为 Direct。无来源且无 UTM 时仍为 Direct。该规则不回填历史数据，也不能自动将微信、B 站等每个平台细分成独立渠道，仍要保留准确的 `utm_source`。
- 30 / 14 / 15 / 14 / 8 / 9 / 5。仅新增条件判断，沿用既有字段与站点边界。原 PR 附三组用例，当前 `getChannel.test.ts` 继续覆盖并扩展了付费意图与域名识别。后续 #1278 已调整分类器，重放旧文件会损失后续规则。

#### [#529](https://github.com/rybbit-io/rybbit/pull/529) 手动上报 JavaScript 异常 · 83 分

- 上游合入 `c8119816`。作者报告在 Unity WebGL 暂存环境使用，维护者关注了结果。机器人曾建议改正文档描述并补异常处理。未查到该头提交的历史 Actions 作业，无法据此宣称原 PR 测试通过。
- `server/src/analytics-script/index.ts` 和 `types.ts` 暴露手动错误 API，默认命名空间为 `window.rybbit.error(error, properties)`。原补丁还更新了文档和两个浏览器发行文件。对压缩脚本静态展开后可见随附的 Web Vitals 监听变化及旧构建产物缺少退出追踪时的空方法。当前源码和 `server/public/script-full.js` 已有正常入口和退出追踪时的空实现，应沿用新版本。
- 25 / 12 / 15 / 13 / 6 / 7 / 5。当前 `tracking.ts` 复用既有错误事件通道，过滤明确的第三方来源并对相同错误按 60 秒去重。现有 `tracking.test.ts` 有同源和第三方来源用例。自动监听开关与业务主动调用须分开判断。消息、堆栈和自定义上下文均可能含敏感内容，调用前只应选择必要的非敏感字段。该 API 不提供后端异常接入和 Source Map 还原。

#### [#505](https://github.com/rybbit-io/rybbit/pull/505) 会话时间线中的错误详情 · 86 分

- 上游合入 `b6f7eb37`，维护者 goldflag 已批准。原变更覆盖会话响应类型、错误页用户链接、会话卡片、时间线以及 ClickHouse 聚合。机器人建议检查站点路由参数，未查到该头提交的历史 Actions 作业。
- 当前 `server/src/api/analytics/sessions/sessionQuery.ts` 在站点和时间范围内分别统计 pageview、custom_event、error。复用原聚合扫描，不新增表或事件字段。`client/src/components/Sessions/SessionDetails/PageviewItem.tsx` 对错误单独渲染消息和堆栈，`errors/components/ErrorDetails.tsx` 使用编码后的用户标识生成站内链接。会话、用户和错误接口仍分别沿用 `sessions:read`、`users:read` 与 `analytics:read`，遵循已有分享规则。
- 26 / 13 / 15 / 14 / 6 / 8 / 4。保留现有实现。原 PR 缺少专门的自动回归，时间线公开分享前仍需审查错误内容。展示原始堆栈不等于排障平台具备版本关联、告警和异常归并。

### [#1240](https://github.com/rybbit-io/rybbit/pull/1240) · A/B 实验的跨会话转化

**88 分，基线已含。** stijnie2210，2026-09-28 创建，2026-11-01 更新并合入 `master`。原始 [37d75e5e32ad055b76f458b109e9bd2b5c786159](https://github.com/rybbit-io/rybbit/commit/37d75e5e32ad055b76f458b109e9bd2b5c786159)，53 个文件，+3088/−413。合入提交 `ee99b0a5` 是基线的祖先。讨论涉及分流、时间精度、事务锁和作用域，作者已修订，未见独立维护者的正式批准记录。

- **完整度 13/15、价值 5/5**　`server/src/api/experiments/getExperimentResults.ts:23,127–201,269–308` 在同站点和时间窗内，取会话内非空 `visitor_id`，缺失时退回 `session_id`。按该单位首次曝光的变体归组，首次曝光后或同时达到主目标可计一次转化，即使发生在后续会话。整组无曝光时在满足条件的情况下回退到开关分配记录。只关联一个 `primaryGoal`，无跨设备账号合并保证。界面统计建议要求有效组各满 100 个单位、总转化至少 10 次，分配比例不一致时还要核查当前开关配置及中途变更。
- **安全与数据 26/30、质量 13/15**　`analytics-script/{config,tracking}.ts` 在启用 Feature Flags 后使用本地存储并上报访客标识，服务端限长 64。需明确持久标识的告知与保留期限。时间序列复用 `experiments:read`。创建和更新按站点限定记录，实际联动开关时额外检查令牌的 `flags:write`，事务、行锁和版本条件保护状态。暂停或发布会改变关联开关的实际投放，建议实验独占开关，事先保存投放规则。发布后不能重开原实验。
- **兼容 15/15、测试 8/10、维护 8/10**　`server/src/db/clickhouse/schema/core.ts:33,155` 为旧表及新表提供空字符串默认列。无 PostgreSQL 迁移。访客聚合、精确去重和跨会话关联增加 ClickHouse 开销，时间序列最多展示 366 天，查询可能覆盖更长周期。旧采集端或本地存储受限时，跨会话关联可能不完整。仅 shared 增加开发依赖 Vitest 3.2.4 和测试入口。既有测试覆盖 SQL 构造、统计、采集与 PGlite 并发处理。[上游 Server 成功、Client 失败](https://github.com/rybbit-io/rybbit/actions/runs/41261988012)，[四项镜像构建成功](https://github.com/rybbit-io/rybbit/actions/runs/41261988033)。历史检查无法证明当前环境下跨会话结果、角色和存量数据均正确。

### [#925](https://github.com/rybbit-io/rybbit/pull/925) · 事件和漏斗步骤中的用户资料

**83 分，基线已含。** lukyrys，2026-02-28 创建，2026-03-10 更新并合入 `master`。原始 [1522c46bbd27137e23d050faf94b0eb515aa3564](https://github.com/rybbit-io/rybbit/commit/1522c46bbd27137e23d050faf94b0eb515aa3564)，5 个文件，+13/−7。合入提交 `4194c97c` 是基线的祖先。仅见机器人审阅，历史检查列表为空，原补丁无新增测试。

- **安全与数据 23/30、质量 14/15、兼容 15/15**　`server/src/api/analytics/events/getEvents.ts:283,287` 和 `funnels/getFunnelStepSessions.ts:149,243` 调用 `utils/utils.ts:71` 的 `enrichWithTraits`。按站点及去重后的已识别 ID 批量查询 PostgreSQL，避免逐行读取。返回的资料可能含个人信息，`routes.ts:367,393` 对已开放分享的站点也允许读取。真实资料接入前须以测试身份核实分享页可见字段，默认保持站点私有、只收集必需属性。
- **完整度 13/15、测试 5/10、维护 9/10、价值 4/5**　`EventRow.tsx` 和 `EventDetailsSheet.tsx` 可以显示资料。沿用原有标识，未改变步骤序列、存储表、依赖或外部请求。新增开销是一次批量读取与响应体增长。原补丁没有覆盖分享、匿名资料和分页。回退时可停用资料展示及补充查询，保留原始事件和用户资料。
- **普通漏斗**　基线 `getFunnel.ts:63,80`、`getFunnelStepSessions.ts:84,100` 与 `getFunnelSummaries.ts:136` 仍按 `session_id` 聚合。即使列表显示同一用户，跨会话完成的两个步骤也不能串成一次普通漏斗转化。
- **跨设备身份**　站点在多台设备上主动调用 `identify()` 并传相同稳定标识，`users/getUsers.ts:168` 可经 `utils/effectiveUserId.ts:25` 合并已识别事件。匿名数据回退到 `user_id`，首次识别前的事件还涉及异步回填。不能据此推断全部匿名流量可跨端去重或多站点已建统一身份，也不会改变 #1240 的实验归组键。

### [#800](https://github.com/rybbit-io/rybbit/pull/800) · 漏斗及目标的 URL 参数过滤

**86 分，基线已含。** stijnie2210，2026-01-07 创建，2026-01-16 更新并合入 `master`。原始 [b846a292582e76d092d2adb73b0bc5497357d86d](https://github.com/rybbit-io/rybbit/commit/b846a292582e76d092d2adb73b0bc5497357d86d)，13 个文件，+472/−157。合入提交 `46139f98` 是基线的祖先。仅见机器人审阅，历史检查列表为空。

- **安全与数据 26/30、质量 12/15、兼容 15/15**　基线将早期重复的查询逻辑统一至 `server/src/api/analytics/utils/eventConditions.ts:34–85`。漏斗与目标都经类型检查和标量转义生成条件，沿用按站点的读写权限。页面逐一匹配 `url_parameters`，自定义事件匹配 `props`，同一目标的多个属性须同时满足。旧 `eventPropertyKey/Value` 仍可读取。仅应采集批准的非敏感参数，配置中避免写入令牌、邮箱或完整支付参数。
- **完整度 14/15、测试 6/10、维护 8/10、价值 5/5**　前端 `FunnelForm.tsx` 与 `goals/utils/goalForm.ts` 使用 `propertyFilters`，适合渠道及套餐筛选。关闭参数采集后不能补出缺失的历史值。多条件会增加 Map 查询或 JSON 解析成本。原 PR 没有测试，当前有 `funnelSteps.test.ts`、`goalConditions.test.ts` 等，真实 URL 编码、空参数和不同字段类型仍须回归。原变更使用既有 JSON 配置，无新增迁移、依赖或外部服务。若退到更早的版本，应先保存多条件定义，以免报表在旧逻辑下忽略筛选。
