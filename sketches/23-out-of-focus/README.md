# 失焦

点击播放，拖动进度条查看玻璃开裂、悬停、剥落和空框坠落的不同瞬间。时长 20 秒。浏览器首次打开需要生成二十套镜面与碎片。

下载完整仓库后打开 index.html。sketch.js 和 stages.js 生成独立镜框和镜片，fracture.js 计算裂纹，scene.js 控制碎片轨迹，camera.js 控制镜头，sound.js 在浏览器合成声响，player.js 同步声画。五官使用 ../../assets/faces.js 的曲线和明暗绘制。

## 导出原版配音

网页用 JavaScript 实时配音。需要单独导出视频版配音时，请安装 Python 和 NumPy，在本目录运行 python score.py。脚本读取 cues.json 中的 20 组破裂与坠落时间，生成 48 kHz 双声道的 prism.wav。
