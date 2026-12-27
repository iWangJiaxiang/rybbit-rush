# 第三轮 · 自托管分析、身份和存储

本轮在 Rybbit 2.10.0 的本地 `enhanced` 分支上接续 `095c3374`。9 个上游 PR 均已适配，应用提交截至 `2e26defe`。`master` 保持上游镜像，`community` 和远端增强分支均未改动。生产模板、发布工作流和 GHCR 镜像未变。

## 在模拟站点体验

在[工作区预览](http://localhost:17421/login)登录后选择「[模拟] AI 写作工具」。页面和性能使用普通事件，爬虫取拦截记录，回放的点击不会单独写入新表。管理员与受限观察员可以查看写作站。观察员不能读取其他五站的报表。

| 入口 | 可验证的行为 |
|---|---|
| [页面](screenshots/round3-pages.png) · `/3/pages` | 查看页面排行、浏览量和停留时间。按站点与日期过滤，切到没有事件的日期会显示空数据。 |
| [机器人](screenshots/round3-bots.png) · `/3/bots` | 选择最近 30 天，查看 6 种模拟爬虫。预览单独写入 720 条带 `preview-bot-` 前缀的拦截记录。AI 爬虫、智能体访问与正常人的页面浏览分别计算。 |
| [性能](screenshots/round3-performance.png) · `/3/performance` | 查看 LCP、CLS、INP、FCP、TTFB 及 P75。站点设置 → 追踪 → 网页指标控制以后是否采集，关闭后仍可查历史数据。 |
| [点击热力图](screenshots/round3-heatmap.png) · `/3/replay` | 选 2026-12-27，最短时长可调为 0 秒。点击「点击热力图」，选择 `localhost:17421/interaction.html`，在桌面、平板、[移动设备](screenshots/round3-heatmap-mobile.png)之间切换。按下或移动到图中可读出该区域点击数。 |

需要新增录像时，用测试浏览器打开 [本地写作页](http://localhost:17421/interaction.html?site=3)，多次点击「生成示例摘要」，停留至少 35 秒再离开。只使用模拟输入。每次演示后确认测试站点的机器人拦截和网页指标开关已恢复。

## 运行和配置

从增强版同一提交构建前后端。`server/.env.example` 列出参数。直接运行后端时用服务端环境变量。使用 Docker 时可叠加仓库根目录的 [docker-compose.enhanced.yml](../../docker-compose.enhanced.yml)，只把明确列出的参数传给后端。普通启动不加载该文件。先在隔离实例运行，使用自己的测试数据库和未被占用的端口。

```bash
# .env 为该独立实例的基础配置。额外参数放在仅所有者可读、已忽略的 .env.enhanced.local。
docker compose --env-file .env --env-file .env.enhanced.local \
  -f docker-compose.yml -f docker-compose.enhanced.yml config -q
```

在该实例中确认前后端镜像均为本地增强版，再用同一组参数创建服务。修改环境变量后要重新创建对应服务。仅重启不会刷新 Compose 的环境。对已部署的工作区演示容器请用[预览启停步骤](DEPLOYMENT.md)，当前增量更新保留在容器写入层。

| 变量 | 默认 | 作用与关闭方式 |
|---|---|---|
| `ENABLE_WEB_VITALS` | false | 显示网页指标开关及性能导航。移动应用不展示。站点级 `webVitals` 仍决定是否采集。停采时先关站点开关。 |
| `ENABLE_PAGES`、`ENABLE_BOTS` | 各 false | 分别控制侧栏与命令面板入口，保持已有报表接口及权限。Bots 报表读取 `bot_events`，未启用拦截时的观察表不并入该口径。 |
| `ENABLE_HEATMAPS` | false | 自托管站开启回放后，有 `replay:read` 的登录用户可分析。关闭后不再提供图表，无派生数据需要删除。 |
| `ENABLE_GSC` | false | 自托管 Google Search Console 需要主动开启并配置完整。关闭时不注册联网路由，仍可由有权用户执行本地断开。 |
| `ENABLE_OIDC` | false | 允许使用一个自托管身份提供商。关停之前，先给只用 SSO 的账号安排其他登录方式。 |
| `ENABLE_TOTP` | false | 开放验证器绑定。关闭后已绑定账号继续验证，仍可使用恢复码并管理绑定。 |
| `CLOUDFLARE_GEO_TRUSTED_PROXIES` | 空 | 受信任的后端直连 IP 或 CIDR，逗号分隔。清空恢复 GeoLite2。 |
| `POSTGRES_SSL`、`POSTGRES_SSL_CA` | false、空 | 业务、认证与 Drizzle 共用证书校验。自签环境传可信 CA 的 PEM，允许单行字面量 `\n`。不提供忽略校验开关。 |
| `ENABLE_S3_REPLAY_STORAGE` | false | 只控制自托管新写入。停止写入后仍须保留历史目标与凭据。 |

### 身份与数据库

1. 先用本地密码建立初始管理员并验证备用登录。备份 PostgreSQL 和 `BETTER_AUTH_SECRET`。启动时原有 Drizzle 流程会应用 [0025](../../server/drizzle/0025_two_factor.sql)，新增 `user.twoFactorEnabled` 和 `twoFactor` 表、唯一索引及级联外键。即使未开放绑定也需要该结构。旧账号默认未开启。变更涉及短时表锁，先在副本验证并选择维护窗口。
2. OIDC 使用 `OIDC_DISCOVERY_URL`、`OIDC_CLIENT_ID` 和 `OIDC_CLIENT_SECRET`。前者可填 issuer 或标准发现地址。回调注册为 `<BASE_URL>/api/auth/callback/oidc`。登录按钮 `OIDC_PROVIDER_NAME` 默认为 SSO。`OIDC_SCOPES` 只补充 `openid email profile`。`OIDC_TOKEN_AUTH_METHOD` 默认为 `client_secret_basic`，可选 `client_secret_post`。仅回环模拟服务允许 HTTP。启动前核实必填项，缺少配置时拒绝启动。
3. 在「设置 → 帐户」由本人主动关联已验证邮箱。仅同名邮箱不会自动合并。OIDC 身份以 issuer 与 sub 绑定。登录使用 Better Auth 的 PKCE、nonce、签名、受众和有效期校验，登录用令牌不会落入账号列。停用注册、站点限制、组织角色继续生效。提供商暂时离线时原有密码登录可用。
4. 密码账号在帐户页绑定验证器，确认首个动态码后离线保存恢复码。二维码本地生成。密码登录受 TOTP 保护，OIDC 的第二因素由提供商管理。恢复和停用会清理旧会话及设备信任。遗失验证器时优先用恢复码。系统管理员的浏览器会话只能重置其他普通用户，不能重置本人或其他系统管理员。重置后撤销该用户的会话、待验证挑战及设备信任。
5. 托管 PostgreSQL 配置正确的 `POSTGRES_HOST` 和 `POSTGRES_PORT`，并使用与证书匹配的主机名。保留原有数据库名及用户配置。远端数据库访问、备份和密钥轮换由实例所有者控制。不要把 PEM 私钥填入 CA 字段。

### 代理和数据来源

为 Cloudflare 开启访客位置标头转换。只在源站限制为 Cloudflare 入口，且中间代理对其他流量清除这些标头后，才将最后一跳的后端地址加入名单。不可使用通配网段或信任任意共享内网。只以 socket 对端建立信任，要求 `CF-Connecting-IP` 与既有客户端解析结果吻合。无效输入、服务端受信采集和名单错误均回退本地。各事件独立定位，不拼接不同供应商的城市与坐标。站点排除规则采用更保守的并集，两个来源任一命中都排除事件和对应回放。身份分桶与机器人判断保留原有本地依据。

### Search Console 与商业服务边界

[仓库许可证](../../LICENSE.md)覆盖此处修改的开源实现。官方[产品对照表](../content/docs/(docs)/self-host-vs-cloud.mdx)仍将相应页面列为云端功能。本分支提供独立的自托管选项，未修改 `CLOUD`、`NEXT_PUBLIC_CLOUD`、套餐、支付、用量判断或授权中间件，未授予任何托管服务权益。对外提供修改版时，向网络用户提供与运行版本匹配的完整对应源码，保留版权、许可证及第三方声明。Google 服务另受其条款及用户授权范围约束。

- 先配置 HTTPS `BASE_URL` 和持久化 `BETTER_AUTH_SECRET`。推荐专用 `GSC_CLIENT_ID`、`GSC_CLIENT_SECRET`。未设置专用凭据时兼容原有 `GOOGLE_CLIENT_ID` 和 `GOOGLE_CLIENT_SECRET`。专用凭据只填一项时不会拼接另一组。回调优先 `GOOGLE_REDIRECT_URI`，否则 `SERVER_URL` 或 `BASE_URL` 追加 `/api/gsc/callback`。独立 Compose 叠加文件传专用凭据，默认回调使用 `BASE_URL`。
- 站点设置 → 集成 → Google Search Console，授权只读搜索数据并选择 Google 账号可访问的资源。绑定需 `gsc:write`，读取需 `gsc:read`。自托管公开站点和私密分享链接不授予该读取权限。回调重新校验用户和站点归属，资源列表用浏览器片段传递，读取后清除。对 Google 请求的单次超时为 10 秒，关闭功能不影响普通统计。
- Google 令牌沿用原有 PostgreSQL 表，需要保护存储、备份和日志。断开站点后可另到 Google 账户撤销授权。公司网络不能访问 Google 时保持关闭即可。

### 会话回放和点击热力图

点击热图只在打开时通过原有回放接口读取当前筛选下首批至多 12 条录像，并发 2，每条最多 8 MiB、15 秒。不请求访客网址，不存储截图、原始点击副本或聚合结果。合并同一主机与路径，去掉查询串和片段。使用 rrweb 最近一次页面标记和尺寸改变，按视口相对位置统计。移动设备宽度 ≤ 768 px，平板 769–1024 px，桌面 ≥ 1025 px。网格可读 10% × 10% 范围的点击数。缺失、超限或不完整的记录跳过，权限拒绝则整批中止。

这里展示的是抽样的视口分布。它不代表全站点击总量，不能定位长页面滚动后的具体 DOM 元素。未产生新 rrweb 页面标记的 SPA 跳转会保留上一记录地址。用户从回放列表改变筛选条件会改变样本。

### S3 兼容存储

1. 准备专用、私有、未开启版本控制的桶。为 `replays/` 设置无条件 30 天过期，不能有重叠的归档或其他到期规则。回放 v2 索引仍在 ClickHouse。生命周期规则清理失去索引的对象，实际删除时间由对象服务调度决定。私有访问策略需由部署方核验。
2. 配置 `S3_ENDPOINT`（HTTPS 根地址）、`S3_BUCKET_NAME`、`S3_ACCESS_KEY_ID`、`S3_SECRET_ACCESS_KEY`。`S3_REGION` 默认 `us-east-1`，`S3_FORCE_PATH_STYLE` 默认 true。仅允许回环测试使用 HTTP。NAS 上应通过可信 HTTPS 访问。对象权限仅需 `replays/*` 的 GetObject、PutObject、DeleteObject，桶权限需 GetLifecycleConfiguration 与 GetBucketVersioning。无需 ListBucket。
3. 启用后每个工作进程首次写入和以后约每分钟核对策略。校验或上传失败时告警并回退 ClickHouse。没有迁移既有数据。混存读取按原序合并。删除会话、用户和站点时先删对象，失败保留索引，修复访问后重试。跨系统操作无法保证原子性，部分对象可能已删。云端 R2 继续采用原有凭据和路径。
4. 关闭新写入后保留原端点、桶和有效凭据直至确认没有外部引用。可轮换密钥，不可随意更换目标。桶不支持要求的策略或检查接口时会回退，部署时应核查告警和实际对象写入。

## 九项适配记录

以下为适配后的本地实现评分。原补丁分数和之前的决定保留在[历史清单](OPEN-PRS.md)。评分依次为安全与数据保护 30、代码质量 15、兼容性 15、完整性 15、测试 10、维护 10、业务价值 5。9 项在复核时均为 OPEN，目标分支均为上游 master，未重复合入同一份 GSC 实现。

| 来源及作者 | 本地提交 | 总分和分项 | 适配与余留限制 |
|---|---|---|---|
| [#1416](https://github.com/rybbit-io/rybbit/pull/1416) · 5ym | `48c53f7a` | **89** · 27/13/14/13/9/8/5 | 单一 OIDC 提供商，验证身份令牌与邮箱，既有账号主动绑定，保留本地首管理员和组织代建。仅用模拟 IdP。 |
| [#1351](https://github.com/rybbit-io/rybbit/pull/1351) · stijnie2210 | `210d8e32` | **90** · 27/13/14/14/9/8/5 | Better Auth 双因素，初始管理员保护、恢复撤销、关闭后的持续验证及 0025 升级已测。需持续保存密钥和迁移数据。 |
| [#1209](https://github.com/rybbit-io/rybbit/pull/1209) · bm1016bm-svg | `7eeeb833` | **87** · 27/13/14/13/8/8/4 | 验证最后一跳和已解析 IP。事件、机器人和录制排除做一致处理。真实代理的入口限制由部署者保证。 |
| [#607](https://github.com/rybbit-io/rybbit/pull/607) · JGaudette | `338421e4` | **93** · 28/14/15/13/9/9/5 | 三条 PostgreSQL 路径共用校验证书的选项。去掉接受未验证证书的选项。在原 Compose 外提供配置。 |
| [#819](https://github.com/rybbit-io/rybbit/pull/819) · goldflag | `e442d365` | **88** · 28/13/14/11/8/9/5 | 复用受控的 v2 读取流程，无重复存储和外站取图。代价是读取样本的开销与 SPA 地址限制。 |
| [#1021](https://github.com/rybbit-io/rybbit/pull/1021) · DanielvdSpoel | `daf34ccb` | **88** · 27/13/14/13/8/8/5 | 保留 v2 预算、R2 兼容和本地回退。实测 ClickHouse 混存和删除重试，真实桶的访问策略、生命周期未实测。 |
| [#1104](https://github.com/rybbit-io/rybbit/pull/1104) · TimBroddin | `f33b705c` | **91** · 28/13/14/14/8/9/5 | 使用已有采集器、站点设置及性能查询。移动端站点保持关闭。GSC 设置部分与 #1176 统一。 |
| [#1105](https://github.com/rybbit-io/rybbit/pull/1105) · TimBroddin | `944c8049` | **91** · 28/14/14/14/8/9/4 | 侧栏和命令面板开关一致。沿用既有站点报表权限与口径，未将观察表和拦截表相加。 |
| [#1176](https://github.com/rybbit-io/rybbit/pull/1176) · differ-to-name | `ca3a8fa0` | **84** · 26/12/14/12/8/8/4 | 采用回调地址回退逻辑，增加显式开关、专用凭据、受限读取和超时。模拟 Google 流程通过，授权令牌仍按原表保存。 |

### 固定的上游版本

GitHub 的 Tests 和 Docker Publish 指候选原提交的状态。破折号表示该 SHA 未查到记录。action_required 为待授权，不能视为通过。本地适配的验证结果见[验收报告](TEST-REPORT.md)。

| PR | 原始 SHA | 创建 → 更新 | 文件 · 行数 | Tests / Docker Publish |
|---|---|---|---|---|
| #1416 | `b977a8a03095d48a21ecefdd28395156d1628605` | 2026-12-08 → 2026-12-21 | 38 · +1644 / −48 | action_required / action_required |
| #1351 | `bc479f578a4dc5e49596bd85d7936b0204157e41` | 2026-11-04 → 2026-11-18 | 46 · +7384 / −70 | success / success |
| #1209 | `b28bf6ac51bf682f762105376824afc05785e0d2` | 2026-09-18 → 2026-10-15 | 13 · +328 / −3 | success / success |
| #607 | `b6fb37a659b4bc0bfd36383518758dd40565483b` | 2025-09-29 → 2026-11-21 | 7 · +52 / −1 | failure / failure |
| #819 | `680f6a841378406ee8efe2792e3454c980258821` | 2026-01-22 → 2026-07-26 | 19 · +1098 / −1 | — / — |
| #1021 | `25adee315b958d250812c87494c6d9e9d4d3c5e8` | 2026-06-08 → 2026-07-26 | 5 · +169 / −96 | — / — |
| #1104 | `0b821e6b3331a188f6cd4c5093a62f4f6a0f4ab6` | 2026-08-05 → 2026-12-10 | 15 · +148 / −12 | failure / failure |
| #1105 | `b06629aa8bdf2d4b959c1a80594a4414d3d9ee98` | 2026-08-05 → 2026-10-13 | 3 · +17 / −20 | failure / failure |
| #1176 | `abeba7196861fabac959dbe6bc6ec198b0abf4b7` | 2026-09-08 → 2026-09-08 | 8 · +25 / −5 | failure / failure |

四项仍在实验分支。#1408 阿拉伯语缺少从右到左布局验收，#919 捷克语文档未提供完整正文，#1314 访问索引和成员选择会改变权限语义且与 0025 冲突，#1213 长周期汇总仍需验证持续刷新成本和去重口径。#1291 是独立的机器人分析重写，含历史数据口径变化和按英文文本推断注册的逻辑，本轮沿用当前报表。
