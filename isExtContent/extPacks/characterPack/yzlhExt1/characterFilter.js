import { lib, game, ui, get, ai, _status } from "../../../../../../noname.js";
import { Card, Character, GameEvent, Player, VCard } from '../../../../../../noname/library/element/index.js';
import character_one from "./character.js";
import {
    隐忍天弓, 鼎足三分, 星河皓月, 惊世银竹, 
    期期离火, 欲雨临泽, 惊鸿玉蝶, 神话再临, 魔渊现世,
} from "./character.js";
const characterFilter_one = {};
/**
 * 全部武将
 */
const lists = Object.keys(character_one);
/**
 * 全模式禁用列表
 */
const banedlists = [
    "TAF_shen_tongyu_shadow",//瞳羽第二形态
    //"fire_jiangwei",//姜维
    "fire_zhangxingcai",//张星彩
];
for(const baned of banedlists) {
    if (!characterFilter_one[baned]) {
        characterFilter_one[baned] = function (mode) {
            return false;
        }
    }
}
export default characterFilter_one;