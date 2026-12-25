# 翻开杭州

[在线预览](https://wujing066-spec.github.io/p5js-sketches/sketches/31-hangzhou-book/) · [全部作品](../../README.md)

下载完整仓库后打开本目录的 index.html。需要支持 WebGL 2 的浏览器。p5.js 和许可文件放在仓库根目录的 [vendor](../../vendor/) 中。

点击画面或按空格键播放和暂停。左右键逐帧检查，R 重播。点选 01 至 18 可停在对应镜头的代表帧，并查看画面描述与运镜。可用保存画帧按钮导出浏览器画布的 PNG。

点击「翻页慢放」下的三个按钮，可以单独用半速回看折叠与展开。每段播完自动暂停，点画面以正常速度继续。

点「细节回看」下方的六个按钮，可从花落湖面、白鹭展翅、檐角风铃、猫爪落地、船灯水纹或江畔流光直接开始播放。点击作品下的场景按钮可以直接跳转，拖动时间轴可暂停在任意一帧。

sketch.js 中 textures 与 paperProps 生成纸面图案，leaf 控制单张纸的弯曲和回弹，spread 控制两页之间的立体结构，cuts 与 waterCamera 记录切换前后的机位，dolly 与 look 控制运动，drawCat 和 catCel 分别计算白猫的跳跃轨迹与四肢动作，petalPosition 控制跨镜头的花瓣，sparks 绘制烟花。控制台可用 Film.seek(20.98) 查看白猫腾空的瞬间。

镜头 01 是石塔和落花，镜头 03 跟随白鹭，镜头 07 是雷峰塔檐角的风铃，镜头 08 是落日，镜头 11 是白猫轻跃，镜头 12 跟随花瓣落向水面，镜头 18 是烟花特写和淡出。

foldState 根据纸张角度计算开合进度。paperStage 将各层固定在纸面上，crease 与 pleat 控制折痕，pillar 和 globe 分别处理塔檐叠放和球体展开。reframe 负责特写与连续运镜。detailPrints 创建细节纹理，firstSpring 绘制入水的花，eaveBell 控制风铃，pawPetals 绘制猫爪带起的小花瓣，lanternBoat 绘制灯船和桨下的细纹。

score 各行的第一个值是成片秒数，第二个值是对应的动作时间。cueTime 函数把实际播放时间转换为动画的内部时间，调整第一列就能修改段落节奏。

时长 36 秒。浏览器播放按设备性能实时计算。sound.js 依据四页的时间线合成翻页、风铃、水声、猫爪和烟花等音效。首次点击画面或播放按钮后开始，拖动、暂停和慢放会同步更新声音。
