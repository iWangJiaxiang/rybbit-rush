# 配置与功能边界

## 功能如何启停

| 功能 | 默认与本次设置 | 如何关闭 |
|---|---|---|
| [跨会话漏斗](CROSS-SESSION-FUNNELS.md) | 各漏斗默认按会话。选择已识别用户后默认 7 天，可设为 1 分钟至 365 天 | 编辑漏斗，统计口径改回会话并保存 |
| 管理页统计 | 沿用自托管分支。只有系统管理员可以读取 | 无运行期开关。按[回滚指南](ROLLBACK.md)撤回 #1423 会恢复缺表问题 |
| 应用归因和整日日期平移 | 原入口内生效 | 按提交回退。不需要额外服务 |
| 会话回放 | 站点设置 `sessionReplay`。模拟写作工具开启，其他五站关闭 | 在对应站点设置关闭新录制。不会自动清除旧录像 |
| 回放脚本注释及首屏修正 | 同现有播放器 | 分别回退 #1431 或本地首屏修复 |
| 模拟实验 | 每站新建一个 `preview_pricing`，两组各 50%，关联一个运行中的购买实验 | 在模拟站点暂停实验，再确认关联开关的投放状态。实验状态可联动开关 |
| Web Vitals、Pages/Bots 新入口、GSC、热图、S3、OIDC、TOTP | 未集成候选实现。保留基线版本和授权规则 | 没有注册任何虚构的 `ENABLE_*` 变量。仅设置同名环境变量不会提供这些能力 |

五个补丁均为既有逻辑修正，增加开关会长期保留两套有不同统计口径的实现。逐项回滚方式见[回滚指南](ROLLBACK.md)。没有新增常驻进程、第三方集成、采集字段或数据库迁移。

## 仅供体验环境

配置模板为 [`.env.preview.example`](../../.env.preview.example)。所有示例密钥为空，使用 `./preview/compose init` 一次性生成独立 64 位十六进制值。生成文件权限 0600，包装脚本拒绝未初始化的口令。不将其合入普通 `.env`。

| 变量 | 初始值 | 作用 |
|---|---|---|
| `DOMAIN_NAME`、`BASE_URL` | `localhost`、`http://localhost:17421` | 体验入口和身份验证来源。只允许本机访问 |
| `DISABLE_SIGNUP` | 首次为 `false`，本次已改为 `true` | 首次通过正常注册创建模拟管理员，建好两账号后关闭新注册 |
| `DISABLE_TELEMETRY` | `true` | 后端明确关闭遥测，网关限制浏览器外部资源 |
| `LITE_DASHBOARD`、`CLUSTER_WORKERS` | `false`、`1` | 完整仪表板，单个后端工作进程 |
| `POSTGRES_USER`、`POSTGRES_DB`、`CLICKHOUSE_DB` | `preview`、`rybbit_preview`、`rybbit_preview` | 仅供独立卷。两个数据库同名，分属不同数据库服务 |
| `MAPBOX_TOKEN`、`OPENROUTER_API_KEY`、`OPENROUTER_MODEL` | 空 | 不接入外部地图或模型服务 |
| `BETTER_AUTH_SECRET`、`POSTGRES_PASSWORD`、`CLICKHOUSE_PASSWORD`、`CLICKHOUSE_QUERY_PASSWORD`、`REDIS_PASSWORD` | 各自独立生成 | 原有服务端变量。保留已有卷时也要保留对应生成文件 |
| `PREVIEW_ADMIN_PASSWORD`、`PREVIEW_MEMBER_PASSWORD` | 各自独立生成 | 仅供本地建号和验收脚本使用，不注入客户端、API 容器或镜像 |

[体验覆盖文件](../../docker-compose.preview.yml)只在该项目内指定 `CLOUD=false` 和同源前端构建参数，保留所有自托管限制。内网使用独立的 Docker 服务名。不要将这些值用于公网服务。
