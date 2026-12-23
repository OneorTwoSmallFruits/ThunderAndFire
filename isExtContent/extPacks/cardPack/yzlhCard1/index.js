import sCards  from "./cards.js";
import sCardsSkills from "./skills.js";
import translates from "./translates.js";
const yzlhCardOne = {
    name: "yzlhCardOne",
    connect: true,
    card: { ...sCards },
    skill: { ...sCardsSkills },
    list: [
        ['spade', 2, 'TAF_leishan', 'thunder'],//雷闪
        ['club', 12, 'TAF_leishan', 'thunder'],//雷闪
        ['heart', 3, 'TAF_huoshan', 'fire'],//火闪
        ['diamond', 11, 'TAF_bingshan', 'ice'],//冰闪
        ['club', 12, 'TAF_sanjianliangrendao'],//三尖两刃刀
        ['heart', 2, 'TAF_zhanyaojian'],//斩妖剑
        ['diamond', 5, 'TAF_kaishanfu'],//开山斧
        ['spade', 5, 'TAF_wuleijue', 'thunder'],//五雷诀
        ['diamond', 9, 'TAF_wanjianjue', 'thunder'],//万剑诀
        ['heart', 6, 'TAF_lunhuizhiyao'],//轮回之钥

        //['club', 2, 'TAF_Character_xiaotianquan'],//哮天
        /*
        ['spade', 2, 'TAF_yousijian'],//幽思剑
        ['heart', 6, 'TAF_zijinyi'],//子衿衣
        */
        /*
        ['spade', 5, 'TAF_wuleijue', 'thunder'],//五雷诀
        ['diamond', 9, 'TAF_wanjianjue', 'thunder'],//万剑诀
        ['heart', 4, 'TAF_suijiyingbian'],//随机应变
        ['club', 10, 'TAF_chuqibuyi'],//出其不意

        ['heart', 6, 'TAF_lunhuizhiyao'],//轮回之钥
        ['spade', 8, 'TAF_bamenjinsuo'],//八门金锁
        ['club', 7, 'TAF_chuqibuyi'],//出其不意
        ['diamond', 1, 'TAF_suijiyingbian'],//随机应变

        ['spade', 13, 'TAF_daozhuanqiankun'],//倒转乾坤
        ['heart', 2, 'TAF_zhanyaojian'],//斩妖剑
        ['club', 12, 'TAF_sanjianliangrendao'],//三尖两刃刀
        ['diamond', 11, 'TAF_pofuchenzhou'],//破釜沉舟

        ['club', 3, 'TAF_jinshangtianhua'],//锦上添花
        ['spade', 9, 'TAF_jinghuashuiyue'],//镜花水月


        ['diamond', 5, 'TAF_kaishanfu'],//开山斧
        ['spade', 1, 'TAF_xuanbing'],//玄兵
        */
    ],
    translate: {...translates},
};
const yzlhCardOneInfo = {
    name: yzlhCardOne.name,
    type: "card",
    translate: {
        yzlhCardOne: "银竹离火",
        yzlhCardOne_card_config: `<font color="#0088CC">银竹</font><font color="#EE9A00">丨</font><font color="#FF2400">离火</font>`,
    },
    pack: yzlhCardOne,
};
export { yzlhCardOneInfo };