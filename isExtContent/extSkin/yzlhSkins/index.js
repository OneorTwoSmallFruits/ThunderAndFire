import { lib, game, ui, get, ai, _status } from "../../../../../noname.js";
import olSkins from './olSkins.js';
import yzlhSkins from './yzlhSkins.js';
/** @typedef {import('../../extLib/settings/extConfig.js').VoiceData} VoiceData */
/** @typedef {import('../../extLib/settings/extConfig.js').AudioData} AudioData */
/** @typedef {import('../../extLib/settings/extConfig.js').SkinData} SkinData */
/**
 * 皮肤总表。
 * 键：角色 id（即 olSkins 的键）。
 * 值：该角色 id 下所有皮肤对象组成的数组 —— 第 0 项为原画皮肤，后续项为对应的衍生皮肤（yzlhSkins）。
 * @type {Map<string, SkinData[]>}
 */
const skinsMap = new Map();
const funcNames = [`translation`, `painter`, `level`, `order`, `skills`, `derivation`, `voice`];
const yzlhGet = {};
for (const funcName of funcNames) {
    yzlhGet[funcName] = (id, map) => {
        const result = map[id][funcName];
        switch (funcName) {
            case 'translation':
                return typeof result === 'string' ? result : `原画`;
            case 'painter':
            case 'level':
                return typeof result === 'string' ? result : `未知`;
            case 'order':
                return typeof result === 'number' ? Math.round(result) : 0;
            case 'skills':
            case 'derivation':
                if(!Array.isArray(result)) {
                    map[id][funcName] = [];
                    return map[id][funcName];
                } else {
                    return [... new Set(result)];
                }
            case 'voice':
                const skills = yzlhGet[`skills`](id, map);
                const derivation = yzlhGet[`derivation`](id, map);
                const allSkills = [...new Set([...skills, ...derivation])];
                if(typeof result !== `object` || result === null) {
                    map[id].voice = { skill:{}, die:[], card:{}  };
                    for(let i = 0; i < allSkills.length; i++){
                        map[id].voice.skill[allSkills[i]] = [];
                    }
                    return map[id].voice;
                } else {
                    if(!(`skill` in result)){
                        map[id].voice.skill = {};
                        for(let i = 0; i < allSkills.length; i++){
                            map[id].voice.skill[allSkills[i]] = [];
                        }
                    } else {
                        const needChangeSkill = () => {
                            const skills = Object.keys(result.skill);
                            return skills.length !== allSkills.length || !skills.every((item, index) => item === allSkills[index]);
                        };
                        if(needChangeSkill()){
                            for(let i = 0; i < allSkills.length; i++){
                                const olValue = map[id].voice.skill[allSkills[i]];
                                if(Array.isArray(olValue)){
                                    map[id].voice.skill[allSkills[i]] = [...new Set(olValue)];
                                } else {
                                    map[id].voice.skill[allSkills[i]] = [];
                                }
                            }
                        }
                    }
                    if(!(`die` in result)){
                        map[id].voice.die = [];
                    }
                    if(!(`card` in result)){
                        map[id].voice.card = {};
                    }
                    return map[id].voice;
                }
             default:
                return undefined;
        }
    };
}
/**
 * @param {VoiceData} voice 
 * @param {SkinData} skin 
 */
const creatAudio = (voice, skin) =>{
    skin.audio = { skill: {}, die: {} };
    const { skill, die } = voice;
    for(const s in skill) {
        if(!skill.hasOwnProperty(s)) continue;
        const textList = skill[s];
        skin.audio.skill[s] = { audioList:[], textList: textList};
        for(let i = 0; i < textList.length; i++) {
            const numstr = (i + 1).toString();
            const skillNameIndex = s + numstr;
            skin.audio.skill[s].audioList.push(skin.audioSkillPath + skillNameIndex + `.mp3`);
        }
    }
    skin.audio.die = { audioList:[], textList: die};
    const dieLength = die.length;
    if(dieLength === 1) {
        skin.audio.die.audioList.push(skin.audioDiePath + skin.name + `.mp3`);
    } else {
        for(let i = 0; i < die.length; i++) {
            const numstr = (i + 1).toString();
            const dieNameIndex = skin.name + numstr;
            skin.audio.die.audioList.push(skin.audioDiePath + dieNameIndex + `.mp3`);
        }
    }
    return skin.audio;
};
for (const id in olSkins) {
    const skinid = id;
    const skinpath = `extension/银竹离火/image/character/standard/${id}.png`;
    const skinpath2 = `extension/银竹离火/image/character/loutou/${id}.png`;
    const audioSkillPath = `ext:银竹离火/audio/character/skill/`;
    const audioDiePath = `ext:银竹离火/audio/character/die/`;
    const translation = yzlhGet.translation(id, olSkins);
    const painter = yzlhGet.painter(id,olSkins);
    const level = yzlhGet.level(id, olSkins);
    const order = yzlhGet.order(id, olSkins);
    const skills = yzlhGet.skills(id, olSkins);
    const derivation = yzlhGet.derivation(id, olSkins);
    const voice = yzlhGet.voice(id, olSkins);
    skinsMap.set(id, []);
    const skin1 = {
        name: id,
        skinid: skinid,
        skinpath: skinpath,
        skinpath2: skinpath2,
        audioSkillPath: audioSkillPath,
        audioDiePath: audioDiePath,
        translation: translation,
        painter: `<small><font color=#FF2400>画师：${painter}</font></small>`,
        level: level,
        order: order,
        skills: skills,
        derivation: derivation,
        voice: voice,
    };
    creatAudio(voice, skin1);
    skinsMap.get(id).push(skin1);
    for(const id2 in yzlhSkins){
        const bool = id2.startsWith(id);
        if(!bool) continue;
        const skinid2 = id2;
        const skinpath2 = `extension/银竹离火/image/ThunderAndFireSkins/standard/${id}/${id2}.png`;
        const skinpath22 = `extension/银竹离火/image/ThunderAndFireSkins/loutou/${id}/${id2}.png`;
        const audioSkillPath2 = `ext:银竹离火/image/ThunderAndFireSkins/audio/${id}/${id2}/`;
        const audioDiePath2 = `ext:银竹离火/image/ThunderAndFireSkins/audio/${id}/${id2}/`;
        const translation2 = yzlhGet.translation(id2, yzlhSkins);
        const painter2 = yzlhGet.painter(id2, yzlhSkins);
        const level2 = yzlhGet.level(id2, yzlhSkins);
        const order2 = yzlhGet.order(id2, yzlhSkins);
        const skills2 = yzlhGet.skills(id2, yzlhSkins);
        const derivation2 = yzlhGet.derivation(id2, yzlhSkins);
        const voice2 = yzlhGet.voice(id2, yzlhSkins);
        const skin2 = {
            name: id,
            skinid: skinid2,
            skinpath: skinpath2,
            skinpath2: skinpath22,
            audioSkillPath: audioSkillPath2,
            audioDiePath: audioDiePath2,
            translation: translation2,
            painter: `<small><font color=#FF2400>画师：${painter2}`,
            level: level2,
            order: order2,
            skills: skills2,
            derivation: derivation2,
            voice: voice2,
        };
        creatAudio(voice2, skin2);
        skinsMap.get(id).push(skin2);
    }
}
export {
    skinsMap as default,
}