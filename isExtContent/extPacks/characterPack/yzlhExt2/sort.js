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
        '扩展前言：' + 
        '<li>特殊设定介绍：<br>' + 
        '　1.标签：' + extLib.yzlhSkillTips("fettersSkill") + '、' + extLib.yzlhSkillTips("changeGroupSkill") + '、' + extLib.yzlhSkillTips("shenyinSkill") + '；2.光环：' + extLib.yzlhSkillTips("TAFshenwangjingtu") + '、' + extLib.yzlhSkillTips("yj_tianxuanxinglinGH") + '、' + extLib.yzlhSkillTips("water_xscw") + '。' + '；3.规则：' + extLib.yzlhSkillTips("TAF_dyingNum") + '。' + 
        '<li>特殊武将释义：<br>' + 
        '　1.玉蝶张琪瑛：'+ extLib.yzlhSkillTips("icefaluTricks") + '；2.本扩获取技能：' + extLib.yzlhSkillTips("gainSkill_rule") + '；3.神庞统：' + extLib.yzlhSkillTips("xuanyu_rule") + '；4.将灵赵襄：' + extLib.yzlhSkillTips("fuhan_rule") + '。<br>'+ 
        '　'
    ),
    群友专属: style('·特设此分栏，献给银竹离火扩展交流群中可爱的群友们(～￣▽￣)～piu~'),
    //镜花水月: style('·　小镜子的扩展。'),
    雾山五行: style('·emmm……写不出来了，哈哈，自己挖的坑把自己埋了吧╰(*°▽°*)╯'),
    异构Boss: style('·本扩展肉鸽割草模式中〖征战虎牢〗战场专属武将，现仅作展示。'),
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