export const EXAMPLES = {
  sequence: `@startuml
title 本地 PlantUML 渲染
actor 用户 as User
participant "DSH 页面" as UI
participant "本地渲染引擎" as Engine
User -> UI : 打开 Markdown 文档
UI -> Engine : 渲染 PlantUML 源码
Engine --> UI : 返回 SVG
UI --> User : 显示可缩放的图表
@enduml`,
  class: `@startuml
title 简洁的领域模型
class Document {
  +title: String
  +source: String
  +render(): Diagram
}
class Diagram {
  +svg: String
  +exportPng(): Blob
}
class Renderer {
  +render(source): Diagram
}
Document --> Renderer : 使用
Renderer --> Diagram : 创建
@enduml`,
  activity: `@startuml
title 图表渲染流程
start
读取代码块;
if (代码块已完成?) then (是)
  本机渲染;
  if (语法有效?) then (是)
    净化 SVG;
    显示图表;
  else (否)
    保留源码并显示错误;
  endif
else (否)
  保留普通代码块;
endif
stop
@enduml`,
  usecase: `@startuml
left to right direction
actor 用户
rectangle "DSH PlantUML 工具" {
  usecase "查看图表" as View
  usecase "编辑源码" as Edit
  usecase "导出图片" as Export
}
用户 --> View
用户 --> Edit
用户 --> Export
@enduml`,
  state: `@startuml
title 渲染状态
[*] --> 等待输入
等待输入 --> 渲染中 : 源码完成
渲染中 --> 已显示 : 成功
渲染中 --> 保留源码 : 失败
保留源码 --> 渲染中 : 修正或重试
已显示 --> [*]
@enduml`,
  component: `@startuml
title 本机渲染架构
package "DSH Client" {
  [Markdown 代码块] as Fence
  [图表查看器] as Viewer
  [本地渲染引擎] as Engine
}
Fence --> Viewer
Viewer --> Engine : 发送源码
Engine --> Viewer : 返回 SVG
@enduml`,
  gantt: `@startgantt
title 图表开发计划
Project starts 2026-12-01
[实现本地渲染] lasts 3 days
[验证对话渲染] lasts 2 days
[验证导出与文档] lasts 2 days
[验证对话渲染] starts at [实现本地渲染]'s end
[验证导出与文档] starts at [验证对话渲染]'s end
@endgantt`,
  mindmap: `@startmindmap
title PlantUML 渲染工具
* DSH PlantUML
** 入口
*** 对话代码块
*** Markdown 文档
** 查看器
*** 缩放与全屏
*** 源码与导出
** 本地渲染
*** 官方引擎
*** 沙箱隔离
@endmindmap`,
}
