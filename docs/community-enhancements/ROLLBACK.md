# 撤回与恢复

## 关闭功能

关闭模拟写作站点的会话回放会停止后续录制，已存录像仍按原策略保留。暂停 `preview_pricing` 对应实验前先保存分流规则。OIDC、TOTP、S3、热图和 Google 集成都未引入。其余五项为现有逻辑修正，无额外开关。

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

## 整体退回

`main` 固定在 `aea6cd97`。要在原体验隔离方式下对比完整基线，先保存当前分支引用和私有配置，在新分支从增强版恢复三处应用目录，保留体验脚本与网络隔离。只针对本次增强版、干净工作区执行。

```bash
git switch -c rollback/preview-base enhanced
git restore --source=aea6cd97 -- client/src server/src server/public
git diff --stat
git add -- client/src server/src server/public
git commit -m "Restore baseline application in the isolated preview"
./preview/compose build backend client
./preview/compose up -d --no-build --pull never --wait --wait-timeout 180
```

回到 `enhanced` 后重建这两个镜像并用同一项目启动，即可恢复增强版。上面的整目录恢复仅适用于这一次固定基线，后续版本应按提交逐项评估。原社区镜像、生产栈及主分支从未被本轮切换。

本轮五个 PR 和本地回放修正不改变数据库结构、保留策略或录像协议，不需要降级数据库。新事件的渠道值不会随代码回退重算。体验脚本仅在专属库生成模拟记录，不能接入生产。未来官方版本带迁移时应在新卷验证备份恢复，禁止把旧二进制直接接到升级后的真实数据库。

## 停止与清理

```bash
./preview/compose stop
./preview/compose start
./preview/compose ps
```

`./preview/compose down` 仅移除本次项目的容器与网络，保留命名卷。再次启动使用 `./preview/compose up -d --no-build --pull never --wait --wait-timeout 180`。先保留 `.env.preview`，否则原数据库口令会丢失。

**永久清理**仅在确定丢弃模拟记录、账号和录像后使用 `./preview/compose down --volumes`。执行前确认项目名是 `rybbit-enhanced-preview`，数据卷均带此前缀。随后妥善销毁对应临时口令和私有交付文件。本轮未执行卷清理。
