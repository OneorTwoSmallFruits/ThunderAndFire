import { lib, game, ui, get, ai, _status } from "../../../noname.js";
import { extLib, extGame, extGet } from "../isExtContent/main.js";
const extInfo = {
    /**命名由来*/
    getNameInfo: {
        1: "本武将扩展是从姜维、钟会两位武将开始的：",
        2: "①银竹可指闪电契合魏国，每位武将都是那么的出众惊世；离火契合蜀国，同时期期离火的期期，暗指有所期待，却不可期的蜀汉命运，姜维姜维终将何为？并由此命名。",
        3: "②隐忍天弓：司马氏三分归晋，历史迎来了至暗时刻，司马懿也设计了三技能高平陵之乱，无奈：成王败寇，历史是胜利者书写的。",
        4: "③星河皓月：主要以奠定三分的吴国周瑜及蜀国诸葛亮为核心的武将分栏，寓意如星河般璀璨，如皓月般清明。",
        5: "④欲雨临泽：谕指的是多雨之地的东吴水郡，覆国之雨终将到来，成就司马氏的三分归晋。",
        6: "⑤惊鸿玉蝶:玉蝶谕指雨雪，象征乱世中的一兵一卒一将的故事都是历史长河中惊鸿一瞥，在寒冷刺骨的时代背景下，每一位人物的经历都令人惊叹！",
    },
    /**感谢名单*/
    thanksList: {
        1: "①❀非时之梦，常世灶食℘-Q群及群主和各位管理员；",
        2: "②眯咪狗《奇妙工具·自娱自乐》；",
        3: "③真里亞《武将背景特效》；",
        4: "④绘声03、微微小曦子等小伙伴提供的武将皮肤和语音资源；银竹离火编写初期，钟士季的鼎力支持。",
    },
    /**扩展详情*/
    extInfo: {
        1: "1.武将统计：共计"+(extGet.yzlhCharacters().length)+"位武将；<br>　　①银竹离火武将共计"+(extGet.yzlhCharacters('银竹离火包').length)+"位。<br>　　②六合归元武将共计"+(extGet.yzlhCharacters('六合归元包').length)+"位。",
        2: "2.卡牌统计：共计"+(extGet.yzlhCards().length)+"张：<br>　　①基本牌："+(extGet.yzlhCards('基本牌').length)+"张；<br>　　②锦囊牌："+(extGet.yzlhCards('锦囊牌').length)+"张(普通锦囊牌"+(extGet.yzlhCards('普通锦囊牌').length)+"张，延时锦囊牌"+(extGet.yzlhCards('延时锦囊牌').length)+"张)；<br>　　③装备牌："+(extGet.yzlhCards('装备牌').length)+"张。<br>　　④将灵装备牌："+(extGet.yzlhCards('将灵装备牌').length)+"张。<br>　　⑤功法牌："+(extGet.yzlhCards('功法牌').length)+"张。<br>　　⑥阵法牌："+(extGet.yzlhCards('阵法牌').length)+"张。",
        3: "3.技能统计：共计"+(extGet.yzlhSkills().length)+"个，其中：<br>　　①武将："+(extGet.yzlhSkills('武将').length)+"个；②卡牌："+(extGet.yzlhSkills('卡牌').length)+"个。",
    },
    /**设计者名单*/
    designerInfo: {
        1: "（一）星河皓月：<br>　　司马徽 - 作者：绘声03；",
        2: "（二）惊鸿玉蝶：<br>　　张琪瑛 - 作者：想去远方；<br>　　吕玲绮 - 作者：迭；",
        3: "（三）神话再临：<br>　　姜太虚、神庞统、神貂蝉 - 作者：白露为霜；<br>　　瞳羽 - 作者：想去远方",
        4: "（三）魔渊现世：<br>　　魔五子、魔五虎 - 作者：白露为霜；",
        5: "（四）群友专属：<br>　　庞德公 - 作者：白露为霜；<br>　　刘彻 - 作者：有何不敢；<br>　　刘备 - 作者：桜小路露娜；<br>　　姜维 - 作者：祭月零；<br>　　杜预 - 作者：绘声03；<br>　　张臶 - 作者：白露为霜；<br>　　文鲁迅 - 作者：贪吃的胡萝卜；<br>　　SE孙鲁班、SE毛玠、SE张宁 - 作者：迭；<br>　　喵林夕、SE贾诩 - 作者：夜啼林夕；<br>　　躬耕南阳诸葛亮 - 作者：落梦萧萧；<br>　　明徐阶 - 作者：数学家；",
        6: "（五）六合归元：<br>　　白月魁 - 作者：牢云萝莉；<br>　　王玄甫 - 作者：白露为霜；",
        7: "（六）镜花水月：<br>　　妍、镜、魔镜心 - 作者：小镜子；",
    },
    /**扩展说明*/
    extInfo2: {
        1: "1.武将强度：十周年阴间偏上，不喜直删，谢谢配合。",
        2: "2.另外声明①：个人不太喜欢强命、一刀斩的乱搞的设定。",
        3: "3.另外声明②：这只是一个卡牌为核心的游戏，本扩展每个武将各技能之间的关联性、可玩性拉满，请放心食用。",
        4: "4.另外声明③：不要讲您那所谓的“一眼阴间”，您张口就来的那所谓的阴间数值，是可以调的！",
        5: "5.另外声明④：本武将包中的所有武将均可由 单机呆逼AI 托管操作，符合其全部技能设定的要求及使用思路，主打一个单机陪玩。",
        6: "6.关于投稿声明：<br>　6.1 有趣的卡牌、武将均可投稿，但不要再次出现像SE张宁那种设计，具体看本扩展《群友专属》分栏SE张宁武将，至于为什么把SE张宁几乎原封不动(逻辑不通的地方肯定修改，这是常识)做出来，就是让大家看看这是什么样的设计文案。<br>　6.2 设计的强度数值均可调整，如果有定位或对标特定的范围内的强度(比如官方界限突破强度)，就不要出现那种言词：不如武陆逊、不如武皇甫嵩、不如神黄忠、不如祈福限定等很唐的发言。<br>　6.3 本人再次声明，不要和我脑杀武将强度，我不懂武将，只了解军争牌堆结构，请理解。",
    },
    /**运行环境*/
    environment: {
        1: "①较新的游戏版本（1.11.0及以上必需，无名杀本体）",
        2: "②较新的“十周年UI”扩展（推荐）；",
        3: "③较新的“千幻聆音”扩展（推荐）。",
    },
    getExtInfo(obj, start = ''){
        if(!start || typeof start !=='string') start = '';
        let str = '';
        if(typeof obj === 'string') {
            str = obj;
        } else if(typeof obj === 'object') {
            const values = Object.values(obj);
            if(values.length === 0 || !values.every(item => typeof item == 'string')) return '';
            for(let i in obj){
                const item = obj[i];
                str += `<br>　${item}`;
            }
        } else {
            return '';
        }
        return `${start}${str}`;
    },
    authorTextMenu(node, link){
        lib.setScroll(node.parentNode);
        node.parentNode.style.width = '320px';
        node.parentNode.style.height = '500px'; // 调整为你想要的高度
        node.parentNode.style.overflowY = 'auto';
        node.parentNode.style.transform = 'translateX(-300px) translateY(-100px)';
        switch (link) {
            case '1': 
                node.innerHTML = `
                    <img style="
                        width:100%; 
                        height:auto; 
                        display:block;
                        max-height:calc(100% - 20px);
                    " src="${lib.assetURL}extension/银竹离火/image/author/authorGroup.jpg">
                `;
                break;
        }
    },
    extTextMenu(node, link, str, color = '#ee9ac7', width = '500px', height = '300px'){
        lib.setScroll(node.parentNode);
        node.parentNode.style.width = width;
        node.parentNode.style.height = height; // 固定高度为150px
        node.parentNode.style.overflowY = 'auto'; // 超出时显示滚动条
        node.parentNode.style.transform = 'translateX(-300px) translateY(-100px)';
        switch (link) {
            case '1': 
            node.innerHTML = `<small><font color='${color}'>${str}</font></small>`;;
            break;
        }
    },
};
const block = {
    authorGroup: {
        name: '<span style=\'color: #000000\' data-nature="shenmm">银竹离火扩展交流群</span>',
        intro: "银竹离火扩展交流群",
        init: '1',
        item: {
            '1': '点击查看',
        },
        'textMenu'(node, link) {
            extInfo.authorTextMenu(node, link);
        },
        frequent: true,
    },
    ThunderAndFire_One: { 
        name: "一　扩展概况(点击折叠)", 
        frequent: true,
        clear: true,
        onclick() {
            extGame.yzlhConfig_onclick(this);
        },
    },
    TAFset_ext_info_1: { 
        name: "1.1　<a href=\"https://www.bilibili.com/video/BV1CN8ZzFE6A/?share_source=copy_web&vd_source=a71b2167303fcf065aee5d80b0c2a0db\" target=\"_blank\" style=\"color: #00FFFF;\">点击前往B站观看《银竹离火- 武将扩展预览短片》</a>",
        frequent: true,
        clear: true,
    },
    TAFset_ext_info_2: { 
        name: "1.2　<a href=\"https://github.com/OneorTwoSmallFruits/ThunderAndFire\" target=\"_blank\" style=\"color: #00FFFF;\">点击前往《银竹离火》github仓库下载最新版本</a>",
        frequent: true,
        clear: true,
    },
    TAFset_ext_info_3: { 
        name: "1.3　《银竹离火》命名由来",
        init: '1',
        intro: "命名由来",
        item: {
            '1': "命名由来",
        },
        'textMenu'(node, link) {
            const info = extInfo.getExtInfo(extInfo.getNameInfo, '命名由来：');
            extInfo.extTextMenu(node, link, info, '#ee9ac7', '500px', '270px');
        },
        frequent: true,
    },
    TAFset_ext_info_4: { 
        name: "1.4　《银竹离火》感谢名单",
        init: '1',
        intro: "感谢名单",
        item: {
            '1': "感谢名单",
        },
        'textMenu'(node, link) {
            const info = extInfo.getExtInfo(extInfo.thanksList, '感谢名单：');
            extInfo.extTextMenu(node, link, info, '#ee9ac7', '430px', '135px');
        },
        frequent: true,
    },
    ThunderAndFire_Two: { 
        name: "二　扩展详情(点击折叠)", 
        frequent: true,
        clear: true,
        onclick() {
            extGame.yzlhConfig_onclick(this);
        },
    },
    TAFset_ext_details_1:{
        name: "2.1　《银竹离火》扩展详情",
        init: '1',
        intro: "扩展详情",
        item: {
            '1': "扩展详情",
        },
        'textMenu'(node, link) {
            const info = extInfo.getExtInfo(extInfo.extInfo, '扩展详情：');
            extInfo.extTextMenu(node, link, info, '#ee9ac7', '500px', '250px');
        },
        frequent: true,
    },
    TAFset_ext_details_2:{
        name: "2.2　《银竹离火》设计者名单",
        init: '1',
        intro: "设计者名单",
        item: {
            '1': "设计者名单",
        },
        'textMenu'(node, link) {
            const info = extInfo.getExtInfo(extInfo.designerInfo, '设计者名单：');
            extInfo.extTextMenu(node, link, info, '#ee9ac7', '500px', '270px');
        },
        frequent: true,
    },
    TAFset_ext_details_3:{
        name: "2.3　运行环境丨(Click Me)",
        init: '1',
        intro: "运行环境",
        item: {
            '1': "运行环境",
        },
        'textMenu'(node, link) {
            const info = extInfo.getExtInfo(extInfo.environment, '运行环境：');
            extInfo.extTextMenu(node, link, info, '#ee9ac7', '500px', '100px');
        },
        frequent: true,
    },
    ThunderAndFire_Three: { 
        name: "三　武将功能(点击折叠)",
        frequent: true,
        clear: true,
        onclick() {
            extGame.yzlhConfig_onclick(this);
        },
    },
    TAFset_characterDisabled: {//设置3.1：AI武将禁用设置
        name: "3.1　武将AI禁选设置",
        init: true,
        intro: "①本扩展AI默认禁选【镜花水月丨雾山五行丨异构Boss丨将灵专属丨测试专属】分栏；②开启本选项后，AI选将禁止选用本扩展所有武将。默认开启：立即生效！",
        onclick(bool) {
            game.saveConfig("extension_银竹离火_TAFset_characterDisabled", bool);
        },
        frequent: true,
    },
    TAFset_prefix: {
        name: "3.2　武将前缀设置",
        init: '1',
        intro: "武将前缀设置；重启生效！",
        item: {
            '1': "自定义前缀",
            '2': "关闭",
        },
        onclick(item) {
            game.saveConfig("extension_银竹离火_TAFset_prefix", item);
        },
        frequent: true,
    },
    TAFset_gifs: {
        name: "3.3　武将局内动态背景",
        init: '1',
        intro: "本扩展武将牌牌面局内将显示对应特效；立即生效！",
        item: {
            '1': "萤火",
            '2': "樱花",
            '3': "关闭",
        },
        onclick(item) {
            game.saveConfig("extension_银竹离火_TAFset_gifs", item);
        },
        frequent: true,
    },
    TAFset_skinschange: {
        name: "3.4　武将皮肤切换设置",
        init: true,
        intro: "扩展内部分武将内置了一些皮肤，会在特定状态下进行皮肤切换：立即生效！",
        onclick(bool) {
            game.saveConfig("extension_银竹离火_TAFset_skinschange", bool);
        },
        frequent: true,
    },
    TAFset_lutou: {
        name: "3.5　武将露头皮肤设置",
        intro: "武将原画及皮肤替换为露头版，需要配合十周年UI使用；十分感谢微微小曦子的帮助；请手动删除本体：default_silhouette_武将底图；重启生效！",
        init: '1', // 默认关闭
        item: {
            '1': "关闭",
            '2': "开启",
        },
        onclick(item) {
            game.saveConfig("extension_银竹离火_TAFset_lutou", item);
        },
        frequent: true,
    },
    TAFset_SkillsTips: {
        name: "3.6　武将技能悬浮显示丨自动重启",
        init: true,
        intro: "本扩展部分武将技能描述将进行悬浮显示，建议开启；自动重启！",
        onclick(bool) {
            game.saveConfig("extension_银竹离火_TAFset_SkillsTips", bool);
            setTimeout(() => game.reload(), 100);
        },
        frequent: true,
    },
    TAFset_TAF_boss: {
        name: "3.7　扩展boss加入将池|自动重启",
        init: false, // 默认关闭
        intro: "将本扩展BOSS：神鬼高达、孙悟空、杨戬(弱化版)添加到本扩展《爆料体验》武将分栏：玩家可在身份场等模式体验；重启生效！",
        onclick(bool) {
            game.saveConfig("extension_银竹离火_TAFset_TAF_boss", bool);
            setTimeout(() => game.reload(), 100);
        },
        frequent: true,
    },
    TAFset_TAF_bl_shenjiaxu: {
        name: "3.8　络殊技能池的设置",
        init: false, // 默认关闭
        intro: "殊技能池为：〖乱武〗〖间书〗〖拥嫡〗〖兴衰〗〖焚城〗〖奇谋〗〖雄异〗〖凶算〗〖造王〗〖纷殕〗，开启此选项后，将筛选本体全部翻译为以上技能名字的技能且为限定技的技能加入络殊技能池！立即生效！",
        onclick(bool) {
            game.saveConfig("extension_银竹离火_TAFset_TAF_bl_shenjiaxu", bool);
        },
        frequent: true,
    },
    TAFset_TAF_YJ_xuangong: {
        name: "3.9　杨戬玄功触发范围",
        intro: "是否更改杨戬玄功触发范围；重启生效！",
        init: '1', // 默认关闭
        item: {
            '1': "本体武将",
            '2': "全扩武将",
        },
        onclick(item) {
            game.saveConfig("extension_银竹离火_TAFset_TAF_YJ_xuangong", item);
        },
        frequent: true,
    },
    TAFset_voice: {
        name: "3.10　技能台词播报概率",
        intro: "是否更改本扩展技能台词播报概率？立即生效！",
        init: '1', // 默认关闭
        item: {
            '1': "100%",
            '2': "75%",
            '3': "50%",
            '4': "25%",
            '5': "关闭",
        },
        onclick(item) {
            console.log(item);
            game.saveConfig("extension_银竹离火_TAFset_voice", item);
        },
        frequent: true,
    },
    ThunderAndFire_Four: { 
        name: "四　全局功能(点击折叠)", 
        frequent: true,
        clear: true,
        onclick() {
            extGame.yzlhConfig_onclick(this);
        },
    },
    TAFset_createMenu: {//设置4.1：武将界面优化开关
        name: "4.1　武将预览界面注解丨自动重启",
		init: false, // 默认关闭
        intro: "开启后，可在菜单武将栏中查看本扩展武将时，对本扩展相关设定有相关介绍；若因装有特殊美化扩展与之界面元素冲突的话，可将此选项关闭；重启生效！",
        onclick(bool) {
            game.saveConfig("extension_银竹离火_TAFset_createMenu", bool);
            setTimeout(() => game.reload(), 100);
        },
        frequent: true,
    },
    addThunderAndFireFavoriteCharacters: {//设置4.2：一键添加《武将收藏列表》
        name: '4.2　一键添加《武将收藏列表》丨隐忍至神话',
        intro: "点击确认收藏后：将一键添加《武将收藏列表》中本扩展的所有武将；自动重启！",
        clear: true,
        onclick: function () {

        },
        frequent: true,
    },
    clearThunderAndFireFavoriteCharacters: {//设置4.3：一键清除《武将收藏列表》
        name: '4.3　一键清除《武将收藏列表》丨仅限本扩展',
        intro: "点击确认清除后:将一键移除《武将收藏列表中》本扩展的所有武将；自动重启！",
        clear: true,
        onclick: function () {

        },
        frequent: true,
    },
    TAFset_sortcards: {//设置4.4：自动整理手牌 
        name: "4.4　智能整理手牌",
        init: false,//默认关闭
        intro: "玩家获得卡牌后或装备装备牌后，如果超过13张手牌，将进行自动智能整理(已适配本体蒋琬不可整理手牌设定，本体配置项卡牌非折叠模式：遵循左手最优原则；折叠模式下：遵循右手最优原则！)：类型(内置智能判断哦)→牌名→花色→点数→属性；立即生效！若出现卡顿，可尝试关闭此功能。",
        onclick(bool) {
            game.saveConfig("extension_银竹离火_TAFset_sortcards", bool);
        },
        frequent: true,
    },
    TAFset_Background_Musics: {//设置4.5：游戏背景音乐设置
        name: "4.5　游戏背景音乐设置丨ദി(˵ •̀ ᴗ - ˵ ) ✧好听",
        intro: "背景音乐：可随意点播、切换优质动听的背景音乐",
        init: '1',
        item: extGame.yzlhbackgroundMusic(),
        onclick: function (item) {
            game.saveConfig('extension_银竹离火_TAFset_Background_Musics', item);
            game.TAFset_Background_Musics();
        },
        frequent: true,
    },
    TAFset_Background_Pictures: {//设置4.6：游戏背景图片设置
        name: "4.6　游戏背景图片设置",
        intro: "内置N张精选图片可开启图片自动切换",
        init: '1',
        item: extGame.yzlhbackgroundPicture(),
        onclick: function (item) {
            game.saveConfig('extension_银竹离火_TAFset_Background_Pictures', item);
            game.TAFset_Background_Pictures();
        },
        "visualMenu": function (node, link) {
            node.style.height = node.offsetWidth * 0.67 + "px";
            node.style.backgroundSize = '100% 100%';
            node.className = 'button  skBackgroundname';
            const item = extGame.yzlhbackgroundPicture();
            node.setBackgroundImage('extension/银竹离火/image/background/' + item[link] + '.png');
        },
        frequent: true,
    },
    TAFset_Background_Pictures_auto: {//4.7游戏背景自动切换st
        name: "4.7　游戏背景自动切换st",
        intro: "设置自动换背景的时间，立即生效！",
        init: "30000",
        customItemFormat: true, // 标记这个配置项的 item 需要特殊处理
        item: {
            '5000': '五秒',
            '10000': '十秒',
            '20000': '二十秒',
            '30000': '半分钟',
            '60000': '一分钟',
            '120000': '两分钟',
            '300000': '五分钟',
        },
        onclick: function (item) {
            game.saveConfig('extension_银竹离火_TAFset_Background_Pictures_auto', item);
            game.TAFset_Background_Pictures();
        },
        frequent: true,
    },
    TAFset_addjianglingSkills: {
        name: "4.8　将灵协战",
        init: "0",
        intro: "默认关闭，游戏开始时，令至多X名玩家各获得一位将灵协战(每名角色限一位，不可重复)；若有剩余未选将灵，玩家可随时随地进行将灵之间的切换！立即生效！",
        item: {
            "0": "关闭协战",
            "1": "至多一位",
            "2": "至多两位",
            "3": "至多三位",
            "4": "至多四位",
            "5": "至多五位",
            "6": "至多六位",
            "7": "至多七位",
            "8": "至多八位",
            "9": "至多九位",
            "10": "至多十位",
        },
        onclick(item) {
            game.saveConfig('extension_银竹离火_TAFset_addjianglingSkills', item);
        },
        frequent: true,
    },
    TAFset_SznJLCardsRuleSkills: {
        name: "4.9　将灵装备",
        init: false,
        intro: "默认关闭，开启后，游戏开始时，玩家选择将灵装备加入自己的将灵装备区；立即生效！",
        onclick(bool) {
            game.saveConfig("extension_银竹离火_TAFset_SznJLCardsRuleSkills", bool);
        },
        frequent: true,
    },
    TAFset_clearJLsznJLCardsConfig: {
        name: "4.10　重置将灵装备词条丨(Click Me)",
        intro: '点击确认重置后：将重置本能模式所有设置并重启游戏',
        frequent: true,
        clear: true,
        onclick: async function () {
            if (this.innerHTML === '<small><font color="red">确认重置</font></small>') {
                await extLib.sznJLCardsConfig(true);
                alert('《将灵装备词条》已重置，即将重启游戏！');
                setTimeout(() => game.reload(), 1000);
            } else {
                this.innerHTML = '<small><font color="red">确认重置</font></small>';
                const that = this;
                setTimeout(() => {
                    that.innerHTML = "<small><font color='#00FFFF'>4.9　重置将灵装备词条丨(Click Me)</font>";
                }, 1500);
            }
        },
        frequent: true,
    },
    TAFset_autoSwap: {
        name: "4.11　自娱自乐(本扩肉鸽模式失效)",
        init: false,
        intro: "默认关闭，接管场上所有角色的操作；重启生效！",
        onclick(bool) {
            game.saveConfig("extension_银竹离火_TAFset_autoSwap", bool);
        },
        frequent: true,
    },
    TAFset_AIchangeCharacter: {
        name: "4.12　AI换将",
        init: false,
        intro: "默认关闭，游戏开始后，随时随地对场上武将进行角色切换；如遇卡住，请重启游戏，一个方便大家测试武将的小功能。重启生效！",
        onclick(bool) {
            game.saveConfig("extension_银竹离火_TAFset_AIchangeCharacter", bool);
        },
        frequent: true,
    },
    TAFset_gainEveryCards: {
        name: "4.13　AI卡牌",
        init: false,
        intro: "默认关闭，游戏开始后，从所有区域中，随时随地获取指定卡牌；如遇卡住，请重启游戏，一个方便大家测试卡牌的小功能(已适配本体拷贝卡牌设定，不会获取拷贝的卡牌)。重启生效！",
        onclick(bool) {
            game.saveConfig("extension_银竹离火_TAFset_gainEveryCards", bool);
        },
        frequent: true,
    },
};
const setlist = [
    "自定义前缀", "高亮武将名", "当前牌堆", "全扩武器牌", "全扩武将", "本体武将",
    '至多一位', '至多两位', '至多三位', '至多四位', '至多五位', '至多六位', '至多七位', '至多八位', '至多九位', '至多十位',
].concat(Object.values(extGame.yzlhbackgroundMusic()).slice(2), Object.values(extGame.yzlhbackgroundPicture()).slice(2));
for (const key in block) {
    if (!block.hasOwnProperty(key)) continue;
    const currentConfig = block[key];
    const name = currentConfig.name;
    if (name && typeof name === 'string') {
        if (key === 'authorGroup') {
            currentConfig.name = `<span style="color: #000000" data-nature="shenmm">${name}</span>`;
        } else if (key.startsWith('ThunderAndFire_')) {
            currentConfig.name = `<span style="color: #EE9A00">${name}</span>`;
        } else {
            currentConfig.name = `<small><span style="color: #00FFFF">${name}</span></small>`;
        }
    }
    const intro = currentConfig.intro;
    if (intro && typeof intro === 'string') {
        currentConfig.intro = `<small><span style="color: #00FFFF">点击查看：</span>${intro}</small>`;
    }
    const item = currentConfig.item;
    if (item && typeof item === "object") {
        for (const i in item) {
            if (!item.hasOwnProperty(i)) continue;
            const value = item[i];
            if (value && typeof value === "string") {
                if (setlist.includes(value)) {
                    item[i] = `<small><span style="color: #00FFFF">${value}</span></small>`;
                } else {
                    item[i] = `<small><span style="color: #FF2400">${value}</span></small>`;
                }
            }
        }
    }
}
const config = block;
export {
    block,
    config,
};
