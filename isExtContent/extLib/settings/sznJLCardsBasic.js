const sznJLGet = {
    /**
     * 获取将灵武器牌的全部可附加技能ID列表
     * @returns {string[]}
     */
    weaponSkills() {
        return [
            "szn_weapon_01", "szn_weapon_02", "szn_weapon_03", "szn_weapon_04", "szn_weapon_05",
            "szn_weapon_06", "szn_weapon_07", "szn_weapon_08", "szn_weapon_09", "szn_weapon_10",
            "szn_weapon_11", "szn_weapon_12", "szn_weapon_13", "szn_weapon_14", "szn_weapon_15",
            "szn_weapon_16", "szn_weapon_17", "szn_weapon_18", "szn_weapon_19", "szn_weapon_20",
            "szn_weapon_21", "szn_weapon_22", "szn_weapon_23", "szn_weapon_24", "szn_weapon_25",
            "szn_weapon_26", "szn_weapon_27", "szn_weapon_28", "szn_weapon_29", "szn_weapon_30",
            "szn_weapon_31", "szn_weapon_32", "szn_weapon_33", "szn_weapon_34", "szn_weapon_35",
            "szn_weapon_36", "szn_weapon_37", "szn_weapon_38", "szn_weapon_39", "szn_weapon_40",
            "szn_weapon_41", "szn_weapon_42"
        ];
    },
    /**
     * 获取将灵防具牌的全部可附加技能ID列表
     * @returns {string[]}
     */
    armorSkills() {
        return [
            "szn_armor_01", "szn_armor_02", "szn_armor_03", "szn_armor_04", "szn_armor_05",
            "szn_armor_06", "szn_armor_07", "szn_armor_08", "szn_armor_09", "szn_armor_10",
            "szn_armor_11", "szn_armor_12", "szn_armor_13", "szn_armor_14", "szn_armor_15",
            "szn_armor_16", "szn_armor_17", "szn_armor_18", "szn_armor_19", "szn_armor_20",
            "szn_armor_21", "szn_armor_22", "szn_armor_23", "szn_armor_24", "szn_armor_25",
            "szn_armor_26", "szn_armor_27", "szn_armor_28", "szn_armor_29", "szn_armor_30",
            "szn_armor_31", "szn_armor_32", "szn_armor_33", "szn_armor_34", "szn_armor_35",
            "szn_armor_36", "szn_armor_37", "szn_armor_38", "szn_armor_39", "szn_armor_40",
            "szn_armor_41", "szn_armor_42", "szn_armor_43", "szn_armor_44"
        ];
    },
    /**
     * 获取将灵宝物牌的全部可附加技能ID列表
     * @returns {string[]}
     */
    giftSkills() {
        return [
            "szn_gift_01", "szn_gift_02", "szn_gift_03", "szn_gift_04", "szn_gift_05",
            "szn_gift_06", "szn_gift_07", "szn_gift_08", "szn_gift_09", "szn_gift_10",
            "szn_gift_11", "szn_gift_12", "szn_gift_13", "szn_gift_14", "szn_gift_15",
            "szn_gift_16", "szn_gift_17", "szn_gift_18", "szn_gift_19", "szn_gift_20",
            "szn_gift_21", "szn_gift_22", "szn_gift_23", "szn_gift_24", "szn_gift_25",
            "szn_gift_26", "szn_gift_27", "szn_gift_28", "szn_gift_29", "szn_gift_30",
            "szn_gift_31", "szn_gift_32", "szn_gift_33", "szn_gift_34", "szn_gift_35",
            "szn_gift_36", "szn_gift_37", "szn_gift_38", "szn_gift_39", "szn_gift_40",
            "szn_gift_41", "szn_gift_42"
        ];
    },
};
/**武器附加技能翻译文本 */
const sznJLWeaponsInfo = {
    szn_weapon_01_info: "你使用〖杀〗造成伤害后，若目标体力值小于你，你有X%概率弃置其一张牌。",
    szn_weapon_02_info: "你使用〖杀〗造成伤害后，若目标手牌数大于你，你有X%概率获得其一张牌。",
    szn_weapon_03_info: "你的〖杀〗被〖闪〗抵消后，若目标体力值小于你，你有X%概率弃置其一张牌。",
    szn_weapon_04_info: "你的〖杀〗被〖闪〗抵消后，若目标手牌数大于你，你有X%概率获得其一张牌。",
    szn_weapon_05_info: "你使用红色〖杀〗指定目标后，有X%概率摸一张牌。",
    szn_weapon_06_info: "你使用黑色〖杀〗指定目标后，有X%概率摸一张牌。",
    szn_weapon_07_info: "当你于出牌阶段使用第二张〖杀〗时，有X%概率摸一张牌。",
    szn_weapon_08_info: "你使用普通〖杀〗指定目标后，有X%概率弃置目标一张牌。",
    szn_weapon_09_info: "你使用属性〖杀〗指定目标后，有X%概率获得目标一张牌。",
    szn_weapon_10_info: "你使用〖杀〗指定女性角色为目标后，有X%概率摸一张牌。",
    szn_weapon_11_info: "你使用〖杀〗指定男性角色为目标后，有X%概率弃置其一张牌。",
    szn_weapon_12_info: "你对距离1的角色造成伤害后，有X%概率弃置其一张牌。",
    szn_weapon_13_info: "你造成非属性伤害后，有X%概率摸一张牌。",
    szn_weapon_14_info: "你造成属性伤害后，有X%概率弃置目标一张牌。",
    szn_weapon_15_info: "你对距离大于1的角色造成伤害后，有X%概率摸一张牌。",
    szn_weapon_16_info: "你造成非游戏牌伤害后，有X%概率摸一张牌。",
    szn_weapon_17_info: "你于回合外造成伤害后，有X%概率弃置目标一张牌。",
    szn_weapon_18_info: "你使用虚拟牌造成伤害后，有X%概率摸一张牌。",
    szn_weapon_19_info: "你使用〖决斗〗或〖火攻〗造成伤害时，有X%概率伤害+1。",
    szn_weapon_20_info: "你使用〖南蛮入侵〗造成伤害时，有X%概率伤害+1。",
    szn_weapon_21_info: "当你使用梅花牌造成伤害后，你有X%概率获得目标一张牌。",
    szn_weapon_22_info: "当你使用黑桃牌造成伤害后，你有X%概率弃置目标一张牌。",
    szn_weapon_23_info: "当你使用红桃牌造成伤害后，你有X%概率回复1点体力。",
    szn_weapon_24_info: "当你使用红桃牌造成伤害后，你有X%概率回复2点体力。",
    szn_weapon_25_info: "当你使用红桃牌造成伤害后，你有X%概率回复3点体力。",
    szn_weapon_26_info: "当你使用方块牌造成伤害后，你有X%概率摸一张牌。",
    szn_weapon_27_info: "当你于回合内非出牌阶段造成伤害时，有X%概率伤害+1。",
    szn_weapon_28_info: "当你造成伤害时，若你的手牌是最少的，你有X%概率摸一张牌。",
    szn_weapon_29_info: "当你使用点数小于7的牌造成伤害后，有X%概率弃置目标一张牌。",
    szn_weapon_30_info: "你的锦囊牌被抵消时，有X%概率获得抵消者一张牌。",
    szn_weapon_31_info: "当你造成伤害时，若目标手牌是最少的，你有X%概率弃置其一张牌。",
    szn_weapon_32_info: "当你对男性角色造成伤害后，有X%概率获得其一张牌。",
    szn_weapon_33_info: "当你对女性角色造成伤害后，有X%概率弃置其一张牌。",
    szn_weapon_34_info: "当你使用锦囊牌造成伤害后，有X%概率摸一张牌。",
    szn_weapon_35_info: "当你使用点数大于7的牌造成伤害后，你有X%概率获得目标一张牌。",
    szn_weapon_36_info: "当你造成伤害后，若伤害值为1,你有X%概率摸两张牌。",
    szn_weapon_37_info: "当你使用红色牌造成伤害时，有X%概率伤害+1。",
    szn_weapon_38_info: "当你使用黑色牌造成伤害时，有X%概率摸一张牌。",
    szn_weapon_39_info: "当你造成伤害后，若目标手牌数大于两张，你有X%概率获得其一张牌。",
    szn_weapon_40_info: "当你造成伤害时，若你的手牌是唯一最多的，有X%概率伤害+1。",
    szn_weapon_41_info: "你对没手牌的角色造成的伤害有X%概率伤害+1。",
    szn_weapon_42_info: "当你造成伤害后，若目标手牌数是唯一最多的，你有X%概率获得其两张牌。",
}
/**防具附加技能翻译文本 */
const sznJLArmorsInfo = {
    szn_armor_01_info: "你受到〖杀〗造成伤害后，若来源体力值小于你，你有X%概率弃置其一张牌。",
    szn_armor_02_info: "你受到〖杀〗造成伤害后，若来源手牌数大于你，你有X%概率获得其一张牌。",
    szn_armor_03_info: "你使用〖闪〗抵消〖杀〗后，若来源体力值小于你，你有X%概率弃置其一张牌。",
    szn_armor_04_info: "你使用〖闪〗抵消〖杀〗后，若来源手牌数大于你，你有X%概率获得其一张牌。",
    szn_armor_05_info: "你成为红色〖杀〗的目标后，有X%概率摸一张牌。",
    szn_armor_06_info: "你成为黑色〖杀〗的目标后，有X%概率摸一张牌。",
    szn_armor_07_info: "当你于一回合内受到第二次伤害后，有X%概率摸一张牌。",
    szn_armor_08_info: "你成为普通〖杀〗的目标后，有X%概率弃置使用者一张牌。",
    szn_armor_09_info: "你成为属性〖杀〗的目标后，有X%概率获得使用者一张牌。",
    szn_armor_10_info: "你成为女性角色使用〖杀〗的目标后，有X%概率摸一张牌。",
    szn_armor_11_info: "你成为男性角色使用〖杀〗的目标后，有X%概率弃置使用者一张牌。",
    szn_armor_12_info: "你受到距离1的角色造成的伤害后，有X%概率弃置来源一张牌。",
    szn_armor_13_info: "你受到非属性伤害后，有X%概率摸一张牌。",
    szn_armor_14_info: "你受到属性伤害后，有X%概率弃置目标一张牌。",
    szn_armor_15_info: "你受到距离大于1的角色造成的伤害后，有X%概率摸一张牌。",
    szn_armor_16_info: "你受到非游戏牌伤害后，有X%概率摸一张牌。",
    szn_armor_17_info: "你于回合内受到伤害后，有X%概率摸一张牌。",
    szn_armor_18_info: "你受到虚拟牌造成的伤害后，有X%概率摸一张牌。",
    szn_armor_19_info: "你受到〖决斗〗或〖火攻〗造成的伤害时，有X%概率摸一张牌。",
    szn_armor_20_info: "你受到〖南蛮入侵〗造成的伤害时，有X%概率摸一张牌。",
    szn_armor_21_info: "当你受到梅花牌造成伤害后，你有X%概率获得来源一张牌。",
    szn_armor_22_info: "当你受到黑桃牌造成伤害后，你有X%概率弃置来源一张牌。",
    szn_armor_23_info: "当你受到红桃牌造成伤害后，你有X%概率回复1点体力。",
    szn_armor_24_info: "当你受到红桃牌造成伤害后，你有X%概率回复2点体力。",
    szn_armor_25_info: "当你受到红桃牌造成伤害后，你有X%概率回复3点体力。",
    szn_armor_26_info: "当你受到方块牌造成伤害后，你有X%概率摸一张牌。",
    szn_armor_27_info: "当受到其他角色非出牌阶段造成伤害时，有X%概率伤害-1。",
    szn_armor_28_info: "当你受到伤害时，若你的手牌是最少的，你有X%概率摸一张牌。",
    szn_armor_29_info: "当你受到点数小于7的牌造成伤害后，有X%概率弃置来源一张牌。",
    szn_armor_30_info: "你抵消锦囊牌时，有X%概率获得使用者一张牌。",
    szn_armor_31_info: "当你受到伤害时，若来源手牌是最少的，你有X%概率弃置来源一张牌。",
    szn_armor_32_info: "当你受到女性角色造成的伤害后，有X%概率弃置来源一张牌。",
    szn_armor_33_info: "当你受到男性角色造成的伤害后，有X%概率弃置来源一张牌。",
    szn_armor_34_info: "当你受到锦囊牌造成的伤害后，有X%概率摸一张牌。",
    szn_armor_35_info: "当你受到点数大于7的牌造成的伤害后，你有X%概率获得来源一张牌。",
    szn_armor_36_info: "当你受到伤害后，若伤害值为1,你有X%概率摸两张牌。",
    szn_armor_37_info: "当你受到红色牌造的成伤害时，有X%概率伤害-1。",
    szn_armor_38_info: "当你受到黑色牌造成的伤害时，有X%概率摸一张牌。",
    szn_armor_39_info: "当你受到伤害后，若来源手牌数大于两张，你有X%概率获得来源一张牌。",
    szn_armor_40_info: "当你受到伤害时，若你的手牌是唯一最多的，你有X%概率获得来源一张牌。",
    szn_armor_41_info: "当你受到伤害后，若来源没有手牌，你有X%概率对其造成1点伤害。",
    szn_armor_42_info: "当你受到伤害后，若来源没有手牌，你有X%概率对其造成2点伤害。",
    szn_armor_43_info: "当你受到伤害后，若来源没有手牌，你有X%概率对其造成3点伤害。",
    szn_armor_44_info: "当你受到伤害后，若来源手牌数是唯一最多的，你有X%概率获得其两张牌。",
};
/**宝物附加技能翻译文本 */
const sznJLGiftsInfo = {
    szn_gift_01_info: "摸牌阶段，有X%的概率额外摸一张牌。",
    szn_gift_02_info: "判定阶段，有X%的概率随机弃置一张判定区里的牌。",
    szn_gift_03_info: "你使用防具牌时，有X%的概率摸一张牌。",
    szn_gift_04_info: "你使用坐骑牌时，有X%的概率摸一张牌。",
    szn_gift_05_info: "你使用点数为K的牌时，有X%的概率摸一张牌。",
    szn_gift_06_info: "你使用2~3个字的牌时，有X%的概率摸一张牌。",
    szn_gift_07_info: "你打出〖杀〗时，有X%的概率摸一张牌。",
    szn_gift_08_info: "你于回合外使用锦囊牌时，有X%的概率摸一张牌。",
    szn_gift_09_info: "准备阶段，有X%的概率观看牌堆顶两张牌并以任意顺序放回。",
    szn_gift_10_info: "你使用〖酒〗时，有X%的概率摸一张牌。",
    szn_gift_11_info: "你使用〖过河拆桥〗时，有X%的概率摸一张牌。",
    szn_gift_12_info: "你使用〖顺手牵羊〗时，有X%的概率摸一张牌。",
    szn_gift_13_info: "你使用延时类锦囊牌时，有X%的概率摸一张牌。",
    szn_gift_14_info: "结束阶段，有X%的概率观看牌堆顶两张牌并以任意顺序放回。",
    szn_gift_15_info: "你替换装备区的牌时，有X%的概率摸一张牌。",
    szn_gift_16_info: "你使用〖无懈可击〗时，有X%的概率摸一张牌。",
    szn_gift_17_info: "你一次性弃置多张手牌时，有X%的概率摸一张牌。",
    szn_gift_18_info: "你使用红桃〖闪〗时，有X%的概率摸一张牌。",
    szn_gift_19_info: "你使用〖决斗〗时，有X%的概率摸一张牌。",
    szn_gift_20_info: "准备阶段，若你没有手牌，有X%的概率摸一张牌。",
    szn_gift_21_info: "结束阶段，若你的手牌数小于体力值，有X%的概率摸一张牌。",
    szn_gift_22_info: "结束阶段，若你的手牌数大于体力值，有X%的概率摸一张牌。",
    szn_gift_23_info: "你使用武器牌时，有X%的概率摸一张牌。",
    szn_gift_24_info: "你于回合外使用〖桃〗时，有X%的概率摸一张牌。",
    szn_gift_25_info: "你于回合内使用〖桃〗时，有X%的概率摸一张牌。",
    szn_gift_26_info: "你使用4~5个字的牌时，有X%的概率摸一张牌。",
    szn_gift_27_info: "当你于回合外从牌堆摸牌时，有X%的概率从弃牌堆随机获得一张牌。",
    szn_gift_28_info: "当你使用伤害牌时，有X%的概率摸一张牌。",
    szn_gift_29_info: "当你从其他角色处获得牌时，有X%的概率摸一张牌。",
    szn_gift_30_info: "当你于回合内弃置牌时，有X%的概率摸一张牌。",
    szn_gift_31_info: "当你于回合内回复体力时，有X%的概率摸一张牌。",
    szn_gift_32_info: "准备阶段，若你的手牌数小于体力值，有X%的概率摸一张牌。",
    szn_gift_33_info: "准备阶段，若你的手牌数大于体力值，有X%的概率摸一张牌。",
    szn_gift_34_info: "你使用点数为A~4的牌时，有X%的概率摸一张牌。",
    szn_gift_35_info: "你使用点数为5~8的牌时，有X%的概率摸一张牌。",
    szn_gift_36_info: "你使用点数为9~Q的牌时，有X%的概率摸一张牌。",
    szn_gift_37_info: "你使用一个字的牌时，有X%的概率摸一张牌。",
    szn_gift_38_info: "当你使用非伤害牌时，有X%的概率摸一张牌。",
    szn_gift_39_info: "你使用红桃牌时，有X%的概率摸一张牌。",
    szn_gift_40_info: "你使用黑桃牌时，有X%的概率摸一张牌。",
    szn_gift_41_info: "你使用梅花牌时，有X%的概率摸一张牌。",
    szn_gift_42_info: "你使用方块牌时，有X%的概率摸一张牌。",
};
const set附加NameTranslates = () => {
    for (const name in sznJLWeaponsInfo) {
        const skillName = name.replace('_info', '');
        const numstr = skillName.replace('szn_weapon_', '');
        if(!sznJLWeaponsInfo[skillName]) sznJLWeaponsInfo[skillName] = "武器附加" + numstr;
    };
    for (const name in sznJLArmorsInfo) {
        const skillName = name.replace('_info', '');
        const numstr = skillName.replace('szn_armor_', '');
        if(!sznJLArmorsInfo[skillName]) sznJLArmorsInfo[skillName] = "防具附加" + numstr;
    };
    for (const name in sznJLGiftsInfo) {
        const skillName = name.replace('_info', '');
        const numstr = skillName.replace('szn_gift_', '');
        if(!sznJLGiftsInfo[skillName]) sznJLGiftsInfo[skillName] = "宝物附加" + numstr;
    };
};
set附加NameTranslates();
const sznJL武器牌 = {
    szn_bawangjingleigong: {
        jlCardname: "霸王惊雷弓",
        type: "szn_equip",
        subtype: "szn_equip1",
        basicSkills: ["szn_bawangjingleigong_skill"],
        otherSkills: [],
        probabilitySkills: {},
        skillInfo:"攻击范围+3，且〖杀〗无视防具。附加属性：无。",
    },
    szn_bowenlengyandao: {
        jlCardname: "波纹冷焰刀",
        type: "szn_equip",
        subtype: "szn_equip1",
        basicSkills: ["szn_bowenlengyandao_skill"],
        otherSkills: [],
        probabilitySkills: {},
        skillInfo:"你造成的大于1点的伤害，再加随机1-2点伤害(每回合限2次)。附加属性：无。",
    },
};
const sznJL防具牌 = {
    szn_yupeinichang: {
        jlCardname: "羽帔霓裳",
        type: "szn_equip",
        subtype: "szn_equip2",
        basicSkills: ["szn_yupeinichang_skill"],
        otherSkills: [],
        probabilitySkills: {},
        skillInfo:"伤害类锦囊牌对你无效(每回合限1次)。附加属性：无。",
    },
    szn_jinyinshikui: {
        jlCardname: "锦银狮盔",
        type: "szn_equip",
        subtype: "szn_equip2",
        basicSkills: ["szn_jinyinshikui_skill"],
        otherSkills: [],
        probabilitySkills: {},
        skillInfo:"受到大于1点的伤害-1(每回合限3次)。附加属性：无。",
    },
};
const sznJL宝物牌 = {
    szn_tongtianfalu: {
        jlCardname: "通天法纂",
        type: "szn_equip",
        subtype: "szn_equip3",
        basicSkills: ["szn_tongtianfalu_skill"],
        otherSkills: [],
        probabilitySkills: {},
        skillInfo:"初始手牌+4(游戏中途获得时，改为摸四张牌)。附加属性：无。",
    },
    szn_danxinhanqing: {
        jlCardname: "丹心汗青",
        type: "szn_equip",
        subtype: "szn_equip3",
        basicSkills: ["szn_danxinhanqing_skill"],
        otherSkills: [],
        probabilitySkills: {},
        skillInfo:"手牌上限+4。附加属性：无。",
    },
};
export {
    sznJLGet, 
    sznJLWeaponsInfo, 
    sznJLArmorsInfo, 
    sznJLGiftsInfo, 
    sznJL武器牌, 
    sznJL防具牌, 
    sznJL宝物牌,
};