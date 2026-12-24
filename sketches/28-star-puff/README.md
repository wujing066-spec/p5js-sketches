# 星芒蒲公英

[在线预览](https://wujing066-spec.github.io/p5js-sketches/sketches/28-star-puff/) · [查看《星芒蒲公英 · 风起》](https://wujing066-spec.github.io/p5js-sketches/sketches/29-star-puff-wind/) · [全部作品](../../README.md)

夜空下，几粒蒲公英种子从小刺猬背上飘起。刺猬眼里映着粉色的星光和蓝绿色的夜色。

## 打开和保存

下载并解压整个仓库后，双击本目录的 `index.html`。仓库内已包含 p5.js 1.11.11，无需联网。画面为 3∶4 竖幅，默认输出 2250 × 3000 像素。

- **S** 保存当前画面为 PNG。
- **R** 重新排列冠毛和空中的飞絮，保留刺猬的姿态和构图。
- 刷新页面可恢复初始构图。

在 p5.js Web Editor 中，可将 `sketch.js` 全文复制到编辑器里同名的文件中运行。整个画面使用 p5.js 和 Canvas 2D 生成，无需加载图片。

## 修改画面

| 在 sketch.js 中查找 | 绘制内容 |
| --- | --- |
| `night`、`footlights` | 夜空的颜色层次、远处的星星和地面的阴影 |
| `burst`、`cross`、`roseStar` | 弧形八芒星、十字星和粉色小星 |
| `breeze`、`seedInWind` | 浮空种子的位置、角度、绒毛与细梗 |
| `pappus`、`cloak`、`collar` | 背部和肩颈的绒球、细刺和高光 |
| `fuzz`、`trunk`、`face` | 局部毛发的长度、方向与明暗，以及刺猬体态 |
| `facialSilk`、`eye` | 面部毛流、眼睑、虹膜与瞳孔上的倒影 |
| `nose`、`muzzle`、`whiskers` | 鼻翼、嘴角、舌尖和胡须 |
| `paw`、`digit`、`farPaws` | 四脚的远近、趾节、爪尖和阴影 |
| `paper` | 套色与纸面颗粒 |
| `drawPrint` | 分层顺序和主体位置 |

构图使用 1125 × 1500 的逻辑坐标。浏览器地址末尾加上 `?thumb` 即可按这个尺寸绘制。第三方依赖和对应许可证放在仓库根目录的 [vendor](../../vendor/) 中。
