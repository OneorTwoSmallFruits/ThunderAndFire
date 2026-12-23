import { lib, game, ui, get, ai, _status } from "../../../../../../noname.js";
import { Card, Character, GameEvent, Player, VCard } from '../../../../../../noname/library/element/index.js';
import { extLib, extFunction } from'../../../main.js';
import character_two from "./character.js";
import {
    群友专属, 六合归元, 镜花水月, 爆料体验, 
    雾山五行, 异构Boss, 将灵专属, 测试专属
} from "./character.js";
const sort_two = {
    TAF_EFGF : Object.keys(群友专属),
    TAF_LHGY : Object.keys(六合归元),
    TAF_JHSY : Object.keys(镜花水月),
    TAF_bl : Object.keys(爆料体验),
    TAF_wx : Object.keys(雾山五行),
    TAF_boss : Object.keys(异构Boss),
    TAF_sznjl : Object.keys(将灵专属),
    TAF_cs : Object.keys(测试专属),
};
const sortTranslate_two = {
    TAF_EFGF:'⚓·<font color="#EE9AC7"><b>群友专属</b></font>',
    TAF_LHGY: '✨·<span style="font-family:xingkai" data-nature="shenmm"><font color="#000000">六合归元</font></span>',
    TAF_JHSY:'🎋·<font color="#28e3ce"><b>镜花水月</b></font>',
    TAF_bl:'🍀·<font color="#00FFFF"><b>爆料体验</b></font>',
    TAF_wx:'🌫️·<font color="#EE9AC7"><b>雾山五行</b></font>',
    TAF_boss:'🌩️·<font color="#00FFFF"><b>异构Boss(全模式禁用)</b></font>',
    TAF_sznjl:'🌀·<font color="#00FFFF"><b>将灵专属(全模式禁用)</b></font>',
    TAF_cs:'💦·<font color="#00FFFF"><b>测试专属(全模式禁用)</b></font>',
};
function style(str) {
    return '<span style="font-family: yuanli; font-size: smaller">' + str + '</span>';
}
const characterSortInfo = {
    前言: style(
        `《扩展前言》：本扩展最大的Boss：${extLib.yzlhSkillTips("TAF_smallfruit")}` + 
        `<li>特殊设定介绍：<br>` + 
        `　1.规则类：${extLib.yzlhSkillTips("rule_dyingNum")}、${extLib.yzlhSkillTips("rule_CardTurnedOver")}、${extLib.yzlhSkillTips("rule_gainSkill")}` + '。<br>' + 
        `　2.标签类：${extLib.yzlhSkillTips("fettersSkill")}、${extLib.yzlhSkillTips("changeGroupSkill")}、${extLib.yzlhSkillTips("shenyinSkill")}、${extLib.yzlhSkillTips("rule_smallfruitSkill")}` + '。<br>' + 
        `　3.光环类：${extLib.yzlhSkillTips("TAFshenwangjingtu")}、${extLib.yzlhSkillTips("yj_tianxuanxinglinGH")}、${extLib.yzlhSkillTips("water_xscw")}` + '。<br>' +  
        `　4.基本牌：${extLib.yzlhSkillTips("TAF_leishan")}、${extLib.yzlhSkillTips("TAF_huoshan")}、${extLib.yzlhSkillTips("TAF_bingshan")}` + '。<br>' +  
        `　5.锦囊牌：${extLib.yzlhSkillTips("TAF_pofuchenzhou")}、${extLib.yzlhSkillTips("TAF_jinghuashuiyue")}、${extLib.yzlhSkillTips("TAF_suijiyingbian")}、${extLib.yzlhSkillTips("TAF_chuqibuyi")}、${extLib.yzlhSkillTips("thundertenwintenlose")}` + '。<br>' +  
        `　6.装备牌：${extLib.yzlhSkillTips("TAF_yousijian")}、${extLib.yzlhSkillTips("TAF_zijinyi")}、${extLib.yzlhSkillTips("TAF_sanjianliangrendao")}、${extLib.yzlhSkillTips("TAF_zhanyaojian")}、${extLib.yzlhSkillTips("TAF_kaishanfu")}、${extLib.yzlhSkillTips("TAF_xuanbing")}、${extLib.yzlhSkillTips("TAF_jinshangtianhua")}等` + '。<br>' +  
        `　7.阵法牌：${extLib.yzlhSkillTips("TAF_bamenjinsuo")}、${extLib.yzlhSkillTips("TAF_daozhuanqiankun")}` + '。<br>' +  
        `　8.功法牌：${extLib.yzlhSkillTips("TAF_wuleijue")}、${extLib.yzlhSkillTips("TAF_wanjianjue")}、${extLib.yzlhSkillTips("TAF_lunhuizhiyao")}` + '。<br>' +  
        `　9.召唤牌：${extLib.yzlhSkillTips("TAF_Character_xiaotianquan")}` + '。<br>' +  
        `　10.Boss：${extLib.yzlhSkillTips("TAF_boss_shenlvbu1")}、${extLib.yzlhSkillTips("TAF_boss_shenguigaoda")}、${extLib.yzlhSkillTips("TAF_boss_sunwukong")}、${extLib.yzlhSkillTips("TAF_boss_yangjian")}` + '。<br>' +  
        `　11.其他：①神庞统：${extLib.yzlhSkillTips("rule_xuanyu")}；②将灵赵襄：${extLib.yzlhSkillTips("rule_fuhan")}` + '。<br>' + 
        `　`
    ),
    群友专属: style('·特设此分栏，献给银竹离火扩展交流群中可爱的群友们(～￣▽￣)～piu~'),
    //镜花水月: style('·　小镜子的扩展。'),
    雾山五行: style('·emmm……写不出来了，哈哈，自己挖的坑把自己埋了吧╰(*°▽°*)╯'),
    异构Boss: style(`·本扩展肉鸽模式的特设专属Boss，现仅作展示：${extLib.yzlhSkillTips("TAF_boss_shenlvbu2")}第二形态、杨戬的神犬${extLib.yzlhSkillTips("TAF_boss_xiaotianquan")}。`),
    将灵专属: style('·特设此分栏，献给喜爱玩〖无名杀肉鸽模式扩展〗的所有玩家们：在〖扩展配置项〗 - 四〖全局功能〗 - 4.8〖将灵协战〗；进行配置哦。'),
    测试专属: style('·不要点人家嘛(✿◡‿◡)'),
};
export {
    sort_two,
    sortTranslate_two,
    characterSortInfo,
};
/*
火/雷/电: 🔥 ⚡ 🌩️ ☄️ 💥 🌋
水/冰/雪: 💧 ❄️ 🌊 🌨️ 🫧 🧊
风/云/雾: 🌬️ ☁️ 🌫️ 🍃 🌀 🌪️
土/石/山: 🪨 ⛰️ 🏔️ 🌵 🏜️ 🧱
光/暗/星: ✨ 🌟 💫 ☀️ 🌙 🌑 🌒 🌓 🌔 🌕 🌖 🌗 🌘 🌚 🌛 🌜
近战: ⚔️ 🗡️ 🛡️ 🏹 🪓 🔱 🦯
远程/魔法: 🏹 🪄 🔮 📜 🧿 🕯️
防御/辅助: 🛡️ 🚩 🏳️ 🏴 🎌 🎏
神秘: 👁️ 🕸️ 🕷️ 🦇 🐉 🐲 🦄 🧞 🧟 👻 👽 🤖
宗教/神话: ⛩️ 🕍 🕌 ⛪ 🕋 ☸️ ✝️ ☪️ 🕉️
宝藏/物品: 💎 💰 📜 🗝️ 🗺️ 🏺 🧪 🧬
正面: ✅ ✔️ 💚 💙 💜 🌈 🎉 🎊 🎁 🎀
负面: ❌ ⚠️ ☠️ 🩸 🤕 🤢 🤮 🤕 🚫 📛
控制: 🔒 🔓 🔗 ⛓️ 🕸️ 🧊 😴 💤
花纹/装饰: ❀ ❁ ✾ ✽ ❃ ❋ ✿ ༺ ༻ ༽ ༼ ۞ ۩ ۝ ۞
阴阳/八卦: ☯ ☸ ♈ ♉ ♊ ♋ ♌ ♍ ♎ ♏ ♐ ♑ ♒ ♓
武器/兵器: ⚔ 🗡 🏹 🛡 🪓 🔱 🏺 🏮 🎋 🎍 🎎 🎏 🎐 🎑
自然意象: 🌸 🌺 🌻 🌼 🌷 🌹 🍀 🍁 🍂 🍃 🎋 🎍
电子/数据: 💾 💿 📀 📡 📶 📳 📴 📵 📶 📷 📸 📹 📺 📻 🎙 🎚 🎛 🎮 🕹 🎰 🎲 🧩 🧸 🪅 🪆
警告/禁止: ⚠️ 🚫 🚭 🚯 🚱 🚳 🚷 🚸 ⛔ 📛 🚩 🚦 🚧 🚨 🚥
连接/网络: 🔗 🔌 💻 🖥 🖨 ⌨ 🖱 🖲 🕹 🗜 💽 💾 💿 📀 📼 📷 📸 📹 🎥 📽 🎞 📞 ☎️ 📟 📠 📺 📻 🎙 🎚 🎛 🧭 ⏱ ⏲ ⏰ 🕰 ⌛ ⏳ 📡 🔋 🔌 💡 🔦 🕯 🪔 🧯 🛢 💸 💵 💴 💶 💷 🪙 💰 💳 💎 ⚖️ 🪜 🧰 🪛 🔧 🔨 ⚒ 🛠 ⛏ 🪚 🔩 ⚙️ 🪤 🧱 ⛓ 🧲 🔫 💣 🧨 🪓 🔪 🗡 ⚔️ 🛡 🚬 ⚰️ 🪦 ⚱️ 🏺 🔮 📿 🧿 💈 ⚗️ 🔭 📡 💉 🩸 💊 🩹 🩺 🚪 🛏 🛋 🪑 🚽 🚿 🛁 🪒 🧴 🧷 🧹 🧺 🧻 🪣 🧼 🪥 🧽 🧯 🛒 🚬 ⚰️ 🪦 ⚱️ 🏺
星星/光芒: ✦ ✧ ✩ ✪ ✫ ✬ ✭ ✮ ✯ ✰ ✱ ✲ ✳ ✴ ✵ ✶ ✷ ✸ ✹ ✺ ✻ ✼ ❇ ✨ 💫 ⭐ 🌟 💥
眼睛/洞察: 👁️ 👁‍🗨️ 🔮 🧿 🕯️ 🕸️ 🕷️ 🦇 🦉
符文/几何: ⚜ ⚛ ⚙ ⚡ ⚠ ⚰ ⚱ ⚧ ⚨ ⚩ ⚪ ⚫ ⚬ ⚭ ⚮ ⚯ ⚰ ⚱ ⚲ ⚳ ⚴ ⚵ ⚶ ⚷ ⚸
月亮/相位: 🌑 🌒 🌓 🌔 🌕 🌖 🌗 🌘 🌙 🌚 🌛 🌜 🌝 🌞 🌟 🌠
*/