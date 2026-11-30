# 我们的雨后庭院任务草案

状态：尚未执行。以下为本库原创意图与验收要求，不是官方提示词，也不是可导入ComfyUI的工作流JSON。需选择匹配模型、节点、素材与运行环境后实施。

目标：使用我们有使用权的庭院参考图，先制作一张雨后关键帧，再规划一段约5秒的自然轻动素材。
图像意图：A quiet courtyard after rain, soft overcast daylight, muted sage greens, damp stone, a small pool with subtle reflections, delicate water droplets on leaves, calm composition and restrained contrast. Respect the layout and main subjects of the provided reference.
视频意图：A locked-off view of the courtyard after rain. A few leaves move gently, one droplet falls, small ripples spread across the water. Subtle natural motion, stable architecture and subject appearance, quiet pacing, no camera orbit or dramatic transition.
流程：从支持所选模型的官方模板开始，核对输入、模型文件与节点版本。图像确认后再进入匹配的图生视频流程，不直接把基础图生图节点当成视频工作流。
第一轮比较：固定参考图、模型、提示词、尺寸和种子，先只比较一项与参考保留程度相关的设置。基础图生图可考虑两档denoise；实际值应结合模型和测试决定，不把示意数值当成效果保证。
第二轮修改：只调整一项，例如光线词或运动描述。另存流程与输出，记录种子、参数、输入文件标识、耗时和失败情况。
验收：人物与建筑是否偏移，叶动与水纹是否自然，画面是否闪烁。5秒目标、固定镜头和形象稳定都是待验证要求，不能写成已实现结果。
交付：输入图、关键帧、视频素材、工作流JSON、模型与节点版本和修改记录。短片字幕、声音和最终编排另行制作。
