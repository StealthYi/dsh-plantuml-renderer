# 验收记录

本文件区分自动测试、运行时安装证据和真实页面验证。2026-12-28 已完成构建、回归测试、安装和运行时注册检查。用户已在页面中确认 Markdown 的 PlantUML 内联渲染正常。

## 已完成并有证据

- `npm run check` 成功构建 client.js，并通过 index.js / client.js 语法检查。
- Node 回归测试 21 项全部通过：源码与注释边界、共享缓存与取消、握手两种顺序、超时与重新建立执行帧、CSS 安全过滤、文档下一层选择、PNG 尺寸限制、安装资源和 CSP，以及文档和源码的本地路径 / 邮箱隐私检查。传输测试替身不替代浏览器图表绘制验证。
- 当前运行版本：DSH 0.4.0-alpha.2。插件安装和启用结果为 `application: applied`，无安装警告。
- 实时 Client Slots 检查：`plantuml`、`puml`、`uml` 三个 Chat fence 注册均为 active；隐藏 engine-frame 注册为 active。
- 初次文档注册发生 abdicate（PlantUML -2 inactive，Mermaid -1 active）。移除多余 revision hook、重建并重新启用后，再次实时检查确认 PlantUML -2 active=true，Mermaid -1 与官方 builtin 0 active=false。这是显式包装链的预期 winner 状态，不代表 Mermaid 被停用。
- 独立子代理已完成源码与用户流程审查，发现的问题已修复；但审查没有可用的可见页面证据。
- 用户在 2026-12-28 的实际使用中确认 Markdown 的 PlantUML 内联渲染可用。
- 当前文档与源码已审计本地目录及邮箱，不记录用户本机路径；第三方许可的必要版权和署名保留。

## 尚未验证

- DSH 窗口访问权限请求以 `APP_ACCESS_TIMED_OUT` 结束，未获得许可，没有重试窗口控制。
- 中文文字显示、与 Mermaid 同文档的可见共存、普通代码块外观。
- 源码切换、缩放、全屏、下载 SVG/PNG、错误保留与重试的实际交互。
- 深浅主题、窄侧栏、焦点恢复和停用 / 卸载恢复的可见行为。

## 后续页面验收

1. 在右侧栏指南打开 **PlantUML 工具**，点击 **检查 4 类示例**。
2. 打开 `examples/render-demo.md`，检查 PlantUML 与 Mermaid 图、普通代码块的显示。
3. 检查缩放、源码切换、全屏 Escape 和两种图片导出。
4. 切换深浅主题并检查窄侧栏；修正源码观察错误回退与恢复。
