import { lib, game, ui, get, ai, _status } from "../../../../../../noname.js";
import { 
    extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin, 
    extContent, myCopyFuncs, changeNewContent, extBasic
} from '../../../main.js';
import { modeGame } from './modeGame.js';
import { modeGet } from './modeGet.js';
/** @typedef {import('../../../extLib/settings/extConfig.js').yzlhLevelMap} yzlhLevelMap */
/** @typedef {import('../../../extLib/settings/extConfig.js').yzlhStorage} yzlhStorage */
/** @typedef {import('../../../extLib/settings/extConfig.js').yzlhMengjunMap} yzlhMengjunMap */
/** @typedef {import('../../../extLib/settings/extConfig.js').yzlhLevel} yzlhLevel */
/** @typedef {import('../../../extLib/settings/extConfig.js').Skill} extSkill */
const { 
    setColor, delay, compareValue, compareOrder, compareUseful, 
    getCardSuitNum, getCardNameNum, setjudgesResult, getAliveNum, 
    getFriends, getEnemies,
} = extFunction;//银竹离火部分辅助函数
/**  @type {Object<string, extSkill>}*/
const basicSkills = {
    mod_cards_Rule:{//调试成功
        audio: false,
        trigger:{
            player: ["gainEnd"],
            global: ["loseAsyncEnd"],
        },
        mode:["yzlhMode"],
        modeSet: false,
        skillinfo:'规则②：所有阵营，手牌数最高不超过30张，为避免单机手牌过多影响大家单机体验，请理解。',
        firstDo: true,
        ruleSkill: true,
        charlotte: true,
        fixed: true,
        popup: false,
        silent: true,
        forced: true,
        filter(event, player, name) {
            const cards = player.getCards('h');
            return cards.length > 30 && player.getDiscardableCards(player, 'h').length > 0;
        },
        async content(event, trigger, player) {
            const cards = player.getCards('h');
            const disnum = cards.length - 30;
            if (disnum > 0) {
                const disCards = player.getDiscardableCards(player, 'h');
                await player.chooseToDiscard('h', disnum, true, (card) => disCards.includes(card));
            }
        },
        "_priority":Infinity,
    },
    mod_shas_Rule:{//调试成功
        audio: false,
        trigger:{
            player: ["useCardAfter"],
        },
        mode:["yzlhMode"],
        modeSet: false,
        skillinfo:'规则③：盟军阵营，每回合于出牌阶段内使用杀的次数最高设定为20次，若超过则结束该角色的出牌阶段。',
        firstDo: true,
        ruleSkill: true,
        charlotte: true,
        fixed: true,
        popup: false,
        silent: true,
        forced: true,
        filter(event, player, name) {
            const side = player.side;
            if(!side || side !== 'TAF_mengjun') return false;
            const shaUsedcount = player.getHistory("useCard",function(evt){
                return evt.card && evt.card.name === 'sha' ;
            });
            return shaUsedcount.length >= 20 && player.isPhaseUsing();
        },
        async content(event, trigger, player) {
            const evtU = trigger.getParent("phaseUse");
            if (evtU && evtU.name == "phaseUse" && evtU.player === player) {
                evtU.skipped = true;
                game.log(player,"由于出牌阶段出杀次数已达到20次，结束了出牌阶段。");
                return;
            }
        },
        "_priority":Infinity,
    },
    mod_mengjun_autoswap:{//调试成功
        audio: false,
        trigger: {
            player: [
                "playercontrol",
                "chooseToUseBegin",
                "chooseToRespondBegin",
                "chooseToDiscardBegin",
                "chooseToCompareBegin",
                "chooseButtonBegin",
                "chooseCardBegin",
                "chooseTargetBegin",
                "chooseCardTargetBegin",
                "chooseControlBegin",
                "chooseBoolBegin",
                "choosePlayerCardBegin",
                "discardPlayerCardBegin",
                "gainPlayerCardBegin",
                "chooseToMoveBegin",
                "chooseToPlayBeatmapBegin",
                "chooseToGiveBegin",
            ],
        },
        mode:["yzlhMode"],
        modeSet: false,
        skillinfo:'接管场上所有盟军阵营的操作',
        firstDo: true,
        ruleSkill: true,
        charlotte: true,
        fixed: true,
        popup: false,
        silent: true,
        forced: true,
        filter(event, player, name) {
            const config = lib.config.mode_config["yzlhMode"];
            if(!config) return false;
            if(!config.yzlhMode_autoswap) return false;
            if(player.side && player.side === 'TAF_mengjun') {
                if (event.autochoose && event.autochoose()) return false;
                if (lib.filter.wuxieSwap(event)) return false;
                if (_status.auto || player.isUnderControl(true)) return false;
                return true;
            }
            return false;
        },
        async content(event, trigger, player) {
            game.swapPlayerAuto(player);
        },
        "_priority":Infinity,
    },
    mod_mengjun_viewHandCards:{//调试成功
        audio: false,
        mode:["yzlhMode"],
        modeSet: false,
        skillinfo:'盟军阵营手牌互相可见',
        firstDo: true,
        ruleSkill: true,
        charlotte: true,
        fixed: true,
        popup: false,
        silent: true,
        forced: true,
        ai: {
            viewHandcard: true,
            skillTagFilter: function (player, tag, arg) {
                if(tag === 'viewHandcard') {
                    if(get.itemtype(arg) !== 'player') return false;
                    if(player === arg) return false;
                    return player.side && player.side === 'TAF_mengjun' && arg.side && arg.side === 'TAF_mengjun';
                }
                return false;
            },
        },
    },
    mod_chushiShouPai:{//调试成功
        audio: false,
        trigger:{
            global: ["gameDrawBegin"],
        },
        mode:["yzlhMode"],
        modeSet: false,
        skillinfo:'初始手牌设定',
        firstDo: true,
        ruleSkill: true,
        charlotte: true,
        fixed: true,
        popup: false,
        silent: true,
        forced: true,
        filter(event, player, name) {
            return true;
        },
        async content(event, trigger, player) {
            const me = player;
            const getAdd = () => {
                let add = 0;
                const side = player.side;
                if(side && side === 'TAF_mengjun') {
                    const storage = modeGet.yzlhMode_storage(player);
                    add = Math.min(7, storage.base);
                } else if(side && side === 'TAF_shenqi') {
                    let levelConfig = modeGet.yzlhMode_level();
                    if(levelConfig.name === '虎牢模式') {
                        let hulaoMap = modeGet.yzlhMode_level().hulaoMap;
                        if(hulaoMap.level === 1) {
                            add = 3;
                        } else if(hulaoMap.level === 2) {
                            add = 5;
                        } else if(hulaoMap.level === 3) {
                            add = 9;
                        }
                    } else if(levelConfig.name === '肉鸽模式') {
                        const bool = modeGet.yzlhMode_SkillConfig('rule_07');
                        if(bool) {
                            add = Math.min(13, Math.max(Math.floor((levelConfig.level - 1) / 3), 0));
                        }
                    }
                }
                return add;
            };
            const add = getAdd();
            const numFunc = trigger.num;
            trigger.num = function(player2) {
                return player2 == me ? (typeof numFunc == "function" ? numFunc(player2) + add : numFunc + add) : (typeof numFunc == "function" ? numFunc(player2) : numFunc);
            };
        },
    },
    mod_shenqiDie_Rule:{//调试成功
        audio: false,
        trigger:{
            source: ["dieAfter"],
        },
        mode:["yzlhMode"],
        modeSet: false,
        skillinfo:'神祇阵营角色被盟军阵营角色杀死时的奖励。',
        firstDo: true,
        ruleSkill: true,
        charlotte: true,
        fixed: true,
        popup: false,
        silent: true,
        forced: true,
        filter(event, player, name) {
            const side = event.player.side;
            if(!side || side !== 'TAF_shenqi') return false;
            return player.side && player.side === 'TAF_mengjun';
        },
        async content(event, trigger, player) {
            const basic = async () =>{
                await player.recover();
                await player.draw(3);
            };
            await basic();
        },
    },
};
/**  @type {Object<string, extSkill>}*/
const ruleSkills = {
    mod_chonghuoshengji:{//调试成功
        audio: false,
        trigger:{
            player:["phaseBegin"],
        },
        mode:["yzlhMode"],
        modeSet: true,
        firstDo: true,
        ruleSkill: true,
        charlotte: true,
        getNumConfig(){
            const getNum = modeGet.yzlhMode_SkillConfig('rule_01');
            return typeof getNum ==='number' ? getNum : 0;
        },
        skillInfo(){
            const getNum = get.info('mod_chonghuoshengji').getNumConfig();
            return '回合开始时，有' + getNum + '%的概率恢复一点体力值。';
        },
        filter(event, player, name) {
            const side = player.side;
            if(!side || side !== 'TAF_mengjun') return false;
            const getNum = get.info('mod_chonghuoshengji').getNumConfig();
            return Math.random() < (getNum / 100) && player.isDamaged();
        },
        async cost(event, trigger, player) {
            const prompt = setColor('〖重获生机〗：是否选择回复一点体力？');
            const result = await player.chooseBool(prompt).set('ai', () => {
                return get.recoverEffect(player,player,player) > 0;
            }).forResult();
            if (result.bool) {
                player.$fullscreenpop('重获生机', "fire");
                event.result = {
                    bool: true,
                    targets: [player],
                };
            }
        },
        async content(event, trigger, player) {
            await player.recover(1);
        },
        "_priority":Infinity,
    },
    mod_mianjianyishang:{//调试成功
        audio: false,
        trigger:{
            player:["damageBegin4"],
        },
        mode:["yzlhMode"],
        modeSet: true,
        ruleSkill: true,
        charlotte: true,
        getNumConfig(){
            const getNum = modeGet.yzlhMode_SkillConfig('rule_02');
            return typeof getNum ==='number' ? getNum : 0;
        },
        skillInfo(){
            const getNum = get.info('mod_mianjianyishang').getNumConfig();
            return "受到伤害时，有" + getNum + "%的减少一点伤害。";
        },
        filter(event, player, name) {
            const side = player.side;
            if(!side || side !== 'TAF_mengjun') return false;
            const source = event.source;
            if (!source) return false;
            const getNum = get.info('mod_mianjianyishang').getNumConfig();
            return Math.random() < (getNum / 100) && event.num > 0;
        },
        async cost(event, trigger, player) {
            const source = trigger.source;
            const prompt = setColor('〖免减一伤〗：是否选择削减一点伤害？');
            const result = await player.chooseBool(prompt).set('ai', () => {
                let nature = "damage";
                const naturex = trigger.nature;
                if(naturex && typeof naturex === 'string'){
                    nature = naturex;
                }
                return get.damageEffect(player, source, player, nature) < 0;
            }).forResult();
            if (result.bool) {
                player.$fullscreenpop('免减一伤', "fire");
                event.result = {
                    bool: true,
                    targets: [player],
                };
            }
        },
        async content(event, trigger, player) {
            trigger.num --;
        },
        "_priority":-25,//防御规则后置
    },
    mod_wuligaishi:{//调试成功
        audio: false,
        trigger:{
            source:["damageBegin2"],
        },
        mode:["yzlhMode"],
        modeSet: true,
        firstDo: true,
        ruleSkill: true,
        charlotte: true,
        getNumConfig(){
            const getNum = modeGet.yzlhMode_SkillConfig('rule_03');
            return typeof getNum ==='number' ? getNum : 0;
        },
        skillInfo(){
            const getNum = get.info('mod_wuligaishi').getNumConfig();
            return "于回合内造成伤害时，有" + getNum + "%的概率令此伤害增加一点";
        },
        filter:function(event, player, name) {
            const side = player.side;
            if(!side || side !== 'TAF_mengjun') return false;
            if(!_status.currentPhase || _status.currentPhase !== player) return false;
            const getNum = get.info('mod_wuligaishi').getNumConfig();
            return Math.random() < (getNum / 100) && event.num > 0;
        },
        async cost(event, trigger, player) {
            const target = trigger.player;
            const prompt = setColor('〖武力盖世〗：是否令对' + get.translation(target) + '即将造成的伤害增加一点？');
            const result = await player.chooseBool(prompt).set('ai', () => {
                let nature = "damage";
                const naturex = trigger.nature;
                if(naturex && typeof naturex === 'string'){
                    nature = naturex;
                }
                return get.damageEffect(target, player, player, nature) > 0;
            }).forResult();
            if (result.bool) {
                player.$fullscreenpop('武力盖世', "fire");
                event.result = {
                    bool: true,
                    targets: [player],
                };
            }
        },
        async content(event, trigger, player) {
            trigger.num ++;
        },
        "_priority":Infinity,
    },
    mod_paiduoliangzu:{//调试成功
        audio: false,
        trigger:{
            player: ["phaseDrawBegin"],
        },
        mode:["yzlhMode"],
        modeSet: true,
        firstDo: true,
        ruleSkill: true,
        charlotte: true,
        getNumConfig(){
            const getNum = modeGet.yzlhMode_SkillConfig('rule_04');
            return typeof getNum ==='number' ? getNum : 0;
        },
        skillInfo(){
            const getNum = get.info('mod_paiduoliangzu').getNumConfig();
            return "摸牌阶段摸牌时，有" + getNum + "%的概率额外摸一张牌。";
        },
        filter(event, player, name) {
            const side = player.side;
            if(!side || side !== 'TAF_mengjun') return false;
            const getNum = get.info('mod_paiduoliangzu').getNumConfig();
            return Math.random() < (getNum / 100) && !event.numFixed;
        },
        async cost(event, trigger, player) {
            const prompt = setColor('〖粮多牌足〗：是否要额外摸一张牌？');
            const result = await player.chooseBool(prompt).set('ai', () => {
                return true;
            }).forResult();
            if (result.bool) {
                player.$fullscreenpop('粮多牌足', "fire");
                event.result = {
                    bool: true,
                    targets: [player],
                };
            }
        },
        async content(event, trigger, player) {
            trigger.num += 1;
        },
        "_priority":Infinity,
    },
    mod_revive:{//调试成功
        audio: false,
        trigger:{
            global: ["dieAfter"],
        },
        mode:["yzlhMode"],
        modeSet: true,
        firstDo: true,
        ruleSkill: true,
        charlotte: true,
        getNumConfig(){
            return modeGet.yzlhMode_SkillConfig('rule_05');
        },
        skillInfo(){
            const bool = get.info('mod_revive').getNumConfig();
            return bool ? "盟军阵营每名角色首次死亡后，复活。" : "已关闭。";
        },
        filter(event, player, name) {
            const side = event.player.side;
            if(!side || side !== 'TAF_mengjun') return false;
            return modeGet.yzlhMode_SkillConfig('rule_05') && !event.player.mod_revive_used;
        },
        async content(event, trigger, player) {
            await trigger.player.reviveEvent(trigger.player.maxHp,false);
            await trigger.player.draw(4);
            trigger.player.mod_revive_used = true;
        },
        "_priority":Infinity,
    },
};
export const modeSkills = {
    ...basicSkills,
    ...ruleSkills,
};
