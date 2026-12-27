# Rybbit Rush 社区版

在 `community` 维护自用版本，提前试用选定的社区 PR。下面的镜像沿用上游的 Dockerfile、端口和环境变量，支持 `linux/amd64` 和 `linux/arm64`。

| Compose 服务 | 社区镜像 |
| --- | --- |
| `client` | `ghcr.io/iwangjiaxiang/rybbit-rush-client:latest` |
| `backend` | `ghcr.io/iwangjiaxiang/rybbit-rush-backend:latest` |

## 切换已有部署

先备份数据库和 `.env`，检查待升级版本的迁移要求。后端启动时会执行迁移，切回旧镜像不会撤销数据库变更。

- 使用本分支的 `docker-compose.yml` 时，默认已指向上表镜像。若 `.env` 里固定了上游版本号，请移除或更新 `IMAGE_TAG`。
- 沿用官方 Compose 时，只需把 `client` 和 `backend` 的 `image` 换成上表地址。保留原来的项目目录、卷和其他服务。

在正在运行的部署目录中执行，先确认两张镜像都能拉取。

```sh
docker compose pull backend client
docker compose up -d --no-deps --no-build backend client
docker compose ps backend client
```

`latest` 和 `community` 跟踪已通过检查的社区构建。要固定一版，在本分支的 `.env` 中将 `IMAGE_TAG` 设为 `sha-` 加完整的 40 位提交 SHA。要用回官方镜像，设置 `RYBBIT_IMAGE_PREFIX=ghcr.io/rybbit-io/rybbit` 并选用对应的官方标签。

## 构建和发布

- 面向 `community` 的 PR 运行现有测试，纯 Markdown 变更除外。PR 不登录 GHCR，也不发布镜像。
- 推送到 `community` 时，[Community images](https://github.com/iWangJiaxiang/rybbit-rush/actions/workflows/docker-publish.yml) 运行测试并在两种架构上分别构建前后端。测试和四项构建全部成功后才发布多架构标签。重跑旧提交只更新它的 SHA 标签。
- 新 fork 首次使用时，在 [Actions](https://github.com/iWangJiaxiang/rybbit-rush/actions) 启用工作流。若启用前已推送，在 **Community images → Run workflow** 中选择 `community`。发布使用内置 `GITHUB_TOKEN`，无需另配发布密钥。
- GHCR 新包默认私有。要允许匿名拉取，仓库所有者需在 [Packages](https://github.com/iWangJiaxiang?tab=packages&repo_name=rybbit-rush) 分别将两个包设为 Public。保留私有时，在部署主机上用有包读取权限的账号和带 `read:packages` 权限的 classic PAT 执行 `docker login ghcr.io`。

## 同步和合入

[Sync upstream master](https://github.com/iWangJiaxiang/rybbit-rush/actions/workflows/sync-upstream.yml) 每天北京时间 06:17 运行，也可以在 `community` 上手动触发。它只将本仓库的 `master` 快进到 `rybbit-io/rybbit:master`，历史分叉时会停止。自动同步使用 `GITHUB_TOKEN`，不会连带触发上游的推送工作流。

需要升级社区版时，[比较 master 与 community](https://github.com/iWangJiaxiang/rybbit-rush/compare/community...master?expand=1)，以 `community` 为目标开 PR。使用合并提交保留上游历史，便于下次同步。其他社区改动也通过 PR 合到 `community`。

如果 GitHub 因上游修改了工作流文件而拒绝自动同步，可以在有工作流写入权限的本地克隆中执行以下命令。普通推送会拒绝非快进更新。

```sh
git fetch --no-tags https://github.com/rybbit-io/rybbit.git refs/heads/master
git push origin FETCH_HEAD:refs/heads/master
```
