# 第三方许可与来源

本插件的原创代码与图标按本任务提供。浏览器产物内嵌以下第三方代码；许可分别保留，不能把整份 Viz / Graphviz 组合误标为纯 MIT。

## PlantUML 1.2026.10

- 官方浏览器包：`@plantuml/core@1.2026.10`，TeaVM / JavaScript 构建。
- Copyright (C) 2009-2024 Arnaud Roques；原版权与许可见 `licenses/PlantUML-MIT.txt`。
- 许可：MIT。官方说明：<https://github.com/plantuml/plantuml/blob/v1.2026.10/PUBLISHING_NPM.md>。
- 官方源码与发布：<https://github.com/plantuml/plantuml/tree/v1.2026.10>。
- 固定 npm 包 SHA-512 integrity：`sha512-m67zsiUiJGAUfrk7xM2i3b9Y8HPefXder+v7STblGZgW96GUOnJTCBfJAX1d9ElDzV9d7zrEJO9S7/FHfkaGMg==`。
- 原包 LICENSE 末尾“IGY / Install GraphViz by Yourself”属于发布模板残留；本次浏览器构建随包内含 Viz / Graphviz，不要求用户安装 dot.exe。
- 图的主内容仍归图表源码作者所有；生成图像不要求署名 PlantUML。

## Viz.js 3.24.0

- Copyright (c) Michael Daines；MIT，见 `licenses/Viz-js-MIT.txt`。
- 对应源码提交与许可：<https://github.com/mdaines/viz-js/tree/0b57111ca020cc19fd4034ce880245c5e8e786b2>。
- 本次仅使用官方 PlantUML 浏览器包随附的内嵌构建，没有修改 Viz.js 源码。

## Graphviz 14.1.1

- 包含在官方 Viz.js 构建中，许可：Eclipse Public License 1.0，完整原文见 `licenses/Graphviz-EPL-1.0.txt`。
- 官方对应版本源码：<https://gitlab.com/graphviz/graphviz/-/tree/14.1.1>。
- 可获取的对应源码归档：<https://gitlab.com/graphviz/graphviz/-/archive/14.1.1/graphviz-14.1.1.tar.gz>。
- 官方许可原文：<https://gitlab.com/graphviz/graphviz/-/blob/14.1.1/LICENSE>。
- 原始版权归 Graphviz 各贡献者所有。本插件没有修改 Graphviz 源码，仅分发上游随 Viz.js 提供的对象代码。以上公开、精确版本源码位置提供对应源码获取方式。
- Graphviz 的许可适用于自身对象代码；不表示插件其他独立文件也按 EPL 许可。

## Expat 2.7.3

- Copyright (c) 1998-2000 Thai Open Source Software Center Ltd and Clark Cooper；Copyright (c) 2001-2025 Expat maintainers。
- MIT，见 `licenses/Expat-MIT.txt`。
- 对应源码与许可：<https://github.com/libexpat/libexpat/tree/R_2_7_3/expat>。

## DOMPurify 3.5.2 与 css-tree 3.2.1

- DOMPurify：Apache-2.0 OR MPL-2.0，详见安装包内 `node_modules/dompurify/LICENSE` 与 `LICENSE-MPL`。
- css-tree：MIT，详见安装包内 `node_modules/css-tree/LICENSE`。
- 对应项目：<https://github.com/cure53/DOMPurify>、<https://github.com/csstree/csstree>。

## 参考实现

DSH 接入及交互参考本用户已安装的 `@stealthyi/dsh-mermaid-renderer`。没有修改该插件的文件、图标或配置。插件的自有图标与界面图形为新绘制的几何图形。
