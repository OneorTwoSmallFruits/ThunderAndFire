import { lib, game, ui, get, ai, _status } from "../../../../noname.js";
import { Card, Character, GameEvent, Player, VCard, Content } from '../../../../noname/library/element/index.js';
import { extFunction, myCopyFuncs } from "../main.js";
const { setColor } = extFunction;//银竹离火部分函数
/**
 * 本扩展覆写的函数
 * @update 最后一次检查2026年8月4日
 */
const changeNewContent = {
    /** @param {GameEvent} event @param {GameEvent} trigger */
    async _save(event, trigger) {
        event.dying = trigger.player;
        /**@type {Player} */
        const dying = trigger.player;
        /**@type {number} */
        const dyingNum = dying.getDyingNum();
        const acted = /* @__PURE__ */ new Set();
        const needNum = dyingNum - dying.hp + 1;
        const prompt = `${get.translation(trigger.player)}濒死，需要${needNum}个桃，是否帮助？`;
        outer: while (!trigger.player.isDead()) {
            const player = event.player;
            acted.add(player);
            const taoEnemyConfig = lib.config.tao_enemy && dying.side !== player.side && lib.config.mode != "identity" && lib.config.mode != "guozhan" && !dying.hasSkillTag("revertsave");
            let result = { bool: false };
            if (!taoEnemyConfig && player.canSave(dying) && player.isIn()) {
                result = await player.chooseToUse({
                    filterCard(card, player2, name) {
                        const event2 = name || _status.event;
                        return lib.filter.cardSavable(card, player2, event2.dying);
                    },
                    filterTarget(card, player2, target) {
                        if (target != _status.event.dying) {
                            return false;
                        }
                        if (!card) {
                            return false;
                        }
                        const info = get.info(card);
                        if (!info.singleCard || ui.selected.targets.length == 0) {
                            let mod = game.checkMod(card, player2, target, "unchanged", "playerEnabled", player2);
                            if (mod == false) {
                                return false;
                            }
                            mod = game.checkMod(card, player2, target, "unchanged", "targetEnabled", target);
                            if (mod !== "unchanged") {
                                return mod ?? false;
                            }
                        }
                        return true;
                    },
                    prompt,
                    prompt2: `当前体力：${dying.hp}`,
                    ai1(card) {
                        const player2 = get.player();
                        if (typeof card == "string") {
                            const info = get.info(card);
                            if (info.ai && info.ai.order) {
                                if (typeof info.ai.order == "number") {
                                    return info.ai.order;
                                } else if (typeof info.ai.order == "function") {
                                    return info.ai.order(null, player2);
                                }
                            }
                        }
                        return 1;
                    },
                    ai2(target) {
                        const effect_use = get.effect_use(target);
                        if (effect_use <= 0) {
                            return effect_use;
                        }
                        return get.effect(target);
                    },
                    type: "dying",
                    targetRequired: true,
                    dying
                }).forResult();
            }
            
            if (event.finished) {
                break;
            }
            
            if (result.bool) {
                if (dying.hp > dyingNum || trigger.nodying || dying.nodying || !dying.isAlive() || dying.isOut() || dying.removed) {
                    trigger.untrigger();
                    break;
                }
            } else {
                let next = player.next;
                const cacheNext = /* @__PURE__ */ new Set();
                while (true) {
                    if (acted.has(next) || cacheNext.has(next)) {
                        break outer;
                    }
                    if (!next.isOut()) {
                        event.player = next;
                        break;
                    }
                    cacheNext.add(next);
                    next = next.next;
                }
            }
        }
    },
    damage: [
        async (event, trigger, player) => {
            event.forceDie = true;
            event.includeOut = true;
            if (event.unreal) {
                event.goto(4);
                return;
            }
            game.callHook("checkDamage1", [event, player]);
            await event.trigger("damageBegin1");
        },
        async (event, trigger, player) => {
            game.callHook("checkDamage2", [event, player]);
            await event.trigger("damageBegin2");
        },
        async (event, trigger, player) => {
            game.callHook("checkDamage3", [event, player]);
            await event.trigger("damageBegin3");
        },
        async (event, trigger, player) => {
            game.callHook("checkDamage4", [event, player]);
            event.trigger("damageBegin4");
        },
        async (event, trigger, player) => {
            const { num, source } = event;
            if (player.hujia > 0 && !player.hasSkillTag("nohujia") && !event.nohujia) {
                let damageAudioInfo = lib.natureAudio.hujia_damage[event.nature];
                if (!damageAudioInfo || damageAudioInfo == "normal") {
                    damageAudioInfo = `effect/hujia_damage${num > 1 ? "2" : ""}.mp3`;
                } else if (damageAudioInfo == "default") {
                    damageAudioInfo = `effect/hujia_damage_${event.nature}${num > 1 ? "2" : ""}.mp3`;
                } else {
                    damageAudioInfo = damageAudioInfo[num > 1 ? 2 : 1];
                }
                game.broadcastAll((damageAudioInfo2) => {
                    if (lib.config.background_audio) {
                        game.playAudio(damageAudioInfo2);
                    }
                }, damageAudioInfo);
            } else {
                let damageAudioInfo = lib.natureAudio.damage[event.nature];
                if (!damageAudioInfo || damageAudioInfo == "normal") {
                    damageAudioInfo = `effect/damage${num > 1 ? "2" : ""}.mp3`;
                } else if (damageAudioInfo == "default") {
                    damageAudioInfo = `effect/damage_${event.nature}${num > 1 ? "2" : ""}.mp3`;
                } else {
                    damageAudioInfo = damageAudioInfo[num > 1 ? 2 : 1];
                }
                game.broadcastAll((damageAudioInfo2) => {
                    if (lib.config.background_audio) {
                        game.playAudio(damageAudioInfo2);
                    }
                }, damageAudioInfo);
            }
            let str = event.unreal ? "视为受到了" : "受到了";
            if (source) {
                str += `来自<span class="bluetext">${source == player ? "自己" : get.translation(source)}</span>的`;
            }
            str += `${get.cnNumber(num)}点`;
            if (event.nature) {
                str += `${get.translation(event.nature)}属性`;
            }
            str += "伤害";
            game.log(player, str);
            if (player.stat[player.stat.length - 1].damaged == void 0) {
                player.stat[player.stat.length - 1].damaged = num;
            } else {
                player.stat[player.stat.length - 1].damaged += num;
            }
            if (source) {
                source.getHistory("sourceDamage").push(event);
                if (source.stat[source.stat.length - 1].damage == void 0) {
                    source.stat[source.stat.length - 1].damage = num;
                } else {
                    source.stat[source.stat.length - 1].damage += num;
                }
            }
            player.getHistory("damage").push(event);
            if (!event.unreal) {
                if (event.notrigger) {
                    player.changeHp(-num, false)._triggered = null;
                } else {
                    player.changeHp(-num, false);
                }
            }
            if (event.animate !== false) {
                player.$damage(source);
                const natures = (event.nature || "").split(lib.natureSeparator);
                game.broadcastAll(
                    (natures2, player2) => {
                        if (lib.config.animation && !lib.config.low_performance) {
                            if (natures2.includes("fire")) {
                                player2.$fire();
                            }
                            if (natures2.includes("thunder")) {
                                player2.$thunder();
                            }
                        }
                    },
                    natures,
                    player
                );
                const numx = player.hasSkillTag("nohujia") ? num : Math.max(0, num - player.hujia);
                player.$damagepop(-numx, natures[0]);
            }
            if (event.unreal) {
                event.goto(6);
            }
            if (!event.notrigger) {
                if (num == 0) {
                    await event.trigger("damageZero");
                    event._triggered = null;
                } else {
                    await event.trigger("damage");
                }
            }
        },
        /** @param {GameEvent} event @param {GameEvent} trigger @param {Player} player */
        async (event, trigger, player) => {
            const { source } = event;
            let next;
            const dyingNum = player.getDyingNum();
            if (player.hp <= dyingNum && player.isAlive() && !event.nodying) {
                await game.delayx();
                event._dyinged = true;
                next = player.dying(event);
            }
            if (source && lib.config.border_style == "auto") {
                let dnum = 0;
                for (const stat of source.stat) {
                    if (stat.damage != void 0) {
                        dnum += stat.damage;
                    }
                }
                if (dnum >= 2) {
                    if (lib.config.autoborder_start == "silver") {
                        dnum += 4;
                    } else if (lib.config.autoborder_start == "gold") {
                        dnum += 8;
                    }
                }
                if (lib.config.autoborder_count == "damage") {
                    source.node.framebg.dataset.decoration = "";
                    if (dnum >= 10) {
                        source.node.framebg.dataset.auto = "gold";
                        if (dnum >= 12) {
                            source.node.framebg.dataset.decoration = "gold";
                        }
                    } else if (dnum >= 6) {
                        source.node.framebg.dataset.auto = "silver";
                        if (dnum >= 8) {
                            source.node.framebg.dataset.decoration = "silver";
                        }
                    } else if (dnum >= 2) {
                        source.node.framebg.dataset.auto = "bronze";
                        if (dnum >= 4) {
                            source.node.framebg.dataset.decoration = "bronze";
                        }
                    }
                    if (dnum >= 2) {
                        source.classList.add("topcount");
                    }
                } else if (lib.config.autoborder_count == "mix") {
                    source.node.framebg.dataset.decoration = "";
                    switch (source.node.framebg.dataset.auto) {
                        case "bronze":
                            if (dnum >= 4) {
                                source.node.framebg.dataset.decoration = "bronze";
                            }
                            break;
                        case "silver":
                            if (dnum >= 8) {
                                source.node.framebg.dataset.decoration = "silver";
                            }
                            break;
                        case "gold":
                            if (dnum >= 12) {
                                source.node.framebg.dataset.decoration = "gold";
                            }
                            break;
                    }
                }
            }
            if (next) {
                return next.forResult();
            }
        },
        async (event, trigger, player) => {
            if (!event.notrigger) {
                await event.trigger("damageSource");
            }
        }
    ],
    dying: [
        /** @param {GameEvent} event @param {GameEvent} trigger @param {Player} player */
        async (event, trigger, player) => {
            const dyingNum = player.getDyingNum();
            event.forceDie = true;
            if (player.isDying() || player.hp > dyingNum) {
                event.finish();
                return;
            }
            _status.dying.unshift(player);
            game.broadcast(function(list) {
                _status.dying = list;
            }, _status.dying);
            await event.trigger("dying");
            game.log(player, "濒死");
        },
        /** @param {GameEvent} event @param {GameEvent} trigger @param {Player} player */
        async (event, trigger, player) => {
            const dyingNum = player.getDyingNum();
            delete event.filterStop;
            if (player.hp > dyingNum || event.nodying) {
                _status.dying.remove(player);
                game.broadcast((list) => {
                    _status.dying = list;
                }, _status.dying);
                event.finish();
            } else if (!event.skipTao) {
                let start = false;
                const starts = [_status.currentPhase, event.source, event.player, game.me, game.players[0]];
                for (const current of starts) {
                    if (get.itemtype(current) == "player" && game.players.concat(game.dead).includes(current)) {
                        start = game.players.slice().sortBySeat(current).find((i) => !i.isOut());
                        if (start) {
                            break;
                        }
                    }
                }
                if (start) {
                    const next = game.createEvent("_save");
                    next.player = start;
                    next._trigger = event;
                    next.triggername = "_save";
                    next.forceDie = true;
                    next.setContent("_save");
                    await next;
                }
            }
        },
        /** @param {GameEvent} event @param {GameEvent} trigger @param {Player} player */
        async (event, trigger, player) => {
            const dyingNum = player.getDyingNum();
            _status.dying.remove(player);
            game.broadcast((list) => {
                _status.dying = list;
            }, _status.dying);
            if (player.hp <= dyingNum && !event.nodying && !player.nodying) {
                await player.die(event.reason);
            }
        }
    ],
    /** @param {GameEvent} event @param {GameEvent} trigger @param {Player} player */
    async changeHp(event, trigger, player) {
        let { num } = event;
        const { originalHp } = event;
        event.originalMaxHp = player.maxHp;
        event.changedMaxHp = 0;
        game.getGlobalHistory().changeHp.push(event);
        if (num < 0 && player.hujia > 0 && event.getParent().name == "damage" && !player.hasSkillTag("nohujia") && !event.getParent().nohujia) {
            event.hujia = Math.min(-num, player.hujia);
            event.getParent().hujia = event.hujia;
            event.num += event.hujia;
            player.changeHujia(-event.hujia).type = "damage";
        }
        num = event.num;
        player.hp += num;
        if (isNaN(player.hp)) {
            player.hp = 0;
        }
        if (player.hp > player.maxHp) {
            player.hp = player.maxHp;
        }
        player.update();
        event.changedHp = player.getHp() - Math.max(0, originalHp);
        if (event.popup !== false) {
            player.$damagepop(num, "water");
        }
        const dyingNum = player.getDyingNum();
        if (_status.dying.includes(player) && player.hp > dyingNum) {
            _status.dying.remove(player);
            game.broadcast((list) => {
                _status.dying = list;
            }, _status.dying);
            let evt = event.getParent("_save");
            if (evt && evt.finish) {
                evt.finish();
            }
            evt = event.getParent("dying");
            if (evt && evt.finish) {
                evt.finish();
            }
        }
        await event.trigger("changeHp");
    },
    /** @param {GameEvent} event @param {GameEvent} trigger @param {Player} player */
    async loseHp(event, trigger, player) {
        const { num } = event;
        if (event.num <= 0) {
            event._triggered = null;
            return;
        }
        if (lib.config.background_audio) {
            game.playAudio("effect", "loseHp");
        }
        game.broadcast(function() {
            if (lib.config.background_audio) {
                game.playAudio("effect", "loseHp");
            }
        });
        game.log(player, "失去了" + get.cnNumber(num) + "点体力");
        await player.changeHp(-num);
        const dyingNum = player.getDyingNum();
        if (player.hp <= dyingNum && !event.nodying) {
            await game.delayx();
            event._dyinged = true;
            await player.dying(event);
        }
    },
    /** @param {GameEvent} event @param {GameEvent} trigger @param {Player} player */
    async loseMaxHp(event, trigger, player) {
        const { num } = event;
        game.broadcastAll(() => {
            if (lib.config.background_audio) {
                game.playAudio("effect", "loseMaxHp");
            }
        });
        game.log(player, `减少了${get.cnNumber(num)}点体力上限`);
        event.originalHp = player.getHp();
        event.originalMaxHp = player.maxHp;
        player.maxHp -= num;
        if (isNaN(player.maxHp)) {
            player.maxHp = 0;
        }
        event.changedMaxHp = player.maxHp - event.originalMaxHp;
        event.loseHp = Math.max(0, player.hp - player.maxHp);
        player.update();
        event.changedHp = player.getHp() - Math.max(0, event.originalHp);
        const dyingNum = player.getDyingNum();
        if (player.maxHp <= dyingNum) {
            await player.die(event);
        }
    },
};
const checkNeeedUpdate = async () => {
    const needUpdatelist = [];
    for(const name in myCopyFuncs) {
        if(Content[name]) {
            const result = extFunction.checkFuncIsUpdated(Content[name], myCopyFuncs[name], name);
            if(result.isSame === false) {
                needUpdatelist.push(name);
                console.warn(`《银竹离火》：本体函数有更新，因濒死临界值设定，而覆写的函数需要更新：`, name, result);
            }
        }
    }
    return needUpdatelist;
};
const needUpdatelist = await checkNeeedUpdate();
if(needUpdatelist.length > 0) {
    const funcnames = needUpdatelist.join(', ');
    alert(`《银竹离火》：本体函数有更新，因“濒死临界值设定”而覆写的函数需要更新，对应的函数名：${funcnames}。否则濒死临界值部分设定将失效。`);
} else {
    for(const name in changeNewContent) {
        Content[name] = changeNewContent[name];//有更新，修改这里！
    }
}
export {
    changeNewContent,
};