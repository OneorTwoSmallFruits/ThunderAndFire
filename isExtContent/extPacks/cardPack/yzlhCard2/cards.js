import { lib, game, ui, get, ai, _status } from '../../../../../../noname.js';
import { Card, Character, GameEvent, Player, VCard} from '../../../../../../noname/library/element/index.js';
import { extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin } from'../../../main.js';
/** @typedef {import('../../../extLib/settings//extConfig.js').Skill} extSkill */
/** @typedef {import('../../../extLib/settings//extConfig.js').sznJLCards} sznJLCards */
/** @type {Object<string, extSkill}*/
const sznJL武器牌 = {
    szn_bawangjingleigong: {
        jlCardname: "霸王惊雷弓",
        type: "szn_equip",
        subtype: "szn_equip1",
        basicSkills: ["szn_bawangjingleigong_skill"],
        otherSkills: [],
        skillInfo:"攻击范围+3，且〖杀〗无视防具。附加属性：无。",
        audio: false,
        fullskin: true,
        image: "ext:银竹离火/image/card/szn_bawangjingleigong.png",
        enable: true,
        selectTarget: 1,
        filterTarget: function (card, player, target) {
            return player == target;
        },
        modTarget: true,
        allowMultiple: false,
        toself: true,
        async content(event, trigger, player) {
            const card = event.card;
            if (card && card.cards) {
                const hasNonOPosition = card.cards.some(singleCard => {
                    return get.position(singleCard, true) !== "o";
                });
                if (!hasNonOPosition) {
                    await player.equipSznJLCard(card);
                }
            }
        },
        ai: {
            basic: {
                order: 13,
                value: 5,
                useful: 0.5,
            },
            result: {
                player:1,
            },
        },
    },
    szn_bowenlengyandao: {
        jlCardname: "波纹冷焰刀",
        type: "szn_equip",
        subtype: "szn_equip1",
        basicSkills: ["szn_bowenlengyandao_skill"],
        otherSkills: [],
        skillInfo:"你造成的大于1点的伤害，再加随机1-2点伤害(每回合限2次)。附加属性：无。",
        audio: false,
        fullskin: true,
        image: "ext:银竹离火/image/card/szn_bowenlengyandao.png",
        enable: true,
        selectTarget: 1,
        filterTarget: function (card, player, target) {
            return player == target;
        },
        modTarget: true,
        allowMultiple: false,
        toself: true,
        async content(event, trigger, player) {
            const card = event.card;
            if (card && card.cards) {
                const hasNonOPosition = card.cards.some(singleCard => {
                    return get.position(singleCard, true) !== "o";
                });
                if (!hasNonOPosition) {
                    await player.equipSznJLCard(card);
                }
            }
        },
        ai: {
            basic: {
                order: 13,
                value: 5,
                useful: 0.5,
            },
            result: {
                player:1,
            },
        },
    },
};
/** @type {Object<string, extSkill}*/
const sznJL防具牌 = {
    szn_yupeinichang: {
        jlCardname: "羽帔霓裳",
        type: "szn_equip",
        subtype: "szn_equip2",
        basicSkills: ["szn_yupeinichang_skill"],
        otherSkills: [],
        skillInfo:"伤害类锦囊牌对你无效(每回合限1次)。附加属性：无。",
        audio: false,
        fullskin: true,
        image: "ext:银竹离火/image/card/szn_yupeinichang.png",
        enable: true,
        selectTarget: 1,
        filterTarget: function (card, player, target) {
            return player == target;
        },
        modTarget: true,
        allowMultiple: false,
        toself: true,
        async content(event, trigger, player) {
            const card = event.card;
            if (card && card.cards) {
                const hasNonOPosition = card.cards.some(singleCard => {
                    return get.position(singleCard, true) !== "o";
                });
                if (!hasNonOPosition) {
                    await player.equipSznJLCard(card);
                }
            }
        },
        ai: {
            basic: {
                order: 13,
                value: 5,
                useful: 0.5,
            },
            result: {
                player:1,
            },
        },
    },
    szn_jinyinshikui: {
        jlCardname: "锦银狮盔",
        type: "szn_equip",
        subtype: "szn_equip2",
        basicSkills: ["szn_jinyinshikui_skill"],
        otherSkills: [],
        skillInfo:"受到大于1点的伤害-1(每回合限3次)。附加属性：无。",
        audio: false,
        fullskin: true,
        image: "ext:银竹离火/image/card/szn_jinyinshikui.png",
        enable: true,
        selectTarget: 1,
        filterTarget: function (card, player, target) {
            return player == target;
        },
        modTarget: true,
        allowMultiple: false,
        toself: true,
        async content(event, trigger, player) {
            const card = event.card;
            if (card && card.cards) {
                const hasNonOPosition = card.cards.some(singleCard => {
                    return get.position(singleCard, true) !== "o";
                });
                if (!hasNonOPosition) {
                    await player.equipSznJLCard(card);
                }
            }
        },
        ai: {
            basic: {
                order: 13,
                value: 5,
                useful: 0.5,
            },
            result: {
                player:1,
            },
        },
    },
};
/** @type {Object<string, extSkill}*/
const sznJL宝物牌 = {
    szn_tongtianfalu: {
        jlCardname: "通天法纂",
        type: "szn_equip",
        subtype: "szn_equip3",
        basicSkills: ["szn_tongtianfalu_skill"],
        otherSkills: [],
        skillInfo:"初始手牌+4(游戏中途获得时，改为摸四张牌)。附加属性：无。",
        audio: false,
        fullskin: true,
        image: "ext:银竹离火/image/card/szn_tongtianfalu.png",
        enable: true,
        selectTarget: 1,
        filterTarget: function (card, player, target) {
            return player == target;
        },
        modTarget: true,
        allowMultiple: false,
        toself: true,
        async content(event, trigger, player) {
            const card = event.card;
            if (card && card.cards) {
                const hasNonOPosition = card.cards.some(singleCard => {
                    return get.position(singleCard, true) !== "o";
                });
                if (!hasNonOPosition) {
                    await player.equipSznJLCard(card);
                }
            }
        },
        ai: {
            basic: {
                order: 13,
                value: 5,
                useful: 0.5,
            },
            result: {
                player:1,
            },
        },
    },
    szn_danxinhanqing: {
        jlCardname: "丹心汗青",
        type: "szn_equip",
        subtype: "szn_equip3",
        basicSkills: ["szn_danxinhanqing_skill"],
        otherSkills: [],
        skillInfo:"手牌上限+4。附加属性：无。",
        audio: false,
        fullskin: true,
        image: "ext:银竹离火/image/card/szn_danxinhanqing.png",
        enable: true,
        selectTarget: 1,
        filterTarget: function (card, player, target) {
            return player == target;
        },
        modTarget: true,
        allowMultiple: false,
        toself: true,
        async content(event, trigger, player) {
            const card = event.card;
            if (card && card.cards) {
                const hasNonOPosition = card.cards.some(singleCard => {
                    return get.position(singleCard, true) !== "o";
                });
                if (!hasNonOPosition) {
                    await player.equipSznJLCard(card);
                }
            }
        },
        ai: {
            basic: {
                order: 13,
                value: 5,
                useful: 0.5,
            },
            result: {
                player:1,
            },
        },
    },
};
const setSznJLCards = async () => {
    const cards = {...sznJL武器牌,...sznJL防具牌,...sznJL宝物牌};
    //添加局内卡牌动态描述
    for (const cardName in cards) {
        const cardPrompt = cards[cardName]["cardPrompt"];
        if(!cardPrompt || typeof cardPrompt !== "function") {
            cards[cardName]["cardPrompt"] = function(card, player) {
                return get.info({name:cardName},false).skillInfo;
            };
        }
    }
    const config = lib.config.mode_config["ThunderAndFire_sznJLCards"];
    if (!config) return cards;
    /**@type {sznJLCards} */
    const getSznJLCards = lib.config.mode_config["ThunderAndFire_sznJLCards"].sznJLCards;
    if (!getSznJLCards) return cards;
    for (const cardName in getSznJLCards) {
        if (!cards[cardName]) continue;
        const probabilitySkills = getSznJLCards[cardName]["probabilitySkills"];
        if (probabilitySkills) {
            const cardProbabilitySkills = cards[cardName]["probabilitySkills"];
            if(!cardProbabilitySkills) cards[cardName]["probabilitySkills"] = {};
            cards[cardName]["probabilitySkills"] = probabilitySkills;
        }
        const otherSkills = getSznJLCards[cardName]["otherSkills"];
        if (otherSkills) {
            const cardOtherSkills = cards[cardName]["otherSkills"];
            if(!cardOtherSkills) cards[cardName]["otherSkills"] = {};
            cards[cardName]["otherSkills"] = otherSkills;
        }
        const skillInfo = getSznJLCards[cardName]["skillInfo"];
        if (skillInfo) {
            cards[cardName]["skillInfo"] = skillInfo;
        }
    }
    return cards;
};
const sznJLCards = await setSznJLCards();
export default sznJLCards;