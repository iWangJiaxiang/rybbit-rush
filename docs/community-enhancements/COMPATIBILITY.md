# 版本与兼容性

核对时间为 2026-12-27 UTC。最初工作区干净。读取了根目录 README、CONTRIBUTE、COMMUNITY、LICENSE、前后端 AGENTS、环境模板、Compose、镜像构建文件和相关文档。保留社区的 CI 和镜像选择，未修改现有稳定分支及远程服务。

| 对象 | 已核实版本 | 用途 |
|---|---|---|
| [上游最新稳定版 v2.10.0](https://github.com/rybbit-io/rybbit/releases/tag/v2.10.0) | `333fd111385d265c6cc7784b97a0aa3aa3e39f45` | Release 发布于 2026-12-01 16:42:20 UTC |
| `upstream/master`、`origin/master` | `17844aae6586c70630b0f499bb3b057c8b475fa0` | 相对版本标签仅增加文档站 #1425 |
| 本地 `main`、首轮起点 | `aea6cd97f61199845e177c3a72d50fd6fd3e3ec7` | 另有社区构建、镜像引用和说明。与标签对比 `client`、`server`、`shared` 无差异。原仓库无本地 main，本轮创建同点稳定引用 |
| `community`、`origin/community`、`origin/enhanced` | `730b1af78478745f07d7a10f3bcd52634f9a75cd` | 首批构建发布版 |
| 本地 `enhanced` | 漏斗基线 `d67a7430`，第二轮 `19342eec`，第三轮 `2e26defe` | [九项新适配](ROUND3.md)包含 PostgreSQL 0025。与云端服务、旧版镜像和存量对象的兼容性需分别核对 |
| NAS 实际运行版本 | **未验证** | 未访问设备。仓库和本地基线镜像的版本不能证明当前生产运行的摘要 |

## 实际差异

- 首先从独立卷启动社区镜像，镜像修订标签均为 `aea6cd97`。确认自托管缺少 `hourly_events_by_site_mv_target`，管理员站点列表返回 500。之后才引入 #1423。未新增缺失的云端表。支持原事件数据，仍需按 NAS 数据量测试跨站 30 天扫描。组织列表有单独的降级逻辑，组织指标未纳入此修复。
- #1417、#1420 只影响后续入库渠道，旧报表和新报表可能存在分类断点。此前 #1102 的自定义 UTM 回退仍生效。两个 PR 不强依赖，但共用渠道测试文件，按顺序复核。
- #1431 只影响源映射注释。运行期播放器、rrweb 事件、ClickHouse v2 回放元数据和删除策略不变。回放初次渲染的单独兼容修正使用 `client/src/components/ui/hooks/useMediaQuery.ts`。没有增加包或改变 CSS 断点。
- #1428 保留现有 URL、时区和带时分区间接口。修正整日区间切换。对于原先按重叠日期人工拼接的分析，请重新核对边界日。
- 五个补丁都不需要 PostgreSQL Migration、ClickHouse DDL、Redis 键变更、数据修复、额外后台任务或新配置开关。没有修改现有服务端权限、组织模型、脚本采集格式或对外 API 契约。

## 统计能力的边界

| 能力 | 实际键与实现 | 本轮核实 |
|---|---|---|
| A/B 跨会话 | [实验结果](../../server/src/api/experiments/getExperimentResults.ts)以站内访客 `visitor_id` 为单位，缺失时回退会话。首个曝光后的目标可在后续会话计一次 | 写作站点 976 个实验单位、105 次转化。37 人在后续会话购买 |
| 默认会话漏斗 | [普通漏斗](../../server/src/api/analytics/funnels/getFunnel.ts)按 `session_id` 完成有序步骤。#925 增加资料展示 | 同站同窗口按曝光、购买两个事件分析，976 次曝光会话中 68 次在会话内购买。另一个从首页开始的漏斗可计回访购买 |
| [跨会话漏斗](CROSS-SESSION-FUNNELS.md) | 仅用站点内非空的 `identified_user_id`，从首次合格入口计算期限 | 494 位已识别用户中，7 天内有 100 人购买，30 天内有 105 人购买 |
| 跨设备与跨产品 | [用户表达式](../../server/src/api/analytics/utils/effectiveUserId.ts)优先用站点主动传入的 `identified_user_id`，空值回退设备 `user_id`。Rollup 逐站求和 | 用编译后的表达式和 ClickHouse VALUES 验证。两设备同账号加两匿名设备为 3 人，另一站同账号单列 1 人。没有验证两台真机的 identify、匿名历史回填或账号迁移 |

## 第二轮行为差异

- 站内首次访问取仍保留的事件，按日期、维度选人后显示。新用户判定依旧使用 90 天回看。若按首访排序，数据库需在分页前计算全部合格身份的首访。详情为空仍沿用原先的 404 及别名逻辑。
- `live-user-count` 省略 `minutes` 时取 5，传值需为正 Int32。空结果返回零。新事件的来源、Windows 版本及残缺字符清理不回写旧记录。
- 浏览器脚本识别已有可选 `stopRecording` 字段。明确禁用、超限或不应记录时，当前页面停止上传。历史脚本仍由后端拒收，单页应用重新载入后再决定是否录制。配置暂时不可读时只跳过该批。
- 自定义 Redis 和 ClickHouse 账号仅在提供配置后启用。账号、TLS、回退和默认值见[配置说明](FEATURE-FLAGS.md)。没有新增迁移或生产依赖。

## 环境限制

运行在 Linux amd64，Node.js 24，pnpm 10.33.0，PostgreSQL 17.4、ClickHouse 26.3.62.3、Redis 8.6.4-alpine、Caddy 2.11.9。体验覆盖依赖 Compose 的 `!reset` 及 `!override`。不沿用宿主服务端口，不启动额外公网入口。中国大陆网络、ARM64、现有 NAS 卷升级、生产反代、TLS 和大流量压力测试未验证。现有包管理及字体构建仍涉及外部网络。
