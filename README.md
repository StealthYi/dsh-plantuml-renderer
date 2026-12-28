# DSH PlantUML 渲染工具

参考当前 `@stealthyi/dsh-mermaid-renderer` 的实现方式，为 DeepSeek Harness Web / Desktop 提供 PlantUML 渲染。

包名：`@stealthyi/dsh-plantuml-renderer`，版本：`1.0.0-beta.1`（pre-release）。当前运行 DSH：`0.4.0-alpha.2`，兼容范围：`^0.4.0-alpha.2`。发布记录见 [GitHub Releases](https://github.com/StealthYi/dsh-plantuml-renderer/releases)。

## 已实现

- 对话中的 `plantuml`、`puml`、`uml` 代码块自动渲染，流式输出期间保留原生代码块。
- Markdown 文档内联渲染；与已启用的 Mermaid 插件共存，保留其他代码的 delegate 和导航能力。
- 右侧栏 **PlantUML 工具**：源码编辑、8 类示例、立即预览、本机草稿、复制 Markdown、下载源码、SVG / PNG 导出。
- 源码切换、复制、缩放、适应宽度、全屏查看、错误时保留源码与重试。
- 固定官方 `@plantuml/core@1.2026.10` 与内置 Graphviz，完全本地渲染，不调用模型、CDN 或在线 PlantUML 服务。
- 隐藏的 `allow-scripts` 沙箱 srcdoc 帧作为执行环境，禁止网络连接和文件加载；SVG 净化后仅以图片展示。

## 使用

````markdown
```plantuml
@startuml
Alice -> Bob : Hello
Bob --> Alice : PlantUML
@enduml
```
````

没有 `@startuml` / `@enduml` 的源码会自动补全。流式回答完成后才渲染。右侧栏指南中的 **PlantUML 工具** 提供编辑器与示例。修改编辑器后点击 **立即预览** 刷新；过期预览会显示提示，并暂停 SVG / PNG 导出。Ctrl/⌘ + Enter 可立即刷新。

## 安装

插件已经构建出 [client.js](./client.js)。在 DSH 的 **Plugins → Add plugin** 选择本目录即可安装并启用。也可以让 DSH 的插件管理工具选择本插件目录；不需要在用户配置目录手工改 package.json 或 cordis.patch.yml。

运行时不需要 `npm install`、Java、Graphviz 或额外服务器。`node_modules` 只用于修改源码后重新构建，不属于运行时安装依赖。

发布页面提供 `dsh-plantuml-renderer-1.0.0-beta.1.zip`。解压后，在 **Plugins → Add plugin** 选择解压目录即可安装；仓库中的构建产物 `client.js` 也已包含运行依赖。

## 开发与测试

```powershell
cd dsh-plantuml-renderer
npm install
npm run check
```

- `src/`：渲染执行、生命周期、安全处理、UI 和 DSH 接入源码。
- `client.js`：包含 PlantUML / 主题 / Graphviz 的可直接安装产物。
- `test/`：源码边界、队列、握手、超时恢复、文档共存与资源清单测试。
- `examples/render-demo.md`：对话与 Mermaid 共存的渲染示例。
- `docs/DETAIL.md`：插件详情页使用说明。
- `licenses/` 与 `THIRD_PARTY_NOTICES.md`：第三方许可与来源。
- `RELEASE_NOTES_1.0.0-beta.1.md`：本次 pre-release 的功能与验证范围。

重新构建只需要 `npm run build`。测试使用 Node 内置测试器。浏览器的真实 SVG 绘制、主题与交互验收不能由 Node 单元测试代替；最终验证记录见 `ACCEPTANCE.md`。

## 边界与兼容性

- 单个代码块只支持一张图；图表示例包括时序、类、活动、用例、状态、组件、甘特图与思维导图。
- 源码上限 100,000 字符，单篇文档上限 2,000,000 字符，SVG 上限 3 MiB，宽高上限 8192 像素。
- 不加载外部 include、远程图像、C4 / AWS / IBM 等重型标准库。图内链接、脚本、动画与外部 CSS 资源会被移除。
- 沙箱帧不是独立页面。当前官方引擎生成 SVG 时需要 DOM，不能直接放入普通 Web Worker；重图可能占用页面进程资源，源码限制与超时 / 销毁 / 重建机制用于约束恢复行为。
- 对话扩展使用原生 `conversation.chat.markdown.fence`。文档级内联沿用用户指定参考插件的 `@deepseek-ai/dsh-client-ui-primitives/client` 历史兼容接口，通过 Builtin Markdown key 的负 priority 和 slot revision 订阅保留 Mermaid 包装链。该接入面向当前 alpha 版本，DSH 升级后需要重新验证。
- 只识别显式代码块语言，不扫描其他插件 DOM、不修改对话记录或 Markdown 原文件。草稿仅保存在浏览器 localStorage。
- PNG 在本机以 Canvas 导出，固定浅色 / 深色背景，最长边 8192 像素、总像素 16,000,000。

## English

Install this directory through DSH **Plugins → Add plugin**. This pre-release is `1.0.0-beta.1`. Use a `plantuml`, `puml`, or `uml` fence in a reply or Markdown document. The PlantUML engine and Graphviz layout are bundled and run locally; no Java, Graphviz installation, separate server, or CDN is required.

Open **PlantUML tool** in the right-sidebar guide to edit source, try examples, copy Markdown, and export source, SVG or PNG. Existing Mermaid rendering is preserved. External includes, network resources and heavyweight standard libraries are not loaded.
