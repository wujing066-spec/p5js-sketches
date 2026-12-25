// 只在这里登记已经放入 sketches/ 的公开作品。每个目录的入口是 index.html。
const works = [
  {
    "id": "01",
    "folder": "01-code-pig",
    "title": "代码猪",
    "kind": "互动",
    "tool": "p5.js + Matter.js",
    "hint": "点一下剪影，再划过猪身，让字符落下堆积。"
  },
  {
    "id": "02",
    "folder": "02-spring-letter",
    "title": "燕子来信",
    "kind": "互动",
    "tool": "p5.js",
    "hint": "等信封打开，点画面请白色燕子来送花。"
  },
  {
    "id": "03",
    "folder": "03-shredder",
    "title": "字母碎纸机",
    "kind": "动画",
    "tool": "p5.js + Matter.js",
    "hint": "白纸卷入碎纸机，等大的英文字母落地堆积。10 秒。"
  },
  {
    "id": "05",
    "folder": "05-note-fountain",
    "title": "音符喷泉",
    "kind": "互动",
    "tool": "p5.js + Matter.js",
    "hint": "划过五线谱，或点「播放演示」，看音符脱离谱线。"
  },
  {
    "id": "06",
    "folder": "06-letter-garden",
    "title": "字符花丛",
    "kind": "动画",
    "tool": "Canvas",
    "hint": "花丛从细线上长出，右侧吹来的风带走彩色字母。14 秒。"
  },
  {
    "id": "07",
    "folder": "07-falling-words",
    "title": "坠落",
    "kind": "动画",
    "tool": "Canvas + Matter.js",
    "hint": "人物下落时闪现汉字，触地后逐层散开。8 秒，金属碰撞声可选。"
  },
  {
    "id": "08",
    "folder": "08-letter-rain",
    "title": "蓝粉字母雨",
    "kind": "互动",
    "tool": "p5.js",
    "hint": "移动指针拨开雨滴，点击加一阵雨，看倒影与涟漪。"
  },
  {
    "id": "10",
    "folder": "10-laundry",
    "title": "字符晾衣绳",
    "kind": "互动",
    "tool": "p5.js",
    "hint": "点画面起风，衣摆上的字母从右向左飘落。"
  },
  {
    "id": "11",
    "folder": "11-cloud-tiles",
    "title": "字符云",
    "kind": "互动",
    "tool": "p5.js",
    "hint": "点击一朵云，保留明暗的字符拼片会翻转下落。"
  },
  {
    "id": "14",
    "folder": "14-thread-figure-house",
    "title": "线长成屋",
    "kind": "互动",
    "tool": "Canvas",
    "hint": "反复划过胸口，红线落地变黑，线堆向上长成房屋。"
  },
  {
    "id": "15",
    "folder": "15-christmas-tree-spring-film",
    "title": "弹簧圣诞树",
    "kind": "动画",
    "tool": "p5.js",
    "hint": "红星压下，五层圆盘弹开再回拢，光球绕树旋转。12 秒。"
  },
  {
    "id": "16",
    "folder": "16-gift-tree-film",
    "title": "礼盒圣诞树",
    "kind": "动画",
    "tool": "p5.js",
    "hint": "礼盒依次落位，顶盒整体移走，金星弹起。25 秒。"
  },
  {
    "id": "19",
    "folder": "19-neon-bounce",
    "title": "滚 · 霓虹弹跳",
    "kind": "动画",
    "tool": "p5.js",
    "hint": "点击播放。彩色的「滚」字分批跃下楼梯，每次落地都会响起弹球声。20.4 秒。"
  },
  {
    "id": "21",
    "folder": "21-message-tie",
    "title": "好的收到",
    "kind": "动画",
    "tool": "p5.js",
    "hint": "点击播放。27 条「好的收到」伴着提示音从两侧弹出，在白衬衫上叠成领带。9.6 秒。"
  },
  {
    "id": "ear-words",
    "folder": "15-ear-words",
    "title": "耳边的话",
    "kind": "动画",
    "tool": "p5.js",
    "hint": "13 句话撞上耳廓，字逐个弹起、下落。点击播放，15 秒。可换本地底图。"
  },
  {
    "id": "snail-diary",
    "folder": "16-snail-diary",
    "title": "蜗牛日记",
    "kind": "静帧",
    "tool": "p5.js",
    "hint": "翻开蓝桌上的横线本，读一篇手写日记。按 S 保存。"
  },
  {
    "id": "swept-diary",
    "folder": "17-swept-diary",
    "title": "扫走日记",
    "kind": "动画",
    "tool": "p5.js",
    "hint": "点击播放。蓝扫把把字扫出纸面，留下伞下的蜗牛。13 秒。"
  },
  {
    "id": "heart",
    "folder": "18-heart",
    "title": "掌心",
    "kind": "静帧",
    "tool": "p5.js",
    "hint": "三只手相互握住手腕，围成一颗水彩心脏。按 S 保存。"
  },
  {
    "id": "heartbeat",
    "folder": "19-heartbeat",
    "title": "掌心 · 交握",
    "kind": "动画",
    "tool": "p5.js",
    "hint": "点击播放。三只手伸向彼此，交握成心脏，随心跳一紧一松。13 秒。"
  },
  {
    "id": "cobalt",
    "folder": "20-cobalt",
    "title": "悬浮 · 蓝印",
    "kind": "静帧",
    "tool": "p5.js",
    "hint": "钴蓝墨点勾出机械手和四个失重的人。按 S 保存。"
  },
  {
    "id": "levitation",
    "folder": "21-levitation",
    "title": "悬浮",
    "kind": "动画",
    "tool": "p5.js",
    "hint": "点击播放。机械手托起四人，人物先后腾空，绕过指尖。20 秒。"
  },
  {
    "id": "prism",
    "folder": "22-prism",
    "title": "浮光镜",
    "kind": "静帧",
    "tool": "p5.js",
    "hint": "二十面银镜映出五官和流光。按 R 重新打光，按 S 保存。"
  },
  {
    "id": "out-of-focus",
    "folder": "23-out-of-focus",
    "title": "失焦",
    "kind": "动画",
    "tool": "p5.js",
    "hint": "点击播放。镜头靠近一只眼睛，镜片依次碎裂，空镜框随之坠落。20 秒。"
  },
  {
    "id": "aurora-drums",
    "folder": "24-aurora-drums",
    "title": "极光鼓组",
    "kind": "静帧",
    "tool": "p5.js",
    "hint": "蓝粉色光线穿过鼓皮与镲片。按 G 切换辅助线，按 S 保存。"
  },
  {
    "id": "starlight-beat",
    "folder": "25-starlight-beat",
    "title": "极光鼓组 · 星光节拍",
    "kind": "互动",
    "tool": "p5.js",
    "hint": "点击播放 7.5 秒的八拍演奏，或切换到自由演奏，点鼓面和镲片敲出星光。"
  },
  {
    "id": "sky-in-a-cup",
    "folder": "26-sky-in-a-cup",
    "title": "杯中云海",
    "kind": "静帧",
    "tool": "p5.js",
    "hint": "白色小飞机飞过玫瑰色的云海，杯沿和银勺映着星光。按 S 保存。"
  },
  {
    "id": "sunset-stir",
    "folder": "27-sunset-stir",
    "title": "杯中云海 · 一勺晚霞",
    "kind": "动画",
    "tool": "p5.js",
    "hint": "点击播放。小飞机像方糖一样沉入水中，银勺浮起，把云和水搅成粉白旋纹。18 秒。"
  },
  {
    "id": "star-puff",
    "folder": "28-star-puff",
    "title": "星芒蒲公英",
    "kind": "静帧",
    "tool": "p5.js",
    "hint": "小刺猬背上的蒲公英映着粉色星光。按 R 重新排列飞絮，按 S 保存。"
  },
  {
    "id": "star-puff-wind",
    "folder": "29-star-puff-wind",
    "title": "星芒蒲公英 · 风起",
    "kind": "动画",
    "tool": "p5.js",
    "hint": "风从左侧吹来，刺猬眨了眨眼，蒲公英从背上飘向星空。14 秒，点击暂停或继续。"
  },
  {
    "id": "apple-orbit",
    "folder": "30-apple-orbit",
    "title": "苹果里的鱼群",
    "kind": "动画",
    "tool": "p5.js",
    "hint": "苹果落地，六片厚薄不一的果肉依次升起，七尾金鱼分三拨绕着果片向上游。16 秒，点击暂停或继续。"
  },
  {
    "id": "hangzhou-book",
    "folder": "31-hangzhou-book",
    "title": "翻开杭州",
    "kind": "动画",
    "tool": "p5.js",
    "hint": "点击播放。翻动立体书，从三潭印月、雷峰塔和拱宸桥一路看到钱江新城的烟花。36 秒，可选镜头或慢放翻页。"
  },
  {
    "id": "design-bubbles",
    "folder": "32-design-bubbles",
    "title": "设计师的泡泡纸",
    "kind": "互动",
    "tool": "p5.js",
    "hint": "点按气泡，图标碎片在透明膜内碰撞，慢慢滑到泡底。按 R 恢复，M 静音，S 保存。"
  }
];
