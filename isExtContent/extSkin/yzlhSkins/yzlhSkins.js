import { lib, game, ui, get, ai, _status } from "../../../../../noname.js";
/** @typedef {import('../../extLib/settings/extConfig.js').SkinData} SkinData */
/**@type {Record<string, SkinData>} */
export const 隐忍天弓 = {
	sun_simayi1: {//司马懿
        level: '限定',
        translation: '韬谋韫势·阳',
        painter: '鬼画府',
        order: 1, 
		skills: ["sunquanmou", "sunxiongyi", "sunpingling"],
        voice:{
            skill:{
                sunquanmou:[
                    "洛水为誓，皇天为证，吾意不在刀兵。",
                    "以谋代战，攻形不以力，攻心不以勇。",
                ],
                sunxiongyi:[
                    "烽烟起大荒，戎军远役，问不臣者谁？",
                    "挥斥千军之贲，长驱万里之远。",
                ],
                sunpingling:[
                    "煞星聚顶，你死到临头了！",
                    "天狼星光大盛，天下易主可期。",
                ],
            },
            die:[
                "以权谋而立者，必失大义于千秋。",
            ],
        },
	},
	sun_simayi2: {//司马懿
        level: '限定',
        translation: '韬谋韫势·阴',
        painter: '鬼画府',
        order: 2, 
		skills: ["sunquanmou", "sunxiongyi", "sunpingling"],
        voice:{
            skill:{
                sunquanmou:[
                    "鸿门之宴虽歇，会稽之胆尚悬，孤岂姬、项之辈。",
                    "昔藏青锋于沧海，今潮落，可现兵！",
                ],
                sunxiongyi:[
                    "率土之滨皆为王臣，辽土亦居普天之下。",
                    "青云远上，寒锋试刃，北雁当寄红翎。",
                ],
                sunpingling:[
                    "司马氏乃天命之所加矣。",
                    "天命，也由我来定!",
                ],
            },
            die:[
                "人立中流，非己力可向，实大势所迫。",
            ],
        },
	},
	sun_simayi3: {//司马懿
        level: '限定',
        translation: '隐龙如晦·阳',
        painter: '徐子晖',
        order: 3, 
		skills: ["sunquanmou", "sunxiongyi", "sunpingling"],
        voice:{
            skill:{
                sunquanmou:[
                    "金杯共君饮，极目江山，天下士在我！",
                    "受天命永昌，此时身立，此生不再屈！",
                ],
                sunxiongyi:[
                    "乾坤得正，手摘十万星辰，不妨高声语！",
                    "掌中舞干将，再祭红刹三千，将相皆作古！",
                ],
                sunpingling:[
                    "煞星聚顶，你死到临头了！",
                    "天狼星光大盛，天下易主可期。",
                ],
            },
            die:[
                "欲簪冠上缨，何惜刃加身。",
            ],
        },
	},
	sun_simayi4: {//司马懿
        level: '限定',
        translation: '隐龙如晦·阴',
        painter: '徐子晖',
        order: 4, 
		skills: ["sunquanmou", "sunxiongyi", "sunpingling"],
        voice:{
            skill:{
                sunquanmou:[
                    "俯首效淮阴，圯下取履，吾不得拜天子？",
                    "膝下生金，身不屈，以何掘？",
                ],
                sunxiongyi:[
                    "低眉养红莲，此花开时，诸侯尽膝行！",
                    "袖中藏莫邪，志高位卑，犹思屠犬豕。",
                ],
                sunpingling:[
                    "司马氏乃天命之所加矣。",
                    "天命，也由我来定!",
                ],
            },
            die:[
                "已至悬崖，不销勒马。",
            ],
        },
	},
    sun_zhangchunhua1: {//张春华
        level: '限定',
        translation: '无限愁寒',
        painter: '第七个桔子',
        order: 1, 
        skills: ["sunjueqing", "sunshangshi"],
        voice: {
            skill: {
                sunjueqing: [
                    "繁星映月满欢喜，悲欢离合总无情。",
                    "劝君多珍重，此间不相见。",
                ],
                sunshangshi: [
                    "何处蓝染玫色起，伤尽三千痴缠意。",
                    "青一缕冷香远，逝花落，笑靥消。",
                ],
            },
            die: [
                "孤影自怜，无限愁寒。",
            ],
        },
    },
};
/**@type {Record<string, SkinData>} */
export const 鼎足三分 = {

};
/**@type {Record<string, SkinData>} */
export const 星河皓月 = {
    moon_guojia1: {//郭嘉
        level: '限定',
        translation: '翼谋奇佐·阴',
        painter: '鬼画府',
        skills: ["thunderqizuo", "thunderlunshi", "thunderjiding"],
        derivation: ["thunderyiji"],
        voice: {
            skill: {
                thunderqizuo: [
                    "绸缪于未雨，手握胜机，雨落何妨高歌?",
                    "此帆济沧海，彼岸日边，任他风雨飘摇！",
                    "嘉不受此劫，安能以凡人之躯窥得天机!",
                    "九州为觞，风雨为酿，谁与我共饮此杯?",
                ],
                thunderlunshi: [
                    "曹公济天下大难，必定霸王之业。",
                    "智者审于良主，袁公未知用人之机。",
                    "公有此十胜，败绍非难事尔。",
                    "嘉窃料之，绍有十败，公有十胜。",
                ],
                thunderjiding: [
                    "执鞭扫南之日，嘉再贺明公于九泉……",
                    "天命已成，嘉无负明公之恩！",
                ],
                thunderyiji: [
                    "潺潺流水声，堪堪难遇卿。",
                    "非吾背诺，天不假年。",
                    "兰气幽山酌，酒香随水流。",
                    "清风山水静，为君起雅韵。",
                ],
            },
            die: [
                "江湖路远，诸君，某先行一步。",
            ],
            card:{
                sha:[],
                sha_fire:[],
                sha_thunder:[],
                shan:[],
                tao:[],
                jiu:[],
                taoyuan:[],
                wanjian:[],
                wugu:[],
                jiedao:[],
                juedou:[],
                nanman:[],
                huogong:[],
                wuzhong:[`天命所属，自当多得`],
                shunshou:[],
                guohe:[],
                tiesuo:[],
                wuxie:[],
                lebu:[],
                bingliang:[],
                shandian:[`且要看看天命向谁`],//21
                diaohulishan:[],
                lianjunshengyan:[],
                zj_lianjunshengyan:[],
                lulitongxin:[],
                shuiyanqijun:[],
                shuiyanqijunx:[],
                yuanjiao:[],
                zhibi:[],
            },
        },
    },
    moon_zhugeliang1: {//诸葛亮
        level: '限定',
        translation: '天意可叹',
        painter: '未知',
        order: 1, 
        skills: ["starszhuanzhen", "starsliangyi", "starssixiang", "starsbazhen"],
        voice: {
            skill: {
                starszhuanzhen:[
                    "...",
                ],
                starsliangyi: [
                    "情寄三顾之恩，亮必继之以死。",
                    "身负六尺之孤，臣当鞠躬尽瘁。",
                    "此身抱薪，可付丹鼎，五十四年春秋昭炎汉长明。",
                    "南征北伐，誓还旧都，二十四代王业不偏安一隅。",
                ],
                starssixiang: [
                    "兵者，行霸道之势，彰王道之实。",
                    "将为军魂，可因势而袭，其有战无类。",
                    "平二川，定三足，恍惚草堂梦里，挥斥千古风流。",
                    "战群儒，守空城，今摆乱石八阵，笑谈将军死生。",
                ],
                starsbazhen: [
                    "轻舟载浊酒，此去，我欲借箭十万。",
                    "主公有多大胆略，亮便有多少谋略。",
                    "三顾之谊铭心，隆中之言在耳，请托臣讨贼兴复之效。",
                    "著大义于四海，揽天下之弼士，诚如是，则汉室可兴。",
                ],
            },
            die: [
                "一别隆中三十载，归来犹唱梁甫吟。",
            ],
            card:{
                sha:[],
                sha_fire:[`天火离离，复光炎汉国祚！`],
                sha_thunder:[],
                shan:[],
                tao:[],
                jiu:[],
                taoyuan:[],
                wanjian:[],
                wugu:[],
                jiedao:[],
                juedou:[],
                nanman:[],
                huogong:[`炎龙归汉，燎烬不臣之贼！`],
                wuzhong:[],
                shunshou:[],
                guohe:[],
                tiesuo:[],
                wuxie:[`亮善以谋治人，不为人谋所治。`],
                lebu:[],
                bingliang:[],
                //shandian:[],//21
                binglinchengxia:[],//
                binglinchengxiax:[],//
                caomu:[],//
                diaohulishan:[],
                mantianguohai:[],//
                dz_mantianguohai:[],//
                huoshaolianying:[],//
                lx_huoshaolianying:[],//
                shengdong:[],//
                shuiyanqijun:[],
                shuiyanqijunx:[],
                tiaojiyanmei:[],
                wy_meirenji:[],
                meirenji:[],
                xiaolicangdao:[],
                wy_xiaolicangdao:[],
                yiyi:[],
                yuanjiao:[],
                zengbin:[],
                zhibi:[],
            },
        },
    },
    moon_zhouyu1: {//周瑜
        level: '限定',
        translation: '炽谋英隽·阳',
        painter: '鬼画府',
        order: 1, 
        skills: ["moonyingzi", "moonyingmou"],
        voice: {
            skill: {
                moonyingzi: [
                    "火莲绽江矶，炎映三千弱水。",
                    "奇志吞樯橹，潮平百万寇贼。",
                ],
                moonyingmou: [
                    "行计以险，纵略以奇，敌虽百万亦戏之如犬豕。",
                    "若生铸剑为犁之心，须有纵钺止戈之力。",
                ],
            },
            die: [
                "人生之艰难，犹如不息之长河。",
            ],
        },
    },
    moon_zhouyu2: {//周瑜
        level: '限定',
        translation: '炽谋英隽·阴',
        painter: '鬼画府',
        order: 2, 
        skills: ["moonyingzi", "moonyingmou"],
        voice: {
            skill: {
                moonyingzi: [
                    "江东多锦绣，离火起曹贼毕，九州同忾。",
                    "星火乘风，风助火势，其必成燎原之姿。",
                ],
                moonyingmou: [
                    "既遇知己之明主，当福祸共之，荣辱共之。",
                    "将者，贵在知敌虚实，而后避实而击虚。",
                ],
            },
            die: [
                "大业未成，奈何身赴黄泉。",
            ],
        },
    },
    moon_zhouyu3: {//周瑜
        level: '限定',
        translation: '江山如画·阳',
        painter: '小新',
        order: 3, 
        skills: ["moonyingzi", "moonyingmou"],
        voice: {
            skill: {
                moonyingzi: [
                    "烈酒入胸腹，对月啸三分，且炙仇雠八百里。",
                    "千帆载丹鼎，万军为薪，一焚可引振翼之金乌。",
                ],
                moonyingmou: [
                    "良策生胸腹，一瓢锦绣可倾三千弱水。",
                    "雄略规经纬，乘帆梦日，天下自可纵横。",
                ],
            },
            die: [
                "大江东去终归海，大业未竞恨英雄。",
            ],
        },
    },
    moon_zhouyu4: {//周瑜
        level: '限定',
        translation: '江山如画·阴',
        painter: '小新',
        order: 4, 
        skills: ["moonyingzi", "moonyingmou"],
        voice: {
            skill: {
                moonyingzi: [
                    "红莲生碧波，水火相融之际、吴钩刈将之时！",
                    "青帆载红莲，白浪淘沙，紫帜漫北地。",
                ],
                moonyingmou: [
                    "君子行陌路，振翅破樊笼，何妨天涯万里！",
                    "年少立志三千里，会当击水，屈指问东风！",
                ],
            },
            die: [
                "人生不如意事十之八九，如何不恨?",
            ],
        },
    },
};
/**@type {Record<string, SkinData>} */
export const 惊世银竹 = {
    thunder_caochun1: {//曹纯
        level: '限定',
        translation: '虎啸龙渊',
        painter: '凡果_Make',
        order: 1, 
        skills: ["thundershanjia", "thunderxiaorui"],
        derivation: ["thundershanjia_gongfa", "thundershanjia_yushou"],
        voice: {
            skill: {
                thundershanjia: [
                    "兵法之道，有武且要晓人心。",
                    "纲纪督御，不失其理。",
                ],
                thundershanjia_gongfa: [
                    "百锤锻甲，披之可陷靡阵、断神兵、破坚城！",
                    "千炼成兵，邀天下群雄引颈，且试我剑利否！",
                ],
                thundershanjia_yushou: [
                    "激水漂石，鸷鸟毁折，势如曠弩，勇而不乱。",
                    "破军罢马，丢盔失甲，疲兵残阵，何以御我？",
                ],
                thunderxiaorui: [
                    "虎豹骑，皆天下骁锐!",
                    "缮取治军之道，安抚众军之心。",
                ],
            },
            die: [
                "不胜即亡，唯一死而已!",
            ],
        },
    },
    thunder_zhonghui1: {//钟会
        level: '传说',
        translation: '白霜寂世',
        painter: 'Leo',
        order: 1, 
        skills: ["thunderyulei", "thunderfulong", "thunderyujun"],
        voice: {
            skill: {
                thunderyulei: [
                    "地觞载魂浆，醉眠烛龙之目，敢教天下无火！",
                    "眸锋所指，江河凝滞，此界当立谁为王！",
                    "白骨揉成屑，作飞雪落满乾坤！",
                    "颦眉勾落日月星，覆手葬得天地人！",
                ],
                thunderfulong: [
                    "扶摇而上九万里，吾视上士为鸠、匹夫为蜩。",
                    "无法无天，无穷无尽，无友，无敌！",
                    "黑水绕白雪，规日月之行次，自始绝地天通！",
                    "枷锁白驹，百代王侯，皆若蜉蝣！",
                ],
                thunderyujun: [
                    "八骏失驰，冰棱裂地，多少年功业，怎肯付西风！",
                    "天地不仁，神祇不恤，众生不余！",
                    "天地无主，吾既至，九万里江山当跪迎!",
                    "天命命天，我于三十三重天上，如何命我？",
                    "一夕血海洗深仇，再立白骨做龙门！",
                    "我于九州洗砚，如何不染人间？",
                ],
            },
            die: [
                "世之疫，我之欲也，人欲不灭，吾魂不死！",
            ],
            card:{
                sha:[],
                sha_fire:[],
                sha_thunder:[],
                shan:[`以吾与伯约之智，必可无虞`],
                TAF_leishan:[`以吾与伯约之智，必可无虞`],
                TAF_huoshan:[`以吾与伯约之智，必可无虞`],
                TAF_bingshan:[`以吾与伯约之智，必可无虞`],
                tao:[],
                jiu:[],
                taoyuan:[`这天下，未火不能姓钟！`],
                wanjian:[],
                wugu:[],
                jiedao:[`借君之手，扫清所惮之敌。`],
                juedou:[`且施小策，以襄伯约之谋。`],
                nanman:[],
                huogong:[],
                wuzhong:[`莽行轻进，不如缓进涂图。`],
                shunshou:[`虚己诱纳，自可得吾所欲。`],
                guohe:[`汝居功自傲，致有吾施谋之机`],
                tiesuo:[],
                wuxie:[`天下唾手可得，岂容宵小妄为？`],
                lebu:[`谋谟帷幄之间，定断未来之局。`],
                bingliang:[],
                shandian:[],//21
                chiling:[],
                diaohulishan:[],
                lulitongxin:[`吾得伯约一心，大事火成！`],
                guguoanbang:[],
                gz_guguoanbang:[],
                haolingtianxia:[],
                gz_haolingtianxia:[],
                kefuzhongyuan:[],
                gz_kefuzhongyuan:[],
                wenheluanwu:[],
                gz_wenheluanwu:[],
                huoshaolianying:[],
                lx_huoshaolianying:[],
                lianjunshengyan:[],
                zj_lianjunshengyan:[],
                shuiyanqijun:[],
                shuiyanqijunx:[],
                yiyi:[],
                yuanjiao:[],
                zhibi:[`众僚之心，且诗吾一试!`],
            },
        },
    },
    thunder_zhonghui2: {//钟会
        level: '限定',
        translation: '约据蜀地',
        painter: '未知',
        order: 2, 
        skills: ["thunderyulei", "thunderfulong", "thunderyujun"],
        voice: {
            skill: {
                thunderyulei: [
                    "风水轮流转，轮到我钟谋问鼎重几何了。",
                    "空将宝地赠他人，某怎会心甘情愿？",
                    "汉鹿已失，魏牛犹在，吾欲执其耳。",
                    "我欲行夏禹旧事，为天下任！",
                ],
                thunderfulong: [
                    "今长缨在手，欲问鼎九州！",
                    "我有佐国之术，可缚苍龙！",
                    "窃钩者诛，窃国者侯，会欲窃九州为狩。",
                    "经略四州之地，可钓金鲤于渭水。",
                ],
                thunderyujun: [
                    "与君相逢恨晚，数语难道天下谊。",
                    "会不轻易信人，唯不疑伯约。",
                    "于天下觉春秋尚早，于伯约恨相见太迟。",
                    "与君并肩高处，可观众山之小。",
                    "你我虽异父异母，亦可约为兄弟。",
                    "我以国士待伯约，伯约定不负我。",
                ],
            },
            die: [
                "兵来似欲作恶，当云何？伯约误我，谋事在人成事在天。",
            ],
            card:{
                sha:[],
                sha_fire:[],
                sha_thunder:[],
                shan:[`以吾与伯约之智，必可无虞`],
                TAF_leishan:[`以吾与伯约之智，必可无虞`],
                TAF_huoshan:[`以吾与伯约之智，必可无虞`],
                TAF_bingshan:[`以吾与伯约之智，必可无虞`],
                tao:[],
                jiu:[],
                taoyuan:[`这天下，未火不能姓钟！`],
                wanjian:[],
                wugu:[],
                jiedao:[`借君之手，扫清所惮之敌。`],
                juedou:[`且施小策，以襄伯约之谋。`],
                nanman:[],
                huogong:[],
                wuzhong:[`莽行轻进，不如缓进涂图。`],
                shunshou:[`虚己诱纳，自可得吾所欲。`],
                guohe:[`汝居功自傲，致有吾施谋之机`],
                tiesuo:[],
                wuxie:[`天下唾手可得，岂容宵小妄为？`],
                lebu:[`谋谟帷幄之间，定断未来之局。`],
                bingliang:[],
                shandian:[],//21
                chiling:[],
                diaohulishan:[],
                lulitongxin:[`吾得伯约一心，大事火成！`],
                guguoanbang:[],
                gz_guguoanbang:[],
                haolingtianxia:[],
                gz_haolingtianxia:[],
                kefuzhongyuan:[],
                gz_kefuzhongyuan:[],
                wenheluanwu:[],
                gz_wenheluanwu:[],
                huoshaolianying:[],
                lx_huoshaolianying:[],
                lianjunshengyan:[],
                zj_lianjunshengyan:[],
                shuiyanqijun:[],
                shuiyanqijunx:[],
                yiyi:[],
                yuanjiao:[],
                zhibi:[`众僚之心，且诗吾一试!`],
            },
        },
    },
};
/**@type {Record<string, SkinData>} */
export const 期期离火 = {
    fire_baosanniang1: {//鲍三娘
        level: '限定',
        translation: '凤舞龙翔',
        painter: '木美人',
        order: 1, 
        skills: ["firezhenwu", "firezhennan", "firefangzong"],
        voice: {
            skill: {
                firezhenwu: [
                    "凤舞天下，炎翎绽红莲，剑斩九州负义人！",
                    "龙翔八荒，皓鳞濯丹青，刀撰万古春秋义。",
                ],
                firezhennan: [
                    "青锋荡毒瘴，大江破山流！",
                    "秋风起，折断岭南十万兵！",
                ],
                firefangzong: [
                    "红袖青锋，并肩协战，且看龙飞凤翔。",
                    "我以此身许忠义，炙炎焚钺锻情丝。",
                ],
            },
            die: [
                "今日虽死，亦不能使敌进半步！",
            ],
        },
    },
    fire_guanyinping1: {//关银屏
        level: '限定',
        translation: '片羽威凤',
        painter: '未知',
        order: 1, 
        skills: ["fireshaowei","firedichou"],
        voice: {
            skill: {
                fireshaowei: [
                    "青锋照月轮，且看刀光映父魂！",
                    "长刀承父志，巾帼何曾让须眉！",
                ],
                firedichou: [
                    "荆襄旧仇，当需新血祭!",
                    "铁铸女儿心，此身敢教天地倾！",
                ],
            },
            die: [
                "父仇未报，我何瞑目！",
            ],
        },
    },
    fire_zhaoxiang1: {//赵襄
        level: '限定',
        translation: '月痕芳影',
        painter: '疾速K',
        order: 1, 
        skills: ["firefengpo", "firehunyou"],
        derivation: ["firejueqi","fireyigong"],
        voice: {
            skill: {
                firefengpo: [
                    "先魂远守，填西川地陷。",
                    "英灵助力，扶炎汉天青。",
                ],
                firehunyou: [
                    "请借给我，你们的力量！",
                    "先辈们，赐予我力量吧！",
                ],
                firejueqi: [
                    "逝者如斯，亘古长流，唯英烈之魂悬北斗而长存！",
                    "赵氏之女，跪祈诸公勿渡黄泉，暂留人间，佑大汉万年！",
                    "龙凤在侧，五虎在前，天命在汉，既寿永昌！",
                    "人言为信，日月为明，言日月为证，佑大汉长明！",
                ],
                fireyigong: [
                    "凝傲雪之梅为魄，英魂长存，独耀山河万古明！",
                    "铸凌霜之寒成剑，青锋出鞘，斩尽天下不臣贼！",
                    "当年明月凝霜刃，此日送尔渡黄泉！",
                    "已识万里乾坤大，何虑千山草木青！",
                ],
            },
            die: [
                "大厦将倾，空余泪两行。",
            ],
        },
    },
    fire_jiangwei1: {//姜维
        level: '限定',
        translation: '守毅无疆',
        painter: '未知',
        order: 1, 
        skills: ["firelinyan", "firebazhen", "fireyujun"],
        derivation: ["fireranji"],
        voice: {
            skill: {
                firelinyan: [
                    "红日未落，炎汉犹存，此正志士用武之时。",
                    "维既抱逐日之远志，不在念当归之遐思。",
                    "怀麒麟之志，负柱国之托，奔天涯海角！",
                    "炎阳在悬，岂因乌云障日，而弃金光于野？",
                    "三尺台上释千古，一曲谱半生，影随光而行。",
                    "影绎当年蹉跎，戏如人生，几声锣鼓惊春风。",
                ],
                fireranji: [
                    "国恩浩荡，此身食禄而长，亦当报于家国。",
                    "天下齐喑，我辈秉身为烛，当照四海九州。",
                    "孤鸿鸣于野，其以身为凤，引春风入汉关。",
                    "古来圣贤卫道而死，道之存焉何惜深入九渊？",
                    "秉笔客书江湖事，执灯叟照当年人。",
                    "皮影话峥嵘，千古兴亡事，一杯浊酒中。",
                ],
                firebazhen: [
                    "……",
                ],
                fireyujun: [
                    "你我虽各为其主，然不乏相惜之谊。",
                    "浮生路长，若得遇知己，何其幸哉。",
                    "九州齐喑，我辈燃己长明，君欲同否？",
                    "英才救世，从者皆众，请君拨乱反正。",
                    "国破家亡，君乃最后一线之生机。",
                    "君才胜司马氏十倍，何故居于人下？",
                ],
            },
            die: [
                "姜维姜维，又将何为？",
            ],
        },
    },
};
/**@type {Record<string, SkinData>} */
export const 欲雨临泽 = {
    water_luxun1: {//陆逊
        skills: ["waterjunlve", "watercuike", "waterzhanhuo"],
        level: '限定',
        translation: '竭雨焚天',
        painter: '六爻',
        order: 1, 
        voice: {
            skill: {
                waterjunlve: [
                    "此棋方至中盘，勿用潜龙惊渊。",
                    "昔年越王卧薪，非惧甲戈，乃待天时。",
                ],
                watercuike: [
                    "暮雨横江，观斜阳沉垒，忆淮阴临井陉，蓄雷霆于无声。",
                    "洗灶烹雨，勒马岸畔，霸王之勇不足恃，赧王之羊不可牵。",
                ],
                waterzhanhuo: [
                    "冷雨浣铁衣，日轮沉西，大江涛声催战急！",
                    "犹亭风起，长河落日，山川为炉，暮暮如血。",
                ],
            },
            die: [
                "潇潇暮雨，血染大江流。",
            ],
        },
    },
    water_sunce1: {//孙策
        level: '限定',
        translation: '傲凌绝顶',
        painter: '太玄工作室',
        order: 1, 
        skills: ["waterhunzi", "waterhunyou"],
        derivation: ["wateryinghun"],
        voice: {
            skill: {
                waterhunzi: [
                    "力贯苍极星河动，群真迎引下阶来！",
                    "吾志远在千里，此心雄超万夫！",
                ],
                waterhunyou: [
                    "此生不临绝顶，何称江东霸王。",
                    "当立不世之业，以耀先父之名。",
                ],
                wateryinghun: [
                    "古来成事皆有志，策何不可共齐名！",
                    "雄芒射斗摧五岳，天下谁堪独称雄！",
                ],
            },
            die: [
                "纵不可一统天下，亦当据半壁江山。",
            ],
            card:{
                sha:[],
                sha_fire:[`霸迹将成，此子安敢坏事。`],
                sha_thunder:[],
                shan:[],
                tao:[],
                jiu:[],
                taoyuan:[],
                wanjian:[],
                wugu:[],
                jiedao:[],
                juedou:[`生死何惧，今唯一决而已。`],
                nanman:[],
                huogong:[],
                wuzhong:[],
                shunshou:[],
                guohe:[],
                tiesuo:[],
                wuxie:[],
                lebu:[],
                bingliang:[],
                shandian:[],//21
                diaohulishan:[],
                huoshaolianying:[],
                lianjunshengyan:[],
                zj_lianjunshengyan:[],
                lulitongxin:[`大胜在即，卿等与吾戮力一战。`],
                shuiyanqijun:[],
                shuiyanqijunx:[],
                yiyi:[],
                yuanjiao:[],
                zhibi:[],
            },
        },
    },
    water_sunshangxiang1: {//孙尚香
        level: '传说',
        translation: '巽荷绽情',
        painter: '黯荧岛',
        order: 1, 
        skills: ["watershuren", "watersaran"],
        voice: {
            skill: {
                watershuren: [
                    "南雁忽啼王孙去，唯闻故园捣衣声。",
                    "褪得绫罗去，清风渡我怀。",
                ],
                watersaran: [
                    "赤焰烧云我裁舟，敢教江水逆弓流！",
                    "娥眉贯弓，大江作炉熔，千帆成冢，滴铁如红！",
                ],
            },
            die: [
                "终未成藏剑鞘，倒做了隔岸火。",
            ],
        },
    },
};
/**@type {Record<string, SkinData>} */
export const 惊鸿玉蝶 = {
    ice_diaochan1: {//貂蝉
        level: '限定',
        translation: '幻惑欲影',
        painter: '未知',
        order: 1, 
        skills: ["icelijian", "icebiyue"],
        voice: {
            skill: {
                icelijian: [
                    "死生幻化，诸相由心，何不早登极乐之境？",
                    "艳色空花，浮生焦谷。将军，你着相了。",
                ],
                icebiyue: [
                    "身似浮灯，心如嗔火，可叹众生螟蛤，竞相赴死。",
                    "无边风月，颜倒人间，不若一响贪欢，魄散魂消。",
                ],
            },
            die: [
                "王权霸业早做土，千秋万岁皆颂我。",
            ],
        },
    },
    ice_lvlingqi1: {//吕玲绮
        level: '限定',
        translation: '繁华彩鸢',
        painter: '匠人绘',
        order: 1, 
        skills: ["iceguowu", "iceyinghao", "icezhuyong"],
        voice: {
            skill: {
                iceguowu: [
                    "巾帼破重围，虓怒震天威。",
                    "杀气寒戈戟，斩敌壮武貔。",
                ],
                iceyinghao: [
                    "奔驰良骥载千金之躯，百战铁盔遮闭月之貌。",
                    "鱼鳞玄甲覆七尺之躯，方天霜刃映方寸红妆。",
                ],
                icezhuyong: [
                    "虓女暴怒发冲冠，画戟刃过惊雷断！",
                    "纵马执戟冲敌阵，天下谁人敢当锋?",
                ],
            },
            die: [
                "戟断马亡，此地竟是我的葬身之处吗?",
            ],
        },
    },
};
/**@type {Record<string, SkinData>} */
export const 神话再临 = {
    TAF_shen_sunquan1: {//神孙权
        level: '传说',
        translation: '日月同辉',
        painter: '不想了解',
        order: 1, 
        skills: ["watercangming", "waterchouxi", "waterjichao"],
        voice: {
            skill: {
                watercangming: [
                    "江东之主，安可一日无权？",
                    "天下至尊，岂容他人置喙？",
                ],
                waterchouxi: [
                    "圣质茂德，上和灵祗，下宁万姓。",
                    "为君者，上承苍天之志，下怀黎民之心。",
                    "衡利弊，制驭四方，保江东天下。",
                ],
                waterjichao: [
                    "风雨飘摇，举步维艰，全赖诸君相助。",
                    "旭日东升，至尊临朝，独振国之纲纪。",
                    "吴之大帝，国土有疆，而帝力无疆。",
                ],
            },
            die: [
                "偏安一隅，何日可君临天下？",
            ],
        },
    },
    TAF_shen_jiangtaixu1: {//神姜太虚
        level: '限定',
        translation: '神王净土',
        painter: '佚名',
        order: 1, 
        skills: ["TAFjingtu", "TAFjuechen", "TAFshenqu"],
        voice: {
            skill: {
                TAFjingtu: [
                    "怡然独向九霄中坐看浮生做梦。",
                    "阴阳化生清浊自分。",
                ],
                TAFjuechen: [
                    "醒时恐为梦一场，身世俱望，何处是吾乡？",
                    "为了这片土地，我需要力量。",
                ],
                TAFshenqu: [
                    "时间冲淡了，我的记忆，也冲散了他们的轮廓。",
                    "庭前旧梅泛新香，当时故人如今不在旁。",
                ],
            },
            die: [
                "不能在这里停下。",
            ],
        },
    },
    TAF_shen_zhaoyun1: {//神赵云
        level: '限定',
        translation: '百战金甲',
        painter: '不想了解',
        order: 1, 
        skills: ["TAFjuejing", "TAFlonghun"],
        voice: {
            skill: {
                TAFjuejing: [
                    "身陷绝境，方乃用武之时，问长缨何在。",
                    "心怀长帆，何惧困顿，当济沧海云间。",
                ],
                TAFlonghun: [
                    "九阳断魂，斩却三尸，脱凡蜕而化应龙。",
                    "潜龙在渊，声震九天，身可战于四野。",
                ],
            },
            die: [
                "龙身虽死，然龙魂永存。",
            ],
        },
    },
    TAF_shen_zhaoyun2: {//神赵云
        level: '限定',
        translation: '龙腾虎跃',
        painter: '白',
        order: 2, 
        skills: ["TAFjuejing", "TAFlonghun"],
        voice: {
            skill: {
                TAFjuejing: [
                    "龙翔九天，曳日月于天地，换旧符于新岁。",
                    "御风万里，辟邪祟于宇外，映祥瑞于神州。",
                ],
                TAFlonghun: [
                    "龙诞新岁，普天同庆，魂佑宇内，裔泽炎黄。",
                    "龙吐息而万物生，今龙临神州，华夏当兴。",
                ],
            },
            die: [
                "酒足驱年兽，新岁老一人。",
            ],
        },
    },
    TAF_shen_zhaoyun3: {//神赵云
        level: '传说',
        translation: '龙腾虎跃',
        painter: 'depp',
        order: 3, 
        skills: ["TAFjuejing", "TAFlonghun"],
        voice: {
            skill: {
                TAFjuejing: [
                    "舍生取义，感主公之恩。",
                    "舍生忘死，得保幼主。",
                ],
                TAFlonghun: [
                    "来感受这，降世神龙的力量吧。",
                    "龙魂在身，凡人不可近。",
                ],
            },
            die: [
                "此躯虽毁，意志尚存。",
            ],
        },
    },
    TAF_shen_zhaoyun4: {//神赵云
        level: '传说',
        translation: '御龙在天',
        painter: '君桓文化',
        order: 4, 
        skills: ["TAFjuejing", "TAFlonghun"],
        voice: {
            skill: {
                TAFjuejing: [
                    "还不可以认输!",
                    "绝望中仍存有一线生机!",
                ],
                TAFlonghun: [
                    "龙战于野，其血玄黄!",
                    "潜龙勿用，藏锋守拙!",
                ],
            },
            die: [
                "龙鳞崩损，坠于九天!",
            ],
        },
    },
    TAF_shen_zhaoyun5: {//神赵云
        level: '史诗',
        translation: '孤胆救主',
        painter: '秋呆呆',
        order: 5, 
        skills: ["TAFjuejing", "TAFlonghun"],
        voice: {
            skill: {
                TAFjuejing: [
                    "乐昌笃实，不屈不挠。",
                    "以身报君，不求偷生。",
                ],
                TAFlonghun: [
                    "龙魂之力，百战皆克。",
                    "龙游中原，魂魄不息。",
                ],
            },
            die: [
                "来生，愿再遇主公。",
            ],
        },
    },
};
/**@type {Record<string, SkinData>} */
export const 魔渊现世 = {
    
};
/**@type {Record<string, SkinData>} */
export const 群友专属 = {

};
/**@type {Record<string, SkinData>} */
export const 六合归元 = {
	yj_baiyuekui1: {//白月魁
        level: '限定',
        translation: '太空战服',
        painter: '未知',
        order: 1, 
		skills: ["yj_guwu","yj_liuhe","yj_guiyuan"],
		voice: {
			skill: {
				yj_guwu: [
					"暗剑匿踪，现时必捣黄龙。",
					"袖中藏刃，欲取诸君之头。",
				],
				yj_liuhe: [
					"青锋绕指柔，将军可愿提头来见？",
					"我视诸君如豕犬，杀剐不过覆手之间。",
				],
				yj_guiyuan: [
					"狐鸣青丘，其声呦呦，自有英雄入幕。",
					"以狐之智，御熊之勇，天下皆可披靡。",
				],
			},
			die: [
				"覆巢之下，断无完卵余生。",
			],
		},
	},
	yj_baiyuekui2: {//白月魁
        level: '限定',
        translation: '月华无双',
        painter: '未知',
        order: 2, 
		skills: ["yj_guwu","yj_liuhe","yj_guiyuan"],
		voice: {
			skill: {
				yj_guwu: [
					"暗剑匿踪，现时必捣黄龙。",
					"袖中藏刃，欲取诸君之头。",
				],
				yj_liuhe: [
					"青锋绕指柔，将军可愿提头来见？",
					"我视诸君如豕犬，杀剐不过覆手之间。",
				],
				yj_guiyuan: [
					"狐鸣青丘，其声呦呦，自有英雄入幕。",
					"以狐之智，御熊之勇，天下皆可披靡。",
				],
			},
			die: [
				"覆巢之下，断无完卵余生。",
			],
		},
	},
};
/**@type {Record<string, SkinData>} */
export const 镜花水月 = {

};
/**@type {Record<string, SkinData>} */
export const 爆料体验 = {
	TAF_bl_OLnanhualaoxian1: {//ol南华老仙
        level: '限定',
        translation: '着墨山河',
        painter: '未知',
        order: 1, 
		skills: ["iceqingshu","iceshoushu","icehedao"],
		voice: {
			skill: {
				iceqingshu: [
					"天地为卷，众生为墨，此书载风雨雷霆。",
					"道法自然，墨绘乾坤，天书成而万物生。",
					"道生一，一生二，二生三，三生万物。",
				],
				iceshoushu: [
					"世人皆慕长生，却不见多少仙人，枯老在这白玉京！",
					"今授汝天书三卷，望汝救万民于水火。",
					"吾观世间，苦海无边，今以天书为舟，渡尔至彼岸。",
				],
				icehedao: [
					"凡蜕将终，始窥大道之门，才知生死不过泡影。",
					"大道无形，生天地，行日月，同生老病死。",
					"生死一线，道心通明，大道至简，如万物归一。",
				],
			},
			die: [
				"本欲解万苦，奈何零落万骨。",
			],
		},
	},
};
/**@type {Record<string, SkinData>} */
export const 雾山五行 = {

};
/**@type {Record<string, SkinData>} */
export const 异构Boss = {

};// 🌩️·异构Boss(肉鸽模式专属)
/**@type {Record<string, SkinData>} */
export const 将灵专属 = {

};// 🌀·将灵专属(全模式禁用)
/**@type {Record<string, SkinData>} */
export const 测试专属 = {

};// 🌌·测试专属(全模式禁用)
const yzlhSkins = {
    ...隐忍天弓, ...鼎足三分, ...星河皓月, ...惊世银竹, 
    ...期期离火, ...欲雨临泽, ...惊鸿玉蝶, ...神话再临, ...魔渊现世, 
    ...群友专属, ...六合归元, ...镜花水月, ...爆料体验, 
    ...雾山五行, ...异构Boss, ...将灵专属, ...测试专属, 
};
export {
    yzlhSkins as default,
};
