# 如何长期跟进上游

## 本地增强分支新增检查点

每次同步后核对[九个已固定的来源提交](ROUND3.md)，尤其要检查新上游迁移编号是否与 0025 冲突、Better Auth 的回调及验证器插件、回放索引和对象删除、GSC 读取范围与云端套餐判断。保留已应用的迁移历史，解决冲突后用新的独立数据库副本验证升级。不要把增强提交合到 `master`。

## 先分清镜像分支与稳定发布

现有仓库默认开发分支为 `community`，`master` 只同步上游。现有[同步工作流](../../.github/workflows/sync-upstream.yml)由社区分支运行，只允许快进，遇到分叉停止。[镜像发布工作流](../../.github/workflows/docker-publish.yml)受 `community` 条件约束。本地 `enhanced` 不触发发布。不要向 `master` 放入任何定制提交，不能把上游最新开发分支自动视为稳定版。

先做只读核查，取得最新非预发布 Release 的标签、发布时间和提交。示例固定本轮版本。下次替换标签，在现有引用和新提交不同的情况下停下来核对来源。

```bash
git status --short --branch
git remote -v
gh release view --repo rybbit-io/rybbit --json tagName,publishedAt,isPrerelease,url
git fetch --no-tags upstream master
git fetch --no-tags upstream refs/tags/v2.10.0:refs/tags/v2.10.0
git rev-parse 'v2.10.0^{commit}'
git log --oneline v2.10.0..upstream/master
git diff --stat v2.10.0..upstream/master
```

## 用候选分支消除重复

1. 用 `git switch -c sync/stable-2.10.0 enhanced` 建立候选，改用实际版本命名。先检查稳定标签是否已是祖先。若已包含，不再合并。否则在候选执行 `git merge --no-commit --no-ff v2.10.0`，逐文件审查，尤其是依赖、锁文件、容器、工作流、鉴权及数据库迁移。不要把旧社区版本覆盖在新版本上。
2. 针对[每条记录](PR-REVIEW.md)运行 `gh pr view 1423 --repo rybbit-io/rybbit --json state,headRefOid,mergeCommit,mergedAt,reviews,statusCheckRollup`。检查 `git merge-base --is-ancestor <合入提交> <稳定标签>`。上游常用 squash，不能只比较原 PR 的 Head。再用 `git log --cherry-mark --left-right <稳定标签>...enhanced`、补丁内容、调用链和验收断言判断等价替代。
3. 开放 PR 如有新 Head，先保留原审查分支。在新引用取差异，例如 `git fetch --no-tags upstream refs/pull/1423/head:refs/heads/review/pr-1423-next`。对照旧 Head 和当前共同祖先，重新审阅新增代码与 CI。不要直接执行 PR 的工作流或更新旧审查引用。
4. 相同改动已经在上游生效时，正常合并会保留同一份代码。把记录标为上游已接管，不要直接 revert 掉共同实现。上游实现不同但满足同一验收时，在候选上只移除本地独有部分。积累较多时从新的稳定标签建立全新候选，按原顺序只移植仍需保留的社区构建配置、体验环境和独立补丁，逐项复核。保留旧分支作撤回点，不重写共享历史。
5. 冲突按两侧语义人工处理，特别检查管理权限、统计日期、事件归因及回放格式。复杂的身份、授权、存储或迁移冲突暂停候选，必要时执行 `git merge --abort`。禁止盲选 ours 或 theirs。没有迁移演练和备份恢复证据时不推进真实升级。

## 后续 PR 复核

用 `gh pr list --repo rybbit-io/rybbit --state open --limit 200 --json number,headRefOid,baseRefName,updatedAt` 对照[固定清单](OPEN-PRS.md)。数量达到上限时继续分页。提交不变也需确认状态、目标和上游等价实现。新版本与旧版分开固定，不覆盖审过的来源。先看旧 Head 到新 Head 的变化，再以最新目标合并基点看完整差异。上游采用 squash 或变更文件路径时对比行为和测试，避免仅按提交祖先判断。#270 与 #965 保留同一个实现，#1129 另有 `19342eec`，撤回时一并复核。

## 重跑与交接

- 在干净检出先运行 `corepack pnpm install --frozen-lockfile`、`corepack pnpm lint`、`corepack pnpm typecheck`。随后以独立测试 ClickHouse 执行 `corepack pnpm test` 和 `corepack pnpm build`。先审阅新的安装钩子。不要把构建目录混入 lint。
- 按[部署说明](DEPLOYMENT.md)以新卷和空数据库建立候选实例。多个版本必须使用不同 Docker 上下文或独立机器，避免同项目名和端口互相替换。按[测试报告](TEST-REPORT.md)复跑角色矩阵、浏览器录制、MCP、计数和停机恢复。复测旧数据只使用可丢弃的模拟快照。
- 复核 `git diff --check`、包与镜像出处，逐项写明上游版本、保留原因、已删除的重复实现和回滚点。在本地验证通过后才允许推进本地增强引用。远端发布、生产切换及现有主分支变动需另行授权。
