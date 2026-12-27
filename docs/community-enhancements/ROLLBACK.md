# 撤回与恢复

## 先处理第三轮的身份与存储依赖

- 常规停用优先使用[开关表](ROUND3.md)。停采 Web Vitals 先关闭站点采集，再隐藏入口。关闭热图不会清除回放。GSC 有效授权可在断开后从 Google 账户撤销。
- 关闭 S3 新写入后保留原端点、桶和读删权限。先确认所有存量外部引用都已处理。旧版自托管后端不能直接读删这些对象。
- 先确保每个仅使用 OIDC 的账号有其他登录方式。关闭 TOTP 绑定不取消既有验证。**旧镜像不执行 TOTP 挑战**，存在已绑定账户时不得直接回退旧登录服务。保留 `BETTER_AUTH_SECRET`、PostgreSQL 备份与 0025 的表和列，不单独回退迁移记录。需要恢复时先在隔离副本中验证登录、权限、回放和数据一致性。
- 第二轮代码基线是 `095c3374`。可用 `git worktree add --detach ../rybbit-before-round3 095c3374` 独立检出对照代码，配对当时的数据库副本进行验证。不要使用旧镜像接管仍需验证器或外部回放的新数据。后面的历史回滚步骤只适用于其标明的版本。

## 撤回第二轮，保留跨会话漏斗

本轮未引入迁移。先确认工作树干净，在独立分支撤回应用代码，保留此次维护文档。以下范围仅适用于本轮，后续开发应重新检查依赖和冲突。

```bash
git status --short
git switch -c rollback/round2 enhanced
git revert --no-commit d67a7430..19342eec
git diff --cached --check
git diff --cached --stat
git commit -m "Revert second batch of community patches and retain cross-session funnels"
```

在临时工作树实际执行了上述 24 个应用提交的反向应用。从 `19342eec` 出发的结果树与 `d67a7430` 完全相同，树对象为 `df95e08045f582999fa306456350c93bf8ca68f3`。当前预览仍运行增强版。另一方面，若要回到已发布的 `730b1af7`，先按[漏斗兼容说明](CROSS-SESSION-FUNNELS.md)处理已保存的用户模式漏斗，避免旧代码错误解释。

单项撤回用[逐项记录](OPEN-PRS.md)的本地提交执行 `git revert`，不要撤销上游原始 SHA。下列三组共享代码，已在独立工作树核验按顺序反向应用。每行从同一个本轮版本出发。所列为联动撤回，若要保留后续功能，需手动保留对应改动并重建受影响的脚本或语言目录。

| 需要撤回 | 已核对的提交顺序 |
|---|---|
| #1430 繁中 | `6ff93aa5` 查询文案，然后 `c6fb8643` 语言支持 |
| #1129 回放 | `19342eec` 临时配置修复，然后 `8b98cb02` 上传和拒收 |
| #1415 字符修复 | `395e69be`、`19342eec`、`8b98cb02`、`bee9d076` |

撤回配置类改动前按[配置说明](FEATURE-FLAGS.md)恢复连接参数和默认行为。既有事件无需迁移，不重算既有来源或导入版本。撤回后在有足够空间的环境重新构建并验证，不能依赖当前临时容器的可写层做长期回退。

## 关闭功能

关闭模拟写作站点的会话回放会停止后续录制，已存录像仍按原策略保留。暂停 `preview_pricing` 对应实验前先保存分流规则。第三轮功能见本页开头。

## 单个补丁

先确认工作区无未保存的改动，再在新分支保留撤回历史。下面以撤回 #1420 为例。

```bash
git status --short
git switch -c rollback/utm-app-ids enhanced
git revert --no-edit f2fc4ba2
corepack pnpm --filter rybbit-backend exec vitest run src/services/tracker/getChannel.test.ts
```

| 撤回对象 | 提交 | 影响 |
|---|---|---|
| #1423 | `e03e87b5` | 原自托管站点管理页会再次依赖缺失的汇总表 |
| #1417 | `2619fafb` | 后续付费应用访问可能再次归为自然渠道 |
| #1420 | `f2fc4ba2` | 后续部分混合大小写来源无法命中 |
| #1431 | `251a0c9f` | 失效的 Source Map 请求可能重现 |
| #1428 | `15407d22` | 前后日期区间会重复边界日 |
| 回放首屏兼容 | `e749bf63` | 直接访问和刷新可能返回 500 |

渠道补丁一起撤回时先 #1420 再 #1417。只撤回其中一项时检查同一测试文件，保留仍生效的断言。遇到含义不明的冲突用 `git revert --abort` 停止该次撤回，再按适用基线重新评估。对变动服务重建本地镜像，重跑[验收](TEST-REPORT.md)。切换 Git 分支不会改变已运行的容器。

## 对照首轮之前的稳定版

`main` 固定在 `aea6cd97`。如需对照原始应用，请在独立检出与全新模拟数据卷中测试。避免直接将旧代码和当前体验库混用，尤其是跨会话漏斗的扩展配置。用 `git diff aea6cd97..enhanced -- client server shared` 查看应用差异。首批社区补丁及其体验层可单独检出 `730b1af7`。

## 停止与清理

```bash
./preview/compose stop
./preview/compose start
./preview/compose ps
```

`./preview/compose down` 仅移除本次项目的容器与网络，保留命名卷。再次创建前按[部署说明](DEPLOYMENT.md)从当前检出完整构建镜像，防止旧标签覆盖应用。先保留 `.env.preview`，否则原数据库口令会丢失。

**永久清理**仅在确定丢弃模拟记录、账号和录像后使用 `./preview/compose down --volumes`。执行前确认项目名是 `rybbit-enhanced-preview`，数据卷均带此前缀。随后妥善销毁对应临时口令和私有交付文件。本轮未执行卷清理。
