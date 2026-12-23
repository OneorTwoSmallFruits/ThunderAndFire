import character_two from "./character.js";
import { sort_two , sortTranslate_two, characterSortInfo } from "./sort.js";
import characterFilter_two from "./characterFilter.js";
import characterTitle_two from "./characterTitle.js";
import dynamicTranslate_two from "./dynamicTranslate.js";
import characterIntro_two from "./intro.js";
import characterReplace_two from "./characterReplace.js";
import card_two from "./card.js";
import skill_two from "./skill.js";
import translate_two from "./translate.js";
import pinyin_two from "./pinyin.js";
const yzlhExtTwo = {
    name: "yzlhExtTwo",
    connect: true,
    character: {...character_two},
    characterSort: {
        yzlhExtTwo: sort_two,
    },
    characterFilter: { ...characterFilter_two },
    characterTitle: { ...characterTitle_two },
    dynamicTranslate: { ...dynamicTranslate_two },
    characterIntro: { ...characterIntro_two },
    characterReplace: { ...characterReplace_two },
    card: { ...card_two },
    skill: { ...skill_two },
    translate: { ...translate_two, ...sortTranslate_two },
    pinyins: { ...pinyin_two },

};
const yzlhExtTwoInfo = {
    name: yzlhExtTwo.name,
    type: "character",
    translate: {
        yzlhExtTwo: "六合归元",
        yzlhExtTwo_character_config: `<font color="#0088CC">六合</font><font color="#EE9A00">丨</font><font color="#FF2400">归元</font>`,
    },
    characterSortInfo: characterSortInfo,
    pack: yzlhExtTwo,
};
export { yzlhExtTwoInfo };