import { lib, game, ui, get, ai, _status } from "../../../../../../noname.js";
import { Card, Character, GameEvent, Player, VCard } from '../../../../../../noname/library/element/index.js';
import { extFunction } from'../../../main.js';
const { setColor } = extFunction;//银竹离火部分函数
const yzlhdynamicTranslate_two = {
    TAF_boss_qitian(player){
        const setSuits = ['spade', 'heart', 'club', 'diamond'];
        const storage = player.storage['TAF_boss_qitian'] || 0;
        const index = storage % 4;
        const suit = setSuits[index];
        const str = `绝恒技，体力值/手牌上限始终为72/3，无摸牌阶段且手牌数无法超过3张，当你造成/受到伤害后，若目标/伤害来源(不为你)，则随机令其至多一张[${get.translation(suit)}]牌始终对你可见，并可将此牌与牌堆顶/底的至多1/2张如手牌般使用或打出；其他角色每累计使用36张实体卡牌后，获得一个额外的回合。`;
        return setColor(str);
    },
    TAF_boss_yjshenqu(player){
        //绝恒技，武将牌始终正面朝上，且你的阶段无法被跳过；每当体力值变化时，若变化数值超过两点削减至两点，并随机令一名敌方角色流失一点体力；任意阶段移除非自身的所有技能。
        const mode = get.mode();
        const banMode = ["identity", "guozhan", "doudizhu", "versus"];
        const bool = banMode.includes(mode);
        const start = "绝恒技，武将牌始终正面朝上，且你的阶段无法被跳过；每当体力值变化时，若变化数值超过两点削减至两点，",
            end = "；任意阶段移除非自身的所有技能。";
        let str = "并随机令一名敌方角色流失一点体力";
        if(bool) str = "并随机令一名其他角色流失一点体力";
        if (!bool) {
            str = `<span class=firetext>${str}</span>`;
        } else {
            str = `<span class=bluetext>${str}</span>`;
        }
        return `${start}${str}${end}`;
    },
    thunderchunhui(player){
        if (!player.storage.thunderchunhui) return "锁定技，每轮每人首张牌被使用后，若此牌为：红色，你回复一点体力：黑色，你摸一张牌。";
        const {one, two} = player.storage.thunderchunhui;
        const color1 = get.translation(one), color2 = get.translation(two);
        const start = "锁定技，每轮每人首张牌被使用后，若此牌为：",
            end = "。";
        return `${start}${color1}，你回复一点体力：${color2}，你摸一张牌${end}`;
    },
    thunderxiasheng(player){
        if (!player.storage.thunderxiasheng) return "准备阶段或当你受到伤害后，令一名角色交给你一张牌。若此牌为黑色，本轮你与其下一次使用红色牌时，你可为此牌增加或减少一个目标(至多减至1)。";
        const {one, two} = player.storage.thunderxiasheng;
        const color1 = get.translation(one), color2 = get.translation(two);
        const start = "准备阶段或当你受到伤害后，令一名角色交给你一张牌。若此牌为",
            end = "。";
        return `${start}${color2}，本轮你与其下一次使用${color1}牌时，你可为此牌增加或减少一个目标(至多减至1)${end}`;
    },
    thunderqiumu(player){
        if (!player.storage.thunderqiumu) return `锁定技，你脱离濒死状态后，你重铸所有红色牌，并将${get.poptip('thunderchunhui')} ${get.poptip('thunderxiasheng')}〖秋暮〗描述中的“红色”均改为“黑色”。`;
        const {one, two} = player.storage.thunderqiumu;
        const color1 = get.translation(one), color2 = get.translation(two);
        const start = "锁定技，你脱离濒死状态后，你重铸所有",
            end = "。";
        return `${start}${color1}牌，并将${get.poptip('thunderchunhui')} ${get.poptip('thunderxiasheng')}〖秋暮〗描述中的“${color1}”均改为“${color2}”${end}`;
    },
    thundermoushen(player) {//谋身
        if(!player.setMoushen) return setColor('锁定技：<br>　　①出牌阶段内，你不能使用基本牌指定他人为目标；<br>　　②每回合结束时，依次执行以下可执行项：1.未执行〖帷幕〗执行X次〖帷幕〗；2.未执行〖文和〗使用一张基本牌，使用X张〖基本牌〗；3.未执行〖文和〗失去一点体力，失去一点体力随机获得X张〖基本牌〗，然后将此项并入邻项；4.本回合出牌阶段内〖未获得过牌〗，则回复一点体力弃置X张牌并重置此技能。(X为这一项的序号)');
        const start = setColor("锁定技：<br>　　①出牌阶段内，你不能使用基本牌指定他人为目标；<br>　　②每回合结束时，依次执行以下可执行项：");
        let str1 = "", str2 = "", str3 = "", str4 = "";
        const setkeys = ['one', 'two', 'three', 'four'];
        for(let i = 0; i < setkeys.length; i++) {
            const name = player.useMoushen[setkeys[i]].name;
            const info = player.useMoushen[setkeys[i]].info();
            if(name === "项一") {
                str1 += info;
            } else if(name === "项二") {
                str2 += info;
            } else if(name === "项三") {
                str3 += info;
            } else if(name === "项四") {
                str4 += info;
            }
        }
        const strlist = [str1, str2, str3, str4];
        const indexs = ["1.", "2.", "3.", "4."];
        let prompt = "";
        for(let i = 0; i < strlist.length; i++) {
            if(strlist[i] === "") continue;
            prompt += indexs[i] + strlist[i];
        }
        return setColor(start + prompt);
    },
    mingxinxue(player) {//心学//徐阶
        if (player.storage.mingxinxue) return '　　出牌阶段限三次，你可以将一张牌置于武将牌上称为「知」，<font color= #FF2400><b>并摸一张牌</b></font>，你至多拥有五张且不同牌名的「知」；当你使用或打出同「知」中相同牌名的牌时，你可以弃置1张同此牌名的「知」并摸两张牌。';
        return '　　出牌阶段限三次，你可以将一张牌置于武将牌上称为「知」，<font color= #FF2400><b><span style=\"text-decoration: line-through;\">并摸一张牌</span></b></font>，你至多拥有五张且不同牌名的「知」；当你使用或打出同「知」中相同牌名的牌时，你可以弃置1张同此牌名的「知」并摸两张牌。';
    },
};
export default yzlhdynamicTranslate_two;