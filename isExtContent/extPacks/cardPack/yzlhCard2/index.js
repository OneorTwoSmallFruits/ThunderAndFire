import { cardPackInfo } from "./cardPackInfo.js";
import sznJLCards  from "./cards.js";
import sznJLCardsSkills from "./skills.js";
import translates from "./translates.js";
const yzlhCardTwo = {
    name: "yzlhCardTwo",
    connect: true,
    card: { ...sznJLCards },
    skill: { ...sznJLCardsSkills },
    list: [
        /*
        ['spade', 12, 'szn_bawangjingleigong'],//霸王惊雷弓
        ['diamond', 2, 'szn_bowenlengyandao'],//波纹冷焰刀
        ['diamond', 2, 'szn_yupeinichang'],//羽帔霓裳
        ['club', 12, 'szn_jinyinshikui'],//锦银狮盔
        ['spade', 13, 'szn_tongtianfalu'],//通天法纂
        ['heart', 1, 'szn_danxinhanqing'],//丹心汗青
        */
    ],
    translate: {...translates},
};
const yzlhCardTwoInfo = {
    name: yzlhCardTwo.name,
    type: "card",
    translate: {
        yzlhCardTwo: "将灵装备",
        yzlhCardTwo_card_config: `<font color="#0088CC">将灵</font><font color="#EE9A00">丨</font><font color="#FF2400">装备</font>`,
    },
    pack: yzlhCardTwo,
    cardPackInfo: cardPackInfo,
};
export { yzlhCardTwoInfo };