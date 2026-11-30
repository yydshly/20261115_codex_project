# 同一场雨：PixelFX 有无与一轮返修

2026-11-16，固定现有世界里的池畔机位，做 A / B / C 三版同步对照。不是生成概念图，也没有重画场景；画面直接运行现有 `World` 与 PixelFX 源码。本轮实际验证范围是雨与水纹。

- [本机同步对照页](https://yydshly.github.io/20261115_codex_project/demos/0031-creative-tools-hub/studies/pixelfx.html)：并排播放、逐版放大、暂停、重播、统一停在第 4 秒。
- [12 秒同步对照片](../../media/pixelfx-abc.mp4)，无声；[A 关闭](renders/comparison/off.mp4)、[B 当前](renders/comparison/current.mp4)、[C 返修](renders/comparison/refined.mp4)各有 1280×720 独立版本。
- [完整参数、时间戳、逐帧实验检查与媒体探测记录](comparison-record.json)。

![同一时刻三版真实渲染：左关闭、中当前、右自然风格返修](assets/comparison/triptych-4s.jpg)

## 公平比较的边界

三版使用同一套世界、机位、人物与猫的位置、世界时间、种子和事件。每一帧都比较底层场景像素与世界状态，360 帧一致。A 和 B 在第 4 秒还与返修前保存的原始 RGBA 逐字节一致；原有 `web/world.mjs` 的 SHA256 未改变。

A 只关闭 PixelFX 动态配方的绘制。人物撑伞、树与衣角摆动、烟囱烟、湿地面、水面基础亮纹、灯窗加光继续保留，它们属于原有宿主场景；因此 A 不是完全静态图，也不是完全删除 PixelFX 核心工具。未触碰正常小庭页面或浏览器存档。

## 一轮实际返修

沿用已确认的“人物停留、自然可感”方向，保留像素画风。目标是较平缓的雨、较弱的亮边，让温暖的窗和愿意在雨中停留的人继续成为观看中心。

| 项目 | 当前 B | 返修 C |
| --- | --- | --- |
| 雨量 | 0.40 | 0.22 |
| 雨配方时间速度 | 1× | 0.72×，其他世界动画不变 |
| 雨的加光系数 | 0.45 | 0.14 |
| 雨线配色 | 原雨配方的冷蓝 ramp | 灰蓝与灰绿色 ramp |
| 雨叠层透明度 | 1 | 0.78 |
| 水纹加光系数 | 0.25–0.30 | 0.08 |
| 水纹叠层透明度 | 1 | 0.55 |
| 水纹配色 | 亮蓝青 | 更暗的灰蓝青 |

密度、颜色与光是现有配方参数；雨速通过宿主传入的更新时间缩放，透明度通过宿主效果叠层处理。无需改动上游雨、水纹源码，也没有调用云端图像或视频生成。全部返修集中在新的 `web/effect-comparison.mjs`，保留可直接对照的 B。

## 实测耗时

- 参数返修 + 首轮同帧静帧核对：**138.951 秒，约 2 分 19 秒**，从 08:18:38.589 UTC 至 08:20:57.540 UTC。这是墙钟时间，包含思考、编辑、工具运行与看图，不能称为纯打字时间或通用修改速度。
- 三版各 12 秒、30 fps 视频的模拟、渲染与编码合计：**7.040 秒**。
- 拼接三版并加标签：**2.111 秒**。四个视频均由 FFprobe 确认是 12.000 秒、360 帧、H264、30 fps、无音轨。
- 上述 2 分 19 秒不包含此前的基线/对照工具搭建，也不包含后续播放器、文档与浏览器验收。完整任务起止与分段墙钟耗时写入 `comparison-record.json`；渲染时间是任务总时长中的子项，不重复相加。

## 可见结果与判断

第 4 秒的 B 有明显的冷蓝雨线和亮白水环；C 的雨线更灰、更疏，水纹亮边收弱，水仍有回应。A 保留的小屋、地形、树木、人物与暖窗也说明：场景的大部分视觉基础来自宿主绘景。

我的判断是，C 更接近本次克制的自然方向；这是这一条样本的艺术判断，不是用户偏好测试或量化画质分数。PixelFX 在这里提供的是可快速调整的天气运动与水面反馈，整体画质没有因接入发生质变。雨配方的近处溅水仍主要分布在预设视窗底部，没有与所有地形逐滴碰撞；调少、调暗能缓和存在感，不能替代真正的落点适配。

## 复现

运行环境为 Windows、Node 22、Python 3.10 + Pillow、FFmpeg 6.1.3。字幕标签使用本机可用的 Noto Serif SC 字体，缺失时回退到 Windows 微软雅黑；未复制字体文件。

```powershell
node projects/0013-pixelfx-garden-trial/scripts/comparison-baseline.mjs
node projects/0013-pixelfx-garden-trial/scripts/render-comparison.mjs
python projects/0013-pixelfx-garden-trial/scripts/comparison-layout.py
python projects/0013-pixelfx-garden-trial/scripts/assemble-comparison.py
```

第一步重新保存当前 A/B 基线，会开启新的实验记录；本次历史耗时保留在已交付的 `comparison-record.json` 和本文中，不应把复现的新耗时冒充本次历史耗时。效果与核心库的 MIT 来源见 [web/NOTICE.txt](web/NOTICE.txt)。
