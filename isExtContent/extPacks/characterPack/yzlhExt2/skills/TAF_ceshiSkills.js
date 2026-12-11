import { lib, game, ui, get, ai, _status } from '../../../../../../../noname.js';
import { Card, Character, GameEvent, Player, VCard } from '../../../../../../../noname/library/element/index.js';
import { extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin } from'../../../../main.js';
/** @typedef {import('../../../../extLib/settings/extConfig.js').Skill} extSkill */
const { 
    setColor, delay, compareValue, compareOrder, compareUseful, 
    getCardSuitNum, getCardNameNum, setjudgesResult, getAliveNum, 
    getFriends, getEnemies,
} = extFunction;//银竹离火部分辅助函数
/** @type {Object<string, extSkill>}*/
export const TAF_ceshiSkills = {
    iceceshiSkill: {
        enable: "phaseUse",
        charlotte: true,
        lolBuff: true,
        filter(event, player, name, target) {
            return true
        },
        async content(event, trigger, player) {
            /*
            const cards = player.getCards('h').concat(player.getNext().getCards('h'));
            const result = await player.viewAsToUse('sha', cards, "noaddCount", [1,7], true, async (eventx, triggerx, playerx) => {
                console.log([eventx, triggerx, playerx]);
            }).set("useCard", async (event2, trigger2, player2, name2) => {
                console.log([event2, trigger2, player2, name2]);
            }).set("useCardAfter", async (event2, trigger2, player2, name2) => {
                console.log([event2, trigger2, player2, name2]);
            }).forResult();
            console.log(result);
            */
            await player.viewAsToUse("TAF_lunhuizhiyao");
        },
        ai: {
            order: 13,
            result: {
                player: function (player) {
                    return 1;
                },
            },
        },
        group:["iceceshiSkill_ceshiknockUp"],
        subSkill:{
            ceshiknockUp: {
                trigger: {
                    global: [],
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                silent: true,
                forced: true,
                filter: function(event, player) {
                },
                async content(event, trigger, player) {
                    const next = player.getNext();
                    if(next && next.getGainableCards(player,'he').length > 0) {
                        const result = await player.gainPlayerCard('he', next, [1,161]).set('filterButton',(button) =>{
                            let setChooseNum = 3;
                            const card = button.link;
                            const selected = ui.selected.buttons;
                            if (selected.length === 0) return true;
                            /**@type {Card[]} */
                            const selectedLinks = selected.map(button => button.link);
                            for(const card of selectedLinks) {
                                const at = get.position(card);
                                if(at === 'h') setChooseNum --;
                                else setChooseNum -= 2;
                                if(setChooseNum <= 0) return false;
                            }
                            return true;
                        }).forResult();
                    }

                },
                sub: true,
                sourceSkill: "iceceshiSkill",
                "_priority": -25,
            },
        },
        "_priority": 0,
    },
    knockUp: {
        trigger: {
            player: ["phaseUseBegin","phaseUseEnd"],
        },
        forced: true,
        charlotte: true,
        lolBuff: true,
        filter(event, player, name) {
            return true;
        },
        async content(event, trigger, player) {
            //buff不最好能一直持续。最好明确什么时候结束，
            //并在buff技能内自带移除buff
            const name = event.triggername;
            if (name === "phaseUseBegin") {
                await player.draw(2);
            } else {
                await player.playLOLbuff('knockUp',false);
            }
        },
    }
};