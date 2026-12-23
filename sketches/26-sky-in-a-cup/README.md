# 杯中云海

[在线预览](https://wujing066-spec.github.io/p5js-sketches/sketches/26-sky-in-a-cup/) · [查看《杯中云海 · 一勺晚霞》](https://wujing066-spec.github.io/p5js-sketches/sketches/27-sunset-stir/) · [全部作品](../../README.md)

玫瑰色的海面收在一只瓷杯里。一架白色小飞机穿过云层，杯沿和银勺接住云缝里透出的光。

## 打开与保存

下载并解压整个仓库后，双击本目录的 `index.html`。在页面上按 **S**，即可保存 1800 × 2400 像素、宽高比 3∶4 的 PNG。建议用 Chrome 或 Edge 打开。页面自带 p5.js，断网也能运行。

在 p5.js Web Editor 中使用时，将 `sketch.js` 的内容完整粘贴到编辑器同名文件中即可。作品使用 p5.js 全局模式。

## 修改画面

| 在 sketch.js 中查找 | 可调整的内容 |
| --- | --- |
| `backdrop`、`saucer` | 背景放射光、杯碟和投影 |
| `silver`、`handle`、`bodyGlaze`、`porcelain` | 银勺、杯柄、瓷杯轮廓和釉面反光 |
| `clouds`、`cumulus`、`cloudPalette` | 每簇云的位置、体积、阴影和颜色 |
| `sea`、`splinters` | 水面渐变、倒影和星芒 |
| `littlePlane` | 小飞机的造型、位置、角度和投影 |
| `grain` | 最后一层粉彩纸纹 |
| `build` | 输出分辨率和各层绘制顺序 |

逻辑画布宽 1000，高 1333⅓。原构图左右各扩出约 53 个单位。所有层均由代码绘制，随机种子固定。源码没有载入图片，也不依赖外部字体或网络资源。

[../../vendor/](../../vendor/) 内含 p5.js 1.11.11 和对应的许可文件。
