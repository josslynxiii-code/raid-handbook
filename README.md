# 团前手册 · 魔兽世界无限

[打开团前手册](https://strawberry-wow-forever.github.io/raid-handbook/)

第 12 版公开站，支持九职业团前配装、前100实装、天赋、附魔来源、团本和战场查询。首次访问默认打开 PVE 团前配装。WCL 只链接到公开榜单。清单、进度和自定义加点仅存于访客当前浏览器，不跨域名同步。

## 数据更新

每天北京时间 11 点计划核对公开统计，实际显示时间受调度和上游更新影响。Wythic 提供团本与战场统计，KAMI Labs 提供团本表现，GearInsight 提供首领加点。来源异常时保留上次有效数据与日期。BattlePost 个人快照独立于这三项更新。

## 本地核对

在项目根目录下使用 Node.js 24 执行 `node scripts/update.mjs --check` 校验数据，用 `node scripts/update.mjs --refresh` 更新公开统计。使用静态 HTTP 服务在 `site` 目录预览站点。

这是玩家制作的非官方查询工具。游戏素材及资料来源见站内「数据来源与说明」。
