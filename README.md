# AI Agent 论文雷达

一个中文 AI Agent 论文阅读器。沿着 Excalidraw 研究地图找到关心的问题，点开论文即可查看作者与团队、前人工作、方法、实验和证据来源。

可以先从[近半年 Agent 代表作](Collections/frontier-2026-11.md)开始，也可以直接浏览[每日论文](DailyPapers)和[论文笔记](论文笔记)。专题逐篇记录首发日期、正式发表情况、外部团队如何使用这项工作，以及查询引用数的日期。

## 本地阅读

下载仓库后，用现代浏览器打开根目录的 `index.html`。网页已内嵌论文、画布和字体。也可以在仓库根目录启动本地服务。

```sh
python3 reader/serve.py
```

在浏览器访问 [http://127.0.0.1:8769/](http://127.0.0.1:8769/)。从“地图目录”可按方向定位，也可以直接选论文。要自行调整节点，可将根目录的 [Excalidraw 场景文件](AI-Agent-研究地图.excalidraw)导入 Excalidraw。

## 更新论文

日报源文件放在 `DailyPapers/`，跨日期的精选放在 `Collections/`。每篇精读按 arXiv ID 保存在 `reader/reviews/`，研究方向定义在 `reader/taxonomy.json`。新增或修改内容后，在仓库根目录运行以下命令重新生成阅读页和研究地图。

```sh
python3 reader/build.py
```

论文发现与筛选用到 [dailypaper-skills](https://github.com/huangkiki/dailypaper-skills)。需要定时更新时，在自己的 Agent 环境中配置调度。精读内容格式见[审稿式精读说明](reader/审稿式精读.md)。

修改画布组件后，先在 `reader/canvas/` 中运行 `npm ci` 和 `npm run build`，然后重新生成阅读页。画布及内嵌字体的授权说明见 [NOTICE](reader/canvas/NOTICE.txt)。
