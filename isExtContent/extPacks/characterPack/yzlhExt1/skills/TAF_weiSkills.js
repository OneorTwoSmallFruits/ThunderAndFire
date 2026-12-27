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
export const TAF_weiSkills = {
    //曹丕
    thunderfangzhu:{
        audio:"ext:银竹离火/audio/character/skill:2",
        mark:true,
        marktext:"<font color= #0088CC>放逐</font>",
        intro:{
            content: function (storage, player) {
                const fanyi = {
                    thunderFZ01 : '逐①',
                    thunderFZ02 : '逐②',
                    thunderFZ03 : '逐③',
                    thunderFZ04 : '逐④',
                }
                const skills = player.FZlists;
                let str = '放逐可选项：无';
                if(!skills || skills.length == 0) return str;
                str = '放逐可选项：' + skills.map(skill => fanyi[skill] || skill).join('、');
                return str;
            },
            markcount:function(storage, player) {
                const num = player.FZlists?.length || 0;
                return num;
            },
            onunmark:true,
            name:"<font color= #0088CC>放逐</font>",
        },
        trigger:{
            player:"damageEnd",
        },
        locked:false,
        direct:true,
        async init(player, skill) {
            if(!player.FZlists) player.FZlists = ['thunderFZ01','thunderFZ02','thunderFZ03','thunderFZ04'];
            if(!player.resetFZ) {
                player.resetFZ = function () {
                    player.FZlists = ['thunderFZ01','thunderFZ02','thunderFZ03','thunderFZ04'];
                };
            }
            if(!player.getUseFZ) {
                player.getUseFZ = function (target) {
                    let getlist = [];
                    const lists = player.FZlists;
                    if (!lists || !lists.length) return getlist;
                    for(const skill of lists){
                        if(!target.hasSkill(skill,null,null,false) && !getlist.includes(skill)){
                            getlist.push(skill);
                        }
                    }
                    return getlist;
                };
            }
            player.update();
        },
        filter:function (event, player) {
            const targets = game.filterPlayer(function(current) {
                return current != player && current.isAlive() && player.getUseFZ(current).length  > 0;
            });
            if (!event.source) return false;
            return targets.length > 0 && event.num > 0;
        },
        async content(event, trigger, player) {
            const list = [
                setColor("〖逐①〗：横置且无法解除，无法使用和打出黑色牌，失去后") + get.translation(player) + "获得之。",
                setColor("〖逐②〗：手牌数不可多于体力值上限数+2，且无法对") + get.translation(player) + "使用伤害牌。",
                setColor("〖逐③〗：回合开始时，随机禁用其半数技能（向上取整）。"),
                setColor("〖逐④〗：将武将牌翻面，并摸已损失体力值数张牌。"),
            ];
            let count = trigger.num || 1;
            while (count > 0) {
                count--;
                const result = await player.chooseTarget(get.prompt('thunderfangzhu'), function (card, player, target) {
                    const targets = game.filterPlayer(function(current) {
                        return current != player && current.isAlive() && player.getUseFZ(current).length  > 0;
                    });
                    return targets.includes(target);
                }).set('ai', function (target) {
                    const targets = game.filterPlayer(function(current) {
                        return current != player && current.isAlive() && player.getUseFZ(current).length  > 0;
                    });
                    const enemys = targets.filter(o => get.attitude(player, o) < 2);
                    const friends = targets.filter(o => 
                        get.attitude(player, o) >= 2 && o.isTurnedOver() && 
                        (!o.hasSkillTag('noTurnover', false, player) || !o.hasSkillTag('noturn', false, player)) && 
                        !o.hasSkill('thunderFZ04',null,null,false) && player.FZlists.includes('thunderFZ04')
                    );
                    if (friends && friends.length > 0) {
                        const sortedfriends = friends.sort((a, b) => {
                            if (a.hp !== b.hp) return a.hp - b.hp;
                            return a.countCards('h') - b.countCards('h');
                        });
                        return target == sortedfriends[0];
                    }
                    const nowtarget = _status.currentPhase;
                    if (targets.includes(nowtarget) && get.attitude(player, nowtarget) < 2) return target === nowtarget;
                    if (enemys && enemys.length > 0) {
                        const sortedenemys = enemys.sort((a, b) => {
                            if (b.countCards('h') != a.countCards('h')) return b.countCards('h') - a.countCards('h');
                            return a.hp - b.hp;
                        });
                        return target === sortedenemys[0];
                    }
                    return false;
                }).forResult();
                if (result.bool) {
                    const target = result.targets[0];
                    player.line(target, 'thunder');
                    player.logSkill(event.name,target);
                    let txt = setColor("〖放逐〗：请选择一项执行之！")
                    const chooseButton = await target.chooseButton([txt,
                        [list.map((item, i) => {return [i, item];}),"textbutton",],
                    ]).set("filterButton", function (button) {
                        if (button.link === 0) { //逐①
                            return !target.hasSkill('thunderFZ01',null,null,false) && player.FZlists.includes('thunderFZ01');
                        } else if (button.link === 1) { //逐②
                            return !target.hasSkill('thunderFZ02',null,null,false) && player.FZlists.includes('thunderFZ02');
                        } else if (button.link === 2) {//逐③
                            return !target.hasSkill('thunderFZ03',null,null,false) && player.FZlists.includes('thunderFZ03');
                        } else if (button.link === 3) {//逐④
                            return !target.hasSkill('thunderFZ04',null,null,false) && player.FZlists.includes('thunderFZ04');
                        }
                    }).set("selectButton", 1).set("forced", true).set("ai", function (button) {
                        function getButtonLink() {//获取可选项
                            let linklist = [];
                            if (!target.hasSkill('thunderFZ01',null,null,false) && player.FZlists.includes('thunderFZ01')) linklist.push(0);
                            if (!target.hasSkill('thunderFZ02',null,null,false) && player.FZlists.includes('thunderFZ02')) linklist.push(1);
                            if (!target.hasSkill('thunderFZ03',null,null,false) && player.FZlists.includes('thunderFZ03')) linklist.push(2);
                            if (!target.hasSkill('thunderFZ04',null,null,false) && player.FZlists.includes('thunderFZ04')) linklist.push(3);
                            return linklist;
                        };
                        function getValueNum() {//公平站在目标角度获取最优选项
                            const linklist = getButtonLink();
                            if (linklist.includes(3)) {
                                if (target.isTurnedOver() && (!target.hasSkillTag('noTurnover', false, player) || !target.hasSkillTag('noturn', false, player))) return 3;
                                if (target.getDamagedHp() > 2) return 3;
                            }
                            if (linklist.includes(2)) return 2;
                            if (linklist.includes(1)) return 1;
                            if (linklist.includes(0)) return 0;
                            if (linklist.includes(3)) return 3;
                            return -1;
                        };
                        const Num = getValueNum();
                        if(Num === -1) return;//不执行！
                        switch (button.link) {
                            case 0:
                                if (Num !== 0) return false;
                                if (Num == 0) return true;
                            case 1:
                                if (Num !== 1) return false;
                                if (Num == 1) return true;
                            case 2:
                                if (Num !== 2) return false;
                                if (Num == 2) return true;
                            case 3:
                                if (Num !== 3) return false;
                                if (Num == 3) return true;
                        }
                    }).forResult();
                    if (chooseButton.bool) {
                        const choices = chooseButton.links;
                        if (choices.includes(0)) {
                            player.FZlists = player.FZlists.filter(id => id != "thunderFZ01");
                            target.addSkill("thunderFZ01");
                            if(!player.getStorage("thunderFZ01").includes(player)) {
                                target.line(player, 'thunder');
                                target.markAuto("thunderFZ01", [player]);
                            }
                            target.chat("我选择了〖逐一〗。");
                            game.log(target,'选择了〖逐①〗。');
                        } else if (choices.includes(1)) {
                            player.FZlists = player.FZlists.filter(id => id != "thunderFZ02");
                            target.addSkill("thunderFZ02");
                            if(!player.getStorage("thunderFZ02").includes(player)) {
                                target.line(player, 'thunder');
                                target.markAuto("thunderFZ02", [player]);
                            }
                            target.chat("我选择了〖逐二〗。");
                            game.log(target,'选择了〖逐②〗。');
                        } else if (choices.includes(2)) {
                            player.FZlists = player.FZlists.filter(id => id != "thunderFZ03");
                            target.addSkill("thunderFZ03");
                            target.chat("我选择了〖逐三〗。");
                            game.log(target,'选择了〖逐③〗。');
                        } else if (choices.includes(3)) {
                            player.FZlists = player.FZlists.filter(id => id != "thunderFZ04");
                            target.addSkill("thunderFZ04");
                            target.chat("我选择了〖逐四〗。");
                            game.log(target,'选择了〖逐④〗。');
                        }
                        player.markSkill(event.name);
                        player.update();
                    }
                }
            }
            const skilllists = player.FZlists;
            if (skilllists.length === 0) {
                player.resetFZ();
                player.markSkill(event.name);
                player.update();
            }
        },
        ai:{
            maixie:true,
            "maixie_hp":true,
            expose:0.4,
            threaten: 3,
            skillTagFilter: function (player, tag, arg) {
                switch (tag) {
                    case "maixie": return true;
                    case "maixie_hp": return true;
                    default: return false;
                }
            },
            effect:{
                target:function(card, player, target) {
                    if (get.tag(card, "damage")) {
                        if (player.hasSkillTag("jueqing", false, target)) return [1, -2];
                        if (!target.hasFriend()) return;
                        const targets = game.filterPlayer(function(current) {
                            return current != target && current.isAlive() && target.getUseFZ(current).length  > 0;
                        });
                        if (targets.length == 0) return;
                        const enemys = targets.filter(o => get.attitude(target, o) <= 2);
                        if (enemys.length == 0) return;
                        if (getAliveNum(target, get.tag(card, "damage")) <= 0) return [1, 0];
                        function getValueNum() {
                            let result = [];
                            for(const enemy of enemys) {
                                let count = 0;
                                if (!enemy.hasSkill('thunderFZ01',null,null,false) && target.FZlists.includes('thunderFZ01')) count ++;
                                if (!enemy.hasSkill('thunderFZ02',null,null,false) && target.FZlists.includes('thunderFZ02')) count ++;
                                if (!enemy.hasSkill('thunderFZ03',null,null,false) && target.FZlists.includes('thunderFZ03')) count ++;
                                if (!enemy.hasSkill('thunderFZ04',null,null,false) && target.FZlists.includes('thunderFZ04')) count ++;
                                if (!result.includes(count)) {
                                    result.push(count);
                                }
                            }
                            if (!result || result.length === 0) return 0;
                            if (result.includes(1)) return 4;
                            if (result.includes(2)) return 3;
                            if (result.includes(3)) return 2;
                            if (result.includes(4)) return 1;
                            if (result.includes(0)) return 0;
                            return 0;
                        };
                        return [1, getValueNum()];
                    }
                },
            },
        },
        "_priority": 0,
    },
    thunderFZ01:{
        marktext:"<font color= #0088CC>逐①</font>",
        intro:{
            content: "players",
            onunmark:true,
            name:"<font color= #0088CC>逐①</font>",
        },
        mod:{
            cardEnabled:function(card, player) {
                if (get.color(card) == 'black') return false;
            },
            cardSavable: function(card, player) {
                if (get.color(card) == 'black') return false;
            },
            cardRespondable: function(card, player){
                if (get.color(card) == 'black') return false;
            },
        },
        trigger:{
            player:["phaseBegin","linkBefore","loseEnd",],
            global:["phaseEnd","equipEnd","addJudgeEnd","gainEnd","loseAsyncEnd","addToExpansionEnd"],
        },
        firstDo: true,
        superCharlotte:true,
        charlotte:true,
        nopop: true,
        silent: true,
        direct: true,
        async init(player, skill) {
            if(!player.isLinked()) player.link(true);
            if(!player.thunderFZ01_phaseBegin) player.thunderFZ01_phaseBegin = false;
        },
        filter:function (event, player, name) {
            if (name == 'phaseBegin') {
                player.thunderFZ01_phaseBegin = true;
                return;
            } else if (name == 'linkBefore') {
                return player.isLinked();
            } else if (name == 'phaseEnd') {
                if (event.player === player) {
                    return player.thunderFZ01_phaseBegin;
                }
                return false;
            } else {
                const findtargets = game.filterPlayer(o => player.getStorage('thunderFZ01').includes(o));
                if  (!findtargets || findtargets.length === 0) return false;
                const evt = event.getl(player);
                if (!evt) return false;
                return (evt.hs && evt.hs.length > 0) || (evt.es && evt.es.length > 0);
            }
        },
        async content(event, trigger, player) {
            const Time = event.triggername;
            if (Time == 'linkBefore') {
                trigger.cancel();
                game.log(player, '暂时不可解除横置！');
            } else if (Time == 'phaseEnd') {
                player.thunderFZ01_phaseBegin = false;
                delete player.thunderFZ01_phaseBegin;
                player.removeStorage(event.name);
                player.unmarkSkill(event.name);
                player.removeSkill(event.name);
                player.update();
            } else {
                /*
                const cards = player.getCards('he');
                const blackcards = cards.filter(card => get.color(card) == 'black');
                if (blackcards && blackcards.length > 0) {
                    const findtargets = game.filterPlayer(o => player.getStorage('thunderFZ01').includes(o));
                    if (findtargets && findtargets.length > 0) {
                        const target = findtargets[0];
                        let prompt =  setColor("〖逐①〗：请将手牌区及装备区全部黑色牌，交予") + get.translation(target);
                        const result = await player.chooseCard(prompt, 'he', blackcards.length, function(card) {
                            return get.color(card) == 'black';
                        }).set('ai', function(card) {
                            if (get.color(card) == 'black') {
                                return true;
                            } else {
                                return false;
                            }
                        }).set('forced', true).forResult();
                        if (result.bool) {
                            const cards = result.cards;
                            await player.give(cards, target);
                            game.log(player,'交予', target, cards.length, '张黑色牌。');
                        }
                    }
                }
                    */
                const evt = trigger.getl(player);
                if(evt.hs && evt.hs.length > 0){
                    const blackcards = evt.hs.filter(card => get.color(card) == 'black');
                    if(blackcards && blackcards.length > 0){
                        const findtargets = game.filterPlayer(o => player.getStorage('thunderFZ01').includes(o));
                        if (findtargets && findtargets.length > 0) {
                            const target = findtargets[0];
                            await target.gain(blackcards, "gain2");
                            game.log(target,'获得了', blackcards.length, '张黑色牌。');
                        }
                    }
                }
                if(evt.es && evt.es.length > 0){
                    const blackcards = evt.es.filter(card => get.color(card) == 'black');
                    if(blackcards && blackcards.length > 0){
                        const findtargets = game.filterPlayer(o => player.getStorage('thunderFZ01').includes(o));
                        if (findtargets && findtargets.length > 0) {
                            const target = findtargets[0];
                            await target.gain(blackcards, "gain2");
                            game.log(target,'获得了', blackcards.length, '张黑色牌。');
                        }
                    }
                }
            }
        },
        ai:{
            effect:{
                target:function(card, player, target) {
                    if (get.name(card) == "tiesuo") return "zeroplayertarget";
                },
            },
        },
        "_priority": 0,
    },
    thunderFZ02:{
        marktext:"<font color= #0088CC>逐②</font>",
        intro:{
            content: "players",
            onunmark:true,
            name:"<font color= #0088CC>逐②</font>",
        },
        mod:{
            playerEnabled:function (card, player, target) {
                if (get.tag(card, "damage") > 0) {
                    if (player.getStorage("thunderFZ02").includes(target)) return false;
                }
            },
        },
        trigger:{
            player:["phaseBegin","loseAfter"],
            global:["phaseEnd","equipAfter","addJudgeAfter","gainAfter","loseAsyncAfter","addToExpansionAfter","logSkillBegin","phaseChange","chooseToUseBegin","useCardBegin"],
        },
        firstDo: true,
        superCharlotte:true,
        charlotte:true,
        nopop: true,
        silent: true,
        direct: true,
        async init(player, skill) {
            if(!player.thunderFZ02_phaseBegin) player.thunderFZ02_phaseBegin = false;
        },
        filter:function (event, player, name) {
            if (name == 'phaseBegin') {
                player.thunderFZ02_phaseBegin = true;
                return;
            } else if (name == 'phaseEnd') {
                if (event.player === player) {
                    return player.thunderFZ02_phaseBegin;
                }
                return false;
            } else {
                return player.countCards("h") > player.maxHp + 2;
            }
        },
        async content(event, trigger, player) {
            const Time = event.triggername;
            if (Time == 'phaseEnd') {
                player.thunderFZ02_phaseBegin = false;
                delete player.thunderFZ02_phaseBegin;
                player.removeStorage(event.name);
                player.unmarkSkill(event.name);
                player.removeSkill(event.name);
                player.update();
            } else {
                const num = player.countCards("h") - player.maxHp - 2;
                if (num > 0) {
                    await player.chooseToDiscard(num, 'h', true);
                }
            }
        },
        "_priority": 0,
    },
    thunderFZ03:{
        trigger:{
            player:["phaseBegin"],
            global:["phaseEnd"],
        },
        firstDo: true,
        superCharlotte:true,
        charlotte:true,
        nopop: true,
        silent: true,
        direct: true,
        async init(player, skill) {
            if(!player.thunderFZ03_phaseBegin) player.thunderFZ03_phaseBegin = false;
        },
        filter:function (event, player, name) {
            if (name == 'phaseBegin') {
                return true;
            } else if (name == 'phaseEnd') {
                if (event.player === player) {
                    return player.thunderFZ03_phaseBegin;
                }
                return false;
            }
        },
        async content(event, trigger, player) {
            const Time = event.triggername;
            if (Time == 'phaseBegin') {
                player.thunderFZ03_phaseBegin = true;
                player.addTempSkill("thunderFZ03_fengyin");
            } else if (Time == 'phaseEnd') {
                player.thunderFZ03_phaseBegin = false;
                delete player.thunderFZ03_phaseBegin;
                player.removeSkill(event.name);
                player.update();
            }
        },
        "_priority": 0,
    },
    thunderFZ03_fengyin:{
        marktext:"<font color= #0088CC>逐印</font>",
        async init(player, skill) {
            if(!player.thunderFZ03_fengyin) player.thunderFZ03_fengyin = [];
            const skilllists = player.countSkills();
            if (skilllists.length > 0) {
                const num = Math.ceil(skilllists.length / 2);
                for (let i = 0; i < num; i++) {
                    const randomIndex = Math.floor(Math.random() * skilllists.length);
                    player.thunderFZ03_fengyin.push(skilllists[randomIndex]);
                    skilllists.splice(randomIndex, 1);
                }
            }
            player.addSkillBlocker(skill);
            player.addTip(skill, "随机失效半数技能（向上取整）");
        },
        onremove:function (player, skill) {
            player.thunderFZ03_fengyin = [];
            player.unmarkSkill(skill);
            player.removeSkillBlocker(skill);
            player.removeTip(skill);
        },
        superCharlotte:true,
        charlotte:true,
        nopop: true,
        skillBlocker:function (skill, player) {
            const skilllists = player.thunderFZ03_fengyin;
            return skilllists.includes(skill) && !lib.skill[skill].charlotte;
        },
        mark:true,
        intro:{
            content:function (storage, player, skill) {
                const skilllists = player.thunderFZ03_fengyin.filter(item => {
                    return lib.skill['thunderFZ03_fengyin'].skillBlocker(item, player);
                });
                if (skilllists.length) return "失效技能：" + get.translation(skilllists);
                return "无失效技能";
            },
        },
    },
    thunderFZ04:{
        trigger:{
            player:["phaseBegin"],
            global:["phaseEnd"],
        },
        firstDo: true,
        superCharlotte:true,
        charlotte:true,
        nopop: true,
        silent: true,
        direct: true,
        async init(player, skill) {
            if(!player.thunderFZ04_phaseBegin) player.thunderFZ04_phaseBegin = false;
            await player.turnOver();
            const num = player.getDamagedHp();
            if(num > 0){
                await player.draw(num);
            }
        },
        filter:function (event, player, name) {
            if (name == 'phaseBegin') {
                player.thunderFZ04_phaseBegin = true;
                return;
            } else if (name == 'phaseEnd') {
                if (event.player === player) {
                    return player.thunderFZ04_phaseBegin;
                }
                return false;
            }
        },
        async content(event, trigger, player) {
            const Time = event.triggername;
            if (Time == 'phaseEnd') {
                player.thunderFZ04_phaseBegin = false;
                delete player.thunderFZ04_phaseBegin;
                player.removeSkill(event.name);
                player.update();
            }
        },
        "_priority": 0,
    },
    thunderxingshang:{
        audio:"ext:银竹离火/audio/character/skill:2",
        marktext:"<font color= #0088CC>行殇</font>",
        intro:{
            content: "players",
            onunmark:true,
            name:"<font color= #0088CC>行殇</font>",
        },
        trigger:{
            global:"dying",
        },
        locked:false,
        async init(player, skill) {

        },
        async onremove(player, skill) {

        },
        filter:function (event, player) {
            if (!player.hasZhuSkill('thundersongwei')){
                if (event.player === player) return;
            }
            if(player.getStorage('thunderxingshang').includes(event.player)) return false;
            const dissumA = Math.min(5, Math.max(player.getDamagedHp(), 1));
            const dissumB = Math.min(5, Math.max(player.hp, 1));
            const phe = player.getCards('he').length;
            return phe >= dissumA || phe >= dissumB;
        },
        skillInfo: '每轮游戏每名其他角色限一次，当其进入濒死状态时，可选择弃置区域内「已损失体力值数丨体力值数」张牌(至少为一至多为五)，若如此做执行对应项：①随机使用一张装备牌，失去一点体力并摸场上魏势力人数张牌；②随机失去一张装备牌，回复一点体力并获得其区域内半数向上取整张牌。',
        async cost(event, trigger, player) {
            const dissumA = Math.min(5, Math.max(player.getDamagedHp(), 1));
            const dissumB = Math.min(5, Math.max(player.hp, 1));
            const phe = player.getCards('he').length;
            const target = trigger.player;
            const weiGroup = game.filterPlayer(o => o.group == 'wei');
            const gainsum = Math.ceil(target.getCards('he').length / 2);
            const list = [
                setColor("〖选项一〗：弃置区域内" + get.cnNumber(dissumA) + "张牌：随机使用一张装备牌，失去一点体力并摸" + get.cnNumber(weiGroup.length) + "张牌。"),
                setColor("〖选项二〗：弃置区域内" + get.cnNumber(dissumB) + "张牌：随机失去一张装备牌，回复一点体力并获得" + get.translation(target) + "区域内" + get.cnNumber(gainsum) + "张牌。"),
            ];
            const chooseButton = await player.chooseButton([get.prompt('thunderxingshang'),
                [list.map((item, i) => {return [i, item];}),"textbutton",],
            ]).set("filterButton", function (button) {
                if (button.link === 0) { //选项一
                    return phe >= dissumA;
                } else if (button.link === 1) { //选项二
                    return phe >= dissumB;
                }
            }).set("selectButton", 1).set("ai", function (button) {
                function getlinksNum () {
                    let links = [];
                    if (phe >= dissumA) links.push(0);
                    if (phe >= dissumB) links.push(1);
                    return links;
                };
                function getValueLinks() {
                    const links = getlinksNum();
                    if (links.length == 0) return -1;
                    const att = get.attitude(player, target);
                    const La = getAliveNum(player,1) > 0 ? -0.5 : - Infinity;
                    const key1 = player.getCards('e').length > 0;
                    const key2 = player.isDamaged();
                    const Lb = key1 ? (key2 ? 0.5 : -1) : (key2 ? 1.5 : 0);
                    const shouyiA = - dissumA + weiGroup.length + La;
                    const shouyiB = - dissumB +  gainsum + Lb;
                    function getnum(){
                        if (shouyiA > 1 && shouyiA > shouyiB) {
                            if(links.includes(0)) return 0;
                            if(links.includes(1) && shouyiB > 0) return 1;
                            return -1;
                        } else if (shouyiB > 0 && shouyiB >= shouyiA) {
                            if(links.includes(1)) return 1;
                            if(links.includes(0) && shouyiA > 1) return 0;
                            return -1;
                        } else if (player.getFriends_sorted(false).length === 0 && gainsum > 0) {
                            if(links.includes(1)) return 1;
                            if(links.includes(0) && shouyiA > 1) return 0;
                            return -1;
                        }
                        return -1;
                    }
                    if (att < 2) {
                        return getnum();
                    } else {
                        const friends = player.getFriends_sorted();
                        const canSaveCards = [];
                        for(const friend of friends) {
                            const cards = friend.getCards('hes').filter(card => friend.canSaveCard(card, target));
                            canSaveCards.push(...cards);
                        }
                        if(canSaveCards.length > 0) { 
                            if(links.includes(0) && shouyiA > 1) return 0;
                            return -1;
                        } else {
                            return getnum();
                        }
                    }
                };
                if (getValueLinks() == -1) return false;
                switch (button.link) {
                    case 0:
                        return getValueLinks() == 0;
                    case 1:
                        return getValueLinks() == 1;
                }
            }).forResult();
            if (chooseButton.bool) {
                event.result = {
                    bool: true,
                    targets: [target],//log日志
                    cost_data : {
                        target: target,
                        choices: chooseButton.links,
                    }
                };
            }
        },
        async content(event, trigger, player) {
            const {target, choices} = event.cost_data;
            if(target) {
                if (!player.getStorage(event.name).includes(target)) {
                    player.markAuto(event.name, [target]);
                }
                if (choices.includes(0)) {
                    const dissumA = Math.max(player.getDamagedHp(), 1);
                    const weiGroup = game.filterPlayer(o => o.group == 'wei');
                    await player.chooseToDiscard(dissumA, 'he', true);
                    const equipcards = await player.specifyCards("equip");
                    if (equipcards.length > 0 && player.canEquip(equipcards[0])) {
                        await player.equip(equipcards[0]);
                    }
                    await player.loseHp();
                    if (weiGroup.length > 0) await player.draw(weiGroup.length);
                } else if (choices.includes(1)) {
                    const dissumB = Math.max(player.hp, 1);
                    await player.chooseToDiscard(dissumB, 'he', true);
                    const equipcards = player.getCards('es');
                    if (equipcards.length > 0) await player.discard(equipcards.randomGets(1));
                    await player.recover();
                    const gainsum = Math.ceil(target.getCards('he').length / 2);
                    if (gainsum > 0) {
                        const gaincards = target.getCards('he').randomGets(gainsum);
                        if (gaincards.length > 0) {
                            await player.gain(gaincards,target,'giveAuto','bySelf');
                            game.log(player, "发动了", "#g〖行殇〗", "从", target, "区域内获得了", gaincards.length, "张牌！");
                        }
                    }
                }
                player.when({ global:["roundStart"] }).filter((event2, player2, name2) => {
                    return true;
                }).step(async (event2, trigger2, player2) => {
                    if (player2.hasSkill('thunderxingshang',null,null,false)) {
                        player2.removeStorage('thunderxingshang');
                        player2.unmarkSkill('thunderxingshang');
                    }
                    if (player2.hasSkill('icelingren_xingshang',null,null,false)) {
                        player2.removeStorage('icelingren_xingshang');
                        player2.unmarkSkill('icelingren_xingshang');
                    }
                    await player2.removeSkill(event2.name);
                });
            }
        },
        ai:{
            threaten: 1.5,
        },
        "_priority": Infinity,
    },
    thundersongwei:{
        audio:"ext:银竹离火/audio/character/skill:2",
        trigger:{
            global: "judgeEnd",
        },
        zhuSkill:true,
        locked:false,
        direct:true,
        filter:function (event, player) {
            if (event.player.group != "wei") return;
            if (event.result.color != "black") return;
            return true;
        },
        async judge(event, trigger, player) {
            let useskill = false;
            const result = await trigger.player.chooseBool(get.prompt("thundersongwei"),"是否与" + get.translation(player) + "各摸一张牌？").set('ai', function() {
                return true;
            }).forResult();
            if (result.bool) {
                useskill = true;
            }
            return useskill;
        },
        async content(event, trigger, player) {
            const useskill = lib.skill.thundersongwei.judge(event, trigger, player);
            if (useskill) {
                player.logSkill(event.name);
                trigger.player.line(player, "thunder");
                if (trigger.player != player) {
                    await trigger.player.draw(1);
                    await player.draw(1);
                } else {
                    await player.draw(1);
                }
            }
        },
        "_priority": Infinity,
    },
    //曹纯
    thundershanjia:{
        audio:"ext:银竹离火/audio/character/skill:2",
        mark: true,
        marktext: "☯",
        intro:{
            name:"<font color= #0088CC>缮甲</font>",
            onunmark: true,
            content:(storage, player) => {
                const bool = player.isTurnedOver();
                if (!bool) {
                    return setColor(`阳：解除横置并视为拥有${get.poptip('shanjia_gongfa')}，每轮限两次，立即进入你的回合。`);
                } else {
                    return setColor(`阴：横置自身并视为拥有${get.poptip('shanjia_yushou')}，每轮限两次，立即受到一点无来源的⚡伤害。`);
                }
            },
        },
        init: async function (player, skill) {
            const keys = [`${skill}_yang`,`${skill}_yin`];
            for(const key of keys) {
                if(!(key in player.storage) || typeof player.storage[key] != "number") player.storage[key] = 2;
            }
        },
        onremove: async function (player, skill) {
            player.unmarkSkill(skill);
            const keys = [`${skill}_yang`,`${skill}_yin`];
            for(const key of keys) delete player.storage[key];
        },
        trigger: {
            player: ["enterGame","phaseEnd","turnOverAfter"],
            global: ["phaseBefore"],
        },
        forced:true,
        zhuanhuanji: async (player, skill) => {
            const keys = [`${skill}_yang`,`${skill}_yin`];
            for(const key of keys) {
                if(!(key in player.storage) || typeof player.storage[key] != "number") player.storage[key] = 2;
            }
            const bool = player.isTurnedOver();
            if (!bool) {//阳
                player.changeSkins(1);
            } else {//阴
                player.changeSkins(0);
            }
            player.when({ global:["roundEnd"] }).assign({ firstDo: true }).filter((event2, player2, name2) => {
                return true;
            }).step(async (event2, trigger2, player2) => {
                const keys = [`${skill}_yang`,`${skill}_yin`];
                for(const key of keys) player2.storage[key] = 2;
            });
        },
        filter:(event, player, name) => {
            if(name == "turnOverAfter") {
                return true;
            } else {
                if(name == "enterGame" || name == "phaseBefore") {
                    return (event.name != "phase" || game.phaseNumber == 0) && !player.isTurnedOver();
                } else {
                    return !player.isTurnedOver();
                }
            }
        },
        derivation: ["shanjia_gongfa", "shanjia_yushou"],
        async content(event, trigger, player) {
            if(trigger.name == "turnOver") {
                player.changeZhuanhuanji(event.name);
                const bool = player.isTurnedOver();
                if (!bool) {//阳
                    await player.link(false);
                    await player.addTempSkill("shanjia_gongfa", { player: 'turnOverAfter' });
                    const item = `${event.name}_yang`;
                    const roundUse = player.storage[item];
                    if(roundUse > 0) {
                        player.storage[item] --;
                        let evtU = trigger.getParent("phaseUse");
                        let evtP = trigger.getParent("phase");
                        if (evtU && evtU.name == "phaseUse") {
                            evtU.skipped = true;
                            player.insertPhase(event.name);
                        } else if (evtP && evtP.name == "phase") {
                            evtP.finish();
                            player.insertPhase(event.name);
                        }
                    }
                } else {//阴
                    const item = `${event.name}_yin`;
                    await player.link(true);
                    await player.addTempSkill("shanjia_yushou", { player: 'turnOverAfter' });
                    const roundUse = player.storage[item];
                    if(roundUse > 0) {
                        player.storage[item] --;
                        await player.damage(1, "thunder", "nosource");
                    }
                }
            } else {
                await player.turnOver(true);
            }
        },
        "_priority":0,
    },
    shanjia_gongfa:{
        audio:"ext:银竹离火/audio/character/skill:2",
        trigger:{
            player: ["phaseJudgeBefore"],
        },
        locked:false,
        filter(event, player, name) {
            return extGet.specifyCards(`suit`, 4).length > 0;
        },
        async cost(event, trigger, player) {
            const prompt = setColor("〖攻伐〗：是否要获得不同花色至多各一张并弃置其中一张牌？");
            const result = await player.chooseBool(prompt).set('ai', () => {
                return true;
            }).forResult();
            if(!result.bool) return;
            const cards = extGet.specifyCards(`suit`, 4);
            if(!cards.length) return;
            event.result = { 
                bool:true, 
                cards:cards,
                cost_data: [],
            };
            await player.gain(cards, `gain2`);
            const canDisCards = player.getDiscardableCards(player, `he`, card => cards.includes(card));
            if(canDisCards.length) {
                const chooseAICards = () => {
                    const sortFunc = (a, b) => get.value(a, player) - get.value(b, player);
                    const sortFunc2 = (a, b) => player.getUseValue(a) - player.getUseValue(b);
                    if(player.canMoveCard() && canDisCards.some(card => get.type2(card, false) == 'equip')) {
                        const sortEd = canDisCards.filter(card => get.type2(card, false) == 'equip').sort(sortFunc);
                        const badJudges = player.getbadJudges();
                        if(badJudges.some(judge => {
                            return game.hasPlayer(t => {
                                return lib.filter.judge(judge, player, t) && get.effect(t, judge, player, player) > 0;
                            });
                        })) {
                            return sortEd.slice(0, 1);
                        }
                        if(game.hasPlayer(t =>{
                            if(get.attitude(player, t) >= 2) return false;
                            /**@type {Card[]} es */
                            const es = t.getDiscardableCards(player,`e`);
                            if(!es.length) return false;
                            return es.some(cardx => {
                                return game.hasPlayer(f => {
                                    if(get.attitude(player, f) < 2) return false;
                                    const subtype = get.subtype(cardx, false);
                                    if(f.hasDisabledSlot(subtype)) return false;
                                    return f.canEquip(cardx, true) && get.effect(f,cardx, player, player) > 0;
                                });
                            });
                        })) {
                            return sortEd.slice(0, 1);
                        }
                    }
                    if(canDisCards.some(card => get.type2(card, player) == "trick")) {
                        const tricks = player.getUseValueCards('trick');
                        const delays = player.getUseValueCards('delay');
                        if(tricks.length + delays.length > 2) {
                            const sortEd = canDisCards.filter(card => get.type2(card, player) == "trick").sort(sortFunc2);
                            const allTricks = [... new Set(tricks.concat(delays))].filter(card => !sortEd.slice(0,1).includes(card));
                            const tricks2 = player.getUseValueCards('trick', allTricks);
                            const delays2 = player.getUseValueCards('delay', allTricks);
                            if(tricks2.length + delays2.length > 2) {
                                return sortEd.slice(0,1);
                            }
                        }
                    }
                    if(canDisCards.some(card => get.type2(card, false) == "basic")) {
                        const sha = { name: "sha", nature: "thunder", isCard: true, shanjia_gongfa: true};
                        if(player.hasValueTarget(sha)) {
                            const sortEd = canDisCards.filter(card => get.type2(card, false) == "basic").sort(sortFunc);
                            return sortEd.slice(0, 1);
                        }
                    }
                    return canDisCards.sort(sortFunc).slice(0, 1);
                };
                const valueCards = chooseAICards();
                const prompt = setColor("〖攻伐〗：请弃置一张牌：若以此法弃置了：基本牌：可视为使用一张不计入次数限制的「雷杀」；装备牌：若场上存在可移动的牌则可移动一张；锦囊牌：本回合使用锦囊牌时无距离限制且摸一张牌。");
                const disResult = await player.chooseCard(prompt, 'he', 1, true, (card) => {
                    return canDisCards.includes(card);
                }).set('ai', (card) => {
                    return valueCards.includes(card) ? 1 : 0;
                }).forResult();
                if(disResult.bool && disResult.cards && disResult.cards.length > 0) {
                    event.result.cost_data.push(...disResult.cards);
                }
            }
        },
        async content(event, trigger, player) {
            const cards = event.cost_data;
            await player.discard(cards);
            const type = get.type2(cards[0], false);
            if (type) {
                switch (type) {
                    case "basic":
                        const sha = { name: "sha", nature: "thunder", isCard: true, shanjia_gongfa: true};
                        const prompt = setColor("是否视为使用一张不计入次数限制的「雷杀」？");
                        await player.chooseUseTarget( sha, prompt, false);
                        break;
                    case "equip":
                        if (player.canMoveCard()) await player.moveCard();
                        break;
                    case "trick":
                    case "delay":
                        await player.addTempSkill("shanjia_gongfa_trick");
                        break;
                }
            }
        },
        subSkill:{
            trick:{
                audio:"shanjia_gongfa",
                mark:true,
                marktext:"⚡",
                intro:{
                    content:"使用锦囊牌时，无距离限制且摸1张牌。",
                    name:"<font color= #0088CC>攻伐·锦囊</font>",
                },
                mod:{
                    targetInRange:function(card,player,target,now){
                        const cardType = get.type(card);
                        if(cardType =='trick' ||  cardType == 'delay') return true;
                    },
                },
                trigger:{
                    player: ["useCard"],
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                filter(event, player){
                    const cardType = get.type(event.card);
                    if (!cardType) return false;
                    return cardType == 'trick' ||  cardType == 'delay';
                },
                async content(event, trigger, player) {
                    await player.draw();
                },
                ai:{
                    effect:{
                        player:function(card, player, target){
                            const cardType = get.type(card);
                            if(cardType) {
                                if(cardType == 'trick' ||  cardType == 'delay') {
                                    return [1,1];
                                }
                            }
                        },
                    },
                },
                sub: true,
                sourceSkill: "shanjia_gongfa",
                "_priority": Infinity,
            },
        },
        "_priority": Infinity,
    },
    shanjia_yushou:{
        audio:"ext:银竹离火/audio/character/skill:2",
        init: async function (player, skill) {
            const keys = [`${skill}_thunder`,`${skill}_noThunder`];
            for(const key of keys) {
                if(!(key in player.storage) || typeof player.storage[key] != "number") player.storage[key] = 2;
            }
        },
        onremove: async function (player, skill) {
            const keys = [`${skill}_thunder`,`${skill}_noThunder`];
            for(const key of keys) delete player.storage[key];
        },
        trigger:{
            player: ["damageBegin3"],
        },
        locked:false,
        filter(event, player, name) {
            if (!event.num || typeof event.num != "number" || event.num <= 0) return false;
            if (event.nature && typeof event.nature == "string" && event.nature == "thunder") {
                return player.storage[`shanjia_yushou_thunder`] > 0;
            } else {
                return player.storage[`shanjia_yushou_noThunder`] > 0;
            }
        },
        async cost(event, trigger, player) {
            let prompt;
            if (trigger.nature && typeof trigger.nature == "string" && trigger.nature == "thunder") {
                const getNum = trigger.num;
                const num = player.storage[`shanjia_yushou_thunder`];
                prompt = setColor(`〖御守〗：是否取消此伤害，改为回复${get.cnNumber(getNum)}点体力并弃置${get.cnNumber(getNum)}张牌？剩余使用次数：${get.cnNumber(num)}次。`);
            } else {
                const num = player.storage[`shanjia_yushou_noThunder`];
                prompt = setColor(`〖御守〗：是否将手牌调整为不同牌名且不同点数的至多七张牌？剩余使用次数：${get.cnNumber(num)}次。`);
            }
            event.result = await player.chooseBool(prompt).set('ai', () => {
                if (trigger.nature && typeof trigger.nature == "string" && trigger.nature == "thunder") {
                    if(player.isLinked() && player.getAliveBool(trigger.num)) {
                        /**@type {Player[]} */
                        const allPlayer = game.filterPlayer(()=>true);
                        let eff = 0;
                        for(const target of allPlayer) {
                            if(!target.isLinked() || target === player) continue;
                            const tags = ["nothunder","nodamage"];
                            if(tags.some(tag => target.hasSkillTag(tag, null, { player: target , target:  player}))) continue;
                            const isFriend = player.getTargetIsFriend(target);
                            if(isFriend) {
                                if(get.damageEffect(target, player, target, `thunder`) > 0) {
                                    eff ++;
                                } else {
                                    if(target.getAliveBool(trigger.num)) {
                                        eff --;
                                    } else {
                                        eff -= 10;
                                    }
                                }
                            } else {
                                if(get.damageEffect(target, player, target, `thunder`) > 0) {
                                    eff --;
                                } else {
                                    if(target.getAliveBool(trigger.num)) {
                                        eff ++;
                                    } else {
                                        eff += 9;
                                    }
                                }
                            }
                        }
                        if(eff > 0) return false;
                    }
                    return player.isDamaged() && get.recoverEffect(player,player,player) > 0;
                } else {
                    const keepCards = [], storage = new Set();
                    const sortEds = extFunction.fyShuffle(player.getCards('h'));
                    for(const card of sortEds) {
                        const name = get.name(card,player);
                        const nature = get.nature(card,player) || "";
                        let number = get.number(card,player);
                        if(!number || typeof number != "number") number = 0;
                        const Key = `${name}-${nature}-${number.toString()}`;
                        if(storage.has(Key)) continue;
                        storage.add(Key);
                        keepCards.push(card);
                    }
                    const toDisCards = player.getCards('h', card => !keepCards.includes(card));
                    if (keepCards.length >= 7) {
                        return false;
                    } else {
                        const toGainCards = [];
                        for(const card of extGet.cardsForm()) {
                            const name = get.name(card,player);
                            const nature = get.nature(card,player) || "";
                            let number = get.number(card,player);
                            if(!number || typeof number != "number") number = 0;
                            const Key = `${name}-${nature}-${number.toString()}`;
                            if(storage.has(Key)) continue;
                            storage.add(Key);
                            toGainCards.push(card);
                            if (toGainCards.length + keepCards.length >= 7) break;
                        }
                        return toGainCards.length >= toDisCards.length;
                    }
                }
            }).forResult();
        },
        async content(event, trigger, player) {
            if (trigger.nature && typeof trigger.nature == "string" && trigger.nature == "thunder") {
                trigger.cancel();
                const num = trigger.num;
                await player.recover(num);
                await player.chooseToDiscard("he", true, num);
                player.storage[`shanjia_yushou_thunder`] --;
            } else {
                const keepCards = [], storage = new Set();
                const sortEds = extFunction.fyShuffle(player.getCards('h'));
                for(const card of sortEds) {
                    const name = get.name(card,player);
                    const nature = get.nature(card,player) || "";
                    let number = get.number(card,player);
                    if(!number || typeof number != "number") number = 0;
                    const Key = `${name}-${nature}-${number.toString()}`;
                    if(storage.has(Key)) continue;
                    storage.add(Key);
                    keepCards.push(card);
                }
                const toDisCards = player.getCards('h', card => !keepCards.includes(card));
                if (keepCards.length > 7) {
                    const addToDisCards = extFunction.randomGets(keepCards, keepCards.length -7);
                    toDisCards.push(...addToDisCards);
                    if(toDisCards.length > 0) await player.discard(toDisCards);
                } else if (keepCards.length === 7) {
                    if(toDisCards.length > 0) await player.discard(toDisCards);
                } else if (keepCards.length < 7) {
                    if(toDisCards.length > 0) await player.discard(toDisCards);
                    const toGainCards = [];
                    for(const card of extGet.cardsForm()) {
                        const name = get.name(card,player);
                        const nature = get.nature(card,player) || "";
                        let number = get.number(card,player);
                        if(!number || typeof number != "number") number = 0;
                        const Key = `${name}-${nature}-${number.toString()}`;
                        if(storage.has(Key)) continue;
                        storage.add(Key);
                        toGainCards.push(card);
                        if (toGainCards.length + keepCards.length >= 7) break;
                    }
                    if (toGainCards.length > 0) await player.gain(toGainCards,`gain2`);
                }
                player.storage[`shanjia_yushou_noThunder`] --;
            }
            player.when({ global:["roundEnd"] }).assign({ firstDo: true }).filter((event2, player2, name2) => {
                return true;
            }).step(async (event2, trigger2, player2) => {
                const keys = [`shanjia_yushou_thunder`,`shanjia_yushou_noThunder`];
                for(const key of keys) player2.storage[key] = 2;
            });
        },
        ai:{
            effect:{
                target:(card, player, target) =>{
                    if (get.tag(card, "damage")){
                        if (player.hasSkillTag("jueqing", false, target)) return [1, -2];
                        if (!target.hasFriend()) return;
                        if (get.attitude(player, target) < 2) {
                            if (get.tag(card,'thunderDamage') && target.storage[`shanjia_yushou_thunder`] && typeof target.storage[`shanjia_yushou_thunder`] === `number`) {
                                if (target.storage[`shanjia_yushou_thunder`] > 0 && target.isDamaged()) {
                                    return [0, 0];
                                }
                            } else if(!get.tag(card,'thunderDamage') && target.storage[`shanjia_yushou_noThunder`] && typeof target.storage[`shanjia_yushou_noThunder`] === `number`){
                                if (target.storage[`shanjia_yushou_noThunder`] > 0 && target.getAliveBool(get.tag(card, "damage"),true)) {
                                    const keepCards = [], storage = new Set();
                                    const sortEds = extFunction.fyShuffle(target.getCards('h'));
                                    for(const card of sortEds) {
                                        const name = get.name(card,target);
                                        const nature = get.nature(card,target) || "";
                                        let number = get.number(card,target);
                                        if(!number || typeof number != "number") number = 0;
                                        const Key = `${name}-${nature}-${number.toString()}`;
                                        if(storage.has(Key)) continue;
                                        storage.add(Key);
                                        keepCards.push(card);
                                    }
                                    const toDisCards = target.getCards('h', card => !keepCards.includes(card));
                                    if (keepCards.length > 7) {
                                        const addToDisCards = extFunction.randomGets(keepCards, keepCards.length -7);
                                        toDisCards.push(...addToDisCards);
                                        if(toDisCards.length > 0) return [1, -toDisCards.length];
                                    } else if (keepCards.length === 7) {
                                        if(toDisCards.length > 0) return [1, -toDisCards.length];
                                    } else if (keepCards.length < 7) {
                                        const toGainCards = [];
                                        for(const card of extGet.cardsForm()) {
                                            const name = get.name(card,target);
                                            const nature = get.nature(card,target) || "";
                                            let number = get.number(card,target);
                                            if(!number || typeof number != "number") number = 0;
                                            const Key = `${name}-${nature}-${number.toString()}`;
                                            if(storage.has(Key)) continue;
                                            storage.add(Key);
                                            toGainCards.push(card);
                                            if (toGainCards.length + keepCards.length >= 7) break;
                                        }
                                        return [1, toGainCards.length - toDisCards.length];
                                    }
                                }
                            }
                        }
                    }
                },
            },
        },
        "_priority": Infinity,
    },
    thunderxiaorui:{
        audio:"ext:银竹离火/audio/character/skill:2",
        mod:{
            globalFrom(from, to, distance) {
                const bool = from.isTurnedOver();
                if (!bool) return distance - 1;
            },
            globalTo(from, to, distance) {
                const bool = to.isTurnedOver();
                if (bool) return distance + 1;
            },
            cardname(card,player) {
                const bool = player.isTurnedOver();
                const subtype = lib.card[card.name]?.subtype;
                if(subtype) {
                    if(!bool) {//阳
                        if(['equip3','equip4'].includes(subtype)) return 'sha';
                    } else {//阴
                        if(['equip3','equip4'].includes(subtype)) return 'TAF_leishan';
                    }
                }
            },
            cardnature(card, player){
                const bool = player.isTurnedOver();
                const subtype = lib.card[card.name]?.subtype;
                if(subtype && !bool) {
                    if(['equip3','equip4'].includes(subtype)) return 'thunder';
                }
            },
            targetInRange(card, player, target){
                if(card.name =='sha' && card.nature=='thunder') {
                    if(card.cards && card.cards.length === 1) {
                        const name = card.cards[0].name;
                        const info = get.info({ name: name, nature:'', isCard:true });
                        if(info.subtype == 'equip3' || info.subtype == 'equip4') {
                            return true;
                        }
                    }
                }
            },
            cardUsable(card, player, num){
                if(card.name =='sha' && card.nature=='thunder') {
                    if(card.cards && card.cards.length === 1) {
                        const name = card.cards[0].name;
                        const info = get.info({ name: name, nature:'', isCard:true });
                        if(info.subtype == 'equip3' || info.subtype == 'equip4') {
                            return Infinity;
                        }
                    }
                }
            },
        },
        trigger:{
            player:["useCardBefore"],
            global:[ "chooseToRespondBegin","chooseToUseBegin" ],
        },
        firstDo: true,
        forced:true,
        locked:true,
        async init(player, skill) {
            if (player.hasEnabledSlot(3)) player.disableEquip(3);
            if (player.hasEnabledSlot(4)) player.disableEquip(4);
        },
        filter(event, player, name) {
            if (name == "useCardBefore") {
                const card = event.card;
                const cards = event.cards;
                if(!cards || cards.length !== 1) return false;
                const name = cards[0].name;
                const info = get.info({ name: name, nature: '', isCard: true });
                if(info && info.subtype && (info.subtype == "equip3" || info.subtype == "equip4")) {
                    const key1 = card.name == "sha" && card?.nature == "thunder";
                    const key2 = card.name == "TAF_leishan";
                    return key1 || key2;
                }
                return false;
            } else {
                return player.hasEnabledSlot(3) || player.hasEnabledSlot(4);
            }
        },
        yzlhViewAs:['TAF_leishan'],
        async content(event, trigger, player) {
            const Time = event.triggername;
            if (Time == "useCardBefore") {
                //仅用于语音播报！(●´З｀●) 哈哈哈哈
            } else {
                if (player.hasEnabledSlot(3)) player.disableEquip(3);
                if (player.hasEnabledSlot(4)) player.disableEquip(4);
            }
        },
        ai:{
            disPhase: ['phaseDraw'],
        },
        "_priority":0,
    },
    //王基
    thunderqizhi:{
        audio:"ext:银竹离火/audio/character/skill:2",
        mark:true,
        marktext:"<font color= #0088CC>奇制</font>",
        intro:{
            name:"<font color= #0088CC>奇制</font>",
            onunmark: true,
            content:(storage = [], player) => {
                const usedSuits = player.storage[`thunderqizhi`] || [];
                return `已记录的花色：${usedSuits.map(suit => get.translation(suit)).join('、')}`;
            },
            markcount:function(storage, player) {
                const usedSuits = player.storage[`thunderqizhi`] || [];
                if(usedSuits.length >= 4) return usedSuits.length;
                return `${usedSuits.map(suit => get.translation(suit))}`;
            },
        },
        init: async function (player, skill) {
            if(!player.storage[skill]) player.storage[skill] = [];
            if(!player.storage[skill + `_sameSuit`]) player.storage[skill + `_sameSuit`] = false;
        },
        onremove: async function (player, skill) {
            delete player.storage[skill];
            delete player.storage[skill + `_sameSuit`];
        },
        mod: {
            aiOrder:function (player, card, num) {

            },
        },
        trigger:{
            player:["useCardAfter","respondAfter"],
        },
        locked:false,
        filter:(event, player) => {
            const setSuits = ["spade", "heart", "club", "diamond"];
            const suit = get.suit(event.card, player);
            if(!setSuits.includes(suit)) return false;
            if(!(`thunderqizhi` in player.storage) || !Array.isArray(player.storage[`thunderqizhi`])) player.storage[`thunderqizhi`] = [];
            const usedSuits = player.storage[`thunderqizhi`];
            return !usedSuits.includes(suit);
        },
        async cost(event, trigger, player) {
            if(!(`thunderqizhi` in player.storage) || !Array.isArray(player.storage[`thunderqizhi`])) player.storage[`thunderqizhi`] = [];
            const suit = get.suit(trigger.card, player);
            player.storage[`thunderqizhi`].push(suit);
            player.when({global:['phaseAfter']}).assign({ firstDo: true }).filter((event2, player2, name2) => {
                return true;
            }).step(async (event2, trigger2, player2) => {
                player2.storage[`thunderqizhi`] = [];
                if(player2.hasSkill('thunderqizhi', null, null, false)) {
                    player2.markSkill('thunderqizhi');
                }
            });
            const canRecasts = player.getCards('he', card => player.canRecast(card));
            if(!canRecasts.length) return;
            const targets = game.filterPlayer(o => o != player && o.hasCards(`he`, card => o.canRecast(card)));
            if(!targets.length) return;
            const usedSuits = player.storage[`thunderqizhi`] || [];
            const chooseTargetAI = () => {
                const result = { bool: false, me:{ cards:[] }, other: { cards:[], targets:[] , isValue: false }};
                const friends = getFriends(player, targets, false, true);
                const playerDamaged = player.isDamaged();
                if(!player.storage[`thunderqizhi_sameSuit`]) {
                    const cards = [...canRecasts].sort((a,b)=>{
                        if(player.isPhaseUsing()) return player.getUseValue(a) - player.getUseValue(b);
                        return get.value(a,player) - get.value(b,player);
                    });
                    const myCardsBySuit = new Map();
                    for(const card of cards) {
                        if(playerDamaged && player.canSaveCard(card, player)) continue;
                        const suit = get.suit(card, false);
                        let arr = myCardsBySuit.get(suit);
                        if(!arr) {
                            arr = [];
                            myCardsBySuit.set(suit, arr);
                        }
                        arr.push(card);
                    }
                    if(myCardsBySuit.size) {
                        outer:
                        for(const friend of friends) {
                            const friendDamaged = friend.isDamaged();
                            const friendEquipCards = friend.getCards('e');
                            const knownToPlayer = friend.getKnownCards(player);
                            const knownCards = friend.getCards('he', card => {
                                if(!friend.canRecast(card)) return false;
                                if(friendEquipCards.includes(card)) return true;
                                return get.is.shownCard(card) || knownToPlayer.includes(card);
                            }).sort((a,b)=>{
                                if(friend.isPhaseUsing()) return friend.getUseValue(a) - friend.getUseValue(b);
                                return get.value(a,friend) - get.value(b,friend);
                            });
                            let fallbackKnown = null, fallbackMe = null;
                            for(const knownCard of knownCards) {
                                if(friendDamaged && friend.canSaveCard(knownCard, friend)) continue;
                                const suit = get.suit(knownCard, false);
                                const matching = myCardsBySuit.get(suit);
                                if(!matching || !matching.length) continue;
                                const meCard = matching[0];
                                if(usedSuits.includes(suit)) {
                                    result.other.cards = [knownCard];
                                    result.other.targets = [friend];
                                    result.other.isValue = true;
                                    result.me.cards = [meCard];
                                    break outer;
                                } else if(fallbackKnown == null) {
                                    fallbackKnown = knownCard;
                                    fallbackMe = meCard;
                                }
                            }
                            if(fallbackKnown != null) {
                                result.other.cards = [fallbackKnown];
                                result.other.targets = [friend];
                                result.other.isValue = true;
                                result.me.cards = [fallbackMe];
                                break;
                            }
                        }
                    }
                    if(result.other.isValue) {
                        result.bool = true;
                        return result;
                    }
                }
                /**@param {Player} target */
                const chooseCardsAI = (target) => {
                    const canRecasts = target.getCards('he', card => target.canRecast(card)).sort((a,b)=>{
                        if(target.isPhaseUsing()) return target.getUseValue(a) - target.getUseValue(b);
                        return get.value(a,target) - get.value(b,target);
                    });
                    const targetDamaged = target.isDamaged();
                    const values = [], values2 = [];
                    for(const card of canRecasts) {
                        if(targetDamaged && target.canSaveCard(card, target)) continue;
                        if(target == player) {
                            const suit = get.suit(card, false);
                            if(usedSuits.includes(suit)) {
                                values2.push(card);
                                break
                            }
                            values.push(card);
                        } else {
                            values.push(card);
                            break;
                        }
                    }
                    if(values2.length) return values2;
                    if(values.length) return values.slice(0,1);
                    return canRecasts.slice(0,1);
                };
                result.me.cards = chooseCardsAI(player);
                const enemies = getEnemies(player, targets);
                const target = enemies.length ? extFunction.randomGet(enemies.slice(0,2)) : friends[0];
                if(!target) return result;
                result.other.cards = chooseCardsAI(target);
                result.other.targets = [target];
                result.bool = true;
                return result;
            };
            const resultAI = chooseTargetAI();
            const prompt = setColor(`〖奇制〗：是否选择一名其他角色令其与你分别重铸区域内一张牌，并声明以此法获得的牌的花色？`);
            const result = await player.chooseTarget(setColor(prompt), 1, (card, player, target) => {
                return targets.includes(target);
            }).set('ai', (target) => {
                return resultAI.other.targets.includes(target) ? 1 : 0;
            }).forResult();
            if (!result.bool || !result.targets || !result.targets.length) return;
            const target = result.targets[0];
            const recastCards = [];
            /**@param {Player} target */
            const chooseCards = async (target) => {
                const prompt = setColor(`〖奇制〗：请选择要重铸的牌。`);
                const canRecasts = target.getCards('he', card => target.canRecast(card));
                const result = await target.chooseCard(prompt, 'he', 1, true, (card) => {
                    return canRecasts.includes(card);
                }).set('ai', (card) => {
                    if(target == player) {
                        return resultAI.me.cards.includes(card) ? 1 : 0;
                    } else {
                        return resultAI.other.cards.includes(card) ? 1 : 0;
                    }
                }).forResult();
                if(result.bool && result.cards && result.cards.length) {
                    target.addGaintag(result.cards, target.name);
                    recastCards.push(result.cards[0]);
                }
            };
            const skillTargets = [...new Set([player, target])];
            await Promise.all(skillTargets.map(async target => await chooseCards(target)));
            if(recastCards.length) {
                event.result = {bool: true, cards: recastCards, targets: skillTargets}
            }
        },
        line:`thunder`,
        async content(event, trigger, player) {
            player.getHistory("custom").push({ [event.name]: true });
            await player.showCards(event.cards, `${get.translation(player)}发动了〖奇制〗`);
            const suit = get.suit(event.cards[0], false);
            const isSameSuit = event.cards.every(card => get.suit(card, false) == suit);
            let meSuit = undefined;
            if(isSameSuit && !player.storage[`thunderqizhi_sameSuit`]) {
                const log = setColor(`选择的花色均相同：${get.translation(suit)}。`)
                game.log(event.targets, log);
                player.storage[`thunderqizhi_sameSuit`] = true;
                player.when({global:['phaseAfter']}).assign({ firstDo: true }).filter((event2, player2, name2) => {
                    return true;
                }).step(async (event2, trigger2, player2) => {
                    player2.storage[`thunderqizhi_sameSuit`] = false;
                });
                meSuit = suit;
            } else {
                const meCard = event.cards.find(card => get.owner(card) === player);
                if(meCard) {
                    const suit = get.suit(meCard, false);
                    game.log(player, `选择的花色：${get.translation(suit)}。`);
                    meSuit = suit;
                }
            }
            for(const card of event.cards) {
                const owner = get.owner(card);
                if(!owner || get.itemtype(owner) != "player") continue;
                await owner.recast(card, undefined, async (target) => {
                    if(player === target && target.storage[`thunderqizhi_sameSuit`]) {
                        const cards = await player.specifyCards('color', 2);
                        if(cards && cards.length) {
                            if(cards.some(card => get.suit(card, false) == meSuit)) {
                                target.popup(get.translation(meSuit));
                                target.chat(`有${get.translation(meSuit)}牌。`);
                                const log = setColor(`获得的牌中含有：${get.translation(meSuit)}牌。`)
                                game.log(target, log);
                                if(player.storage[`thunderqizhi`].includes(meSuit)) {
                                    player.storage[`thunderqizhi`] = player.storage[`thunderqizhi`].filter(s => s != meSuit);
                                    const log2 = setColor(`视为未使用或打出过${get.translation(meSuit)}牌。`)
                                    game.log(player, log2);
                                    player.markSkill(event.name);
                                }
                            }
                        }
                        
                    } else {
                        const drawResult = await target.draw().forResult();
                        if(drawResult.bool && drawResult.cards && drawResult.cards.length) {
                            if(drawResult.cards.some(card => get.suit(card, false) == meSuit)) {
                                target.popup(get.translation(meSuit));
                                target.chat(`有${get.translation(meSuit)}牌。`);
                                const log = setColor(`获得的牌中含有：${get.translation(meSuit)}牌。`)
                                game.log(target, log);
                                if(player.storage[`thunderqizhi`].includes(meSuit)) {
                                    player.storage[`thunderqizhi`] = player.storage[`thunderqizhi`].filter(s => s != meSuit);
                                    const log2 = setColor(`视为未使用或打出过${get.translation(meSuit)}牌。`)
                                    game.log(player, log2);
                                    player.markSkill(event.name);
                                }
                            }
                        }
                    }

                });
            }
        },
        ai:{
            unequip_ai: true,
            skillTagFilter: function (player, tag, arg) {
                switch (tag) {
                    case "unequip_ai": return true;
                    default: return false;
                }
            },
            effect: {
                player:function (card, player, target) {

                },
            },
        },
        "_priority":0,
    },
    thunderjinqu: {
        audio: "ext:银竹离火/audio/character/skill:2",
        trigger: {
            global: ['phaseEnd'],
        },
        locked:false,
        filter:(event, player) => {
            const num = player.getHistory("custom", (evt) => evt.thunderqizhi == true).length;
            return num > 0;
        },
        async cost(event, trigger, player) {
            const num = player.getHistory("custom", (evt) => evt.thunderqizhi == true).length;
            const getNum = Math.min(num, 7);
            const prompt = setColor(`〖进趋〗：是否将手牌调整为至多${get.cnNumber(getNum)}张不同牌名且不同点数的牌？`);
            event.result = await player.chooseBool(prompt).set('ai', () => {
                const keepCards = [], storage = new Set();
                const sortEds = extFunction.fyShuffle(player.getCards('h'));
                for(const card of sortEds) {
                    const name = get.name(card,player);
                    const nature = get.nature(card,player) || "";
                    let number = get.number(card,player);
                    if(!number || typeof number != "number") number = 0;
                    const Key = `${name}-${nature}-${number.toString()}`;
                    if(storage.has(Key)) continue;
                    storage.add(Key);
                    keepCards.push(card);
                }
                const toDisCards = player.getCards('h', card => !keepCards.includes(card));
                if (keepCards.length >= getNum) {
                    return false;
                } else {
                    const toGainCards = [];
                    for(const card of extGet.cardsForm()) {
                        const name = get.name(card,player);
                        const nature = get.nature(card,player) || "";
                        let number = get.number(card,player);
                        if(!number || typeof number != "number") number = 0;
                        const Key = `${name}-${nature}-${number.toString()}`;
                        if(storage.has(Key)) continue;
                        storage.add(Key);
                        toGainCards.push(card);
                        if (toGainCards.length + keepCards.length >= getNum) break;
                    }
                    return toGainCards.length >= toDisCards.length;
                }
            }).forResult();
        },
        async content(event, trigger, player) {
            const num = player.getHistory("custom", (evt) => evt.thunderqizhi == true).length;
            const getNum = Math.min(num, 7);
            const keepCards = [], storage = new Set();
            const sortEds = extFunction.fyShuffle(player.getCards('h'));
            for(const card of sortEds) {
                const name = get.name(card,player);
                const nature = get.nature(card,player) || "";
                let number = get.number(card,player);
                if(!number || typeof number != "number") number = 0;
                const Key = `${name}-${nature}-${number.toString()}`;
                if(storage.has(Key)) continue;
                storage.add(Key);
                keepCards.push(card);
            }
            const toDisCards = player.getCards('h', card => !keepCards.includes(card));
            if (keepCards.length > getNum) {
                const addToDisCards = extFunction.randomGets(keepCards, keepCards.length - getNum);
                toDisCards.push(...addToDisCards);
                if(toDisCards.length > 0) await player.discard(toDisCards);
            } else if (keepCards.length === getNum) {
                if(toDisCards.length > 0) await player.discard(toDisCards);
            } else if (keepCards.length < getNum) {
                if(toDisCards.length > 0) await player.discard(toDisCards);
                const toGainCards = [];
                for(const card of extGet.cardsForm()) {
                    const name = get.name(card,player);
                    const nature = get.nature(card,player) || "";
                    let number = get.number(card,player);
                    if(!number || typeof number != "number") number = 0;
                    const Key = `${name}-${nature}-${number.toString()}`;
                    if(storage.has(Key)) continue;
                    storage.add(Key);
                    toGainCards.push(card);
                    if (toGainCards.length + keepCards.length >= getNum) break;
                }
                if (toGainCards.length > 0) await player.gain(toGainCards,`gain2`);
            }
        },
        "_priority": 0,
    },    
    //文鸯
    thunderquedi:{
        audio:"ext:银竹离火/audio/character/skill:2",
        trigger:{
            player:"useCardToPlayered",
        },
        locked:false,
        direct:true,
        filter:function(event, player) {
            const targets = event.targets;
            if (!targets || targets.length !== 1) return false;
            const card = event.card;
            if (!card) return false;
            return card.name == "sha" || card.name == "juedou";
        },
        quediAI(trigger, player){
            const target = trigger.targets[0];
            function getButtonLinks() {
                let list = [];
                if (target.countGainableCards(player, "he") > 0) {
                    list.push(0);
                    list.push(2);
                }
                list.push(1);
                return list;
            }
            function getchoices() {
                const cardname = trigger.card.name;
                const PTagkey1 = player.hasSkillTag("nothunder", false, target);
                const PTagkey2 = player.hasSkillTag("nodamage", false, target);
                const TTagkey1 = target.hasSkillTag("filterDamage", false, player);
                const TTagkey2 = target.hasSkillTag("nodamage", false, player);
                const TTagkey3 = target.hasSkillTag("freeShan", false, player);
                const TTagkey4 = target.hasSkillTag("respondShan", false, player);
                const TTagkey5 = target.hasSkillTag("respondSha", false, player);
                if (get.attitude(player, target) >= 2) return -5;
                const links = getButtonLinks();
                if (links.includes(2)) {//含有第三选项的判断：即可以执行两项的判断
                    if(target.hp - 2 > 0) {
                        if(PTagkey1 || PTagkey2) return 1;
                        if (extFunction.getAliveNum(player,1) <= 0 || TTagkey1 || TTagkey2) {
                            if (links.includes(0)) return 0;
                            return -5;
                        }
                        if (cardname == "sha") {
                            if(TTagkey3 || TTagkey4 || target.hasShan()) {
                                if (links.includes(0)) return 0;
                                return -5;
                            }
                            return 1;
                        }
                        if (cardname == "juedou") {
                            const PshaCards = player.getCards("hes").filter(c => c.name == "sha");
                            const TshaCards = target.getCards("hes").filter(c => c.name == "sha");
                            if(TTagkey5 || target.hasSha()) {
                                if (PshaCards.length >= TshaCards.length) return 1;
                            }
                        }
                        if (links.includes(0)) return 0;
                        return -5;
                    } else {
                        if(PTagkey1 || PTagkey2) return 2;
                        if (extFunction.getAliveNum(player,1) <= 0 || TTagkey1 || TTagkey2) return 0;
                        if (cardname == "sha") {
                            if(TTagkey3 || TTagkey4 || target.hasShan()) return 0;
                            return 2;
                        }
                        if (cardname == "juedou") {
                            const PshaCards = player.getCards("hes").filter(c => c.name == "sha");
                            const TshaCards = target.getCards("hes").filter(c => c.name == "sha");
                            if(TTagkey5 || target.hasSha()) {
                                if (PshaCards.length >= TshaCards.length) return 2;
                            }
                        }
                        return 0;
                    }
                }
                if (links.includes(1)) {//含有第二选项的判断
                    if(PTagkey1 || PTagkey2) return 1;
                    if (extFunction.getAliveNum(player,1) <= 0 || TTagkey1 || TTagkey2) {
                        if (links.includes(0)) return 0;
                        return -5;
                    }
                    if (cardname == "sha") {
                        if(TTagkey3 || TTagkey4 || target.hasShan()) {
                            if (links.includes(0)) return 0;
                            return -5;
                        }
                        return 1;
                    }
                    if (cardname == "juedou") {
                        const PshaCards = player.getCards("hes").filter(c => c.name == "sha");
                        const TshaCards = target.getCards("hes").filter(c => c.name == "sha");
                        if(TTagkey5 || target.hasSha()) {
                            if (PshaCards.length >= TshaCards.length) return 1;
                        }
                    }
                    if (links.includes(0)) return 0;
                    return -5;
                }
                if (links.includes(0)) return 0;
                return -5;
            }
            return getchoices();
        },
        async content(event, trigger, player) {
            const target = trigger.targets[0];
            async function quedi(choices = 0) {
                if (choices === 0) {
                    const ecards = target.getGainableCards(player,"e");
                    const hcards = target.getGainableCards(player,"h");
                    if (ecards.length > 0) await player.gainPlayerCard(target, true, "e");
                    if (hcards.length > 0) await player.gainPlayerCard(target, true, "h");
                } else if (choices === 1) {
                    player.link(true);
                    player.damage(1, "thunder", "nosource");
                    trigger.getParent().baseDamage++;
                } else if (choices === 2) {
                    await quedi(0);
                    await quedi(1);
                }
            }
            const list = [
                setColor("〖冲坚〗：获得") + get.translation(target) + "的手牌区及装备区各一张牌",
                setColor("〖椎锋〗：受到一点无来源的⚡伤害，并令") + get.translation(trigger.card) + "伤害+1",
                setColor("〖背水〗：减一点体力上限并执行所有选项"),
            ];
            const result = await player.chooseButton(["〖却敌〗：请选择一项执行之！",
                [list.map((item, i) => { return [i, item] }), "textbutton",],
            ]).set("filterButton", function (button) {
                if (button.link === 0) return target.countGainableCards(player, "he") > 0;
                if (button.link === 1) return true;
                if (button.link === 2) return target.countGainableCards(player, "he") > 0;
            }).set("selectButton", 1).set("ai", function (button) {
                const getchoices = get.info('thunderquedi').quediAI(trigger, player);
                if(getchoices < 0) return false;
                switch (button.link) {
                    case 0:
                        return getchoices == 0;
                    case 1:
                        return getchoices == 1;
                    case 2:
                        return getchoices == 2;
                }
            }).forResult();
            if (result.bool) {
                player.logSkill(event.name);
                player.tempDisSkills('thunderquedi');
                const choices = result.links;
                if (choices.includes(0)) await quedi(0);
                if (choices.includes(1)) await quedi(1);
                if (choices.includes(2)) {
                    player.loseMaxHp();
                    player.draw();
                    await quedi(2);
                }
            }
        },
        ai:{
            "directHit_ai":true,
            unequip_ai: true,
            expose:0.5,
            threaten: 3,
            skillTagFilter: async function(player, tag, arg) {
                if (tag !== "directHit_ai" || !arg || !arg.card || !arg.target || (arg.card.name != "sha" && arg.card.name != "juedou")) {
                    return false;
                }
                if (arg.target.countCards("h") == 1 && (arg.card.name != "sha" || !arg.target.hasSkillTag("freeShan", false, {
                    player: player,
                    card: arg.card
                }) || player.hasSkillTag("unequip", false, {
                    name: arg.card ? arg.card.name : null,
                    target: arg.target,
                    card: arg.card
                }) || player.hasSkillTag("unequip_ai", false, {
                    name: arg.card ? arg.card.name : null,
                    target: arg.target,
                    card: arg.card
                }))) {
                    return true;
                }
                return false;
            },
        },
        "_priority":0,
    },
    thunderlvli: {
        audio: "ext:银竹离火/audio/character/skill:2",
        trigger: {
            source: "damageBegin",
            player: "damageBegin",
            global: "phaseEnd",
        },
        locked:false,
        async init(player,skill) {
            if (!player.thunderlvli_used) player.thunderlvli_used = false;
        },
        filter: function(event, player, name) {
            if (name === "phaseEnd") return player.thunderlvli_used;
            if (name === "damageBegin") {
                if (!event.source) return false;
                return event.num > 0 && !player.thunderlvli_used;
            }
            return false;
        },
        /** @param {Player} player */
        shouyi(player) { 
            const numPhaseEnd = Math.min(player.maxHp, 7);//回合结束后的手牌数
            const numchange = Math.min(player.hp, 7);
            const weis = game.players.filter(o => o.group == 'wei');
            const numdraw = Math.min(weis.length + player.maxHp, 7);
            const cards = player.getCards('he'), cards_e = player.getCards('e');
            const endNum = Math.max(numchange - cards.length, 0) +  numdraw;//damage的最终值。
            const Phase = _status.currentPhase === player;
            const selfSaves = player.getCards('hes').filter(card => player.canSaveCard(card, player));
            if(Phase) {
                return selfSaves.length > 0? endNum - cards.length : 1;
            } else {
                return selfSaves.length > 0? numPhaseEnd + cards_e.length * 0.55  - endNum : 1;
            }
        },
        async cost(event, trigger, player) {
            const Time = event.triggername;
            const map = { type: null, numMap:{ number1 : 0, number2 : 0 } };
            const numPhaseEnd = Math.min(player.maxHp, 7);
            const numchange = Math.min(player.hp, 7);
            const weis = game.players.filter(o => o.group == 'wei');
            const numdraw = Math.min(weis.length + player.maxHp, 7);
            switch (Time) {
                case "phaseEnd":
                    player.thunderlvli_used = false; 
                    map.type = "phase";
                    map.numMap.number1 = numPhaseEnd;
                    break;
                case "damageBegin": 
                    const prompt = setColor("〖膂力〗：是否将区域内牌数调整至"+ get.cnNumber(numchange) +"张？若如此做，随机从牌堆或弃牌堆中获得") + 
                        get.cnNumber(numdraw) + setColor("张「副类别不同且牌名不同」的牌，则该回合结束后将手牌调整至"+ get.cnNumber(numPhaseEnd) +"张。");
                    const result = await player.chooseBool(prompt).set('ai', () => {
                        return get.info("thunderlvli").shouyi(player) > 0;
                    }).forResult();
                    if (result.bool) {
                        player.thunderlvli_used = true;
                        map.type = "damage";
                        map.numMap.number1 = numchange;
                        map.numMap.number2 = numdraw;
                    }
                    break;
            }
            if(map.type !== null) {
                event.result = {
                    bool: true,
                    cost_data: map,
                };
            }
        },
        async content(event, trigger, player) {
            const {type, numMap} = event.cost_data;
            if(type && numMap) {
                const {number1, number2} = numMap;
                switch (type) {
                    case "phase":
                        await player.changeCardsTo(number1, 'h');
                        break;
                    case "damage": 
                        await player.changeCardsTo(number1, 'he');
                        await player.gainNames_Subtypes(number2);
                        break;
                }
            }
        },
        ai:{
            maixie:true,
            "maixie_hp":true,
            threaten: 3,
            skillTagFilter: function (player, tag, arg) {
                switch (tag) {
                    case "maixie": return true;
                    case "maixie_hp": return true;
                    default: return false;
                }
            },
            effect:{
                target:function(card, player, target) {
                    if (target.thunderlvli_used) return;
                    if (get.tag(card, "damage")) {
                        if (!target.hasFriend()) return;
                        if (player.hasSkillTag("jueqing", false, target)) return [1, -2];
                        if (getAliveNum(target, get.tag(card, "damage")) <= 1) return [1, -2];
                        return [1, get.info("thunderlvli").shouyi(target)];
                    }
                },
            },
        },
        "_priority": 0,
    },
    thunderchoujue:{
        audio:"ext:银竹离火/audio/character/skill:2",
        trigger:{
            global:"dieAfter",
        },
        forced:true,
        direct:true,
        filter:function(event,player){
            if(_status.currentPhase !== player) return false;
            return event.source && event.source == player;
        },
        async content(event, trigger, player) {
            game.log(player, "发动了", "#g〖仇决〗","重置了〖却敌〗的使用次数！", );
            player.gainMaxHp();
            player.recover();
            player.draw();
            player.removeDisSkills('thunderquedi');
        },
        "_priority":0,
    },
    //钟会
    thunderyulei:{
        audio:"ext:银竹离火/audio/character/skill:2",
        mark:true,
        marktext:"⚡",
        intro:{
            content:"expansion",
            markcount:"expansion",
            name:"<font color= #0088CC>御雷</font>",
        },
        trigger:{
            player:["damageBegin4","phaseUseBegin","phaseUseEnd"],
            source:["damageBegin4"],
        },
        locked:true,
        async init(player, skill) {

        },
        async onremove(player, skill) {
            const cards = player.getExpansions(skill);
            if (cards.length) player.loseToDiscardpile(cards);
            player.unmarkSkill('thunderyulei');
        },
        filter(event, player, name) {
            if (player.getExpansions('thunderyulei').length > 2) return false;
            if (name == 'phaseUseBegin' || name == 'phaseUseEnd') {
                return true;
            } else {
                if (!event.card || !event.source) return false;
                const cards = event.cards;
                if(!cards || cards.length === 0) return false;
                return event.num > 0;
            }
        },
		getIndex(event, player) {
            const count = event.num || 1;
			return count;
		},
        async cost(event, trigger, player) {
            const exCardsNum = player.getExpansions('thunderyulei').length;
            if(exCardsNum > 2) return;
            await player.draw();
            const cards = player.getCards('he');
            if(!cards.length) return;
            const prompt = setColor("〖御雷〗：请选择一张牌置于你的武将牌上作为⚡标记。");
            const result = await player.chooseCard(prompt, 'he', true, (card) => {
                return cards.includes(card);
            }).set('ai',  (card) => {
                const sorted = cards.sort((a, b) => get.value(a,player) - get.value(b,player));
                return card === sorted[0];
            }).forResult();
            if (result.bool) {
                const map = { cards: [], targets: [] };
                const card = result.cards[0];
                map.cards.push(card);
                if(exCardsNum + 1 > 2) {
                    const targets = game.filterPlayer(o => o.isIn() && o != player);
                    if(targets.length) {
                        const prompt2 = setColor("〖御雷〗：请选择一名其他角色与其均横置并弃置一张牌，然后本技能失效至本回合结束。");
                        const resultTarget = await player.chooseTarget(prompt2, 1, function (card, player, target) {
                            return targets.includes(target);
                        }).set('ai', function (target) {
                            const enemies = getEnemies(player,targets);
                            if (enemies.length > 0) {
                                const notLinked = enemies.filter(o => !o.isLinked());
                                if (notLinked.length > 0) return target === notLinked[0];
                                return target === enemies[0];
                            }
                            return target === extFunction.randomGet(targets);
                        }).set('forced', true).forResult();
                        if (resultTarget.bool) {
                            map.targets.push(resultTarget.targets[0]);
                        }
                    }
                }
                event.result = {
                    bool: true,
                    targets: map.targets,//log日志
                    cost_data: map,
                };
            }
        },
        async content(event, trigger, player) {
            const { cards, targets } = event.cost_data;
            if (cards && cards.length > 0) {
                await player.addToExpansion(cards, 'giveAuto', player).set('gaintag',['thunderyulei']);
                await player.addTempSkill('thunderyulei_maxHandcard');
            }
            if (targets && targets.length > 0) {
                player.line(targets, 'thunder');
                player.link(true);
                await player.chooseToDiscard(1, 'he', true);
                for (const target of targets) {
                    target.link(true);
                    target.chooseToDiscard(1, 'he', true);
                }
                player.tempDisSkills('thunderyulei');
            }
        },
        ai:{
            expose:0.25,
            threaten: 1,
        },
        subSkill:{
            maxHandcard: {
                mod:{
                    maxHandcard:function (player, num) {
                        const cards = player.getExpansions('thunderyulei') || [];
                        return num + cards.length;
                    },
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                sub: true,
                sourceSkill: "thunderyulei",
                "_priority": Infinity,
            },
        },
        "_priority":0,
    },
    thunderfulong:{
        audio:"ext:银竹离火/audio/character/skill:2",
        mark:true,
        marktext:"<font color= #0088CC>缚龙</font>",
        intro:{
            content:function(storage, player) {
                let nummark = player.countMark('thunderfulong');
                return '<font color= #0088CC>当前已使用次数=　</font>' + nummark;
            },
            name:"<font color= #0088CC>缚龙</font>",
        },
        trigger:{
            source:"damageEnd",
            player:"damageEnd",
        },
        locked:false,
        getDrawNum(event) {
            let num = 0;
            let cards = [];
            if(!event || typeof event !== 'object' || Object.keys(event).length === 0) return num;
            if(get.itemtype(event) === 'event') {
                const card = event.card;
                if(card) {
                    if(card.cards && Array.isArray(card.cards) && card.cards.length > 0) {
                        cards = card.cards;
                    } else if(event.cards && Array.isArray(event.cards) && event.cards.length > 0) {
                        cards = event.cards;
                    } else {
                        cards = [card];
                    }
                }
            } else if(('name' in event) && typeof event.name === 'string' && lib.card[event.name]) {
                if(('cards' in event) && Array.isArray(event.cards) && event.cards.length > 0) {
                    cards = event.cards;
                } else {
                    cards = [event];
                }
            }
            if(cards.length === 0) return num;
            for (const card of cards) {
                const add = getCardSuitNum(card) + getCardNameNum(card);
                num += add;
            }
            return num;
        },
		getIndex(event, player) {
			return event.num;
		},
        filter(event, player, name) {
            const numdraw = get.info('thunderfulong').getDrawNum(event);
            if(numdraw <= 0) return false;
            return event.num > 0 && player.getExpansions('thunderyulei').length > 0;
        },
        shouyi(event, player) { 
            const numdraw = get.info('thunderfulong').getDrawNum(event);
            const numdis = Math.floor((numdraw) / 2);
            /**
             * 负面效果计算
             * 你将区域内牌数调整至三翻面横置并受到一点无来源的⚡伤害，然后本技能失效至该回合结束
             */
            let debuff = 0;
            const getdebuff = player.countMark('thunderfulong') + 1 - player.getDamagedHp();
            if (getdebuff > 0) {//即将达到负面效果
                const sum = player.getCards('he').length + numdraw - numdis;
                if (player.getAliveBool(1,true)) {
                    debuff = 3 - sum - 0.5 - 1;
                } else { 
                    debuff = - Infinity;
                }
            }
            return Math.max(numdraw - numdis + debuff, -2);
        },
        async cost(event, trigger, player) {
            const numdraw = get.info('thunderfulong').getDrawNum(trigger);
            const numdis = Math.floor((numdraw) / 2);
            let prompt = setColor("〖缚龙〗：是否弃置一张⚡标记：然后随机获得"+ get.cnNumber(numdraw) + "张点数不同且牌名不同的牌，并弃置"+ get.cnNumber(numdis) + "张牌？");
            if(numdis <= 0) {
                prompt = setColor("〖缚龙〗：是否弃置一张⚡标记：然后随机获得"+ get.cnNumber(numdraw) + "张点数不同且牌名不同的牌？");
            }
            if(!player.getExpansions('thunderyulei').length) return;
            const result = await player.chooseCardButton(player.getExpansions('thunderyulei'), prompt).set('ai', function(button) {
                return get.info('thunderfulong').shouyi(trigger,player) >= 0;
            }).forResult();
            if (result.bool) {
                player.addMark('thunderfulong', 1);
                event.result = {
                    bool: true,
                    cost_data: result.links,
                };
            }
        },
        async content(event, trigger, player) {
            const cards = event.cost_data;
            if(cards && Array.isArray(cards) && cards.length > 0) {
                await player.discard(cards);
                const numdraw = get.info('thunderfulong').getDrawNum(trigger);
                const numdis = Math.floor((numdraw) / 2);
                await player.specifyCards('number&&name',numdraw);
                await player.chooseToDiscard(numdis, 'he', true);
            }
            if (player.countMark('thunderfulong') > player.getDamagedHp()) {
                player.tempDisSkills('thunderfulong');
                await player.changeCardsTo(3, 'he');
                player.turnOver();
                player.link(true);
                player.damage(1, "thunder", "nosource");
            }
            player.when({ global:["phaseBegin","phaseEnd"] }).filter((event2, player2, name2) => {
                return true;
            }).step(async (event2, trigger2, player2) => {
                player2.clearMark('thunderfulong');
                await player2.removeSkill(event2.name);
            });
        },
        ai:{
            maixie:true,
            maixie_hp:true,
            threaten: 1.5,
            skillTagFilter: function (player, tag, arg) {
                switch (tag) {
                    case "maixie": return true;
                    case "maixie_hp": return true;
                    default: return false;
                }
            },
            effect:{
                target:function (card, player, target) {
                    const shouyi = get.info('thunderfulong').shouyi;
                    if (get.tag(card, "damage") && card.cards && card.cards.length > 0) {
                        if (!target.hasFriend()) return;
                        if (player.hasSkillTag("jueqing", false, target)) return [1, -2];
                        return [get.tag(card, "damage"), shouyi(card,target) - get.tag(card, "damage")];
                    }
                    if (get.tag(card, "recover") && _status.currentPhase == target && !target.needsToDiscard()) {
                        const compareNum = Math.ceil(target.maxHp / 3);
                        if (target.hp >= compareNum) return [1, -2];
                    }
                },
                player:function (card, player, target) {
                    const shouyi = get.info('thunderfulong').shouyi;
                    const key1 = card.cards && card.cards.length > 0;
                    const key2 = get.tag(card, "damage") && get.attitude(player, target) < 2 && !player.hasSkillTag("jueqing", false, target);
                    if (key1 && key2) return [get.tag(card, "damage"), shouyi(card, player)];
                },
            },
        },
        "_priority":0,
    },
    thunderyujun:{
        audio:"ext:银竹离火/audio/character/skill:2",
        trigger:{
            global:["dying"],
        },
        locked:false,
        fettersSkill:(skill, player)=> ["姜维"],
        categories(skill, player) {
            return extGet.checkFettersSkill(skill, player) ? ["羁绊技"] : [];
        },
        async init (player, skill) {
            if (!player.thunderyujun_used) player.thunderyujun_used = false;
        },
        async onremove(player, skill) {
            
        },
        filter:function(event, player, name) {
            if (player.thunderyujun_used) return false;
            return player.getExpansions('thunderyulei').length > 0 && event.player != player;
        },
        async cost(event, trigger, player) {
            const cards = player.getExpansions('thunderyulei');
            if(!cards || cards.length == 0) return;
            const target = trigger.player;
            const prompt = setColor("〖与君〗：每轮游戏限一次，是否要选择一张⚡标记并横置，然后令" + get.translation(target) + "获得此牌并展示之？");
            const chooseButton = await player.chooseCardButton(cards,prompt, 1).set("ai", function (button) {
                const sorted = cards.sort((a, b) => {
                    const aValue = get.value(a, target);
                    const bValue = get.value(b, target);
                    if (bValue && aValue && aValue !== bValue) return bValue - aValue;
                    else return getCardNameNum(b) - getCardNameNum(a);
                });
                function useSkill() {
                    if (player.identity == "zhong" && target.identity == "zhu") return get.recoverEffect(target,player,player) > 0;
                    const att = get.attitude (player, target);
                    if (att < 2) return false;
                    return get.recoverEffect(target,player,player) > 0;
                }
                if (useSkill()) {
                    const top2 = sorted.slice(0, 2);
                    if(top2.includes(button.link)) return 1;
                    else return 0;
                } else {
                    return false;
                }
            }).forResult();
            if (chooseButton.bool) {
                player.thunderyujun_used = true;
                player.$fullscreenpop("与君", "fire");
                player.link(true);
                const cards = chooseButton.links;
                await target.gain(cards,player,'giveAuto','bySelf');
                /**@type {Player[]} */
                const fetters = player.getFettersCharacters('thunderyujun');
                const goonTargets = [...new Set([trigger.player, ...fetters])];
                player.when({ global:["roundStart"] }).filter((event2, player2, name2) => {
                    return player2.thunderyujun_used;
                }).step(async (event2, trigger2, player2) => {
                    game.log(player2, '因上轮使用技能', '#g【与君】', '，现即将横置并受到一点无来源的🔥伤害！');
                    const logPS = goonTargets.filter(o => o.isIn());
                    if(logPS.length > 0) {
                        player2.logSkill('thunderyujun',logPS,"fire");
                    } else {
                        player2.logSkill('thunderyujun');
                    }
                    player2.thunderyujun_used = false;
                    player2.link(true);
                    player2.damage(1, "fire", "nosource");
                    await player2.removeSkill(event2.name);
                });
                event.result = {
                    bool: true,
                    targets: goonTargets,//log日志
                    cost_data: {
                        cards: cards,
                        targets: goonTargets,
                    },
                };
            }
        },
        async content(event, trigger, player) {
            const { cards, targets } = event.cost_data;
            if(cards && cards.length > 0) {
                const NameNum = getCardNameNum(cards[0]) || 0;
                const prompt = setColor("〖与君〗：展示牌的牌名字数为：" + NameNum + "。");
                await trigger.player.showCards(cards[0], prompt);
                const fettersSkill = async (target) => {
                    await target.recover();
                    if (NameNum > 0) await target.draw(NameNum);
                };
                if(targets && targets.length > 0) {
                    for (const target of targets) {
                        await fettersSkill(target);
                    }
                }
            }
        },
        ai:{
            expose:1,
            threaten: 1.5,
        },
        "_priority":Infinity,
    },
};