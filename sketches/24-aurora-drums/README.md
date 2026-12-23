# 极光鼓组

[在线预览](https://wujing066-spec.github.io/p5js-sketches/sketches/24-aurora-drums/) · [查看《极光鼓组 · 星光节拍》](https://wujing066-spec.github.io/p5js-sketches/sketches/25-starlight-beat/) · [全部作品](../../README.md)

用 p5.js 和 Canvas 2D 绘制的 3∶4 竖幅静帧。坐标系为 1086 × 1448，默认导出 2172 × 2896 像素。主体、光线、投影和颗粒全部来自代码，无需底图、字体包或网络连接。

## 打开和保存

下载并解压整个仓库后，用浏览器打开本目录的 `index.html`。按 **G** 切换制图辅助线，按 **S** 保存当前画面的 PNG。屏幕下方的按钮具有相同功能，保存时只输出画布。

也可以把 sketch.js 的全部内容粘贴到 p5.js Web Editor 的同名文件中运行。离线版本使用 p5.js 1.11.11，库及许可证位于仓库根目录的 [vendor](../../vendor/) 中。

## 调整画面

- renderKit() 定义物件的叠放顺序。drum() 与 cymbal() 的前四个参数分别是中心横坐标、纵坐标、横向半径、纵向半径。
- skin() 控制鼓皮的折射和星尘。shell()、hoop() 和 lug() 控制鼓身、鼓圈和调音螺栓。
- supports()、footwork()、throneBase() 管理支架、踏板和鼓凳。bass() 绘制底鼓和上方的通鼓支座。
- sky() 的 rays 数组描述每道背景光的角度、扩散宽度、RGB 分量和强度。
- guides() 单独绘制几何线。切换时复用原画，画面颗粒不会变化。
- scaleFactor 控制像素倍率，设为 1 即可按 1086 × 1448 输出。
