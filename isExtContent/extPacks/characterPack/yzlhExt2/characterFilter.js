import { lib, game, ui, get, ai, _status } from "../../../../../../noname.js";
import { Card, Character, GameEvent, Player, VCard } from '../../../../../../noname/library/element/index.js';
import character_two from "./character.js";
import {
    群友专属, 六合归元, 镜花水月, 爆料体验, 
    雾山五行, 异构Boss, 将灵专属, 测试专属
} from "./character.js";
const characterFilter_two = {};
/**
 * 全部武将
 */
const lists = Object.keys(character_two);
/**
 * 全模式禁用列表
 */
const banedlists = [
    ...Object.keys(雾山五行),
    ...Object.keys(异构Boss),
    ...Object.keys(将灵专属),
    //...Object.keys(测试专属),
];
for(const baned of banedlists) {
    if (!characterFilter_two[baned]) {
        characterFilter_two[baned] = function (mode) {
            return false;
        }
    }
}
export default characterFilter_two;
