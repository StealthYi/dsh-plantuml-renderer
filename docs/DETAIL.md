# PlantUML 图表工具

在 DSH 对话和 Markdown 文档中渲染 PlantUML 图表，与现有 Mermaid 插件共存。

## 使用方法

在回答或 Markdown 文档中写 `plantuml`、`puml` 或 `uml` 代码块。代码块完成后自动显示图表；没有 `@startuml` / `@enduml` 时，工具会自动补全。

```plantuml
@startuml
Alice -> Bob : Hello
Bob --> Alice : PlantUML
@enduml
```

在右侧栏指南中选择 **PlantUML 工具**，可以编辑源码、选择时序图 / 类图 / 活动图 / 用例图 / 状态图 / 组件图 / 甘特图 / 思维导图示例、查看图表、复制 Markdown，以及导出源码、SVG 和 PNG。

点击 **检查 4 类示例** 会在本机实际渲染四种图表。源码修改后会明确提示预览过期；点击 **立即预览** 更新。Ctrl/⌘ + Enter 也可以刷新。

## 图表操作

支持源码切换、适应宽度、放大缩小、Ctrl/⌘ + 滚轮缩放，以及全屏查看。全屏用 Escape 关闭并恢复焦点。PNG 在本机浏览器 Canvas 中以 2 倍尺寸导出，最长边限制为 8192 像素、总像素限制为 1600 万。

## 本地渲染与边界

- 使用固定版本的官方 `@plantuml/core` TeaVM 引擎和内置 Graphviz，不调用在线 PlantUML 服务，不需要 Java 或 dot.exe。
- 引擎在插件拥有的隐藏、仅允许脚本的沙箱帧内运行，不对用户展示独立 HTML 页面。框架内禁用网络访问，CSP 禁止连接外部站点。
- SVG 经 DOMPurify 与 CSS 白名单处理，再以图片显示。删除引擎嵌入的源码元数据，图表链接与脚本不执行。
- 源码和单篇文档有大小限制，渲染超时会销毁并重建执行帧；错误保留源码，可修正后重试。
- 每个代码块仅支持一张图。外部 include、远程图片和重型标准库（如 C4、AWS、IBM 等）不加载，请将所需内容内联。
- 图内颜色随 DSH 深浅主题更新。PNG 默认使用固定浅色或深色背景，不以自定义 CSS 主题色作为画布背景。

## 兼容说明

对话使用 DSH 原生 Markdown fence 扩展点。文档内联沿用当前 Mermaid 插件的 Markdown delegate 兼容接口，明确保留其他 delegate 导航和 Mermaid 的渲染链；不直接修改 Mermaid 文件。该接口针对 DSH 0.4.0-alpha.2，升级后需要复测。
