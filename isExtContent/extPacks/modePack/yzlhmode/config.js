import { lib, game, ui, get, ai, _status } from "../../../../../../noname.js";
import { 
    extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin, 
    extContent, myCopyFuncs, changeNewContent, extBasic
} from '../../../main.js';
import { modeGame } from './modeGame.js';
import { modeGet } from './modeGet.js';
const Mode_rules = {
    1: "规则①：玩家默认牌桌首位，为盟军阵营；盟军阵营角色基础体力值与上限默认增加一点，并享受盟军阵营加成机制，且盟军阵营手牌互相可见。",
    2: "规则②：所有阵营，手牌数最高不超过30张，为避免单机手牌过多影响大家单机体验，请理解。",
    3: "规则③：盟军阵营，每回合于出牌阶段内使用杀的次数最高设定为20次，若超过则结束该角色的出牌阶段。",
    4: "规则⑤：卡牌包设定，默认为军争卡牌包数量的两倍；自定义选项为：「花色丨类型丨点数」按军争等比例放宽至两倍(加入国战、应变、用间、忠胆、逐鹿、银竹部分卡牌)。",
    5: "规则④：〖肉鸽模式〗：神祇阵营角色，从您无名杀中未被禁用的武将随机选取加入常规战场(不重复)。如果发现没角色，请看您是不是禁将禁完了。",
    6: "规则⑥：〖虎牢模式〗：「惊鸿玉蝶/欲雨临泽/期期离火/惊世银竹/星河皓月」随机两关 + boss神吕布，共有三关。",
    7: "规则⑦：五关六将机制：<br>　　7.1 每过五关：整体盟军阵营依次从最近至多五个关卡角色列表中，选择其中一个技能获得(整体盟军不重复)；<br>　　7.2 每斩六将：该盟军玩家可选择从击败历史记录中：最近或随机至多六名角色列表中，选择其中一个技能获得(整体盟军不重复)；<br>　　7.3 基础奖励：初始手牌数量+1(且至多为+7)，初始体力值上限增加+1(且至多+3)；局内击败一名神祇阵营角色回复一点体力摸三张牌。",
};
const getMode_rules = () => {
    let start = `规则：<br>　　`;
    for(const rule in Mode_rules) {
        start += Mode_rules[rule] + '<br>　　';
    }
    return `<small><font color= '#00FFFF'>${start}</font></small>`;
}
const block = {
    yzlhMode_intro: { 
        name: '本模式，为自设连续闯关(肉鸽割草模式)',
        frequent: true,
        clear: true,
    },
    yzlhMode_rules: { 
        name: '☆模式规则☆',
        intro: "查看规则",
        init: '1',
        item: {
            '1': "查看规则",
        },
        'textMenu'(node, link) {
            lib.setScroll(node.parentNode);
            node.parentNode.style.width = '500px';
            node.parentNode.style.height = '1500px'; // 固定高度为150px
            node.parentNode.style.overflowY = 'auto'; // 超出时显示滚动条
            node.parentNode.style.transform = 'translateX(-300px) translateY(-100px)';
            switch (link) {
                case '1': 
                const str = `${getMode_rules()}`;
                node.innerHTML = str;
                break;
            }
        },
        frequent: true,
    },
    yzlhMode_autoswap: { 
        name: '特殊 单人控制盟军阵营丨立即生效！',
        intro: '默认关闭，接管场上所有盟军阵营的操作。立即生效！',
        init: false,
        onclick(bool) {
            game.saveConfig("yzlhMode_autoswap", bool, "yzlhMode");
        },
        frequent: true,
    },
    yzlhMode_MengjunRule: { 
        name: '一　盟军阵营设置(点击折叠)',
        frequent: true,
        clear: true,
        onclick() {
            const innerHTML = get.plainText(this.innerHTML);
            const goon = innerHTML.endsWith('(点击折叠)'), config = `yzlhMode_mode_config_${innerHTML.slice(0, -6)}}`;
            this.innerHTML = `<font color='#EE9A00'>${this.textContent.slice(0, -6)}${goon ? '(点击展开)' : '(点击折叠)'}</font>`;
            if (goon) {
                _status[config] ??= [];
                let item = this.nextSibling;
                while (item && ['(点击折叠)', '(点击展开)'].every(i => !item.innerHTML.includes(i))) {
                    item.hide();
                    _status[config].add(item);
                    item = item.nextSibling;
                }
            } else {
                for (const item of _status[config]) item.show();
                delete _status[config];
            }
        },
    },
    rule_01: { 
        name: '　　①重获生机丨立即生效',
        intro: '回合开始时，每级有10%概率恢复一点体力值，至多五级，默认：零级。立即生效！',
        init: '0',
        frequent: true,
        item: {
            '0': '零级',
            '1': '一级',
            '2': '二级',
            '3': '三级',
            '4': '四级',
            '5': '五级',
        },
        onclick(item) {
            game.saveConfig("rule_01", item, "yzlhMode");
        },
    },
    rule_02: { 
        name: '　　②免减一伤丨立即生效',
        intro: '受到伤害时，每级有10%概率减少一点伤害，至多五级，默认：零级。立即生效！',
        init: '0',
        frequent: true,
        item: {
            '0': '零级',
            '1': '一级',
            '2': '二级',
            '3': '三级',
            '4': '四级',
            '5': '五级',
        },
        onclick(item) {
            game.saveConfig("rule_02", item, "yzlhMode");
        },
    },
    rule_03: { 
        name: '　　③武力盖世丨立即生效',
        intro: '于回合内造成伤害时，每级有10%概率令此伤害增加一点，至多五级，默认：零级。立即生效！',
        init: '0',
        frequent: true,
        item: {
            '0': '零级',
            '1': '一级',
            '2': '二级',
            '3': '三级',
            '4': '四级',
            '5': '五级',
        },
        onclick(item) {
            game.saveConfig("rule_03", item, "yzlhMode");
        },
    },
    rule_04: { 
        name: '　　④粮多牌足丨立即生效',
        intro: '摸牌阶段摸牌时，每级有10%概率额外摸一张牌，至多五级，默认：零级。立即生效！',
        init: '0',
        frequent: true,
        item: {
            '0': '零级',
            '1': '一级',
            '2': '二级',
            '3': '三级',
            '4': '四级',
            '5': '五级',
        },
        onclick(item) {
            game.saveConfig("rule_04", item, "yzlhMode");
        },
    },
    rule_05: { 
        name: '　　⑤复活丨立即生效',
        intro: '盟军阵营每名角色首次死亡后，复活，默认：关闭。立即生效！',
        init: false,
        frequent: true,
        onclick(item) {
            game.saveConfig("rule_05", item, "yzlhMode");
        },
    },
    rule_06: { 
        name: '　　⑥五关六将',
        intro: '盟军每过五关/单人每败六名神祇，详见规则。超过上限，须先移除一个已获得的技能，再获得新的技能。默认：至多三个！',
        init: '3',
        frequent: true,
        item: {
            '3': '上限三个',
            '5': '上限五个',
            '7': '上限七个',
            '9': '上限九个',
        },
        onclick(item) {
            game.saveConfig("rule_06", item, "yzlhMode");
        },
    },
    yzlhMode_ShenqiRule: { 
        name: '二　神祇阵营设置(点击折叠)',
        frequent: true,
        clear: true,
        onclick() {
            const innerHTML = get.plainText(this.innerHTML);
            const goon = innerHTML.endsWith('(点击折叠)'), config = `yzlhMode_mode_config_${innerHTML.slice(0, -6)}}`;
            this.innerHTML = `<font color='#EE9A00'>${this.textContent.slice(0, -6)}${goon ? '(点击展开)' : '(点击折叠)'}</font>`;
            if (goon) {
                _status[config] ??= [];
                let item = this.nextSibling;
                while (item && ['(点击折叠)', '(点击展开)', '更多', '三　重置肉鸽模式储存'].every(i => !item.innerHTML.includes(i))) {
                    item.hide();
                    _status[config].add(item);
                    item = item.nextSibling;
                }
            } else {
                for (const item of _status[config]) item.show();
                delete _status[config];
            }
        },
    },
    rule_07: { 
        name: '　　⑦强化神祇',
        intro: '体力值与上限每过三关增加一(至多增加30点)；初始手牌数同理(但至多增加至13张)；默认：关闭。',
        init: false,
        frequent: true,
        onclick(item) {
            game.saveConfig("rule_07", item, "yzlhMode");
        },
    },
    yzlhMode_clear: { 
        name: '三　重置肉鸽模式储存',
        frequent: true,
        clear: true,
        onclick() {
            if (this.innerHTML === '<small><font color="red">确认重置</font></small>') {
                modeGame.yzlhMode_clearlevel();
                alert('《银竹离火》模式已重置，即将重启游戏！');
                setTimeout(() => game.reload(), 1000);
            } else {
                this.innerHTML = '<small><font color="red">确认重置</font></small>';
                const that = this;
                setTimeout(() => {
                    that.innerHTML = "<font color='#EE9A00'>三　重置肉鸽模式储存</font>";
                }, 1500);
            }
        },
    },
    yzlhMode_CardPack: { 
        name: '四　模式卡牌设置',
        intro: '默认：军争',
        init: '1',
        frequent: true,
        item: {
            '1': '军争',
            '2': '自定义',
        },
        onclick(item) {
            game.saveConfig("yzlhMode_CardPack", item, "yzlhMode");
        },
    },
};
for (const key in block) {
    if (!block.hasOwnProperty(key)) continue;
    const currentConfig = block[key];
    const name = currentConfig.name;
    if (name && typeof name === 'string') {
        if (key.startsWith('yzlhMode_')) {
            currentConfig.name = `<span style="color: #EE9A00">${name}</span>`;
        } else {
            currentConfig.name = `<small><span style="color: #00FFFF">${name}</span></small>`;
        }
    }
    const intro = currentConfig.intro;
    if (intro && typeof intro === 'string') {
        currentConfig.intro = `<small><span style="color: #00FFFF">点击查看：</span>${intro}</small>`;
    }
    const item = currentConfig.item;
    if (item && typeof item === "object" && key.startsWith('rule_')) {
        for (const i in item) {
            if (!item.hasOwnProperty(i)) continue;
            const value = item[i];
            if (value && typeof value === "string") {
                item[i] = `<small><span style="color: #00FFFF">${value}</span></small>`;
            }
        }
    }
}
const config = block;
export {
    block,
    config,
};