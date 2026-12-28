# PlantUML 渲染示例

以下代码块应当在本机显示为图表，普通代码仍保留为代码块。

```plantuml
@startuml
title DSH 本地渲染
Alice -> Bob : Hello
Bob --> Alice : PlantUML
@enduml
```

```mermaid
flowchart LR
  A[Markdown] --> B[DSH] --> C[Mermaid]
```

```plantuml
@startuml
class Diagram {
  +svg: String
  +exportPng(): Blob
}
Diagram --> Renderer
@enduml
```
