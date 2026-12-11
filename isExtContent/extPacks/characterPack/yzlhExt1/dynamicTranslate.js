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
        const prompt = "转换技：<br>　　每轮游戏开始时，自选阴阳状态：阳，你可如手牌般使用或打出一张「死士」牌，此牌来源摸一张牌；阴，你可将任意一张黑桃/其他「死士」牌当作无懈可击/出其不意使用或打出。";
        let yang = "你可如手牌般使用或打出一张「死士」牌，此牌来源摸一张牌",
            yin = "你可将任意一张黑桃/其他「死士」牌当作无懈可击/出其不意使用或打出";
        if (!bool) {
            yang = `<span class=firetext>${yang}</span>`;
        } else {
            yin = `<span class=bluetext>${yin}</span>`;
        }
        const start = "转换技：<br>　　每轮游戏开始时，自选阴阳状态：",
            end = "。";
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
        const prompt1 = "转换技：<br>　　出牌阶段限一次，可选择场上一名其他角色：阳，将势力调整至与目标相同，然后令场上与其相同势力玩家依次摸一张牌并交予你区域内一张牌，最后你重置势力；阴，将势力调整至与目标不同，然后令场上与其不同势力玩家依次重铸一张牌后，你获得所重铸花色至多各一张牌，最后你重置势力。你以此法获得的牌添加「雄奕」标签。";
        const prompt2 = "转换技：<br>　　出牌阶段限一次，可选择场上一名其他角色、当你对一名角色造成伤害时或受到一名角色的伤害时(每回合限一次)：阳，将势力调整至与目标相同，然后令场上与其相同势力玩家依次摸一张牌并交予你区域内一张牌，最后你重置势力；阴，将势力调整至与目标不同，然后令场上与其不同势力玩家依次重铸一张牌后，你获得所重铸花色至多各一张牌，最后你重置势力。你以此法获得的牌添加「雄奕」标签。";
        const bool2 = player.hasSkill('sunquanmou_wei', null, null, false) && player.hasSkill('sunquanmou_shu', null, null, false) && player.hasSkill('sunquanmou_wu', null, null, false);
        const start = !bool2 ? "转换技：<br>　　出牌阶段限一次，可选择场上一名其他角色：" : "转换技：<br>　　出牌阶段限一次，可选择场上一名其他角色、当你对一名角色造成伤害时或受到一名角色的伤害时(每回合限一次)：";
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
        const start = `${get.poptip('changeGroupSkill')}「魏丨晋」：<br>　　当你对其他角色造成伤害时，`,
            end = "。";
        return `${start}魏：${yang}；晋：${yin}${end}`;
    },
    thunderfeiying : function (player) {//飞影
        const bool = player.hasZhuSkill('thunderhujia');
        if (!bool) {
            return setColor('锁定技：其他角色与你计算距离时+1。');
        } else {
            return setColor('非锁定技：　　每回合限一次，当你受到魏势力角色伤害时，若其有武器牌，可令其弃置武器牌你摸一张牌。');
        }
    },
    firedilu : function (player) {//的卢
        const bool = player.hasZhuSkill('firejieying');
        if (!bool) {
            return setColor('锁定技：其他角色与你计算距离时-1。');
        } else {
            return setColor('非锁定技：　　每回合限一次，当你受到魏势力角色伤害时，若其有武器牌，可令其弃置武器牌你摸一张牌。');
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
        const start = setColor("转换技：<br>　　每轮游戏限一次完整转换，"),
            end = "。";
        return `${start}阳：${yang}；阴：${yin}${end}`;
    },
    wateryulong : function (player) {//玉龙
        const bool = player.hasZhuSkill('waterquanshu');
        if (!bool) {
            return setColor('锁定技：其他角色与你计算距离时+1。');
        } else {
            return setColor('非锁定技：　　每回合限一次，当你受到吴势力角色伤害时，若其有武器牌，可令其弃置武器牌你摸一张牌。');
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
        const start = setColor("转换技：<br>　　每轮游戏限一次完整转换，"),
            end = "。";
        return `${start}阳：${yang}；阴：${yin}${end}`;
    },
    icecedian : function (player) {//策电
        const bool = player.hasZhuSkill('icehuangtian');
        if (!bool) {
            return setColor('锁定技：其他角色与你计算距离时-1。');
        } else {
            return setColor('非锁定技：　　每回合限一次，当你受到群势力角色伤害时，若其有武器牌，可令其弃置武器牌并令其进行一次伤害为一点的闪电判定。');
        }
    },
    thunderlunshi(player) {//论势
        const 十胜十败 = get.yzlhSkillTips('十胜十败', '<li>十胜十败<li>延时类锦囊牌：　　出牌阶段，对自己使用，判定阶段若判定结果在点数十之内，奇数且为♠ / 偶数且为♥，则你须选择一名非郭嘉其他角色，与其依次比较手牌区、装备区、判定区的牌数：胜第一项，你摸两张牌；胜第二项，你回复一点体力与其均横置；胜第三项，其受到一点无来源的🔥伤害；无有效目标或判定失败后，移动至下家判定区！');
        const 论势 = get.yzlhSkillTips('论势', '<li>论势·改<li>　　当一名其他角色判定生效后，若判定结果为非「十胜十败」生效结果，或当你受到一点伤害后：则你判定一次「十胜十败」效果：若判定失败，则可令至多场上魏势力人数名角色各摸你已损失体力值数(至少为一至多为五)。');
        const 遗计 = get.yzlhSkillTips('遗计', '<li>遗计<li>　　你可以将一张〖十胜十败〗牌当任意基本牌或普通锦囊使用或打出，且摸一张牌。');
        const bool = player.storage.lunshijudge;
        if (!bool) {
            return '　　当一名其他角色判定生效后，若判定结果为非「'+十胜十败+'」生效结果，则你判定一次「'+十胜十败+'」：若判定失败，则可令至多场上魏势力人数名角色各摸你已损失体力值数张牌(至少为一至多为五)；你于本局游戏发动三次本技能后获得技能〖'+遗计+'〗，并修改〖'+论势+'〗。';
        } else {
            return '　　当一名其他角色判定生效后，若判定结果为非「'+十胜十败+'」生效结果，或当你受到一点伤害后：则你判定一次「'+十胜十败+'」效果：若判定失败，则可令至多场上魏势力人数名角色各摸你已损失体力值数且至少为一张牌。';
        }
    },
    thundershanjia(player) {//缮甲
        const bool = player.isTurnedOver();
        let yang = "解除横置获得〖攻伐〗，每轮限两次，立即进入你的回合",
            yin = "进入横置获得〖御守〗，每轮限两次，受到一点无来源的⚡伤害";
        if (!bool) {
            yang = `<span class=firetext>${yang}</span>`;
        } else {
            yin = `<span class=bluetext>${yin}</span>`;
        }
        const start = setColor("锁定技、转换技：<br>　　游戏登场/回合结束时，武将牌翻面(正为阳/反为阴)，"),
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
        const start = setColor("锁定技：<br>　　武将牌无摸牌阶段、无坐骑栏；处于为正/反面时："),
            end = "；以此法使用的牌无距离限制与次数限制。";
        return `${start}${yang}；${yin}${end}`;
    },
    waterhunzi(player) {//魂姿
        const bool = player.storage['waterhunyou'];
        if(!bool) {
            return `锁定技，${get.poptip('TAF_dyingNum')}始终为-4；无初始手牌及摸牌阶段且手牌上限始终为0，计算与其他角色距离时-1；你可将牌堆顶/底的至多${get.poptip('waterhunzi_xx')}/${get.poptip('waterhunzi_yy')}张如手牌般使用或打出。`;
        } else {
            return `锁定技，${get.poptip('TAF_dyingNum')}始终为-4；无初始手牌及摸牌阶段且手牌上限始终为0，计算与其他角色距离时-1；你可将牌堆顶/底的至多${get.poptip('waterhunzi_yy')}/${get.poptip('waterhunzi_xx')}张如手牌般使用或打出。`;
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
    watertaji(player) {//踏寂
        const list = player.watertaji_usedsuits || [];
        let prompt1 = "你摸一张牌";
        let prompt2 = "令一名角色弃置一张牌";
        let prompt3 = "令至多两名角色各摸一张牌";
        let prompt4 = "暂时切换至〖神〗回复一点体力弃一张牌「复原反向执行」，并视为对至多三名角色使用一张「万箭齐发」，然后重置〖清荒〗";
        if (list && Array.isArray(player.watertaji_usedsuits)) {
            if(list.length === 0) {
                prompt1 = `<span class=firetext>${prompt1}</span>`;
            } else if(list.length === 1) {
                prompt2 = `<span class=firetext>${prompt2}</span>`;
            } else if(list.length === 2) {
                prompt3 = `<span class=firetext>${prompt3}</span>`;
            } else if(list.length >= 3) {
                prompt4 = `<span class=bluetext>${prompt4}</span>`;
            }
            const start1 = `${get.poptip('changeGroupSkill')}「吴丨神」：<br>　　当你使用或打出卡牌后，每回合每种花色限一次，`,
                start2 = setColor("「若此牌的目标数为一且目标未横置则横置此牌目标丨若有此花色手牌则随机重铸至多未记录花色数张牌」，然后记录此花色，已记录花色数等于："),
                end = "。";
            return `${start1}${start2}1.${prompt1}；2.${prompt2}；3.${prompt3}；4.${prompt4}${end}`;
        } else {
            const start1 = `${get.poptip('changeGroupSkill')}「吴丨神」：<br>　　当你使用或打出卡牌后，每回合每种花色限一次，`,
                end =  setColor("「若此牌的目标数为一且目标未横置则横置此牌目标丨若有此花色手牌则随机重铸至多未记录花色数张牌」，然后记录此花色，已记录花色数等于：1.你摸一张牌；2.令一名角色弃置一张牌；3.令至多两名角色各摸一张牌；4.暂时切换至〖神〗回复一点体力弃一张牌「复原反向执行」，并视为对至多三名角色使用一张「万箭齐发」，然后重置〖清荒〗。");
            return `${start1}${end}`;
        }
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