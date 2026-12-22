# p5.js Sketchbook

**[打开互动作品集 ↗](https://wujing066-spec.github.io/p5js-sketches/)**　·　[wujing066-spec](https://github.com/wujing066-spec)

这里记录我用代码画画的练习。把字母排成云，把音符从纸上扫下来，或者让一团线慢慢长成屋子。每件作品都可以单独打开，和源码放在同一个目录里。

## 作品目录

点作品名开始预览，点右侧的链接查看源码。编号沿用练习顺序。

| 编号 | 在线预览 | 形式 | 玩法与画面 | 源码 |
| --- | --- | --- | --- | --- |
| 01 | [代码猪](https://wujing066-spec.github.io/p5js-sketches/sketches/01-code-pig/) | 互动 | 点一下剪影，再划过猪身，让字符落下堆积。 | [p5.js + Matter.js](./sketches/01-code-pig/) |
| 02 | [燕子来信](https://wujing066-spec.github.io/p5js-sketches/sketches/02-spring-letter/) | 互动 | 等信封打开，点画面请白色燕子来送花。 | [p5.js](./sketches/02-spring-letter/) |
| 03 | [字母碎纸机](https://wujing066-spec.github.io/p5js-sketches/sketches/03-shredder/) | 动画 | 白纸卷入碎纸机，等大的英文字母落地堆积。10 秒。 | [p5.js + Matter.js](./sketches/03-shredder/) |
| 05 | [音符喷泉](https://wujing066-spec.github.io/p5js-sketches/sketches/05-note-fountain/) | 互动 | 划过五线谱，或点「播放演示」，看音符脱离谱线。 | [p5.js + Matter.js](./sketches/05-note-fountain/) |
| 06 | [字符花丛](https://wujing066-spec.github.io/p5js-sketches/sketches/06-letter-garden/) | 动画 | 花丛从细线上长出，右侧吹来的风带走彩色字母。14 秒。 | [Canvas](./sketches/06-letter-garden/) |
| 07 | [坠落](https://wujing066-spec.github.io/p5js-sketches/sketches/07-falling-words/) | 动画 | 人物下落时闪现汉字，触地后逐层散开。8 秒，金属碰撞声可选。 | [Canvas + Matter.js](./sketches/07-falling-words/) |
| 08 | [蓝粉字母雨](https://wujing066-spec.github.io/p5js-sketches/sketches/08-letter-rain/) | 互动 | 移动指针拨开雨滴，点击加一阵雨，看倒影与涟漪。 | [p5.js](./sketches/08-letter-rain/) |
| 10 | [字符晾衣绳](https://wujing066-spec.github.io/p5js-sketches/sketches/10-laundry/) | 互动 | 点画面起风，衣摆上的字母从右向左飘落。 | [p5.js](./sketches/10-laundry/) |
| 11 | [字符云](https://wujing066-spec.github.io/p5js-sketches/sketches/11-cloud-tiles/) | 互动 | 点击一朵云，保留明暗的字符拼片会翻转下落。 | [p5.js](./sketches/11-cloud-tiles/) |
| 14 | [线长成屋](https://wujing066-spec.github.io/p5js-sketches/sketches/14-thread-figure-house/) | 互动 | 反复划过胸口，红线落地变黑，线堆向上长成房屋。 | [Canvas](./sketches/14-thread-figure-house/) |
| 15 | [弹簧圣诞树](https://wujing066-spec.github.io/p5js-sketches/sketches/15-christmas-tree-spring-film/) | 动画 | 红星压下，五层圆盘弹开再回拢，光球绕树旋转。12 秒。 | [p5.js](./sketches/15-christmas-tree-spring-film/) |
| 16 | [礼盒圣诞树](https://wujing066-spec.github.io/p5js-sketches/sketches/16-gift-tree-film/) | 动画 | 礼盒依次落位，顶盒整体移走，金星弹起。25 秒。 | [p5.js](./sketches/16-gift-tree-film/) |
| 19 | [滚 · 霓虹弹跳](https://wujing066-spec.github.io/p5js-sketches/sketches/19-neon-bounce/) | 动画 | 点击播放。彩色的「滚」字分批跃下楼梯，每次落地都会响起弹球声。20.4 秒。 | [p5.js](./sketches/19-neon-bounce/) |
| 21 | [好的收到](https://wujing066-spec.github.io/p5js-sketches/sketches/21-message-tie/) | 动画 | 点击播放。27 条「好的收到」伴着提示音从两侧弹出，在白衬衫上叠成领带。9.6 秒。 | [p5.js](./sketches/21-message-tie/) |

《滚 · 霓虹弹跳》和《好的收到》的音效由浏览器实时合成。点击画面可播放或暂停，拖动进度条可查看任意一刻。

## 在本地运行

下载并解压整个仓库，打开根目录的 **index.html**，也可以单独打开作品目录下的 **index.html**。保留目录层级即可，无需安装依赖。浏览器如果限制本地文件通信，可在仓库根目录运行 `python -m http.server 8000`，再访问 [localhost:8000](http://localhost:8000/)。

## 文件与新增练习

- `sketches/` 里每件作品一个文件夹。`sketch.js` 存放绘图逻辑，乐谱、文字排版或动画时间线等较长的部分单独放在同级文件。
- `gallery.js` 是首页目录。新增作品时在 `sketches/` 下新建目录，放入 `index.html` 和源码，在目录表中填写编号、文件夹名、标题、形式、技术和玩法。
- `assets/` 存放首页、播放控制和预览逻辑。缩略图在浏览器中实时生成。新作品可在入口末尾载入 `../../assets/thumbnail.js`，通过 `data-number` 传入编号。默认读取第一张画布，需要指定时刻时可在该脚本中增加分支。
- `vendor/` 保存运行时依赖。作品采用 p5.js 或原生 Canvas 2D，部分碰撞模拟使用 Matter.js。

## 使用的库与图标

- [p5.js 1.11.11 源码](https://github.com/processing/p5.js/tree/v1.11.11) · [LGPL 2.1](./vendor/p5.LICENSE.txt)
- [Matter.js 0.20.0 源码](https://github.com/liabru/matter-js/tree/0.20.0) · [MIT](./vendor/matter.LICENSE.txt)
- 《代码猪》的光标用 [Simple Icons 13.21.0](https://cdn.jsdelivr.net/npm/simple-icons@13.21.0/icons/openai.svg) 中的 OpenAI 标志路径绘制。
