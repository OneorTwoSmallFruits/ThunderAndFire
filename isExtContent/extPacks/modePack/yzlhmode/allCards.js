/** 原军争卡牌数组！ */
export const 军争 = [
    //44张杀，九雷五火
    ['spade', 7, 'sha'],
    ['spade', 8, 'sha'],
    ['spade', 8, 'sha'],
    ['spade', 9, 'sha'],
    ['spade', 9, 'sha'],
    ['spade', 10, 'sha'],
    ['spade', 10, 'sha'],
    ['heart', 10, 'sha'],
    ['heart', 10, 'sha'],
    ['heart', 11, 'sha'],
    ['club', 2, 'sha'],
    ['club', 3, 'sha'],
    ['club', 4, 'sha'],
    ['club', 5, 'sha'],
    ['club', 6, 'sha'],
    ['club', 7, 'sha'],
    ['club', 8, 'sha'],
    ['club', 8, 'sha'],
    ['club', 9, 'sha'],
    ['club', 9, 'sha'],
    ['club', 10, 'sha'],
    ['club', 10, 'sha'],
    ['club', 11, 'sha'],
    ['club', 11, 'sha'],
    ['diamond', 6, 'sha'],
    ['diamond', 7, 'sha'],
    ['diamond', 8, 'sha'],
    ['diamond', 9, 'sha'],
    ['diamond', 10, 'sha'],
    ['diamond', 13, 'sha'],
    ['spade', 4, 'sha', 'thunder'],
    ['spade', 5, 'sha', 'thunder'],
    ['spade', 6, 'sha', 'thunder'],
    ['spade', 7, 'sha', 'thunder'],
    ['spade', 8, 'sha', 'thunder'],
    ['club', 5, 'sha', 'thunder'],
    ['club', 6, 'sha', 'thunder'],
    ['club', 7, 'sha', 'thunder'],
    ['club', 8, 'sha', 'thunder'],
    ['heart', 4, 'sha', 'fire'],
    ['heart', 7, 'sha', 'fire'],
    ['heart', 10, 'sha', 'fire'],
    ['diamond', 4, 'sha', 'fire'],
    ['diamond', 5, 'sha', 'fire'],
    //24张闪
    ['heart', 2, 'shan'],
    ['heart', 2, 'shan'],
    ['heart', 8, 'shan'],
    ['heart', 9, 'shan'],
    ['heart', 11, 'shan'],
    ['heart', 12, 'shan'],
    ['heart', 13, 'shan'],
    ['diamond', 2, 'shan'],
    ['diamond', 2, 'shan'],
    ['diamond', 3, 'shan'],
    ['diamond', 4, 'shan'],
    ['diamond', 5, 'shan'],
    ['diamond', 6, 'shan'],
    ['diamond', 6, 'shan'],
    ['diamond', 7, 'shan'],
    ['diamond', 7, 'shan'],
    ['diamond', 8, 'shan'],
    ['diamond', 8, 'shan'],
    ['diamond', 9, 'shan'],
    ['diamond', 10, 'shan'],
    ['diamond', 10, 'shan'],
    ['diamond', 11, 'shan'],
    ['diamond', 11, 'shan'],
    ['diamond', 11, 'shan'],
    //12张桃
    ['heart', 3, 'tao'],
    ['heart', 4, 'tao'],
    ['heart', 5, 'tao'],
    ['heart', 6, 'tao'],
    ['heart', 6, 'tao'],
    ['heart', 7, 'tao'],
    ['heart', 8, 'tao'],
    ['heart', 9, 'tao'],
    ['heart', 12, 'tao'],
    ['diamond', 2, 'tao'],
    ['diamond', 3, 'tao'],
    ['diamond', 12, 'tao'],
    //5张酒
    ['spade', 3, 'jiu'],
    ['spade', 9, 'jiu'],
    ['club', 3, 'jiu'],
    ['club', 9, 'jiu'],
    ['diamond', 9, 'jiu'],
    /**
    一桃园一万箭；
    二五谷二兵粮二借刀二闪电；
    三南蛮三火攻三决斗三乐不；
    四无中五顺手六过拆六连环七无懈；
    */
    ['heart', 1, 'taoyuan'],
    ['heart', 1, 'wanjian'],
    ['heart', 3, 'wugu'],
    ['heart', 4, 'wugu'],
    ['spade', 10, 'bingliang'],
    ['club', 4, 'bingliang'],
    ['club', 12, 'jiedao'],
    ['club', 13, 'jiedao'],
    ['spade', 1, 'shandian'],
    ['heart', 12, 'shandian'],
    ['spade', 7, 'nanman'],
    ['spade', 13, 'nanman'],
    ['club', 7, 'nanman'],
    ['heart', 2, 'huogong'],
    ['heart', 3, 'huogong'],
    ['diamond', 12, 'huogong'],
    ['spade', 1, 'juedou'],
    ['club', 1, 'juedou'],
    ['diamond', 1, 'juedou'],
    ['spade', 6, 'lebu'],
    ['heart', 6, 'lebu'],
    ['club', 6, 'lebu'],
    ['heart', 7, 'wuzhong'],
    ['heart', 8, 'wuzhong'],
    ['heart', 9, 'wuzhong'],
    ['heart', 11, 'wuzhong'],
    ['spade', 3, 'shunshou'],
    ['spade', 4, 'shunshou'],
    ['spade', 11, 'shunshou'],
    ['diamond', 3, 'shunshou'],
    ['diamond', 4, 'shunshou'],
    ['spade', 3, 'guohe'],
    ['spade', 4, 'guohe'],
    ['spade', 12, 'guohe'],
    ['heart', 12, 'guohe'],
    ['club', 3, 'guohe'],
    ['club', 4, 'guohe'],
    ['spade', 11, 'tiesuo'],
    ['spade', 12, 'tiesuo'],
    ['club', 10, 'tiesuo'],
    ['club', 11, 'tiesuo'],
    ['club', 12, 'tiesuo'],
    ['club', 13, 'tiesuo'],
    ['spade', 11, 'wuxie'],
    ['spade', 13, 'wuxie'],
    ['heart', 1, 'wuxie'],
    ['heart', 13, 'wuxie'],
    ['club', 12, 'wuxie'],
    ['club', 13, 'wuxie'],
    ['diamond', 12, 'wuxie'],
    /**
    装备牌：26张。
    武器牌：共12张，共11种武器（诸葛两张）
    防具牌：共 6张，共4种防具，八卦藤甲各两张。
    坐骑牌：共7张，4防御3进攻。
    宝具牌：♦️5的木牛流马。
    */
    /** 武器 */
    ['spade', 1, 'guding'],
    ['club', 1, 'zhuge'],
    ['diamond', 1, 'zhuge'],
    ['diamond', 1, 'zhuque'],
    ['spade', 2, 'hanbing'],
    ['spade', 2, 'cixiong'],
    ['spade', 5, 'qinglong'],
    ['heart', 5, 'qilin'],
    ['diamond', 5, 'guanshi'],
    ['spade', 6, 'qinggang'],
    ['spade', 12, 'zhangba'],
    ['diamond', 12, 'fangtian'],
    /** 防具 */
    ['club', 1, 'baiyin'],
    ['spade', 2, 'tengjia'],
    ['spade', 2, 'bagua'],
    ['club', 2, 'bagua'],
    ['club', 2, 'renwang'],
    ['club', 2, 'tengjia'],
    /** 坐骑 */
    ['spade', 5, 'jueying'],
    ['heart', 5, 'chitu'],
    ['club', 5, 'dilu'],
    ['spade', 13, 'dawan'],
    ['heart', 13, 'zhuahuang'],
    ['diamond', 13, 'hualiu'],
    ['diamond', 13, 'zixin'],
    ['diamond', 5, 'muniu'],
];
export const add = [
    //40张杀4张毒，九冰五刺
    ['spade', 7, 'du'],//毒
    ['spade', 8, 'sha'],
    ['spade', 8, 'sha'],
    ['spade', 9, 'sha'],
    ['spade', 9, 'sha'],
    ['spade', 10, 'sha'],
    ['spade', 10, 'sha'],
    ['heart', 10, 'sha'],
    ['heart', 10, 'sha'],
    ['heart', 11, 'sha'],
    ['club', 2, 'sha'],
    ['club', 3, 'sha'],
    ['club', 4, 'sha'],
    ['club', 5, 'sha'],
    ['club', 6, 'sha'],
    ['club', 7, 'du'],//毒
    ['club', 8, 'sha'],
    ['club', 8, 'sha'],
    ['club', 9, 'sha'],
    ['club', 9, 'sha'],
    ['club', 10, 'sha'],
    ['club', 10, 'sha'],
    ['club', 11, 'du'],//毒
    ['club', 11, 'du'],//毒
    ['diamond', 6, 'sha'],
    ['diamond', 7, 'sha'],
    ['diamond', 8, 'sha'],
    ['diamond', 9, 'sha'],
    ['diamond', 10, 'sha'],
    ['diamond', 13, 'sha'],
    ['spade', 4, 'sha', 'ice'],
    ['spade', 5, 'sha', 'ice'],
    ['spade', 6, 'sha', 'ice'],
    ['spade', 7, 'sha', 'ice'],
    ['spade', 8, 'sha', 'ice'],
    ['club', 5, 'sha', 'ice'],
    ['club', 6, 'sha', 'ice'],
    ['club', 7, 'sha', 'ice'],
    ['club', 8, 'sha', 'ice'],
    ['heart', 4, 'sha', 'stab'],
    ['heart', 7, 'sha', 'stab'],
    ['heart', 10, 'sha', 'stab'],
    ['diamond', 4, 'sha', 'stab'],
    ['diamond', 5, 'sha', 'stab'],
    //24张闪：12张闪、6张雷闪,4张火闪、2张冰闪
    ['heart', 2, 'TAF_bingshan', 'ice'],
    ['heart', 2, 'shan'],
    ['heart', 8, 'TAF_leishan', 'thunder'],
    ['heart', 9, 'shan'],
    ['heart', 11, 'TAF_huoshan', 'fire'],
    ['heart', 12, 'shan'],
    ['heart', 13, 'TAF_leishan', 'thunder'],
    ['diamond', 2, 'shan'],
    ['diamond', 2, 'TAF_huoshan', 'fire'],
    ['diamond', 3, 'shan'],
    ['diamond', 4, 'TAF_leishan', 'thunder'],
    ['diamond', 5, 'shan'],
    ['diamond', 6, 'TAF_huoshan', 'fire'],
    ['diamond', 6, 'shan'],
    ['diamond', 7, 'TAF_leishan', 'thunder'],
    ['diamond', 7, 'shan'],
    ['diamond', 8, 'TAF_huoshan', 'fire'],
    ['diamond', 8, 'shan'],
    ['diamond', 9, 'TAF_leishan', 'thunder'],
    ['diamond', 10, 'shan'],
    ['diamond', 10, 'TAF_leishan', 'thunder'],
    ['diamond', 11, 'shan'],
    ['diamond', 11, 'TAF_bingshan', 'ice'],
    ['diamond', 11, 'shan'],
    //12张桃
    ['heart', 3, 'tao'],
    ['heart', 4, 'tao'],
    ['heart', 5, 'tao'],
    ['heart', 6, 'tao'],
    ['heart', 6, 'tao'],
    ['heart', 7, 'tao'],
    ['heart', 8, 'tao'],
    ['heart', 9, 'tao'],
    ['heart', 12, 'tao'],
    ['diamond', 2, 'tao'],
    ['diamond', 3, 'tao'],
    ['diamond', 12, 'tao'],
    //5张酒
    ['spade', 3, 'jiu'],
    ['spade', 9, 'jiu'],
    ['club', 3, 'jiu'],
    ['club', 9, 'jiu'],
    ['diamond', 9, 'jiu'],
    /*
    一桃园一万箭；
    二五谷、二兵粮、二借刀、二闪电；
    三南蛮、三火攻、三决斗、三乐不；
    四无中、五顺手、六过拆、六连环、七无懈；

    国战：调虎离山、文和乱武、火烧连营、水淹七军、挟天子以令诸侯、以逸待劳、远交近攻、知己知彼；
    应变：洞烛先机、逐近弃远
    用间：毒、趁火打劫、刮骨疗毒、推心置腹、
    忠胆：金蝉脱壳、弃甲曳兵、声东击西、增兵减灶、草木皆兵、浮雷
    逐鹿：草船借箭、解甲归田、树上开花、逐鹿天下。
    银竹：五雷诀、万剑诀、出其不意、随机应变、八门金锁、轮回之钥
    
    */
    /*
    一桃园：一轮回之钥
    一万箭；一八门金锁；
    二五谷：一逐鹿天下、一文和乱武、
    二兵粮：二草木皆兵
    二借刀：二声东击西
    二闪电；一浮雷，一五雷诀
    三南蛮：二水淹七军、一出其不意
    三火攻：二火烧连营、一随机应变
    三决斗：二趁火打劫、一随机应变
    三乐不；一调虎离山、一挟天子以令诸侯、一乐不
    四无中：一增兵减灶、一树上开花、一远交近攻、一洞烛先机、
    五顺手：二推心置腹、二逐近弃远、一随机应变
    六过拆：一弃甲曳兵、一解甲归田、一以逸待劳、二逐近弃远、一随机应变
    六连环：一知己知彼、一金蝉脱壳、一以逸待劳、二出其不意、一万剑诀
    七无懈；二刮骨疗毒、二草船借箭、三无懈
    */
    ['heart', 1, 'TAF_lunhuizhiyao'],//一轮回之钥
    ['heart', 1, 'TAF_bamenjinsuo'],//八门金锁
    ['heart', 3, 'zhulu_card'],//逐鹿天下
    ['heart', 4, 'gz_wenheluanwu'],//文和乱武
    ['spade', 10, 'caomu'],//草木皆兵
    ['club', 4, 'caomu'],//草木皆兵
    ['club', 12, 'shengdong'],//声东击西
    ['club', 13, 'shengdong'],//声东击西
    ['spade', 1, 'fulei'],//浮雷
    ['heart', 12, 'TAF_wuleijue', 'thunder'],//五雷诀
    ['spade', 7, 'shuiyanqijunx'],//水淹七军
    ['spade', 13, 'shuiyanqijunx'],//水淹七军
    ['club', 7, 'TAF_chuqibuyi'],//出其不意
    ['heart', 2, "huoshaolianying", "fire"],//火烧连营
    ['heart', 3, "huoshaolianying", "fire"],//火烧连营
    ['diamond', 12, 'TAF_suijiyingbian'],//随机应变
    ['spade', 1, 'chenghuodajie'],//趁火打劫
    ['club', 1, 'chenghuodajie'],//趁火打劫
    ['diamond', 1, 'TAF_suijiyingbian'],//随机应变
    ['spade', 6, 'diaohulishan'],//调虎离山
    ['heart', 6, 'xietianzi'],//挟天子以令诸侯
    ['club', 6, 'lebu'],//乐不
    ['heart', 7, 'zengbin'],//增兵减灶
    ['heart', 8, 'kaihua'],//树上开花
    ['heart', 9, 'yuanjiao'],//远交近攻
    ['heart', 11, 'dongzhuxianji'],//洞烛先机
    ['spade', 3, 'tuixinzhifu'],//推心置腹
    ['spade', 4, 'tuixinzhifu'],//推心置腹
    ['spade', 11, 'zhujinqiyuan'],//逐近弃远
    ['diamond', 3, 'zhujinqiyuan'],//逐近弃远
    ['diamond', 4, 'TAF_suijiyingbian'],//随机应变
    ['spade', 3, 'qijia'],//弃甲曳兵
    ['spade', 4, 'jiejia'],//解甲归田
    ['spade', 12, 'yiyi'],//以逸待劳
    ['heart', 12, 'zhujinqiyuan'],//逐近弃远
    ['club', 3, 'zhujinqiyuan'],//逐近弃远
    ['club', 4, 'TAF_suijiyingbian'],//随机应变
    ['spade', 11, 'zhibi'],//知己知彼
    ['spade', 12, 'jinchan'],//金蝉脱壳
    ['club', 10, 'yiyi'],//以逸待劳
    ['club', 11, 'TAF_chuqibuyi'],//出其不意
    ['club', 12, 'TAF_chuqibuyi'],//出其不意
    ['club', 13, 'TAF_wanjianjue', 'thunder'],//万剑诀
    ['spade', 11, 'guaguliaodu'],//刮骨疗毒
    ['spade', 13, 'guaguliaodu'],//刮骨疗毒
    ['heart', 1, 'caochuan'],//草船借箭
    ['heart', 13, 'caochuan'],//草船借箭
    ['club', 12, 'wuxie'],
    ['club', 13, 'wuxie'],
    ['diamond', 12, 'wuxie'],
    /**
    装备牌：26张。
    武器牌：共12张，共11种武器（诸葛两张）
    防具牌：共 6张，共4种防具，八卦藤甲各两张。
    坐骑牌：共7张，4防御3进攻。
    宝具牌：♦️5的木牛流马。
    */
    /** 武器 */
    ['spade', 1, 'TAF_xuanbing'],//玄兵
    ['club', 1, 'wufengjian'],//无锋剑
    ['diamond', 1, 'TAF_zhanyaojian'],//斩妖剑
    ['diamond', 1, 'wuxinghelingshan'],//五行鹤翎羽扇
    ['spade', 2, 'yitianjian'],//倚天剑
    ['spade', 2, 'zhungangshuo'],//衠钢槊
    ['spade', 5, 'guilongzhanyuedao'],//鬼龙斩月刀
    ['heart', 5, 'yinyueqiang'],//银月枪
    ['diamond', 5, 'TAF_kaishanfu'],//开山斧
    ['spade', 6, 'chixueqingfeng'],//赤血青锋
    ['spade', 12, 'yajiaoqiang'],//涯角枪
    ['diamond', 12, 'TAF_sanjianliangrendao'],//三尖两刃刀
    /** 防具 */
    ['club', 1, 'rewrite_baiyin'],
    ['spade', 2, 'rewrite_tengjia'],
    ['spade', 2, 'rewrite_bagua'],
    ['club', 2, 'rewrite_lanyinjia'],
    ['club', 2, 'rewrite_renwang'],
    ['club', 2, 'yexingyi'],//夜行衣
    /** 坐骑 */
    ['spade', 5, 'jingfanma'],//惊帆
    ['heart', 5, 'yonglv'],//庸驴
    ['club', 5, 'numa'],//奴马
    ['spade', 13, 'liulongcanjia'],//六龙骖驾
    ['heart', 13, 'zhanxiang'],//战象
    ['diamond', 13, 'taigongyinfu'],//太公阴符
    ['diamond', 13, 'TAF_jinshangtianhua'],//锦上添花
    ['diamond', 5, 'jinhe'],//锦盒
];
export const allCards = [...军争, ...add];