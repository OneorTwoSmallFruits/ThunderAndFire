import character_one  from "./character.js";
import { sort_one , sortTranslate_one, characterSortInfo} from "./sort.js";
import characterFilter_one from "./characterFilter.js";
import characterTitle_one from "./characterTitle.js";
import dynamicTranslate_one from "./dynamicTranslate.js";
import characterIntro_one from "./intro.js";
import characterReplace_one from "./characterReplace.js";
import card_one from "./card.js";
import skill_one from "./skill.js";
import translate_one from "./translate.js";
import pinyin_one from "./pinyin.js";
const yzlhExtOne = {
    name: "yzlhExtOne",
    connect: true,
    character: {...character_one},
    characterSort: {
        yzlhExtOne: sort_one,
    },
    characterFilter: { ...characterFilter_one },
    characterTitle: { ...characterTitle_one },
    dynamicTranslate: { ...dynamicTranslate_one },
    characterIntro: { ...characterIntro_one },
    characterSubstitute: { ...characterSubstitute_one },
    characterReplace: { ...characterReplace_one },
    card: { ...card_one },
    skill: { ...skill_one },
    translate: { ...translate_one, ...sortTranslate_one },
    pinyins: { ...pinyin_one },
};
const yzlhExtOneInfo = {
    name: yzlhExtOne.name,
    type: "character",
    translate: {
        yzlhExtOne: "银竹离火",
        yzlhExtOne_character_config: `<font color="#0088CC">银竹</font><font color="#EE9A00">丨</font><font color="#FF2400">离火</font>`,
    },
    characterSortInfo: characterSortInfo,
    pack: yzlhExtOne,
};
export { yzlhExtOneInfo };