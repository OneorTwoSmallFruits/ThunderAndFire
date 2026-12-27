import { lib, game, ui, get, ai, _status } from "../../../../../../noname.js";
import { Card, Character, GameEvent, Player, VCard } from '../../../../../../noname/library/element/index.js';
import { extFunction } from'../../../main.js';
const { setColor } = extFunction;//银竹离火部分函数
const yzlhdynamicTranslate_one = {
    TAFshutu(player){
        const bool = player.storage['TAFshutu'];
        //领域(2)，处于领域内的角色每弃置、使用或打出三张实体卡牌后，你可选择一名领域外的其他角色，与其随机装备一张装备牌(你优先装备未装备的装备牌)，然后交换本技能描述中的“领域内”与“领域外”。
        const str1 = !bool ? `领域内` : `领域外`;
        const str2 = !bool ? `领域外` : `领域内`;
        return setColor(`领域(2)，处于${str1}的角色角色每弃置、使用或打出三张实体卡牌后，你可选择一名${str2}的其他角色，与其随机装备一张装备牌(你优先装备未装备的装备牌)，然后交换本技能描述中的“${str1}”与“${str2}”。`);
    },
    TAFliemo(player){
        const str = player.storage['TAFliemo'] ? `<span class=firetext>${'每失去两张牌'}</span>` : `<span class=bluetext>${'每失去三张牌'}</span>`;
        return `领域(2)，处于领域内的其他角色${str}时，你可选择从场上、牌堆或弃牌堆中获得一张〖杀〗/〖闪〗或坐骑牌，此牌不计入手牌上限，直到你的回合结束时。`;
    },
    TAFjuechi(player){
        const content = `你可与一名角色重铸一种类别的所有牌并视为使用或打出一张${get.poptip('TAFjuechi_xy')}。`;
        let start = `　　`;
        const bool = player.hasSkill('TAFweijiang');
        if(bool) {
            const color = get.hpColor(player);
            if(color === "green") {
                start = `　　<span class=greentext>${'每轮限一次'}</span>，`;
            } else if(color === "yellow") {
                start = `　　<span class=yellowtext>${'每回合限一次'}</span>，`;
            } else if(color === "red") {
                start = `　　<span style="color:red">${'每回合每名角色限一次'}</span>，`;
            }
        }
        return start + content;
    },
    sunzhenrao(player){
        const bool = player.storage.sunzhenrao;
        let yang = `你可如手牌般使用或打出一张「${get.poptip('sunsanshi_sishi')}」牌，此牌来源摸一张牌`,
            yin = `你可将任意一张黑桃/其他「${get.poptip('sunsanshi_sishi')}」牌当作${get.poptip('wuxie')}/${get.poptip('TAF_chuqibuyi')}使用或打出`;
        if (!bool) {
            yang = `<span class=firetext>${yang}</span>`;
        } else {
            yin = `<span class=bluetext>${yin}</span>`;
        }
        const start = "转换技，",
            end = "；每轮游戏开始时，可自选阴阳状态。";
        return `${start}阳，${yang}；阴，${yin}${end}`;
    },
    waterchouxi(player){
        const bool = player.storage.waterchouxi;
        const prompt = "转换技：<br>　　每回合每种牌名限一次：阳，你可将一张基本牌与一张锦囊〖溟〗当作此锦囊牌使用或打出(无距离限制)，然后此〖溟〗来源摸一张牌；阴，你可将一张非基本牌与一张基本〖溟〗当作此基本牌使用或打出(无次数限制)，然后此〖溟〗来源弃一张牌。";
        let yang = "你可将一张基本牌与一张锦囊〖溟〗当作此锦囊牌使用或打出(无距离限制)，然后此〖溟〗来源摸一张牌",
            yin = "你可将一张非基本牌与一张基本〖溟〗当作此基本牌使用或打出(无次数限制)，然后此〖溟〗来源弃一张牌";
        if (!bool) {
            yang = `<span class=firetext>${yang}</span>`;
        } else {
            yin = `<span class=bluetext>${yin}</span>`;
        }
        const start = "转换技：<br>　　每回合每种牌名限一次：",
            end = "。";
        return `${start}阳，${yang}；阴，${yin}${end}`;
    },
    iceguowu(player){
        const bool = player.storage.icezhuyong && typeof player.storage.icezhuyong === 'number';
        if (!bool) return setColor('出牌阶段限一次，可摸一张牌，然后展示一张手牌，展示的牌无次数限制。');
        const setNum = Math.max(1, player.storage.icezhuyong + 1);
        const fanyi = get.cnNumber(setNum);
        const str1 = `<span class=firetext>限${fanyi}次</span>`;
        const str2 = `<span class=firetext>摸${fanyi}张牌</span>`;
        const str3 = `<span class=firetext>展示${fanyi}张手牌</span>`;
        return `出牌阶段${str1}，可${str2}，然后${str3}，展示的牌无次数限制。`;
    },
    TAFfenshen(player){
        const bool = player.storage.TAFfenshen;
        let yang = "你失去一点体力，目标角色重铸一张基本牌，然后令此牌额外结算一次",
            yin = "你失去一点体力上限，与目标角色各摸一张牌，然后令此牌无法响应";
        if (!bool) {
            yang = `<span class=firetext>${yang}</span>`;
        } else {
            yin = `<span class=bluetext>${yin}</span>`;
        }
        const start = "锁定技，转换技：<br>　　当你使用基本牌或普通锦囊指定其他角色为唯一目标时，",
            end = "。";
        return `${start}阳：${yang}；阴：${yin}${end}`;
    },
    TAFjuechen(player){
        const bool = player.JueChen_change;
        let yang = "可以将任意张花色相同的牌当一张智囊使用",
            yin = "可以将任意张花色不同的牌当一张普通锦囊牌使用";
        if (!bool) {
            yang = `<span class=firetext>${yang}</span>`;
        } else {
            yin = `<span class=bluetext>${yin}</span>`;
        }
        const start = "转换技，限定技：<br>　　每轮每种牌名限一次，",
            end = "。";
        return `${start}阳：${yang}；阴：${yin}${end}`;
    },
    TAFxingqi(player){
        const bool = player.storage.TAFxingqi;
        let yang = "可从牌堆中获得一张红色牌，然后将一张红色牌当作兵粮寸断置入判定区",
            yin = "可从弃牌堆中获得一张黑色牌，然后将一张黑色牌当作乐不思蜀置入判定区";
        if (!bool) {
            yang = `<span class=firetext>${yang}</span>`;
        } else {
            yin = `<span class=bluetext>${yin}</span>`;
        }
        const start = "转换技：<br>　　当你受到属性伤害后：",
            end = "。";
        return `${start}阳，${yang}；阴，${yin}${end}`;
    },
    sunxiongyi(player) {//雄奕
        const bool = player.storage.sunxiongyi;
        const bool2 = player.hasSkill('sunquanmou_wei', null, null, false) && player.hasSkill('sunquanmou_shu', null, null, false) && player.hasSkill('sunquanmou_wu', null, null, false);
        const start = !bool2 ? "转换技，出牌阶段限一次，可选择场上一名其他角色：" : "转换技，出牌阶段限一次，可选择场上一名其他角色、当你对一名角色造成伤害时或受到一名角色的伤害时(每回合限一次)：";
        const end = setColor("。你以此法获得的牌添加「雄奕」标签。");
        let yang = "将势力调整至与目标相同，然后令场上与其相同势力玩家依次摸一张牌并交予你区域内一张牌，最后你重置势力",
            yin = "将势力调整至与目标不同，然后令场上与其不同势力玩家依次重铸一张牌后，你获得所重铸花色至多各一张牌，最后你重置势力";
        if (!bool) {
            yang = `<span class=firetext>${yang}</span>`;
        } else {
            yin = `<span class=bluetext>${yin}</span>`;
        }
        return `${start}阳，${yang}；阴，${yin}${end}`;
    },
    sunjueqing(player) {//绝情
        const bool = player.group !== 'wei';
        let yang = "可增加一点体力值上限，令此次伤害数值加一并失去一点体力，然后摸一张红色牌",
            yin = "可减去一点体力值上限，令此次伤害改为流失体力并回复等量体力，然后摸一张黑色牌";
        if (!bool) {
            yang = `<span class=firetext>${yang}</span>`;
        } else {
            yin = `<span class=bluetext>${yin}</span>`;
        }
        const start = `${get.poptip('changeGroupSkill')}「魏丨晋」，当你对其他角色造成伤害时，`,
            end = "。";
        return `${start}魏：${yang}；晋：${yin}${end}`;
    },
    thunderfeiying : function (player) {//飞影
        const bool = player.hasZhuSkill('thunderhujia');
        if (!bool) {
            return setColor('锁定技，其他角色与你计算距离时+1。');
        } else {
            return setColor('每回合限一次，当你受到魏势力角色伤害时，若其有武器牌，可令其弃置武器牌你摸一张牌。');
        }
    },
    firezhaoren : function (player) {//昭仁
        const bool = player.hasZhuSkill('firejieying');
        let str = `<span class=bluetext>界</span>`;
        if (bool) {
            str = `<span class=firetext>神</span>`;
        }
        return setColor(`出牌阶段限一次，你可交给一名其他角色一张牌，若如此做则依次执行以下项：①从未上场的「${str}丨谋」五虎上将中，随机获得其中之一的所有技能，直到你的下个摸牌阶段开始时；②视为使用一张「火杀丨桃丨无中丨桃园丨五谷」；③本技能发动次数为奇数/偶数，摸两张牌/回复一点体力弃一张牌。`);
    },
    firedilu : function (player) {//的卢
        const bool = player.hasZhuSkill('firejieying');
        if (!bool) {
            return setColor('锁定技，计算与其他角色距离时-1。');
        } else {
            return setColor('每回合限一次，当你受到蜀势力角色伤害时，若其有武器牌，可令其弃置武器牌你摸一张牌。');
        }
    },
    firejieying_jieyi(player) {//结义
        const bool = player.storage.firejieying_jieyi;
        let yang = "进入濒死状态前，可摸一张牌并令刘备摸两张牌，若如此做：其手牌数大于体力值则其可令你摸一张牌",
            yin = "脱离濒死状态后(存活)，可弃一张牌并令刘备回复一点体力，若如此做：其为满体力则其可令你摸两张牌";
        if (!bool) {
            yang = `<span class=firetext>${yang}</span>`;
        } else {
            yin = `<span class=bluetext>${yin}</span>`;
        }
        const start = setColor("转换技，每轮游戏限一次完整转换，"),
            end = "。";
        return `${start}阳：${yang}；阴：${yin}${end}`;
    },
    wateryuheng : function (player) {//驭衡
        const bool = player.wateryuxin;
        const start = !bool ? `锁定技，`: ``;
        const second = !bool ? `<span class=bluetext>则你立即</span>`: `<span class=firetext>你可</span>`;
        return `${start}当你使用一张基本/锦囊/装备卡牌后，若此时你区域内其他类型卡牌牌差不为零，每回合每种类型限一次，${second}重铸牌数最多的一种类型并额外摸一张此类型的牌，若此牌卡牌类型为基本牌/锦囊牌/装备牌，则你本回合使用杀的次数加一/使用下一张普通锦囊牌额外结算一次/使用牌无距离限制。`
    },
    wateryulong : function (player) {//玉龙
        const bool = player.hasZhuSkill('waterquanshu');
        if (!bool) {
            return setColor('锁定技，其他角色与你计算距离时+1。');
        } else {
            return setColor('每回合限一次，当你受到吴势力角色伤害时，若其有武器牌，可令其弃置武器牌你摸一张牌。');
        }
    },
    waterquanshu_quandao(player) {//权道
        const bool = player.storage.waterquanshu_quandao;
        let yang = "造成伤害后，你可摸一张牌并弃置两张牌，若如此做：孙权回复一点体力并可移动场上一张牌",
            yin = "受到伤害后，你可摸两张牌并弃置一张牌，若如此做：孙权摸一张牌并可弃置场上一张牌";
        if (!bool) {
            yang = `<span class=firetext>${yang}</span>`;
        } else {
            yin = `<span class=bluetext>${yin}</span>`;
        }
        const start = setColor("转换技，每轮游戏限一次完整转换，"),
            end = "。";
        return `${start}阳：${yang}；阴：${yin}${end}`;
    },
    icecedian : function (player) {//策电
        const bool = player.hasZhuSkill('icehuangtian');
        if (!bool) {
            return setColor('锁定技，其他角色与你计算距离时-1。');
        } else {
            return setColor('每回合限一次，当你受到群势力角色伤害时，若其有武器牌，可令其弃置武器牌并令其进行一次伤害为一点的闪电判定。');
        }
    },
    thunderlunshi(player) {//论势
        const bool = player.storage[`thunderlunshi` + `judge`];
        const content = `当一名其他角色判定生效后，若判定结果为非${get.poptip('thundertenwintenlose')}生效结果，则你判定一次${get.poptip('thundertenwintenlose')}：若判定失败，则可令${get.poptip('thunderlunshixx')}名角色分别摸${get.poptip('thunderlunshiyy')}张牌`;
        if (!bool) {
            return `${content}；你于本局游戏发动三次本技能后获得${get.poptip('thunderyiji')}，并修改${get.poptip('thunderlunshi_gai')}。`;
        } else {
            return `当你受到一点伤害后，或${content}。`;
        }
    },
    thundershanjia(player) {//缮甲
        const bool = player.isTurnedOver();
        let yang = `解除横置并视为拥有${get.poptip('shanjia_gongfa')}，每轮限两次，立即进入你的回合`,
            yin = `横置自身并视为拥有${get.poptip('shanjia_yushou')}，每轮限两次，立即受到一点无来源的⚡伤害`;
        if (!bool) {
            yang = `<span class=firetext>${yang}</span>`;
        } else {
            yin = `<span class=bluetext>${yin}</span>`;
        }
        const start = setColor("转换技，游戏登场/回合结束时，武将牌翻至背面，"),
            end = "。";
        return `${start}阳：${yang}；阴：${yin}${end}`;
    },
    thunderxiaorui(player) {//晓锐
        const bool = player.isTurnedOver();
        let yang = "你计算与其他角色距离时-1，且坐骑牌均视为〖雷杀〗",
            yin = "计算与其他角色距离时+1，且坐骑牌均视为〖雷闪〗";
        if (!bool) {
            yang = `<span class=firetext>${yang}</span>`;
        } else {
            yin = `<span class=bluetext>${yin}</span>`;
        }
        const start = setColor("锁定技，武将牌无摸牌阶段、无坐骑栏；武将牌处于为正/反面时："),
            end = "；以此法使用的牌无距离限制与次数限制。";
        return `${start}${yang}；${yin}${end}`;
    },
    waterhunzi(player) {//魂姿
        const bool = player.storage['waterhunyou'];
        if(!bool) {
            return `锁定技，${get.poptip('rule_dyingNum')}始终为-4；无初始手牌及摸牌阶段且手牌上限始终为0，计算与其他角色距离时-1；你可将牌堆顶/底的至多${get.poptip('waterhunzi_xx')}/${get.poptip('waterhunzi_yy')}张如手牌般使用或打出。`;
        } else {
            return `锁定技，${get.poptip('rule_dyingNum')}始终为-4；无初始手牌及摸牌阶段且手牌上限始终为0，计算与其他角色距离时-1；你可将牌堆顶/底的至多${get.poptip('waterhunzi_yy')}/${get.poptip('waterhunzi_xx')}张如手牌般使用或打出。`;
        }
    },
    waterhunyou(player) {//魂佑
        const bool = player.storage['waterhunyou'];
        if(!bool) {
            return `每回合首次体力值变化后，你可将牌堆底至多${get.poptip('waterhunzi_xx')}张牌以任意顺序置于牌堆顶，然后可选择一其他名角色对其发动${get.poptip('wateryinghun')}；最后交换本技能、${get.poptip('waterhunzi')}及${get.poptip('wateryinghun')}技能描述中的“${get.poptip('waterhunzi_xx')}”与“${get.poptip('waterhunzi_yy')}”。`;
        } else {
            return `每回合首次体力值变化后，你可将牌堆底至多${get.poptip('waterhunzi_yy')}张牌以任意顺序置于牌堆顶，然后可选择一其他名角色对其发动${get.poptip('wateryinghun')}；最后交换本技能、${get.poptip('waterhunzi')}及${get.poptip('wateryinghun')}技能描述中的“${get.poptip('waterhunzi_yy')}”与“${get.poptip('waterhunzi_xx')}”。`;
        }        
    },
    wateryinghun(player) {//英魂
        const bool = player.storage['waterhunyou'];
        if(!bool) {
            return `出牌阶段限一次，若你已受伤则你可选择一名其他角色令其执行一项：①其摸${get.poptip('waterhunzi_xx')}张牌；②其弃${get.poptip('waterhunzi_yy')}张牌。若该角色因此摸牌/弃牌后，区域内牌数多于七张，则其受到一点🔥/❄️伤害。`;
        } else {
            return `出牌阶段限一次，若你已受伤则你可选择一名其他角色令其执行一项：①其摸${get.poptip('waterhunzi_yy')}张牌；②其弃${get.poptip('waterhunzi_xx')}张牌。若该角色因此摸牌/弃牌后，区域内牌数多于七张，则其受到一点🔥/❄️伤害。`;
        }  
    },
    waterzhanhuo(player) {//绽火
        const bool = player.storage.waterzhanhuo;
        let yang = "选择一名其他角色，对其造成一点🔥伤害",
            yin = "选择至多两名其他角色，各随机弃置至多两张牌优先装备牌";
        if (!bool) {
            yang = `<span class=firetext>${yang}</span>`;
        } else {
            yin = `<span class=bluetext>${yin}</span>`;
        }
        const start = setColor("转换技：<br>　　每回合限一次，当〖军略〗花色记录完毕后，"),
            end = "。";
        return `${start}阳：${yang}；阴：${yin}${end}`;
    },
    icefalu(player) {//法箓
        //转换技：<br>　　每轮每种花色限一次，你可将一张牌当作任意一张〖法箓锦囊〗使用或打出，并随机观看牌堆中不同颜色至多各两张牌：阳，将红/黑色牌以任意顺序置于牌堆顶/底；阴，将黑/红色牌以任意顺序置于牌堆顶/底。以此法放置的牌称为「法箓」，然后〖法箓锦囊〗进入下一循环组。
        const ZQY_compete = lib.config.extension_银竹离火_TAFset_TAF_ZQY_compete;
        const bool = player.storage.icefalu;
        const start = setColor("转换技：<br>　　每轮每种花色限一次，你可将一张牌当作任意一张〖法箓锦囊〗使用或打出，并随机观看牌堆中不同颜色至多各两张牌："),
            end = setColor("。以此法放置的牌称为「法箓」，然后〖法箓锦囊〗进入下一循环组。");
        let yang = "将红/黑色牌以任意顺序置于牌堆顶/底",
            yin = "将黑/红色牌以任意顺序置于牌堆顶/底";
        if (!bool) {
            yang = `<span class=firetext>${yang}</span>`;
        } else {
            yin = `<span class=bluetext>${yin}</span>`;
        }
        return `${start}阳：${yang}；阴：${yin}${end}`;
    },
};
export default yzlhdynamicTranslate_one;