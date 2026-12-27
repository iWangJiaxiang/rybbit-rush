# 配置与功能边界

[第三轮配置表](ROUND3.md)列出全部参数、关闭方式、凭据依赖和限制。前端通过 `/api/config` 获取公开功能状态，不传输后端凭据。示例见 [server/.env.example](../../server/.env.example)，容器部署可单独传入 [增强版叠加文件](../../docker-compose.enhanced.yml)。

## 功能如何启停

| 功能 | 默认与本次设置 | 如何关闭 |
|---|---|---|
| [跨会话漏斗](CROSS-SESSION-FUNNELS.md) | 各漏斗默认按会话。选择已识别用户后默认 7 天，可设为 1 分钟至 365 天 | 编辑漏斗，统计口径改回会话并保存 |
| 管理页统计 | 沿用自托管分支。只有系统管理员可以读取 | 无运行期开关。按[回滚指南](ROLLBACK.md)撤回 #1423 会恢复缺表问题 |
| 应用归因和整日日期平移 | 原入口内生效 | 按提交回退。不需要额外服务 |
| 会话回放 | 站点设置 `sessionReplay`。模拟写作工具开启，其他五站关闭 | 在对应站点设置关闭新录制。不会自动清除旧录像 |
| 回放脚本注释及首屏修正 | 同现有播放器 | 分别回退 #1431 或本地首屏修复 |
| 模拟实验 | 每站新建一个 `preview_pricing`，两组各 50%，关联一个运行中的购买实验 | 在模拟站点暂停实验，再确认关联开关的投放状态。实验状态可联动开关 |
| Web Vitals、Pages、Bots、点击热图 | 默认关闭，独立预览开启四个入口 | 关闭对应的 `ENABLE_*`。网页指标采集另由站点开关控制 |
| GSC、S3、OIDC、TOTP、代理定位、PostgreSQL TLS | 默认和预览均关闭 | [按各自的关闭流程操作](ROUND3.md)，保留 TOTP 验证能力及历史 S3 读删凭据 |

首轮五个补丁均为既有逻辑修正，增加开关会长期保留两套有不同统计口径的实现。逐项回滚方式见[回滚指南](ROLLBACK.md)。没有新增常驻进程、第三方集成、采集字段或数据库迁移。

## 第二轮自托管配置

可选配置传入 backend，Compose 用户在本地覆盖文件设置 `services.backend.environment`。基础 Compose 不会自动传入所有同名环境变量。连接密钥只在私有环境中提供，重建应用容器前确认镜像包含本轮代码。

| 变量 | 缺省值 | 用途与恢复 |
|---|---|---|
| `CLICKHOUSE_USER` | `default` | 已有变量现供后端写入使用。配置前准备账号，确保数据库服务与后端一致。保留单独的 `CLICKHOUSE_QUERY_USER`，默认 `rybbit_query`。显式选择写账号时连接 URL 不能含凭据。恢复时两端一起还原 |
| `REDIS_USERNAME` | 未设 | 可选 ACL 用户，搭配 `REDIS_PASSWORD`。删除用户名即使用默认账号 |
| `REDIS_TLS` | 未设 | `true` 启用并验证证书。私有 CA 通过容器中的 `NODE_EXTRA_CA_CERTS` 指定。内置 Redis 没有配置 TLS，不应单方面开启 |
| `ALLOW_OPAQUE_TRACKING_ORIGIN` | `false` | 仅为发出 `Origin: null` 的沙箱像素开放 `POST /api/track` 及其预检，限 Content-Type，不允许浏览器携带跨域凭据。不能据此确认请求方身份 |
| `PAGEVIEW_QUEUE_MAX_RETRIES` | `0` | 仅接受 1、2、3，分别限定最多重试次数。限建连阶段被拒，等待 1、2、4 秒。超时、连接重置或服务端响应均不重试。设置为 0 关闭 |
| `DISABLE_SIGNUP` | 沿用部署设置，预览为 `true` | 登录页仅在后端明确允许注册时显示入口，服务端仍负责实际授权 |

繁中沿用语言选择和 `NEXT_LOCALE`。组织切换、目标入口、首访显示与查询反馈复用原权限和页面，不需要新服务。未启用上述新外部连接或可选行为。安装脚本发现已存在的 `.env` 或该名称的符号链接时停止，不引入强制覆盖选项。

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
