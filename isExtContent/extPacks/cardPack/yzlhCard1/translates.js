import { lib, game, ui, get, ai, _status } from '../../../../../../noname.js';
import { extFunction } from'../../../main.js';
const 基本牌 = {
    /*
    TAF_leishan:"雷闪",
    TAF_leishan_info:"　　抵消一张「未被抵消的」伤害牌，横置此牌来源并获得此牌，然后可选择场上一名有因〖封印〗类技能而产生失效技能的角色，解除其至多一个正在被封印的技能直到该〖封印〗技能消失。",
    TAF_leishan_effect: "雷闪",

    TAF_huoshan:"火闪",
    TAF_huoshan_info:"　　抵消一张「未被抵消的」伤害牌，解除自身横置并摸一张牌，然后可对目标角色使用一张火属性伤害牌；若此牌造成伤害，目标角色横置暂时无法解除，直到其下个回合开始时。",
    TAF_leishan_effect: "火闪",
    */
    TAF_leishan:"雷闪",
    TAF_leishan_info:"　　抵消一张「未被抵消的」伤害牌，横置目标角色并获得此牌，然后可选择场上一名有因〖封印〗类技能而产生失效技能的角色，解除其至多一个正在被封印的技能直到该〖封印〗技能消失。",
    TAF_leishan_effect: "雷闪",

    TAF_huoshan:"火闪",
    TAF_huoshan_info:"　　抵消一张「未被抵消的」伤害牌，解除自身横置并摸一张牌，然后可对目标角色使用一张火属性伤害牌；若此牌造成伤害，目标角色横置暂时无法解除，直到其下个回合开始时。",
    TAF_leishan_effect: "火闪",

    TAF_bingshan:"冰闪",
    TAF_bingshan_info:"　　抵消一张「未被抵消的」伤害牌，目标角色随机弃置一张牌(优先装备牌)，你随机装备一张装备牌，然后可将牌堆或弃牌堆中随机一张延时锦囊牌置于目标判定区。",
    TAF_leishan_effect: "冰闪",
};
const 锦囊牌 = {
    TAF_pofuchenzhou:"破釜沉舟",
    TAF_pofuchenzhou_info:"　　出牌阶段，对自己使用，弃置自身所有区域的牌，然后摸等量张牌：①每弃置一张装备牌，则额外摸一张牌，并于本回合增加一点攻击距离；②接下来使用前「已损失体力值数」张(至少为一)：基本牌的基础牌面数值加一；普通锦囊牌可外指定一个目标。③回合结束后弃置自身区域内所有手牌，然后摸本回合造成伤害数值张牌。",

    TAF_jinghuashuiyue:"镜花水月",
    TAF_jinghuashuiyue_info:`　　出牌阶段，对一名角色使用，记录其此时非技能相关的${get.poptip('TAF_jinghuashuiyuex')}；其于下个出牌阶段开始时，你可选择是否令其复原此记录状态(国战模式失效)。`,
    TAF_jinghuashuiyuex:"角色状态",
    TAF_jinghuashuiyuex_info:"　　玩家的体力值与体力值上限、护甲、判定区装备区废除状态、hej区域卡牌、横置与翻面状态。",

    TAF_suijiyingbian:"随机应变",
    TAF_suijiyingbian_tag:"<font color= #EE9A00>应变</font>",
    TAF_suijiyingbian_info:"　　可将你攻击范围内〖司马昭〗的一张非♥手牌或此牌，当作一张「你本回合内不以转化方式使用或打出的上一张基本牌或普通锦囊牌」使用或打出，并重置你的「应变状态」；若以此法使用或打出了一张〖司马昭〗的非♥手牌：于该回合内，该角色区域内同此牌花色的牌均视为♥，且其他角色计算与该角色的距离时增加一。",
    TAF_suijiyingbian_viewAs:"应变",
    TAF_suijiyingbian_viewAs_info:"　　可将你攻击范围内〖司马昭〗的一张非♥手牌或此牌，当作一张「你本回合内不以转化方式使用或打出的上一张基本牌或普通锦囊牌」使用或打出，并重置你的「应变状态」；若以此法使用或打出了一张〖司马昭〗的非♥手牌：于该回合内，该角色区域内同此牌花色的牌均视为♥，且其他角色计算与该角色的距离时增加一。",

    TAF_chuqibuyi:"出其不意",
    TAF_chuqibuyi_info:"　　出牌阶段，对一名有手牌的其他角色使用。你展示其一张手牌，若此牌与〖出其不意〗的花色不同，则随机执行一项可执行项：①对其造成1点随机伤害；②若你可使用此牌，可使用之；③选择一张手牌与此牌互换；④你获得此牌；⑤其弃置此牌。",

    TAF_shandian:"闪电",
    TAF_shandian_info:"　　出牌阶段，对自己使用。若判定结果为黑桃2~9，则目标角色受到1点雷电伤害。否则将之移动到下家的判定区里。",
    
    thundertenwintenlose:"十胜十败",
    thundertenwintenlose_info:"　　出牌阶段对自己使用，判定阶段若判定结果在点数十之内，奇数且为♠ / 偶数且为♥，则你须选择一名非郭嘉其他角色，与其依次比较手牌区、装备区、判定区的牌数：胜第一项，你摸两张牌；胜第二项，你回复一点体力与其均横置；胜第三项，其受到一点无来源的🔥伤害；无有效目标或判定失败后，移动至下家判定区。",
};
const 装备牌 = {
//你可将场上一张装备/非装备牌当作一张杀/闪使用或打出，并弃一张牌；以此法转化的杀造成伤害后，不计入使用次数。
    TAF_yousijian: "幽思剑",
    TAF_yousijian_tag: "<font color= #FF2400>幽思</font>",
    TAF_yousisha: "杀",
    TAF_yousisha_info: `你的勾玉颜色为绿/黄/红色时，为〖杀〗/〖雷杀〗/〖火杀〗。`,
    TAF_yousishan: "闪",
    TAF_yousishan_info: `你的勾玉颜色为绿/黄/红色时，为〖闪〗/〖雷闪〗/〖火闪〗。`,
    TAF_yousijian_info: `　　你可将场上一张装备/非装备牌当作一张〖${get.poptip('TAF_yousisha')}〗/〖${get.poptip('TAF_yousishan')}〗使用或打出，并弃一张非此牌；以此法转化的〖${get.poptip('TAF_yousisha')}〗造成伤害后，不计入使用次数。当此牌离开〖孙尚香〗的装备区时，销毁之。`,
    TAF_yousijian_skill: "幽思剑",
    TAF_yousijian_skill_info: `　　你可将场上一张装备/非装备牌当作一张〖${get.poptip('TAF_yousisha')}〗/〖${get.poptip('TAF_yousishan')}〗使用或打出，并弃一张非此牌；以此法转化的〖${get.poptip('TAF_yousisha')}〗造成伤害后，不计入使用次数。`,

    TAF_zijinyi: "子衿衣",
    TAF_zijinyi_info: `　　每回合结束时或装备后，此牌效果替换为游戏内随机一张防具牌的效果。当此牌离开〖孙尚香〗的装备区时，销毁之。`,
    TAF_zijinyi_skill: "子衿衣",
    TAF_zijinyi_skill_info: `　　每回合结束时或装备后，此牌效果替换为游戏内随机一张防具牌的效果。`,

    TAF_jinshangtianhua: "锦上添花",
    TAF_jinshangtianhua_info: "　　你可将两张点数相连的「基本或普通锦囊」手牌当作其中一张牌使用或打出：此牌结算完毕后，①若你可合法使用另外一张牌(无次数限制)，则你可选择使用之；②若另外一张牌不可使用或选择不使用，则你获得一张同另外一张牌点数相同的牌。",
    TAF_jinshangtianhua_skill: "锦上添花",
    TAF_jinshangtianhua_skill_info: "　　你可将两张点数相连的「基本或普通锦囊」手牌当作其中一张牌使用或打出：此牌结算完毕后，①若你可合法使用另外一张牌(无次数限制)，则你可选择使用之；②若另外一张牌不可使用或选择不使用，则你获得一张同另外一张牌点数相同的牌。",

    sanjianORzhanyao_attack: "破防",
    TAF_sanjianliangrendao: "三尖两刃刀",
    TAF_sanjianliangrendao_info: "　　你可将两张牌面信息含〖杀〗的牌当作一张〖雷杀〗使用或打出。①使用时：此〖雷杀〗额外结算一次并可额外选择两个目标；②打出后：可选择一名合法目标对其使用此〖雷杀〗(无视目标防具)；此牌效果对〖杨戬〗无效。当此牌离开〖杨戬〗的装备区时，销毁之。",
    TAF_sanjianliangrendao_skill: "三尖两刃刀",
    TAF_sanjianliangrendao_skill_info: "　　你可将两张牌面信息含〖杀〗的牌当作一张〖雷杀〗使用或打出。①使用时：此〖雷杀〗额外结算一次并可额外选择两个目标；②打出后：可选择一名合法目标对其使用此〖雷杀〗(无视目标防具)；此牌效果对〖杨戬〗无效。",
    TAF_zhanyaojian: "斩妖剑",
    TAF_zhanyaojian_info: "　　你可将一张牌面信息含〖杀〗的牌当作一张〖雷杀〗使用或打出(无视目标防具)。此〖雷杀〗造成伤害后可弃置一名目标角色一张牌，若弃置的牌牌面信息含〖杀〗，则此杀不计入次数；此牌效果对〖杨戬〗无效。当此牌离开〖杨戬〗的装备区时，销毁之。",
    TAF_zhanyaojian_skill: "斩妖剑",
    TAF_zhanyaojian_skill_info: "　　你可将一张牌面信息含〖杀〗的牌当作一张〖雷杀〗使用或打出(无视目标防具)。此〖雷杀〗造成伤害后可弃置一名目标角色一张牌，若弃置的牌牌面信息含〖杀〗，则此杀不计入次数；此牌效果对〖杨戬〗无效。",
    TAF_kaishanfu: "开山斧",
    TAF_kaishanfu_info: "　　①使用伤害牌指定目标后(至少包含非你的一名角色)，获得所有其他角色装备区的防具牌(若此牌为雷属性改为全部装备牌)；②使用伤害牌造成伤害后，可暂时废除目标角色一个装备栏直到该角色回合结束后；此牌效果对〖杨戬〗无效。当此牌离开〖杨戬〗的装备区时，销毁之。",
    TAF_kaishanfu_skill: "开山斧",
    TAF_kaishanfu_skill_info: "　　①使用伤害牌指定目标后(至少包含非你的一名角色)，获得所有其他角色装备区的防具牌(若此牌为雷属性改为全部装备牌)；②使用伤害牌造成伤害后，可暂时废除目标角色一个装备栏直到该角色回合结束后；此牌效果对〖杨戬〗无效。",

    TAF_xuanbing: "玄兵",
    TAF_xuanbing_info: "　　每回合结束时或装备后，此牌效果替换为游戏内随机一张武器牌的效果；当此牌离开〖白月魁〗的装备区时，销毁之。",
    TAF_xuanbing_skill: "玄兵",
    TAF_xuanbing_skill_info: "　　每回合结束时或装备后，此牌效果替换为游戏内随机一张武器牌的效果。",

    TAF_fumojingangchu: "金刚伏魔杵",
    TAF_fumojingangchu_info: "　　你使用〖杀〗指定目标后，令其防具无效。你对有防具的角色造成的伤害+1；当此牌离开你的装备区时，销毁之并弃置所有敌方角色装备区内的防具牌。",
    TAF_fumojingangchu_skill: "金刚伏魔杵",
    TAF_fumojingangchu_skill_info: "　　你使用〖杀〗指定目标后，令其防具无效。你对有防具的角色造成的伤害+1。",
    TAF_fumojingangchu_attack: "破防",

    TAF_feijiangshenweijian: "飞将神威剑",
    TAF_feijiangshenweijian_info: "　　你使用〖杀〗造成伤害时，改为流失体力。每当有角色流失一点体力，你摸一张牌；当此牌离开你的装备区时，销毁之并令随机一名敌方角色失去2点体力值。",
    TAF_feijiangshenweijian_skill: "飞将神威剑",
    TAF_feijiangshenweijian_skill_info: "　　你使用〖杀〗造成伤害时，改为流失体力。每当有角色流失一点体力，你摸一张牌。",
    TAF_wushuangxiuluoji: "无双修罗戟",
    TAF_wushuangxiuluoji_info: "　　你的〖杀〗或〖决斗〗造成伤害后，你可以对受伤目标的一名相邻角色造成一点伤害；当此牌离开你的装备区时，销毁之并对所有敌方角色造成一点伤害。",
    TAF_wushuangxiuluoji_skill: "无双修罗戟",
    TAF_wushuangxiuluoji_skill_info: "　　你的〖杀〗或〖决斗〗造成伤害后，你可以对受伤目标的一名相邻角色造成一点伤害。",
    TAF_honglianzijinguan: "红莲紫金冠",
    TAF_honglianzijinguan_info: "　　你的回合结束时，你可以随机弃置所有敌方角色一张牌。其中每有一张基本牌，你摸两张牌；每有一张装备牌，随机一名敌方角色失去一点体力；每有一张锦囊牌，随机获得一名敌方角色的一张牌；当此牌离开你的装备区时，销毁之并执行此效果。",
    TAF_honglianzijinguan_skill: "红莲紫金冠",
    TAF_honglianzijinguan_skill_info: "　　你的回合结束时，你可以随机弃置所有敌方角色一张牌。其中每有一张基本牌，你摸两张牌；每有一张装备牌，随机一名敌方角色失去一点体力；每有一张锦囊牌，随机获得一名敌方角色的一张牌。",
    TAF_youhuoshepoling: "幽火摄魄令",
    TAF_youhuoshepoling_info: "　　出牌阶段结束时，你可以对所有敌方角色随机造成一点⚡或🔥伤害，你回复等同于造成伤害数值的体力；当此牌离开你的装备区时，销毁之并执行此效果。",
    TAF_youhuoshepoling_skill: "幽火摄魄令",
    TAF_youhuoshepoling_skill_info: "　　出牌阶段结束时，你可以对所有敌方角色随机造成一点⚡或🔥伤害，你回复等同于造成伤害数值的体力。",
    icewuqibingfa:"吴起兵法",
    icewuqibingfa_info:"　　当此牌离开你的装备区时，你销毁之；然后你令至多X名角色于本回合结束时将一张牌当〖杀〗使用（X为你的技能数）。",
};
const 阵法牌 = {
    TAF_Card_zhenfa:"阵法",
    TAF_Card_zhenfa_rule:"阵法规则",
    TAF_Card_zhenfa_rule_info:`「阵法牌の规则」：若此阵法牌有衍生效果牌，一名角色至多拥有一张效果牌(新旧交替)；阵法效果：限一次，满足条件强制触发；并销毁此效果牌。`,

    TAF_bamenjinsuo:"八门金锁",
    TAF_bamenjinsuo_info:`　　遵循「${get.poptip('TAF_Card_zhenfa_rule')}」，出牌阶段，对场上至多八名角色使用(以使用者座次开始依次结算)，为生效角色每人分配一张八门阵法效果牌：「惊门丨开门丨休门丨生门丨伤门丨杜门丨景门丨死门」。`,
    TAF_bamenjinsuo_marks: "八门",

    TAF_bamenjinsuo_jing:"惊门",//2.35
    TAF_bamenjinsuo_jing_info:"　　出牌阶段，对一名角色使用，将此阵法牌置于目标角色的武将牌上：其成为伤害牌的目标时，随机弃置手牌区半数向下取整张牌。",
    TAF_bamenjinsuo_xiu:"休门",//2.25
    TAF_bamenjinsuo_xiu_info:"　　出牌阶段，对一名角色使用，将此阵法牌置于目标角色的武将牌上：其出牌阶段开始时，随机与区域内牌数最少的一名其他角色，随机平均分手牌区与装备区的牌(其向下取整)。",
    TAF_bamenjinsuo_shang:"伤门",//2.45
    TAF_bamenjinsuo_shang_info:"　　出牌阶段，对一名角色使用，将此阵法牌置于目标角色的武将牌上：其受到伤害后，随机弃置两张牌(优先装备牌)。",
    TAF_bamenjinsuo_si:"死门",//2.55
    TAF_bamenjinsuo_si_info:"　　出牌阶段，对一名角色使用，将此阵法牌置于目标角色的武将牌上：其回合内/外：随机封印武将牌上「半数向上取整个/随机一个」技能，直到其回合结束。",
    TAF_bamenjinsuo_kai:"开门",//2.3
    TAF_bamenjinsuo_kai_info:"　　出牌阶段，对一名角色使用，将此阵法牌置于目标角色的武将牌上：其使用非伤害牌指定其他角色为唯一目标时，随机获得目标角色装备区至多两张牌。",
    TAF_bamenjinsuo_sheng:"生门",//2.5
    TAF_bamenjinsuo_sheng_info:"　　出牌阶段，对一名角色使用，将此阵法牌置于目标角色的武将牌上：其进入濒死状态时，回复一点体力，弃一张牌摸两张牌。",
    TAF_bamenjinsuo_du:"杜门",//2.4
    TAF_bamenjinsuo_du_info:"　　出牌阶段，对一名角色使用，将此阵法牌置于目标角色的武将牌上：其受到伤害时，摸三张牌弃一张牌。",
    TAF_bamenjinsuo_jingX:"景门",//2.2
    TAF_bamenjinsuo_jingX_info:"　　出牌阶段，对一名角色使用，将此阵法牌置于目标角色的武将牌上：其弃牌阶段结束时，观看一名其他角色的手牌，获得目标角色至多两张牌，目标角色摸一张牌。",


    TAF_daozhuanqiankun:"倒转乾坤",
    TAF_daozhuanqiankun_info:`　　遵循「${get.poptip('TAF_Card_zhenfa_rule')}」，一名角色回合结束时，对所有角色使用(以使用者座次开始依次结算)，生效角色座次发生逆转（至少生效两名角色）。`,
    TAF_daozhuanqiankun_skill:"倒转乾坤",
    TAF_daozhuanqiankun_skill_info:"　　一名角色回合结束时，对所有角色使用(以使用者座次开始依次结算)，生效角色座次发生逆转（至少生效两名角色）。",
};
const 功法牌 = {
    TAF_Card_gongfa:"功法",
   
    TAF_wuleijue:"五雷诀",
    TAF_wuleijue_info:`　　出牌阶段，可对攻击范围内至多五名其他角色使用：每名目标角色需${get.poptip('TAF_wuleijueDis')}两张牌名字数不小于二的牌，否则受到${get.poptip('TAF_wuleijuex')}点⚡伤害；此牌结算完毕后：若造成了伤害，你回复等量体力并摸等量张牌；此牌效果对〖杨戬〗无效。`,
    TAF_wuleijueDis:"弃置",
    TAF_wuleijueDis_info:"「五雷诀の弃置」：若目标角色以此法弃置的牌包含雷属性信息，则其摸一张牌。",
    TAF_wuleijuex:"X",
    TAF_wuleijuex_info:"「五雷诀のX」：X为目标角色体力值上限的位数。",

    TAF_wanjianjue:"万剑诀",
    TAF_wanjianjue_info:`　　出牌阶段，可对攻击范围内至多三名其他角色使用：每名目标角色需打出一张闪，否则受到一点⚡伤害；此牌结算完毕后：若造成了伤害，你可「${get.poptip('TAF_jituiBuff')}」其中一名角色并获得其一张牌；此牌效果对〖杨戬〗无效。`,
    TAF_jituiBuff:"击退",
    TAF_jituiBuff_info:"「万剑诀の击退」：目标角色与其下家进行交换座位，然后若其未跳过下个出牌阶段则执行之。",

    TAF_lunhuizhiyao:"轮回之钥",
    TAF_lunhuizhiyao_info:"　　出牌阶段，对一名其他角色使用，可调整其下一个回合六大阶段的次序；此牌效果对〖白月魁〗无效。",
};
const 召唤牌 = {
    TAF_Character:"召唤",
    character_xiaotianquan:"哮天",
    TAF_Character_xiaotianquan: "哮天",
    TAF_Character_xiaotianquan_info: `　　出牌阶段，对一名其他角色使用，召唤神犬〖哮天〗暂时咬定该目标角色两个回合(国战模式失效)；此牌效果对〖杨戬〗无效。〖哮天〗的技能详情：${get.poptip('TAF_boss_shenzhi')}、${get.poptip('TAF_boss_xianshao')}、${get.poptip('TAF_boss_shenyin')}。`,
    TAF_Character_xiaotianquan_append: `<span style="font-family:yuanli"><span style="color:#FF0000">传说有只白色短毛细犬...</span></span>`,
};
const 技能牌 = {
    TAF_Skill:"技能",

    skill_waterchouxi:"筹汐",
    TAF_Skill_waterchouxi: "筹汐",
    TAF_Skill_waterchouxi_info: `服务于：武将〖神孙权〗的技能${get.poptip('waterchouxi')}。`,
};
const 虚拟牌 = {
    TAF_effect:"效果",
    TAF_effect_zhenfa_buff:"增益阵法",
    TAF_effect_zhenfa_debuff:"减益阵法",
    TAF_lunhuizhiyao_phaseZhunbei:"准备阶段",
    TAF_lunhuizhiyao_phaseJudge:"判定阶段",
    TAF_lunhuizhiyao_phaseDraw:"摸牌阶段",
    TAF_lunhuizhiyao_phaseUse:"出牌阶段",
    TAF_lunhuizhiyao_phaseDiscard:"弃牌阶段",
    TAF_lunhuizhiyao_phaseJieshu:"结束阶段",
    yzlh_turnedover:"背置牌",
};
const translate_original = {
    ...基本牌, ...锦囊牌, ...装备牌, 
    ...阵法牌, ...功法牌, ...召唤牌, 
    ...技能牌, ...虚拟牌 
};
const translates = extFunction.setTranslateStyle(translate_original);
export default translates;
