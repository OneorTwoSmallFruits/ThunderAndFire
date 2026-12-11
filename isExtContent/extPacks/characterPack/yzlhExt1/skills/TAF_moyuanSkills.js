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
export const TAF_moyuanSkills = {
    sznLingyuMark : {
        init: function (player,skill) {
            player.markSkill(skill);
        },
        onremove: function (player,skill) {
            player.unmarkSkill(skill);
        },
        charlotte:true,
        marktext:"<font color= #EE9A00>领域</font>",
        intro:{
            name: "<font color= #EE9A00>领域</font>",
            onunmark: true,
            mark:(dialog, storage, player)=> {
                //您当前处于［］的领域范围内。
                const button = get.info("sznLingyuMark").$createButton;
                const players = player.getSznLingyuPlayers();
                if(players.length) {
                    dialog.addText("您当前处于［");
                    dialog.addSmall([players, (item, type, position, noclick, node) => button(item, "character", position, noclick, node)]);
                    dialog.addText("］的领域范围内。");
                } else {
                    dialog.addText("您当前不在任何武将的领域范围内。");

                }
            },
            markcount:(storage, player) => 0,
        },
        updateMarks:()=> {
            game.broadcastAll((extGet) => {
                const characters = extGet.sznLingyuCharacter();
                for(const target of characters) {
                    if(target.isDead()) {
                        target.unmarkSkill("sznLingyuMark");
                    } else {
                        const players = target.getSznLingyuPlayers();
                        if(players.length) {
                            target.markSkill("sznLingyuMark");
                        } else {
                            target.unmarkSkill("sznLingyuMark");
                        }
                    }
                }
            }, extGet);
        },
        /**
         * @param {Player} player 
         * @param {string} type 
         * @param {*} position 
         * @param {*} noclick 
         * @param {HTMLDivElement} node 
         */
        $createButton: (player, type = "character", position, noclick, node) => {
            const thisID = player.playerid;
            const item = player.name;
            node = ui.create.buttonPresets.character(item, type, position, noclick);
            node.playerid = thisID;
            node.link = player;
            const info = lib.character[item] || get.character(item);
            const skills = info.skills || [];
            if (skills.length) {
                const skillstr = skills.map(i => `[${get.translation(i)}]`).join("<br>");
                const skillnode = ui.create.caption(
                    `<div class="text" data-nature=${get.groupnature(info[1], "raw")}m style="font-family: ${lib.config.name_font || "xinwei"},xinwei">${skillstr}</div>`,
                    node
                );
                skillnode.style.left = "2px";
                skillnode.style.bottom = "2px";
            }
            node._customintro = function (uiintro, evt) {
                const characterInfo = get.character(item);
                let capt = get.translation(item);
                if (characterInfo) {
                    capt += `&nbsp;&nbsp;${get.translation(characterInfo.sex)}`;
                    let charactergroup;
                    const charactergroups = get.is.double(item, true);
                    if (charactergroups) {
                        charactergroup = charactergroups.map(i => get.translation(i)).join("/");
                    } else {
                        charactergroup = get.translation(characterInfo.group);
                    }
                    capt += `&nbsp;&nbsp;${charactergroup}`;
                }
                uiintro.add(capt);
                if (lib.characterTitle[item]) {
                    uiintro.addText(get.colorspan(lib.characterTitle[item]));
                }
                for (let i = 0; i < skills.length; i++) {
                    if (lib.translate[skills[i] + "_info"]) {
                        let translation = lib.translate[skills[i] + "_ab"] || get.translation(skills[i]).slice(0, 2);
                        if (lib.skill[skills[i]] && lib.skill[skills[i]].nobracket) {
                            uiintro.add('<div><div class="skilln">' + get.translation(skills[i]) + "</div><div>" + get.skillInfoTranslation(skills[i]) + "</div></div>");
                        } else {
                            uiintro.add('<div><div class="skill">【' + translation + "】</div><div>" + get.skillInfoTranslation(skills[i]) + "</div></div>");
                        }
                        if (lib.translate[skills[i] + "_append"]) {
                            uiintro._place_text = uiintro.add('<div class="text">' + lib.translate[skills[i] + "_append"] + "</div>");
                        }
                    }
                }
            };
            return node;
        },
        "_priority": 0,
    },
    //魔关羽
    TAFqingshi: {
        audio:"ext:银竹离火/audio/character/skill:2",
        "_priority": 0,
    },
    TAFfucheng: {
        audio:"ext:银竹离火/audio/character/skill:2",
        "_priority": 0,
    },
    TAFzhenguo: {
        audio:"ext:银竹离火/audio/character/skill:2",
        "_priority": 0,
    },
    //魔张飞
    TAFhupo: {
        audio:"ext:银竹离火/audio/character/skill:2",
        "_priority": 0,
    },
    TAFzhefeng: {
        audio:"ext:银竹离火/audio/character/skill:2",
        "_priority": 0,
    },
    TAFhandi: {
        audio:"ext:银竹离火/audio/character/skill:2",
        "_priority": 0,
    },
    //魔赵云
    TAFjueya: {
        audio:"ext:银竹离火/audio/character/skill:2",
        trigger: {
            global: ["phaseEnd"],
        },
        locked: false,
        filter:(event, player, name) => {
            const evts = game.getAllGlobalHistory('everything', evt => {
                if(!evt.name || evt.name !== 'phase') return false;
                return evt.player && get.itemtype(evt.player) === 'player';
            });
            if(evts.length < 2) return false;
            const lastEvt = evts[evts.length - 2];
            /**@type {Player} */
            const target = lastEvt.player;
            const getDamage = (evts) => {
                let damage = 0;
                if(evts && evts.length > 0) {
                    damage = evts.reduce((acc, cur) => {
                        return acc + cur.num;
                    }, 0);
                }
                return damage;
            };
            const useCardNum1 = target.countLastHistory('useCard');
            const damageEvt1 = target.getLastHistory('sourceDamage');
            const useCardNum2 = event.player.countLastHistory('useCard');
            const damageEvt2 = event.player.getLastHistory('sourceDamage');
            return useCardNum1 > useCardNum2 || getDamage(damageEvt1) > getDamage(damageEvt2);
        },
        async cost(event, trigger, player) {
            const text = trigger.player === player ? '自己' : get.translation(trigger.player) + '与你';
            const prompt = setColor(`〖绝涯〗：是否令${text}失去一点体力并摸一张牌？`);
            event.result = await player.chooseBool(prompt).set('ai', () =>{
                if(trigger.player === player) {
                    return player.getAliveBool(1,true);
                } else {
                    if(get.attitude(player, trigger.player) < 2) {
                        return player.getAliveBool(1,true);
                    } else {
                        return player.getAliveBool(1,true) && trigger.player.getAliveBool(1,true);
                    }
                }
            }).forResult();
        },
        async content(event, trigger, player) {
            const goon = async (target) => {
                await target.loseHp();
                await target.draw();
            };
            const list = [...new Set([player, trigger.player])];
            await Promise.all(list.map(goon));
        },
        "_priority": 0,
    },
    TAFqingqu: {
        audio:"ext:银竹离火/audio/character/skill:2",
        init: async function (player, skill) {
            if(!player.storage[skill]) player.storage[skill] = false;
        },
        onremove: async function (player, skill) {
            delete player.storage[skill];
        },
        trigger: {
            global: ["phaseZhunbeiBegin"],
        },
        locked: true,
        limited: true,
        skillAnimation: true,
        animationColor: "red",
        derivation: ["TAFweijiang","TAFjuechi"],
        filter:(event, player, name) => {
            const evts = game.getAllGlobalHistory('everything',evt => {
                return evt.name === 'dying' && evt.player === player;
            });
            return evts.length > 0 && !player.storage['TAFqingqu'];
        },
        async cost(event, trigger, player) {
            const prompt = setColor(`〖倾躯〗：是否要摸张一牌，并将体力值回复至上限，然后获得技能${get.poptip('TAFweijiang')}${get.poptip('TAFjuechi')}？`);
            event.result = await player.chooseBool(prompt).set('ai', () =>{
                return true;
            }).forResult();
        },
        async content(event, trigger, player) {
            player.awakenSkill('TAFqingqu');
            await player.draw();
            await player.recoverTo(player.maxHp);
            await player.addSkills(["TAFweijiang","TAFjuechi"]);
        },
        "_priority": 0,
    },
    TAFweijiang: {
        audio:"ext:银竹离火/audio/character/skill:2",
        trigger: {
            player: ["changeHpColor"],
        },
        forced: true,
        locked: true,
        filter:(event, player, name) => {
            return player.hasSkill('TAFjuechi') && event.type === "changeHpColorAfter";;
        },
        async content(event, trigger, player) {
            const prompt = setColor("修改了技能〖绝驰〗。");
            game.log(player, prompt);
        },
        "_priority": 0,
    },
    TAFjuechi: {
        audio:"ext:银竹离火/audio/character/skill:2",
        init: async function (player, skill) {
            const list = ['phase','round','player','card'];
            for(const item of list) {
                const key = skill + '_' + item;
                if(!(key in player.storage)) {
                    if(item === 'player' || item === 'card') {
                        player.storage[key] = [];
                    } else {
                        player.storage[key] = 1;
                    }
                }
            }
        },
        onremove: async function (player, skill) {
            const list = ['phase','round','player','card'];
            for(const item of list) {
                delete player.storage[skill + '_' + item];
            }
        },
        mod:{
            cardUsableTarget(card, player, target) {
                if(card?.storage?.TAFjuechi) return true;
            },
            targetInRange(card, player, target) {
                if(card?.storage?.TAFjuechi) return true;
            },
        },
        enable:["chooseToUse","chooseToRespond"],
        locked: false,
        /** @param {Player} player */
        skillFilter(player){
            const bool = player.hasSkill('TAFweijiang');
            if(!bool) return true;
            const color = get.hpColor(player);
            if(color === "green") {
                return player.storage['TAFjuechi_round'] > 0;
            } else if(color === "yellow") {
                return player.storage['TAFjuechi_phase'] > 0;
            } else if(color === "red") {
                return game.players.some(o => get.info("TAFjuechi").filterTarget(null, player, o));
            } else {
                return true;
            }
        },
        filter:(event, player, name) => {
            const bool = get.info("TAFjuechi").skillFilter(player);
            if(!bool) return false;
            const cards = player.getCards('he',(card) => player.canRecast(card));
            if(cards.length === 0) return false;
            const viewAs = extGet.viewAsCards('TAFjuechi', card => {
                const used = player.storage['TAFjuechi_card'] || [];
                if(used.some(cardx => cardx.name === card.name && cardx.nature === card.nature)) return false;
                return get.type(card) === 'basic' || get.type(card) === 'trick';
            });
            if(!viewAs || viewAs.length === 0) return false;
            if(!event.filterCard || typeof event.filterCard !== 'function') return false;
            return viewAs.some(card => event.filterCard(card, player, event)) && game.players.some(o => get.info("TAFjuechi").filterTarget(null, player, o));
        },
        filterTarget: (card, player, target) => {
            const cards = target.getCards('he',(card) => target.canRecast(card));
            if(!cards || !cards.length || !target.isIn()) return false;
            const used = player.storage['TAFjuechi_player'] || [];
            return !player.hasSkill('TAFweijiang') ? true : (get.hpColor(player) === 'red' ? !used.includes(target) : true);
        },
        selectTarget: 1,
        /**@param {Player} NowPlayer @param {GameEvent} event */
        getValueButtons:(NowPlayer, event) => {
            const result = { bool: false, buttonCards: [], order: 0};
            const bool = get.info("TAFjuechi").skillFilter(NowPlayer);
            if(!bool) return result;
            const cards = NowPlayer.getCards('he',(card) => NowPlayer.canRecast(card));
            if(cards.length === 0) return result;
            const viewAs = extGet.viewAsCards('TAFjuechi', card => {
                const used = NowPlayer.storage['TAFjuechi_card'] || [];
                if(used.some(cardx => cardx.name === card.name && cardx.nature === card.nature)) return false;
                return get.type(card) === 'basic' || get.type(card) === 'trick';
            });
            if(!viewAs || viewAs.length === 0) return result;
            const getFilter = () =>{
                let filter = event?._backup?.filterCard;
                if(!filter || typeof filter !== 'function') {
                    filter = event?.filterCard;
                }
                return filter;
            };
            const filter = getFilter();
            if(!filter || typeof filter !== 'function') return result;
            const type = event.type;
            for(const card of viewAs) {
                if(!filter(card, NowPlayer, event)) continue;
                if(type === 'phase') {
                    const Vorder = get.order(card, NowPlayer);
                    if (Vorder && Vorder > 0 && NowPlayer.hasValueTarget(card)) {
                        if(Vorder > result.order) {
                            result.bool = true;
                            result.buttonCards = [card];
                            result.order = Vorder;
                        }
                    }
                } else if(type === "dying") {
                    /**@type {Player} */
                    const dying = event.dying;
                    if(get.attitude(NowPlayer, dying) >= 2) {
                        result.bool = true;
                        result.buttonCards = [card];
                        result.order = 13;
                        break;
                    }
                } else {
                    result.bool = true;
                    result.buttonCards = [card];
                    result.order = 2;
                }
            }
            return result;
        },
        chooseButton: {
            dialog: function (event, player) {
                const prompt = setColor("〖绝驰〗：请选择视为使用或打出的牌(每回合每种牌名限一次，且无距离与次数限制)：");
                let list = [];
                const viewAs = extGet.viewAsCards('TAFjuechi', card => {
                    const used = player.storage['TAFjuechi_card'] || [];
                    if(used.some(cardx => cardx.name === card.name && cardx.nature === card.nature)) return false;
                    return get.type(card) === 'basic' || get.type(card) === 'trick';
                });
                for(const card of viewAs) {
                    if(!event.filterCard(card,player,event)) continue;
                    list.push(card);
                }
                if (list.length === 0) return;
                let chooseEd = [];
                if(event.result && event.result.targets && event.result.targets.length > 0) {
                    chooseEd = event.result.targets.slice();
                }
                event.set('chooseEd', chooseEd);
                return ui.create.dialog(prompt, [list, "vcard"]);
            },
            check: function (button, list) {
                /**@type {VCard} */
                const card = button.link;
                /**@type {Player} */
                const NowPlayer = get.player();
                const parent = get.event().getParent();
                const result = get.info('TAFjuechi').getValueButtons(NowPlayer,parent);
                if(!result.bool) return false;
                const buttonCard = result.buttonCards[0];
                return get.name(card, NowPlayer) === get.name(buttonCard, NowPlayer) && get.nature(card, NowPlayer) === get.nature(buttonCard, NowPlayer);
            },
            backup: function (links, player) {
                /**@type {VCard} */
                const viewAs = links[0];
                return {
                    audio: 'TAFjuechi',
                    popname: true,
                    filterCard: (card, player) =>  false,
                    selectCard: -1,
                    viewAs: function (cards, player) {
                        return viewAs;
                    },
                    precontent: async function (event, trigger, player) {
                        const thisCard = event.result?.card;
                        const used = player.storage['TAFjuechi_card'] || [];
                        if(thisCard && !used.some(c => c.name === thisCard.name && c.nature === thisCard.nature)) {
                            player.storage['TAFjuechi_card'].push(thisCard);
                            player.when({ global:["phaseAfter"] }).assign({ firstDo: true }).filter((event2, player2, name2) => {
                                return true;
                            }).step(async (event2, trigger2, player2) => {
                                player.storage['TAFjuechi_card'] = [];
                                await player2.removeSkill(event2.name);
                            });
                        }
                        const cards = player.getCards('he',(card) => player.canRecast(card));
                        const alltypes = cards.map(card => get.type(card)).filter(type => typeof type === 'string');
                        const types = [...new Set(alltypes)];
                        let target, prompt = setColor(`〖绝驰〗：请选择重铸的卡牌类型。`);
                        const parent = event.getParent();
                        if(parent && parent.chooseEd && parent.chooseEd.length > 0) {
                            target = parent.chooseEd[0];
                        }
                        const bool = get.itemtype(target) === 'player';
                        if(bool && target !== player) {
                            prompt = setColor(`〖绝驰〗：请选择与${get.translation(target)}重铸的卡牌类型。`);
                        }
                        const valueTypeAI = () => {
                            const valueMap = {};
                            for(const type of types) {
                                const toRecast = cards.filter(card => get.type(card) === type);
                                const value = toRecast.map(card => {
                                    return player.isPhaseUsing() ? player.getUseValue(card) : get.value(card, player);
                                }).filter(i => typeof i === 'number');
                                const sum = value.reduce((a, b) => a + b, 0);
                                valueMap[type] = sum;
                            }
                            const min = Math.min(...Object.values(valueMap));
                            let valueType = types[0], cardsNum = Infinity;
                            for(const type of types) {
                                if(valueMap[type] === min) {
                                    const toRecast = cards.filter(card => get.type(card) === type);
                                    if(toRecast.length < cardsNum) {
                                        valueType = type;
                                        cardsNum = toRecast.length;
                                    }
                                }
                            }
                            return valueType;
                        };
                        const valueType = valueTypeAI();
                        const choose = await player.chooseControl(types).set('prompt', prompt).set ("ai", control => {
                            return valueType;
                        }).set('forced', true).forResult();
                        const toRecast = cards.filter(card => get.type(card) === choose.control);
                        await player.recast(toRecast);
                        if(bool && target !== player) {
                            player.line(target,'green');
                            const tCards = target.getCards('he',(card) => target.canRecast(card) && get.type(card) === choose.control);
                            if(tCards.length) {
                                await target.recast(tCards);
                            }
                        }
                        if(player.hasSkill('TAFweijiang')) {
                            const color = get.hpColor(player);
                            if(color === "green") {
                                player.storage['TAFjuechi_round'] --;
                            } else if(color === "yellow") {
                                player.storage['TAFjuechi_phase'] --;
                            } else if(color === "red" && bool) {
                                player.storage['TAFjuechi_player'].push(target);
                            }
                            player.when({ global:["roundStart"] }).assign({ firstDo: true }).filter((event2, player2,name2) => {
                                return true;
                            }).step(async (event2, trigger2, player2) => {
                                player2.storage['TAFjuechi_round'] = 1;
                                await player2.removeSkill(event2.name);
                            });
                            player.when({ global:["phaseAfter"] }).assign({ firstDo: true }).filter((event2, player2, name2) => {
                                return true;
                            }).step(async (event2, trigger2, player2) => {
                                player.storage['TAFjuechi_player'] = [];
                                player2.storage['TAFjuechi_phase'] = 1;
                                await player2.removeSkill(event2.name);
                            });
                        }
                    },
                };
            },
            prompt(links, player){
                let target, prompt = setColor(`是否要重铸一种类别的所有牌并视为使用或打出一张${get.translation(links[0])}？`);
                if(_status.event && _status.event.chooseEd && _status.event.chooseEd.length > 0) {
                    target = _status.event.chooseEd[0];
                    if(target !== player) {
                        prompt = setColor(`是否要与${get.translation(target)}重铸一种类别的所有牌并视为使用或打出一张${get.translation(links[0])}？`);
                    }
                }
                return prompt;
            },
        },
        hiddenCard: (player, name) => {
            const bool = get.info("TAFjuechi").skillFilter(player);
            if(!bool) return false;
            const cards = player.getCards('he',(card) => player.canRecast(card));
            if(cards.length === 0) return false;
            const viewAs = extGet.viewAsCards('TAFjuechi', card => {
                const used = player.storage['TAFjuechi_card'] || [];
                if(used.some(cardx => cardx.name === card.name && cardx.nature === card.nature)) return false;
                return get.type(card) === 'basic' || get.type(card) === 'trick';
            });
            if(!viewAs || viewAs.length === 0) return false;
            for(const card of viewAs) {
                if(name === get.name(card,player)) {
                    return game.players.some(o => get.info("TAFjuechi").filterTarget(null, player, o));
                }
            }
            return false;
        },
        ai:{
            order: function (item, player) {
                /**@type {Player} */
                const NowPlayer = player && get.itemtype(player) === 'player' ? player : get.player();
                let order = 0;
                const result = get.info('TAFjuechi').getValueButtons(NowPlayer, get.event());
                if(result.bool) {
                    order = result.order * 1.125;
                }
                return order;
            },
            result: {
                player: function (player, target, card) {
                    const bool = get.info("TAFjuechi").skillFilter(player);
                    if(!bool) return 0;
                    const cards = player.getCards('he',(card) => player.canRecast(card));
                    if(cards.length === 0) return 0;
                    const viewAs = extGet.viewAsCards('TAFjuechi', card => {
                        const used = player.storage['TAFjuechi_card'] || [];
                        if(used.some(cardx => cardx.name === card.name && cardx.nature === card.nature)) return false;
                        return get.type(card) === 'basic' || get.type(card) === 'trick';
                    });
                    if(!viewAs || viewAs.length === 0) return 0;
                    /**@type {Player[]} 有效目标 */
                    const targets = game.players.filter(o => get.info("TAFjuechi").filterTarget(null, player, o));
                    if(!targets.length) return 0;
                    if (_status.event.dying) return get.attitude(player, _status.event.dying);
                    const firends = targets.filter(o => get.attitude(player, o) >= 2).sort((a, b) => {
                        if(b.countCards('he') !== a.countCards('he')) {
                            return b.countCards('he') - a.countCards('he');
                        }
                        return b.hp - a.hp;
                    });
                    const enemies = targets.filter(o => !firends.includes(o)).sort((a, b) => {
                        if(b.countCards('he') !== a.countCards('he')) {
                            return b.countCards('he') - a.countCards('he');
                        }
                        return a.hp - b.hp;
                    });
                    const values = enemies.concat(firends).slice(0,2);
                    if(values.includes(target)) return 2;
                    return 1;
                },
            },
        },
        "_priority": 0,
    },
    //魔黄忠
    TAFfengong: {
        audio:"ext:银竹离火/audio/character/skill:2",
        "_priority": 0,
    },
    TAFshoumo: {
        audio:"ext:银竹离火/audio/character/skill:2",
        "_priority": 0,
    },
    TAFmuzhi: {
        audio:"ext:银竹离火/audio/character/skill:2",
        "_priority": 0,
    },
    //魔马超
    TAFliemo: {
        audio:"ext:银竹离火/audio/character/skill:2",
        mod:{
            sznLingyuNumber: (skill, player, num) => {

            },
            sznLingyuNumberResult: (skill, player, num) => {

            },
            playerInSznLingyu: (skill, player, target, result, bool) => {

            },
        },
        trigger: {
            global: ["equipAfter","addJudgeAfter","loseAfter","gainAfter","loseAsyncAfter","addToExpansionAfter"],
        },
        locked: false,
        disSkillAfter: (skill, player) => {
            console.log('技能被封锁', [skill, player]);
        },
        sznLingyuSkill: (skill, player)=> 2,
        getIndex:(event, player) => {
            let useNum = 0;
            const cards1 = game.players.flatMap(o => o.isIn()? o.getCards('ej') : []);
            const cards2 = Array.from(ui.cardPile?.childNodes);
            const cards3 = Array.from(ui.discardPile?.childNodes);
            const filter = (cards) => {
                if(!cards || cards.length === 0) return false;
                return cards.some(c => {
                    const name = get.name(c, player);
                    const subtype = get.subtype(c, player);
                    if(name === 'sha' || name === 'shan') return true;
                    return subtype && (subtype == "equip3" || subtype == "equip4");
                });
            };
            if(![cards1, cards2, cards3].some(cards => filter(cards))) return useNum;
            /**@type {Player[]}*/
            const lingyuPlayers = player.getSznLingyuTargets('TAFliemo');
            if(!lingyuPlayers || lingyuPlayers.length === 0) return useNum;
            for(const target of lingyuPlayers) {
                if(target === player) continue;
                const evt = event.getl(target);
                if(!evt || !evt.cards2 || evt.cards2.length === 0) continue;
                const evts = target.getAllHistory('lose', evtx => evtx.getl(target)?.cards2?.length > 0);
                const loseSum = evts.reduce((sum, e) => sum + e.cards2.length, 0);
                const historyLose = loseSum - evt.cards2.length;
                const setNum = player.storage['TAFliemo'] ? 2 : 3;
                if(loseSum < setNum) continue;
                useNum += Math.floor(loseSum / setNum) - Math.floor(historyLose / setNum);
            }
            return useNum;
        },
        async cost(event, trigger, player) {
            const list = [], list2 = [];
            let control1 = [], control2 = [];
            const cards1 = game.players.flatMap(o => o.isIn()? o.getCards('ej') : []);
            const cards2 = Array.from(ui.cardPile?.childNodes);
            const cards3 = Array.from(ui.discardPile?.childNodes);
            const allCards = cards1.concat(cards2, cards3);
            const filter = (cards) => {
                if(!cards || cards.length === 0) return false;
                return cards.some(c => {
                    const name = get.name(c, player);
                    const subtype = get.subtype(c, player);
                    if(name === 'sha' || name === 'shan') return true;
                    return subtype && (subtype == "equip3" || subtype == "equip4");
                });
            };
            const filterSha = (cards) => {
                if(!cards || cards.length === 0) return false;
                return cards.some(c => get.name(c, player) === 'sha');
            };
            const filterShan = (cards) => {
                if(!cards || cards.length === 0) return false;
                return cards.some(c => get.name(c, player) === 'shan');
            };
            const filterEquip = (cards) => {
                if(!cards || cards.length === 0) return false;
                return cards.some(c => {
                    const subtype = get.subtype(c, player);
                    return subtype && (subtype == "equip3" || subtype == "equip4");
                });
            };
            if(filter(cards1)) control1.push('场上');
            if(filter(cards2)) control1.push('牌堆');
            if(filter(cards3)) control1.push('弃牌堆');
            if(filterSha(allCards)) list2.push('获得一张〖杀〗。');
            if(filterShan(allCards)) list2.push('获得一张〖闪〗。');
            if(filterEquip(allCards)) list2.push('获得一张〖坐骑〗。');
            for(let i = 0; i < list2.length; i++) {
                const num = get.cnNumber(i + 1, true);
                const start = `〖选项${num}〗：`;
                control2.push(setColor(start + list2[i]));
            }
            const prompt = setColor("〖猎魔〗：请选择要获得的一张牌。");
            list.push(prompt);
            control1 = [control1,"tdnodes"];
            control2 = [control2,"textbutton"];
            list.push(control1, control2);
            const chooseValueAI = () => {
                let value = [];
                const filtetCard = (card, type = 'equip') => {
                    if(type === 'equip') {
                        const subtype = get.subtype(card, player);
                        return subtype == "equip3" || subtype == "equip4";
                    } else if(type === 'sha' || type === 'shan') {
                        return get.name(card, player) === type;
                    }
                    return false;
                };
                const allEquips = () => {
                    const cardsx = game.players.flatMap(o => o.getCards('hesj'));
                    const allCards = [...cardsx, ...cards2, ...cards3];
                    return allCards.filter(card => filtetCard(card, 'equip'));
                };

                const pCards = player.getCards('hs');
                /**@type {Player[]} */
                const targets = game.players.filter(o => o.isIn());
                const Es = targets.filter(o => get.attitude(player, o) < 0);
                const equips = pCards.filter(c => filtetCard(c, 'equip'));

                const hasEquip = control2[0].some(item => item.includes('坐骑'));
                const hassha = control2[0].some(item => item.includes('杀'));
                const hasshan = control2[0].some(item => item.includes('闪'));

                const equips1 = cards1.filter(c => filtetCard(c, 'equip'));
                const equips3 = cards3.filter(c => filtetCard(c, 'equip'));
                /**
                 * @description AI角度判断牌堆是否有坐骑(没采用本体的已知牌的设定) - 不一定有
                 */
                const pileHasBool = allEquips().length - equips1.length - equips3.length > 0;

                const getControl = () => {
                    const inPhase = _status.currentPhase === player;
                    const nowPhase = extGet.nowPhase();
                    const Remaining = extGet.remainingPhase();
                    const bool = inPhase && (nowPhase.includes('phaseUse') || Remaining.includes('phaseUse'));
                    const shanCards = pCards.filter(c => filtetCard(c, 'shan'));
                    let control;
                    if(hassha && hasshan) {
                        const control_sha = control2[0].find(item => item.includes('杀'));
                        const control_shan = control2[0].find(item => item.includes('闪'));
                        if(bool) {
                            control = (player.hasValueTarget('sha') || shanCards.length >= 2) ? control_sha : control_shan;
                        } else {
                            control = shanCards.length < 3 ? control_shan : control_sha;
                        }
                    } else if(hassha && !hasshan) {
                        control = control2[0].find(item => item.includes('杀'));
                    } else if(!hassha && hasshan) {
                        control = control2[0].find(item => item.includes('闪'));
                    } else {
                        control = extFunction.randomGet(control2[0]);
                    }
                    if(control1[0].includes('牌堆') && control1[0].includes('弃牌堆')) {
                        const str = Math.random() < 0.5 ? '牌堆' : '弃牌堆';
                        return [str, control];
                    } else if(control1[0].includes('牌堆') && !control1[0].includes('弃牌堆')) {
                        return ['牌堆', control];
                    } else if(!control1[0].includes('牌堆') && control1[0].includes('弃牌堆')) {
                        return ['弃牌堆', control];
                    } else {
                        return [extFunction.randomGet(control1[0]), control];
                    }
                };
                if(player.hasSkill("TAFxunshou")) {
                    if(hasEquip) {
                        /**
                         * @description AI角度保证手牌至少有多少张牌是坐骑
                         */
                        const compareAI = allEquips().length - Es.length > 0 ? allEquips().length - Es.length : Math.min(2, allEquips().length);
                        const control_equip = control2[0].find(item => item.includes('坐骑'));

                        const equipCards = cards1.filter(c => filtetCard(c, 'equip'));
                        const FCards = equipCards.filter(c => get.owner(c) && get.attitude(player, get.owner(c)) > 0);
                        const ECards = equipCards.filter(c => !FCards.includes(c));

                        if(ECards.length) {
                            value = ['场上', control_equip];
                        } else if(equips.length < compareAI) {
                            if(control1[0].includes('场上') && equipCards.length > 0) {
                                value = ['场上', control_equip];
                            } else {
                                if(control1[0].includes('牌堆') && control1[0].includes('弃牌堆')) {
                                    const str = Math.random() < 0.5 ? '牌堆' : '弃牌堆';
                                    value = pileHasBool ? [str, control_equip] : ['弃牌堆', control_equip];
                                } else {
                                    if(control1[0].includes('牌堆')) {
                                        const str = Math.random() < 0.5 ? '牌堆' : extFunction.randomGet(control1[0]);
                                        value = [str, control_equip];
                                    } else {
                                        value = [extFunction.randomGet(control1[0]), control_equip];
                                    }
                                }
                            }
                        } else {
                            value = getControl();
                        }
                    } else {
                        value = getControl();
                    }
                } else {
                    if(!equips.length && hasEquip) {
                        const control_equip = control2[0].find(item => item.includes('坐骑'));
                        value = [extFunction.randomGet(control1[0]), control_equip];
                    } else {
                        value = getControl();
                    }
                }
                return value;
            };
            const chooseValue = chooseValueAI();
            const chooseButton = await player.chooseButton(list).set('filterButton', (button) => {
                const link = button.link;
                const selected = ui.selected.buttons;
                const selectedLinks = selected.map(button => button.link);
                if (selectedLinks.length === 0) return true;
                if(selectedLinks.some(link => control1[0].includes(link))) {
                    return control2[0].includes(link);
                } else if(selectedLinks.some(link => control2[0].includes(link))) {
                    return control1[0].includes(link);
                } else return false;
            }).set('selectButton', 2).set('ai', (button) => {
                const link = button.link;
                if(chooseValue.includes(link)) return 1;
                else return 0;
            }).set('filterOk', () => {
                const selected = ui.selected.buttons;
                const selectedLinks = selected.map(button => button.link);
                const bool1 = control1[0].some(link => selectedLinks.includes(link));
                const bool2 = control2[0].some(link => selectedLinks.includes(link));
                return selectedLinks.length === 2 && bool1 && bool2;
            }).forResult();
            if(chooseButton.bool) {
                const targets = [];
                /**@type {Player[]}*/
                const lingyuPlayers = player.getSznLingyuTargets('TAFliemo');
                for(const target of lingyuPlayers) {
                    if(target === player) continue;
                    const evt = trigger.getl(target);
                    if(!evt || !evt.cards2 || evt.cards2.length === 0) continue;
                    const evts = target.getAllHistory('lose', evtx => evtx.getl(target)?.cards2?.length > 0);
                    const loseSum = evts.reduce((sum, e) => sum + e.cards2.length, 0);
                    const historyLose = loseSum - evt.cards2.length;
                    const setNum = player.storage['TAFliemo'] ? 2 : 3;
                    if(loseSum < setNum) continue;
                    if(Math.floor(loseSum / setNum) - Math.floor(historyLose / setNum) > 0) {
                        targets.push(target);
                    }
                }
                event.result = { bool: true, targets: targets, cost_data: chooseButton.links };
            }
        },
        async content(event, trigger, player) {
            await player.addTempSkill('TAFliemo_setCard',{ player:"phaseAfter"} );
            const links = event.cost_data;
            if(Array.isArray(links) && links.every(i => typeof i === 'string') && links.length === 2) {
                let cards = [];
                if(links.includes('场上')) {
                    cards = game.players.flatMap(o => o.isIn()? o.getCards('ej') : []);
                } else if(links.includes('牌堆')) {
                    cards = Array.from(ui.cardPile?.childNodes);
                } else if(links.includes('弃牌堆')) {
                    cards = Array.from(ui.discardPile?.childNodes);
                }
                const sad = () =>{
                    const prompt = setColor("发动〖猎魔〗，并没有获得符合要求的牌。");
                    game.log(player, prompt);
                    player.chat('好可惜，选择错了！');
                };
                if(!cards || cards.length === 0) {
                    sad();
                } else {
                    cards = extFunction.fyShuffle(cards);
                    const gainCards = [];
                    const filtetCard = (card, type = 'equip') => {
                        if(type === 'equip') {
                            const subtype = get.subtype(card, player);
                            return subtype == "equip3" || subtype == "equip4";
                        } else if(type === 'sha' || type === 'shan') {
                            return get.name(card, player) === type;
                        }
                        return false;
                    };
                    if(links.some(link => link.includes('杀'))) {
                        const shaCards = cards.filter(card => filtetCard(card, 'sha'));
                        if(shaCards.length) gainCards.push(shaCards[0]);
                    } else if(links.some(link => link.includes('闪'))) {
                        const shanCards = cards.filter(card => filtetCard(card, 'shan'));
                        if(shanCards.length) gainCards.push(shanCards[0]);
                    } else if(links.some(link => link.includes('坐骑'))) {
                        const equipCards = cards.filter(card => filtetCard(card, 'equip'));
                        if(equipCards.length) gainCards.push(equipCards[0]);
                    }
                    if(!gainCards.length) {
                        sad();
                    } else {
                        const bool = get.owner(gainCards[0]) && get.itemtype(get.owner(gainCards[0])) === "player";
                        if(bool) {
                            player.line(get.owner(gainCards[0]),'fire');
                            await player.gain(gainCards, get.owner(gainCards[0]), 'gain2');
                        } else {
                            await player.gain(gainCards, 'gain2');
                        }
                        player.addGaintag(gainCards, "TAFliemo_tag");
                        player.when("phaseEnd").assign({ firstDo: true }).filter((event2, player2, name2) => {
                            return true;
                        }).step(async (event2, trigger2, player2) => {
                            const tagCards = player.getCards("hes", card => gainCards.includes(card));
                            if(tagCards.length) player.removeGaintag("TAFliemo_tag", tagCards);
                            await player2.removeSkill(event2.name);
                        });
                    }
                }
            }
        },
        subSkill: {
            setCard: {
                mod: {
                    aiOrder: function (player, card, num) {
                        const tagCards = player.getCards("h", card => card.hasGaintag("TAFliemo_tag"));
                        if(!tagCards.includes(card)) return num;
                        return num * 0.985;
                    },
                    ignoredHandcard: function(card, player) {
                        if (card.hasGaintag("TAFliemo_tag")) return true;
                    },
                    cardDiscardable: function(card, player, name) {
                        if (card.hasGaintag("TAFliemo_tag")) return false;
                    },
                },
                charlotte: true,
                sub: true,
                sourceSkill: "TAFliemo",
                "_priority": 0,
            },
        },
        "_priority": 0,
    },
    TAFxunshou: {
        audio:"ext:银竹离火/audio/character/skill:2",
        mod:{
            aiValue: function(player, card, num) {
                const getIndex = (subtype, card, max) => {
                    let count = 0;
                    for (let item of player.iterableGetCards('hs')) {
                        if(get.subtype(item, false) === subtype) {
                            if(item === card) return count;
                            count++;
                            if(count >= max) return count;
                        }

                    }
                    return -1;
                };
                const index1 = getIndex("equip3", card, 1);
                const index2 = getIndex("equip4", card, 1);
                if(index1 < 0 || index1 >= 2) return num;
                if(index2 < 0 || index2 >= 1) return num;
                const list1 = ["sha","shan"];
                const list2 = ["wuzhong","guohe","shunshou"];
                const list = player.isPhaseUsing() ? list2 : list1;
                const maxNum = Math.max(...list.map(name => extGet.originalValue(name, player)));
                return maxNum * 1.125;
            },
            aiUseful: function(player, card, num) {
                const getIndex = (subtype, card, max) => {
                    let count = 0;
                    for (let item of player.iterableGetCards('hs')) {
                        if(get.subtype(item, false) === subtype) {
                            if(item === card) return count;
                            count++;
                            if(count >= max) return count;
                        }

                    }
                    return -1;
                };
                const index1 = getIndex("equip3", card, 1);
                const index2 = getIndex("equip4", card, 1);
                if(index1 < 0 || index1 >= 2) return num;
                if(index2 < 0 || index2 >= 1) return num;
                const list1 = ["sha","shan"];
                const list2 = ["wuzhong","guohe","shunshou"];
                const list = player.isPhaseUsing() ? list2 : list1;
                const maxNum = Math.max(...list.map(name => extGet.originalUseful(name, player)));
                return maxNum * 1.125;
            },
            cardUsableTarget(card, player, target) {
                if(card?.storage?.TAFxunshou) return true;
            },
            targetInRange(card, player, target) {
                if(card?.storage?.TAFxunshou) return true;
            },
        },
        enable:["chooseToUse","chooseToRespond"],
        trigger: {
            target: ["useCardToTarget"],
        },
        locked: false,
        persevereSkill: true,
        filter:(event, player, name) => {
            if(!player.hasCards('he', card =>{
                const subtype = get.subtype(card, player);
                return subtype && (subtype == "equip3" || subtype == "equip4"); 
            })) return false;
            const inPhase = _status.currentPhase === player;
            if(!inPhase && name === 'useCardToTarget') {
                return player.countDiscardableCards(player, 'he', card => {
                    const subtype = get.subtype(card, player);
                    return subtype && (subtype == "equip3" || subtype == "equip4");
                }) > 0;
            }
            if(inPhase && ["chooseToUse","chooseToRespond"].includes(event.name)) {
                const viewAs = extGet.viewAsCards('TAFxunshou', card => get.type(card) === 'trick');
                if(!event.filterCard || typeof event.filterCard !== 'function') return false;
                return viewAs.some(card => event.filterCard(card, player, event));
            }
            return false;
        },
        /**@param {Player} NowPlayer @param {GameEvent} event */
        getValueButtons:(NowPlayer, event) => {
            const result = { bool: false, buttonCards: [], order: 0};
            if(!NowPlayer.hasCards('he', card =>{
                const subtype = get.subtype(card, NowPlayer);
                return subtype && (subtype == "equip3" || subtype == "equip4"); 
            })) return result;
            const inPhase = _status.currentPhase === NowPlayer;
            if(!inPhase) return result;
            const viewAs = extGet.viewAsCards('TAFxunshou', card => get.type(card) === 'trick');
            if(!viewAs || viewAs.length === 0) return result;
            const getFilter = () =>{
                let filter = event?._backup?.filterCard;
                if(!filter || typeof filter !== 'function') {
                    filter = event?.filterCard;
                }
                return filter;
            };
            const filter = getFilter();
            if(!filter || typeof filter !== 'function') return result;
            const type = event.type;
            const orderGroups = {};
            let setUseNum = Infinity;
            for(const card of viewAs) {
                if(!filter(card, NowPlayer, event)) continue;
                if(type === 'phase') {
                    const Vorder = get.order(card, NowPlayer);
                    if(NowPlayer.hasValueTarget(card)) {
                        const useNum = NowPlayer.countUsed(card, true) || 0;
                        if(!orderGroups[Vorder]) orderGroups[Vorder] = [];
                        orderGroups[Vorder].push({card, useNum});
                        if(useNum < setUseNum) {
                            setUseNum = useNum;
                        }
                    }
                } else {
                    result.bool = true;
                    result.buttonCards = [card];
                    result.order = 2;
                }
            }
            const orders = Object.keys(orderGroups).map(Number).sort((a,b)=>b-a);
            if(orders.length === 0) return result;
            for(const Vorder of orders) {
                const group = orderGroups[Vorder];
                if(group.length === 0) continue;
                for(const item of group) {
                    const { card, useNum } = item;
                    if(useNum === setUseNum) {
                        result.bool = true;
                        result.buttonCards = [card];
                        result.order = Vorder;
                        break;
                    }
                }
                if(result.bool) break;
            }
            return result;
        },
        chooseButton: {
            dialog: function (event, player) {
                const prompt = setColor("〖巡狩〗：请选择使用或打出的牌(无距离与次数限制)：");
                let list = [];
                const viewAs = extGet.viewAsCards('TAFxunshou', card => get.type(card) === 'trick');
                for(const card of viewAs) {
                    if(!event.filterCard(card,player,event)) continue;
                    list.push(card);
                }
                if (list.length === 0) return;
                return ui.create.dialog(prompt, [list, "vcard"]);
            },
            check: function (button, list) {
                /**@type {VCard} */
                const card = button.link;
                /**@type {Player} */
                const NowPlayer = get.player();
                const parent = get.event().getParent();
                const result = get.info('TAFxunshou').getValueButtons(NowPlayer,parent);
                if(!result.bool) return false;
                const buttonCard = result.buttonCards[0];
                return get.name(card, NowPlayer) === get.name(buttonCard, NowPlayer) && get.nature(card, NowPlayer) === get.nature(buttonCard, NowPlayer);
            },
            backup: function (links, player) {
                /**@type {VCard} */
                const viewAs = links[0];
                return {
                    audio: 'TAFxunshou',
                    popname: true,
                    filterCard: (card, player) =>  {
                        const subtype = get.subtype(card, player);
                        return subtype && (subtype == "equip3" || subtype == "equip4");
                    },
                    selectCard: 1,
                    position: 'he',
                    viewAs: function (cards, player) {
                        return viewAs;
                    },
                    precontent: async function (event, trigger, player) {
                        if(event?.result?.bool) {
                            player.when("useCardToPlayer").assign({ firstDo: true }).filter((event2, player2, name2) => {
                                return event.getParent() === event2.getParent(2);
                            }).step(async (event2, trigger2, player2) => {
                                const targets = trigger2.targets || [];
                                const addEffect = targets.some(target => target.hp < player2.hp);
                                targets.forEach(target => target.addTempSkill("fire_fengyin"));
                                if(addEffect) {
                                    const addTargets = targets.filter(target => target.hp < player2.hp);
                                    player2.when("useCardAfter").assign({ firstDo: true }).filter((event3, player3, name3) => {
                                        return event3.getParent() === event.getParent();
                                    }).step(async (event3, trigger3, player3) => {
                                        const canUses = addTargets.filter(target => player.canUse(trigger3.card, target, false, false));
                                        if(canUses.length === 0) return;
                                        game.log(trigger3.card, '对', canUses, '额外结算一次。');
                                        await player3.useCard(trigger3.card, trigger3.cards, canUses, false);
                                        await player3.removeSkill(event3.name);
                                    });
                                }
                                await player2.removeSkill(event2.name);
                            });
                        }
                    },
                };
            },
            prompt(links, player){
                const prompt = setColor(`是否将一张坐骑牌当做一张${get.translation(links[0])}使用或打出？`);
                return prompt;
            },
        },
        async cost(event, trigger, player) {
            const cards = player.getDiscardableCards(player, 'he', card => {
                const subtype = get.subtype(card, player);
                return subtype && (subtype == "equip3" || subtype == "equip4");
            });
            if(cards.length) {
                const prompt = setColor(`〖巡狩〗：是否要弃置一张坐骑牌，令${get.translation(trigger.card)}对你无效？`);
                event.result = await player.chooseToDiscard(prompt, 1, 'he', (card) => {
                    return cards.includes(card);
                }).set('ai', (card) => {
                    const cards = player.getCards("hes", card => player.canRespond(trigger.getParent("useCard"), card));
                    if(cards.length) return 1;
                    return - get.effect(player, trigger.card, trigger.player, player);
                }).forResult();
            }
        },
        async content(event, trigger, player) {
            trigger.getParent().excluded.add(player);
            game.log(trigger.card, '对', player, '使用无效。');
        },
        hiddenCard: (player, name) => {
            if(!player.hasCards('he', card =>{
                const subtype = get.subtype(card, player);
                return subtype && (subtype == "equip3" || subtype == "equip4"); 
            })) return false;
            const inPhase = _status.currentPhase === player;
            if(!inPhase) return false;
            const viewAs = extGet.viewAsCards('TAFxunshou', card => get.type(card) === 'trick');
            if(!viewAs || viewAs.length === 0) return false;
            for(const card of viewAs) {
                if(name === get.name(card,player)) return true;
            }
            return false;
        },
        ai:{
            order: function (item, player) {
                /**@type {Player} */
                const NowPlayer = player && get.itemtype(player) === 'player' ? player : get.player();
                let order = 0;
                const result = get.info('TAFxunshou').getValueButtons(NowPlayer, get.event());
                if(result.bool) {
                    order = result.order * 0.985;
                }
                return order;
            },
            result: {
                player: function (player, target, card) {
                    const result = get.info('TAFxunshou').getValueButtons(player, get.event());
                    if(!result.bool) return 0;
                    return 1;
                },
            },
            effect: {
                player: function(card, player, target) {
                    const bool = card?.storage?.TAFxunshou;
                    if(!target || get.itemtype(target) !== 'player' || !bool) return;
                    const type = get.type(card, null, player);
                    if(!type || type !== "trick") return;
                    if (player.hp > target.hp) {
                        if(get.name(card, false) == 'tiesuo') return 'zeroplayertarget';
                        if(get.name(card, false) == 'juedou') return [1, 0.5];
                        const att = get.attitude(player, target);
                        if(get.tag(card, 'damage')) {
                            return att < 2 ? [1, 2] : [1, -3];
                        } else if(get.tag(card, 'recover')) {
                            return att < 2 ? [1, -3] : [1, 2];
                        } else {
                            return att < 2 ? [1, 2] : [1, 0];
                        }
                    }
                },
            },
        },
        "_priority": 0,
    },
    TAFtianwei: {
        audio:"ext:银竹离火/audio/character/skill:2",
        init: async function (player, skill) {
            if(!player.storage[skill]) player.storage[skill] = false;
        },
        onremove: async function (player, skill) {
            delete player.storage[skill];
        },
        enable:["phaseUse"],
        locked: true,
        limited: true,
        skillAnimation: true,
        animationColor: "red",
        getEquip: () => {
            const cards1 = game.players.flatMap(o => o.isIn()? o.getCards('ej') : []);
            const cards2 = Array.from(ui.cardPile?.childNodes);
            const cards3 = Array.from(ui.discardPile?.childNodes);
            const allCards = [...cards1, ...cards2, ...cards3];
            return allCards.filter(card => {
                const subtype = get.subtype(card, false);
                return subtype && (subtype == "equip3" || subtype == "equip4");
            });
        },
        filter:(event, player, name) => {
            return !player.storage['TAFtianwei'];
        },
        async content(event, trigger, player) {
            player.awakenSkill(event.name);
            const cards = get.info('TAFtianwei').getEquip();
            if (cards.length) {
                const select = [1, cards.length];
                await game.cardsGotoSpecial(cards);
                game.log(cards, "被移出了游戏");
                const prompt = setColor(`〖天威〗：请选择需要进行两次〖闪电〗判定的角色。`);
                const result = await player.chooseTarget(prompt, select, (card, player, target)=> {
                    return target.isIn();
                }).set('ai', (target) => {
                    return get.damageEffect(target, player, player, "thunder");
                }).set('forced',true).forResult();
                if(result.bool && result?.targets.length) {
                    player.line(result.targets,'thunder');
                    const shandian = async (target) => {
                        const next = target.executeDelayCardEffect('shandian');
                        target.when("judgeAfter").assign({ firstDo: true }).filter((event2, player2, name2) => {
                            return event2.getParent() === next;
                        }).step(async (event2, trigger2, player2) => {
                            const bool = trigger2.judge2(trigger2.result);
                            if(typeof bool == 'boolean') {
                                player.when({global:["dieAfter"]}).assign({ firstDo: true }).filter((event3, player3, name3) => {
                                    if(player3.storage['TAFliemo']) return false;
                                    const parent1 = event3.getParent("executeDelayCardEffect");
                                    const parent2 = event3.getParent("viewAsToUse");
                                    if(parent1 && parent1 === next) return !player.storage['TAFliemo'];
                                    if(parent2 && parent2.card) {
                                        const card = parent2.card;
                                        return get.name(card,player3) === 'sha' && get.nature(card, player3) === 'thunder';
                                    }
                                    return false;
                                }).step(async (event3, trigger3, player3) => {
                                    player3.storage['TAFliemo'] = true;
                                    await player3.changeSznLingyuSkill('TAFliemo', 1);
                                    await player3.removeSkill(event3.name);
                                });
                                if(bool) {
                                    player2.when("damageAfter").assign({ firstDo: true }).filter((event3, player3, name3) => {
                                        return event3.getParent("executeDelayCardEffect") === next;
                                    }).step(async (event3, trigger3, player3) => {
                                        const num = trigger3.num || 0;
                                        await player.draw(num);
                                        await player3.removeSkill(event3.name);
                                    });
                                } else {
                                    const liemoCards = player.getCards('hs', card => card.hasGaintag("TAFliemo_tag"));
                                    if(liemoCards.length){
                                        const shaCard = { name:'sha', nature:'thunder'};
                                        const next2 =  player.viewAsToUse(shaCard, liemoCards, "nodistance", "nocount", 1, player2);
                                        await next2;
                                    }
                                }
                            }
                            await player2.removeSkill(event2.name);
                        });
                        await next;
                        return next;
                    };
                    const sortedTargets = result.targets.sortBySeat();
                    for(const target of sortedTargets) {
                        target.addSkill("fire_yijue");
                        await shandian(target);
                        await shandian(target);
                        target.removeSkill("fire_yijue");
                    }
                }
            } else {
                const prompt = setColor("发动〖天威〗，没有符合要求的坐骑牌可被移出游戏。");
                game.log(player, prompt);
                player.chat('好可惜，呜呜呜！');
            }
        },
        ai: {
            order: 15,
            result: {
                player: function (player, target) {
                    /**@type {Player[]} */
                    const targets = game.players.filter(o => o.isIn());
                    const Es = targets.filter(o => get.attitude(player, o) < 0);
                    if(!Es.length) return 0;
                    if(player.hasSkill("TAFliemo", null, false, false) || player.hasSkill("TAFxunshou")) {
                        const equips = player.getCards('hs',(card)=>{
                            const subtype = get.subtype(card, false);
                            return subtype && (subtype == "equip3" || subtype == "equip4");
                        });
                        if(!equips.length) return 0;
                        if(player.hasSkill("TAFxunshou")) {
                            const allEquips = () => {
                                const cards1 = game.players.flatMap(o => o.getCards('hesj'));
                                const cards2 = Array.from(ui.cardPile?.childNodes);
                                const cards3 = Array.from(ui.discardPile?.childNodes);
                                const allCards = [...cards1, ...cards2, ...cards3];
                                return allCards.filter(card => {
                                    const subtype = get.subtype(card, false);
                                    return subtype && (subtype == "equip3" || subtype == "equip4");
                                });
                            };
                            /**
                             * @description AI角度保证手牌至少有多少张牌是坐骑
                             */
                            const compareAI = allEquips().length - Es.length > 0 ? allEquips().length - Es.length : Math.min(2, allEquips().length);
                            if(equips.length < compareAI) return 0;
                            if(player.hasSkill("TAFliemo", null, false, false)) {
                                const liemoCards = player.getCards('hs', card => card.hasGaintag("TAFliemo_tag"));
                                if(liemoCards.length >= Es.length + 1) return 1;
                                return 0;
                            }
                            return 1;
                        }
                        return 1;
                    } else {
                        return 1;
                    }
                },
            },
        },
        "_priority": 0,
    },
    //魔于禁
    TAFmihai: {
        audio:"ext:银竹离火/audio/character/skill:2",
        "_priority": 0,
    },
    TAFfutu: {
        audio:"ext:银竹离火/audio/character/skill:2",
        "_priority": 0,
    },
    TAFtianguang: {
        audio:"ext:银竹离火/audio/character/skill:2",
        "_priority": 0,
    },
    TAFtongzang: {
        audio:"ext:银竹离火/audio/character/skill:2",
        "_priority": 0,
    },
    //魔张辽
    TAFguanzhen: {
        audio:"ext:银竹离火/audio/character/skill:2",
        "_priority": 0,
    },
    TAFtongshi: {
        audio:"ext:银竹离火/audio/character/skill:2",
        "_priority": 0,
    },
    TAFzhenpo: {
        audio:"ext:银竹离火/audio/character/skill:2",
        "_priority": 0,
    },
    //魔张郃
    TAFyushi: {
        audio:"ext:银竹离火/audio/character/skill:2",
        "_priority": 0,
    },
    TAFyicang: {
        audio:"ext:银竹离火/audio/character/skill:2",
        "_priority": 0,
    },
    TAFjueji: {
        audio:"ext:银竹离火/audio/character/skill:2",
        "_priority": 0,
    },
    //魔徐晃
    TAFchangqu: {
        audio:"ext:银竹离火/audio/character/skill:2",
        "_priority": 0,
    },
    TAFxianlin: {
        audio:"ext:银竹离火/audio/character/skill:2",
        "_priority": 0,
    },
    TAFposhi: {
        audio:"ext:银竹离火/audio/character/skill:2",
        "_priority": 0,
    },
    //魔乐进
    TAFhuben: {
        audio:"ext:银竹离火/audio/character/skill:2",
        "_priority": 0,
    },
    TAFpozhen: {
        audio:"ext:银竹离火/audio/character/skill:2",
        "_priority": 0,
    },
    TAFtongchou: {
        audio:"ext:银竹离火/audio/character/skill:2",
        "_priority": 0,
    },
    //魔吕布
    TAFjuemou: {
        audio:"ext:银竹离火/audio/character/skill:4",
        trigger: {
            player: ["useCardToBefore"],
        },
        locked: true,
        forced: true,
        getViewAs:(card, player) => {
            const color = get.hpColor(player);
            let nature = undefined;
            if(color === "yellow") {
                nature = "thunder";
            } else if(color === "red") {
                nature = "fire";
            }
            const vCard = get.autoViewAs({ name: 'sha', nature: nature, isCard: true }, "unsure");
            if(card && typeof card === 'object' && card !== null && card.name) {
                const keys = ['cardid', 'color', 'number', 'suit', 'storage', 'cards'];
                for(const key of keys) {
                    if(key in card) vCard[key] = card[key];
                }
            }
            return vCard;
        },
        filter:(event, player, name) => {
            if(!event.card || get.name(event.card) == 'juedou') return false;
            if(get.type(event.card, null, player) != 'trick') return false;
            const target = event.target, targets = event.targets;
            if(!target || target === player) return false;
            return targets && targets.length > 0 && targets.some(target => target !== player);
        },
        async content(event, trigger, player) {
            const target = trigger.target;
            trigger.cancel();
            const viewAs = get.info('TAFjuemou').getViewAs(trigger.card, player);
            if(player.canUse(viewAs, target, false, false)) {
                await player.useCard(viewAs, [target], "noai").set('cards', trigger.cards);
            } else {
                game.log(player, "不能对", target, "使用", viewAs, "。");
            }
        },
        ai:{
            effect: {
                player:function (card, player, target) {
                    if(!card || get.type(card, null, player) !== 'trick') return;
                    if(get.name(card) == 'juedou' || get.name(card) == 'sha') return;
                    if(!target || target === player) return;
                    const viewAs = get.info('TAFjuemou').getViewAs(card, player);
                    const bool = player.canUse(viewAs, target, false, false);
                    if(!bool) return "zeroplayertarget";
                    return get.attitude(player, target) >= 2 ? [1, -2] : [1, 2];
                },
            },
        },
        "_priority": 0,
    },
    TAFxiuluo: {
        audio:"ext:银竹离火/audio/character/skill:4",
        init: async function (player, skill) {
            if(!player.storage[skill]) player.storage[skill] = { normal: 1, thunder: 1, fire: 1 };
        },
        onremove: async function (player, skill) {
            delete player.storage[skill];
        },
        trigger: {
            source: ['damageAfter'],
        },
        locked: false,
        forced: true,
        filter:(event, player, name) => {
            if(!('TAFxiuluo' in player.storage)) return false;
            const target = event.player;
            if(!target || target === player) return false;
            if(!event.num || event.num <= 0) return false;
            if(!event.nature) {
                return target.getDiscardableCards(player, "he").length > 0 && player.storage['TAFxiuluo'].normal > 0;
            } else if(event.nature === 'thunder') {
                return true && player.storage['TAFxiuluo'].thunder > 0;
            } else if(event.nature === 'fire') {
                return player.isDamaged() && player.storage['TAFxiuluo'].fire > 0;
            }
            return false;
        },
        logTarget: (event, player, name) => {
            const nature = event.nature;
            if(!nature) {
                return event.player;
            } else if(nature === 'thunder' && !event.player.isLinked()) {
                return event.player;
            } else if(nature === 'fire') {
                return player;
            }
            return event.player;
        },
        async content(event, trigger, player) {
            /**@type {Player} */
            const target = trigger.player;
            if(!trigger.nature) {
                const es = target.getDiscardableCards(player, "e");
                const hs = target.getDiscardableCards(player, "h");
                const sort_e = extFunction.fyShuffle(es);
                const sort_h = extFunction.fyShuffle(hs);
                const disCards = sort_e.concat(sort_h).slice(0, 1);
                if (disCards.length > 0) {
                    player.line(target,'green');
                    await target.discard(disCards).set('discarder', player);
                }
                player.storage['TAFxiuluo'].normal --;
            } else if(trigger.nature === 'thunder') {
                await player.draw();
                if(!target.isLinked()) {
                    player.line(target,'thunder');
                    target.link(true);
                }
                player.storage['TAFxiuluo'].thunder --;
            } else if(trigger.nature === 'fire') {
                await player.recover();
                player.storage['TAFxiuluo'].fire --;
            }
            player.when({ global:["phaseAfter"] }).assign({ firstDo: true }).filter((event2, player2, name2) => {
                return true;
            }).step(async (event2, trigger2, player2) => {
                player2.storage['TAFxiuluo'] = { normal: 1, thunder: 1, fire: 1 };
                await player2.removeSkill(event2.name);
            });
        },
        "_priority": 0,
    },
    TAFmowei: {
        audio:"ext:银竹离火/audio/character/skill:4",
        mod: {
            maxHandcard: function(player, num) {
                return num + 3;
            },
        },
        trigger: {
            player: ["changeHpColor", "phaseDrawBegin"],
        },
        locked: true,
        forced: true,
        filter:(event, player, name) => {
            if(name === 'phaseDrawBegin') {
                return !event.numFixed;
            } else {
                return event.type === "changeHpColorAfter";
            }
        },
        async content(event, trigger, player) {
            if(event.triggername === 'phaseDrawBegin') {
                trigger.num += 2;
            } else {
                await player.draw();
            }
        },
        "_priority": 0,
    },
    //魔孙尚香
    TAFfeining: {
        audio:"ext:银竹离火/audio/character/skill:2",
        trigger: {
            global: [
                "phaseBegin",
                "changeHpAfter","gainMaxHpAfter","loseMaxHpAfter",
                "equipAfter","addJudgeAfter","loseAfter","gainAfter","loseAsyncAfter","addToExpansionAfter",
            ],
        },
        locked: true,
        forced: true,
        firstDo: true,
        filter:(event, player, name) => {
            if(name === 'phaseBegin') {
                const list = ['TAF_yousijian', 'TAF_zijinyi'];
                return list.some(name => {
                    if(!lib.card[name]) return false;
                    const card = player.getEquip(name);
                    return !card && player.canEquip(name,true);
                }) || player.hasDisabledSlot();
            } else {
                const hsNum = player.countCards('h'), esNum = player.countCards('e');
                return hsNum < esNum;
            }
        },
        async content(event, trigger, player) {
            const name = event.triggername;
            if(name === 'phaseBegin') {
                if(player.hasDisabledSlot()) {
                    await player.chooseToEnable({ai(event, player, list) {
                        const valueList = ['equip2', 'equip1', 'equip3', 'equip5', 'equip4'];
                        for(let i = 0; i < valueList.length; i++) {
                            const equip = valueList[i];
                            if(player.hasDisabledSlot(equip)) return equip;
                        }
                        return list[0];
                    }});
                }
                const result = [];
                const list = ['TAF_yousijian', 'TAF_zijinyi'];
                for(const name of list) {
                    if(!lib.card[name]) continue;
                    const card = player.getEquip(name);
                    if(!card && player.canEquip(name,true)) {
                        result.push(name);
                    }
                }
                if(result.length){
                    const name2 = extFunction.randomGet(result);
                    if(name2) {
                        const suit = name2 == 'TAF_yousijian' ? 'spade' : 'heart';
                        const number = name2 == 'TAF_yousijian' ? 2 : 6;
                        const arg = [name2, suit, number];
                        const newCard = game.createCard(...arg);
                        player.$gain2(newCard);
                        await player.equip(newCard);
                    }
                }
            } else {
                const hsNum = player.countCards('h'), esNum = player.countCards('e');
                if(hsNum < esNum) {
                    const drawNum = esNum - hsNum;
                    await player.draw(drawNum);
                }
            }
        },
        ai:{
            noh: true,
            noe: true,
            reverseEquip: true,
            disPhase: ['phaseDraw'],
            skillTagFilter: function (player, tag, arg) {
                const hs = player.countCards('h');
                const es = player.countCards('e');
                switch (tag) {
                    case "noh": return es > 0 && hs <= es;
                    case "noe": return true;
                    case "reverseEquip": return true;
                    default: return false;
                }
            },
            effect: {
                target: function(card, player, target) {
                    if(get.name(card) === 'bingliang' && target.hasSkillTag('noh')) return [1, -1];
                },
                player: function(card, player, target) {
                    const hs = player.countCards('h');
                    const es = player.countCards('e');
                    if(hs <= es) {
                        if(get.tag(card, 'damage') && get.attitude(player, target) < 2) {
                            return [1, es - hs];
                        } else if(get.tag(card, 'recover') && get.attitude(player, target) >= 2) {
                            return [1, es - hs];
                        } else {
                            return [1, es - hs];
                        }
                    }
                },
            },
        },
        "_priority": 1,
    },
    TAFshutu: {
        audio:"ext:银竹离火/audio/character/skill:2",
        trigger: {
            global: ["useCardAfter","respondAfter","loseAfter","loseAsyncAfter"],
        },
        locked: false,
        sznLingyuSkill: (skill, player)=> 2,
        getIndex:(event, player) => {
            let useNum = 0;
            /**@type {Player[]}*/
            const lingyuPlayers = player.getSznLingyuTargets('TAFshutu');
            /**@type {Player[]}*/ 
            const othersPlayers = game.players.filter(o => !lingyuPlayers.includes(o));
            if(!lingyuPlayers || lingyuPlayers.length === 0) return useNum;
            if(!othersPlayers || othersPlayers.length === 0) return useNum;

            const bool = player.storage['TAFshutu'];
            const targets = !bool ? lingyuPlayers : othersPlayers;

            const skillTargets = !bool ? othersPlayers : lingyuPlayers;
            const goon = skillTargets.some(o => {
                if(!o.isIn() || o === player) return false;
                return extGet.specifyCards('equip', (card) => o.canEquip(card,true))?.length > 0
            });
            if(!goon) return useNum;

            if(event.name === 'useCard' || event.name === 'respond') {
                const cards = event.cards || [];
                if(!cards.length) return useNum;
                let nowNum = 0;
                for(const card of cards) {
                    if(get.itemtype(card) === 'card') nowNum++;
                }
                if(nowNum === 0) return useNum;
                /**@type {Player} */
                const target = event.player;
                if(!targets.includes(target)) return useNum;
                const evts = target.getAllHistory(event.name, evt => {
                    const cards = evt.cards || [];
                    return cards.length > 0 && cards.some(card => get.itemtype(card) === "card");
                });
                const getSum = evts.reduce((sum, e) => {
                    let count = 0;
                    const cards = e.cards || [];
                    for(const card of cards) {
                        if(get.itemtype(card) === 'card') count++;
                    }
                    return sum + count;
                }, 0);
                if(getSum < 3) return useNum;
                const historyLose = getSum - nowNum;
                return Math.floor(getSum / 3) - Math.floor(historyLose / 3);
            } else {
                if (event.type != "discard" || event.getlx === false) return useNum;
                for(const target of lingyuPlayers) {
                    const evt = event.getl(target);
                    if(!evt || !evt.cards2 || evt.cards2.length === 0) continue;
                    let nowNum = 0;
                    for(const card of evt.cards2) {
                        if(get.itemtype(card) === 'card' && get.position(card, true) == "d") nowNum++;
                    }
                    if(nowNum === 0) continue;
                    const evts = target.getAllHistory('lose', evt => {
                        return evt.getl?.(target)?.cards2?.some(card => {
                            return get.itemtype(card) === "card" && get.position(card, true) == "d";
                        });
                    });
                    const disSum = evts.reduce((sum, e) => {
                        let count = 0;
                        const cards = e.cards2 || [];
                        for(const card of cards) {
                            if(get.itemtype(card) === 'card' && get.position(card, true) == "d") count++;
                        }
                        return sum + count;
                    }, 0);
                    if(disSum < 3) continue;
                    const historyLose = disSum - nowNum;
                    useNum += Math.floor(disSum / 3) - Math.floor(historyLose / 3);
                }
                return useNum;
            }
        },
        async cost(event, trigger, player) {
            /**@type {Player[]}*/
            const lingyuPlayers = player.getSznLingyuTargets('TAFshutu');
            /**@type {Player[]}*/ 
            const othersPlayers = game.players.filter(o => !lingyuPlayers.includes(o));

            const bool = player.storage['TAFshutu'];
            const targets = !bool ? othersPlayers : lingyuPlayers;
            const skillTargets = targets.filter(o => {
                if(!o.isIn() || o === player) return false;
                return extGet.specifyCards('equip', (card) => o.canEquip(card,true))?.length > 0
            });
            if(!skillTargets || skillTargets.length === 0) return;
            const str1 = !bool ? '领域外' : '领域内';
            const str2 = !bool ? '领域内' : '领域外';
            const prompt = setColor(`〖殊途〗：是否选择一名${str1}的其他角色，与其随机装备一张装备牌(你优先装备未装备的装备牌)，然后交换本技能描述中的“${str2}”与“${str1}”？`);
            const chooseAI = () =>{
                const value = [];
                const firends = skillTargets.filter(o => get.attitude(player, o) >= 2);
                const enemies = skillTargets.filter(o => !firends.includes(o));
                if(firends.length) {
                    const sortlist = firends.sort((a, b) => {
                        const es1 = a.countCards('e'), es2 = b.countCards('e');
                        const hs1 = a.countCards('hs'), hs2 = b.countCards('hs');
                        if(es1 !== es2) return es1 - es2;
                        if(hs1 !== hs2) return hs2 - hs1;
                        return a.hp - b.hp;
                    });
                    const list = ['equip1', 'equip2', 'equip3', 'equip4', 'equip5'];
                    for(const target of sortlist) {
                        if(list.some(equip => target.hasEmptySlot(equip))) {
                            value.push(target);
                            break;
                        }
                    }
                    if(value.length) return value;
                }
                if(enemies.length) {
                    const sortlist = enemies.sort((a, b) => {
                        const es1 = a.countCards('e'), es2 = b.countCards('e');
                        const hs1 = a.countCards('hs'), hs2 = b.countCards('hs');
                        if(es1 !== es2) return es2 - es1;
                        if(hs1 !== hs2) return hs1 - hs2;
                        return a.hp - b.hp;
                    });
                    value.push(sortlist[0]);
                }
                return value.slice(0, 1);
            };
            event.result = await player.chooseTarget(prompt, 1, (card, player, target) => {
                return skillTargets.includes(target);
            }).set('ai', (target) => {
                return chooseAI().includes(target);
            }).forResult();
            if(event?.result?.bool) {
                const targets = event?.result?.targets || [];
                if(!targets.includes(player)) targets.unshift(player);
                event.set('targets', targets);
            }
        },
        async content(event, trigger, player) {
            if(player.storage['TAFshutu']) {
                player.storage['TAFshutu'] = false;
            } else {
                player.storage['TAFshutu'] = true;
            }
            /**@type {Player[]}*/
            const targets = event.targets.slice();
            if(!targets || targets.length === 0) return;
            for(const target of targets) {
                if(target === player) {
                    const setlist = ['equip1','equip2','equip3','equip4','equip5'];
                    const es = player.getCards('e');
                    const haslist = es.map(card => get.subtype(card,false));
                    const unHaslist = setlist.filter(s => !haslist.includes(s));
                    if(!unHaslist.length) {
                        const equipCards = extGet.specifyCards('equip', (card) => target.canEquip(card,true));
                        if(equipCards.length) {
                            await target.chooseUseTarget(equipCards[0], true);
                        }
                    } else {
                        const sortlist = extFunction.fyShuffle(unHaslist);
                        for(const subtype of sortlist) {
                            const equipCards = extGet.specifyCards(subtype, (card) => target.canEquip(card,true));
                            if(equipCards.length) {
                                await target.chooseUseTarget(equipCards[0], true);
                                break;
                            }
                        }
                    }
                } else {
                    const equipCards = extGet.specifyCards('equip', (card) => target.canEquip(card,true));
                    if(equipCards.length) {
                        await target.chooseUseTarget(equipCards[0], true);
                    }
                }
            }
        },
        "_priority": 0,
    },
    TAFzhuyou: {
        audio:"ext:银竹离火/audio/character/skill:2",
        init: async function (player, skill) {
            if(!player.storage[skill]) player.storage[skill] = 0;
        },
        onremove: async function (player, skill) {
            delete player.storage[skill];
        },
        enable:["phaseUse"],
        usable: 1,
        filter:(event, player, name) => {
            const disCards = player.getDiscardableCards(player, 'h');
            if(!disCards || !disCards.length) return false;
            return game.players.some(o => get.info('TAFzhuyou').filterTarget(null, player, o));
        },
        filterCard: (card, player) => {
            const disCards = player.getDiscardableCards(player, 'h');
            return disCards.includes(card);
        },
        selectCard: () => [1, Infinity],
        position: "h",
        check: (card) => {
            /**@type {Player}*/
            const player = get.player();
            const disCards = player.getDiscardableCards(player, 'h').sort((a, b) => get.value(a,player) - get.value(b,player));
            const getCanAliveCards = disCards.filter(card => {
                if(player.canSaveCard(card, player)) return true;
                const CanAliveNames = ["TAF_leishan", "TAF_huoshan", "TAF_bingshan", "caochuan"];
                return CanAliveNames.includes(get.name(card, player));
            });
            const bool = player.hasSkillTag('noh');
            if(bool) {
                return !getCanAliveCards.includes(card);
            } else {
                const otherCards = disCards.filter(card => !getCanAliveCards.includes(card));
                return otherCards.slice(0, 2).includes(card);
            }
        },
        ai1: (card) => get.info('TAFzhuyou').check(card),
        filterTarget:(card, player, target)=> {
            /**@type {Player[]}*/
            const lingyuPlayers = player.getSznLingyuTargets('TAFshutu');
            if(!lingyuPlayers || !lingyuPlayers.length) return false;
            return lingyuPlayers.includes(target) && target.isIn();
        },
        selectTarget: 1,
        ai2: (target) => {
            /**@type {Player}*/
            const player = get.player();
            /**@type {Player[]}*/
            const skillTargets = game.players.filter(o => get.info('TAFzhuyou').filterTarget(null, player, o));
            if(!skillTargets || !skillTargets.length) return 0;
            const sortlist = skillTargets.sort((a, b) => {
                const hs1 = a.countCards('hs'), hs2 = b.countCards('hs');
                const es1 = a.countCards('e'), es2 = b.countCards('e');
                if(hs1 !== hs2) return hs2 - hs1;
                return es2 - es1;
            });
            const first = sortlist[0];
            const eff1 = first.countSkills('effect') || [];
            const hes1 = first.countCards('hes');
            let value = first , maxEff = eff1.length;
            for(const target of sortlist) {
                if(target === player) continue;
                const eff2 = target.countSkills('effect') || [];
                if(eff2.length &&  eff2.length > maxEff) {
                    const hes2 = target.countCards('hes');
                    if(hes2 + eff2.length >= hes1) {
                        value = target;
                        maxEff = eff2.length;
                    }
                }
            }
            return target === value ? 1 : 0;
        },
        line:'fire',
        async content(event, trigger, player) {
            const target = event.target;
            if(!('TAFzhuyou_removeLingyu' in target.storage)) target.storage['TAFzhuyou_removeLingyu'] = [];
            player.storage['TAFzhuyou'] = event?.cards?.length ?? 0;
            target.storage['TAFzhuyou_removeLingyu'].push(player);
            await target.addSkill('TAFzhuyou_removeLingyu');
            player.when("phaseUseBegin").assign({ firstDo: true }).filter((event2, player2, name2) => {
                return true;
            }).step(async (event2, trigger2, player2) => {
                player2.storage['TAFzhuyou'] = 0;
                await player2.removeSkill(event2.name);
            });
        },
        ai: {
            order: 100,
            result: {
                player: 1,
            },
        },
        subSkill:{
            removeLingyu:{
                mark: true,
                marktext: "<font color= #FF2400>逐</font>",
                intro: {
                    name: "<font color= #FF2400>逐幽</font>",
                    onunmark: true,
                    mark:(dialog, storage, player)=> {
                        const button = get.info("sznLingyuMark").$createButton;
                        let targets = player.storage['TAFzhuyou_removeLingyu'] || [];
                        targets = targets.filter(o => get.itemtype(o) === 'player');
                        if(targets.length) {
                            dialog.addText("您当前已被［");
                            dialog.addSmall([targets, (item, type, position, noclick, node) => button(item, "character", position, noclick, node)]);
                            dialog.addText("］逐出领域范围内。");
                        } else {
                            dialog.addText("您当前没有被逐出领域范围内。");
                        }
                    },
                    markcount:(storage, player) => {
                        /**@type {Player[]}*/
                        let targets = player.storage['TAFzhuyou_removeLingyu'] || [];
                        targets = targets.filter(o => {
                            const bool = get.itemtype(o) === 'player';
                            if(!bool) return false;
                            return o.storage['TAFzhuyou'] && o.storage['TAFzhuyou'] > 0;
                        });
                        return targets.reduce((sum, target) => {
                            let count = target.storage['TAFzhuyou'] || 0;
                            return sum + count;
                        }, 0);
                    },
                },
                init: async function (player, skill) {
                    if(!player.storage[skill]) player.storage[skill] = [];
                    player.markSkill(skill);
                },
                onremove: async function (player, skill) {
                    player.unmarkSkill(skill);
                    delete player.storage[skill];
                },
                mod:{
                    playerInSznLingyu: (skill, player, target, result, bool) => {
                        const targets = player.storage['TAFzhuyou_removeLingyu'] || [];
                        if(targets.includes(target) && skill === 'TAFshutu') return false;
                    },
                },
                trigger: {
                    player: ["useCard"],
                    global: ["phaseUseBegin","dieAfter"],
                },
                charlotte: true,
                popup: false,
                silent: true,
                forced: true,
                firstDo: true,
                filter:(event, player, name) => {
                    if(name === 'phaseUseBegin' || name === "dieAfter") {
                        return true;
                    } else {
                        const storage = player.storage['TAFzhuyou_removeLingyu'] || [];
                        if(!storage.length) return false;
                        if(!storage.some(o => {
                            const bool = get.itemtype(o) === 'player';
                            if(!bool) return false;
                            return o.storage['TAFzhuyou'] && o.storage['TAFzhuyou'] > 0;
                        })) return false;
                        const cardinfo = get.info(event.card, false);
                        if (cardinfo.allowMultiple === false || cardinfo.multitarget === false) return false;
                        const targets = event.targets;
                        if (!targets || targets.length === 0) return false;
                        if (targets && targets.length > 1) return true;
                        const addTargets = game.filterPlayer2(o => !targets.includes(o) && lib.filter.targetEnabled2(event.card, player, o));
                        if (addTargets && addTargets.length > 0) return true;
                        return false;
                    }
                },
                async content(event, trigger, player) {
                    const name = event.triggername;
                    if(name === 'phaseUseBegin' || name === "dieAfter") {
                        const storage = player.storage['TAFzhuyou_removeLingyu'] || [];
                        if(storage.length) {
                            if(storage.includes(trigger.player)) {
                                player.storage['TAFzhuyou_removeLingyu'] = storage.filter(o => o !== trigger.player);
                            }
                            if(player.storage['TAFzhuyou_removeLingyu'].length === 0) {
                                await player.removeSkill('TAFzhuyou_removeLingyu');
                            }
                        } else {
                           await player.removeSkill('TAFzhuyou_removeLingyu'); 
                        }
                    } else {
                        /**@type {Player[]}*/
                        const originalTargets = trigger.targets.slice();
                        /**@param {Player} target*/
                        const chooseTarget = async (target) => {
                            if(!('TAFzhuyou' in target.storage) || typeof target.storage['TAFzhuyou'] !== 'number') return;
                            if(target.storage['TAFzhuyou'] <= 0) return;
                            let text1, text2;
                            /**@type {Player[]}*/
                            const targets = trigger.targets;
                            const addTargets = game.filterPlayer2(o => !targets.includes(o) && lib.filter.targetEnabled2(trigger.card, player, o));
                            text1 = addTargets.length > 0 ? "〖选项一〗：为" + get.translation(trigger.card) + "增加一个目标。" : "〖选项一〗：无。";
                            text2 = targets.length > 1 ? "〖选项二〗：为" + get.translation(trigger.card) + "减少一个目标。" : "〖选项二〗：无。";
                            const list = [setColor(text1), setColor(text2)];
                            const prompt = setColor("〖逐幽〗：是否消耗一枚「"+ get.translation(player) + "」武将牌上你记录的「逐」标记：");
                            while(true) {
                                const chooseButton = await target.chooseButton([prompt,
                                    [list.map((item, i) => {return [i, item];}),"textbutton",],
                                ]).set("filterButton", (button) => {
                                    if (button.link === 0) {
                                        return addTargets.length > 0;
                                    } else if (button.link === 1) {
                                        return targets.length > 1;
                                    }
                                }).set("selectButton", 1).set("ai", (button) => {
                                    const getlinks = () => {
                                        let links = [];
                                        if (addTargets.length > 0) links.push(0);
                                        if (targets.length > 1) links.push(1);
                                        return links;
                                    };
                                    const links = getlinks();
                                    if (links.length === 0) return false;
                                    const add = addTargets.some(o => get.effect(o, trigger.card, player, target) > 0);
                                    const reduce = targets.some(o => get.effect(o, trigger.card, player, target) <= 0);
                                    if (links.length === 2) {
                                        if(add && reduce) {
                                            return button.link === extFunction.randomGet(links);
                                        } else if(add && !reduce) {
                                            return button.link === 0;
                                        } else if(!add && reduce) {
                                            return button.link === 1;
                                        } else {
                                            return false;
                                        }
                                    } else if (links.length === 1) {
                                        if(links.includes(0) && add) {
                                            return button.link === 0;
                                        } else if(links.includes(1) && reduce) {
                                            return button.link === 1;
                                        } else {
                                            return false;
                                        }
                                    } else {
                                        return false;
                                    }
                                }).forResult();
                                if (chooseButton.bool) {
                                    const choices = chooseButton.links;
                                    const skillprompt = "〖逐幽〗：请为"+ get.translation(trigger.card) + (choices.includes(0) ? "增加一个目标。" : "减少一个目标。");
                                    const chooseTargets = choices.includes(0) ? addTargets : targets;
                                    const result = await target.chooseTarget(skillprompt, 1, (card, player, target) => {
                                        return chooseTargets.includes(target);
                                    }).set("ai", (o) => {
                                        if(choices.includes(0)){
                                            return get.effect(o, trigger.card, player, target);
                                        } else {
                                            return - get.effect(o, trigger.card, player, target);
                                        }
                                    }).forResult();
                                    if (result.bool && result.targets && result.targets.length > 0) {
                                        target.logSkill('TAFzhuyou', player, 'fire');
                                        const targetx = result.targets[0];
                                        if(choices.includes(0)) {
                                            if(!trigger.targets.includes(targetx)) {
                                                game.log(target, "为", get.translation(trigger.card) + "增加了一个目标：", targetx, "。");
                                                trigger.targets.push(targetx);
                                            }
                                        } else {
                                            if(trigger.targets.includes(targetx)) {
                                                game.log(target, "为", get.translation(trigger.card) + "减少了一个目标：", targetx, "。");
                                                trigger.targets = trigger.targets.filter(o => o !== targetx);
                                            }
                                        }
                                        target.storage['TAFzhuyou'] --;
                                        player.markSkill('TAFzhuyou_removeLingyu');
                                        break;
                                    }
                                } else {
                                    break;
                                }
                            }
                        };
                        let targets = player.storage['TAFzhuyou_removeLingyu'] || [];
                        targets = targets.filter(o => {
                            const bool = get.itemtype(o) === 'player';
                            if(!bool) return false;
                            return o.storage['TAFzhuyou'] && o.storage['TAFzhuyou'] > 0;
                        });
                        for(const target of targets) {
                            await chooseTarget(target);
                        }
                        const endTargets = trigger.targets.slice();
                        if(originalTargets.length !== endTargets.length || endTargets.some(o => !originalTargets.includes(o))) {
                            const prompt = setColor("的最终目标，被技能〖逐幽〗从[");
                            game.log(player,'使用的', trigger.card, prompt, originalTargets, ']更改为[', endTargets, ']。');
                        }
                    }
                },
                ai: {
                    effect: {
                        player: function (card, player, target) {
                            /**@type {Player[]}*/
                            let targets = player.storage['TAFzhuyou_removeLingyu'] || [];
                            targets = targets.filter(o => {
                                const bool = get.itemtype(o) === 'player';
                                if(!bool) return false;
                                return o.storage['TAFzhuyou'] && o.storage['TAFzhuyou'] > 0;
                            });
                            if(targets.length === 0) return;
                            const cardinfo = get.info(card, false);
                            if (cardinfo.allowMultiple === false) return;
                            if (cardinfo.multitarget === false) return;
                            const useTargets = game.filterPlayer2(o => lib.filter.targetEnabled2(card, player, o));
                            const range = extGet.cardSelect(card, player);
                            const attSum = targets.reduce((a, target) => a + get.attitude(player, target), 0);
                            const min = range[0], max = range[1];
                            const friends = useTargets.filter(o => get.attitude(player, o) >= 2);
                            const enemies = useTargets.filter(o => !friends.includes(o));
                            const isAll = max === -1 || min >= useTargets.length;
                            if(isAll){//全部玩家, 仅考虑减少目标
                                if(get.tag(card, 'damage')) {
                                    const eff = enemies.length - friends.length;
                                    if(friends.length) return attSum > 0 ? [1, eff + 1] : [1, eff - 1];
                                } else if(get.tag(card, 'recover')) {
                                    const fs = friends.filter(o => o.hp < o.maxHp);
                                    const es = enemies.filter(o => o.hp < o.maxHp);
                                    const eff = fs.length - es.length;
                                    if(fs.length) return attSum > 0 ? [1, eff + 1] : [1, eff - 1];
                                } else if(get.type(card, null, player) === "trick") {
                                    const eff = attSum > 0 ? 0.5 : -0.5;
                                    return [1, eff];
                                }
                            } else if(min === max && min > 0 && min <= useTargets.length) {
                                if(min === 1) {//仅考虑增加目标
                                    const others = useTargets.filter(o => o !== target);
                                    if(!others.length) return;
                                    if(get.tag(card, 'damage') && get.attitude(player, target) < 2) {
                                        if(attSum > 0 && others.some(o => get.attitude(player, o) < 2)) {
                                            return [1, 1];
                                        } else if(attSum < 0 && others.some(o => get.attitude(player, o) >= 2)) {
                                            return [1, - 0.5];
                                        }
                                    } else if(get.tag(card, 'recover') && get.attitude(player, target) >= 2) {
                                        if(attSum > 0 && others.some(o => get.attitude(player, o) >= 2 && o.hp < o.maxHp)) {
                                            return [1, 1];
                                        } else if(attSum < 0 && others.some(o => get.attitude(player, o) < 2 && o.hp < o.maxHp)) {
                                            return [1, - 0.5];
                                        }
                                    } else if(get.type(card, null, player) === "trick") {
                                        const eff = attSum > 0 ? 0.5 : -0.5;
                                        return [1, eff];
                                    }
                                } else if(min > 1) {//增加或者减少目标
                                    if(get.tag(card, 'damage') && get.attitude(player, target) < 2) {
                                        const allplayers = enemies.concat(friends);
                                        const values = allplayers.slice(0, min);
                                        const others = useTargets.filter(o => !values.includes(o));
                                        if(attSum > 0) {
                                            const bool1 = values.some(o => get.attitude(player, o) >= 2);
                                            const bool2 = others.some(o => get.attitude(player, o) < 2);
                                            if(bool1 && bool2) {
                                                return [1, 1];
                                            }
                                        } else {
                                            const bool1 = values.some(o => get.attitude(player, o) < 2);
                                            const bool2 = others.some(o => get.attitude(player, o) >= 2);
                                            if(bool1 && bool2) {
                                                return [1, - 0.5];
                                            }
                                        }
                                    } else if(get.tag(card, 'recover') && get.attitude(player, target) >= 2) {
                                        const allplayers = friends.concat(enemies);
                                        const values = allplayers.slice(0, min);
                                        const others = useTargets.filter(o => !values.includes(o));
                                        if(attSum > 0) {
                                            const bool1 = values.some(o => get.attitude(player, o) < 2);
                                            const bool2 = others.some(o => get.attitude(player, o) >= 2);
                                            if(bool1 && bool2) {
                                                return [1, 1];
                                            }
                                        } else {
                                            const bool1 = values.some(o => get.attitude(player, o) >= 2);
                                            const bool2 = others.some(o => get.attitude(player, o) < 2);
                                            if(bool1 && bool2) {
                                                return [1, - 0.5];
                                            }
                                        }
                                    } else if(get.type(card, null, player) === "trick") {
                                        const eff = attSum > 0 ? 0.5 : -0.5;
                                        return [1, eff];
                                    }
                                } 
                            } else if(min < max && max > 0 && min > 0) {
                                if(get.tag(card, 'damage') && get.attitude(player, target) < 2) {
                                    let values = [];
                                    const allplayers = enemies.concat(friends);
                                    for(let i = 0; i < max; i++) {
                                        const tx = allplayers[i];
                                        if(!tx) break;
                                        if(tx && !values.includes(tx)) {
                                            values.push(tx);
                                        }
                                        if(values.length >= min) {
                                            if(get.attitude(player, tx) >= 2) {
                                                break;
                                            }
                                        }
                                    }
                                    const others = useTargets.filter(o => !values.includes(o));
                                    if(attSum > 0 && others.some(o => get.attitude(player, o) < 2)) {
                                        return [1, 1];
                                    } else if(attSum < 0 && others.some(o => get.attitude(player, o) >= 2)) {
                                        return [1, - 0.5];
                                    }
                                } else if(get.tag(card, 'recover')) {
                                    let values = [];
                                    const allplayers = friends.concat(enemies);
                                    for(let i = 0; i < max; i++) {
                                        const tx = allplayers[i];
                                        if(!tx) break;
                                        if(tx && !values.includes(tx)) {
                                            values.push(tx);
                                        }
                                        if(values.length >= min) {
                                            if(get.attitude(player, tx) < 2) {
                                                break;
                                            }
                                        }
                                    }
                                    const others = useTargets.filter(o => !values.includes(o));
                                    if(attSum > 0 && others.some(o => get.attitude(player, o) >= 2)) {
                                        return [1, 1];
                                    } else if(attSum < 0 && others.some(o => get.attitude(player, o) < 2)) {
                                        return [1, - 0.5];
                                    }
                                } else if(get.type(card, null, player) === "trick") {
                                    const eff = attSum > 0 ? 0.5 : -0.5;
                                    return [1, eff];
                                }
                            }
                        },
                    },
                },
                sub: true,
                sourceSkill: "TAFzhuyou",
                "_priority": 0,
            },
        },
        "_priority": 0,
    },
};