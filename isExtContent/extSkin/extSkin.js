import { lib, game, ui, get, ai, _status } from "../../../../noname.js";
import { Card, Character, GameEvent, Player, VCard, Content } from '../../../../noname/library/element/index.js';
import { extLib, extFunction, extGame, extGet, extPlayer, extAI} from "../main.js";
import { originalSkins, yzlhSkins, gonglve } from "../extSkin/yzlhSkins.js";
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
     * @description - 准备弃用 - 2026年6月15日
     * @returns {string | undefined} - 返回玩家皮肤的名称或路径，如果玩家对象无效或未找到皮肤，则返回undefined。
     */
    checkSkins(isPath = false){
        const player = this.player;
        if(get.itemtype(player) !== "player") return undefined;
        return extGet.playerSkinID(player,isPath);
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
     * 银竹离火皮肤更换函数
     * @param {...(number|string)} args - 可以传入数字作为皮肤后缀，或者传入字符串指定皮肤名称或图片格式。
     * @returns {string} - 返回更改后的皮肤ID。
     * @example
     * game.me.changeSkins(0); // 更换为默认皮肤
     * game.me.changeSkins(1);
     */
    changeSkins(){
        const player = this.player;
        if(get.itemtype(player) !== "player") return undefined;
        let toChange = player.name, format = 'png';
        const validFormats = ['jpg', 'png', 'gif', 'webp']; // 支持的图片格式
        const args = Array.from(arguments);
        for (const arg of args) {
            if (typeof arg === 'number') {
                toChange = arg === 0 ? player.name : player.name + arg.toString();
            } else if(typeof arg ==='string') {
                if (validFormats.includes(arg)) {
                    format = arg;
                } else if(arg.includes(player.name)) {
                    toChange = arg;
                }
            }
        }
        const skinsID = player.getSkinID();
        if(skinsID == toChange) return skinsID;
        game.broadcastAll(function(player,skinsID, toChange,format,extGet) {
            const getConfig = extGet.yzlhConfig('TAFset_lutou', false);
            const effectPath = '银竹离火/audio/effect/';// 音效路径
            game.playAudio('..', 'extension', effectPath, 'changeSkin');
            const newPath = getConfig === 2 ? 'loutou' : 'standard';
            let defaultPath = `extension/银竹离火/image/character/${newPath}/${player.name}.${format}`;
            if (toChange !== player.name) {
                defaultPath = `extension/银竹离火/image/ThunderAndFireSkins/${newPath}/${player.name}/${toChange}.${format}`;
            }
            player.tempname.remove(skinsID);
            player.tempname.add(toChange);
            player.node.avatar.setBackgroundImage(defaultPath);
            player.node.avatar.show();
        },player,skinsID, toChange,format,extGet);
        return player.getSkinID();
    };
    /**
     * 
     * @param  {...(string|'die')} args 
     * @example
     * game.me.getYzlhSkinAudio()
     */
    getYzlhSkinAudio(...args){
        const result = { audioList:[], textList:[] };
        const player = this.player;
        if(get.itemtype(player) !== "player") return result;
        const names = new Set();
        for(let i = 0; i < 6; i++) {
            const name = i === 0 ? player.name : player[`name${i}`];
            if(name && typeof name === 'string') names.add(name);
        }
        if(names.size !== 1) return result;
        const skinID = player.getSkinID();
        if(!skinID || !(skinID in extLib.myExtSkins)) return result;
        const audio = extLib.myExtSkins[skinID].audio
        if(!audio || typeof audio !== "object" || Object.keys(audio).length === 0) return result;
        let type = 'die';
        for(const arg of args) {
            if(typeof arg === 'string') type = arg;
        }
        if(type === 'die') {
            const audioDie = audio.die;
            if(audioDie) {
                const { audioList, textList } = audioDie;
                if(audioList && Array.isArray(audioList) && textList && Array.isArray(textList)) {
                    result.textList = textList;
                    result.audioList = audioList.map(item => `${item}.mp3`);
                }
            }
        } else {
            const audioSkillMap = audio.skill;
            if(audioSkillMap) {
                for(const skill in audioSkillMap) {
                    if(!audioSkillMap.hasOwnProperty(skill)) continue;
                    if(type !== skill) continue;
                    const extAudio = audioSkillMap[skill];
                    if(extAudio) {
                        const { audioList, textList } = extAudio;
                        if(audioList && Array.isArray(audioList) && textList && Array.isArray(textList)) {
                            result.textList = textList;
                            result.audioList = audioList.map(item => `${item}.mp3`);
                        }
                    }
                }
            }
        }
        return result;
    };
};
let extSkin = new yzlhSkin();
extFunction.bindClassToPrototype(yzlhSkin, lib.element.Player.prototype, 'player');
let scoreItem = ['<small>输出</small>', '<small>生存</small>', '<small>过牌</small>', '<small>控制</small>', '<small>辅助</small>', '<small>难度</small>'];
let colotItem = ['red', 'green', 'blue', 'navy', 'deeppink', 'brown'];
const qhlyExtSkin = {
    isExt: true, // 是否是扩展，一般填 true
    filterCharacter: function (name) {
        return extGet.yzlhCharacters(false).includes(name);
    },
    characterNameTranslate: function (name) {
        return get.translation(name);
    },
    characterTaici: function (name) {

    },
    characterInfo: function (name) {
        // 这里可以返回角色资料。如不返回则显示 get.characterIntro(name)。
        // return get.characterIntro(name); // 确认是否需要加上这一行
    },
    originSkinInfo: function (name) {
        const info = {
            TAF_shen_zhaoyun: '画师：DH',
            sun_simayi: '画师：木美人',
            sun_zhangchunhua: '画师：depp',
            TAF_sf_caocao: '画师：鬼画府',
            TAF_sf_liubei: '画师：鬼画府',
            TAF_sf_sunquan: '画师：鬼画府',
            moon_guojia: '画师：鬼画府',
            moon_zhugeliang: '画师：未知',
            moon_zhouyu: '画师：鬼画府',
            moon_simahui: '画师：凡果_Make',
            thunder_caochun: '画师：泽舟',
            fire_baosanniang: '画师：木美人',
            water_sunshangxiang: '画师：黯荧岛',
        };
        function setcolors(obj, color = '#FF2400') {
            if (typeof obj === 'object' && obj !== null) {
                for (let key in obj) {
                    if (obj.hasOwnProperty(key)) {
                        obj[key] = setcolors(obj[key], color);
                    }
                }
            } else if (typeof obj === 'string') {
                return `<small><font color="${color}">${obj}</font></small>`;
            }
            return obj;
        }
        setcolors(info)
        return info[name];
    },
    characterGonglve: function (name) {
        var gl = gonglve[name];
        if (!gl) return;
        if (typeof gl == 'string') return gl;
        var score = gl.score;
        var div = ui.create.div({
            position: 'relative',
            width: '90%',
            height: '50%',
            marginTop: '15px',
        });
        for (var i = 0; i < score.length; i++) {
            var element = score[i];
            var translate = scoreItem[i];
            var color = colotItem[i];
            var block = ui.create.div(div, '.block', {
                position: 'relative',
                width: '100%',
                height: 100 / score.length + '%',
            });
            ui.create.div(block, {
                width: '12%',
                innerHTML: translate,
                color,
            });
            var progress = document.createElement('progress');
            progress.max = 5; // 修改评分最高分为10
            progress.value = element;
            progress.className = color;
            block.appendChild(progress);
            ui.create.div(block, {
                width: '12%',
                innerHTML: `${element} / 5`, // 显示评分比例
                color: 'black',
                left: '85%',
            });
        }
        return {
            handleView: function (view) {
                view.innerHTML +=
                    '<br><font color=red>【武将评分】</font><br> ';
                view.appendChild(div);
                view.innerHTML +=
                    '<div style="position: relative;">' + gl.comment + '</div>';
            },
        };
    },        
    characterIntroduceExtra: function (name) {
        var arr = [];
        if (gonglve[name]) {
            arr.push({ name: '攻略', func: 'characterGonglve' });
        }
        if (arr.length) return arr;
    },
    prefix: 'extension/银竹离火/image/character/standard/', // 原皮前缀，标识原皮肤的位置。
    isLutou: game.getExtensionConfig("银竹离火", "TAFset_lutou") === '2', // 判断是否当前启用露头，没有露头皮肤可不需要此项。
    lutouPrefix: 'extension/银竹离火/image/character/lutou/', // 没有露头皮肤可不需要此项。
    skin: {
        standard: 'extension/银竹离火/image/ThunderAndFireSkins/standard/', // 可切换普通皮肤的前缀
        lutou: 'extension/银竹离火/image/ThunderAndFireSkins/loutou/', // 可切换露头皮肤的前缀
    },
    audioOrigin: 'extension/银竹离火/audio/character/skill/', // 原技能配音位置
    audio: 'extension/银竹离火/image/ThunderAndFireSkins/audio/', // 切换皮肤后的技能配音位置
    replaceAvatarDestination: function (name, skin) {
        //不知道！！哼！
    },
    skininfo: {},
};
export {
    yzlhSkin,
    extSkin,
    qhlyExtSkin,
}