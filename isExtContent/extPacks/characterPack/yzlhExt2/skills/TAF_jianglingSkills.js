import { lib, game, ui, get, ai, _status } from '../../../../../../../noname.js';
import { Card, Character, GameEvent, Player, VCard } from '../../../../../../../noname/library/element/index.js';
import skill from '../../../../extLib/settings/skill.js';
import { extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin } from'../../../../main.js';
/** @typedef {import('../../../../extLib/settings/extConfig.js').Skill} extSkill */
const { 
    randomGet, randomGets, setColor, delay, compareValue, compareOrder, compareUseful, 
    getCardSuitNum, getCardNameNum, setjudgesResult, getAliveNum, 
    getFriends, getEnemies,
} = extFunction;//银竹离火部分辅助函数
/** @type {Object<string, extSkill>}*/
const markSkills = {
    sznjl_jianglingMark : {
        init: function (player,skill) {
            if (!player._hasJLCharacters) player._hasJLCharacters = [];
            player.markSkill("sznjl_jianglingMark");
        },
        onremove: function (player,skill) {
            const haslists = player._hasJLCharacters || [];
            if (haslists && haslists.length > 0) {
                for (let i = 0; i < haslists.length; i++) {
                    const info = lib.character[haslists[i]] || get.character(haslists[i]);
                    if (info.skills) {
                        for(const skill of info.skills) {
                            const info = get.info(skill);
                            if(info["nopop"]) lib.skill[skill]["nopop"] = false;
                        }
                        player.removeSkills(info.skills);
                    }
                }
            }
            player.unmarkSkill("sznjl_jianglingMark");
            delete player._hasJLCharacters;
        },
        jianglingSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
            return [];
        },
        superCharlotte:true,
        charlotte:true,
        mark:true,
        marktext:"<font color= #EE9A00>将灵</font>",
        intro:{
            mark:function (dialog, storage, player) {
                const 将灵专属Button = get.info("sznjl_jianglingMark").button;
                const jianglings = player._hasJLCharacters || [];
                if (jianglings && jianglings.length > 0) {
                    dialog.addText("正在协战：");
                    dialog.addSmall([jianglings, (item, type, position, noclick, node) => 将灵专属Button(item, type, position, noclick, node)]);
                } else {
                    dialog.addText("无将灵协战！");
                }
            },
            markcount:function (storage, player) {
                const jianglings = player._hasJLCharacters || [];
                return jianglings.length || 0;
            },
            onunmark: true,
            name: "<font color= #EE9A00>将灵</font>",
        },
        button: function (item, type, position, noclick, node) {
            node = ui.create.buttonPresets.character(item, "character", position, noclick);
            const info = lib.character[item] || get.character(item);
            const getSkills = () => {
                const getSkills = [];
                if(info) {
                    const skills = info.skills;
                    if(skills && skills.length) {
                        const filterSkills = skills.filter((skill) => {
                            const infos = get.info(skill);
                            const name = lib.translate[skill];
                            const nameinfos = lib.translate[skill + "_info"];
                            const key = infos && name && nameinfos;
                            const categories = get.skillCategoriesOf(skill, get.player());
                            return key && categories.includes("将灵技");
                        });
                        getSkills.push(...filterSkills);
                    }
                }
                return getSkills;
            };
            const skills = getSkills();
            if (skills.length) {
                const skillstr = skills.map(i => `[${get.translation(i)}]`).join("<br>");
                const skillnode = ui.create.caption(`<div class="text" data-nature=${get.groupnature(info[1], "raw")}m style="font-family: ${lib.config.name_font || "xinwei"},xinwei">${skillstr}</div>`, node);
                skillnode.style.left = "2px";
                skillnode.style.bottom = "2px";
            }
            node._customintro = function (uiintro, evt) {
                const character = node.link, characterInfo = get.character(node.link);
                let capt = get.translation(character);
                if (characterInfo) {
                    capt += `&nbsp;&nbsp;${get.translation(characterInfo.sex)}`;
                    let charactergroup;
                    const charactergroups = get.is.double(character, true);
                    if (charactergroups) {
                        charactergroup = charactergroups.map(i => get.translation(i)).join("/");
                    } else {
                        charactergroup = get.translation(characterInfo.group);
                    }
                    capt += `&nbsp;&nbsp;${charactergroup}`;
                }
                uiintro.add(capt);

                if (lib.characterTitle[node.link]) {
                    uiintro.addText(get.colorspan(lib.characterTitle[node.link]));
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
};
/** @type {Object<string, extSkill>}*/
const jianglingSkills = {
    //将灵：神曹操
    sznjl_feiying: {
        audio:"ext:银竹离火/audio/character/skill:1",
        mod: {
            globalTo: function (from, to, distance) {
                const targets = to.sznjl_feiying_target;
                if(targets && Array.isArray(targets) && targets.includes(from)) {
                    return distance + 1;
                } else {
                    return distance;
                }
            },
        },
        trigger: {
            global: ["phaseZhunbeiBegin"],
        },
        firstDo: true,
        charlotte: true,
        jianglingSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
            return [];
        },
        async init(player, skill) {
            if(!player.sznjl_feiying_roundcount) player.sznjl_feiying_roundcount = 3;
            if(!player.sznjl_feiying_target) player.sznjl_feiying_target = [];
        },
        async onremove(player, skill) {
            delete player.sznjl_feiying_roundcount;
            delete player.sznjl_feiying_target;
        },
        filter(event, player) {
            if(player.sznjl_feiying_roundcount <= 0) return false;
            return Math.random() < (0.942 + 0.08);
        },
        async cost(event, trigger, player) {
            let prompt = setColor('〖飞影〗：是否随机摸一至三张牌并回复1点体力？');
            if(trigger.player !== player) {
                prompt = setColor('〖飞影〗：是否令' + get.translation(trigger.player) + '本回合计算与你的距离+1，且你随机摸一至三张牌并回复1点体力？');
            }
            const result = await player.chooseBool(prompt).set('ai', () => {
                const enemies = getEnemies(player);
                if(enemies.length) {
                    if(enemies.length >= 3) {
                        return enemies.includes(trigger.player);
                    } else if(enemies.length === 2) {
                        return enemies.includes(trigger.player) || trigger.player === player;
                    } else {
                        return true;
                    }
                } else {
                    return get.recoverEffect(player,player,player) > 0; 
                }
            }).forResult();
            if (result.bool) {
                player.sznjl_feiying_roundcount--;
                player.when({ global:["roundStart"] }).filter((event2, player2, name2) => {
                    return true;
                }).step(async (event2, trigger2, player2) => {
                    player2.sznjl_feiying_roundcount = 3;
                    await player2.removeSkill(event2.name);
                });
                event.result = {
                    bool: true,
                    targets: [trigger.player],//log日志
                };
            }
        },
        async content(event, trigger, player) {
            if(trigger.player !== player) {
                player.sznjl_feiying_target = [trigger.player];
                game.log(trigger.player,'本回合计算与', player,'的距离+1。');
                player.when({ global:["phaseAfter"] }).filter((event2, player2, name2) => {
                    return true;
                }).step(async (event2, trigger2, player2) => {
                    player2.sznjl_feiying_target = [];
                    await player2.removeSkill(event2.name);
                });
            }
            const drawNum = randomGet([1,2,3]);
            await player.draw(drawNum);
            await player.recover(1);
        },
        "_priority": 0,
    },
    sznjl_guixin: {
        audio:"ext:银竹离火/audio/character/skill:1",  
        trigger: {
            global: ["phaseJieshuBegin"],
        },
        firstDo: true,
        charlotte: true,
        jianglingSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
            return [];
        },
        async init(player, skill) {
            if(!player.sznjl_guixin_roundcount) player.sznjl_guixin_roundcount = 3;
        },
        async onremove(player, skill) {
            delete player.sznjl_guixin_roundcount;
        },
        filter(event, player) {
            if(player.sznjl_guixin_roundcount <= 0) return false;
            /**@type {Player[]} */
            const targets = game.players.filter(o => o.isIn());
            if(targets.some(o => o.countGainableCards(player,'hej') > 0)) {
                return Math.random() < (0.942 + 0.08);
            } else {
                return false;
            }
        },
        async cost(event, trigger, player) {
            /**@type {Player[]} */
            const targets = game.players.filter(o => o.isIn());
            const skillTargets = targets.filter(o => o.countGainableCards(player,'hej') > 0);
            if(skillTargets.length) {
                const funcAi = () => {
                    const friends = getFriends(player, skillTargets).filter(o => {
                        const badJudgeCards = o.getbadJudgeCards();
                        if(!badJudgeCards.length) return false;
                        const es =  o.getCards('e');
                        const disEs = o.getDiscardableCards(o,'e');
                        if(es.length === disEs.length && es.length === 1) {
                            return o.getAliveBool(1,true);
                        } else {
                            return true;
                        }
                    });
                    const enemies = getEnemies(player, skillTargets).filter(o => {
                        return o.countGainableCards(player,'he') > 0;
                    });
                    return friends.concat(enemies);
                };
                const valueTargets = funcAi();
                const prompt = setColor('〖归心〗：是否选择至多' + get.cnNumber(skillTargets.length) + '名角色并获得每人区域内一张牌，然后这些角色再随机弃置一张装备区里的牌，因此失去最后一张手牌或装备区的牌的角色失去1点体力？');
                const result = await player.chooseTarget(prompt, [1, skillTargets.length], (card, player, target) => {
                    return skillTargets.includes(target);
                }).set('ai', target => {
                    return valueTargets.includes(target);
                }).forResult();
                if(result.bool && result.targets && result.targets.length) {
                    const targets = result.targets.sortBySeat();
                    player.sznjl_guixin_roundcount --;
                    player.when({ global:["roundStart"] }).filter((event2, player2, name2) => {
                        return true;
                    }).step(async (event2, trigger2, player2) => {
                        player2.sznjl_guixin_roundcount = 3;
                        await player2.removeSkill(event2.name);
                    });
                    event.result = {
                        bool: true,
                        targets: targets,//log日志
                        cost_data: targets,
                    };
                }
            }
        },
        async content(event, trigger, player) {
            /**@type {Player[]} */
            const targets = event.cost_data;
            if(targets && Array.isArray(targets) && targets.length) {
                const toLoseHp = new Set();
                for (const target of targets) {
                    const gainResult = await player.gainPlayerCard(target, "hej", true).forResult();
                    if(gainResult.bool) {
                        const card = gainResult.cards[0];
                        const original = card.original;
                        if(original && typeof original === 'string') {
                            if(original === 'h') {
                                const hs = target.getCards('h');
                                if(!hs.length && !toLoseHp.has(target)) toLoseHp.add(target);
                            } else if(original === 'e') {
                                const es = target.getCards('e');
                                if(!es.length && !toLoseHp.has(target)) toLoseHp.add(target);
                            }

                        }
                    }
                }
                for (const target of targets) {
                    const es = target.getDiscardableCards(target,'e');
                    if(es.length) {
                        const card = randomGet(es);
                        await target.discard(card);
                        const es2 = target.getCards('e');
                        if(!es2.length && !toLoseHp.has(target)) toLoseHp.add(target);
                    }
                }
                if(toLoseHp.size > 0) {
                    await Promise.all([...toLoseHp].map(player => player.loseHp(1)));
                }
            }
        },
        "_priority": 0,
    },
    //将灵：神关羽
    sznjl_wushen: {
        audio:"ext:银竹离火/audio/character/skill:1",  
        trigger: {
            player: ["phaseZhunbeiBegin"],
        },
        firstDo: true,
        charlotte: true,
        jianglingSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
            return [];
        },
        async init(player, skill) {
            if(!player.storage.sznjl_wushen) player.storage.sznjl_wushen = 0;
        },
        async onremove(player, skill) {
            delete player.storage.sznjl_wushen;
        },
        filter(event, player) {
            const targets = game.players.filter(o => o.isIn());
            const Vcard = { 
                name: "sha", 
                nature: "fire", 
                isCard: true, 
                sznjl_wushen: true 
            };
            if(targets.some(o => player.canUse(Vcard, o, false, false))) {
                return Math.random() < (0.842 + 0.08);
            } else {
                return false;
            }
        },
        async cost(event, trigger, player) {
            const targets = game.players.filter(o => o.isIn());
            const Vcard = { 
                name: "sha", 
                nature: "fire", 
                isCard: true, 
                sznjl_wushen: true 
            };
            const skillTargets = targets.filter(o => player.canUse(Vcard, o, false, false));
            if(!skillTargets.length) return;
            const chooseNum = Math.min(skillTargets.length, 3);
            const prompt = setColor('〖武神〗：是否视为对至多' + get.cnNumber(chooseNum) + '名角色使用一张〖火杀〗？此〖火杀〗每次对目标角色造成伤害后，基础伤害数值+1，你摸造成伤害数值张牌。');
            const result = await player.chooseTarget(prompt, [1, chooseNum], (card, player, target) => {
                return skillTargets.includes(target);
            }).set('ai', target => {
                return get.effect(target,Vcard,player,player) > 0;
            }).forResult();
            if(result.bool && result.targets && result.targets.length) {
                const targets = result.targets.sortBySeat();
                event.result = {
                    bool: true,
                    targets: targets,//log日志
                    cost_data: targets,
                };
            }
        },
        async content(event, trigger, player) {
            /**@type {Player[]} */
            const targets = event.cost_data;
            if(targets && Array.isArray(targets) && targets.length) {
                const Vcard = { 
                    name: "sha", 
                    nature: "fire", 
                    isCard: true, 
                    sznjl_wushen: true 
                };
                await player.useCard(Vcard, targets, false);
            }
        },
        group:['sznjl_wushen_damage'],
        subSkill:{
            damage: {
                trigger: {
                    global: ["phaseZhunbeiEnd","phaseAfter"],
                    source: ["damageBegin2"],
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                jianglingSkill: true,
                categories(skill, player) {
                    if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
                    return [];
                },
                filter(event, player, name) {
                    if(name === "phaseZhunbeiEnd" || name === "phaseAfter") {
                        return true;
                    } else {
                        const card = event.card;
                        if(!card || !card.sznjl_wushen) return false;
                        const evt = event.getParent(3) || event.getParent('sznjl_wushen');
                        if(evt && get.itemtype(evt) === 'event') {
                            return evt.player === player && evt.name === 'sznjl_wushen';
                        } else {
                            return false;
                        }
                    }
                },
                async content(event, trigger, player) {
                    const name = event.triggername;
                    if(name === "phaseZhunbeiEnd" || name === "phaseAfter") {
                        player.storage.sznjl_wushen = 0;
                    } else {
                        player.line(trigger.player,'fire');
                        const addNum = player.storage.sznjl_wushen || 0;
                        trigger.num += addNum;
                        if(addNum > 0) {
                            game.log(player, '使用技能', '#g【武神】', '令' ,trigger.card, "对", trigger.player, "造成的伤害数值增加", addNum, "点。");
                        }
                        player.storage.sznjl_wushen ++;
                        if(trigger.num > 0) {
                            await player.draw(trigger.num);
                        }
                    }
                },
                sub: true,
                sourceSkill: "sznjl_wushen",
                "_priority": Infinity,
            },
        },
        "_priority": 0,
    },
    sznjl_wuhun: {
        audio:"ext:银竹离火/audio/character/skill:1", 
        mark: true,
        marktext: "<font color= #EE9A00>梦魇</font>",
        intro: {
            content: function (storage, player) {
                const nummark = player.countMark('sznjl_wuhun');
                return setColor('共有' + nummark + '个「梦魇」标记。');
            },
            name: "<font color= #EE9A00>梦魇</font>",
        },
        trigger: {
            global:["damageEnd","phaseEnd"],
        },
        firstDo: true,
        charlotte: true,
        jianglingSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
            return [];
        },
        async init(player, skill) {
            if(!player.sznjl_wuhun_roundcount) player.sznjl_wuhun_roundcount = 3;
        },
        async onremove(player, skill) {
            delete player.sznjl_wuhun_roundcount;
        },
        filter(event, player, name) {
            if(name === "damageEnd") {
                const nummark = player.countMark('sznjl_wuhun');
                if(nummark >= 5) return false;
                const target = event.player;
                if(!target || get.itemtype(target) !=='player') return false;
                if(get.distance(player, target) > 1) return false;
                return Math.random() < (0.792 + 0.08);
            } else if(name === "phaseEnd") {
                if(player.sznjl_wuhun_roundcount <= 0) return false;
                const nummark = player.countMark('sznjl_wuhun');
                if(nummark <= 0) return false;
                const target = _status.currentPhase;
                if(!target || get.itemtype(target) != 'player') return false;
                if(!target.isIn()) return false;
                return Math.random() < (0.792 + 0.08);
            } else {
                return false;
            }
        },
        async cost(event, trigger, player) {
            const name = event.triggername;
            if(name === "damageEnd") {
                event.result = {
                    bool: true,
                    targets: [trigger.player],//log日志
                };
            } else if(name === "phaseEnd") {
                const target = _status.currentPhase;
                const nummark = player.countMark('sznjl_wuhun');
                const prompt = setColor("〖武魂〗：是否移去全部") + `「${get.poptip('sznjl_wuhunmark')}」标记，令${get.translation(target)}执行一项？`;
                const list = [`失去${get.cnNumber(nummark)}点体力`, `摸${get.cnNumber(nummark)}张牌`,`cancel2`];
                const control = await player.chooseControl(list).set('prompt', prompt).set ("ai", control => {
                    if(get.attitude(player,target) >= 2) {
                        if(!target.getAliveBool()) return list[1];
                        if(nummark >= 2) return list[1];
                        return list[2];
                    } else {
                        return list[0];
                    }
                }).forResult();
                if (control.control !== `cancel2`) {
                    const type = control.control == list[0] ? 'loseHp' : 'draw'
                    event.result = {
                        bool: true,
                        targets: [target],//log日志
                        cost_data: {
                            type: type,
                            target: target,
                        },
                    };
                }
            }
        },
        async content(event, trigger, player) {
            const name = event.triggername;
            if(name === "damageEnd") {
                player.addMark('sznjl_wuhun',1);
            } else if(name === "phaseEnd") {
                const { type, target } = event.cost_data;
                const nummark = player.countMark('sznjl_wuhun');
                player.clearMark('sznjl_wuhun');
                if(type === 'loseHp') {
                    await target.loseHp(nummark);
                } else if(type === 'draw') {
                    await target.draw(nummark);
                }
            }
        },
        "_priority": 0,
    },
    //将灵：神陆逊
    sznjl_junlve: {
        audio:"ext:银竹离火/audio/character/skill:1",
        mark: true,
        marktext: "<font color= #EE9A00>军略</font>",
        intro: {
            content: function (storage, player) {
                const nummark = player.countMark('sznjl_junlve');
                return setColor('共有' + nummark + '个「军略」标记。');
            },
            name: "<font color= #EE9A00>军略</font>",
        },
        trigger: {
            source: ["damageEnd"],
            player: ["damageEnd"],
        },
        firstDo: true,
        charlotte: true,
        jianglingSkill: true,
        forced: true,
        categories(skill, player) {
            if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
            return [];
        },
        async init(player, skill) {

        },
        async onremove(player, skill) {

        },
        filter(event, player) {
            const nummark = player.countMark('sznjl_junlve');
            if(nummark >= 5) return false;
            return Math.random() < (0.892 + 0.08);
        },
        async content(event, trigger, player) {
            const num = randomGet([1, 2]);
            const nummark = player.countMark('sznjl_junlve');
            if(nummark + num <= 5) {
                player.addMark('sznjl_junlve',num);
            } else {
                player.addMark('sznjl_junlve',1);
            }
            const drawNum = randomGet([1, 2, 3]);
            await player.draw(drawNum)
        },
        ai: {
            threaten: 3,
            effect: {
                player: function (card, player, target) {
                    if(get.tag(card,'damage') && get.tag(card,'damage') >= 1 && get.attitude(player, target) < 2) {
                        return [1, 2];
                    }
                },
            },
        },
        "_priority": 0,
    },
    sznjl_zhanhuo: {
        audio:"ext:银竹离火/audio/character/skill:1",  
        trigger: {
            global: ["phaseEnd"],
        },
        firstDo: true,
        charlotte: true,
        jianglingSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
            return [];
        },
        async init(player, skill) {
            if(!player.sznjl_zhanhuo_roundcount) player.sznjl_zhanhuo_roundcount = 3;
        },
        async onremove(player, skill) {
            delete player.sznjl_zhanhuo_roundcount;
        },
        filter(event, player) {
            if(player.sznjl_zhanhuo_roundcount <= 0) return false;
            const nummark = player.countMark('sznjl_junlve');
            if(!nummark || nummark <= 0)  return false;
            /**@type {Player[]} */
            const targets = game.players.filter(o => o.isIn());
            if(targets.length) {
                return Math.random() < (0.942 + 0.08);
            } else {
                return false;
            }
        },
        async cost(event, trigger, player) {
            /**@type {Player[]} */
            const targets = game.players.filter(o => o.isIn());
            const nummark = player.countMark('sznjl_junlve');
            const funcAi = () => {
                const enemies = getEnemies(player, targets);
                if(!enemies.length) return [];
                const effect_enemies = enemies.filter(o => get.damageEffect(o, player, player, 'fire') > 0);
                if(!effect_enemies.length) return [];
                const valueFunc = () =>{
                    let valueTargets = [];
                    for(const enemy of effect_enemies) {
                        const es = enemy.getDiscardableCards(player,'e');
                        const hs = enemy.getDiscardableCards(player,'h');
                        if(es.length && hs.length >= nummark) {
                            valueTargets.push(enemy);
                            break;
                        }
                    }
                    if(valueTargets.length) return valueTargets;
                    for(const enemy of effect_enemies) {
                        const hs = enemy.getDiscardableCards(player,'h');
                        if(hs.length >= nummark) {
                            valueTargets.push(enemy);
                            break;
                        }
                    }
                    if(valueTargets.length) return valueTargets;
                    return effect_enemies.slice(0, 1);
                };
                const valueTargets = valueFunc();

                const friends = getFriends(player, targets);
                const haslinked = friends.some(o => o.isLinked() && get.damageEffect(o, player, o, 'fire') <= 0);
                if(haslinked) {
                    const linkedFriends = friends.filter(o => o.isLinked());
                    const linkedEnemies = enemies.filter(o => o.isLinked());
                    if(!linkedEnemies.includes(valueTargets[0])) {
                       linkedEnemies.push(valueTargets[0]);
                    }
                    if(linkedFriends.length > linkedEnemies.length) {
                        return [];
                    } else {
                        const cards = player.getCards('hes');
                        const canSaveCards = cards.filter(card => {
                            return linkedFriends.every(friend => player.canSaveCard(card, friend));
                        });
                        let needSave = false, canSave = true;
                        let sum = canSaveCards.length;
                        for(const friend of linkedFriends) {
                            const damagedHp = friend.hp - nummark;
                            const dyingNum = friend.getDyingNum();
                            if(damagedHp > dyingNum) continue;
                            needSave = true;
                            const needNum = (dyingNum + 1) - damagedHp;
                            if(sum < needNum) {
                                canSave = false;
                                break;
                            } else {
                                sum -= needNum;
                            }
                        }
                        if(!needSave) {
                            return valueTargets;
                        } else {
                            if(canSave) {
                                return valueTargets;
                            } else {
                                return [];
                            }
                        }
                    }
                } else {
                    return valueTargets;
                }
            };
            const valueTargets = funcAi();
            const prompt = setColor('〖绽火〗：是否移去' + get.cnNumber(nummark) + '枚') + `「${get.poptip('sznjl_junlvemark')}」标记，横置并弃置一名角色装备区里的所有牌，然后弃置其与「${get.poptip('sznjl_junlvemark')}」数量相等的手牌并对其造成等量的火焰伤害？`;
            const result = await player.chooseTarget(prompt, 1, (card, player, target) => {
                return targets.includes(target);
            }).set('ai', target => {
                return valueTargets.includes(target);
            }).forResult();
            if(result.bool && result.targets && result.targets.length) {
                const target = result.targets[0];
                player.sznjl_zhanhuo_roundcount --;
                player.when({ global:["roundStart"] }).filter((event2, player2, name2) => {
                    return true;
                }).step(async (event2, trigger2, player2) => {
                    player2.sznjl_zhanhuo_roundcount = 3;
                    await player2.removeSkill(event2.name);
                });
                event.result = {
                    bool: true,
                    targets: [target],//log日志
                    cost_data: target,
                };
            }
        },
        async content(event, trigger, player) {
            /**@type {Player} */
            const target = event.cost_data;
            if(target && get.itemtype(target) === 'player') {
                const nummark = player.countMark('sznjl_junlve');
                player.clearMark('sznjl_junlve');
                await target.link(true);
                const es = target.getDiscardableCards(player,'e');
                if(es.length) await target.discard(es, player);
                const hs = target.getDiscardableCards(player,'h');
                if(hs.length) {
                    const disNum = Math.min(hs.length, nummark);
                    await player.discardPlayerCard(target, 'he', true, [1, disNum]);
                }
                await target.damage(nummark, 'fire', 'nocard', player);
            }
        },
        "_priority": 0,
    },
    //将灵：神吕蒙
    sznjl_shelie: {
        audio:"ext:银竹离火/audio/character/skill:1", 
        mod: {
            ignoredHandcard: function(card, player) {
                if (card.hasGaintag("sznjl_shelie_tag")) return true;
            },
            cardDiscardable: function(card, player, name) {
                if (card.hasGaintag("sznjl_shelie_tag")) return false;
            },
        },
        trigger: {
            player: ["phaseDrawBegin"],
        },
        firstDo: true,
        charlotte: true,
        jianglingSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
            return [];
        },
        async init(player, skill) {

        },
        async onremove(player, skill) {

        },
        filter(event, player) {
            const cards = extGet.specifyCards('suit','discardPile');
            if(cards.length) {
                return Math.random() < (0.892 + 0.08);
            } else {
                return false;
            }
        },
        async cost(event, trigger, player) {
            const prompt = setColor('〖渉猎〗：是否要随机获得弃牌堆中每种花色的牌各一张，这些牌本回合不计入手牌上限？');
            event.result = await player.chooseBool(prompt).set('ai', () => {
                return true;
            }).forResult();
        },
        async content(event, trigger, player) {
            const cards = await player.specifyCards('suit', ...['discardPile', Infinity, true]);
            if(cards && cards.length) {
                player.addGaintag(cards, "sznjl_shelie_tag");
                player.when({ global:["phaseAfter"] }).filter((event2, player2, name2) => {
                    return true;
                }).step(async (event2, trigger2, player2) => {
                    player2.removeGaintag("sznjl_shelie_tag");
                    await player2.removeSkill(event2.name);
                });
            }
        },
        "_priority": 0,
    },
    sznjl_gongxin: {
        audio:"ext:银竹离火/audio/character/skill:1",  
        trigger: {
            player: ["useCardToPlayered"],
            target: ["useCardToTargeted"]
        },
        firstDo: true,
        charlotte: true,
        jianglingSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
            return [];
        },
        async init(player, skill) {
            if(!player.sznjl_gongxin_phasecount) player.sznjl_gongxin_phasecount = 3;
        },
        async onremove(player, skill) {
            delete player.sznjl_gongxin_phasecount;
        },
        filter(event, player, name) {
            if(player.sznjl_gongxin_phasecount <= 0) return false;
            if(name === "useCardToPlayered") {
                if (event.getParent().triggeredTargets3.length > 1) return false;
                const targets = event.targets;
                if(targets && Array.isArray(targets) && targets.some(o => o !== player && o.countGainableCards(player,'h') > 0)) {
                    return Math.random() < (0.892 + 0.08);
                } else {
                    return false;
                }
            } else if(name === "useCardToTargeted") {
                const target = event.player;
                if(target === player || target.countGainableCards(player,'h') === 0) return false;
                return Math.random() < (0.892 + 0.08);
            }
            return false;
        },
        async cost(event, trigger, player) {
            /**@type {Player[]} */
            let skillTargets = [];
            const name = event.triggername;
            if(name === "useCardToPlayered") {
                /**@type {Player[]} */
                const targets = trigger.targets;
                if(targets && Array.isArray(targets) && targets.some(o => o !== player && o.countGainableCards(player,'h') > 0)) {
                    skillTargets = targets.filter(o => o !== player && o.countGainableCards(player,'h') > 0);
                }
            } else if(name === "useCardToTargeted") {
                /**@type {Player} */
                const target = trigger.player;
                if(target !== player && target.countGainableCards(player,'h') > 0) {
                    skillTargets = [trigger.player];
                }
            }
            if(skillTargets.length) {
                const funcAi = () => {
                    const enemies = skillTargets.filter(o => get.attitude(player, o) < 2).sort((a,b) => {
                        const numA = a.countGainableCards(player,'h');
                        const numB = b.countGainableCards(player,'h');
                        return numB - numA;
                    });
                    const friends = skillTargets.filter(o => get.attitude(player, o) >= 2 && o.getCards('h').length >= o.maxHp + 2).sort((a,b) => {
                        const numA = a.countGainableCards(player,'h');
                        const numB = b.countGainableCards(player,'h');
                        return numB - numA;
                    });
                    return enemies.concat(friends);
                };
                const valueTargets = funcAi().slice(0, 1);
                const prompt = setColor('〖攻心〗：是否观看其中一个角色的手牌，') + `然后${get.poptip('sznjl_gongxinx')}？`;
                const result = await player.chooseTarget(prompt, 1, (card, player, target) => {
                    return skillTargets.includes(target);
                }).set('ai', target => {
                    return valueTargets.includes(target);
                }).forResult();
                if(result.bool && result.targets && result.targets.length) {
                    const target = result.targets[0];
                    player.sznjl_gongxin_phasecount --;
                    player.when({ global:["phaseAfter"] }).filter((event2, player2, name2) => {
                        return true;
                    }).step(async (event2, trigger2, player2) => {
                        player2.sznjl_gongxin_phasecount = 3;
                        await player2.removeSkill(event2.name);
                    });
                    event.result = {
                        bool: true,
                        targets: [target],//log日志
                        cost_data: target,
                    };
                }
            }
        },
        async content(event, trigger, player) {
            /**@type {Player} */
            const target = event.cost_data;
            if(target && get.itemtype(target) === 'player') {
                const cards = target.getCards('h');
                const canGainCards = target.getGainableCards(player, 'h');
                const funcAi = () => {
                    const sortCardFunc = (card, player) => {
                        let start = 0, add = 0;
                        const suit = get.suit(card, player);
                        if(suit && typeof suit === 'string') {
                            if(suit === 'heart') {
                                start = 3;
                            } else {
                                start = 2;
                            }
                        } else {
                            start = 1;
                        }
                        const useBool = () => {
                            const mod2 = game.checkMod(card, player, "unchanged", "cardEnabled2", player);
                            if (mod2 !== "unchanged") return mod2;
                            return true;
                        };
                        if(!useBool()) {
                            return start;
                        } else {
                            if(player.canSaveCard(card, player)) {
                                add = 3;
                            } else {
                                const canAliveNames = ["TAF_leishan", "TAF_huoshan", "TAF_bingshan", "caochuan"];
                                if(canAliveNames.includes(get.name(card, player))) {
                                    add = 2;
                                } else {
                                    add = 1;
                                }
                            }
                            return start + add;
                        }
                    };
                    const toSortCards = canGainCards.slice();
                    return toSortCards.sort((a, b) => {
                        const numA = sortCardFunc(a, player);
                        const numB = sortCardFunc(b, player);
                        if(numA !== numB) return numB - numA;
                        return get.value(b, player) - get.value(b, player);
                    });
                };
                const sortEdCards = funcAi();
                const valueCards = sortEdCards.slice(0,1);
                const prompt = setColor('〖攻心〗：请') + `${get.poptip('sznjl_gongxinx')}。`;
                const chooseCard = await player.chooseCardButton(prompt, cards, 1).set("filterButton", (button) => {
                    const card = button.link;
                    return canGainCards.includes(card);
                }).set("ai", (button) => {
                    const card = button.link;
                    return valueCards.includes(card);
                }).set('forced', true).forResult();
                if (chooseCard.bool) {
                    const cards = chooseCard.links;
                    await player.gain(cards, target,'giveAuto', 'bySelf');
                    const card = cards[0];
                    const suit = get.suit(card, player);
                    if(suit && suit === 'heart') {
                        const targets = game.players.filter(o => o.isIn());
                        if(targets.length) {
                            const prompt1 = setColor('〖攻心〗：是否选择一名角色令其选择一项：回复一点体力或摸一张牌？');
                            const friends = getFriends(player, targets).slice(0,1);
                            const result = await player.chooseTarget(prompt1, 1, (card, player, target) => {
                                return targets.includes(target);
                            }).set('ai', target => {
                                return friends.includes(target);
                            }).forResult();
                            if(result.bool && result.targets && result.targets.length) {
                                player.line(result.targets[0],'fire')
                                const prompt2 = setColor("〖攻心〗：请选择一项执行：");
                                const list = ['回复', '摸牌'];
                                const control = await result.targets[0].chooseControl(list).set('prompt', prompt2).set ("ai", control => {
                                    if(get.recoverEffect(result.targets[0],result.targets[0],result.targets[0]) > 0) {
                                        return '回复';
                                    } else {
                                        return '摸牌';
                                    }
                                }).set('forced', true).forResult();
                                if (control.control == '回复') {
                                    await result.targets[0].recover();
                                } else if (control.control == '摸牌') {
                                    await result.targets[0].draw();
                                }
                            }
                        }
                    }
                }
            }
        },
        ai:{
            unequip_ai: true,
            skillTagFilter: function (player, tag, arg) {
                switch (tag) {
                    case "unequip_ai": 
                        return player.sznjl_gongxin_phasecount && player.sznjl_gongxin_phasecount > 0;
                    default: 
                        return false;
                }
            },
        },
        "_priority": 0,
    },
    //将灵：神赵云
    sznjl_juejing: {
        audio:"ext:银竹离火/audio/character/skill:1", 
        trigger: {
            player:["phaseZhunbeiBegin","phaseJieshuBegin", "dying","dyingAfter"],
        },
        firstDo: true,
        charlotte: true,
        usable: 3,
        jianglingSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
            return [];
        },
        async init(player, skill) {

        },
        async onremove(player, skill) {

        },
        filter(event, player) {
            if(!player.isIn()) return false;
            return Math.random() < 0.892 + 0.08;
        },
        async cost(event, trigger, player) {
            const prompt = setColor('〖绝境〗：是否要随机摸二至四张牌并回复一点体力？');
            event.result = await player.chooseBool(prompt).set('ai', () => {
                return true;
            }).forResult();
        },
        async content(event, trigger, player) {
            const num = randomGet([2, 3, 4]);
            await player.draw(num);
            await player.recover();
        },
        ai: {
            threaten: 3,
        },
        "_priority": 0,
    },
    sznjl_longhun: {
        audio:"ext:银竹离火/audio/character/skill:1",  
        trigger: {
            player:["useCard"],
        },
        firstDo: true,
        charlotte: true,
        jianglingSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
            return [];
        },
        async init(player, skill) {

        },
        async onremove(player, skill) {

        },
        filter(event, player) {
            const card = event.card;
            const name = card.name;
            if(['sha', 'tao'].includes(name)) {
                return Math.random() < 0.892 + 0.08;
            } else if(['shan', 'wuxie'].includes(name)) {
                const target = _status.currentPhase;
                if(!target || get.itemtype(target) != 'player') return false;
                if(!target.isIn()) return false;
                const cards = target.getGainableCards(player, 'he');
                if(!cards || cards.length === 0) return false;
                return Math.random() < 0.892 + 0.08;
            } else {
                return false;
            }
        },
        async cost(event, trigger, player) {
            const card = trigger.card;
            const name = card.name;
            let prompt;
            if(['sha', 'tao'].includes(name)) {
                prompt = setColor('〖龙魂〗：是否将' + get.translation(card) + '的伤害或回复值随机增加一至三点？');
            } else if(['shan', 'wuxie'].includes(name)) {
                const target = _status.currentPhase;
                prompt = setColor('〖龙魂〗：是否获得' + get.translation(target) + '至多两张牌？');
            } else {
                return;
            }
            const result = await player.chooseBool(prompt).set('ai', () => {
                if(['sha', 'tao'].includes(name)) {
                    /**@type {Player[]} */
                    const targets = trigger.targets;
                    if(!targets || targets.length === 0) return false;
                    if (name == 'sha') {
                        return !targets.some(o => get.attitude(player, o) >= 2);
                    } else {
                        return targets.some(o => get.attitude(player, o) >= 2 && o.hp + 1 < o.maxHp && get.recoverEffect(o, player, o) > 0);
                    }
                } else if(['shan', 'wuxie'].includes(name)) {
                    const target = _status.currentPhase;
                    return get.attitude(player, target) < 2;
                } else {
                    return false;
                }
            }).forResult();
            if (result.bool) {
                const bool = ['shan', 'wuxie'].includes(name)
                event.result = {
                    bool: true,
                    targets: bool ? [_status.currentPhase] : [],
                };
            }
        },
        async content(event, trigger, player) {
            const card = trigger.card;
            if (['sha', 'tao'].includes(card.name)) {
                const num = randomGet([1, 2, 3]);
                trigger.baseDamage += num;
                game.log(player, '使用技能', '#g【龙魂】', '令' ,trigger.card, "基础数值增加", num, "点。");
            } else if (['shan', 'wuxie'].includes(card.name)) {
                const target = _status.currentPhase;
                const cards = target.getGainableCards(player, 'he');
                if (cards && cards.length > 0) {
                    await player.gainPlayerCard(target, 'he', true, [1, 2]);
                }
            }
        },
        ai: {
            threaten: 3,
            effect: {
                player: function (card, player, target) {
                    function getshouyi1() { 
                        let num = 0;
                        if (Math.random() < 0.892 + 0.08) {
                            const setnum = [1, 2, 3].randomGet();
                            num = setnum;
                        }
                        return num;
                    }
                    function getshouyi2() { 
                        const target = _status.currentPhase;
                        let num = 0;
                        if (Math.random() < 0.892 + 0.08) {
                            if (target && get.attitude(player, target) < 2 && target.isIn()) {
                                const cards = target.getGainableCards(player, 'he');
                                num = cards.slice(0, 2).length;
                            } else {
                                num = 0;
                            }
                        }
                        return num;
                    }
                    const name = get.name(card,player);
                    if (name) {
                        if (name === "sha" && get.attitude(player, target) < 2) {
                            return 1 + getshouyi1();
                        }
                        if (name === "tao" && get.attitude(player, target) >= 2 && target.hp + 1 < target.maxHp) {
                            return 1 + getshouyi1();
                        }
                        if (name === "shan" || name === "wuxie") {
                            return [1, getshouyi2()];
                        } else {
                            return;
                        }
                    }
                },
            },
        },
        "_priority": 0,
    },
    //将灵：神周瑜
    sznjl_qinyin: {
        audio:"ext:银竹离火/audio/character/skill:1",  
        trigger: {
            global: ["phaseEnd"],
        },
        firstDo: true,
        charlotte: true,
        jianglingSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
            return [];
        },
        async init(player, skill) {
            if(!player.sznjl_qinyin_roundcount) player.sznjl_qinyin_roundcount = 3;
        },
        async onremove(player, skill) {
            delete player.sznjl_qinyin_roundcount;
        },
        filter(event, player) {
            if(player.sznjl_qinyin_roundcount <= 0) return false;
            /**@type {Player[]} */
            const targets = game.players.filter(o => o.isIn());
            if(targets.length > 0) {
                return Math.random() < (0.892 + 0.08);
            } else {
                return false;
            }
        },
        async cost(event, trigger, player) {
            /**@type {Player[]} */
            const targets = game.players.filter(o => o.isIn());
            const chooseNum = Math.min(2, targets.length);
            const funcAi = () => {
                const friends = getFriends(player, targets).filter(o => get.recoverEffect(o, player, player) > 0);
                const enemies = getEnemies(player, targets);
                return friends.concat(enemies).slice(0, chooseNum);
            };
            const valueTargets = funcAi();
            const prompt = setColor('〖琴音〗：是否选择至多'+get.cnNumber(chooseNum)+'名角色分别失去一点体力弃一张牌或回复一点体力摸一张牌？');
            const result = await player.chooseTarget(prompt, [1,chooseNum], (card, player, target) => {
                return targets.includes(target);
            }).set('ai', target => {
                return valueTargets.includes(target);
            }).forResult();
            if(result.bool && result.targets && result.targets.length) {
                const targets = result.targets.sortBySeat();
                player.sznjl_qinyin_roundcount --;
                player.when({ global:["roundStart"] }).filter((event2, player2, name2) => {
                    return true;
                }).step(async (event2, trigger2, player2) => {
                    player2.sznjl_qinyin_roundcount = 3;
                    await player2.removeSkill(event2.name);
                });
                event.result = {
                    bool: true,
                    targets: targets,//log日志
                    cost_data: targets,
                };
            }
        },
        async content(event, trigger, player) {
            /**@type {Player[]} */
            const targets = event.cost_data;
            if(targets && Array.isArray(targets) && targets.length) {
                /**@param {Player} target */
                const chooseButton = async (target) =>{
                    const list = [
                        setColor("〖选项一〗：失去一点体力弃一张牌。"),
                        setColor("〖选项二〗：回复一点体力摸一张牌。"),
                    ];
                    const prompt = setColor("〖琴音〗：令"+get.translation(target)+"执行一项：");
                    const chooseButton = await player.chooseButton([prompt,
                        [list.map((item, i) => {return [i, item];}),"textbutton",],
                    ]).set("filterButton", (button) => {
                        return true;
                    }).set("selectButton", 1).set("ai", (button) => {
                        const link = button.link;
                        const att = get.attitude(player, target);
                        return att >= 2 ? link === 1 : link === 0;
                    }).set('forced', true).forResult();
                    if(chooseButton.bool) {
                        const choices = chooseButton.links;
                        if(choices.includes(0)) {
                            await target.loseHp();
                            const cards = target.getDiscardableCards(target,'he');
                            if(cards.length) {
                                await target.chooseToDiscard(1, true, (card)=> cards.includes(card));
                            }
                        } else if(choices.includes(1)) {
                            await target.recover();
                            await target.draw();
                        }
                    }
                };
                await Promise.all(targets.map(async (target) => {
                    await chooseButton(target);
                }));
            }
        },
        "_priority": 0,
    },
    sznjl_yeyan: {
        audio:"ext:银竹离火/audio/character/skill:1",  
        trigger: {
            player:["phaseUseBegin"],
        },
        firstDo: true,
        charlotte: true,
        jianglingSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
            return [];
        },
        async init(player, skill) {

        },
        async onremove(player, skill) {

        },
        filter(event, player) {
            /**@type {Player[]} */
            const targets = game.players.filter(o => o.isIn());
            if(targets.length > 0) {
                return Math.random() < (0.892 + 0.08);
            } else {
                return false;
            }
        },
        async cost(event, trigger, player) {
            /**@type {Player[]} */
            const targets = game.players.filter(o => o.isIn());
            const chooseNum = Math.min(2, targets.length);
            const funcAi = () => {
                const enemies = getEnemies(player, targets);
                if(!enemies.length) return [];
                const effect_enemies = enemies.filter(o => get.damageEffect(o, player, player, 'fire') > 0);
                if(!effect_enemies.length) return [];
                return effect_enemies.slice(0, chooseNum);
            };
            const valueTargets = funcAi();
            const prompt = setColor('〖业炎〗：是否选择至多'+get.cnNumber(chooseNum)+'名角色，对这些角色各造成2点火焰伤害，然后你随机摸二至四张牌？');
            const result = await player.chooseTarget(prompt, [1,chooseNum], (card, player, target) => {
                return targets.includes(target);
            }).set('ai', target => {
                return valueTargets.includes(target);
            }).forResult();
            if(result.bool && result.targets && result.targets.length) {
                const targets = result.targets.sortBySeat();
                event.result = {
                    bool: true,
                    targets: targets,//log日志
                    cost_data: targets,
                };
            }
        },
        async content(event, trigger, player) {
            /**@type {Player[]} */
            const targets = event.cost_data;
            if(targets && Array.isArray(targets) && targets.length) {
                await Promise.all(targets.map(async (target) => {
                    await target.damage(2, 'fire', 'nocard', player);
                }));
                const drawNum = randomGet([2, 3, 4]);
                await player.draw(drawNum);
            }
        },
        "_priority": 0,
    },
    //将灵：曹纯
    sznjl_shanjia: {
        audio:"ext:银竹离火/audio/character/skill:1",  
        trigger: {
            global:["phaseUseBegin"],
        },
        firstDo: true,
        charlotte: true,
        jianglingSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
            return [];
        },
        async init(player, skill) {
            if(!player.sznjl_shanjia_roundcount) player.sznjl_shanjia_roundcount = 0;
        },
        async onremove(player, skill) {
            delete player.sznjl_shanjia_roundcount;
        },
        filter(event, player, name) {
            return Math.random() < 0.842 + 0.08 && player.sznjl_shanjia_roundcount < 3;
        },
        check(event, player) {
            return true;
        },
        async content(event, trigger, player) {
            player.sznjl_shanjia_roundcount++;
            player.when({ global:["roundStart"] }).filter((event2, player2, name2) => {
                return true;
            }).step(async (event2, trigger2, player2) => {
                player2.sznjl_shanjia_roundcount = 0;
                await player2.removeSkill(event2.name);
            });
            const num = [2, 3, 4].randomGet();
            await player.draw(num);
            if (_status.currentPhase === player) {
                const Vcard = { 
                    name: "sha", 
                    nature: "", 
                    isCard: true, 
                    sznjl_shanjia: true 
                };
                const prompt = setColor('〖缮甲〗：是否视为使用一张〖杀〗，此〖杀〗不能被响应且伤害随机增加一至两点？');
                await player.chooseUseTarget(Vcard, prompt, false);
            }
        },
        ai: {
            threaten: 3,
        },
        group: ['sznjl_shanjia_sha'],
        subSkill: {
            sha: {
                trigger: {
                    player:["useCard"],
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                jianglingSkill: true,
                categories(skill, player) {
                    if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
                    return [];
                },
                async init(player, skill) {

                },
                filter(event, player, name) {
                    const card = event.card;
                    return card && card.name == 'sha' && card.sznjl_shanjia && card.sznjl_shanjia == true;
                },
                async content(event, trigger, player) {
                    if(player.hasSkill('sznjl_shanjia')) {
                        trigger.directHit.addArray(game.filterPlayer());
                        const num = [1, 2].randomGet();
                        game.log(player, '使用的', trigger.card, "不能被响应且伤害随机增加一至两点。");
                        player.logSkill('sznjl_shanjia',game.filterPlayer());
                        trigger.baseDamage += num;
                    }
                },
                sub: true,
                sourceSkill: "sznjl_shanjia",
                "_priority": Infinity,
            },
        },
        "_priority": 0,
    },
    sznjl_xiaorui: {
        audio:"ext:银竹离火/audio/character/skill:1",  
        trigger: {
            source:["damageBegin4"],
        },
        firstDo: true,
        charlotte: true,
        popup: false,
        usable: 4,
        jianglingSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
            return [];
        },
        async init(player, skill) {

        },
        filter(event, player, name) {
            const source = event.source;
            const key1 = source && source.isAlive() && source === player;
            const key2 = event.num && event.num > 0;
            return Math.random() < 0.892 + 0.08 && key1 && key2;
        },
        check(event, player) {
            return get.attitude(player, event.player) <= 0;
        },
        async content(event, trigger, player) {
            player.logSkill(event.name,trigger.player);
            const cards = trigger.player.getGainableCards(player, 'he');
            if (cards && cards.length > 0) {
                const gainnum = [1, 2, 3, 4].randomGet();
                const gaincards = cards.randomGets(Math.min(gainnum, cards.length)); 
                await player.gain(gaincards,trigger.player,'giveAuto','bySelf');//仅自己看到
            }
            const num = [1, 2, 3, 4].randomGet();
            trigger.num += num;
        },
        ai: {
            threaten: 3,
        },
        "_priority": 0,
    },
    //将灵：曹婴
    sznjl_lingren: {
        audio:"ext:银竹离火/audio/character/skill:1",  
        trigger: {
            player:["useCardToPlayered"],
        },
        firstDo: true,
        charlotte: true,
        jianglingSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
            return [];
        },
        async init(player, skill) {
            if(!player.sznjl_lingren_used) player.sznjl_lingren_used = 0;
        },
        async onremove(player, skill) {
            delete player.sznjl_lingren_used;
        },
        filter(event, player, name) {
            if (event.getParent().triggeredTargets3.length > 1) return false;
            if (!["basic", "trick"].includes(get.type(event.card))) return false;
            const key1 = get.tag(event.card, "damage") && player.sznjl_lingren_used < 2;
            const key2 = event.targets && event.targets.length > 0;
            return Math.random() < 0.842 + 0.08 && key1 && key2;
        },
        async cost(event, trigger, player) {
            const targets = trigger.targets;
            const prompt = setColor('〖凌人〗：选择其中一个目标使此牌对其伤害随机增加一至两点，然后你随机摸一至三张牌，并且你获得〖奸雄〗、〖行殇〗直到你下回合开始(每回合限2次）');
            event.result = await player.chooseTarget(prompt, 1, (card, player, target) => {
                return targets.includes(target);
            }).set('ai', target => {
                const enemies = targets.filter(o => get.attitude(player, o) < 2).sort((a,b) => {
                    const cards_a = a.getCards('hs');
                    const cards_b = b.getCards('hs');
                    if(cards_a && cards_b) return cards_a.length - cards_b.length;
                    return a.hp - b.hp;
                });
                if(enemies.length > 0) return target === enemies[0];
                return false;
            }).set("targets", trigger.targets).forResult();
        },
        derivation: ['sznjl_lingren_jianxiong','sznjl_lingren_xingshang'],
        async content(event, trigger, player) {
            const target = event.targets[0];
            player.sznjl_lingren_used++;
            player.when({ global:["phaseBegin","phaseEnd"] }).filter((event2, player2, name2) => {
                return true;
            }).step(async (event2, trigger2, player2) => {
                player2.sznjl_lingren_used = 0;
                await player2.removeSkill(event2.name);
            });
            const damage = [1, 2].randomGet();
            const map = trigger.customArgs;
            const id = target.playerid;
            map[id] ??= {};
            if (typeof map[id].extraDamage != "number") map[id].extraDamage = 0;
            map[id].extraDamage += damage;
            const num = [1, 2, 3].randomGet();
            await player.draw(num);
            const skills = ['sznjl_lingren_jianxiong','sznjl_lingren_xingshang'];
            for (const skill of skills) {
                if (!player.hasSkill(skill)) player.addTempSkill(skill, {player: "phaseBegin"});
            }
        },
        ai: {
            threaten: 3,
            unequip_ai: true,
            skillTagFilter: function (player, tag, arg) {
                switch (tag) {
                    case "unequip_ai": return true;
                    default: return false;
                }
            },
            effect: {
                player: function (card, player, target) {
                    if(!player.hasSkill('sznjl_lingren_clear') || !player.sznjl_lingren_used) return;
                    if (player.sznjl_lingren_used >= 2) return;
                    const damage = get.tag(card, "damage");
                    const type = get.type(card);
                    function getshouyi() {
                        let num1 = 1 , num2 = 0, num3 = 0;
                        if (Math.random() < 0.842 + 0.08) {
                            //1.增伤，2.摸牌，3.获得技能
                            num1 = [1, 2].randomGet();
                            num2 = [1, 2, 3].randomGet();
                            const skills = ['sznjl_lingren_jianxiong','sznjl_lingren_xingshang'];
                            for (const skill of skills) {
                                if (!player.hasSkill(skill)) {
                                    num3 += 1;
                                }
                            }
                        }
                        return [num1, num2 + num3];
                    }
                    if (damage && damage > 0.5 && get.attitude(player, target) <= 0) {
                        if (type === "basic" || type === "trick") return [1 + getshouyi()[0], getshouyi()[1]];
                    }
                },
            },
        },
        subSkill: {
            jianxiong:{
                audio:"ext:银竹离火/audio/character/skill:2",
                trigger: { player: "damageEnd", },
                charlotte: true,
                locked: false,
                jianglingSkill: true,
                categories(skill, player) {
                    if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
                    return [];
                },
                filter(event, player) {
                    const source = event.source;
                    const num = event.num;
                    return source && num && num > 0;
                },
                check(event, player) {
                    return true;
                },
                async content(event, trigger, player) {
                    if (get.itemtype(trigger.cards) == "cards" && get.position(trigger.cards[0], true) == "o") {
                        await player.gain(trigger.cards, "gain2");
                    }
                    if(trigger.num > 0) {
                        await player.draw(trigger.num);
                    }
                },
                ai: {
                    maixie: true,
                    maixie_hp: true,
                    skillTagFilter: function (player, tag, arg) {
                        switch (tag) {
                            case "maixie": return true;
                            case "maixie_hp": return true;
                            default: return false;
                        }
                    },
                    effect: {
                        target: function (card, player, target) {
                            const damage = get.tag(card, "damage");
                            if (damage && getAliveNum(target, damage) > 0) {
                                if (player.hasSkillTag("jueqing", false, target)) return [1, -1];
                                if (!target.hasFriend()) return;
                                return [1, damage + 1];
                            }
                        },
                    },
                },
                sub: true,
                sourceSkill: "sznjl_lingren",
                "_priority": 0,
            },
            xingshang:{
                audio:"ext:银竹离火/audio/character/skill:2", 
                trigger: { global: "die", },
                charlotte: true,
                locked: false,
                jianglingSkill: true,
                categories(skill, player) {
                    if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
                    return [];
                },
                filter(event, player) {
                    return player.isDamaged() || event.player.getCards('hejsx').length > 0;
                },
                async cost(event, trigger, player) {
                    const list = [
                        setColor("〖选项一〗：回复一点体力。"),
                        setColor("〖选项二〗：获得" + get.translation(trigger.player) + "的所有牌。"),
                    ];
                    const prompt = setColor("〖行殇〗");
                    const chooseButton = await player.chooseButton([prompt,
                        [list.map((item, i) => {return [i, item];}),"textbutton",],
                    ]).set("filterButton", function (button) {
                        if (button.link === 0) {
                            return player.isDamaged();
                        } else if (button.link === 1) {
                            return trigger.player.getCards('hejsx').length > 0;
                        }
                    }).set("selectButton", 1).set("ai", function (button) {
                        function getlinksNum () {
                            let links = [];
                            if (player.isDamaged()) links.push(0);
                            if (trigger.player.getCards('hejsx').length > 0) links.push(1);
                            return links;
                        }
                        function getValueLinks() {
                            const links = getlinksNum();
                            if (links.includes(1)) {
                                const cards = trigger.player.getCards('hejsx');
                                if (cards && cards.length >= player.isDamaged() * 2) {
                                    return 1;
                                }
                            }
                            if (links.includes(0)) {
                                const compareNum = Math.floor(player.maxHp / 3)
                                if (player.getDamagedHp() > compareNum || player.hp < compareNum) return 0;
                            }
                            if (links.includes(1)) return 1;
                            if (links.includes(0)) return 0;
                            return -1;
                        }
                        if (getValueLinks() === -1) return false;
                        switch (button.link) {
                            case 0:
                                return getValueLinks() === 0;
                            case 1:
                                return getValueLinks() === 1;
                        }
                    }).forResult();
                    if (chooseButton.bool) {
                        event.result = {
                            bool: true,
                            targets: [trigger.player],//log日志
                            cost_data: chooseButton.links,
                        };
                    }
                },
                async content(event, trigger, player) {
                    const choices = event.cost_data;
                    if (choices.includes(0)) {
                        await player.recover();
                    } else if (choices.includes(1)) {
                        const cards = trigger.player.getCards('hejsx');
                        await player.gain(cards, trigger.player, "giveAuto", "bySelf");
                    }
                },
                sub: true,
                sourceSkill: "sznjl_lingren",
                "_priority": 0,
            },
        },
        "_priority": 0,
    },
    sznjl_fujian: {
        audio:"ext:银竹离火/audio/character/skill:1",  
        trigger: {
            player: ["phaseZhunbeiBegin","phaseJieshuBegin"],
        },
        firstDo: true,
        charlotte: true,
        jianglingSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
            return [];
        },
        async init(player, skill) {

        },
        filter(event, player, name) {
            const targets = game.filterPlayer(o => o.isIn() && o.getCards('h').length > 0 && o !== player);
            return Math.random() < 0.892 + 0.08 && targets.length > 0;
        },
        async cost(event, trigger, player) {
            const targets = game.filterPlayer(o => o.isIn() && o.getCards('h').length > 0 && o !== player);
            const prompt = setColor('〖伏间〗：是否观看一名其他角色的手牌，然后你可以获得其中至多两张牌，若颜色相同，对其造成一点伤害。');
            const result = await player.chooseTarget(prompt, 1, (card, player, target) => {
                return targets.includes(target);
            }).set('ai', target => {
                const enemies = targets.filter(o => get.attitude(player, o) < 2).sort((a,b) => {
                    const cards_a = a.getCards('h');
                    const cards_b = b.getCards('h');
                    if(cards_a && cards_b) return cards_a.length - cards_b.length;
                    return a.hp - b.hp;
                });
                if(enemies.length > 0) {
                    const targetWithTwoCards = enemies.find(enemy => enemy.getCards('h').length === 2);
                    if (targetWithTwoCards) {
                        return target === targetWithTwoCards;
                    } else {
                        return target === enemies[0];
                    }
                }
                return false;
            }).forResult();
            if (result.bool) {
                const target = result.targets[0];
                const cards = target.getCards('h');
                if(cards && cards.length > 0) {
                    //await game.cardsGotoOrdering(cards);不要放处理区了，不然害得发生卡牌移动，放回对方手里！
                    const setnum = Math.min(2, cards.length);
                    const prompt = setColor('〖伏间〗：请选择至多' + get.cnNumber(setnum) + '张牌，若颜色相同，对' + get.translation(target) + '造成一点伤害。');
                    const chooseCard = await player.chooseCardButton( prompt, cards, [1, setnum]).set("filterButton", function(button) {
                       return true;
                    }).set("ai", function(button) {
                        const sortedAllCards = cards.sort((a, b) => {
                            return get.value(b,player) - get.value(a,player);
                        }).slice(0, 2);
                        const sortedRedCards = cards.filter(card => get.color(card) == "red").sort((a, b) => {
                            return get.value(b,player) - get.value(a,player);
                        }).slice(0, 2);
                        const sortedBlackCards = cards.filter(card => get.color(card) == "black").sort((a, b) => {
                            return get.value(b,player) - get.value(a,player);
                        }).slice(0, 2);
                        const compareRedsValue = sortedRedCards.reduce((a, b) => {
                            return a + get.value(b,player);
                        }, 0);
                        const compareBlacksValue = sortedBlackCards.reduce((a, b) => {
                            return a + get.value(b,player); 
                        }, 0);

                        if (sortedRedCards.length >= 2 && compareRedsValue >= compareBlacksValue) {
                            if(sortedRedCards.includes(button.link)) return 1;
                            else return 0;
                        }
                        if (sortedBlackCards.length >= 2 && compareBlacksValue >= compareRedsValue) {
                            const hasNoHighValueCards = sortedRedCards.every(card => get.value(card, player) < compareValue(player,'tao'));
                            if(sortedBlackCards.includes(button.link) && hasNoHighValueCards) return 1;
                            else return 0;
                        }
                        if (sortedAllCards.includes(button.link)) return 1;
                        else return 0;
                    }).forResult();
                    if (chooseCard.bool) {
                        event.result = {
                            bool: true,
                            targets: [target],//log日志
                            cost_data: {
                                target: target,
                                cards: chooseCard.links,
                            },
                        };
                    }
                }
            }
        },
        async content(event, trigger, player) {
            const target = event.cost_data.target;
            const cards = event.cost_data.cards;
            await player.gain(cards,target,'giveAuto','bySelf');
            const colors = cards.map(card => get.color(card));
            const color = colors[0];
            if (colors.every(c => c === color)) {
                await target.damage(1, 'nocard', player);
            }
        },
        ai: {
            threaten: 3,
        },
        "_priority": 0,
    },
    //将灵：关索
    sznjl_xiefang: {
        audio:"ext:银竹离火/audio/character/skill:1", 
        trigger: {
            player:["phaseUseBegin"],
        },
        firstDo: true,
        charlotte: true,
        jianglingSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
            return [];
        },
        setxiefang(){
            const num = game.countPlayer(function (current) {
                return current.hasSex('female');
            });
            return num + 1;
        },
        async init(player, skill) {

        },
        filter(event, player, name) {
            return Math.random() < 0.842 + 0.08;
        },
        check(event, player) {
            return true;
        },
        async content(event, trigger, player) {
            const setnum = get.info("sznjl_xiefang").setxiefang() || 1;
            await player.draw(setnum);
            await player.addTempSkill('sznjl_xiefang_sha',{player: "phaseUseEnd"});
            player.markSkill('sznjl_xiefang_sha');
        },
        ai: {
            threaten: 3,
        },
        subSkill: {
            sha: {
                mark: true,
                marktext: "<font color= #FF2400>撷芳</font>",
                intro: {
                    name: "<font color= #FF2400>撷芳</font>",
                    onunmark: true,
                    mark: function(dialog, storage, player) {
                        const setnum = get.info("sznjl_xiefang").setxiefang() || 1;
                        let result = "撷芳加成数值X = " + setnum + "。";
                        dialog.addText(result);
                    },
                    markcount: function(storage, player) {
                        return get.info("sznjl_xiefang").setxiefang() || 1;
                    },
                },
                trigger: {
                    player:["useCard"],
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                jianglingSkill: true,
                categories(skill, player) {
                    if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
                    return [];
                },
                usable: 2,
                async init(player, skill) {

                },
                filter(event, player, name) {
                    if (!player.hasSkill('sznjl_xiefang')) return;
                    const card = event.card;
                    return card && card.name == 'sha' && player.isPhaseUsing();
                },
                async content(event, trigger, player) {
                    trigger.baseDamage += get.info("sznjl_xiefang").setxiefang() || 1;
                },
                mod: {
                    cardUsable(card, player, num) {
                        if (!player.hasSkill('sznjl_xiefang') || !player.isPhaseUsing() || !card || card.name !== "sha") return;
                        return num + get.info("sznjl_xiefang").setxiefang() || 1;
                    },
                    globalFrom(from, to, distance) {
                        if (!from.hasSkill('sznjl_xiefang') || !from.isPhaseUsing()) return;
                        return distance - get.info("sznjl_xiefang").setxiefang() || 1;
                    },
                },
                sub: true,
                sourceSkill: "sznjl_xiefang",
                "_priority": Infinity,
            },
        },
        "_priority": 0,
    },
    sznjl_zhengnan: {
        audio:"ext:银竹离火/audio/character/skill:1",  
        marktext:"<font color= #FF2400>征南</font>",
        intro:{
            content: "players",
            onunmark:true,
            name:"<font color= #FF2400>征南</font>",
        },
        trigger: {
            global: ["damageAfter"],
        },
        firstDo: true,
        charlotte: true,
        jianglingSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
            return [];
        },
        async init(player, skill) {

        },
        async onremove(player, skill) {

        },
        filter(event, player, name) {
            const evthp = event.player.hp;
            return Math.random() < 0.942 + 0.08 && evthp <= player.hp && !player.getStorage("sznjl_zhengnan").includes(event.player);
        },
        derivation: ['sznjl_zhengnan_wusheng','sznjl_zhengnan_dangxian','sznjl_zhengnan_zhiman'],
        async cost(event, trigger, player) {
            const drawnum = [1,2,3].randomGet();
            await player.draw(drawnum);
            const setSkills = ['sznjl_zhengnan_wusheng','sznjl_zhengnan_dangxian','sznjl_zhengnan_zhiman'];
            const unhasSkills = setSkills.filter(s =>!player.hasSkill(s));
            if (unhasSkills.length > 0) {
                const lists = [...unhasSkills, 'cancel2'];
                const prompt = setColor('〖征南〗：是否选择并获得一个技能直到你的回合结束？');
                const result = await player.chooseControl(lists).set('prompt', prompt).set ("ai", () => {
                    if (unhasSkills.includes('sznjl_zhengnan_dangxian')) return 'sznjl_zhengnan_dangxian';
                    return lists.randomGet();
                })./*set("forced", true).*/forResult();
                if (result.control !== 'cancel2') {
                    if (!player.getStorage("sznjl_zhengnan").includes(trigger.player)) {
                        player.markAuto("sznjl_zhengnan", [trigger.player]);
                    }
                    event.result = {
                        bool: true,
                        targets: [trigger.player],//log日志
                        cost_data: {
                            setSkill: result.control,
                        }
                    }
                }
            } else {
                if (!player.getStorage("sznjl_zhengnan").includes(trigger.player)) {
                    player.markAuto("sznjl_zhengnan", [trigger.player]);
                }
                event.result = {
                    bool: true,
                    targets: [trigger.player],//log日志
                    cost_data: {
                        setSkill: false,
                    }
                }
            }
        },
        async content(event, trigger, player) {
            player.when({ global:["phaseBegin","phaseEnd"] }).filter((event2, player2, name2) => {
                return player2.hasSkill('sznjl_zhengnan',null,null,false);
            }).step(async (event2, trigger2, player2) => {
                player2.removeStorage('sznjl_zhengnan');
                player2.unmarkSkill('sznjl_zhengnan');
                await player2.removeSkill(event2.name);
            });
            const setSkill = event.cost_data?.setSkill;
            if (setSkill) {
                if (setSkill !== false) {
                    await player.addTempSkill(setSkill, { player: "phaseEnd" });
                    game.log(player, "获得了技能", setSkill);
                } else {
                    await player.recover();
                }
            }
        },
        ai: {
            threaten: 3,
            maixie: true,
            maixie_hp: true,
            skillTagFilter: function (player,tag,arg) {
                if(tag == "maixie" || tag == "maixie_hp") {
                    if(player.getStorage("sznjl_zhengnan").includes(player)) return false;
                    return true;
                }
            },
            effect: {
                target: function (card, player, target) {
                    if(target.getStorage("sznjl_zhengnan").includes(target)) return;
                    function getshouyi() {
                        const setSkills = ['sznjl_zhengnan_wusheng','sznjl_zhengnan_dangxian','sznjl_zhengnan_zhiman'];
                        const unhasSkills = setSkills.filter(s =>!target.hasSkill(s));
                        //1.摸牌，2.获得技能，3，回血
                        let num1 = 1, num2 = 0 ,num3 = 0;
                        if (getAliveNum(target, get.tag(card, "damage")) > 1) {
                            if (Math.random() < 0.942 + 0.08) {
                                num1 = [1,2,3].randomGet();
                                if(unhasSkills.length > 0) {
                                    num2 = unhasSkills.length;
                                } else {
                                    num2 = 0;
                                    num3 = 1;
                                }
                            }
                            return num1 + num2 + num3;
                        } else {
                            return 0;
                        }
                    }
                    const damage = get.tag(card, "damage") > 0.5 && get.tag(card, "damage") < 2;
                    if (damage) {
                        if (player.hasSkillTag("jueqing", false, target)) return;
                        if (!target.hasFriend()) return;
                        return [1, getshouyi()];
                    }
                },
            },
        },
        subSkill: {
            wusheng:{
                audio:"ext:银竹离火/audio/character/skill:2",
                mod: {
                    aiValue(player, card, num) {
                        const cards = player.getCards("hes").filter(c => get.color(c) === 'red' && get.name(c) !== "sha");
                        if (!cards.includes(card)) return;
                        const Vcard = { name: "sha", nature: "", isCard: true, sznjl_zhengnan_wusheng: true };
                        return Math.max(num, get.value(Vcard, player));
                    },
                    aiUseful() {
                        return lib.skill.sznjl_zhengnan_wusheng.mod.aiValue.apply(this, arguments);
                    },
                    targetInRange(card) {
                        if (get.suit(card) == "diamond" && card.name == "sha") return true;
                    },
                },
                enable: ["chooseToRespond","chooseToUse"],
                charlotte: true,
                locked: false,
                jianglingSkill: true,
                categories(skill, player) {
                    if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
                    return [];
                },
                filter(event, player, name) {
                    const cards = player.getCards("hes").filter(c => get.color(c) === 'red');
                    const filter = event.filterCard;
                    if(!filter || typeof filter !== "function") return false;
                    if (filter(get.autoViewAs({ name: "sha"}, "unsure"), player, event) && cards.length > 0) return true;
                    return false;
                },
                filterCard(card, player) {
                    return get.color(card) == "red";
                },
                selectCard: 1,
                position: "hes",
                viewAs(cards, player) {
                    return { name: "sha", nature: "", isCard: true, sznjl_zhengnan_wusheng: true };
                },
                prompt: "将一张红色牌当杀使用或打出",
                check(card) {
                    const player = get.owner(card);
                    const cards = player.getCards("hes").filter(c => get.color(c) === 'red').sort((a, b) =>{
                        return get.value(a,player) - get.value(b,player);
                    });
                    const key1 = get.value(card,player) === get.value(cards[0],player);
                    const key2 = get.value(card,player) < compareValue(player,'tao');
                    return key1 && key2;
                },
                precontent: async function () {
                    //无
                },
                onrespond: function () {
                    return this.onuse.apply(this, arguments);
                },
                onuse: async function (result) {
                    //无
                },
                hiddenCard: function (player, name) {
                    const cards = player.getCards("hes").filter(c => get.color(c) === 'red');
                    if (name == "sha") return cards.length > 0;
                    return false;
                },
                ai: {
                    respondSha: true,
                    skillTagFilter: function (player, tag) {
                        if (tag !== 'respondSha') return;
                        return player.getCards("hes").filter(c => get.color(c) === 'red').length > 0;
                    },
                    order: function (item, player) {
                        if (player && _status.event.type == "phase") {
                            const Vcard = { name: "sha", nature: "", isCard: true, sznjl_zhengnan_wusheng: true };
                            const cards = player.getCards("hes").filter(c => get.color(c) === 'red');
                            if (!cards || !cards.length) return 0;
                            const order = get.order(Vcard, player);
                            if (order && order > 0) {
                                const filterCards = cards.filter(card => {
                                    return get.color(card) === "red" && get.value(card, player) <= get.value(Vcard, player);
                                });
                                if (player.hasUseTarget(Vcard) && player.hasValueTarget(Vcard) && player.getUseValue(Vcard) > 0 && filterCards.length > 0) {
                                    return order + 0.15;//返回比杀大一点点，不然要这个技能单机又不用干鸡毛
                                } else {
                                    return 1.5;
                                }
                            } else {
                                return 1.5;
                            }
                        }
                        return 1.5;
                    },
                },
                sub: true,
                sourceSkill: "sznjl_zhengnan",
                "_priority": 0,
            },
            dangxian:{
                audio:"ext:银竹离火/audio/character/skill:2",
                trigger: {
                    player: ["phaseBegin","phaseUseBegin"],
                },
                charlotte: true,
                locked: true,
                jianglingSkill: true,
                categories(skill, player) {
                    if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
                    return [];
                },
                async init(player, skill) {
                    if (!player.storage.sznjl_zhengnan_dangxian) player.storage.sznjl_zhengnan_dangxian = false;
                },
                filter(event, player,name) {
                    if (name === "phaseBegin") {
                        return true;
                    } else if (name === "phaseUseBegin") {
                        return player.storage.sznjl_zhengnan_dangxian;
                    }
                },
                async cost(event, trigger, player) {
                    const Time = event.triggername;
                    if (Time === "phaseBegin") {
                        player.storage.sznjl_zhengnan_dangxian = true;
                        event.result = {
                            bool: true,
                            targets: [player],//log日志
                            cost_data: {
                                phaseUse: false,
                            },
                        }
                    } else if (Time === "phaseUseBegin") {
                        player.storage.sznjl_zhengnan_dangxian = false;
                        const prompt = setColor('〖当先〗：是否要失去一点体力并从牌堆或弃牌堆中随机获得一张〖杀〗？');
                        const result = await player.chooseBool(prompt).set('ai', () => {
                            const hasSha = player.getCards("hes").filter(c => {
                                const skillkey = player.hasSkill('sznjl_zhengnan_wusheng');
                                if (skillkey) {
                                    return get.name(c) === "sha" || get.color(c) === "red";
                                } else {
                                    return get.name(c) === "sha";
                                }
                            });
                            const Vcard = { name: "sha", nature: "", isCard: true, sznjl_zhengnan_wusheng: true };
                            if (player.hasUseTarget(Vcard) && player.hasValueTarget(Vcard) && player.getUseValue(Vcard) > 0) {
                                return player.hp > 2 && (!hasSha || hasSha.length === 0);
                            } else {
                                return false;
                            }
                        }).forResult();
                        if (result.bool) {
                            event.result = {
                                bool: true,
                                targets: [player],//log日志
                                cost_data: {
                                    phaseUse: true,
                                },
                            }
                        }
                    }
                },
                async content(event, trigger, player) {
                    const phaseUse = event.cost_data?.phaseUse;
                    if (!phaseUse) {
                        const next = player.phaseUse();
                        event.next.remove(next);
                        trigger.next.push(next);
                    } else {
                        await player.loseHp();
                        await player.specifyCards('sha');
                    }
                },
                sub: true,
                sourceSkill: "sznjl_zhengnan",
                "_priority": 0,
            },
            zhiman:{
                audio:"ext:银竹离火/audio/character/skill:2",
                trigger: {
                    source: ["damageBegin2"],
                },
                charlotte: true,
                locked: false,
                jianglingSkill: true,
                categories(skill, player) {
                    if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
                    return [];
                },
                async init(player, skill) {
                    if (!player.storage.sznjl_zhengnan_dangxian) player.storage.sznjl_zhengnan_dangxian = false;
                },
                filter(event, player, name) {
                    return player != event.player;
                },
                async cost(event, trigger, player) {
                    const target = trigger.player;
                    const prompt = setColor('〖制蛮〗：是否要防止此伤害，然后获得' + get.translation(target) + '区域内一张牌？');
                    const result = await player.chooseBool(prompt).set('ai', () => {
                        if (get.damageEffect(target, player, player) < 0) return true;
                        const attitude = get.attitude(player, target);
                        if (attitude > 0 && target.countCards("j") > 0) return true;
                        if (trigger.num > 1) {
                            if (attitude > 0) return true;
                            else return false;
                        }
                        const cards = trigger.player.getGainableCards(player, "he");
                        for (let i = 0; i < cards.length; i++) {
                            if (get.equipValue(cards[i]) >= 6) {
                                return true;
                            }
                        }
                        return false;
                    }).forResult();
                    if (result.bool) {
                        event.result = {
                            bool: true,
                            targets: [target],//log日志
                            cost_data: target,
                        }
                    }
                },
                async content(event, trigger, player) {
                    const target = event.cost_data;
                    const cards = target.getGainableCards(player, "hej");
                    if (cards && cards.length > 0) {
                        await player.gainPlayerCard(target, "hej", true);
                    }
                    trigger.cancel();
                },
                sub: true,
                sourceSkill: "sznjl_zhengnan",
                "_priority": 0,
            },
        },
        "_priority": 0,
    },
    //将灵：花鬘
    sznjl_mansi: {
        audio:"ext:银竹离火/audio/character/skill:1",
        mark: true,
        marktext:"<font color= #FF2400>蛮嗣</font>",
        intro:{
            content: "players",
            onunmark:true,
            name:"<font color= #FF2400>蛮嗣</font>",
        },
        trigger: {
            player: ["phaseUseBegin"],
        },
        firstDo: true,
        charlotte: true,
        jianglingSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
            return [];
        },
        async init(player, skill) {

        },
        async onremove(player, skill) {

        },
        filter(event, player, name) {
            const targets = game.filterPlayer(o => o.isIn() && o != player);
            return Math.random() < 0.942 + 0.08 && targets.length > 0;
        },
        async cost(event, trigger, player) {
            const targets = game.filterPlayer(o => o.isIn() && o != player);
            const setnum = Math.min(3, targets.length);
            const prompt = setColor('〖蛮嗣〗：是否选择至多' + get.cnNumber(setnum) + '名其他角色，此阶段你使用的〖杀〗〖决斗〗〖火攻〗的牌面数值+1，并可额外选择其中一名角色为目标(每回合限2次)。');
            const result = await player.chooseTarget(prompt, [1,setnum], (card, player, target) => {
                return targets.includes(target);
            }).set('ai', target => {
                const enemies = targets.filter(o => get.attitude(player, o) < 2);
                if (enemies.includes(target)) return 1;
                else return 0;
            }).forResult();
            if (result.bool) {
                const gettargets = result.targets;
                event.result = {
                    bool: true,
                    targets: gettargets,//log日志
                    cost_data: gettargets,
                };
            }
        },
        async content(event, trigger, player) {
            const targets = event.cost_data;
            if(targets.length) {
                for (const target of targets) {
                    if(!player.getStorage('sznjl_mansi').includes(target)) {
                        player.markAuto('sznjl_mansi', [target]);
                    }
                }
            }
        },
        ai: {
            threaten: 3,
        },
        group: ['sznjl_mansi_clear','sznjl_mansi_damage'],
        subSkill: {
            clear:{
                trigger: {
                    global: "phaseUseEnd",
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                jianglingSkill: true,
                categories(skill, player) {
                    if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
                    return [];
                },
                async init(player, skill) {
                    if(!player.sznjl_mansi_damage) player.sznjl_mansi_damage = 2;
                },
                async content(event, trigger, player) {
                    player.removeStorage("sznjl_mansi");
                    player.sznjl_mansi_damage = 2;
                },
                sub: true,
                sourceSkill: "sznjl_mansi",
                "_priority": Infinity,
            },
            damage: {
                trigger: {
                    player:["useCard"],
                },
                firstDo: true,
                charlotte: true,
                jianglingSkill: true,
                categories(skill, player) {
                    if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
                    return [];
                },
                async init(player, skill) {
                    if(!player.sznjl_mansi_damage) player.sznjl_mansi_damage = 2;
                },
                filter(event, player) {
                    const name = event.card.name;
                    const gettargets = player.getStorage('sznjl_mansi') || [];
                    if (!gettargets || !gettargets.length) return false;
                    const bool1 = name === "sha" || name === "juedou" || name === "huogong";
                    const bool2 = player.sznjl_mansi_damage > 0;
                    return player.hasSkill('sznjl_mansi') && player.isPhaseUsing() && bool1 && bool2;
                },
                async cost(event, trigger, player) {
                    const gettargets = player.getStorage('sznjl_mansi') || [];
                    const canaddtargets = gettargets.filter(o => !trigger.targets.includes(o) && player.canUse(trigger.card, o, false, false));
                    if (canaddtargets.length > 0) {
                        const prompt = setColor('〖蛮嗣〗：是否为'+ get.translation(trigger.card) +'额外增加一个目标？');
                        const result = await player.chooseTarget(prompt, 1, (card, player, target) => {
                            return canaddtargets.includes(target);
                        }).set('ai', target => {
                            return get.effect(target, trigger.card, player, player);
                        }).forResult();
                        if (result.bool) {
                            const addtarget = result.targets[0];
                            if (!trigger.targets.includes(addtarget)) {
                                game.log(player, "为〖" + get.translation(trigger.card) + "〗额外指定了：", addtarget);
                                trigger.targets.push(addtarget);
                                event.result = {
                                    bool: true,
                                    targets: trigger.targets,//log日志
                                    cost_data: trigger.targets,
                                }; 
                            }
                        }
                    } else {
                        event.result = {
                            bool: true,
                            targets: trigger.targets,//log日志
                            cost_data: trigger.targets,
                        };  
                    }
                },
                async content(event, trigger, player) {
                    trigger.baseDamage++;
                    player.sznjl_mansi_damage --;
                    player.logSkill("sznjl_mansi",trigger.targets);
                    game.log(player, "使用的", trigger.card, "基础数值+1");
                    if(player.sznjl_mansi_damage <= 0) {
                        player.removeStorage("sznjl_mansi");
                    }
                },
                ai: {
                    unequip_ai: true,
                    skillTagFilter: function (player, tag, arg) {
                        switch (tag) {
                            case "unequip_ai": return true;
                            default: return false;
                        }
                    },
                    effect: {
                        player: function (card, player, target) {
                            function filter() {
                                const bool1 = get.tag(card, "damage") && get.tag(card, "damage") > 0.5;
                                const bool2 = card.name === "sha" || card.name === "juedou" || card.name === "huogong";
                                const bool3 = player.sznjl_mansi_damage > 0;
                                return player.hasSkill('sznjl_mansi') && player.isPhaseUsing() && bool1 && bool2 && bool3;
                            }
                            if (filter() && get.attitude(player, target) < 2) return 2;
                        }
                    },
                },
                sub: true,
                sourceSkill: "sznjl_mansi",
                "_priority": Infinity,
            },
        },
        "_priority": 0,
    },
    sznjl_xili: {
        audio:"ext:银竹离火/audio/character/skill:1",  
        trigger: {
            global: ["damageBegin3","damageBegin4"],
        },
        firstDo: true,
        charlotte: true,
        jianglingSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
            return [];
        },
        async init(player, skill) {
            if(!player.sznjl_xili_used) player.sznjl_xili_used = 2;
        },
        async onremove(player, skill) {
            delete player.sznjl_xili_used;
        },
        filter(event, player, name) {
            const bool = Math.random() < 0.892 + 0.08;
            if (!bool) return false;
            if (name === "damageBegin3") {
                return event.source && event.num > 0 && player.sznjl_xili_used > 0;
            } else if (name === "damageBegin4") {
                return event.player && event.num > 0 && player.sznjl_xili_used > 0;
            }
            return false;
        },
        async cost(event, trigger, player) {
            const time = event.triggername;
            const map = { type: null, targets: [] }
            let prompt, target;
            if (time === "damageBegin3") {
                target = trigger.source;
                const text = target === player ? "是否令自己随机摸一至两张牌，" : "是否与" + get.translation(target) + "随机各摸一至两张牌，";
                prompt = setColor("〖系力〗：" + text + "然后令此伤害增加一点？");
            } else if (time === "damageBegin4") {
                target = trigger.player;
                const text = target === player ? "是否令自己随机摸一至两张牌，" : "是否与" + get.translation(target) + "随机各摸一至两张牌，";
                prompt = setColor("〖系力〗：" + text + "然后令此伤害削减一点？");
            } else {
                return;
            }
            const result = await player.chooseBool(prompt).set('ai', () => {
                if (time === "damageBegin3") {
                    const att1 = get.attitude(player, target);
                    const att2 = trigger.player? get.attitude(player, trigger.player) : 0;
                    if (att1 > 0 && att2 <= 0) return true;
                    else return false;
                } else if (time === "damageBegin4") {
                    const att1 = get.attitude(player, target);
                    if (att1 > 0) {
                        if (trigger.source && get.attitude(player, trigger.source) <= 0) {
                            return get.damageEffect(target, trigger.source, trigger.source, "damage");
                        } else {
                            return true;
                        }
                    } else {
                        return false;
                    }
                }
            }).forResult();
            if (result.bool) {
                player.sznjl_xili_used --;
                player.when({ global:["phaseBegin","phaseEnd"] }).filter((event2, player2, name2) => {
                    return true;
                }).step(async (event2, trigger2, player2) => {
                    player2.sznjl_xili_used = 2;
                    await player2.removeSkill(event2.name);
                });

                map.targets = target === player ? [player] : [player, target];
                if (time === "damageBegin3") {
                    map.type = "damage3";
                } else if (time === "damageBegin4") {
                    map.type = "damage4";
                }
            }
            if (map.type && map.targets.length > 0) {
                event.result = {
                    bool: true,
                    targets: map.targets,//log日志
                    cost_data: map,
                }
            }
        },
        async content(event, trigger, player) {
            const {type, targets} = event.cost_data;
            if (type === "damage3" && targets && targets.length > 0) {
                for (const target of targets) {
                    const num = [1,2].randomGet();
                    await target.draw(num);
                }
                const damagenum = trigger.num;
                trigger.num ++;
                game.log(player, "令", trigger.source, "即将造成的", damagenum, "点伤害，增加一点。");
            } else if (type === "damage4" && targets && targets.length > 0) {
                for (const target of targets) {
                    const num = [1,2].randomGet();
                    await target.draw(num);
                }
                const damagenum = trigger.num;
                trigger.num --;
                game.log(player, "令", trigger.player, "即将受到的", damagenum, "点伤害，削减一点。");
            }
        },
        ai: {
            threaten: 3,
        },
        "_priority": 0,
    },
    //将灵：赵襄
    sznjl_fanghun: {
        audio:"ext:银竹离火/audio/character/skill:1",  
        trigger: {
            global: ["cardsDiscardAfter"],
        },
        firstDo: true,
        charlotte: true,
        jianglingSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
            return [];
        },
        async init(player, skill) {
            if(!player.sznjl_fanghun_phasecount) player.sznjl_fanghun_phasecount = 3;
        },
        async onremove(player, skill) {
            delete player.sznjl_fanghun_phasecount;
        },
        /**  @param {GameEvent} event   @param {Player} player  */
        isUseOrRespond(event, player) {
            if (event.name !== "cardsDiscard") return false;
            const evtx = event.getParent();
            if (evtx.name !== "orderingDiscard") return false;
            const evt2 = evtx.relatedEvent || evtx.getParent();
            return ["useCard", "respond"].includes(evt2.name) && evt2.player == player;
        },
        /**  @param {GameEvent} event   @param {Player} player  */
        getCards(event, player) {
            const cards = [];
            const bool = get.info("sznjl_fanghun").isUseOrRespond(event, player);
            if (!bool) return cards;
            const evtx = event.getParent();
            /** @type {GameEvent} */
            const evt2 = evtx.relatedEvent || evtx.getParent();
            const card = evt2.card, Scards = evt2.cards;
            if(!card || !Scards || Scards.length === 0) return cards;
            const bool1 = get.name(card) === "sha" || get.name(card) === "shan";
            if(!bool1) return cards;
            for (const c of Scards) {
                const bool1 = get.name(c) === "sha" || get.name(c) === "shan";
                const bool2 = get.position(c) === "d";
                if (bool1 && bool2) cards.push(c);
            }
            return cards;
        },
        filter(event, player, name) {
            if (player.sznjl_fanghun_phasecount <= 0) return false;
            const cards = get.info("sznjl_fanghun").getCards(event, player);
            if(!cards || cards.length === 0) return false;
            return Math.random() < 0.892 + 0.08;
        },
        async cost(event, trigger, player) {
            const cards = get.info("sznjl_fanghun").getCards(trigger, player);
            if(!cards || cards.length === 0) return;
            const prompt = setColor('〖芳魂〗：是否要获得这些牌？然后你可以弃置一名其他角色至多三张牌，并随机摸一至三张牌，再对其造成一点伤害。');
            const chooseCard = await player.chooseCardButton(prompt, cards, [1, cards.length]).set("filterButton", (button) => {
                return true;
            }).set("ai", (button) => {
                const card = button.link;
                return cards.includes(card);
            }).forResult();
            if(chooseCard.bool) {
                player.sznjl_fanghun_phasecount --;
                player.when({ global:["phaseBegin","phaseEnd"] }).filter((event2, player2, name2) => {
                    return true;
                }).step(async (event2, trigger2, player2) => {
                    player2.sznjl_fanghun_phasecount = 3;
                    await player2.removeSkill(event2.name);
                });
                event.result = {
                    bool: true,
                    targets: [],//log日志
                    cost_data: chooseCard.links,
                };
            }
        },
        async content(event, trigger, player) {
            const cards = event.cost_data;
            if(cards && Array.isArray(cards) && cards.length > 0) {
                await player.gain(cards,'gain2');
                const targets = game.players.filter(o => o.isIn() && o !== player && o.getDiscardableCards(player, 'he').length > 0);
                if(targets.length) {
                    const funcAi = () => {
                        let valueTargets = [];
                        const enemies = getEnemies(player, targets);
                        if(!enemies.length) return valueTargets;
                        const effect_enemies = enemies.filter(o => get.damageEffect(o, player, player) > 0);
                        if(!effect_enemies.length) return valueTargets;
                        for(const enemy of effect_enemies) {
                            const hes = enemy.getDiscardableCards(player,'he');
                            if(hes.length >= 3) {
                                valueTargets.push(enemy);
                                break;
                            }
                        }
                        if(valueTargets.length) return valueTargets;
                        return effect_enemies.slice(0, 1);
                    };
                    const valueTargets = funcAi();
                    const prompt = setColor('〖芳魂〗：是否要弃置一名角色至多三张牌，并随机摸一至三张牌，再对其造成一点伤害？');
                    const result = await player.chooseTarget(prompt, 1, (card, player, target) => {
                        return targets.includes(target);
                    }).set('ai', target => {
                        return valueTargets.includes(target);
                    }).forResult();
                    if(result.bool && result.targets && result.targets.length) {
                        /**@type {Player}*/
                        const target = result.targets[0];
                        player.logSkill('sznjl_fanghun', target, 'fire');
                        const disCards = target.getDiscardableCards(player, 'he');
                        if(disCards.length) await player.discardPlayerCard(target, 'he', true, [1, Math.min(3, disCards.length)]);
                        const drawNum = randomGet([1,2,3]);
                        await player.draw(drawNum);
                        await target.damage(1, 'nocard', player);
                    }
                }
            }
        },
        ai: {
            threaten: 3,
            unequip_ai: true,
            skillTagFilter: function (player, tag, arg) {
                switch (tag) {
                    case "unequip_ai": return true;
                    default: return false;
                }
            },
        },
        "_priority": 0,
    },
    sznjl_fuhan: {
        audio:"ext:银竹离火/audio/character/skill:1",
        mark: true,
        marktext: "<font color= #FF2400>扶汉</font>",
        intro: {
            name: "<font color= #FF2400>扶汉</font>",
            onunmark: true,
            mark: function(dialog, storage, player) {
                let result = "已获得技能：";
                const skills = player.sznjl_fuhan_addtemp || [];
                if (skills && skills.length > 0) {
                    result += skills.map(skill => get.translation(skill)).join('、');
                } else {
                    result += "无";
                }
                dialog.addText(result);
            },
            markcount: function(storage, player) {
                const skills = player.sznjl_fuhan_addtemp || [];
                return skills.length;
            },
        },
        trigger: {
            source:["damageEnd"],
            player:["damageEnd"],
        },
        firstDo: true,
        charlotte: true,
        jianglingSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
            return [];
        },
        async init(player, skill) {
            if(!player.sznjl_fuhan_skills) player.sznjl_fuhan_skills = [];
            const allSkills = get.info('sznjl_fuhan').setfuhan(player);
            player.sznjl_fuhan_skills = allSkills;
            console.log('将灵赵襄扶汉技能池：', player.sznjl_fuhan_skills);
            if(!player.sznjl_fuhan_addtemp) player.sznjl_fuhan_addtemp = [];
            if(!player.sznjl_fuhan_phasecount) player.sznjl_fuhan_phasecount = 3;
        },
        async onremove(player, skill) {
            delete player.sznjl_fuhan_skills;
            const list = player.sznjl_fuhan_addtemp;
            if(list.length) await player.removeSkill(list);
            delete player.sznjl_fuhan_addtemp;
            delete player.sznjl_fuhan_phasecount;
        },
        filter(event, player, name) {
            if(!event.num || event.num <= 0) return false;
            if (player.sznjl_fuhan_phasecount <= 0) return false;
            const allSkills = player.sznjl_fuhan_skills || [];
            if(!allSkills.length) return false;
            return Math.random() < (0.842 + 0.08);
        },
        async cost(event, trigger, player) {
            let prompt;
            const skills = player.sznjl_fuhan_addtemp || [];
            const damageNum = trigger.num;
            if(skills.length < 3) {
                if(skills.length + damageNum <= 3) {
                    prompt = setColor('〖扶汉〗：是否要随机获得'+get.cnNumber(damageNum)+'个蜀国武将技能直到你的回合结束？');
                } else {
                    prompt = setColor('〖扶汉〗：是否要随机获得'+get.cnNumber(3 - skills.length)+'个蜀国武将技能直到你的回合结束，并回复一点体力并摸两张牌？');
                }
            } else {
                prompt = setColor('〖扶汉〗：是否要回复一点体力并摸两张牌？');
            }
            event.result = await player.chooseBool(prompt).set('ai', () => {
                return true;
            }).forResult();
        },
        async content(event, trigger, player) {
            player.sznjl_fuhan_phasecount --;
            player.when({ global:["phaseBegin","phaseEnd"] }).filter((event2, player2, name2) => {
                return true;
            }).step(async (event2, trigger2, player2) => {
                player2.sznjl_fuhan_phasecount = 3;
                await player2.removeSkill(event2.name);
            });
            let num = trigger.num || 1;
            while(num > 0) {
                num --;
                /**@type {string[]} */
                const hasSkills = player.sznjl_fuhan_addtemp;
                if(hasSkills.length < 3) {
                    /**@type {string[]} */
                    const allSkills = player.sznjl_fuhan_skills;
                    const otherSkills = allSkills.filter(skill => !hasSkills.includes(skill));
                    if(otherSkills.length) {
                        const skill = randomGet(otherSkills);
                        player.sznjl_fuhan_addtemp.push(skill);
                        await player.addSkill(skill);
                        player.markSkill('sznjl_fuhan');
                        const logP = setColor('获得了技能：「' + get.translation(skill) + '」。');
                        game.log(player, logP);
                    }
                } else {
                    await player.recover();
                    await player.draw(2);
                }
            }
        },
        filterSkills(skill,player) {
            if(!extGame.yzlhFilterSkills(skill,player)) return false;
            const bannedTypes = ["主公技","限定技","觉醒技","隐匿技","势力技","使命技","阵法技","主将技","副将技","君主技","Charlotte","宗族技","威主技"];
            const categories = get.skillCategoriesOf(skill,player);
            return !categories.some(type => bannedTypes.includes(type));
        },
        setfuhan(player) {
            const shuSkills = new Set();
            const setlist = ['界限突破', '璀璨星河', '系列专属', '新一将成名', 'OL专属', '群英荟萃', '限定专属'];
            const filterSkills = get.info("sznjl_fuhan").filterSkills;
            const result = extGet.packsCharacter(setlist, true, (pack, name, character) => {
                const group = character.group;
                if(group && group === 'shu' && character.skills && Array.isArray(character.skills) && character.skills.length > 0) {
                    const skills = character.skills.filter(skill => filterSkills(skill, player));
                    if (skills.length) {
                        skills.forEach(skill => shuSkills.add(skill));
                        return true;
                    }
                }
                return false;
            });
            return [...shuSkills];
        },
        ai: {
            threaten: 3,
        },
        group: ['sznjl_fuhan_removeMark'],
        subSkill: {
            removeMark: {
                trigger: {
                    player:["phaseEnd"],
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                filter(event, player, name) {
                    return player.sznjl_fuhan_addtemp && player.sznjl_fuhan_addtemp.length;
                },
                async content(event, trigger, player) {
                    /**@type {string[]} */
                    const hasSkills = player.sznjl_fuhan_addtemp;
                    const toRemove = [];
                    for(const skill of hasSkills) {
                        if(player.hasSkill(skill,null,null,false)) {
                            toRemove.push(skill);
                        }
                    }
                    await player.removeSkill(hasSkills);
                    player.sznjl_fuhan_addtemp = [];
                    player.markSkill('sznjl_fuhan');
                    const fanyi = '「' + toRemove.map(skill => get.translation(skill)).join('丨') + '」';
                    const logP = setColor('失去了技能：' + fanyi + '。');
                    game.log(player, logP);
                },
                sub: true,
                sourceSkill: "sznjl_fuhan",
                "_priority": Infinity,
            },
        },
        "_priority": 0,
    },
    //将灵：诸葛果
    sznjl_qirang: {
        audio:"ext:银竹离火/audio/character/skill:1",  
        trigger: {
            player: ["useCard"],
        },
        firstDo: true,
        charlotte: true,
        jianglingSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
            return [];
        },
        async init(player, skill) {
            if(!player.sznjl_qirang_used) player.sznjl_qirang_used = 2;
        },
        async onremove(player, skill) {
            delete player.sznjl_qirang_used;
        },
        filter(event, player, name) {
            const bool = Math.random() < 0.942 + 0.08;
            if (!bool) return false;
            const type = get.type(event.card);
            if (!type) return false;
            if(type === "basic") return player.sznjl_qirang_used > 0;
            if(type === "equip") return player.sznjl_qirang_used > 0;
            return false;
        },
        async cost(event, trigger, player) {
            const prompt = setColor('〖祈禳〗：是否要从牌堆或弃牌堆随机摸两至四张普通锦囊牌(每回合限2次)？');
            const result = await player.chooseBool(prompt).set('ai', () => {
                return true;
            }).forResult();
            if (result.bool) {
                if(!player.sznjl_qirang_used) player.sznjl_qirang_used = 2;
                player.sznjl_qirang_used --;
                player.when({ global:["phaseBegin","phaseEnd"] }).filter((event2, player2, name2) => {
                    return true;
                }).step(async (event2, trigger2, player2) => {
                    player2.sznjl_qirang_used = 2;
                    await player2.removeSkill(event2.name);
                });
                event.result = {
                    bool: true,
                    targets: [player],//log日志
                }
            }
        },
        async content(event, trigger, player) {
            const num = [2,3,4].randomGet();
            await player.specifyCards('trick', num);
        },
        ai: {
            threaten: 3,
            noe: true,
            reverseEquip:true,
            unequip_ai: true,
            skillTagFilter: function (player, tag, arg) {
                switch (tag) {
                    case "noe": return true;
                    case "reverseEquip": return true;
                    case "unequip_ai": return true;
                    default: return false;
                }
            },
            effect: {
                player: function (card, player, target) {
                    function filter() {
                        const bool = Math.random() < 0.942 + 0.08;
                        if (!bool) return false;
                        const type = get.type(card);
                        if (type) {
                            if(type === "basic") return player.sznjl_qirang_used > 0;
                            if(type === "equip") return player.sznjl_qirang_used > 0;
                            return false;
                        }
                        return false;
                    }
                    if (filter()) {
                        if(get.tag(card, "recover") && get.attitude(player, target) <= 0) return;
                        const num = [2,3,4].randomGet();
                        return [1, num];
                    }
                },
            },
        },
        "_priority": 0,
    },
    sznjl_yuhua: {
        audio:"ext:银竹离火/audio/character/skill:1",  
        trigger: {
            player: ["phaseEnd"],
        },
        firstDo: true,
        charlotte: true,
        jianglingSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
            return [];
        },
        async init(player, skill) {

        },
        filter(event, player, name) {
            const pilecards = ui.cardPile.childNodes;
            if(pilecards.length <= 0) return false;
            return Math.random() < 0.942 + 0.08;
        },
        async cost(event, trigger, player) {
            const map = { cards: [], targets: [] };
            const pilecards = ui.cardPile.childNodes;
            const trickUsedcount = player.getHistory("useCard",function(evt){
                return evt.card && get.type(evt.card) && get.type(evt.card) === "trick";
            });
            const setnum = Math.min(Math.max(4, trickUsedcount.length), pilecards.length);
            const topcards = get.cards(setnum);
            const chooseNum = Math.min(4, topcards.length);
            const prompt = setColor('〖羽化〗：可选择并获得至多' + get.cnNumber(chooseNum) + '张牌：若花色均不同，你回复一点体力并可选择一名其他角色对其随机造成一至两点伤害。');
            const chooseCard = await player.chooseCardButton( prompt, topcards, [0, chooseNum]).set("filterButton", function(button) {
                return true;
            }).set("ai", function(button) {
                const sorted = topcards.sort((a, b) => {
                    return get.value(b,player) - get.value(a,player);
                });
                if(topcards.length < 3) {
                    const valueCards = sorted.slice(0, chooseNum);
                    if(valueCards.includes(button.link)) return 1;
                    else return 0;
                } else {
                    let getSuitsCards = [];
                    const suits = new Set();
                    for(const card of sorted) {
                        const suit = get.suit(card);
                        if(!suits.has(suit) && !getSuitsCards.includes(card)) {
                            getSuitsCards.push(card);
                        }
                    }
                    if(getSuitsCards.length < 3) {
                        const valueCards = sorted.slice(0, chooseNum);
                        if(valueCards.includes(button.link)) return 1;
                        else return 0;
                    } else {
                        if(getSuitsCards.includes(button.link)) return 1;//bugfix
                        else return 0;
                    }
                }
            }).forResult();
            if (chooseCard.bool) {
                const cards = chooseCard.links;
                if(cards && cards.length > 0) {
                    map.cards = cards;
                    let checkSuit = true;
                    const suits = new Set();
                    for (let i = 0; i < cards.length; i++) {
                        const suit = get.suit(cards[i]);
                        if (suits.has(suit)) {
                            checkSuit = false;
                            break;
                        }
                        suits.add(suit);
                    }
                    const targets = game.filterPlayer(o => o.isIn() && o != player);
                    if (checkSuit) player.recover();
                    if (checkSuit && targets.length > 0) {
                        const prompt = setColor('〖羽化〗：是否选择一名其他角色对其随机造成一至两点伤害？');
                        const result = await player.chooseTarget(prompt, 1, (card, player, target) => {
                            return targets.includes(target);
                        }).set('ai', target => {
                            return get.damageEffect(target, player, player, "damage");
                        }).forResult();
                        if (result.bool) {
                            map.targets = [result.targets[0]];
                        }
                    }
                }
            }
            if (map.cards.length > 0) {
                event.result = {
                    bool: true,
                    targets: map.targets, //log日志
                    cost_data: map,
                };
            }
        },
        async content(event, trigger, player) {
            const {cards, targets} = event.cost_data;
            if(cards && cards.length > 0) {
                await player.gain(cards,'giveAuto','bySelf');
                if(targets && targets.length > 0) {
                    const target = targets[0];
                    const damage = [1, 2].randomGet();
                    await target.damage(damage, 'nocard', player);
                }
            }
        },
        ai: {
            threaten: 3,
        },
        "_priority": 0,
    },
    //将灵：周夷
    sznjl_zhukou: {
        audio:"ext:银竹离火/audio/character/skill:1",  
        trigger: {
            source: ["damageEnd"],
            player: ["damageEnd"],
        },
        firstDo: true,
        charlotte: true,
        jianglingSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
            return [];
        },
        async init(player, skill) {
            if(!player.sznjl_zhukou_used) player.sznjl_zhukou_used = 2;
        },
        async onremove(player, skill) {
            delete player.sznjl_zhukou_used;
        },
        filter(event, player, name) {
            const bool = Math.random() < 0.892 + 0.08;
            if (!bool) return false;
            const card = event.card, cards = event.cards;
            if (!card || !cards || cards.length === 0) return false;
            if (!event.source || !event.player) return false;
            return player.sznjl_zhukou_used > 0 && event.num && event.num > 0;
        },
        async cost(event, trigger, player) {
            const source = trigger.source, target = trigger.player ,card = trigger.card;
            let star = setColor('〖逐寇〗：是否选择弃置' );
            let end = setColor('一张牌，然后摸' + get.translation(card) + '的花色序数与牌名字数之和张不同点数的牌并回复一点体力？');
            let prompt;
            if(source === player) {
                const disCards = target.getDiscardableCards(player, 'hej');
                if(!disCards || disCards.length <= 0) return;
                const Tname =  target === player ? "自己" : get.translation(target);
                prompt = star + Tname + end;
            } else {
                const disCards = source.getDiscardableCards(player, 'hej');
                if(!disCards || disCards.length <= 0) return;
                const Tname =  source === player ? "自己" : get.translation(source);
                prompt = star + Tname + end;
            }
            const result = await player.chooseBool(prompt).set('ai', () => {
                if(source === player) {
                    return get.attitude(player, target) < 2;
                } else {
                    return get.attitude(player, source) < 2;
                }
            }).forResult();
            if (result.bool) {
                if(!player.sznjl_zhukou_used) player.sznjl_zhukou_used = 2;
                player.sznjl_zhukou_used --;
                player.when({ global:["phaseBegin","phaseEnd"] }).filter((event2, player2, name2) => {
                    return true;
                }).step(async (event2, trigger2, player2) => {
                    player2.sznjl_zhukou_used = 2;
                    await player2.removeSkill(event2.name);
                });
                let settarget = source === player ? target : source;
                event.result = {
                    bool: true,
                    targets: [settarget], //log日志
                    cost_data: {
                        cards: trigger.cards,
                        target: settarget,
                    },
                };
            }
        },
        async content(event, trigger, player) {
            const {target, cards} = event.cost_data;
            const disCards = target.getDiscardableCards(player, 'hej');
            if(disCards && disCards.length > 0) {
                await player.discardPlayerCard(target, 'hej', true, 1);
            }
            if(cards) {
                let numdraw = 0;
                for (const card of cards) {
                    const num = getCardSuitNum(card) + getCardNameNum(card);
                    numdraw += num;
                }
                if(numdraw > 0) await player.gainCardsNumbers(numdraw);
            }
            await player.recover();
        },
        ai: {
            threaten: 3,
            maixie: true,
            maixie_hp: true,
            skillTagFilter: function (player,tag,arg) {
                if(tag == "maixie" || tag == "maixie_hp") {
                    if(!player.hasSkill('sznjl_mengqing')) return false;
                    return true;
                }
            },
            effect: {
                target: function (card, player, target) {
                    function filter() {
                        const bool = Math.random() < 0.892 + 0.08;
                        if (!bool) return false;
                        if(!target.hasSkill('sznjl_mengqing')) return false;
                        const isDamaged = game.filterPlayer(o => o.isDamaged() && o.isAlive());
                        const compareNum = 1 + isDamaged.length;
                        const chooseNum = Math.min(4, compareNum);
                        if(chooseNum >= 3) return false;
                        return target.sznjl_zhukou_used > 0;
                    }
                    if (filter() && get.attitude(player, target) < 2) {
                        const damage = get.tag(card, "damage") > 0.5 && get.tag(card, "damage") < 2;
                        const compareNum = Math.ceil(target.maxHp / 3);
                        if (damage && getAliveNum(target,damage) >= compareNum) {
                            if (!target.hasFriend()) return;
                            return [1, 3];
                        }
                    }
                }
            },
        },
        "_priority": 0,
    },
    sznjl_mengqing: {
        audio:"ext:银竹离火/audio/character/skill:1",  
        trigger: {
            player:["phaseZhunbeiBegin"],
        },
        firstDo: true,
        charlotte: true,
        jianglingSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
            return [];
        },
        async init(player, skill) {
            if(!player.sznjl_mengqing_sha) player.sznjl_mengqing_sha = 0;
            if(!player.sznjl_mengqing_maxHandcard) player.sznjl_mengqing_maxHandcard = 0;
        },
        async onremove(player, skill) {
            if(player.hasSkill('sznjl_mengqing_mark',null,null,false)) player.removeSkill('sznjl_mengqing_mark');
            delete player.sznjl_mengqing_sha;
            delete player.sznjl_mengqing_maxHandcard;
        },
        filter(event, player, name) {
            return Math.random() < 0.842 + 0.08;
        },
        async cost(event, trigger, player) {
            const map = { choices: [], targets: [] };
            const list = [
                setColor("〖选项一〗：对一名角色随机造成一至两点伤害；"),
                setColor("〖选项二〗：随机摸一至三张牌，出牌阶段使用〖杀〗无视对方防具；"),
                setColor("〖选项三〗：出牌阶段可多使用二至四张〖杀〗，且前二至四张〖杀〗无距离限制；"),
                setColor("〖选项四〗：本回合手牌上限随机增加二至四张。"),
            ];
            const isDamaged = game.filterPlayer(o => o.isDamaged() && o.isAlive());
            const compareNum = 1 + isDamaged.length;
            const chooseNum = Math.min(list.length, compareNum);
            const prompt = setColor("〖氓情〗：请至多选择" + get.cnNumber(chooseNum) + "项：");
            const chooseButton = await player.chooseButton([prompt,
                [list.map((item, i) => {return [i, item];}),"textbutton",],
            ]).set("filterButton", function (button) {
                return true;
            }).set("selectButton", chooseNum).set("ai", function (button) {
                const valuelist = [2, 0, 1, 3];
                const getvalue = valuelist.slice(0, chooseNum);
                if(getvalue.includes(button.link)) return 1;
                else return 0;
            }).forResult();
            if (chooseButton.bool) {
                map.choices = chooseButton.links;
                if(chooseButton.links.includes(0)) {
                    const targets = game.filterPlayer(o => o.isIn());
                    if (targets.length > 0) {
                        const prompt = setColor("〖氓情〗：是否选择一名角色，对其随机造成一至两点伤害？");
                        const resultTarget = await player.chooseTarget(prompt, 1, (card, player, target) => {
                            return targets.includes(target);
                        }).set('ai', target => {
                            return get.damageEffect(target, player, player, "damage");
                        }).forResult();
                        if (resultTarget.bool) {
                            map.targets = [resultTarget.targets[0]];
                        }
                    }
                }
            }
            if (map.choices.length > 0) {
                event.result = {
                    bool: true,
                    targets: map.targets, //log日志
                    cost_data: map,
                };
            }
        },
        async content(event, trigger, player) {
            if(!player.sznjl_mengqing_sha) player.sznjl_mengqing_sha = 0;
            if(!player.sznjl_mengqing_maxHandcard) player.sznjl_mengqing_maxHandcard = 0;
            const {choices, targets} = event.cost_data;
            if(choices && choices.length > 0) {
                if(choices.includes(0) && targets && targets.length > 0) {
                    const target = targets[0];
                    const damage = [1, 2].randomGet();
                    await target.damage(damage, 'nocard', player);
                }
                if(choices.includes(1)) {
                    const num = [1, 2, 3].randomGet();
                    await player.draw(num);
                    if(!player.hasSkill('sznjl_mengqing_unequip')) {
                        player.addTempSkill('sznjl_mengqing_unequip', {player: "phaseUseEnd"});
                    }
                }
                if(choices.includes(2)) {
                    const num = [2, 3, 4].randomGet();
                    player.sznjl_mengqing_sha = num;
                    if(!player.hasSkill('sznjl_mengqing_sha')) {
                        player.addTempSkill('sznjl_mengqing_sha', {player: "phaseUseEnd"});
                    }
                }
                if(choices.includes(3)) {
                    const num = [2, 3, 4].randomGet();
                    player.sznjl_mengqing_maxHandcard = num;
                    if(!player.hasSkill('sznjl_mengqing_maxHandcard')) {
                        player.addTempSkill('sznjl_mengqing_maxHandcard');
                    }
                }
            }
        },
        ai: {
            threaten: 3,
        },
        subSkill: {
            mark: {
                mark: true,
                marktext: "<font color= #48D1CC>氓情</font>",
                async init(player, skill) {
                    if(!player.sznjl_mengqing_sha) player.sznjl_mengqing_sha = 0;
                    if(!player.sznjl_mengqing_maxHandcard) player.sznjl_mengqing_maxHandcard = 0;
                },
                async onremove(player, skill) {
                    if(!player.sznjl_mengqing_sha) player.sznjl_mengqing_sha = 0;
                    if(!player.sznjl_mengqing_maxHandcard) player.sznjl_mengqing_maxHandcard = 0;
                    player.sznjl_mengqing_sha = 0;
                    player.sznjl_mengqing_maxHandcard = 0;
                    const setSkills = ['sznjl_mengqing_unequip','sznjl_mengqing_sha','sznjl_mengqing_maxHandcard'];
                    for(const i of setSkills) {
                        if(player.hasSkill(i,null,null,false)) player.removeSkill(i);
                    }
                    player.unmarkSkill('sznjl_mengqing_mark');
                },
                intro: {
                    name: "<font color= #48D1CC>氓情</font>",
                    onunmark: true,
                    mark: function(dialog, storage, player) {
                        let result = setColor("〖氓情〗：<br>");
                        if(player.hasSkill('sznjl_mengqing_unequip')) {
                            result += setColor("〖破〗：出牌阶段使用杀无视对方防具。<br>");
                        }
                        if(player.hasSkill('sznjl_mengqing_sha') && player.sznjl_mengqing_sha && player.sznjl_mengqing_sha > 0) {
                            result += setColor("〖杀〗：出牌阶段可多使用" + player.sznjl_mengqing_sha + "张杀，且前"+ player.sznjl_mengqing_sha + "张杀无距离限制。<br>");
                        }
                        if(player.hasSkill('sznjl_mengqing_maxHandcard') && player.sznjl_mengqing_maxHandcard && player.sznjl_mengqing_maxHandcard > 0) {
                            result += setColor("〖限〗：手牌上限 +" + player.sznjl_mengqing_maxHandcard + "。");
                        }
                        return result;
                    },
                    markcount: function(storage, player) {
                        let count = 0;
                        const setSkills = ['sznjl_mengqing_unequip','sznjl_mengqing_sha','sznjl_mengqing_maxHandcard'];
                        for(const i of setSkills) {
                            if(player.hasSkill(i)) count++;
                        }
                        return count;
                    },
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                jianglingSkill: true,
                categories(skill, player) {
                    if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
                    return [];
                },
                sub: true,
                sourceSkill: "sznjl_mengqing",
                forced: true,
                "_priority": Infinity,
            },
            unequip: {
                async init(player, skill) {
                    if(!player.sznjl_mengqing_sha) player.sznjl_mengqing_sha = 0;
                    if(!player.sznjl_mengqing_maxHandcard) player.sznjl_mengqing_maxHandcard = 0;
                    if(!player.hasSkill('sznjl_mengqing_mark',null,null,false)) player.addTempSkill('sznjl_mengqing_mark');
                    player.markSkill('sznjl_mengqing_mark');
                },
                async onremove(player, skill) {
                    if(player.hasSkill('sznjl_mengqing_mark',null,null,false)) player.markSkill('sznjl_mengqing_mark');
                },
                ai: {
                    unequip: true,
                    skillTagFilter: function (player, tag, arg) {
                        if (tag == 'unequip') {
                            const cardKey = arg?.card?.name;
                            return player.hasSkill('sznjl_mengqing') && player.isPhaseUsing() && cardKey && cardKey === 'sha';
                        }
                    },
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                jianglingSkill: true,
                categories(skill, player) {
                    if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
                    return [];
                },
                sub: true,
                sourceSkill: "sznjl_mengqing",
                forced: true,
                "_priority": Infinity,
            },
            sha:{
                async init(player, skill) {
                    if(!player.sznjl_mengqing_sha) player.sznjl_mengqing_sha = 0;
                    if(!player.sznjl_mengqing_maxHandcard) player.sznjl_mengqing_maxHandcard = 0;
                    if(!player.hasSkill('sznjl_mengqing_mark',null,null,false)) player.addTempSkill('sznjl_mengqing_mark');
                    player.markSkill('sznjl_mengqing_mark');
                },
                async onremove(player, skill) {
                    if(!player.sznjl_mengqing_sha) player.sznjl_mengqing_sha = 0;
                    player.sznjl_mengqing_sha = 0;
                    if(player.hasSkill('sznjl_mengqing_mark',null,null,false)) player.markSkill('sznjl_mengqing_mark');
                },
                mod: {
                    cardUsable(card, player, num) {
                        if (!player.hasSkill('sznjl_mengqing') || !player.isPhaseUsing() || !card || card.name !== "sha") return;
                        return num + player.sznjl_mengqing_sha || 0;
                    },
                    targetInRange: function(card, player, target) {
                        if (player.hasSkill('sznjl_mengqing') && player.isPhaseUsing() && card.name == 'sha') {
                            const shaUsedcount = player.getHistory("useCard",function(evt){
                                return evt.card && evt.card.name === 'sha' ;
                            });
                            const compareNum = player.sznjl_mengqing_sha || 0;
                            if(shaUsedcount && shaUsedcount.length <= compareNum) {
                                return true;
                            }
                        }
                    },
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                jianglingSkill: true,
                categories(skill, player) {
                    if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
                    return [];
                },
                sub: true,
                sourceSkill: "sznjl_mengqing",
                forced: true,
                "_priority": Infinity,
            },
            maxHandcard:{
                async init(player, skill) {
                    if(!player.sznjl_mengqing_sha) player.sznjl_mengqing_sha = 0;
                    if(!player.sznjl_mengqing_maxHandcard) player.sznjl_mengqing_maxHandcard = 0;
                    if(!player.hasSkill('sznjl_mengqing_mark',null,null,false)) player.addTempSkill('sznjl_mengqing_mark');
                    player.markSkill('sznjl_mengqing_mark');
                },
                async onremove(player, skill) {
                    if(!player.sznjl_mengqing_maxHandcard) player.sznjl_mengqing_maxHandcard = 0;
                    player.sznjl_mengqing_maxHandcard = 0;
                    if(player.hasSkill('sznjl_mengqing_mark',null,null,false)) player.markSkill('sznjl_mengqing_mark');
                },
                mod:{
                    maxHandcard:function (player, num) {
                        const addnum = player.sznjl_mengqing_maxHandcard || 0;
                        return num + addnum;
                    },
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                jianglingSkill: true,
                categories(skill, player) {
                    if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
                    return [];
                },
                sub: true,
                sourceSkill: "sznjl_mengqing",
                forced: true,
                "_priority": Infinity,
            },
        },
        "_priority": 0,
    },
    //将灵：灵雎
    sznjl_jieyuan: {
        audio:"ext:银竹离火/audio/character/skill:1",  
        trigger: {
            source:["damageBegin4"],
            player:["damageBegin4"],
        },
        firstDo: true,
        charlotte: true,
        jianglingSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
            return [];
        },
        async init(player, skill) {
            if(!player.sznjl_jieyuan_source) player.sznjl_jieyuan_source = 0;
            if(!player.sznjl_jieyuan_player) player.sznjl_jieyuan_player = 0;
        },
        async onremove(player, skill) {
            delete player.sznjl_jieyuan_source;
            delete player.sznjl_jieyuan_player;
        },
        filter(event, player, name) {
            const num = event.num;
            const source = event.source;
            const target = event.player;
            if(source && source == player && num && num > 0) {
                return Math.random() < 0.842 + 0.08 && player.sznjl_jieyuan_source < 1;
            }
            if(target && target == player && num && num > 0) {
                return Math.random() < 0.842 + 0.08 && player.sznjl_jieyuan_player < 1;
            }
            return false;
        },
        async cost(event, trigger, player) {
            const source = trigger.source;
            const target = trigger.player;
            const key1 = source && source == player;
            const key2 = target && target == player;
            let prompt;
            if(key1) {
                prompt = setColor('〖竭缘〗：是否令此伤害随机增加一至两点？');
            } else if(key2) {
                prompt = setColor('〖竭缘〗：是否令此伤害随机削减一至两点？');
            } else {
                return;
            }
            const result = await player.chooseBool(prompt).set('ai', () => {
                if(key1) {
                    const one = get.damageEffect(trigger.player, player, player, "damage") > 0;
                    const two = get.attitude(player, trigger.player) <= 0;
                    return one || two;
                } else if(key2) {//再说吧让人机将灵配合焚心尽量
                    if(getAliveNum(player,trigger.num) > 1) {
                        return false;
                    } else {
                        return true;
                    }
                } else {
                    return false;
                }
            }).forResult();
            if (result.bool) {
                const str = key1 ? '增加' : (key2 ? '削减' : '');
                if (str) {
                    if (key1) player.sznjl_jieyuan_source++;
                    else if (key2) player.sznjl_jieyuan_player++;
                    player.when({ global:["phaseBegin","phaseEnd"] }).filter((event2, player2, name2) => {
                        return true;
                    }).step(async (event2, trigger2, player2) => {
                        player2.sznjl_jieyuan_source = 0;
                        player2.sznjl_jieyuan_player = 0;
                        await player2.removeSkill(event2.name);
                    });
                    event.result = {
                        bool: true,
                        cost_data: { choosed: str }
                    };
                }
            }
        },
        async content(event, trigger, player) {
            const str = event.cost_data?.choosed;
            if(str) {
                const setnum = [1, 2].randomGet();
                if(str == '增加') {
                    trigger.num += setnum;
                } else if(str == '削减') {
                    trigger.num -= setnum;
                }
            }
        },
        ai: {
            threaten: 3,
            maixie: true,
            maixie_hp: true,
            skillTagFilter: function (player, tag, arg) {
                switch (tag) {
                    case "maixie": return true;
                    case "maixie_hp": return true;
                    default: return false;
                }
            },
            effect: {
                target: function (card, player, target) {
                    const func = {
                        jieyuan() {
                            if(!target.hasSkill('sznjl_jieyuan_clear') || !target.sznjl_jieyuan_player) return false;
                            return Math.random() < 0.842 + 0.08 && target.sznjl_jieyuan_player < 1;
                        },
                        fenxin() {//焚心不写收益了
                            return target.hasSkill('sznjl_fenxin') && Math.random() < 0.892 + 0.08 && target.sznjl_fenxin_used > 0;
                        }
                    }
                    const shouyi = {
                        jieyuan(damage) {
                            if(func.jieyuan()) {
                                if(getAliveNum(target, damage - 1) > 0) {//提前削减
                                    return [1, 2].randomGet();
                                }
                                return 0;
                            } else {
                                return 0;
                            }
                        },
                        fenxin(damage) {
                            if(func.fenxin()) {
                                if(getAliveNum(target, damage) + 1 > 0) {//提前加个回复！
                                    return [3, 4, 5].randomGet() + [1, 2].randomGet();
                                }
                                return 0;
                            } else {
                                return 0;
                            }
                        }
                    }
                    const damage = get.tag(card, "damage");
                    if (damage && damage > 0.5 && get.attitude(player, target) <= 0) {
                        if (player.hasSkillTag("jueqing", false, target)) return [1, -2];
                        if (!target.hasFriend()) return;
                        const effect1 = Math.max(damage - shouyi.jieyuan(damage), 0);
                        const effect2 = shouyi.fenxin(damage);
                        return [effect1,effect2];
                    }
                },
                player: function (card, player, target) {
                    const func = {
                        filter() {
                            if(!player.hasSkill('sznjl_jieyuan_clear') || !player.sznjl_jieyuan_source) return false;
                            return Math.random() < 0.842 + 0.08 && player.sznjl_jieyuan_source < 1;
                        },
                        shouyi() {
                            let num = 0.5;
                            if(func.filter()) num = [1, 2].randomGet();
                            return num;
                        }
                    }
                    const damage = get.tag(card, "damage");
                    if (damage && damage > 0.5 && get.attitude(player, target) <= 0) {
                        return damage + func.shouyi();
                    }
                },
            },
        },
        "_priority": 0,
    },
    sznjl_fenxin: {
        audio:"ext:银竹离火/audio/character/skill:1",  
        trigger: {
            global: ["dying"],
        },
        firstDo: true,
        charlotte: true,
        jianglingSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
            return [];
        },
        async init(player, skill) {
            if(!player.sznjl_fenxin_used) player.sznjl_fenxin_used = 2;
        },
        async onremove(player, skill) {
            delete player.sznjl_fenxin_used;
        },
        filter(event, player, name) {
            return Math.random() < 0.892 + 0.08 && player.sznjl_fenxin_used > 0;
        },
        async cost(event, trigger, player) {
            const prompt = setColor('〖焚心〗：是否选择随机摸三至五张牌并随机回复一至两点体力(每回合限2次)？');
            const result = await player.chooseBool(prompt).set('ai', () => {
                return true;
            }).forResult();
            if (result.bool) {
                player.sznjl_fenxin_used--;
                player.when({ global:["phaseBegin","phaseEnd"] }).filter((event2, player2, name2) => {
                    return true;
                }).step(async (event2, trigger2, player2) => {
                    player2.sznjl_fenxin_used = 2
                    await player2.removeSkill(event2.name);
                });
                event.result = { bool: true };
            }
        },
        async content(event, trigger, player) {
            const num = [3, 4, 5].randomGet();
            await player.draw(num);
            const setnum = [1, 2].randomGet();
            player.recover(setnum);
        },
        ai: {
            threaten: 3,
        },
        "_priority": 0,
    },
    //将灵：年兽
    sznjl_fange: {
        audio:"ext:银竹离火/audio/character/skill:1",  
        trigger: {
            player:["damageEnd"],
        },
        firstDo: true,
        charlotte: true,
        jianglingSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
            return [];
        },
        async init(player, skill) {

        },
        async onremove(player, skill) {

        },
        filter(event, player, name) {
            return Math.random() < 0.902 + 0.08 && event.source && event.num && event.num > 0;
        },
        async cost(event, trigger, player) {
            const source = trigger.source;
            const cards = source.getGainableCards(player, "hej");
            const setnum = cards.slice(0, 2).length;
            const prompt = setColor('〖反戈〗：是否选择摸两张牌然后获得' + get.translation(source) + '至多' + get.cnNumber(setnum) + '张牌，再对其随机造成一至两点伤害？');
            const result = await player.chooseBool(prompt).set('ai', () => {
                return get.attitude(player, source) < 2;
            }).forResult();
            if (result.bool) {
                event.result = { 
                    bool: true, 
                    targets: [source], //log日志
                    cost_data: source,
                };
            }
        },
        async content(event, trigger, player) {
            const source = event.cost_data;
            await player.draw(2);
            const cards = source.getGainableCards(player, "hej");
            if(cards && cards.length > 0) {
                await player.gainPlayerCard(source, 'hej', true, [1, Math.min(2, cards.length)]);
            }
            const num = [1, 2].randomGet();
            await source.damage(num, 'nocard', player);
        },
        ai: {
            threaten: 3,
            maixie: true,
            maixie_hp: true,
            skillTagFilter: function (player, tag, arg) {
                switch (tag) {
                    case "maixie": return true;
                    case "maixie_hp": return true;
                    default: return false;
                }
            },
            effect: {
                target: function (card, player, target) {
                    if (get.attitude(player, target) > 0) return;
                    if (!target.hasFriend()) return;
                    if (player.hasSkillTag("jueqing", false, target)) return [1, -2];
                    function getshouyi() {//1.摸牌，2.获得牌，3.造成伤害
                        let num1 = 0 ,num2 = 0, num3 = 0;
                        if(Math.random() < 0.902 + 0.08) {
                            num1 = 2;
                            const cards = player.getGainableCards(target, "hej");
                            if(cards && cards.length > 0) {
                                num2 = Math.min(2, cards.length);
                            }
                            num3 = [1, 2].randomGet();
                        } else {
                            num1 = 0.5;
                        }
                        return num1 + num2 + num3;
                    }
                    const damage = get.tag(card, "damage");
                    if (damage && getAliveNum(target, damage) > 0) {
                        return [1, getshouyi()];
                    }
                },
            }
        },
        "_priority": 0,
    },
    sznjl_xunlie: {
        audio:"ext:银竹离火/audio/character/skill:1",  
        trigger: {
            global: "phaseEnd",
        },
        firstDo: true,
        charlotte: true,
        jianglingSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
            return [];
        },
        async init(player, skill) {
            if(!player.sznjl_xunlie_roundcount) player.sznjl_xunlie_roundcount = 0;
        },
        async onremove(player, skill) {
            delete player.sznjl_xunlie_roundcount;
        },
        filter(event, player, name) {
            return Math.random() < 0.952 + 0.08 && player.sznjl_xunlie_roundcount < 3;
        },
        async cost(event, trigger, player) {
            const target = trigger.player;
            const list = [
                setColor("〖选项一〗：令" + get.translation(target) + "回复一点体力并摸两张牌。"),
                setColor("〖选项二〗：对" + get.translation(target) + "造成一点伤害并随机弃置其两张牌。"),
            ];
            const prompt = setColor("〖寻猎〗");
            const chooseButton = await player.chooseButton([prompt,
                [list.map((item, i) => {return [i, item];}),"textbutton",],
            ]).set("filterButton", function (button) {
                if (button.link === 0) {
                    return true;
                } else if (button.link === 1) {
                    return true;
                }
            }).set("selectButton", 1).set("ai", function (button) {
                function getValueLinks() {
                    const attitude = get.attitude(player, target);
                    if (attitude >= 2) {
                        if (get.recoverEffect(target,player,player) > 0) {
                            return 0;
                        } else {
                            return -1;
                        }
                    } else {
                        if(get.damageEffect(target, player, player, "damage") > 0) {
                            return 1;
                        } else {
                            return -1;
                        }
                    }
                }
                if (getValueLinks() === -1) return false;
                switch (button.link) {
                    case 0:
                        return getValueLinks() === 0;
                    case 1:
                        return getValueLinks() === 1;
                }
            }).forResult();
            if (chooseButton.bool) {
                event.result = {
                    bool: true,
                    targets: [target], //log日志
                    cost_data: {
                        target: target,
                        choices: chooseButton.links
                    },
                };
            }
        },
        async content(event, trigger, player) {
            const {target, choices} = event.cost_data;
            if (choices.includes(0)) {
                player.sznjl_xunlie_roundcount ++;
                await target.recover();
                await target.draw(2);
            } else if (choices.includes(1)) {
                player.sznjl_xunlie_roundcount ++;
                await target.damage(1, 'nocard', player);
                const cards = target.getDiscardableCards(player, 'he');
                if(cards && cards.length > 0) {
                    const chooseCards = cards.randomGets(Math.min(2, cards.length));
                    const next = target.discard(chooseCards);
                    next.discarder = player;
                }
            }
            player.when({ global:["roundStart"] }).filter((event2, player2, name2) => {
                return true;
            }).step(async (event2, trigger2, player2) => {
                player2.sznjl_xunlie_roundcount = 0;
                await player2.removeSkill(event2.name);
            });
        },
        ai: {
            threaten: 3,
        },
        "_priority": 0,
    },
    //将灵：司马一一
    sznjl_yizuo: {
        audio:"ext:银竹离火/audio/character/skill:1",  
        trigger: {
            player:["phaseZhunbeiBegin"],
        },
        firstDo: true,
        charlotte: true,
        jianglingSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
            return [];
        },
        async init(player, skill) {

        },
        async onremove(player, skill) {

        },
        filter(event, player, name) {
            const targets = game.filterPlayer(o => o.isIn() && o!= player);
            return Math.random() < 0.842 + 0.08 && targets.length > 0;
        },
        async cost(event, trigger, player) {
            const targets = game.filterPlayer(o => o.isIn() && o!= player);
            const prompt = setColor('〖懿佐〗：是否选择一名其他角色对其造成随机点数的伤害并获得其若干张牌，总数为6。');
            event.result = await player.chooseTarget(prompt, 1, (card, player, target) => {
                return targets.includes(target);
            }).set('ai', target => {
                const enemies = targets.filter(o => get.attitude(player, o) <= 0).sort((a,b) => {
                    const cards_a = a.getGainableCards(player, 'hej');
                    const cards_b = b.getGainableCards(player, 'hej');
                    if(cards_a && cards_b) return cards_b.length - cards_a.length;
                    return a.hp - b.hp;
                });
                if(enemies.length > 0) return target === enemies[0];
                return false;
            }).forResult();
        },
        async content(event, trigger, player) {
            const target = event.targets[0];
            const damage = [0, 1, 2, 3, 4, 5, 6].randomGet();
            const gainmun = 6 - damage;
            await target.damage(damage, 'nocard', player);
            const cards = target.getGainableCards(player, 'hej');
            if(cards && cards.length > 0 && gainmun > 0) {
                await player.gainPlayerCard(target, 'hej', true, [1, gainmun]);
            }
        },
        ai: {
            threaten: 3,
        },
        "_priority": 0,
    },
    sznjl_zhengwei: {
        audio:"ext:银竹离火/audio/character/skill:1",  
        trigger: {
            global: ["dying"],
        },
        firstDo: true,
        charlotte: true,
        jianglingSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
            return [];
        },
        async init(player, skill) {
            if(!player.sznjl_zhengwei_used) player.sznjl_zhengwei_used = 2;
        },
        async onremove(player, skill) {
            delete player.sznjl_zhengwei_used;
        },
        filter(event, player, name) {
            const bool = Math.random() < 0.892 + 0.08;
            if(!bool) return false;
            return player.sznjl_zhengwei_used > 0;
        },
        async cost(event, trigger, player) {
            const prompt = setColor('〖拯危〗：是否要随机获得二至五张牌，并可令至多两名其他角色各摸等量张牌？');
            const result = await player.chooseBool(prompt).set('ai', () => {
                return true;
            }).forResult();
            if(!result.bool) return;
            const map = { drawNum: 0, targets: [] };
            const drawNum = [2, 3, 4, 5].randomGet();
            map.drawNum = drawNum;
            const targets = game.filterPlayer(o => o.isIn() && o!= player);
            if(targets.length > 0) {
                const chooseNum = Math.min(targets.length, 2);
                const setprompt = setColor('〖拯危〗：是否令至多'+ get.cnNumber(chooseNum) + '名其他角色各摸等量张牌？');
                const resultTarget = await player.chooseTarget(setprompt, [1, chooseNum], (card, player, target) => {
                    return targets.includes(target);
                }).set('ai', target => {
                    return get.attitude(player, target) > 0;
                }).forResult();
                if (resultTarget.bool) {
                    map.targets = resultTarget.targets;
                }
            }
            if(map.drawNum > 0) {
                player.sznjl_zhengwei_used --;
                player.when({ global:["phaseBegin","phaseEnd"] }).filter((event2, player2, name2) => {
                    return true;
                }).step(async (event2, trigger2, player2) => {
                    player2.sznjl_zhengwei_used = 2
                    await player2.removeSkill(event2.name);
                });
                event.result = { 
                    bool: true, 
                    targets: map.targets, //log日志
                    cost_data: map,
                };
            }
        },
        async content(event, trigger, player) {
            const {drawNum, targets} = event.cost_data;
            if(drawNum && drawNum > 0 && Array.isArray(targets)) {
                await player.draw(drawNum);
                if(targets.length > 0) {
                    for(const target of targets) {
                        await target.draw(drawNum);
                    }
                }
            }
        },
        ai: {
            threaten: 3,
        },
        "_priority": 0,
    },
    //将灵：伍六七
    sznjl_feijian: {
        audio:"ext:银竹离火/audio/character/skill:1",  
        trigger: {

        },
        firstDo: true,
        charlotte: true,
        jianglingSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
            return [];
        },
        async init(player, skill) {

        },
        async onremove(player, skill) {

        },
        filter(event, player) {

        },
        async cost(event, trigger, player) {

        },
        async content(event, trigger, player) {

        },
        ai: {
            threaten: 3,
            effect: {
                target: function (card, player, target) {

                },
                player: function (card, player, target) {

                },
            },
        },
        "_priority": 0,
    },
    sznjl_xuefa: {
        audio:"ext:银竹离火/audio/character/skill:1",  
        trigger: {

        },
        firstDo: true,
        charlotte: true,
        jianglingSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
            return [];
        },
        async init(player, skill) {

        },
        async onremove(player, skill) {

        },
        filter(event, player) {

        },
        async cost(event, trigger, player) {

        },
        async content(event, trigger, player) {

        },
        ai: {
            threaten: 3,
            effect: {
                target: function (card, player, target) {

                },
                player: function (card, player, target) {

                },
            },
        },
        "_priority": 0,
    },
    //将灵：小杀
    sznjl_guisha: {
        audio:"ext:银竹离火/audio/character/skill:1",
        trigger: {
            player: ["phaseUseBegin"],
        },
        firstDo: true,
        charlotte: true,
        jianglingSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
            return [];
        },
        async init(player, skill) {
            if(!player.sznjl_guisha) player.sznjl_guisha = 0;
        },
        async onremove(player, skill) {
            if(player.hasSkill('sznjl_guisha_sha',null,null,false)) player.removeSkill('sznjl_guisha_sha');
            delete player.sznjl_guisha;
        },
        filter(event, player, name) {
            return Math.random() < 0.892 + 0.08;
        },
        check() {
            return true;
        },
        async content(event, trigger, player) {
            const num = [2, 3, 4].randomGet();
            await player.specifyCards('basic', num);
            player.sznjl_guisha = num;
            player.addTempSkill('sznjl_guisha_sha', {player: "phaseUseEnd"});
            player.markSkill('sznjl_guisha_sha');
        },
        ai: {
            threaten: 3,
        },
        subSkill: {
            sha: {
                mark: true,
                marktext: "<font color= #FF2400>瑰杀</font>",
                async init(player, skill) {
                    if(!player.sznjl_guisha) player.sznjl_guisha = 0;
                },
                onremove: function (player, skill) {
                    if(!player.sznjl_guisha) player.sznjl_guisha = 0;
                    player.sznjl_guisha = 0;
                    player.unmarkSkill('sznjl_guisha_sha');
                },
                mod: {
                    cardUsable(card, player, num) {
                        if (!player.hasSkill('sznjl_guisha') || !player.isPhaseUsing() || !card || card.name !== "sha") return;
                        return num + player.sznjl_guisha || 0;
                    },
                },
                intro: {
                    name: "<font color= #FF2400>瑰杀</font>",
                    onunmark: true,
                    mark: function(dialog, storage, player) {
                        if(player.isPhaseUsing() && player.sznjl_guisha && player.sznjl_guisha > 0) {
                            let result = "瑰杀：杀的次数增加" + player.sznjl_guisha + "。";
                            dialog.addText(result);
                        } else {
                            dialog.addText("技能无效！");
                        }
                    },
                    markcount: function(storage, player) {
                        return player.sznjl_guisha || 0;
                    },
                },
                trigger: {
                    player:["useCard"],
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                jianglingSkill: true,
                categories(skill, player) {
                    if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
                    return [];
                },
                filter(event, player, name) {
                    return event.card && event.card.name ==='sha' && player.countUsed('sha') <= 3;
                },
                async content(event, trigger, player) {
                    const shaUsedcount = player.getHistory("useCard",function(evt){
                        return evt.card && evt.card.name === 'sha' ;
                    });
                    if(shaUsedcount.length > 0) {
                        player.logSkill('sznjl_guisha');
                        await player.draw(shaUsedcount.length);
                    }
                },
                ai: {
                    unequip_ai: true,
                    skillTagFilter: function (player, tag, arg) {
                        switch (tag) {
                            case "unequip_ai": return true;
                            default: return false;
                        }
                    },
                    effect: {
                        player: function (card, player, target) {
                            if (card.name === 'sha' && get.attitude(player, target) < 2) {
                                const shaUsedcount = player.getHistory("useCard",function(evt){
                                    return evt.card && evt.card.name === 'sha' ;
                                });
                                return [1, 1 + shaUsedcount.length]
                            }
                        }
                    },
                },
                sub: true,
                sourceSkill: "sznjl_guisha",
                "_priority": Infinity,
            },
        },
        "_priority": 0,
    },
    sznjl_shuli: {
        audio:"ext:银竹离火/audio/character/skill:1",  
        trigger: {
            player: ["phaseJieshuBegin"],
        },
        firstDo: true,
        charlotte: true,
        jianglingSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
            return [];
        },
        async init(player, skill) {

        },
        async onremove(player, skill) {

        },
        filter(event, player, name) {
            let damage = 0;
            const evts = player.getHistory("sourceDamage",function(evt){
                if(evt.source == player && evt.num && evt.num > 0) {
                    damage += evt.num;
                }
            });
            return Math.random() < 0.942 + 0.08 && damage > 0;
        },
        async cost(event, trigger, player) {
            let damage = 0;
            const evts = player.getHistory("sourceDamage",function(evt){
                if(evt.source == player && evt.num && evt.num > 0) {
                    damage += evt.num;
                }
            });
            //你可以将其中的牌交给任意名角色，每名角色限一次且至多两张
            const map = {};
            const cards = await player.specifyCards('basic', damage);
            if(cards && cards.length > 0) {
                player.addGaintag(cards, "sznjl_shuli");
                let setnum = cards.length;
                while(setnum > 0) {
                    const result = await player.chooseCardTarget({
                        filterCard(card) {
                            return get.itemtype(card) == "card" && card.hasGaintag("sznjl_shuli");
                        },
                        filterTarget(card, player, target) {
                            return !map[target.playerid];
                        },
                        selectCard: [1, 2],
                        prompt: "请选择要分配的卡牌和目标",
                        ai1(card) {
                            if (!ui.selected.cards.length) {
                                return 1;
                            }
                            return 0;
                        },
                        ai2(target) {
                            const player = _status.event.player, card = ui.selected.cards[0];
                            var val = target.getUseValue(card);
                            if (val > 0) {
                                return val * get.attitude(player, target) * 2;
                            }
                            return get.value(card, target) * get.attitude(player, target);
                        },
                    }).forResult();
                    if(result.bool) {
                        const cards = result.cards;
                        player.removeGaintag("sznjl_shuli", cards);
                        const targetid = result.targets[0].playerid;
                        if(!map[targetid]) map[targetid] = cards;
                        setnum -= cards.length;
                    } else {
                        break;
                    }
                }
                event.result = { bool: true, cost_data: map };
            }
        },
        async content(event, trigger, player) {
            const map = event.cost_data;
            for(const target of game.filterPlayer(o => o.isIn())) {
                for(const targetid in map) {
                    if(target.playerid == targetid) {
                        const cards = map[targetid];
                        if(cards && cards.length > 0) {
                            player.line(target, "fire");
                            await player.give(cards, target);
                        }
                    }
                }
            }
            player.removeGaintag("sznjl_shuli");
        },
        ai: {
            threaten: 3,
        },
        "_priority": 0,
    },
    //将灵：小闪
    sznjl_shanpo: {
        audio:"ext:银竹离火/audio/character/skill:1",  
        trigger: {
            global: ['useCard','respond']
        },
        firstDo: true,
        charlotte: true,
        popup: false,
        jianglingSkill: true,
        usable: 2,
        categories(skill, player) {
            if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
            return [];
        },
        async init(player, skill) {

        },
        async onremove(player, skill) {

        },
        filter(event, player, name) {
            const card = event.card;
            const key = card && card.name === 'shan';
            return Math.random() < 0.892 + 0.08 && key;
        },
        async cost(event, trigger, player) {
            const target = trigger.player;
            const Tcards = target.getDiscardableCards(player, 'he');
            const shanCards = trigger.cards;
            let prompt = setColor('〖闪魄〗：');
            if(target == player) {
                let text1 ='是否摸随机摸一至三张牌张牌', text2 ='';
                if(shanCards && shanCards.length > 0) {
                    const fanyi = shanCards.map(c => get.translation(c)).join('、');
                    text2 = setColor('然后获得' + fanyi);
                }
                prompt += text1 + text2 + '？';
            } else {
                if(!Tcards.length && !shanCards.length) return;
                let text1 ='', text2 = '';
                if(Tcards && Tcards.length > 0) {
                    const setnum = Math.min(3, Tcards.length);
                    text1 = setColor('是否弃置' + get.translation(target) + '至多' + get.cnNumber(setnum) + '张牌,');
                }
                if(shanCards && shanCards.length > 0) {
                    const fanyi = shanCards.map(c => get.translation(c)).join('、');
                    text2 = setColor('然后获得' + fanyi);
                }
                prompt += text1 + text2 + '？';
            }
            const result = await player.chooseBool(prompt).set('ai', () => {
                if(target == player) {
                    return true;
                } else {
                    return get.attitude(player, target) < 2;
                }
            }).forResult();
            if (result.bool) {
                event.result = { bool: true };
            }
        },
        async content(event, trigger, player) {
            const cards = trigger.cards;
            if(trigger.player == player) {
                const num = [1, 2, 3].randomGet();
                await player.draw(num);
                if(cards && cards.length > 0) {
                    await player.gain(cards,'gain2');
                }
            } else {
                const Tcards = trigger.player.getDiscardableCards(player, 'he');
                if(Tcards && Tcards.length > 0) {
                    const setnum = Math.min(3, Tcards.length);
                    await player.discardPlayerCard(trigger.player, 'he', true, [1, setnum]);
                }
                if(cards && cards.length > 0) {
                    await player.gain(cards,'gain2');
                }
            }
        },
        ai: {
            threaten: 3,
        },
        "_priority": 0,
    },
    sznjl_tanhua: {
        audio:"ext:银竹离火/audio/character/skill:1",  
        trigger: {
            player: ["phaseUseBegin"],
        },
        firstDo: true,
        charlotte: true,
        jianglingSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
            return [];
        },
        async init(player, skill) {

        },
        async onremove(player, skill) {

        },
        filter(event, player, name) {
            const cards = player.getCards('hes').filter(c => c.name === 'shan');
            return Math.random() < 0.892 + 0.08 && cards.length > 0;
        },
        async cost(event, trigger, player) {
            const map = {cards: [], targets: []};
            const cards = player.getCards('hes').filter(c => c.name === 'shan');
            const setnum = Math.min(4, cards.length);
            const shans = player.getCardsform_new('discardPile').filter(c => c.name === 'shan');
            const enemies = game.filterPlayer(o => o.isIn() && o != player && get.attitude(player, o) < 2);
            const prompt = setColor('〖昙花〗：是否弃置至多' + get.cnNumber(setnum) + '张〖闪〗并摸双倍张牌？');
            const result = await player.chooseCard(prompt, 'hes', [1,setnum], function(card) {
                return cards.includes(card);
            }).set('ai', function(card) {
                if (cards.length <= 1) {
                    let cankilldie = [];
                    if (!enemies || enemies.length == 0) return false;
                    for (const enemy of enemies) {
                        const damage = shans.length  + 1;
                        if (getAliveNum(enemy, damage) <= 0) {
                            cankilldie.push(enemy);
                            break;
                        }
                    }
                    if (cankilldie.length > 0) {
                        return 1;
                    } else {
                        return false;
                    }
                } else {
                    if (ui.selected.cards.length < cards.length -1) return 1;
                    return 0;
                }
            }).forResult();
            if (result.bool) {
                map.cards.push(...result.cards);
                const targets = game.filterPlayer(o => o.isIn() && o != player);
                if(targets.length > 0) {
                    const Targetprompt = setColor('〖昙花〗：是否选择一名其他角色对其造成X点伤害(X为弃牌堆中〖闪〗的数量且至多为8)？');
                    const Targetresult = await player.chooseTarget(Targetprompt, 1, (card, player, target) => {
                        return targets.includes(target);
                    }).set('ai', target => {
                        return get.attitude(player, target) < 2;
                    }).forResult();
                    if(Targetresult.bool) {
                        map.targets.push(Targetresult.targets[0]);
                    }
                }
                event.result = { bool: true, cost_data: map };
            }
        },
        async content(event, trigger, player) {
            const { targets, cards } = event.cost_data;
            if(cards && cards.length > 0) {
                await player.discard(cards);
                await player.draw(cards.length * 2);
            }
            if(targets.length) {
                const target = targets[0];
                const shans = player.getCardsform_new('discardPile').filter(c => c.name === 'shan');
                const damage = Math.min(8, shans.length);
                if(damage > 0) {
                    await target.damage(damage, 'nocard', player);
                }
            }
        },
        ai: {
            threaten: 3,
        },
        "_priority": 0,
    },
    //将灵：张琪瑛
    sznjl_falu: {
        audio:"ext:银竹离火/audio/character/skill:1", 
        trigger: {
            player:["phaseJieshuBegin"],
        },
        firstDo: true,
        charlotte: true,
        jianglingSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
            return [];
        },
        async init(player, skill) {

        },
        async onremove(player, skill) {

        },
        filter(event, player) {
            return Math.random() < 0.892 + 0.08;
        },
        async cost(event, trigger, player) {
            const map = {cards: [], recover: 0, targets: []}, cards = [], suits = new Set();
            const Pilecards = player.getCardsform_new('cardPile');
            for(const card of Pilecards) {
                const suit = get.suit(card);
                if(suits.has(suit)) continue;
                if(cards.includes(card)) continue;
                suits.add(suit);
                cards.push(card);
            }
            if(cards.length > 0) {
                map.cards = cards;
                let checkNumber = false;
                const numbers = new Set();
                for(const card of cards) {
                    const number = get.number(card);
                    if (numbers.has(number)) {
                        checkNumber = true;
                        break;
                    }
                    numbers.add(number);
                }
                if(checkNumber) {
                    map.recover = 1;
                    const targets = game.filterPlayer(o => o.isIn() && o != player);
                    if(targets.length > 0) {
                        const chooseNum = Math.min(2, targets.length);
                        const prompt = setColor('〖法箓〗：是否选至多'+ get.cnNumber(chooseNum) +'名其他角色，对其各随机造成一至两点伤害？');
                        const result = await player.chooseTarget(prompt, [1, chooseNum], (card, player, target) => {
                            return targets.includes(target);
                        }).set('ai', target => {
                            return get.damageEffect(target, player, player, "damage");
                        }).forResult();
                        if (result.bool) {
                            map.targets.push(...result.targets);
                        }
                    }
                }
            }
            if(map.cards.length > 0) {
                event.result = {
                    bool: true,
                    targets: map.targets, //log日志
                    cost_data: map,
                };
            }
        },
        async content(event, trigger, player) {
            const {cards, recover, targets} = event.cost_data;
            if(cards && cards.length > 0) {
                await player.gain(cards, 'gain2');
                if(recover && recover > 0) {
                    await player.recover(recover);
                }
                if(targets && targets.length > 0) {
                    for(const target of targets) {
                        const damage = [1, 2].randomGet();
                        await target.damage(damage, 'nocard', player);
                    }
                }
            }
        },
        ai: {
            threaten: 3,
        },
        "_priority": 0,
    },
    sznjl_dianhua: {
        audio:"ext:银竹离火/audio/character/skill:1", 
        trigger: {
            player:["phaseZhunbeiBegin"],
        },
        firstDo: true,
        charlotte: true,
        jianglingSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
            return [];
        },
        async init(player, skill) {

        },
        async onremove(player, skill) {
            if(player.hasSkill('sznjl_dianhua_damage',null,null,false)) player.removeSkill('sznjl_dianhua_damage');
        },
        filter(event, player) {
            const pilecards = ui.cardPile.childNodes;
            if(pilecards.length <= 0) return false;
            return Math.random() < 0.892 + 0.08;
        },
        async cost(event, trigger, player) {
            const setnum = Math.min(4, ui.cardPile.childNodes.length);
            if(setnum <= 0) return;
            const prompt = setColor('〖点化〗：是否要观看牌堆顶至多'+ get.cnNumber(setnum) +'张牌，并以任意顺序放回牌堆顶：然后本回合造成属性伤害后，摸两张牌(本回合限2次)？');
            const result = await player.chooseBool(prompt).set('ai', () => {
                return true;
            }).forResult();
            if (!result.bool) return;
            const topcards = get.cards(setnum);
            await game.cardsGotoOrdering(topcards);
            const lists = [setColor("〖点化〗：请以任意顺序放回〖牌堆顶〗！"),topcards];
            const Moveresult = await player.chooseToMove(setColor("〖法箓〗"),true).set("list", [lists]).set("filterMove", (from, to, moved) => {
                return true;
            }).set('filterOk', (moved) => {
                return true;
            }).set("processAI", (list) => {
                const cards = list[0][1];
                const judges = _status.currentPhase.getCards('j');
                if (judges && judges.length) {
                    const cheats = player.changeJudgesResult(judges,cards,false);//令判定牌失效的卡牌
                    const 排序剩余卡片= cards.filter(card => !cheats.includes(card)).sort((a, b) => get.value(b, player) - get.value(a, player));
                    return [cheats.concat(排序剩余卡片)];
                } else {
                    const sorted = cards.sort((a, b) => get.value(b, player) - get.value(a, player));
                    return [sorted];
                }
            }).set('forced', true).forResult();
            if (Moveresult.bool) {
                const cards = Moveresult.moved[0];
                if (cards.length > 0) {
                    event.result = {
                        bool: true,
                        cost_data: Moveresult.moved[0],
                    };
                }
            }
        },
        async content(event, trigger, player) {
            const cards = event.cost_data;
            if(cards && cards.length > 0) {
                await player.chooseCardsToPile(cards,'top');
                if(!player.hasSkill('sznjl_dianhua_damage')) {
                    player.addTempSkill('sznjl_dianhua_damage');
                }
            }
        },
        ai: {
            threaten: 3,
        },
        subSkill: {
            damage: {
                trigger: {
                    source: ["damageEnd"]
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                jianglingSkill: true,
                categories(skill, player) {
                    if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
                    return [];
                },
                usable: 2,
                async init(player, skill) {

                },
                filter(event, player, name) {
                    return player.hasSkill('sznjl_dianhua') && event.hasNature("linked") && event.num > 0;
                },
                async content(event, trigger, player) {
                    player.logSkill('sznjl_dianhua');
                    await player.draw(2)
                },
                ai: {
                    effect: {
                        player: function (card, player, target) {
                            if (get.tag(card, "damage") && get.attitude(player, target) < 2) return [1, 2];
                        }
                    },
                },
                sub: true,
                sourceSkill: "sznjl_dianhua",
                "_priority": Infinity,
            },
        },
        "_priority": 0,
    },
    sznjl_zhenyi: {
        audio:"ext:银竹离火/audio/character/skill:1", 
        trigger: {
            source:["damageBegin4"],
            player:["damageBegin4"],
        },
        firstDo: true,
        charlotte: true,
        jianglingSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.jianglingSkill) return ['将灵技'];
            return [];
        },
        async init(player, skill) {
            if(!player.sznjl_zhenyi_source) player.sznjl_zhenyi_source = 0;
            if(!player.sznjl_zhenyi_player) player.sznjl_zhenyi_player = 0;
        },
        async onremove(player, skill) {
            delete player.sznjl_zhenyi_source;
            delete player.sznjl_zhenyi_player;
        },
        filter(event, player) {
            const bool = Math.random() < 0.842 + 0.08;
            if(!bool) return false;
            if(!event.num || event.num <= 0) return false;
            if(!event.source || !event.player) return false;
            const key1 = event.source === player && event.player !== player;
            const key2 = event.player === player && event.source !== player;
            if(key1) return player.sznjl_zhenyi_source < 2;
            if(key2) return player.sznjl_zhenyi_player < 2;
            return false;
        },
        async cost(event, trigger, player) {
            const key1 = trigger.source === player && trigger.player !== player;
            const prompt1 = setColor('〖真仪〗：是否令此伤害增加一点，然后随机获得'+ get.translation(trigger.player)+'至多一张牌？');
            const key2 = trigger.player === player && trigger.source !== player;
            const prompt2 = setColor('〖真仪〗：是否防止此伤害，然后随机弃置'+ get.translation(trigger.source)+'至多两张牌？');
            if(!key1 && !key2) return;
            const prompt = key1? prompt1 : prompt2;
            const result = await player.chooseBool(prompt).set('ai', () => {
                if(key1) {
                    return get.damageEffect(trigger.player, player, player, "damage");
                } else if (key2) {
                    return get.attitude(player, trigger.source) < 2;
                }
                return false;
            }).forResult();
            if (result.bool) {
                const str = key1 ? '增加' : (key2 ? '防止' : '');
                if(key1) player.sznjl_zhenyi_source ++;
                if(key2) player.sznjl_zhenyi_player ++;
                player.when({ global:["phaseBegin","phaseEnd"] }).filter((event2, player2, name2) => {
                    return true;
                }).step(async (event2, trigger2, player2) => {
                    player2.sznjl_zhenyi_source = 0;
                    player2.sznjl_zhenyi_player = 0;
                    await player2.removeSkill(event2.name);
                });
                event.result = {
                    bool: true,
                    targets: key1 ? [trigger.player] : (key2 ? [trigger.source] : []),
                    cost_data: {
                        str: str,
                        targets: key1 ? [trigger.player] : (key2 ? [trigger.source] : []),
                    }
                };
            }
        },
        async content(event, trigger, player) {
            const {str, targets} = event.cost_data;
            if(str && str !== '' && targets && targets.length > 0) {
                switch(str) {
                    case '增加':
                        trigger.num ++;
                        game.log(player, '对',trigger.player,'造成的伤害增加了一点。');
                        const gaincards = trigger.player.getGainableCards(player, 'he');
                        if(gaincards.length > 0) {
                            const gaincard = gaincards.randomGet();
                            await player.gain(gaincard,trigger.player,'giveAuto','bySelf');
                            game.log(player, '从',trigger.player, '获得了一张牌。');
                        }
                        break;
                    case '防止':
                        trigger.cancel();
                        game.log(player, '防止了', trigger.source ,'对', player, '即将造成的伤害。');
                        const discards = trigger.source.getDiscardableCards(player, 'he');
                        if(discards && discards.length > 0) {
                            const chooseCards = discards.randomGets(Math.min(2, discards.length));
                            const next = trigger.source.discard(chooseCards);
                            next.discarder = player;
                        }
                        break;
                    default:
                        break;
                }
            }
        },
        ai: {
            threaten: 3,
            maixie: true,
            maixie_hp: true,
            skillTagFilter: function (player, tag, arg) {
                switch (tag) {
                    case "maixie": return true;
                    case "maixie_hp": return true;
                    default: return false;
                }
            },
            effect: {
                target: function (card, player, target) {
                    if (get.attitude(player, target) > 0) return;
                    if (player.hasSkillTag("jueqing", false, target)) return [1, -2];
                    if (!target.hasFriend()) return;
                    function filter() {
                        const bool = Math.random() < 0.842 + 0.08;
                        if(!bool || !player || player === target) return false;
                        return target.sznjl_zhenyi_player < 2;
                    }
                    if(filter() && get.tag(card, "damage") && getAliveNum(target,get.tag(card, "damage")) > 0) {
                        const discards = player.getDiscardableCards(target, 'he');
                        const setnum = Math.min(2, discards.length);
                        return [0, setnum];
                    }
                },
                player: function (card, player, target) {
                    if (get.attitude(player, target) > 0) return;
                    if (player.hasSkillTag("jueqing", false, target)) return [1, -2];
                    function filter() {
                        const bool = Math.random() < 0.842 + 0.08;
                        if(!bool || !target || player === target) return false;
                        return player.sznjl_zhenyi_source < 2;
                    }
                    if(filter() && get.tag(card, "damage")) {
                        const gaincards = target.getGainableCards(player, 'he');
                        const setnum = Math.min(1, gaincards.length);
                        return [2, setnum];
                    }
                },
            },
        },
        "_priority": 0,
    },
};
const setSznJLSkills = async () => {
    const skills = {...jianglingSkills};
    for (const name in skills) {
        //if (!skills[name]["nopop"]) skills[name]["nopop"] = true;已废除，写在了添加将灵事件上。
        if (!skills[name]["cardSkill"]) skills[name]["cardSkill"] = true;//不能算作人物技能
        const subSkill = skills[name]["subSkill"];
        if(subSkill) {
            for(const subName in subSkill) {
                if(!subSkill[subName]["cardSkill"]) subSkill[subName]["cardSkill"] = true;
            }
        }
    }
    return skills;
};
const jlSkills = await setSznJLSkills();
const TAF_jianglingSkills = { ...markSkills, ...jlSkills };
export {
    jlSkills,
    TAF_jianglingSkills as default
};