# 相对上游的独有能力

> 对照基准: [sqzw-x/amane](https://github.com/sqzw-x/amane) 的 `main` (经 `upstream` 远端跟踪).
> 本文只列**本仓库相对该上游多出的产品能力**. 机制细节见交叉链接; 字段与签名以源码 / OpenAPI 为准.
> 实现这些能力时相对上游有差异的路径清单见 [fork-files.md](fork-files.md).
> 上游已有且本仓库已并入的能力 (播放、Android 客户端、LLM、桌面环境变量配置等) 不在此重复.

## 未知 / 漫剧内容类型与路由

- 解析无法识别番号 / 文件名时, 内容类型为 `unknown` (上游对应回退为 `western`).
- `content_routes.unknown` 可单独配置站点链; 默认空列表, 未配置则该类型刮削不请求任何站.
- 文件名带季 / 集尾标 (`S01E31` / `第N集` / `EPxx` 等) 时归为 `manju` (漫剧), 番号剥掉尾标只留剧名; 目录段首「漫剧」可覆盖类型. `content_routes.manju` 默认 `mdcx.huangguoai` → `mdcx.huangguodrama` → `mdcx.javday` (插件未安装时刮削跳过该来源).
- 漫剧以一部剧一条 `Metadata` 列表展示; 分集存 `Episode` 表 (`title` 可空); 刮削写入 `episode_count` / `episodes[]` 后详情页列出分集; 文件名季集绑定 `MediaFile.episode_id`. 路径模板用 `{season?}` / `{episode?}` (与多碟 `{cd?}` 分离); ORGANIZE 写剧级 / 分集 NFO (`tvshow_nfo_template` / `episode_nfo_template`), 与影片 `nfo_template` 分离. 见 [data-model.md](data-model.md).

见 [content-routes.md](content-routes.md)、[config.md](config.md).

## 内容路由自定义前缀

- 每个内容类型的路由为 `{sites, prefixes}`, 而非仅站点列表.
- `prefixes` 命中番号时, 覆盖推断出的 `content_type`, 并采用该类型的 `sites` (多命中取最长前缀).
- 媒体库可设 `content_type`: 指定后该库 SCRAPE 固定走此路由并锁定 (跳过推断与前缀覆盖); 未指定则沿用上述规则.

见 [config.md](config.md)、[task-system.md](task-system.md)「建图」、[data-model.md](data-model.md).

## 整理失败目录

媒体库字段:

| 能力 | 说明 |
|------|------|
| `fail_dir` | 库根下单层失败目录名; 库表单可用路径选择器填写 |
| `move_to_fail_dir` | 整理时无 Metadata 的正片整夹移入该目录 |
| `exclude_fail_dir` | `fail_dir` 非空时, 扫描 / 监控 / 整理剪枝跳过该目录 |

任务 payload 可覆盖 `move_to_fail_dir`. 见 [task-system.md](task-system.md) `ORGANIZE`、用户文档 [libraries.md](../user/libraries.md).

## 整理空源回收

- 库级 `trash_empty_source`; 整理任务 payload 可覆盖.
- 为真时: 整理后全库扫描, 将递归无视频的目录整夹移入 `.amane_trash`.
- 不碰库根、回收站目录、刮削失败输出目录 (`fail_dir`).

见 [task-system.md](task-system.md) `ORGANIZE`.

## 插件连通测试

- 影片元数据插件可选声明 `supports_connectivity_test` 并实现 `FilmSourceProvider.test`.
- `POST /api/plugins/{id}/test` 用当前 (可覆盖) 配置临时构造 provider 做连通 / Cookie 检查, 不入队、不写配置.
- 仅声明支持的插件在配置页显示测试按钮; 内置站点不走此接口.
- 与上游「网络检测」(`POST /api/network/check` / `check_connectivity`) 并存: 网络检测覆盖全部配置来源; 本接口面向单插件试配置.

见 [plugins.md](plugins.md).

## 插件可选 TLS 指纹

- `WebClient.request` 接受可选 `impersonate` (curl_cffi 浏览器类型), 覆盖本请求指纹; 省略则用会话默认.
- 与上游浏览器池 / Solver (`network.browser`) 并存: 指纹覆盖仍供插件按请求对齐 Cookie 浏览器; 桌面端浏览器引擎边界见上游文档.

见 [plugins.md](plugins.md).

## 版本线

本仓库 CHANGELOG 在上游发版条目之上另以 `v1.0.x` 记录独有能力. 官方对照点: 共同祖先约 **0.20.0**; 分支 `merge/upstream-031-safe` 已合入上游 **0.20.1–0.31.0** 的**无冲突文件子集** (仅上游改动过的路径). 双边均改动的约 81 个文件、全部 Alembic migration、以及依赖双边文件的接线 (如 `organize/file.py` 对 `library.rules.POINTER_EXTENSIONS`、`aggregate/__init__.py` 对 `engine.LoadRules`、新站工厂注册) **尚未合入**, 留待冲突合并阶段. 本节所列 fork 能力仍全部保留.

合并 `upstream/main` 冲突区后必须确认 Alembic 仅有一个 head, 再发版; 流程见 [database.md](database.md)「并入上游时的 revision 图」.
