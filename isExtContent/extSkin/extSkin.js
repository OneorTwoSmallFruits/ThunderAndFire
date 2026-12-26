import { lib, game, ui, get, ai, _status } from "../../../../noname.js";
import { Card, Character, GameEvent, Player, VCard, Content } from '../../../../noname/library/element/index.js';
import { extLib, extFunction, extGame, extGet, extPlayer, extAI} from "../main.js";
/** @typedef {import('../extLib/settings/extConfig.js').SkinData} SkinData */
class yzlhSkin {
    /**
     * @type {typeof lib.element.Player.prototype}
     */
    player;
    constructor() {
        if (this.player) {
            Object.setPrototypeOf(this, this.player);
        }
    };
    extSkinBasicPath() {
        return lib.init.getCurrentFileLocation(import.meta.url);
    };
    /**
     * 获得玩家的皮肤ID或路径。
     * @param {Player} player - 代表玩家的对象。
     * @param {boolean} [isPath=false] - 如果为true，则返回皮肤的完整路径；如果为false，则返回皮肤的名称。
     * @example
     * game.me.getSkinID();
     * game.me.getSkinID(true) // 返回完整路径
     * @returns {string | undefined} - 返回玩家皮肤的名称或路径，如果玩家对象无效或未找到皮肤，则返回undefined。
     */
    getSkinID(isPath = false){
        const player = this.player;
        if(get.itemtype(player) !== "player") return undefined;
        return extGet.playerSkinID(player,isPath);
    };
    /**
     * 银竹离火皮肤更换函数 - 仅限主将使用
     * @param {string | number} to - 目标皮肤名称或ID。
     * @example
     * game.me.changeSkins(0); // 更换为默认皮肤
     * game.me.changeSkins(1);
     */
    changeSkins(to){
        const result = { bool: false, from:``, to:`` };
        const player = this.player;
        if(get.itemtype(player) !== "player") return result;
        const name = player.name;
        const skinIDs = player.getSkinID_new();
        const firstid = skinIDs[0];
        result.from = firstid;
        const yzlhSkinIDs = this.#getYzlhSkinIDs(name);
        if(!yzlhSkinIDs.length) return result;
        if(!yzlhSkinIDs.includes(firstid)) return result;
        let toChange = firstid;
        if(typeof to === 'string' && yzlhSkinIDs.includes(to)) {
            toChange = to;
        } else if(typeof to === 'number') {
            const num = Math.max(Math.round(to), 0);
            if(num === 0) toChange = `${name}`;
            else toChange = `${name}` + num.toString();
        }
        result.to = toChange;
        if(!yzlhSkinIDs.includes(toChange) || toChange === firstid) return result;
        const skin = this.#getYzlhSkin(name, toChange);
        if(!skin) return result;
        const getConfig = extGet.yzlhConfig('TAFset_lutou', false);
        const path = getConfig === 2 ? skin.skinpath2 : skin.skinpath;
        game.broadcastAll((player, from, to, path) => {
            const effectPath = '银竹离火/audio/effect/';// 音效路径
            game.playAudio('..', 'extension', effectPath, 'changeSkin');
            player.tempname.remove(from);
            player.tempname.add(to);
            player.skin.name = to;
            player.node.avatar.setBackgroundImage(path);
            player.node.avatar.show();
        }, player, result.from, result.to, path);
        result.bool = true;
        return result;
    };
    /**
     * 获得玩家的皮肤ID或路径。
     * @param {boolean} [isPath=false] - 是否返回皮肤的完整路径。
     * @returns {string[]} 返回一个包含玩家皮肤ID或路径的数组。
     * @example 
     * game.me.getSkinID_new() // 返回皮肤ID数组
     * game.me.getSkinID_new(true) // 返回皮肤路径数组
     */
    getSkinID_new(isPath = false){
        const ids = [];
        const player = this.player;
        if(get.itemtype(player) !== "player") return ids;
        /**@type {string[]}*/
        const paths = this.#getYzlhSkinPath(player);
        if(isPath) return paths;
        if(!paths.length) return ids;
        for(const path of paths){
            const pathParts = path.split('/');
            const fileName = pathParts[pathParts.length - 1];
            const skinName = fileName.replace(/\.[^/.]+$/, "");
            ids.push(skinName);
        }
        return ids;
    };
    /**
     * 获取玩家技能语音播报路径列表及对应的台词列表
     * @param {string} skill 
     * @returns {{audioList:[], textList:[]}}
     * @example
     * game.me.getYzlhSkillAudio();    
     */
    getYzlhSkillAudio(skill){
        const result = { audioList:[], textList:[] };
        const player = this.player;
        if(get.itemtype(player) !== "player") return result;
        let list = [];
        const skinIDs = player.getSkinID_new();
        const skinsMap = extLib.yzlhSkinsMap;
        let hasSkin = false;
        for(const [name, skins] of skinsMap) {
            for(const skin of skins) {
                const id = skin.skinid;
                if(skinIDs.includes(id)) {
                    if(skill in skin.audio.skill) {
                        hasSkin = true;
                        list = [skin.audio.skill[skill]];
                        break;
                    }
                } else {
                    if(skill in skin.audio.skill) {
                        list.push(skin.audio.skill[skill]);
                    }
                }
            }
            if(hasSkin) break;
        }
        if(!list.length) return result;
        return extFunction.randomGet(list);
    };
    /**
     * 获取玩家阵亡语音播报路径列表及对应的台词列表，仅限播报主将阵亡语音
     * @param {string} skill 
     * @example
     * game.me.getYzlhDieAudio();
     */
    getYzlhDieAudio(){
        const result = { audioList:[], textList:[] };
        const player = this.player;
        if(get.itemtype(player) !== "player") return result;
        const skinIDs = player.getSkinID_new();
        const firstid = skinIDs[0];
        const skin = this.#getYzlhSkin(player.name, firstid);
        if(!skin) return result;
        if(!skin.audio) return result;
        return skin.audio.die;
    };
    /**
     * 本扩展播报武将的专属卡牌语音
     * @param {GameEvent|VCard|string|Card} evt 
     * @example
     * game.me.playCharacterCardAudio('juedou');//用临泽孙策
     */
    playCharacterCardAudio(evt){
        const player = this.player;
        if(get.itemtype(player) !== "player") return;
        const skinIDs = player.getSkinID_new();
        const firstid = skinIDs[0];
        const skin = this.#getYzlhSkin(player.name, firstid);
        if(!skin) return;
        if(!skin.voice) return;
        const { card } = skin.voice;
        if(!card || typeof card !== 'object' || card === null) return;
        let playCard;
        if(typeof evt === 'string' && lib.card[evt]) {
            playCard = { name: evt, isCard: true };
        } else {
            const type = get.itemtype(evt);
            switch(type) {
                case 'card': 
                case 'vcard':
                    playCard = evt;
                    break;
                case 'event': 
                    if(evt.card) playCard = evt.card;
                    break;
                default: 
                    return;
            }
        }
        if(!playCard) return;
        if(typeof playCard !== 'object' || playCard === null || !(`name` in playCard) || typeof playCard.name !== 'string') return;
        if(!lib.card[playCard.name]) return;
        let name = get.name(playCard, player);
        if(name === `sha`) {
            const nature = get.nature(playCard, player);
            if(typeof nature === 'string') name = `${name}_${nature}`;
        }
        if(!(name in card)) return;
        const chatList = card[name] || [];
        const basePath = ['..', 'extension', '银竹离火/audio/cards/characters', player.name];
        game.broadcastAll((name, chatList, evt, basePath, player)=> {
            if(evt && get.itemtype(evt) === "event") evt.audio = false;
            try {
                if(Array.isArray(chatList) && chatList.length) {
                    const chat = chatList[0];
                    if(typeof chat === 'string' && chat.length) {
                        player.chat(chatList[0]);
                    }
                }
                game.playAudio(...basePath, name);

            } catch (error) {
                console.error(`Failed to play audio for ${name}:`, error);
            }
        }, name, chatList, evt, basePath, player);
        return name;
    };
    /**
     * 玩家直接播放本扩展的卡牌语音
     * @param {GameEvent|VCard|string|Card} evt 
     * @example
     * game.me.playYzlhCardAudio('thundertenwintenlose');
     */
    playYzlhCardAudio(evt, nature = `fire`, isEffect = false){
        const player = this.player;
        if(get.itemtype(player) !== "player") return;
        let playCard;
        if(typeof evt === 'string' && lib.card[evt]) {
            playCard = { name: evt, isCard: true };
        } else {
            const type = get.itemtype(evt);
            switch(type) {
                case 'card': 
                case 'vcard':
                    playCard = evt;
                    break;
                case 'event': 
                    if(evt.card) playCard = evt.card;
                    break;
                default: 
                    return;
            }
        }
        if(!playCard) return;
        const name = get.name(playCard, player);
        const cards = extGet.yzlhCards();
        if(!cards.includes(name)) return;
        let sex = player.sex;
        if(!sex || typeof sex !== 'string') {
           sex = `male`;
        } else {
            sex = [`male`, `female`].includes(sex) ? sex : `male`;
        }
        const audioName = `${name}_${sex}`;
        let basePath = ['..', 'extension', '银竹离火/audio/cards/diyCards'];
        if(isEffect) {
            basePath = ['..', 'extension', '银竹离火/audio/cards/diyCards/effect'];
        }
        game.broadcastAll((audioName, basePath, name, nature, player)=> {
            try {
                player.$fullscreenpop(get.translation(name), nature);
                game.playAudio(...basePath, audioName);
            } catch (error) {
                console.error(`Failed to play audio for ${audioName}:`, error);
            }
        }, audioName, basePath, name, nature, player);
        return audioName;
    };
    /**
     * 杨戬特殊台词播报
     * @param {string|string[]} str 
     * @param {Player} [target] 
     * @param {string} [nature] - 指示线
     */
    tryYJCardAudio(str, target, nature = `thunder`){
        let chatList = [];
        if(typeof str === 'string') {
            chatList.push(str);
        } else if(Array.isArray(str)) {
            chatList = str.filter(item => typeof item === 'string');
        }
        if(!chatList.length) return;
        const player = this.player;
        if(get.itemtype(player) !== "player") return;
        const audioName = extFunction.randomGet(chatList);
        const basePath = ['..', 'extension', '银竹离火/audio/cards/yangjianCards'];
        game.broadcastAll((audioName, basePath, player, target, nature)=> {
            try {
                if(target) {
                    const type = get.itemtype(target);
                    if(type === "player" || type === "players") {
                        player.line(target, nature);
                    }
                }
                player.chat(audioName);
                game.playAudio(...basePath, audioName);

            } catch (error) {
                console.error(`Failed to play audio for ${audioName}:`, error);
            }
        }, audioName, basePath, player, target, nature);
        return audioName;
    };
    #getYzlhSkinPath(player){
        const paths = [];
        if(get.itemtype(player) !== "player") return paths;
        const list = [`avatar`,`avatar2`];
        for(const item of list){
            const path = player.node[item].style.backgroundImage;
            if(path) {
                const matches = path.match(/url\(["']?([^"']*)["']?\)/);
                paths.push(matches[1]);
            }
        }
        return paths;
    };
    #getYzlhSkinIDs(name){
        if(typeof name !== 'string') return [];
        const skinsMap = extLib.yzlhSkinsMap;
        if(!skinsMap.has(name)) return [];
        const skins = skinsMap.get(name) || [];
        return skins.map(skin => skin.skinid);
    };
    #getYzlhSkin(name, id){
        if(typeof name !== 'string') return undefined;
        if(typeof id !== 'string') return undefined;
        const skinsMap = extLib.yzlhSkinsMap;
        if(!skinsMap.has(name)) return undefined;
        const skins = skinsMap.get(name);
        return skins.find(skin => skin.skinid === id);
    };
};
let extSkin = new yzlhSkin();
extFunction.bindClassToPrototype(yzlhSkin, lib.element.Player.prototype, 'player');
export {
    yzlhSkin,
    extSkin,
}