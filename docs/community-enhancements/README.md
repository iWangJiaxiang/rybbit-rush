# Rybbit Enhanced

**本地增强版 · 第三轮**　应用 `2e26defe` 已在隔离环境运行。新增 [9 项适配及启停说明](ROUND3.md)，包括 OIDC、TOTP、代理定位、PostgreSQL TLS、热力图、S3 回放、Web Vitals、Pages、Bots 和 Search Console。4,876 项测试通过。未推送、发布或部署到生产。

在 [工作区预览](http://localhost:17421/login)选择「[模拟] AI 写作工具」，查看[点击热力图](screenshots/round3-heatmap.png)、[性能](screenshots/round3-performance.png)、[页面](screenshots/round3-pages.png)和[机器人](screenshots/round3-bots.png)。其他外部集成及认证开关默认关闭。升级前先读 [0025、登录和历史录像回退说明](ROLLBACK.md)。

**历史基线 · 第二轮**　应用版本 `19342eec`。当时已复核 [88 个开放 PR](OPEN-PRS.md)。第三轮沿用同一批固定来源，合计已采纳 37 项，等效覆盖 9 项，仍实验 4 项，暂缓 38 项。

**2026-12-27 · Rybbit 2.10.0**　增强版首批 5 个社区补丁和回放首屏修复已随 `730b1af7` 合入 `community`，[构建与发布](https://github.com/iWangJiaxiang/rybbit-rush/actions/runs/52095673531)通过。前后端 GHCR 镜像均支持 Linux amd64 和 arm64。新增的[跨会话漏斗](CROSS-SESSION-FUNNELS.md)在 `enhanced` 单独开发。

![六个模拟站点的汇总页](screenshots/rollup.png)

**首批补丁验证**　分套件 4,613 项通过，类型检查、生产构建和本地 amd64 镜像通过。默认四并发下遇到超时，后端降低并发后整套通过。干净检出的 lint 返回成功但规则为空。详情见[测试报告](TEST-REPORT.md)。体验版已经运行，不代表已在生产环境验证。

## 先体验什么

服务位于本次云工作区的 `http://localhost:17421/login`，只监听回环地址。从自己的电脑访问需先建立私有端口转发，连接方式与临时测试账号信息单独交付。自行在新机器运行请看[部署说明](DEPLOYMENT.md)。本次数据时间为 2026-11-28 至 2026-12-27，日历走到之后的日期时请选择这个区间。

- 用管理员打开[站点管理截图](screenshots/admin.png)对应的 `/admin?tab=sites`，核对 24 小时和 30 天的全部事件。再用观察员浏览，应该只见写作工具站点。
- 在写作站点[主面板](screenshots/dates-utm.png)的 UTM 页签查看微信、B 站、小红书、知乎及百度。切换 12 月 8–14 日，前一段应是 1–7 日。用本机互动页验证 ChatGPT 付费与 Gmail 来源。
- 查看[两种漏斗对比](screenshots/funnel-scopes.png)。用相同的曝光和购买步骤，单会话漏斗计入 68 次购买，30 天内跨会话漏斗计入 105 位付费用户。[实验](screenshots/ab.png)另按实验单位统计。
- 打开[仪表板](screenshots/dashboard.png)查看 AI 任务成功、失败与额度消耗。在 `/3/replay` 选择 12 月 27 日，播放[写作工具模拟录像](screenshots/play-1560.png)，已核对[窄屏显示](screenshots/play-390.png)和实际文字变化。

### 第二轮体验入口

- 页脚切换到 [繁體中文](screenshots/round2-zh-tw.png)，在 `/3/funnels` 查看两种漏斗。浏览器繁体区域会自动选择繁中，手动选择优先。
- 打开 [SQL 查询](screenshots/round2-query.png)，用 Ctrl / ⌘ + Enter 执行只读查询。停止等待会中止客户端请求，已发出的服务器查询仍可能继续。切换站点清空草稿与结果。
- 在 [目标](screenshots/round2-goals.png) 中展开购买会员，选择 Main，保留日期并带入 purchase 过滤。在 `/3/users` 选 2026 年 12 月 23 至 26 日，首次访问可早于本期，会话统计仍属于本期。
- [站点下拉内的组织切换](screenshots/round2-organizations.png)仅在有多个组织且具备站点角色时出现。截图使用一次性空组织，体验账号已恢复为单组织。
- [回放](screenshots/round2-session-replay.png)仍使用 v2 存储。录制被明确拒绝时本页停止发送。设置含义和其他改动见[配置](FEATURE-FLAGS.md)与[逐项记录](OPEN-PRS.md)。

## 首轮取舍

| 结果 | PR | 依据 |
|---|---|---|
| 合入 5 项 | #1423、#1417、#1420、#1431、#1428 | 管理统计、应用归因、回放脚本和日期修正。没有新增数据库迁移、付费服务或第三方依赖 |
| 实验 2 项 | #1416、#1351 | 保留原始分支，身份绑定、恢复和迁移验证不足 |
| 暂不采用 5 项 | #1104、#1105、#1176、#819、#1021 | 保留商业版本边界，避免未验证的身份联动、衍生数据清理与存储回退风险 |
| 已包含 12 项 | #1240、#925、#800、#1102、#529、#505、#640、#681、#895、#814、#975、#1306 | 核对原始差异和基线祖先，不重复合入 |

首轮共正式审查 24 个 PR。更广范围的 PR、Issue、Discussion、Fork 和外部工具检索仅记作调研。所有新贡献按来源 SHA 固定，不能把上游待批准的 CI 记作通过。

## 维护索引

| 想查看 | 入口 |
|---|---|
| 来源、评审、分数、风险、验证与决定 | [全部开放 PR](OPEN-PRS.md) · [首轮 24 项](PR-REVIEW.md) |
| 权限、密钥、依赖、数据保护及投产条件 | [安全核验](SECURITY-REVIEW.md) |
| 版本、数据兼容和三种用户统计口径 | [兼容性](COMPATIBILITY.md) |
| 逐项本地提交及是否需要适配 | [变更记录](CHANGELOG.md) |
| 已启用的功能、变量与默认值 | [配置](FEATURE-FLAGS.md) |
| 构建、测试、故障、复测及截图 | [验收报告](TEST-REPORT.md) |
| 启动、模拟用户、站点、数据和互动页面 | [部署](DEPLOYMENT.md) |
| 单项撤回、整版退回、停止或清理 | [回滚](ROLLBACK.md) |
| 判断官方是否已接管、消除重复和更新稳定版 | [上游同步](UPSTREAM-SYNC.md) |
| PostHog 差距、社区成果与开发顺序 | [路线图](ROADMAP.md) |

[跨会话漏斗使用说明](CROSS-SESSION-FUNNELS.md)包含时间窗口、筛选归因、接口示例及回退方式。
