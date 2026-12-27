# 私有体验环境

## 本次工作区运行方式

浏览器访问 [http://localhost:17421/login](http://localhost:17421/login)。服务只绑定云工作区回环端口。现有容器内应用来自 `2e26defe`。已备份模拟 PostgreSQL 及前版应用文件，使用 Docker 构建增量文件，装入原有预览容器并重启。预览数据库已应用 0025。**本机已有镜像标签不含本轮代码**，重建容器会丢失这次应用更新。保留本轮预览请按下列方式启停，不执行 `down` 或强制重建。

```bash
./preview/compose stop
./preview/compose start
./preview/compose ps
```

在有充裕磁盘的机器上，用下方的源码流程构建完整运行镜像。本轮没有发布新的 GHCR 标签，也未改变主分支和生产 Compose。

本轮在云工作区内启动，未在 NAS 上操作。云工作区的本机地址是 `http://localhost:17421/login`。自己的电脑需要先把本地 17421 端口通过已授权的 SSH 连接转发到该工作区的 `127.0.0.1:17421`。当前实例的连接指令和两个临时账号另存于工作区的私有交付文件，仓库和截图不含口令。没有配置公网 DNS、HTTP 预览、云端反向代理或公网监听。云工作区暂停或释放后，服务也可能停止。

## 现有体验版

在仓库根目录运行以下命令可查看服务状态、执行普通回归，或再次验证最小范围的 MCP。后两项会登录后退出，最后一项会签发并立即撤销本次生成的测试密钥。

```bash
./preview/compose ps
python3 -B preview/verify.py
python3 -B preview/check_mcp.py
```

| 身份 | 登录名 | 允许查看 |
|---|---|---|
| 模拟管理员 | `owner@enhanced.example.test` | 六站和管理后台 |
| 模拟观察员 | `reader@enhanced.example.test` | 观察组授予的 AI 写作工具站点 |

重新创建自己的体验环境时，密码取自本机私有 `.env.preview` 的 `PREVIEW_ADMIN_PASSWORD` 和 `PREVIEW_MEMBER_PASSWORD`。不要分享整个环境文件，也不要把连接口令放到 URL 中。使用 `localhost` 登录以匹配认证来源和 Cookie。浏览器有其他本机 Rybbit 登录时，建议使用独立浏览器配置。

## 使用离线交付包

这一轮提供 `rybbit-round3.zip` 与 `rybbit-round3.bundle`。ZIP 是本地 `enhanced` 的完整受版本管理源码。Git 增量包的起点是 `730b1af7`，包含尚未发布的跨会话漏斗、第二轮及第三轮增强和文档。在已有该社区提交的克隆中，可导入到新的本地分支，无需覆盖原分支。

```bash
git bundle verify /path/to/rybbit-round3.bundle
git fetch /path/to/rybbit-round3.bundle refs/heads/enhanced:refs/heads/review/round3-local
git switch review/round3-local
```

使用上述分支或解压的 ZIP 时，跳过下文的 `git switch enhanced`。交付包不含私有密码、数据库卷、构建依赖和候选实验代码。

### 历史包

跨会话漏斗版提供 `rybbit-funnels.zip` 和 `rybbit-funnels.bundle`。增量包基于社区提交 `730b1af7`，使用前在对应仓库运行 `git bundle verify /path/to/rybbit-funnels.bundle`。可用 `git fetch /path/to/rybbit-funnels.bundle refs/heads/enhanced` 读取，再用 `git switch -c review/funnels FETCH_HEAD` 检出到尚未使用的分支，后续构建保持在该分支上。

首批增强版的完整源码 ZIP 和跨会话漏斗版的完整源码 ZIP 都可在新目录解压使用，省略下方的 `git switch`。首批增强版的 Git 增量包需要已包含社区提交 `aea6cd97` 的本地仓库。先运行 `git bundle verify /path/to/rybbit-enhanced.bundle`。在没有同名分支的新检出中，运行 `git fetch /path/to/rybbit-enhanced.bundle refs/heads/enhanced:refs/heads/enhanced`。若已有同名分支，将目标引用换成未使用的名称，避免覆盖。两个包都不含运行时配置、数据库、账号口令、容器镜像或 node_modules。

## 新机器从源码启动

使用独立检出、独立本地 Docker 引擎或可信 Docker 上下文。需要 Docker Compose 2.24.4 及以上以支持 `!override`，另需 Bash 或 POSIX shell、OpenSSL、curl、Python 3.10 及以上。确保 17421 未被占用，设备有足够的构建空间。不要引入生产 `.env`、卷或服务地址。首次需要联网取得基础镜像、pnpm 包和 Next 字体。

```bash
git switch enhanced
./preview/compose init
./preview/compose config --quiet
./preview/compose build backend client
./preview/compose up -d --no-build --wait --wait-timeout 180
curl -qfsS --noproxy '*' --retry 12 --retry-all-errors --retry-delay 2 http://localhost:17421/api/health
python3 -B preview/seed.py
```

`init` 不覆盖已有配置。首次注册的用户会成为该实例的系统管理员。在可信单用户环境中完成初始化，先确认没有其他账号，再开始体验。建号后只把私有 `.env.preview` 中 `DISABLE_SIGNUP=false` 改成 `DISABLE_SIGNUP=true`，再运行以下命令。当前交付实例已做此步。

```bash
./preview/compose up -d --no-build --pull never --wait --wait-timeout 180
python3 -B preview/verify.py
```

后端更新配置需要重新创建容器。若采用 vfs 存储驱动，重建时可能同时占用两份完整容器空间。本轮分别释放无挂载的体验应用容器，再用同一组已构建的镜像创建，数据卷保持不变。启动过程中入口短暂返回 502 时等待后端健康检查通过。启动失败先执行 `./preview/compose ps -a`，按服务检查错误，不要导出完整配置、环境或会话日志。当前机器构建的证书和空间处理见[测试报告](TEST-REPORT.md)。

## 模拟数据与体验

[`preview/seed.py`](../../preview/seed.py) 先查项目端口和专属 PostgreSQL 库名，再通过正常账号及业务接口建立组织、站点、观察组、目标、漏斗、开关、实验和两张卡片。只对刚创建的模拟实验回设开始时间。[`events.py`](../../preview/events.py) 以固定随机种子生成上海时区最近 30 个日历日，按 UTC 存储。历史事件直接批量写入独立 ClickHouse，未调用真实业务、支付或模型 API。随机序列固定，时间窗口随首次执行时刻变化。

站点使用 `.example.test`、中文 `[模拟]` 名称。批量数据有 `tag=preview-synthetic` 和 `props.synthetic=true`，性能值另标 `measurement=simulated`。重复运行只要发现历史标记就跳过导入，防止翻倍。部分导入中断时应先对账，脚本不会自动修复残缺或滚动刷新旧数据。验收脚本针对新初始化的数据和配置，时间久后请按实际历史选择日期。

1. 管理员打开 `/admin?tab=sites`，查看近 24 小时和 30 天全部事件数。主页选择写作工具，对比来源、页面排行、事件和用户。只读成员只能看到这一个站点。
2. 本次写作工具编号为 3。在 `/3/main` 选择 2026 年 12 月 8 至 14 日，点击左箭头应为 1 至 7 日，刷新再向右应回到 8 至 14 日。新建环境可以换成任意已结束的完整一周。
3. 打开 `/3/dashboards/3` 查看访问趋势与 AI 任务。在 `/3/funnels` 对比[单会话和跨会话购买](CROSS-SESSION-FUNNELS.md)，在 `/3/experiments` 另看实验转化。在 `/rollup` 可看多站合计，不能当作跨站唯一人数。
4. 体验真实埋点时，用另一个浏览器窗口打开 `/interaction.html?site=3&utm_source=com.openai.chatgpt&utm_medium=cpc` 或 `/interaction.html?site=3&utm_source=com.google.Gmail`。多次点击生成示例摘要，保持 30 秒以上再离开。页面仅加载本机脚本，新增事件带 `preview-interaction`。两个来源分别落为 `Paid AI` 和 `Email`。同一会话只会按既有归因口径显示一个主渠道，建议在事件明细或 SQL 查看每次浏览。
5. 在 `/3/replay` 选择录制日期，点击播放，观察摘要文字变化。短视频需调低默认 30 秒的最短时长。已有录像日期为 2026-12-27。只在这个模拟页面上交互，不输入真实内容。体验环境没有热图。
6. 用查询页在写作站点执行下列只读 SQL，时间选择录制日。自托管 SQL 只使用授权范围内的 `scoped_events`。禁用外部 CDN 时编辑器资源可受限，数据也可通过仪表板和站点接口核对。

```sql
SELECT channel, count() AS views
FROM scoped_events
WHERE tag = 'preview-interaction' AND type = 'pageview'
GROUP BY channel
ORDER BY channel
```

站点、仪表板和实验的数字 ID 由当前数据库生成。其他安装从主页进入即可。停止、恢复和清理见[回滚说明](ROLLBACK.md)。
