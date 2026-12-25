# 设计师的泡泡纸

[在线预览](https://wujing066-spec.github.io/p5js-sketches/sketches/32-design-bubbles/) · [全部作品](../../README.md)

下载完整仓库后，打开本目录的 index.html。鼠标按下或触屏点按一颗气泡，薄膜凹陷，内部的图标沿落点裂开。彩色碎片在密封的透明夹层中碰撞、沉降。点过的气泡保持压扁状态。

- R 或回转箭头恢复整张泡泡纸。
- M 或扬声器按钮切换静音。浏览器在首次点按后启用音频。
- S 将当前画面保存为 PNG。

## 文件

- material.js 用 p5.js 与矢量路径绘制 11 种软件标志。薄膜高度场控制折射、压边和褶皱。
- sketch.js 实现点击检测、局部压痕、Voronoi 碎裂和固定步长碰撞。所有碎片、微粒、裂纹和阴影均限定在当前薄膜轮廓内。
- sound.js 根据点击位置混合 48 kHz 声音。PRESS 为按下到破裂的间隔，默认 0.20 秒。
- foley.js 内嵌 Sound 生成的气泡破裂和薄膜摩擦音效节选。离线使用无需额外下载。
- demonstration.js 记录演示视频的点击位置和运镜时间。手动交互模式不加载这个文件。
- 仓库根目录的 [vendor](../../vendor/) 包含 p5.js 1.11.11 及许可文本。

## 重现演示

浏览器打开 index.html?export&w=1080 后，在页面加载完毕时加载 demonstration.js。等待 window.prepared 为真，从第 0 帧起按顺序调用 shot(i/50)，每次读取 canvas。共 640 帧，成片 1080 × 1440，时长 12.8 秒。soundtrack() 返回 Base64 编码的双声道 48 kHz PCM16 小端数据。

画面由代码重绘，未使用参考图文件。图标为近似绘制，相关商标归各自权利人所有。
