import { lib, game, ui, get, ai, _status } from "../../../../../noname.js";
/** @typedef {import('../../extLib/settings/extConfig.js').SkinData} SkinData */
/**@type {Record<string, SkinData>} */
export const 隐忍天弓 = {
	sun_simayi: {//司马懿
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
    sun_zhangchunhua: {//张春华
        skills: ["sunjueqing", "sunshangshi"],
        voice: {
            skill: {
                sunjueqing: [
                    "多情不若绝情好。",
                    "凭君莫话封侯事，一将功成万骨枯。",
                ],
                sunshangshi: [
                    "酒不醉人人自醉，情不伤人人自负。",
                    "女人，也该对自己狠一点。",
                ],
            },
            die: [
                "夫妻情分已尽，累了。",
            ],
        },
    },
    sun_simazhao: {//司马昭
        skills: ["sunzhaoxin", "sunxiezheng", "sunqiantun"],
        voice: {
            skill: {
                sunzhaoxin: [
                    "寸短寸险，身不入虎穴，焉能擒虎子？",
                    "寒光映霜雪，邀君献命，赠汝雪上一点红。",
                ],
                sunxiezheng: [
                    "飞叶摘星辰，红枫飘落，好似蝴蝶舞。",
                    "月霜凝露华，玉盘白练，遗珠赠明月。",
                ],
                sunqiantun: [
                    "金矢鸣锋镝，飞羽漫云，鞭长可击九霄。",
                    "长弓在手，可效龙城飞将，箭没在野石棱。",
                    "刃如霜，寒胜雪，轻吻神兵，此日战沙场。",
                    "月华洗锋刃，素手握长缨，红袖欲缚苍龙！",
                ],
            },
            die: [
                "红袖葬雕弓，西风阑干天下泪。",
            ],
        },
    },
    sun_simashi: {//司马师
        skills: ["sunsanshi", "sunzhenrao", "sunchenlve"],
        voice: {
            skill: {
                sunsanshi: [
                    "思卿一次，星多一枚，而今星空如海。",
                    "我欲囚卿于怀，为我心中明珠。",
                    "春雨润物，未觉其暖，已见其青。",
                    "养士效孟尝，用时可得千臂之助力。",
                ],
                sunzhenrao: [
                    "初见惊坠爱河，再见亦如初见。",
                    "心井本应无波，唯念卿之悠悠。",
                    "此病需静养，怎堪兵戈铁马之扰。",
                    "孤值有疾，竟为文家小儿所扰。",
                ],
                sunchenlve: [
                    "冠发更衣数百旬，终可与卿一见。",
                    "心鹿不射，何以问鼎天下？",
                    "怀泰山之重，必立以千仞。",
                    "万世之勋待取，此乃亮剑之时。",
                ],
            },
            die: [
                "一人之心，不及万里疆土。",
            ],
        },
    },
};
/**@type {Record<string, SkinData>} */
export const 鼎足三分 = {
    TAF_sf_caocao: {//曹操
        skills: ["thunderguixin", "thunderchiling", "thunderfeiying", "thunderhujia"],
        voice: {
            skill: {
                thunderguixin: [
                    "大忠似奸，留一世功名，前人赞，今人叹，后人美！",
                    "乱世称雄，立一方基业，屯万兵，聚百将，拥千城!",
                ],
                thunderchiling: [
                    "挟天子以令不臣。",
                    "历史永远由胜利者书写! ",
                ],
                thunderfeiying: [
                    "将才皆在，保我无忧。",
                    "我有嘉宾，鼓瑟吹笙。 ",
                ],
                thunderhujia: [
                    "兵戈斧钱何须虑，我有虎卫三千人！",
                    "一将临阵涉险地，三军齐卫夸虎贵!",
                ],
            },
            die: [
                "假使奉孝在此，不使孤至此……",
            ],
        },
    },
    TAF_sf_liubei: {//刘备
        skills: ["firezhaoren", "firezhaolie", "firedilu", "firejieying"],
        derivation:['firejieying_jieyi'],
        voice: {
            skill: {
                firezhaoren: [
                    "我将丹心酿烈酒，且取一觞慰风尘。",
                    "余酒尽倾江海中，与君共宴天下人。",
                ],
                firezhaolie: [
                    "仁言利博，以微惠众。",
                    "上德若谷，下布万民。 ",
                ],
                firedilu: [
                    "此战，有将军在，方可胜。",
                    "蜀汉霸业，方需将军出战。 ",
                ],
                firejieying: [
                    "虎将护身，天险可破。",
                    "蜀将一心，社稷千秋。",
                ],
                firejieying_jieyi: [
                    "卿乃志同之股肱，国贼当前，可欲诛之。",
                    "请君振炎汉之武运，除篡国之逆贼。",
                ],
            },
            die: [
                "离心离德，蜀汉恐危。",
            ],
        },
    },
    TAF_sf_sunquan: {//孙权
        skills: ["wateryuheng", "wateryuxin", "wateryulong", "waterquanshu"],
        derivation:['waterquanshu_quandao'],
        voice: {
            skill: {
                wateryuheng: [
                    "群雄环伺而地势匡佑，先统江海而后率三军。",
                    "人心相异而天道有常，经纬之道在御而非攻。",
                ],
                wateryuxin: [
                    "泰然处之，方能大事可成。",
                    "多思多谋，筹谋长远。",
                ],
                wateryulong: [
                    "多谢爱卿了。",
                    "贤臣良将在，我心安矣。",
                ],
                waterquanshu: [
                    "父兄三代营江东，人心相向乾坤定。",
                    "每思赤壁、西陵、逍遥之役，皆感诸君而涕零。",
                ],
                waterquanshu_quandao: [
                    "得爱卿相救，孤甚感激。",
                    "东吴俊杰良将在此，岂会败下阵来？",
                ],
            },
            die: [
                "望孙氏子孙，能护东吴万年基业。",
            ],
        },
    },
    TAF_sf_zhangjiao: {//张角
        skills: ["iceyizhao", "iceyulei", "icecedian", "icehuangtian"],
        voice: {
            skill: {
                iceyizhao: [
                    "苍天离析，汉祚倾颓，逢甲子之岁可问道太平。",
                    "紫微离北，七杀掠日，此天地欲复以吾为刍狗。",
                ],
                iceyulei: [
                    "贫道所求之道，匪富贵，匪长生，唯愿天下太平。",
                    "诸君刀利，可斩百头、万头，然可绝太平于人间否？",
                ],
                icecedian: [
                    "苍天已被吾泪没，且看黄天昭太平！",
                    "黄巾覆首，联方数万，此击可撼百年之炎汉。",
                ],
                icehuangtian: [
                    "雷池铸剑，今霜刃即成，当振天下于大白。",
                    "汝辈食民脂、靡民膏，当受天劫而死！",
                ],
            },
            die: [
                "书中皆记王侯事，青史不载人间名。",
            ],
        },
    },
};
/**@type {Record<string, SkinData>} */
export const 星河皓月 = {
    moon_guojia: {//郭嘉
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
                "生如夏花，死亦何憾?",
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
    moon_zhugeliang: {//诸葛亮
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
                "天下事，了犹未了，终以不了了之。",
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
    moon_zhouyu: {//周瑜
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
    moon_simahui: {//司马徽
        skills: ["iceshuijing", "icejianjie", "iceyinshi"],
        voice: {
            skill: {
                iceshuijing: [
                    "好话不言多。",
                    "美言称好，与君共乐。",
                ],
                icejianjie: [
                    "荐君良臣，定有所获。",
                    "你可是人中龙风。",
                ],
                iceyinshi: [
                    "身在幽静处，大隐山林间。",
                    "长乐山水中，名留久长远。",
                ],
            },
            die: [
                "汝等，可不要让我失望啊。",
            ],
        },
    },
};
/**@type {Record<string, SkinData>} */
export const 惊世银竹 = {
    thunder_caochun: {//曹纯
        skills: ["thundershanjia", "thunderxiaorui"],
        derivation: ["thundershanjia_gongfa", "thundershanjia_yushou"],
        voice: {
            skill: {
                thundershanjia: [
                    "兵法之道，有武且要晓人心。",
                    "纲纪督御，不失其理。",
                ],
                thunderxiaorui: [
                    "虎豹骑，皆天下骁锐!",
                    "缮取治军之道，安抚众军之心。",
                ],
                thundershanjia_gongfa: [
                    "百锤锻甲，披之可陷靡阵、断神兵、破坚城！",
                    "千炼成兵，邀天下群雄引颈，且试我剑利否！",
                ],
                thundershanjia_yushou: [
                    "激水漂石，鸷鸟毁折，势如曠弩，勇而不乱。",
                    "破军罢马，丢盔失甲，疲兵残阵，何以御我？",
                ],
            },
            die: [
                "不胜即亡，唯一死而已!",
            ],
        },
    },
    thunder_caopi: {//曹丕
        skills: ["thunderfangzhu", "thunderxingshang", "thundersongwei"],
        voice: {
            skill: {
                thunderfangzhu: [
                    "秦汉败絮在前，朕岂假寐之主！",
                    "众卿非犬，何故狺狺于朝堂！",
                ],
                thunderxingshang: [
                    "寄身翰墨，见意篇籍，规此身以华章！",
                    "行文论七子，建安有贤，千秋之幸。",
                ],
                thundersongwei: [
                    "法儒圣，效兵威，朕当为大魏始皇！",
                    "朕承天命，御极四方，当系天下之颈。",
                ],
            },
            die: [
                "建平所言八十，谓昼夜也，吾其绝矣。",
            ],
        },
    },
    thunder_wangji: {//王基
        skills: ["thunderqizhi", "thunderjinqu"],
        voice: {
            skill: {
                thunderqizhi: [
                    "斗奇而争，以妙取胜。",
                    "用计奇略，制敌服心。",
                ],
                thunderjinqu: [
                    "拒天诛者意沮，而向王化者益固。",
                    "正则众邪不生，心静则众事不躁。",
                ],
            },
            die: [
                "若子孙不竞，社稷之忧也。",
            ],
        },
    },
    thunder_wenyang: {//文鸯
        skills: ["thunderquedi", "thunderlvli", "thunderchoujue"],
        voice: {
            skill: {
                thunderquedi: [
                    "尽屠其精锐，可致元气大伤!",
                    "我部折损近半，一举拿下，斩草除根!",
                ],
                thunderlvli: [
                    "彼消我长，细水长流！",
                    "出入万众，所向皆服。",
                ],
                thunderchoujue: [
                    "国仇恩怨，就在此战!",
                    "汝之野心，世人皆知。",
                ],
            },
            die: [
                "漫漫独行路，凄凉话当年。",
            ],
            card:{
                sha:[`刃饮贼血而锋！`],
                sha_fire:[`且试吾燎原之怒。`],
                sha_thunder:[`且听奔雷之声。`],
                shan:[],
                tao:[],
                jiu:[`酒酣肝胆，必竭战方归！`],
                taoyuan:[],
                wanjian:[],
                wugu:[],
                jiedao:[],
                juedou:[`来将可通姓名，不至泉下枉死！`],
                nanman:[],
                huogong:[],
                wuzhong:[`奉天伐叛，火得神助！`],
                shunshou:[],
                guohe:[],
                tiesuo:[],
                wuxie:[`腹谋万千？尚难救汝一命！`],
                lebu:[],
                bingliang:[],
                shandian:[],//21
            },
        },
    },
    thunder_zhonghui: {//钟会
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
    fire_baosanniang: {//鲍三娘
        skills: ["firezhenwu", "firezhennan", "firefangzong"],
        voice: {
            skill: {
                firezhenwu: [
                    "红袖爱武妆，不让须眉七尺将，素手可拭刀锋凉。",
                    "青丝绕青锋，此间巾帼战意浓，烈血尽染女儿红！",
                ],
                firezhennan: [
                    "南疆有我镇之，定叫蛮夷俯首，再无寇关之意！",
                    "提刀镇关而守疆者，非男儿之属，巾帼亦可为！",
                ],
                firefangzong: [
                    "情衷此生，愿与君共战于沙场，焉存独活之想！",
                    "与君为好之心，纵石烂海枯，山河倒悬亦不改。",
                ],
            },
            die: [
                "忘川桥头待君往，三生石上镌三生。",
            ],
        },
    },
    fire_guanyinping: {//关银屏
        skills: ["fireshaowei","firedichou"],
        voice: {
            skill: {
                fireshaowei: [
                    "打得平兴索，拳下不饶人！",
                    "咳咳，这天下英雄，唯我关氏父女尔！",
                ],
                firedichou: [
                    "不绣鸳鸯绣露布，一刀明月一刀秋！",
                    "枪作钗，甲为裳，何须对镜贴花黄！",
                ],
            },
            die: [
                "不听不听我就不听！",
            ],
        },
    },
    fire_zhangxingcai: {//张星彩
        skills: ["fireshenxian", "fireqiangwu", "fireyuzhui"],
        voice: {
            skill: {
                fireshenxian: [
                    "克娴内则，花柔外刚。",
                    "能为夫君分忧，臣妾之责。",
                ],
                fireqiangwu: [
                    "日暮云沙起，花枪英秀扬。",
                    "柔彩星动，舞耀蜀汉。",
                ],
                fireyuzhui: [
                    "凭父忠勇，斩尽贼寇!",
                    "舍我之力，剿魏国刀枪入库，马放南山，永不进犯我大汉!",
                ],
            },
            die: [
                "战骨黄沙埋，空见归乡魂。",
            ],
        },
    },
    fire_zhaoxiang: {//赵襄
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
    fire_jiangwei: {//姜维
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
                fireranji: [
                    "国恩浩荡，此身食禄而长，亦当报于家国。",
                    "天下齐喑，我辈秉身为烛，当照四海九州。",
                    "孤鸿鸣于野，其以身为凤，引春风入汉关。",
                    "古来圣贤卫道而死，道之存焉何惜深入九渊？",
                    "秉笔客书江湖事，执灯叟照当年人。",
                    "皮影话峥嵘，千古兴亡事，一杯浊酒中。",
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
    water_lukang: {//陆抗
        skills: ["waterkegou", "waterposhi"],
        voice: {
            skill: {
                waterkegou: [
                    "各保分界，无求细利。",
                    "胸怀千万，彰其德，包其柔。",
                    "彼专为德，我专为暴，是不战而自服也。",
                    "一邑一乡，不可以无信义。",
                ],
                waterposhi: [
                    "破羊枯之策，势在必行。",
                    "破晋军分进合击之势，牵晋军主力之实。",
                    "破晋军雄威，断敌心谋略。",
                    "良谋益策，破敌腹背。",
                ],
            },
            die: [
                "吾即亡矣，吴又能存几时?",
            ],
        },
    },
    water_luxun: {//陆逊
        skills: ["waterjunlve", "watercuike", "waterzhanhuo"],
        voice: {
            skill: {
                waterjunlve: [
                    "燎原之势已成，七十万枯骨作柴薪！",
                    "夷陵宴始，邀玄德公献头！",
                ],
                watercuike: [
                    "辔风鞭火，驱赤龙踏蜀垒，七十万积薪待吾焚！",
                    "仗剑临江，借祝融一炬，焚尔七百里连营！",
                ],
                waterzhanhuo: [
                    "百载帝业碎，一炬天下惊！",
                    "赤焰燎空，夷陵风烈，江东霸业自此成！",
                ],
            },
            die: [
                "火海吞骨，身随赤焰熄。",
            ],
        },
    },
    water_sunce: {//孙策
        skills: ["waterhunzi", "waterhunyou"],
        derivation: ["wateryinghun"],
        voice: {
            skill: {
                waterhunzi: [
                    "纵绝峰千仞，我亦曳履来登！",
                    "事到万难又何妨，尚有袍泽战八方！",
                ],
                waterhunyou: [
                    "此时虽各为其主，然终会入我麾下。",
                    "若不转战四方，何以知天下英雄。",
                ],
                wateryinghun: [
                    "唯有此等英士，方配吾八拜为交。",
                    "既为俊杰英豪，尔等何不来效。",
                ],
            },
            die: [
                "面如此，尚可复建功立事乎……",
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
    water_sunshangxiang: {//孙尚香
        skills: ["watershuren", "watersaran"],
        voice: {
            skill: {
                watershuren: [
                    "嫁舟过江浦，荷花犹记女儿红。",
                    "玉锁枷春风，却惊小荷角上蜓。",
                ],
                watersaran: [
                    "愈创愈狂愈烈，越伤越战越凶！",
                    "阵前女儿怒，一步一杀一雷霆！",
                ],
            },
            die: [
                "荷残风住时，无物可赠君。",
            ],
        },
    },
    water_sunhanhua: {//孙寒华
        skills: ["waterhuiling", "watertaji", "waterqinghuang"],
        voice: {
            skill: {
                waterhuiling: [
                    "沧海三变，桑田九迁；世事之易，惟不改此心。",
                    "莲华施济惠，善恶自昭明。",
                ],
                watertaji: [
                    "凡心不起，离乎万境；三尸既斩，一念犹存。",
                    "莲华绽，霜天破夜；剑归鞘，惟余罡风。",
                ],
                waterqinghuang: [
                    "魂安魄定，神不外游；邪魔辟易，风雷避形。",
                    "三魂有主，七魄无丧；护此清荒，万灵来降。",
                ],
            },
            die: [
                "人间无处葬，岛上有仙山。",
            ],
        },
    },
};
/**@type {Record<string, SkinData>} */
export const 惊鸿玉蝶 = {
    ice_diaochan: {//貂蝉
        skills: ["icelijian", "icebiyue"],
        voice: {
            skill: {
                icelijian: [
                    "你们的争斗，不过是我指尖的傀儡戏。",
                    "我动动指尖，便能让山河变色，群雄皆醉。",
                ],
                icebiyue: [
                    "血流成河，方不负我倾世的容颜。",
                    "看你们为我疯魔厮杀，才是这世间最美的风景。",
                ],
            },
            die: [
                "待我归来，定让这天下再为我癫狂。",
            ],
        },
    },
    ice_lvlingqi: {//吕玲绮
        skills: ["iceguowu", "iceyinghao", "icezhuyong"],
        voice: {
            skill: {
                iceguowu: [
                    "策马冲阵，铁骑过处尽皆胆寒!",
                    "挥戟断兵，何人敢挡虓虎之女?",
                ],
                iceyinghao: [
                    "烽烟遍地，巾帼逞英。",
                    "巾帼为将，不弱男儿。",
                ],
                icezhuyong: [
                    "贵勇无惧，奋力先登!",
                    "披坚执锐，傲气凌人!",
                ],
            },
            die: [
                "沙场为国死，马革裹尸还。",
            ],
        },
    },
    ice_zhangning: {//张宁
        skills: ["icetianze", "icedifa"],
        voice: {
            skill: {
                icetianze: [
                    "独立而不改，周行而不殆。",
                    "四时变化，日月更替，天之则也。",
                ],
                icedifa: [
                    "地之法，土形气形，物因以生。",
                    "气行乎地中，其行也因地之势。",
                ],
            },
            die: [
                "天地之变，畏之非也。",
            ],
        },
    },
    ice_zhangqiying: {//张琪瑛
        skills: ["icefalu", "icedianhua", "icezhenyi"],
        voice: {
            skill: {
                icefalu: [
                    "勾陈引麒麟戊日日仁，后土继天雷承运名御。",
                    "紫微星銮冲九宫之虚，玉清元始化三清之祖。",
                    "斗虚盈三清之气而冲牛，撷赤虹凌霄，点紫微之绛唇。",
                    "星守贯太虚之宫而惊鸾，被兜率婧霞，引银河之流星。",
                ],
                icedianhua: [
                    "虫石草木皆有其灵智，一朝点塞、飞升在即。",
                    "天上仙人称凡人为顽石，我自有点石成金之妙法。",
                    "曾乘青鸾过蓬菜，紫鲛捧玉，赤鲤吐珠，一梦登仙途。",
                    "狐鸣青丘，烛龙千里，共工折柱不周，其仙也，非兽焉。",
                ],
                icezhenyi: [
                    "彼登西山，采薇而食，非五谷之不膏慕先贤之真璞。",
                    "春米五斗，散于山泽，邀山鬼之飨宴，惊林间之睡狐。",
                    "白鸥引醴泉之水，青鹿衔牡野之苹，冯虚御风，可称仙仪。",
                    "朱雀献首阳之火，玄龟捧息洪之壤，涅槃造化，方成真我。",
                ],
            },
            die: [
                "韶华不为人间留，恨悠悠，几时休?",
            ],
        },
    },
    ice_caoying: {//曹婴
        skills: ["icelingren", "icefujian"],
        derivation: ["icelingren_guixin","icelingren_xingshang"],
        voice: {
            skill: {
                icelingren: [
                    "尔等于我，如着亵衣之黄口于持兵戈之锐士！",
                    "夫为将者，其行雷厉，其兵骁果，其势凌人！",
                    "秉凌人之盛气，试青锋于万里！",
                    "斩宵小于沙场，绝仇雠于疆野！",
                ],
                icelingren_guixin: [
                    "太公曾教我一言，宁许我负人不许人负我。",
                    "大仇在悬，没齿难忘，此日恩怨尽清。",
                ],
                icelingren_xingshang: [
                    "尔等前往黄泉，此物留于人间，自可为我所用。",
                    "黄泉路远，袍泽慢行，待我报仇雪恨！",
                ],
                icefujian: [
                    "尔军中持戈之护卫，造饭之庖厨，饲马之御者皆为我军耳目！",
                    "汝营兵将几何，粮草多少，箭矢盈亏，我已了然于胸。",
                    "紫电耀魍魉之遁形，青霜斩魑魅之神魄。",
                    "纵汝亡命天涯海角，吾亦逐之负首而还。",
                ],
            },
            die: [
                "袍泽捐躯在野，此仇怎可归冢?",
            ],
        },
    },
};
/**@type {Record<string, SkinData>} */
export const 神话再临 = {
    TAF_shen_diaochan: {//神貂蝉
        skills: ["TAFqingsui","TAFhunyin","TAFjueshi"],
        voice: {
            skill: {
                TAFqingsui: [
                    "红妆何为苍生计，万缕千丝，不过指间戏。",
                    "深红浅白悬不尽，昙花一现，照见美人面。",
                ],
                TAFhunyin: [
                    "身似浮灯，心如嗔火，可叹众生螟蛉，竟相赴死。",
                    "无边风月，颠倒人间，不若一晌贪欢，魄散魂消。",
                ],
                TAFjueshi: [
                    "嗬，血肉白骨，活色生香。",
                    "呼，三千世界，本如梦幻泡影。",
                ],
            },
            die: [
                "哈哈哈哈，可笑诸般罪业，竟皆在我？",
            ],
        },
    },
    TAF_shen_jiangwei: {//神姜维
        skills: ["fireguxuan", "firexingzhen", "firehuitian", "firejuejin"],
        voice: {
            skill: {
                fireguxuan: [
                    "北望三千雄关，何忍山河倒悬！",
                    "愿以此身饲火，光耀天下长夜！",
                ],
                firexingzhen: [
                    "青天犹在汉，其辰在北，其兴在我！",
                    "天之所任者，负重如山，行役在远！",
                ],
                firehuitian: [
                    "汉贼岂能两相立，长驱河洛王业安！",
                    "谋伐布划方寸内，驰马试剑天地间！",
                ],
                firejuejin: [
                    "此身独继隆中志，功成再拜五丈原！",
                    "平北襄乱之心，纵身加斧钺亦不改半分！",
                ],
            },
            die: [
                "恩师，昭烈，上至光武、高祖，维，尽力了！",
            ],
        },
    },
    TAF_shen_sunquan: {//神孙权
        skills: ["watercangming", "waterchouxi", "waterjichao"],
        voice: {
            skill: {
                watercangming: [
                    "百川奔流入海，却尽入朕之彀中。",
                    "恩威予取，功过皆在朕心。",
                ],
                waterchouxi: [
                    "臣是薪，恩是火，莫让朕寒了心。",
                    "雷霆雨露，俱是朕赏你的！",
                    "庙堂之上，贤良忠臣，独汝一人？",
                ],
                waterjichao: [
                    "清浊之分？朕说无用，便是无用！",
                    "这天下欠朕的，该还了！",
                    "朕心即天意，卿！当跪听天怒。",
                ],
            },
            die: [
                "朕非朕，天下皆朕！",
            ],
        },
    },
    TAF_shen_tongyu: {//神瞳羽
        skills: ["TAFtianci", "TAFxingqi", "TAFxingpan"],
        voice: {
            skill: {
                TAFtianci: [
                    "虚妄之伤？天赐的屏障在守护我呢。",
                    "雷与火交替，像星星眨眼睛呢。",
                ],
                TAFxingqi: [
                    "呀，这就是上天赐的小小考验吗？",
                    "嗯，天赐的火焰，也要好好接住呢。",
                ],
                TAFxingpan: [
                    "星星说可以拿，那就收下啦。",
                    "哎呀，星星骗人，不过牌还给你哦。",
                    "星盘，要再陪人家玩一会吗？",
                    "夜幕降临，要换个颜色啦。",
                ],
            },
            die: [],
        },
    },
    TAF_shen_tongyu_shadow: {//神瞳羽第二形态
        skills: ["TAFshuangjiang", "TAFxuewu", "TAFxingpan_shadow", "TAFfanzhuan"],
        voice: {
            skill: {
                TAFshuangjiang: [
                    "霜降有时，星归有期，此身再无倦意。",
                    "锦囊藏玄机，可瞒不过天赐的雷火哦。",
                ],
                TAFxuewu: [
                    "雪舞的规则，偶尔也可以任性哦。",
                    "黑丝褪作雪，星轨转无声。",
                    "雪地无边，我的心意，能抵达遥远的彼端吗？",
                    "霜雪虽冷，却亦想给世间添一丝温情。",
                ],
                TAFxingpan_shadow: [
                    "这是，只属于我们的回合哦！",
                    "星光落进手心时，手心的牌，也变成星辰了吗？",
                    "这张牌，是天地借它来吻我吗？",
                    "星星不愿离开，那就留在我身边吧。",
                ],
                TAFfanzhuan: [],
            },
            die: [],
        },
    },
    TAF_shen_jiangtaixu: {//神姜太虚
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
    TAF_shen_pangtong: {//神庞统
        skills: ["TAFxuanyu", "TAFfenshen", "TAFyuhuo"],
        voice: {
            skill: {
                TAFxuanyu: [
                    "红鸾锁曈日，三千练实腾空起，此物最相思!",
                    "玉壶妆梧桐，醴泉映东风，火凤归来耀长安!",
                ],
                TAFfenshen: [
                    "灯火映阑珊，谁家麒麟入梦，吹落繁星如雨?",
                    "长空琼宇飞玉屑，千树黄金缕，万里起福灯。",
                ],
                TAFyuhuo: [
                    "歌一曲，酒一觞，邀君醉琼浆，东风盈暖房。",
                    "醒又醉，醉复眠，迟日江山如画，何人不流连?",
                ],
            },
            die: [
                "孔明，好酒，好酒!",
            ],
        },
    },
    TAF_shen_zhaoyun: {//神赵云
        skills: ["TAFjuejing", "TAFlonghun"],
        voice: {
            skill: {
                TAFjuejing: [
                    "龙缚于渊，虽万仞在身，志犹存于八荒！",
                    "将临死地，必效刑天，舞干戈以征四海！",
                ],
                TAFlonghun: [
                    "八尺之身，秉义承武，胸腹可栖万丈苍龙！",
                    "左执青釭，右擎龙胆，此天下，可有挡我者！",
                ],
            },
            die: [
                "亢龙有悔，恨未除天狼于人间。",
            ],
        },
    },
};
/**@type {Record<string, SkinData>} */
export const 魔渊现世 = {
    TAF_mo_guanyu: {//魔关羽
        skills: ["TAFqingshi","TAFfucheng","TAFzhenguo"],
        voice: {
            skill: {
                TAFqingshi: [],
                TAFfucheng: [],
                TAFzhenguo: [],
            },
            die: [],
        },
    },
    TAF_mo_zhangfei: {//魔张飞
        skills: ["TAFhupo","TAFzhefeng","TAFhandi"],
        voice: {
            skill: {
                TAFhupo: [],
                TAFzhefeng: [],
                TAFhandi: [],
            },
            die: [],
        },
    },
    TAF_mo_zhaoyun: {//魔赵云
        skills: ["TAFjueya", "TAFqingqu"],
        derivation: ["TAFweijiang", "TAFjuechi"],
        voice: {
            skill: {
                TAFjueya: [
                    "待敌需有略，孤勇岂可为？",
                    "天崩可寻路，海角誓相随。",
                ],
                TAFqingqu: [
                    "将军着金甲，银枪起落沾黄花，知秋天下！",
                    "金枪在握无敌手，黄龙待缚，问长缨何在！",
                ],
                TAFweijiang: [
                    "抽身而退，万军难挡！",
                    "滴水不漏，稳若泰山！",
                ],
                TAFjuechi: [
                    "龙鳞佑我，无伤分毫！",
                    "凭此八门金锁，何以阻我？",
                ],
            },
            die: [
                "后主大梦未醒，北伐久战无功。",
            ],
        },
    },
    TAF_mo_huangzhong: {//魔黄忠
        skills: ["TAFfengong","TAFshoumo","TAFmuzhi"],
        voice: {
            skill: {
                TAFfengong: [],
                TAFshoumo: [],
                TAFmuzhi: [],
            },
            die: [],
        },
    },
    TAF_mo_machao: {//魔马超
        skills: ["TAFliemo","TAFxunshou","TAFtianwei"],
        voice: {
            skill: {
                TAFliemo: [
                    "烽烟擦鞍过，独向玄黄证苍茫，夜驰欲饮天河浪!",
                    "神驹巡八荒，雷铸骨、云织裳，倒提银河洗锋芒!", 
                ],
                TAFxunshou: [
                    "枪起风雷吟，长鬃曳电裂玄穹，关山十万重！",
                    "腾云峙龙庭，十万雷纹铭新符，一骑绝尘去！",
                ],
                TAFtianwei: [
                    "此身独傲，天下无不可敌之人，无不可去之地！",
                    "神威天降，世间无不可驭之雷，无不可降之马！",
                ],
            },
            die: [
                "汉升！人间新酒如何?",
            ],
        },
    },
    TAF_mo_yujin: {//魔于禁
        skills: ["TAFmihai","TAFfutu","TAFtianguang","TAFtongzang"],
        voice: {
            skill: {
                TAFmihai: [],
                TAFfutu: [],
                TAFtianguang: [],
                TAFtongzang: [],
            },
            die: [],
        },
    },
    TAF_mo_zhangliao: {//魔张辽
        skills: ["TAFguanzhen","TAFtongshi","TAFzhenpo"],
        voice: {
            skill: {
                TAFguanzhen: [],
                TAFtongshi: [],
                TAFzhenpo: [],
            },
            die: [],
        },
    },
    TAF_mo_zhanghe: {//魔张郃
        skills: ["TAFyushi","TAFyicang","TAFjueji"],
        voice: {
            skill: {
                TAFyushi: [],
                TAFyicang: [],
                TAFjueji: [],
            },
            die: [],
        },
    },
    TAF_mo_xuhuang: {//魔徐晃
        skills: ["TAFchangqu","TAFxianlin","TAFposhi"],
        voice: {
            skill: {
                TAFchangqu: [],
                TAFxianlin: [],
                TAFposhi: [],
            },
            die: [],
        },
    },
    TAF_mo_yuejin: {//魔乐进
        skills: ["TAFhuben","TAFpozhen","TAFtongchou"],
        voice: {
            skill: {
                TAFhuben: [],
                TAFpozhen: [],
                TAFtongchou: [],
            },
            die: [],
        },
    },
    TAF_mo_lvbu: {//魔吕布
        skills: ["TAFjuemou", "TAFxiuluo", "TAFmowei"],
        voice: {
            skill: {
                TAFjuemou: [
                    "萤烛之火，也敢与日月争辉？",
                    "鼠辈！螳臂当车！", 
                    "千钧之势，力贯苍穹！",
                    "横扫六合，威震八荒！",
                ],
                TAFxiuluo: [
                    "哈哈哈，破绽百出！",
                    "我要让这虎牢关下，血流成河！",
                    "蝼蚁，怎容偷生？",
                    "沉沦吧，在这无边的恐惧！", 
                ],
                TAFmowei: [
                    "别心怀侥幸了，你们不可能赢！",
                    "虎牢关，我一人镇守足矣！",
                    "我，是不可战胜的！",
                    "今天，就让你们感受一下真正的绝望！",
                ],
            },
            die: [
                "你们的项上人头，我改日再取！",
            ],
        },
    },
    TAF_mo_sunshangxiang: {//魔孙尚香
        skills: ["TAFfeining","TAFshutu","TAFzhuyou"],
        voice: {
            skill: {
                TAFfeining: [
                    "嫁衣着我身，山崩不改，海覆不褪！",
                    "情重相思物，汝欲摧之，我必杀之！", 
                ],
                TAFshutu: [
                    "别离唯默泪，经年梦似殇。",
                    "挽指卸硬铠，软肋覆恨霜。",
                ],
                TAFzhuyou: [
                    "剑摧温柔乡，斩断情丝，且于沙场猎苍龙。",
                    "青锋娉芳影，令英雄折腰，甘为裙下之臣。",
                ],
            },
            die: [
                "终未成藏剑鞘，倒做了隔岸火。",
            ],
        },
    },
};
/**@type {Record<string, SkinData>} */
export const 群友专属 = {
	TAF_qt_SEpangdegong: {//SE庞德公
		skills: ["iceguanshi", "iceyinyi"],
		voice: {
			skill: {
				iceguanshi: [
					"吾有众好友，分为卧龙、凤雏、水镜、元直。",
					"孔明能借天火之势。",
					"士元虑事环环相扣。",
					"德操深谙处世之道。",
					"元直侠客惩恶扬善。",
				],
                iceyinyi: [
					"采山饮河，所以养性。",
					"隐于鱼梁，率尔休畅。",
				],
			},
			die: [
				"吾知人而不自知，何等荒唐……",
			],
		},
	},
	TAF_qt_SEliuche: {//SE刘彻
		skills: ["icetuien", "icezhengfa"],
		voice: {
			skill: {
				icetuien: [
					"恪谨天命，元正启令节。",
					"朕乃天命，违之即触天威。",
				],
				icezhengfa: [
					"密诏传汝，汝可所行无忌。",
					"天子密诏，诸君橄讨逆贼。",
				],
			},
			die: [
				"能救人者，未能救国。",
			],
		},
	},
	TAF_qt_SEliubei: {//SE刘备
		skills: ["firebuze", "fireshiren", "firetuyi"],
		voice: {
			skill: {
				firebuze: [
					"三造大汉之殊任，卿可愿与朕同往?",
					"同云台之袍泽，立牧野之矛戈！",
				],
				fireshiren: [
					"二十四世王业在背，朕岂与汉贼两立！",
					"效光武、清河洛，为苍生开太平！",
				],
				firetuyi: [
					"万里江山待扫，朕当同卿剔力。",
					"执天下一诺，此志昭昭，可对日月！",
				],
			},
			die: [
				"云长，翼德，兄与弟同往。",
			],
		},
	},
	TAF_qt_SEjiangwei: {//SE姜维
		skills: ["firejiufa", "firexianzhi", "fireqinggu"],
        derivation: ["firetiaoxin"],
		voice: {
			skill: {
				firejiufa: [
					"我若束手待缚，四百年来英雄血，岂不枉流！",
					"武侯遗志，绝不可成泡影！",
				],
				firexianzhi: [
					"维才疏智短，拼得一死也要保住先帝基业！",
					"愿陛下忍数日之辱，臣欲使社稷危而复安，日月幽而复明。",
				],
				fireqinggu: [
					"晋道克昌，皆君之功，艾何窃之？",
					"一山难容二虎，二士争桃，唯一人饱腹。",
				],
				firetiaoxin: [
					"丞相！五丈原的那盏灯，没有灭！",
					"汉贼不两立，王业不偏安！",
				],
			},
			die: [
				"国亡之日，当有忠士随赴黄泉。",
			],
		},
	},
	TAF_qt_SEduyu: {//SE杜预
		skills: ["icesuijing", "icewuku", "icepozhu"],
		voice: {
			skill: {
				icesuijing: [
					"怀长剑、曳长缨，今苍龙待缚，当试匣中青锋。",
					"今国朝府库充盈、王师秣兵，正乃全金瓯之时。",
				],
				icewuku: [
					"王师踏天堑成通途，必逐孙氏于四野。",
					"吴倚地利已存三世，今可亡宗庙矣。",
				],
				icepozhu: [
					"吴垒如朽木腐草，王师军锋所至必土崩瓦解。",
					"昔魏武遗恨江矶，今大军复至，问何来东风？",
				],
			},
			die: [
				"臣珠玑之言，奈何君上弃之如敝履。",
			],
		},
	},
	TAF_qt_SEzhangjian: {//SE张臶
		skills: ["iceshoujing", "iceyueshou", "iceanyun"],
		voice: {
			skill: {
				iceshoujing: [
					"试问天上仙人，谁可来此人间？",
					"风云从龙虎，南柯梦仙踪。",
				],
				iceyueshou: [
					"英姿挺特，爽气丰盈。",
					"彗孛氛祲，薄食晦明。",
				],
				iceanyun: [
					"痴人总被仙缘误，一颗凡心锁铜壶！",
					"凭君莫话仙人事，稚子牙语说子日。",
				],
			},
			die: [
				"三尸未净，大限已至。",
			],
		},
	},
	TAF_qt_SEzhangning: {//SE张宁
		skills: ["icetianze_new", "icedifa_new", "iceshoujie_new"],
		voice: {
			skill: {
				icetianze_new: [
					"独立而不改，周行而不殆。",
					"四时变化，日月更替，天之则也。",
				],
				icedifa_new: [
					"地之法，土形气形，物因以生。",
					"气行乎地中，其行也因地之势。",
				],
				iceshoujie_new: [
					"顺天者存，逆天者亡。",
					"形止气蓄，为我所用。",
					"顺天者存，逆天者亡。",
					"形止气蓄，为我所用。",
				],
			},
			die: [
				"天地之变，畏之非也。",
			],
		},
	},
	TAF_qt_SEmaojie: {//SE毛玠
		skills: ["thunderbingqing", "thunderfengying"],
		voice: {
			skill: {
				thunderbingqing: [
					"秉清津己，则多功寡过！",
					"士怀清正，自得举用！",
				],
				thunderfengying: [
					"以俭率之，其人自治！",
					"唯才是举，不论亲疏！",
				],
			},
			die: [
				"季珪何罪？吾独冤之……",
			],
		},
	},
	TAF_qt_SEsunluban: {//SE孙鲁班
		skills: ["waterjiaoman"],
        derivation:["waterzenhui","waterxieming","waterfuxiong","waterzhanqing"],
		voice: {
			skill: {
				waterjiaoman: [
					"本宫比之猛虎，谁更使人惧乎？",
					"猛虎食人心肝，本宫灭人神魂。",
				],
				waterzenhui: [
					"我的好妹妹，来世莫要生于帝王家。",
					"至尊有诏，不从长公主者，斩！",
				],
				waterxieming: [
					"本公主在此，岂容你们放肆。",
					"我可不是，任你们拿捏的。",
				],
				waterfuxiong: [
					"公主之位，众口之谮。",
					"一船之人，你怎可独自上岸。",
				],
				waterzhanqing: [
					"尔等欺君罔上，还敢抵赖。",
					"哼，真以为我能饶过你。",
				],
			},
			die: [
				"生于朱楼高阙，谈何亲情？",
			],
		},
	},
	TAF_qt_zhoushuren: {//SE鲁迅
		skills: ["icexueyi","icejiuguo"],
        derivation: ["icecongwen","icexishi","icehengmei","icefushou"],
		voice: {
			skill: {
				icexueyi: [],
				icejiuguo: [],
				icecongwen: [],
				icexishi: [],
				icehengmei: [],
				icefushou: [],
			},
			die: [],
		},
	},
	TAF_qt_SEjiaxu: {//SE贾诩
		skills: ["thunderweimu", "thunderwenhe", "thundermoushen"],
		voice: {
			skill: {
				thunderweimu: [
					"恩仇付浊酒，荡平劫波，且做英雄吼。",
					"人无恒敌，亦无恒友，唯有恒利。",
					"不周之柱已折，这世间，当起一阵风、落一场雨!",
					"善谋者，不与善战者争功。",
				],
				thunderwenhe: [
					"谋先于行则昌，行先于谋则亡。",
					"天行五色，雪覆林间睡狐，独我执白。",
					"我有三窟之筹谋，不蹈背水之维谷。",
					"已积千里跬步，欲履万里河山。",
				],
				thundermoushen: [
					"孤立川上，观逝者如东去之流水。",
					"九州如画，怎可空老人间？",
					"曾寄青鸟凌云志，归来城头看王旗。",
					"烽火照长安，淯水洗枯骨，今日对弈何人？",
				],
			},
			die: [
				"未见青山草木，枯骨徒付浊流。",
			],
		},
	},
	TAF_qt_SEzhugeliang: {//SE诸葛亮
		skills: ["icebuyi","icelongdui","icechushan"],
        derivation: ['icejiejian','icewenxing','iceshezhan'],
		voice: {
			skill: {
				icebuyi: [],
				icelongdui: [],
				icechushan: [],
				icejiejian: [],
				icewenxing: [],
				iceshezhan: [],
			},
			die: [],
		},
	},
	TAF_qt_SElinxi: {//SE林夕
		skills: ["icexihuo","icelingxi","icedoumao"],
		voice: {
			skill: {
				icexihuo: [],
				icelingxi: [],
				icedoumao: [],
			},
			die: [],
		},
	},
	TAF_qt_xujie: {//SE徐阶
		skills: ["mingxinxue","mingyinren"],
        derivation: ["mingchuyan","minggebi"],
		voice: {
			skill: {
				mingxinxue: [],
				mingyinren: [],
				mingchuyan: [],
				minggebi: [],
			},
			die: [],
		},
	},
};
/**@type {Record<string, SkinData>} */
export const 六合归元 = {
	yj_yasuo: {//亚索
		skills: ["yj_langke","yj_yishan","yj_juexi"],
		voice: {
			skill: {
				yj_langke: [],
				yj_yishan: [],
				yj_juexi: [],
			},
			die: [],
		},
	},
	yj_baiyuekui: {//白月魁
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
	yj_wangxuanfu: {//王玄甫
		skills: ["yj_daozhun","yj_jingjian", "yj_wanxiang"],
		voice: {
			skill: {
				yj_daozhun: [
					"天地无主，吾既至，九万里江山当跪迎!",
					"天命命天，我于三十三重天上，如何命我？",
				],
				yj_jingjian: [
					"地觞载魂浆，醉眠烛龙之目，敢教天下无火！",
					"眸锋所指，江河凝滞，此界当立谁为王！",
				],
				yj_wanxiang: [
					"八骏失驰，冰棱裂地，多少年功业，怎肯付西风！",
					"天地不仁，神祇不恤，众生不余！",
				],
			},
			die: [
				"世之疫，我之欲也。",
			],
		},
	},
};
/**@type {Record<string, SkinData>} */
export const 镜花水月 = {
	xjz_yan: {
		skills: ['xjz_huace', 'xjz_lishi'],
		voice: {
			skill: {
				xjz_huace: [],
				xjz_lishi: [],
			},
			die: [],
		},
	},
	xjz_jing: {
		skills: ['xjz_qiangrao'],
		voice: {
			skill: {
				xjz_qiangrao: [],
			},
			die: [],
		},
	},
	xjz_mojing: {
		skills: ['xjz_tiangai'],
		voice: {
			skill: {
				xjz_tiangai: [],
			},
			die: [],
		},
	},
};
/**@type {Record<string, SkinData>} */
export const 爆料体验 = {
	TAF_bl_tiemuzhen: {//铁木真
		skills: ["icetianjiao","icehaozheng","icetonghe"],
		voice: {
			skill: {
				icetianjiao: [
					"傲骨凌霜，笑赴龙潭虎穴、不畏万马千军。",
					"我性狷狂，敢拒天下之兵、敢吞十万之众。",
				],
				icehaozheng: [
					"将者临战，当于沙场豪赌。",
					"忘战必危，好战必胜！",
				],
				icetonghe: [
					"塞外胡风凛冽，未熄战意半分！",
					"天下武夫百万，见我亦需低眉！",
				],
			},
			die: [
				"好战者，终死于阵前。",
			],
		},
	},
	TAF_bl_caojinyu: {//OL曹金玉
		skills: ["thunderchunhui","thunderxiasheng","thunderqiumu"],
		voice: {
			skill: {
				thunderchunhui: [
					"春风栉芳，伞上落雨绘青花，一意望伊人。",
					"青瓷沐雨，伞下良人吐锦绣，桥畔盼良缘。",
				],
				thunderxiasheng: [
					"酥雨湿青笺，薄雾笼珈南，我盼伊人、素瓷觅天蓝。",
					"烟雨顾江南，町芷孤芳怜，伊人遗我、青瓷落流年。",
				],
				thunderqiumu: [
					"青瓷捧青衫，竹梅二三，秋月春风换人间，未改朱颜。",
					"天青调淡蓝，素手烟雨，文君卿相未两全，西窗霜寒。",
				],
			},
			die: [
				"我寄此情绘青瓷，青瓷犹在情已逝。",
			],
		},
	},
	TAF_bl_Wulvmeng: {//武吕蒙
		skills: ["waterjuxian","watershiji","waterzhanxian"],
		voice: {
			skill: {
				waterjuxian: [
					"君子藏器于身，待时而动。",
					"枕戈待旦，怒极无为。",
				],
				watershiji: [
					"攻心要害，以取胜券。",
					"知其底细，方能百战不殆。",
					"勤勉治学，文武兼顾。",
					"书卷万学，方知其意。",
				],
				waterzhanxian: [
					"关羽实乃熊虎之将，必当预先谋断!",
					"谋而取之，断而破之!",
				],
			},
			die: [
				"望主公多思，吾不能再守了。",
			],
		},
	},
	TAF_bl_OLnanhualaoxian: {//ol南华老仙
		skills: ["iceqingshu","iceshoushu","icehedao"],
		voice: {
			skill: {
				iceqingshu: [
					"赤子青荒，唯记万变其一。",
					"天地万法，皆在此书之中。",
					"以小篆记大道，则道可道。",
				],
				iceshoushu: [
					"此书载天地至理，望汝珍视如命。",
					"天书非凡物，字字皆玄机。",
					"我得道成仙，当出世化升人中。",
				],
				icehedao: [
					"不参黄泉，难悟大道。",
					"道者，亦置之死地而后生。",
					"因果开茅塞，轮回似醍醐。",
				],
			},
			die: [
				"尔生异心，必获恶报。",
			],
		},
	},
	TAF_bl_Wuhuangfusong: {//武皇甫嵩
		skills: ["icechaozhen","icelianjie","icejiangxian"],
		voice: {
			skill: {
				icechaozhen: [
					"九州欲靖，未央待明，今甲光向日之时。",
					"身阻狂澜，手扶广厦，老臣此心如铁。",
				],
				icelianjie: [
					"才战凉州罢，挥帜复河湟。",
					"犯大汉天威者，虽远必诛!",
				],
				icejiangxian: [
					"将军生白发，兀自横刀，立马啸西风。",
					"兴戈止战，愿天下再无烽火。",
				],
			},
			die: [
				"心不忘忠，何为不安?",
			],
		},
	},
	TAF_bl_shenhuangzhong: {//神黄忠
		skills: ["firelieqiong","firezhanjue"],
		voice: {
			skill: {
				firelieqiong: [
					"横眉蔑风雨，引弓狩天狼！",
					"一箭出，万军毙！",
				],
				firezhanjue: [
					"流不尽的英雄血，斩不尽的逆贼头！",
					"长刀渴血，当饲英雄胆！",
				],
			},
			die: [
				"箭雨曾蔽日，今夕却成绝响……",
			],
		},
	},
	TAF_bl_shenjiaxu: {//神贾诩
		skills: ["icejiandai", "icefangcan", "icejuehun", "iceluoshu"],
		voice: {
			skill: {
				icejiandai: [],
				icefangcan: [],
                icejuehun: [],
                iceluoshu: [],
			},
			die: [],
		},
	},
};
/**@type {Record<string, SkinData>} */
export const 雾山五行 = {
	TAF_wx_xuanyuan_shenjun: {//轩辕|神君
		skills: ["TAFwuxing","TAFjianzhen"],
		voice: {
			skill: {
				TAFwuxing: [],
				TAFjianzhen: [],
			},
			die: [],
		},
	},
	TAF_wx_rongcheng_moxi: {//容成|墨熙
		skills: ["TAFwuxing","TAFsenyu"],
		voice: {
			skill: {
				TAFwuxing: [],
				TAFsenyu: [],
			},
			die: [],
		},
	},
	TAF_wx_rongcheng_zeqi: {//容成|泽漆
		skills: ["TAFwuxing"],
		voice: {
			skill: {
				TAFwuxing: [],
			},
			die: [],
		},
	},
	TAF_wx_shentu_ziye: {//申屠|子夜
		skills: ["TAFwuxing","TAFshunshan"],
		voice: {
			skill: {
				TAFwuxing: [],
				TAFshunshan: [],
			},
			die: [],
		},
	},
	TAF_wx_shentu_yuanshu: {//申屠|元姝
		skills: ["TAFwuxing"],
		voice: {
			skill: {
				TAFwuxing: [],
			},
			die: [],
		},
	},
	TAF_wx_shentu_yaya: {//申屠|鸭鸭
		skills: [],
		voice: {
			skill: {},
			die: [],
		},
	},
	TAF_wx_wenren_yixuan: {//闻人|翊悬
		skills: ["TAFwuxing"],
		voice: {
			skill: {
				TAFwuxing: [],
			},
			die: [],
		},
	},
	TAF_wx_wenren_jingxuan: {//闻人|镜悬
		skills: ["TAFwuxing","TAFyanyan"],
		voice: {
			skill: {
				TAFwuxing: [],
				TAFyanyan: [],
			},
			die: [],
		},
	},
	TAF_wx_gongyi_churen: {//公仪|楚人
		skills: ["TAFwuxing"],
		voice: {
			skill: {
				TAFwuxing: [],
			},
			die: [],
		},
	},
	TAF_wx_suxiaoan: {//苏小安
		skills: [],
		voice: {
			skill: {},
			die: [],
		},
	},
};
/**@type {Record<string, SkinData>} */
export const 异构Boss = {
	TAF_boss_shenlvbu1: {//EX吕布1
        skills: ["TAF_hulao_mashu","TAF_hulao_wushuang","TAF_hulao_baguan","TAF_hulao_zhanjia","TAF_hulao_xuli"],
		voice: {
			skill: {
				TAF_hulao_mashu: [],
				TAF_hulao_wushuang: [
					"此身此武天下无双。",
					"乘赤兔舞画戟斩将破敌，不过举手而为。",
				],
				TAF_hulao_baguan: [
					"凭关镇敌，万夫莫开！",
					"雄霸虎牢，一将当关。",
				],
				TAF_hulao_zhanjia: [
					"战甲护体，金刚不坏！",
					"明光宝甲，护我神躯。",
				],
				TAF_hulao_xuli: [
					"力之所待，蓄势而发！",
					"利刀缮甲，东山再起。",
				],
			},
			die: [
				"战神不死，必将再起，其势更烈！！",
			],
		},
	},
	TAF_boss_shenlvbu2: {//EX吕布2
		skills: ["TAF_hulao_chiyan","TAF_hulao_wushuang","TAF_hulao_zhankai","TAF_hulao_xiuluo"],
        derivation: ['TAF_shenfeng','TAF_liechu','TAF_fumo','TAF_jingang','TAF_shenji'],
		voice: {
			skill: {
				TAF_hulao_chiyan: [],
				TAF_hulao_wushuang: [
					"此身此武天下无双。",
					"乘赤兔舞画戟斩将破敌，不过举手而为。",
				],
				TAF_hulao_zhankai: [
					"兴战之铠，触之必伤！",
					"厌伤之胃，眶毗必报！",
				],
				TAF_hulao_xiuluo: [
					"百战轮回锻神躯，我以修罗彰天魔！",
					"六道何须论因果，独霸炼狱斩阎罗！",
				],
                TAF_shenfeng: [
					"神锋出鞘，见血方还！",
					"剑锋所指，万军辟易！",
                ],
                TAF_liechu: [
					"愤烈杵凿魂，叫尔等肝肠寸断！",
					"断轮回六道，囚神佛，共淹黄泉！",
                ],
                TAF_fumo: [
					"锦袍失兮怅吾衣，才入魔兮再伏魔！",
					"汝皇天威安敢犯？我化修罗伏天魔！",
                ],
                TAF_jingang: [
					"金刚怒问竖子，何堪修罗之怒？",
					"佛陀悯劝来者，莫渡弱水黄泉？",
                ],
                TAF_shenji: [
					"断轮回，笑忘川，召旧部，战黄泉！",
					"化修罗，修战予，斩三尸，征九天！",
                ],
			},
			die: [
				"战神不死，必将再起，其势更烈！！",
			],
		},

	},
	TAF_boss_shenguigaoda: {//EX神鬼高达
		skills: ["TAF_boss_juejing", "TAF_boss_wushuang", "TAF_boss_longhun", "TAF_boss_jiwu", "TAF_boss_shenqu"],
        derivation: ["TAF_boss_xuanfeng","TAF_boss_wansha","TAF_boss_qiangxi","TAF_boss_tieji"],
		voice: {
			skill: {
				TAF_boss_juejing: [
					"置于死地，方能后生！",
					"背水一战，不胜便死！",
				],
				TAF_boss_wushuang: [
					"萤烛之火，也敢与日月争辉？",
					"鼠辈！螳臂当车！",
				],
				TAF_boss_longhun: [
					"常山赵子龙在此！",
					"能屈能伸，才是大丈夫！",
				],
				TAF_boss_jiwu: [
					"我，是不可战胜的！",
					"今天，就让你们感受一下真正的绝望！",
				],
				TAF_boss_shenqu: [
					"别心怀侥幸了，你们不可能赢！",
					"虎牢关，我一人镇守足矣！",
				],
				TAF_boss_xuanfeng: [
					"千钧之势，力贯苍穹！",
					"横扫六合，威震八荒！",
				],
				TAF_boss_wansha: [
					"蝼蚁，怎容偷生？",
					"沉沦吧，在这无边的恐惧！",
				],
				TAF_boss_qiangxi: [
					"这么想死，那我就成全你！",
					"项上人头，待我来取！",
				],
				TAF_boss_tieji: [
					"哈哈哈，破绽百出！",
					"我要让这虎牢关下，血流成河！",
				],
			},
			die: [
				"你们的项上人头，我改日再取！龙身虽死，魂魄不灭！",
			],
		},
	},
	TAF_boss_sunwukong: {
		skills: ["TAF_boss_qitian","TAF_boss_bianhua","TAF_boss_jingang"],
		voice: {
			skill: {
				TAF_boss_qitian: [
					"齐天大圣，到此一游！",
					"休提什么斗战名号，至此以后只称我为齐天大圣！",
				],
				TAF_boss_bianhua: [
					"不必多问，只管说那妖魔在哪儿？",
					"我怕？我是来问路的，来问问那上天的路！",
				],
				TAF_boss_jingang: [
					"凭你这破铜烂铁，也想只手拦我(怒吼音)……",
					"让这方天地，再次记住我的名头儿！",
				],
			},
			die: [
				"毁得钢铁躯，毁不得天地心！",
			],
		},
	},
	TAF_boss_yangjian: {
		skills: ["TAF_boss_xuangong", "TAF_boss_xuanjian", "TAF_boss_yjshenqu", "TAF_boss_yjshenwu", "TAF_boss_yjshenzhi"],
		voice: {
			skill: {
				TAF_boss_xuangong: [
					"多用神通，藏私无用！",
					"是真难灭，是假易除！",
					"有之为利，无之为用！",
					"清源妙道，显圣威灵！",
				],
				TAF_boss_xuanjian: [
					"金光覆映！",
					"一气两仪！",
					"风起影动！",
					"念起觉迟！",
				],
				TAF_boss_yjshenqu: [
					"六丁六甲，见了真君，还不退下？",
					"老天一再给你机会，你这般不识抬举，算不算背恩忘情？",
					"现下投降，犹时未晚做条忠犬，总好过做只死猴子！",
					"变作这副模样，是也想做个弼马温？",
					"真本事斗不过，拿这种东西来恶心我？",
					"淮渎龙神？当年切磋，可是我手下败将！",
				],
				TAF_boss_yjshenwu: [
					"醒醒罢，孙悟空！逍遥为王？痴心妄想！",
					"孙悟空，你既不服管，那就伏诛罢！",
					"齐天齐天，畜生弄喧！谁也没胆子捅破这天。",
					"借身还魂？好哇，那就畅快赌斗一番罢！",
					"齐天大圣……不是谁都能做的！",
					"他是石头里蹦出来的，你也蹦个试试？",
				],
				TAF_boss_yjshenzhi: [
					"哮天安在？",
					"听吾神旨！",
					"好狗儿，上！",
					"去，试他真假！",
					"哮天，拖住他！",
					"去，咬定那猴子！",
					"你这骨头，正好喂狗。",
				],
			},
			die: [
				"现在，好好歇一下罢。",
			],
		},
	},
	TAF_boss_xiaotianquan: {
		skills: ["TAF_boss_shenzhi","TAF_boss_xianshao","TAF_boss_shenyin"],
		voice: {
			skill: {
				TAF_boss_shenzhi: [],
                TAF_boss_xianshao: [],
                TAF_boss_shenyin: [],
			},
			die:[],
		},
	},
};// 🌩️·异构Boss(肉鸽模式专属)
/**@type {Record<string, SkinData>} */
export const 将灵专属 = {
	sznjl_shencaocao: {
		skills: ['sznjl_feiying','sznjl_guixin'],
		voice: {
			skill: {
				sznjl_feiying: ["山不厌高，海不厌深。"],
                sznjl_guixin: ["周公吐哺，天下归心。"],
			},
			die:[],
		},
	},
	sznjl_shenguanyu: {
		skills: ['sznjl_wushen','sznjl_wuhun'],
		voice: {
			skill: {
				sznjl_wushen: ['鬼龙斩月刀！'],
                sznjl_wuhun: ["不杀此人，何以雪恨！"],
			},
			die:[],
		},
	},
	sznjl_shenluxun: {
		skills: ['sznjl_junlve','sznjl_zhanhuo'],
		voice: {
			skill: {
				sznjl_junlve: ['摧敌心神，克敌计谋。'],
                sznjl_zhanhuo: ["红莲傍山，炎吞汉中十万兵。"],
			},
			die:[],
		},
	},
	sznjl_shenlvmeng: {
		skills: ['sznjl_shelie','sznjl_gongxin'],
		voice: {
			skill: {
				sznjl_shelie: ['从主之劝，博览群书。'],
                sznjl_gongxin: ["我替施主把把脉。"],
			},
			die:[],
		},
	},
	sznjl_shenzhaoyun: {
		skills: ['sznjl_juejing','sznjl_longhun'],
		voice: {
			skill: {
				sznjl_juejing: ["置于死地，方能后生！"],
                sznjl_longhun: ["常山赵子龙在此！"],
			},
			die:[],
		},
	},
	sznjl_shenzhouyu: {
		skills: ['sznjl_qinyin','sznjl_yeyan'],
		voice: {
			skill: {
				sznjl_qinyin: ["琴音过处，檣橹灰飞烟灭。"],
                sznjl_yeyan: ["燃烧吧！"],
			},
			die:[],
		},
	},
	sznjl_caochun: {
		skills: ['sznjl_shanjia','sznjl_xiaorui'],
		voice: {
			skill: {
				sznjl_shanjia: ["纲纪督御，不失其理。"],
                sznjl_xiaorui: ["兵法之道，有武且要晓人心。"],
			},
			die:[],
		},
	},
	sznjl_caoying: {
		skills: ['sznjl_lingren','sznjl_fujian'],
        derivation: ["sznjl_lingren_jianxiong","sznjl_lingren_xingshang"],
		voice: {
			skill: {
				sznjl_lingren: ["将军这些把戏，可是难不倒我哦！"],
                sznjl_lingren_jianxiong: [
                    "太公曾教我一言，宁许我负人不许人负我。",
                    "大仇在悬，没齿难忘，此日恩怨尽清。",
                ],
                sznjl_lingren_xingshang: [
                    "尔等前往黄泉，此物留于人间，自可为我所用。",
                    "黄泉路远，袍泽慢行，待我报仇雪恨！",
                ],
                sznjl_fujian: ["你还是太弱了。"],
			},
			die:[],
		},
	},
	sznjl_guansuo: {
		skills: ['sznjl_xiefang','sznjl_zhengnan'],
        derivation: ["sznjl_zhengnan_wusheng","sznjl_zhengnan_dangxian","sznjl_zhengnan_zhiman"],
		voice: {
			skill: {
				sznjl_xiefang: ["万花丛中过，片叶不沾身。"],
                sznjl_zhengnan: ["先父大任，不敢忘怀。"],
                sznjl_zhengnan_wusheng: [
                    "父凭忠武超凡圣，子继三分犹斩龙。",
                    "武动三山十八寨，气惊百蛮二十州！",
                ],
                sznjl_zhengnan_dangxian: [
                    "策马当先、拓疆万里，其舍我复谁！",
                    "宁为阵前先锋卒，不做殿上朱紫卿！",
                ],
                sznjl_zhengnan_zhiman: [
                    "行上兵者，杀其威而不毁其形。",
                    "我悬长刀在颈，问汝降是不降！",
                ],
			},
			die:[],
		},
	},
	sznjl_huaman: {
		skills: ['sznjl_mansi','sznjl_xili'],
		voice: {
			skill: {
				sznjl_mansi: ["承父母庇护，得此福气。"],
                sznjl_xili: ["系力而为，助君得胜。"],
			},
			die:[],
		},
	},
	sznjl_zhaoxiang: {
		skills: ['sznjl_fanghun','sznjl_fuhan'],
		voice: {
			skill: {
				sznjl_fanghun: ["暗香疏影处，凌风踏雪来！"],
                sznjl_fuhan: ["承先父之志，扶汉兴刘！"],
			},
			die:[],
		},
	},
	sznjl_zhugeguo: {
		skills: ['sznjl_qirang','sznjl_yuhua'],
		voice: {
			skill: {
				sznjl_qirang: ["讓除煞星，祈愿皎月。"],
                sznjl_yuhua: ["飘然若仙，翠羽明珠。"],
			},
			die:[],
		},
	},
	sznjl_zhouyi: {
		skills: ['sznjl_zhukou','sznjl_mengqing'],
		voice: {
			skill: {
				sznjl_zhukou: ["轻装上阵，利剑出鞘。"],
                sznjl_mengqing: ["女之耽兮，不可说也。"],
			},
			die:[],
		},
	},
	sznjl_nianshou: {
		skills: ['sznjl_fange','sznjl_xunlie'],
		voice: {
			skill: {
				sznjl_fange: ["前徒倒戈，攻于后以北。"],
                sznjl_xunlie: ["猎物已出，伺机而寻。"],
			},
			die:[],
		},
	},
	sznjl_lingju: {
		skills: ['sznjl_jieyuan','sznjl_fenxin'],
		voice: {
			skill: {
				sznjl_jieyuan: ["估计你我，今生缘浅。"],
                sznjl_fenxin: ["身份，不过是个代号而已。"],
			},
			die:[],
		},
	},
	sznjl_simayiyi: {
		skills: ['sznjl_yizuo','sznjl_zhengwei'],
		voice: {
			skill: {
				sznjl_yizuo: ["闪电的新特效你见过了吗？"],
                sznjl_zhengwei: ["回合结束，到你了。"],
			},
			die:[],
		},
	},
	sznjl_wuliuqi: {
		skills: ['sznjl_feijian','sznjl_xuefa'],
		voice: {
			skill: {
				sznjl_feijian: ["魔刀碎千刃，重铸七封神！"],
                sznjl_xuefa: ["嘿，靓仔！要不要剪个头呀！"],
			},
			die:[],
		},
	},
	sznjl_xiaosha: {
		skills: ['sznjl_guisha','sznjl_shuli'],
		voice: {
			skill: {
				sznjl_guisha: ["瑰姿媚丽，沙场来战。"],
                sznjl_shuli: ["姿颜姝丽，决意于众。"],
			},
			die:[],
		},
	},
	sznjl_xiaoshan: {
		skills: ['sznjl_shanpo','sznjl_tanhua'],
		voice: {
			skill: {
				sznjl_shanpo: ["兵贵神速，电光火石。"],
                sznjl_tanhua: ["绛唇粉环聚，结花故友情。"],
			},
			die:[],
		},
	},
	sznjl_zhangqiying: {
		skills: ['sznjl_falu','sznjl_dianhua','sznjl_zhenyi'],
		voice: {
			skill: {
				sznjl_falu: ["秘法诀箓，自成一体。"],
                sznjl_dianhua: ["大道无形，点化无为。"],
                sznjl_zhenyi: ["不疾不徐，自爱自重。"],
			},
			die:[],
		},
	},
};// 🌀·将灵专属(全模式禁用)
/**@type {Record<string, SkinData>} */
export const 测试专属 = {
	TAF_smallfruit: {
		skills: ["fruit_one","fruit_two","fruit_three"],
		voice: {
			skill: {
				fruit_one: [],
                fruit_two: [],
                fruit_three: [],
			},
			die:[],
		},
	},
};// 🌌·测试专属(全模式禁用)
const bossConfig =  game.getExtensionConfig("银竹离火", "TAFset_TAF_boss");
if (bossConfig) {
    爆料体验["TAF_qt_shenguigaoda"] = 异构Boss.TAF_boss_shenguigaoda;
    爆料体验["TAF_qt_sunwukong"] = 异构Boss.TAF_boss_sunwukong;
    爆料体验["TAF_qt_yangjian"] = 异构Boss.TAF_boss_yangjian;
}
const olSkins = {
    ...隐忍天弓, ...鼎足三分, ...星河皓月, ...惊世银竹, 
    ...期期离火, ...欲雨临泽, ...惊鸿玉蝶, ...神话再临, ...魔渊现世, 
    ...群友专属, ...六合归元, ...镜花水月, ...爆料体验, 
    ...雾山五行, ...异构Boss, ...将灵专属, ...测试专属, 
};
export {
    olSkins as default,
};