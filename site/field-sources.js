// PvP acquisition facts. IDs distinguish reissued items and the two factions.
// Checked against the Forever item/dungeon and reputation guides (wx-wow.com),
// wowforeverdb.net/zh-cn/guides/raids and the bundled Wythic snapshots.
const fieldSources=(()=>{
 const indexed=rows=>new Map(rows.flatMap(([text,ids])=>ids.map(id=>[id,text])));
 const drops=indexed([
  ["T0.5 · 告别安泰恩",[22001,22016]],
  ["T0.5 · 小小的补偿",[21994]],
  ["T0.5 · 告别安泰恩",[226858,226884]],
  ["T0.5 · 小小的补偿",[226864]],
  ["世界掉落 · 可查拍卖行",[810,833,942,943,1263,1315,1447,1980,2099,2246,5216,10099,10102,10138,10140,10143,10152,10211,10247,10275,11976,12035,13001,13014,13023,13030,13036,13040,13109,13120,13122,14262,14558,15221,15229,15282,23203,24222]],
  ["世界掉落 · 坚固的箱子或拍卖行",[8300,10136,13007,13047,15219]],
  ["世界掉落 · 随机词缀，可查拍卖行",[10250,10271,12027,15239]],
  ["东瘟疫之地 · 任务「血色十字军圣者，德米提雅」或「重铸秩序」",[16997]],
  ["东瘟疫之地 · 任务「银色黎明宝箱」",[13249]],
  ["东瘟疫之地 · 德米提雅任务线",[16998]],
  ["侏儒工程制作",[10716,10720,260824]],
  ["克罗多克要塞 · 头目图夫",[286428]],
  ["冬泉谷 · 任务「嗜血胸甲」",[12757]],
  ["凄凉之地 · 任务「诱捕科多兽」",[15697]],
  ["凄凉之地 · 圣骑士任务「领主的谢意」",[227935]],
  ["制皮制作",[7349,8216,18509,18511,252587]],
  ["制皮制作 · 技能 300",[276541]],
  ["剃刀高地 · 火眼莫德雷斯",[10769]],
  ["厄运之槌 · 小怪掉落",[18338]],
  ["厄运之槌东 · 任务「魔藤碎片」",[18535,18536]],
  ["厄运之槌东 · 伊萨莉恩",[22315]],
  ["厄运之槌东 · 普希林",[18316]],
  ["厄运之槌东 · 海多斯博恩",[18317,18322]],
  ["厄运之槌东 · 瑟雷姆·刺蹄",[18323]],
  ["厄运之槌北 · 克罗卡斯",[18502]],
  ["厄运之槌北 · 戈多克大王",[18520,18523,18524]],
  ["厄运之槌北 · 观察者克鲁什",[18485,18490]],
  ["厄运之槌北 · 贡品",[18538]],
  ["厄运之槌北 · 贡品宝箱",[18531]],
  ["厄运之槌图书馆 · 法师任务「奥法师的食谱」",[18468]],
  ["厄运之槌竞技场 · 任务「不成功，便成槌！」",[277559]],
  ["厄运之槌西 · 伊琳娜·暗木",[18349,18383]],
  ["厄运之槌西 · 伊莫塔尔",[18372,18381,18384,18385,18391]],
  ["厄运之槌西 · 卡雷迪斯镇长",[18397]],
  ["厄运之槌西 · 托塞德林王子",[18395,18396]],
  ["厄运之槌西 · 特迪斯·扭木",[18353,18390,18393]],
  ["图书收集 · 任务「图书馆良友」",[281636]],
  ["圣骑士任务 · 铸造力量之石",[20505]],
  ["地精工程制作",[10588]],
  ["塑造者之台 · 伊扎雷尔 / 雷蹄",[280019]],
  ["塑造者之台 · 奥普国王",[280027]],
  ["塑造者之台 · 娜娜亚",[280025]],
  ["塑造者之台 · 小怪掉落",[287040,287043]],
  ["塑造者之台 · 恐角龙母",[280022]],
  ["塑造者之台 · 托瑞尔 / 暴掠龙猎手",[280014]],
  ["塑造者之台 · 暴掠龙猎手",[280012]],
  ["塑造者之台 · 烈火",[280029]],
  ["塑造者之台 · 联盟任务「绘制前路」或部落任务「暗影水晶」",[279912]],
  ["奥卡兹监狱 · 小怪掉落",[287022,287026]],
  ["奥卡兹监狱 · 海潮主母卡扎斯",[276737]],
  ["奥卡兹监狱 · 清道夫卡特琳娜",[276740]],
  ["奥卡兹监狱 · 监工雷克斯",[276734]],
  ["奥卡兹监狱 · 部落任务「大酋长必须知情」",[279833]],
  ["奥妮克希亚开门任务线",[16309]],
  ["奥妮克希亚的巢穴 · 奥妮克希亚",[17075,228162]],
  ["奥妮克希亚的巢穴 · 奥妮克希亚掉落哨兵的腐化头盔，交给洛伦·拉文洛克兑换",[280936]],
  ["奥特兰克山谷 · 联盟或部落战场任务奖励",[20648]],
  ["奥特兰克山谷 · 雷矛卫队崇拜后完成「命令之眼」",[17904]],
  ["奥特兰克山谷 · 霜狼氏族崇拜后完成「命令之眼」",[17909]],
  ["奥达曼 · 任务「修复项链」",[7673]],
  ["奥达曼 · 任务「项链任务的终结」",[7888]],
  ["奥达曼 · 小怪掉落",[9393]],
  ["奥达曼 · 巴尔洛戈",[9401]],
  ["奥达曼 · 阿扎达斯",[274432]],
  ["尘泥沼泽 · 任务「苍穹之力」",[7515]],
  ["工程学制作",[4397,10501,10506,10518,10724,10726,18639]],
  ["影牙城堡 · 盲眼守卫奥杜",[6319]],
  ["斯坦索姆 · 任务「奥里克斯的清算」",[17044,17045]],
  ["斯坦索姆 · 任务「永不安息的灵魂」提供的任务物品",[13289]],
  ["斯坦索姆 · 任务「银色黎明宝箱」",[13246]],
  ["斯坦索姆 · 小怪掉落",[17061,18743]],
  ["斯坦索姆 · 部落任务「吞咽者拉姆斯登」",[18022]],
  ["斯坦索姆后门 · 吞咽者拉姆斯登",[13373,13374,13375,13515]],
  ["斯坦索姆后门 · 奈鲁布恩坎",[18738]],
  ["斯坦索姆后门 · 安娜丝塔丽男爵夫人",[18728]],
  ["斯坦索姆后门 · 巴瑟拉斯镇长",[13376,18722]],
  ["斯坦索姆后门 · 瑞文戴尔男爵",[13340,13345,13361,13368,16728,16732,22410,22411]],
  ["斯坦索姆后门 · 苍白的玛勒基",[13524,13527,18735,18737]],
  ["斯坦索姆后门 · 黑衣守卫铸剑师",[276434]],
  ["斯坦索姆正门 · 亚雷恩与索托斯",[22301]],
  ["斯坦索姆正门 · 巴纳扎尔",[12103,13348,13353,13358,13360,16725,18720]],
  ["斯坦索姆正门 · 弗雷斯特恩",[13383]],
  ["斯坦索姆正门 · 悲惨的提米",[13400,13402]],
  ["斯坦索姆正门 · 残忍的提米",[16724]],
  ["斯坦索姆正门 · 炮手威利",[13380,13381,18721,22403,22404]],
  ["斯坦索姆正门 · 狂热的玛洛尔",[276397]],
  ["斯坦索姆正门 · 索托斯与亚雷恩的财宝",[22327,22329,22334]],
  ["斯坦索姆正门 · 血色小怪掉落",[16723]],
  ["暗月马戏团 · 督军套牌兑换",[19287]],
  ["沉没的神庙 · 任务「伊兰尼库斯精华」",[10455]],
  ["沉没的神庙 · 伊兰尼库斯的阴影",[10828,10829,10847]],
  ["沉没的神庙 · 小怪掉落",[10633]],
  ["沉没的神庙 · 德鲁伊任务「更好的材料」",[22274]],
  ["沉没的神庙 · 术士任务「巨魔的羽毛」",[20530,20534]],
  ["沉没的神庙 · 牧师任务「摩弗拉斯之血」",[19990]],
  ["沉没的神庙 · 神庙龙类首领",[12465]],
  ["沉没的神庙 · 职业任务「毁灭摩弗拉斯」",[20035]],
  ["沉没的神庙 · 萨满任务「巫毒羽毛」",[20503]],
  ["沉没的神庙 · 预言者迦玛兰",[10807]],
  ["河林 · 任务「血领主之环」",[275043,275044]],
  ["法师任务 · 识字课",[221344]],
  ["海加尔山 · 任务「再访杰雷曼」",[275738]],
  ["海加尔山 · 任务「士兵的慰藉」",[274383]],
  ["海加尔山 · 任务「蒙尘的珍宝」",[275831]],
  ["海加尔山 · 任务「垂死的古树」",[276754]],
  ["海加尔山 · 任务「士兵的慰藉」",[274384]],
  ["海加尔山 · 部落任务「挠头者」",[281586]],
  ["海加尔峰 · 小怪掉落",[279516]],
  ["海加尔峰 · 希尔维斯翠丝·暮歌",[278273,278295,278499,278547]],
  ["海加尔峰 · 深渊者加拉里斯",[278439,278440]],
  ["海加尔峰 · 深渊者加拉里斯 / 缚梦者尼苏斯",[278441]],
  ["海加尔峰 · 班达拉尔",[18202]],
  ["海加尔峰 · 缚梦者尼苏斯",[278448]],
  ["海加尔峰 · 腐朽古树",[278497,278511,279485,279486]],
  ["海加尔峰 · 荆棘议会",[278409,278446,278454,278455,278522]],
  ["海加尔峰 · 荒野之王",[278481,278487]],
  ["海加尔峰 · 荒野之王掉落胸甲兑换物，交给洛伦·拉文洛克兑换",[280988]],
  ["海加尔峰 · 长者敏德雷尔",[278312,278314]],
  ["海加尔峰 · 阿娜拉·寒风",[278305,278538,278540]],
  ["深穴 · 守望者声望友善",[275970]],
  ["深穴 · 守望者声望尊敬",[275973]],
  ["深穴 · 寒嚎",[278611,278656]],
  ["深穴 · 德利纳尔·歌木",[278671]],
  ["深穴 · 悲伤之井",[278931]],
  ["深穴 · 拉弗斯与达莉莎",[278556,278670,278965]],
  ["深穴 · 索尼娅·暗影之谷",[278944]],
  ["深穴 · 翁布里诺斯",[278946]],
  ["深穴 · 长者纠爪",[278963]],
  ["玛拉顿 · 任务「大地的污染」",[17705,17743]],
  ["玛拉顿 · 任务「贱民的指引」",[17774]],
  ["玛拉顿 · 兰斯利德",[17736]],
  ["玛拉顿 · 工匠吉兹洛克",[17718,17719]],
  ["玛拉顿 · 瑟莱德丝公主",[17707,17710,17713,17714]],
  ["玛拉顿 · 诺克赛恩",[17745]],
  ["祖尔法拉克 · 任务「探水棒」",[9533]],
  ["祖尔法拉克 · 加兹瑞拉任务",[11122]],
  ["祖尔法拉克 · 安图苏尔",[9641]],
  ["祖尔法拉克 · 布莱中士",[274648]],
  ["祖尔法拉克 · 殉教者塞卡",[274638,274641]],
  ["祖尔法拉克 · 灰尘怨灵",[12471]],
  ["祖尔法拉克 · 耐克鲁姆",[274643]],
  ["艾萨拉 · 任务「碧蓝钥匙」",[19982]],
  ["荆棘谷 · 古拉巴什竞技场收集 12 枚竞技场高手饰物，完成「竞技场大师」",[19024]],
  ["荒芜之地 · 任务「不祥的感觉」",[2820]],
  ["荒芜之地 · 任务「禁断的知识」",[4984]],
  ["藏宝海湾 · 皮克希·希基克斯 · 100 雷亚尔",[272401]],
  ["藏宝海湾 · 皮克希·希基克斯 · 雷亚尔兑换",[272405]],
  ["血色修道院 · 任务「深入血色修道院」",[10711]],
  ["血色修道院：大教堂 · 大检察官怀特迈恩",[7721,7722]],
  ["裁缝制作",[14107,14111,254065,254111,279270]],
  ["裁缝制作 · 技能 300",[273942]],
  ["西瘟疫之地 · 任务「多彩挑战者腿甲」",[12903,12945]],
  ["西瘟疫之地 · 弗丁任务线「在梦中」",[15411]],
  ["诅咒之地 · 任务「古代英雄」",[10659]],
  ["费伍德森林 · 北方的死木熊怪任务",[21316]],
  ["费伍德森林 · 木喉要塞声望商人独眼高恩",[16768]],
  ["辛特兰 · 任务「通缉：邪恶祭司海克斯和她的爪牙」",[19121]],
  ["辛特兰 · 部落通缉邪恶祭司海克斯任务",[19159]],
  ["通灵学院 · 任务「传令官基尔图诺斯」",[15806]],
  ["通灵学院 · 传令官基尔图诺斯",[13956,13960]],
  ["通灵学院 · 小怪掉落",[16702]],
  ["通灵学院 · 库尔莫克",[22333]],
  ["通灵学院 · 死亡骑士达克雷尔",[18761]],
  ["通灵学院 · 瑟尔林·卡斯迪诺夫教授",[16684]],
  ["通灵学院 · 维克图斯",[18691]],
  ["通灵学院 · 莱斯·霜语",[13314,13952,14487,14503,14522,16689,18696]],
  ["通灵学院 · 血骨傀儡",[14538]],
  ["通灵学院 · 詹迪斯·巴罗夫",[18689,22394]],
  ["通灵学院 · 讲师玛丽希亚或小怪掉落",[16710]],
  ["通灵学院 · 院长前六间教室首领",[14611,14615,14616,14620,14623,14624,14637,18680,18682,18683,23200,23201]],
  ["通灵学院 · 黑暗院长加丁",[13937,13944,13964,16686,16693,16698,16727,16731]],
  ["锻造制作",[12628,12641]],
  ["阿拉希高地 · 稀有纳兹加克王子",[1404]],
  ["附魔制作",[249454]],
  ["黑喉要塞 · 不屈的白骨之吻",[280061]],
  ["黑喉要塞 · 不羁之魂",[280072]],
  ["黑喉要塞 · 任务「双生熊神」",[279891]],
  ["黑喉要塞 · 瓦罗克斯·暗蹄",[280074,280075]],
  ["黑石塔 · 小怪掉落",[16680,16685,16696]],
  ["黑石塔上层 · 击杀达基萨斯将军，完成联盟「达基萨斯将军之死」或部落「为部落而战！」",[13965]],
  ["黑石塔上层 · 大酋长雷德·黑手",[12939,18103,22247]],
  ["黑石塔上层 · 比斯巨兽",[12963,12965,12967]],
  ["黑石塔上层 · 烈焰卫士艾博希尔",[12926,16672]],
  ["黑石塔上层 · 瓦塔拉克公爵",[22302,22335,22336,22339,22340,22342]],
  ["黑石塔上层 · 盖斯",[12952]],
  ["黑石塔上层 · 达基萨斯将军",[12592,12602,16674,16688,16726]],
  ["黑石塔上层、通灵学院或斯坦索姆 · 小怪掉落",[284587]],
  ["黑石塔下层 · 乌洛克",[13258]],
  ["黑石塔下层 · 哈雷肯",[13212]],
  ["黑石塔下层 · 尖石屠夫",[13286]],
  ["黑石塔下层 · 尖石统帅",[13285]],
  ["黑石塔下层 · 指挥官沃恩",[12582,13173,16676]],
  ["黑石塔下层 · 暗影猎手沃什加斯",[16712]],
  ["黑石塔下层 · 欧莫克大王",[13168]],
  ["黑石塔下层 · 水晶之牙",[13218]],
  ["黑石塔下层 · 烟网蛛后",[13213,13244,16715]],
  ["黑石塔下层 · 维姆萨拉克",[13161,13162,13163]],
  ["黑石塔下层 · 莫尔·灰蹄",[22322,22398]],
  ["黑石深渊 · 七贤宝箱",[11922]],
  ["黑石深渊 · 任务「拯救公主？」",[12545]],
  ["黑石深渊 · 傀儡统帅阿格曼奇",[11669,11819]],
  ["黑石深渊 · 典狱官斯迪尔基斯",[11783,11784]],
  ["黑石深渊 · 安格弗将军",[11817]],
  ["黑石深渊 · 小怪掉落",[12527,12532]],
  ["黑石深渊 · 弗诺斯·达克维尔 / 安格弗将军",[11841]],
  ["黑石深渊 · 控火师罗格雷恩",[11748,11750]],
  ["黑石深渊 · 无敌的潘佐尔",[22245]],
  ["黑石深渊 · 普拉格",[276877]],
  ["黑石深渊 · 洛考尔",[22397]],
  ["黑石深渊 · 玛格姆斯",[22208,22400]],
  ["黑石深渊 · 竞技场 · 修行者高罗什",[11726,22266]],
  ["黑石深渊 · 竞技场 · 爬行者赫杜姆",[11729]],
  ["黑石深渊 · 竞技场 · 破坏者奥科索尔",[11662]],
  ["黑石深渊 · 达格兰·索瑞森大帝",[11684,11924,11930,11932]],
  ["黑石深渊 · 部落任务「拯救公主？」",[12544]],
  ["黑石深渊 · 部落任务「最后的元素」",[12038]],
  ["黑石深渊 · 铁炉堡公主茉艾拉·铜须",[12553,12554]],
  ["黑石深渊 · 驯犬者格雷布玛尔",[11623]],
  ["黑石深渊 · 黑暗宝箱 / 卫兵杜格瑞普",[22256]],
  ["黑石深渊竞技场 · 爬行者赫杜姆",[11634]],
  ["黑石深渊竞技场 · 破坏者奥科索尔",[11824]],
  ["黑石深渊酒吧 · 霍尔雷·黑须",[11735]],
 ]);
 const standings=indexed([
  ["塞拉摩远征军·尊敬",[271917]],
  ["塞拉摩远征军·崇拜",[271940,271948,271955,271956]],
  ["守望者·友善",[275968,275970]],
  ["守望者·尊敬",[275972,275973,275974,275975]],
  ["战歌氏族·尊敬",[19510,19518,19526,19534]],
  ["战歌氏族·崇拜",[22651,22673,22676,22740,22747]],
  ["战歌氏族·崇敬",[19542]],
  ["暗矛突袭者·尊敬",[272063]],
  ["暗矛突袭者·崇拜",[272099,272105,272106]],
  ["暗矛突袭者·崇敬",[272083,272087]],
  ["污染者·友善",[20072]],
  ["污染者·尊敬",[20150,20163,20190,20204]],
  ["污染者·崇拜",[20068,20158,20176,20194,20203,20212,20214,20220]],
  ["污染者·崇敬",[20159,20186,20199,20208]],
  ["银翼要塞/战歌氏族·友善",[21565]],
  ["银翼要塞/战歌氏族·崇拜",[19578,19582,19587,19595]],
  ["银翼要塞·尊敬",[19514,19522,19530,19538]],
  ["银翼要塞·崇拜",[22672,22748,22749,22750,22752,22753]],
  ["银翼要塞·崇敬",[19546,19554]],
  ["阿拉索联军·友善",[20071]],
  ["阿拉索联军·尊敬",[20041,20047]],
  ["阿拉索联军·崇拜",[20057,20059,20061,20069,20070,20073]],
  ["阿拉索联军·崇敬",[20054]],
  ["雷矛卫队/霜狼氏族·崇拜",[19309,19310,19311,19312,19315,19321,19323,19324,19325,21563]],
  ["雷矛卫队·尊敬",[19084,19086,19097,19098]],
  ["雷矛卫队·崇敬",[19100,19102,19104]],
  ["霜狼氏族·尊敬",[19083,19085,19090,19095,19096]],
  ["霜狼氏族·崇敬",[19099,19101,19103]],
 ]);
 // Only use these aliases when neither the observation nor the catalog has a stable ID.
 const hints={
  "Advisor's Ring":19518,
  "Ashleaf Treads":278409,
  "Basilisk Bone":13030,
  "Battle Healer's Cloak":19526,
  "Beastmaster's Mantle":226884,
  "Belt of Heroism":226864,
  "Big Voodoo Cloak":8216,
  "Bile-etched Spaulders":18384,
  "Brewmancer Nightcap":276877,
  "Celestial Orb":7515,
  "Chain of the Dark Elder":278314,
  "Clutch of Andros":13956,
  "Dark Phantom Cape":13122,
  "Darkmoon Card: Heroism":19287,
  "Darkspear Insurgent's Spellblade":272083,
  "Darkspear Raider's Cloak":272063,
  "Deceit":228162,
  "Defiler's Chain Pauldrons":20158,
  "Defiler's Leather Boots":20186,
  "Defiler's Leather Girdle":20190,
  "Defiler's Mail Greaves":20199,
  "Don Julio's Band":19325,
  "Don Rodrigo's Band":21563,
  "Dragon's Call":10847,
  "Eskhandar's Left Claw":18202,
  "Evil Eye Pendant":18381,
  "Felstone Reaver of the Physician":15239,
  "Footpads of the Sisterhood":278522,
  "Gilded Gauntlets":13244,
  "Gnomish Shrink Ray":10716,
  "Gracious Cape":18743,
  "Grovekeeper Armor":280988,
  "Gyth's Skull of Frost Resistance":12952,
  "Hand of the Zealous":276397,
  "Herbalist's Gloves":7349,
  "Highlander's Plate Girdle":20041,
  "Holy War Sword of the Prophet":15221,
  "Jarkal's Enhancing Necklace":7888,
  "Keris of Zul'Serak":12582,
  "Lei of the Lifegiver":19312,
  "Lorekeeper's Ring":19522,
  "Mana Shaping Handwraps":22256,
  "Master Cannoneer Boots":13381,
  "Master's Hat of the Whale":10250,
  "Masterwork Shield of the Physician":10271,
  "Naglering":11669,
  "Nightfall Drape":12465,
  "Nighthunt Signet":278547,
  "Outrider's Leather Pants":22740,
  "Parachute Cloak":10518,
  "Protector's Sword":19554,
  "Ribsplitter of Agility":12527,
  "Roostkeeper's Visage":278273,
  "Scalding Flamehoof":280074,
  "Scout's Blade":19542,
  "Seal of the Expedition":271917,
  "Skull of Burning Shadows":13524,
  "Soot Encrusted Footwear":22245,
  "Spaulders of Heroism":226858,
  "Spiritcaller Boots":276541,
  "Tanglemoss Leggings":18390,
  "The Immovable Object":19321,
  "The Lobotomizer":19324,
  "The Unstoppable Force":19323,
  "Theramore Gauntlets":271940,
  "Therazane's Touch":19315,
  "Timmy's Galoshes":13402,
  "Tome of Shadow Force":19309,
  "Tome of the Darkspear Prophecy":272087,
  "Tome of the Ice Lord":19310,
  "Totem of Elders":278963,
  "Triune Amulet":7722,
  "Vermilion Necklace of the Eagle":12027,
  "Vis'kag the Bloodletter":17075,
  "Warden Staff":943,
  "Windtalker's Wristguards":19582,
  "Wrex's Pinky Ring":276734,
  "Wyrmtongue Shoulders":13358,
  "블랙핸드의 팔찌":13965,
  "열정의 성서":23203,
  "일격의 지팡이":19102,
  "파멸단 판금 경갑":20208,
  "파멸단 판금 벨트":20204,
  "폴드링의 징표":15411,
 };
 const translated={
  "Felstone Reaver of the Physician":"魔石斩首斧（随机）",
  "Gnomish Shrink Ray":"侏儒缩小射线",
  "Gyth's Skull of Frost Resistance":"盖斯之颅（冰霜抗性）",
  "Herbalist's Gloves":"采药人手套",
  "Holy War Sword of the Prophet":"圣战之剑（随机）",
  "Master's Hat of the Whale":"大师头冠（巨鲸）",
  "Masterwork Shield of the Physician":"乌贼之盾（随机）",
  "Ribsplitter of Agility":"断肋者（敏捷）",
  "Vermilion Necklace of the Eagle":"朱砂项链（雄鹰）",
  "블랙핸드의 팔찌":"黑手饰物",
  "열정의 성서":"热情圣契",
  "일격의 지팡이":"细碎法杖",
  "파멸단 판금 경갑":"污染者的板甲护胫",
  "파멸단 판금 벨트":"污染者的板甲束带",
  "폴드링의 징표":"弗丁印记",
 };
 // Values within each pair are always Alliance, Horde. Some feeds send the
 // two variants in reverse order or only supply a localized item name.
 const pairs={
  "Defiler's Epaulets / Highlander's Epaulets":[20061,20176],
  'Ironbark Staff / Ironbark Staff':[20069,20220],
  'Premier Ringmail Helm / Premier Linkmail Helm':[274218,273356],
  'Premier Ringmail Chestpiece / Premier Linkmail Chestpiece':[274219,273357],
  "파멸단 판금 어깨갑옷 / Highlander's Plate Spaulders":[20057,20212],
  '죽음경비병 망토 / Cloak of the Honor Guard':[20073,20068],
 };
 const variants={
  20061:["Highlander's Epaulets","高地肩饰"],20176:["Defiler's Epaulets","污染者肩饰"],
  20069:["Ironbark Staff","铁皮法杖"],20220:["Ironbark Staff","铁皮法杖"],
  274218:["Premier Linkmail Helm","精锐连环甲头盔"],273356:["Premier Ringmail Helm","精锐环甲头盔"],
  274219:["Premier Linkmail Chestpiece","精锐连环甲胸甲"],273357:["Premier Ringmail Chestpiece","精锐环甲胸甲"],
  20057:["Highlander's Plate Spaulders","高地板甲护肩"],20212:["Defiler's Plate Spaulders","污染者的板甲护肩"],
  20073:["Cloak of the Honor Guard","荣誉卫士披风"],20068:["Deathguard's Cloak","亡灵卫兵披风"]
 };
 const own=(obj,k)=>Object.hasOwn(obj,k)?obj[k]:null;
 function paired(q){
  if(q.horde||!own(pairs,q.en))return q;
  const [a,h]=pairs[q.en].map(id=>{
   const [en,name]=variants[id];
   return {...q.variants?.find(v=>v.id===id),id,en,name}
  });
  return {...q,...a,horde:h}
 }

 // https://wow.blizzard.cn/news/24303316/index.html
 // https://wowhandbook.com/zh/pvp/vendors/
 // Honor for the blue item, battleground, marks, rank and seal honor.
 const armor={
  head:[9000,'奥特兰克山谷',15,13,2650],shoulder:[6350,'阿拉希盆地',10,12,2250],
  chest:[9350,'阿拉希盆地',15,13,2650],wrist:[4500,'战歌峡谷',10,8,1200],
  hands:[7500,'战歌峡谷',10,10,2250],waist:[6000,'阿拉希盆地',10,8,1500],
  legs:[9000,'战歌峡谷',15,12,2650],feet:[7500,'暗矛群岛',10,9,1500]
 };
 const marks={'Alterac Valley':'奥特兰克山谷','Warsong Gulch':'战歌峡谷','Arathi Basin':'阿拉希盆地','Darkspear Islands':'暗矛群岛'};
 const battleground={'奥特兰克山谷':'奥山','战歌峡谷':'战歌','阿拉希盆地':'阿拉希','暗矛群岛':'暗矛'};
 const shop={
  Alliance:['暴风城旧城区','戴格哈默中尉','军士长贝金斯','奥尼尔上尉'],
  Horde:['奥格瑞玛力量谷','帕兰蒂尔','卫兵布莱恩·石皮','军士霍斯·雷角']
 };
 const vendors={
  '雷矛卫队':['奥特兰克山谷','奥特兰克山脉 · 塔萨迪斯·雪光'],
  '霜狼氏族':['奥特兰克山谷','奥特兰克山脉 · 耶克里·弗兰迪'],
  '阿拉索联军':['阿拉希盆地','阿拉希高地 · 萨缪尔·霍克'],
  '污染者':['阿拉希盆地','阿拉希高地 · 卢瑟弗·图恩'],
  '银翼要塞':['战歌峡谷','灰谷 · 艾蒂尔·月火'],
  '战歌氏族':['战歌峡谷','贫瘠之地 · 凯尔姆·哈古斯'],
  '塞拉摩远征军':['暗矛群岛','贫瘠之地 · 布蕾安娜·烬风'],
  '暗矛突袭者':['暗矛群岛','贫瘠之地 · 克里格·波顿克'],
  '守望者':['深穴','守望者声望军需官']
 };
 function standing(record,faction){
  const [s,tier]=record.split('·'),sides=s.split('/');
  const group=sides[faction==='Horde'?1:0]||sides[0];
  const [location,merchant]=vendors[group];
  return {short:(battleground[location]||location)+' · '+tier,
          lines:[['声望',location+' · '+group+'达到'+tier],['购买',merchant]]}
 }
 function sideOf(q,side){
  if(/Palanseer|Stonehide/.test(q.src)||/of the Horde$|^Premier (Legionnaire|Centurion|Champion|General|Warlord)'/.test(q.en))return 'Horde';
  if(/Dirgehammer|Biggins/.test(q.src)||/of the Alliance$|^Premier (Knight-|Lieutenant |Marshal'|Field Marshal')/.test(q.en))return 'Alliance';
  return side
 }
 function military(q,k,side){
  const [place,armorer,outfitter,weapons]=shop[sideOf(q,side)]||shop.Alliance;
  const at=n=>place+' · '+n;
  const price=(q.cost||'').replaceAll(',','');
  const amount=Number(price.match(/(\d+) Honor/)?.[1]);
  const m=price.match(/(\d+) (Alterac Valley|Warsong Gulch|Arathi Basin|Darkspear Islands) Marks? of Honor/);
  const cost=(n,map,count)=>n+' 荣誉 ＋ '+map+'荣誉奖章 ×'+count;
  if(/^Greater Insignia of the (Alliance|Horde)$/.test(q.en)||[274444,274445].includes(q.id)){
   return {short:'R2 · 荣誉',lines:[['购买',at(outfitter)],['条件','军衔 R2 · '+(amount||5250)+' 荣誉，另需金币']]}
  }
  if(!/^Premier /.test(q.en)&&q.type!=='seal'&&q.type!=='honor')return;
  if(k==='back'||k==='neck'){
   const isCape=k==='back',rank=q.rank||(isCape?3:4);
   return {short:'R'+rank+' · 荣誉',lines:[['购买',at(outfitter)],['条件','军衔 R'+rank],['花费',cost(amount||(isCape?4500:7500),m?marks[m[2]]:isCape?'阿拉希盆地':'暗矛群岛',m?m[1]:10)]]}
  }
  if(!own(armor,k)){
   if(q.rank===14||/^Premier (Grand Marshal|High Warlord)'/.test(q.en)){
    return {short:'R14 · 荣誉',lines:[['购买',at(weapons)],['条件','军衔 R14'],...(amount&&m?[['花费',cost(amount,marks[m[2]],m[1])]]:[])]}
   }
   return
  }
  const [blue,bgName,number,required,token]=armor[k];
  // rank is the source's military rank here, never the weapon popularity rank.
  const epic=q.type==='seal'||/^Premier (Legionnaire|Centurion|Champion|General|Warlord|Knight-|Lieutenant |Marshal|Field Marshal)/.test(q.en);
  const lines=[['购买',at(armorer)]];
  if(epic){
   const rank=q.rank||required,seal=amount||token;
   lines.push(['底装',cost(blue,bgName,number)+'，换取对应部位的精良军装'],
    ['升级','军衔 R'+rank+' 后用 '+seal+' 荣誉购买无畏印记，与底装一起兑换'],
    ['合计',cost(blue+seal,bgName,number)+'（从零开始）']);
   return {short:'R'+rank+' 升级',lines}
  }
  const where=m?marks[m[2]]:bgName;
  lines.push(['花费',cost(amount||blue,where,m?m[1]:number)]);
  return {short:'荣誉＋'+battleground[where]+'奖章',lines}
 }
 // Some snapshots contain no item level for two identically named versions.
 const reissued={
  'Justice Epaulets':['锻造',273914,280935],"Shoulders of Glory":['锻造',273946,280903],
  'Spiritcaller Mantle':['制皮',276540,280962],"Wildstalker's Spaulders":['制皮',273902,280897],
  'Manaflare Mantle':['裁缝',273906,280454],'Grimstitch Pants':['制皮',273928,280872],
  'Grovekeeper Legguards':['制皮',273892,280971],'Demonheart Spaulders':['裁缝',273942,280882],
  'Spiritcaller Boots':['制皮',276541,280959]
 };
 function editions(q,k){
  const data=own(reissued,q.en);if(!data)return;
  const [skill,base,raid]=data;
  const craft=skill+'制作 · 技能 300';
  const token=k==='legs'?'深穴 · 索尼娅·暗影之谷的护腿兑换物':k==='feet'?'海加尔峰 · 追踪者静风的战靴兑换物':'海加尔峰 · 鬼影缠身的卡斯里斯的肩部兑换物';
  if(q.id===base||(!q.id&&q.ilvl&&q.ilvl<=61))return simple(craft);
  if(q.id===raid||!q.id&&q.ilvl>=65)return simple(token);
  if(!q.id&&!q.ilvl)return {short:skill+' / 团本',lines:[['制造版',craft],['兑换版',token]]}
 }
 const fields={'斯坦索姆主门':'斯坦正门','斯坦索姆侧门':'斯坦后门','黑石塔上层':'黑上','黑石塔下层':'黑下','黑石深渊':'黑石深渊','斯坦索姆正门':'斯坦正门','斯坦索姆后门':'斯坦后门','奥妮克希亚的巢穴':'奥妮克希亚','奥特兰克山谷':'奥山','厄运之槌图书馆':'厄运图书馆','沉没的神庙':'沉没神庙','塑造者之台':'塑造者之台'};
 function simple(src){
  const area=src.split(/ · |「|（| \/ /)[0].replace('：','');
  const short=own(fields,area)||(area.includes('、')?'副本掉落':null)||(/任务/.test(area)?'任务奖励':area);
  return {short,lines:[['获取',src]]}
 }
 function other(q,x,id){
  if(q.src?.includes('Bring Corrupted ')){
   const slot={head:'奥妮克希亚',chest:'海加尔峰 · 荒野之王',feet:'海加尔峰 · 追踪者静风',hands:'深穴 · 拉弗斯与达莉莎',shoulder:'海加尔峰 · 鬼影缠身的卡斯里斯',legs:'深穴 · 索尼娅·暗影之谷'}[x.key];
   if(slot)return simple(slot+' · 腐化装备交给洛伦·拉文洛克兑换')
  }
  if(drops.has(id))return simple(drops.get(id));
  if(/雷亚尔/.test(x.src)||q.src?.includes('Pix Xizzix')){
   const amount=x.src.match(/\d+\s*雷亚尔/)?.[0];
   return simple('藏宝海湾 · 皮克希·希基克斯 · '+(amount||'雷亚尔兑换'))
  }
  if(!/^(来源待核实|任务|商人|战场军需官|宝箱|制造|未知|荣誉兑换|战场)?$/.test(x.src)){
   return simple(x.src.replace(/^(制皮|锻造|附魔|裁缝|工程)$/,'$1制作'))
  }
  const [label,detail]=String(q.src||'').split(' · ');
  const area=own(placeNames,label)||label;
  if(q.type==='dungeon'&&area)return simple([area,detail?.replace(/^Drops from: /,'')].filter(Boolean).join(' · '));
  if(q.type==='quest'&&detail)return simple('任务奖励 · '+detail);
  if(q.type==='vendor'&&detail)return simple('商人 · '+detail);
  if(q.type==='craft'&&area)return simple(area+'制作');
  if(q.type==='world')return simple('世界掉落');
  if(q.type==='honor')return simple('荣誉兑换'+(detail?' · '+detail:''));
  return simple(x.src||'来源待核实')
 }
 function piece(q,k,faction){
  const x=itemFor(q,k),id=q.id||x.id||own(hints,q.en);
  const record=standings.get(id);
  const result=military(q,k,faction)||(record&&standing(record,faction))||editions(q,k)||other(q,x,id);
  const lines=result.lines;
  return {...x,name:own(translated,q.en)||x.name,src:lines.map(row=>row[1]).join(' · '),acquisition:lines,srcShort:result.short}
 }
 return {paired,piece}
})();
