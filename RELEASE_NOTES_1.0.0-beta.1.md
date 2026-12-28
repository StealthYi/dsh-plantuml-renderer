# 1.0.0-beta.1 — 首个 GitHub pre-release

这是用于验证的 beta 版本，不是稳定版 1.0.0。

## 功能

- 在 DSH 对话和 Markdown 文档中渲染 `plantuml`、`puml`、`uml` 代码块。
- 与当前 Mermaid 插件共存，保留已有 Markdown delegate 与导航能力。
- 右侧栏 PlantUML 工具提供源码编辑、8 类示例、本机草稿、复制 Markdown，以及源码、SVG、PNG 导出。
- 支持源码切换、缩放、适应宽度、全屏、错误源码保留和重试。
- SVG 下载按钮显示明确的“SVG”文字，与 PNG 按钮保持一致。
- 当前文档和插件包已清理本地目录信息，并增加自动隐私检查。
- 固定官方 `@plantuml/core@1.2026.10`，包含内置 Graphviz，本地渲染，不需要 Java、dot.exe、独立服务器、模型调用或 CDN。

## 安全与恢复

- 在隐藏的 allow-scripts-only 沙箱帧中运行引擎，禁止外部连接和文件加载。
- SVG 经 DOMPurify 与 CSS 白名单净化，以图片显示，删除源码元数据，不执行图内链接和脚本。
- 限制源码、文档、SVG 和 PNG 尺寸；支持取消、共享缓存、双向握手、超时后销毁并重建执行帧。
- 不加载外部 include、远程图片和 C4 / AWS / IBM 等重型标准库。

## 验证

- 构建产物与 JavaScript 语法检查通过。
- 21 项 Node 回归测试全部通过。
- 已安装并注册到 DSH `0.4.0-alpha.2`，运行时文档包装链检查正常。
- 用户已在真实页面确认 Markdown 的 PlantUML 内联渲染可用。
- 其他交互、中文显示、深浅主题和与 Mermaid 同文档的可见共存仍需继续验收。

## 安装

下载 `dsh-plantuml-renderer-1.0.0-beta.1.zip`，解压后通过 DSH **Plugins → Add plugin** 选择解压目录。构建产物已包含运行依赖，不需要额外安装 Java 或启动服务。

当前兼容范围为 DSH `^0.4.0-alpha.2`。Markdown 文档接入使用当前 alpha 版本的兼容接口，DSH 升级后需要重新验证。

## 第三方许可

PlantUML、Viz.js、Graphviz、Expat、DOMPurify 和 css-tree 的许可及对应源码获取方式见 `THIRD_PARTY_NOTICES.md` 与 `licenses/`。图表内容在本地处理，不发送到在线 PlantUML 服务。
