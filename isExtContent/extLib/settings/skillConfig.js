import { lib, game, ui, get, ai, _status } from "../../../../../noname.js";
import { 
  Button,
  Card,
  Character,
  Client,
  Content,
  Control,
  Dialog,
  GameEvent,
  NodeWS,
  Player,
  VCard
} from '../../../../../noname/library/element/index.js';

/**
 * 事件信号名称（如 'damageBegin4', 'discardAfter', 'phaseZhunbeiBegin' 等）
 * @typedef {string} Signal
 */

/**
 * 时机触发配置
 * @typedef {Object} SkillTrigger
 * @property {Signal | Signal[]} [global] - 全场任意一名角色触发事件时（代表所有人）
 * @property {Signal | Signal[]} [player] - 玩家自己作为事件发起者时触发（需要是自己引发的事件）
 * @property {Signal | Signal[]} [target] - 你自己成为目标时
 * @property {Signal | Signal[]} [source] - 来源是你自己时
 */

/**
 * hookTrigger在不同方法中触发的方法接口
 * @typedef {Object} SkillHookTrigger
 * @property {function(GameEvent, Player, string):boolean} [after] - 【hookTrigger相关】之后处理方法，在createTrigger中最终步骤中执行，若返回true时，会触发"triggerAfter"
 * @property {function(GameEvent, Player, string, string):boolean} [block] - 【hookTrigger相关】在filterTrigger中执行，过滤发动条件
 * @property {function(Player, string, Player[]):void} [log] - 【hookTrigger相关】在logSkill中执行，每次触发logSkill都会触发
 */

/**
 * mod的配置
 * @typedef {Object} Mod
 * @property {function(Card, Player, string, boolean|"unchanged"):boolean|"unchanged"|void} [cardDiscardable] - 卡牌能否主动弃置
 * @property {function(Card, Player, boolean|"unchanged"):boolean|"unchanged"|void} [cardEnabled] - 卡牌是否可用(卡牌能否被选择)，比cardEnabled2更弱一些，适用范围：player.canUse，lib.filter.cardEnabled，默认lib.filter.filterCard
 * @property {function(Card, Player, boolean|"unchanged"):boolean|"unchanged"|void} [cardEnabled2] - 卡牌是否可用（适用范围基本可以视为所有情况下），比cardEnable更弱一些
 * @property {function(Card, Player, Player, boolean):boolean|void} [cardGiftable] - 卡牌能否被赠与
 * @property {function(Card, Player, Player, boolean):boolean|void} [cardRecastable] - 卡牌能否被重铸
 * @property {function(Card, Player, number):boolean|number|void} [cardUsable] - 卡牌是否可用（改变卡牌的使用次数），要与cardEnabled一起使用
 * @property {function(Card, Player, boolean|"unchanged"):boolean|"unchanged"|void} [cardRespondable] - 卡牌是否可以响应
 * @property {function(Card, Player, Player, boolean):boolean|"unchanged"|void} [cardSavable] - 卡牌是否可以救人，适用范围：濒死阶段的filterCard
 * @property {function(Player, Player, number):number|void} [globalTo] - 在全局的防御范围（globalToYou其他玩家到你的距离），防御距离就是要和别人的距离越远，所以拉开距离需要增加
 * @property {function(Player, Player, number):number|void} [globalFrom] - 在全局的进攻距离（globalFormYou其他玩家远离你的距离），进攻距离就是要和别人的距离越近，所以要打到别人需要减少
 * @property {function(Player, Player, number):number|void} [attackFrom] - 你对其他角色的攻击范围
 * @property {function(Player, Player, number):number|void} [attackTo] - 其他角色对你的攻击距离
 * @property {function(Player, number):number|void} [maxCharge] - 蓄力值上限
 * @property {function(Player, number):number|void} [maxHandcard] - 手牌上限
 * @property {function(Card, Player, Select):void} [selectTarget] - 选择的目标范围,直接对range进行修改即可，无需返回值
 * @property {function(Card, Player, Player, boolean|"unchanged"):boolean|"unchanged"|void} [playerEnabled] - 表示能否成为你的目标，返回true表示必须是你的目标，false不能成为你的目标
 * @property {function(Card, Player, Player, boolean|"unchanged"):boolean|"unchanged"|void} [targetEnabled] - 表示你能否成为其他角色的目标
 * @property {function(Card, Player, Player, boolean|number):boolean|number|void} [targetInRange] - 可以指定任意（范围内）目标
 * @property {function(Card, Player, boolean):boolean|void} [ignoredHandcard] - 弃牌阶段时，忽略弃置的手牌
 * @property {function(Card, Player, Player, string, boolean):boolean|void} [canBeDiscarded] - 表示自己牌能否被别人弃置
 * @property {function(Card, Player, Player, string, boolean):boolean|void} [canBeGained] - 自己的牌能否被别人获得，装备区的牌能否被移动到其他角色装备区内
 * @property {function(Card, Player, boolean):boolean|void} [canBeReplaced] - 往往用于装备牌，能否被顶替
 * @property {function(Card, string):string|void} [suit] - 改变花色，用于get.suit
 * @property {function(Player, Result):Result|void} [judge] - 改变最终的判定结果
 * @property {function(Card, Player, Player, boolean):boolean|void} [wuxieJudgeEnabled] - 是否能在判定阶段使用无懈
 * @property {function(Card, Player, Player, boolean):boolean|void} [wuxieJudgeRespondable] - 是否能在判定阶段响应无懈
 * @property {function(Card, Player, Player, Player, boolean):boolean|void} [wuxieEnabled] - 是否能使用无懈
 * @property {function(Card, Player, Player, Player, boolean):boolean|void} [wuxieRespondable] - 是否能响应无懈
 * @property {function(Card, Player, string):string|void} [cardname] - 改变卡牌名字，用于get.name
 * @property {function(Card, Player, string):string|void|boolean} [cardnature] - 改变卡牌伤害属性，用于get.nature
 * @property {function(Card, Player, number):number|void} [cardnumber] - 改变卡牌的点数，用于get.number
 * @property {function(Card, Player, string):string|void} [cardsuit] - 改变最终花色，用于get.suit
 * @property {function(Card, Player, Player, boolean):boolean|void} [cardUsableTarget] - 对特定角色使用牌的次数限制（用于优化【对特定角色使用牌无次数限制】的机制）【v1.9.105】
 * @property {function(Player, Card, number):number|void} [aiValue] - 用于get.value，对最后得返回value结果做处理
 * @property {function(Player, Card, number):number|void} [aiOrder] - 用于get.order，对最后得返回order结果做处理
 * @property {function(Player, Player, boolean):boolean|void} [inRange] - 其他角色（to）是否在玩家（from）攻击范围内
 * @property {function(Player, Player, boolean):boolean|void} [inRangeOf] - 玩家（to）是否在其他角色（from）的攻击范围内
 * @property {function(Player, number):number|void} [maxHandcardBase] - 用于手牌上限的判断，最先生效，主要用于改变手牌上限基数
 * @property {function(Player, number):number|void} [maxHandcardFinal] - 用于手牌上限的判断，最后生效，主要用于实现固定手牌上限
 * @property {function(Player, Card, number):number|void} [aiUseful] - 用于get.useful，对最后得返回useful结果做处理
 * @property {function(Player, number):number|void} [attackRange] - 玩家的攻击范围
 * @property {function(Player, number):number|void} [attackRangeBase] - 玩家的攻击范围的基数
 * @property {function(Player, number):number|void} [attackRangeFinal] - 玩家的攻击范围的最终数值
 * @property {function(Player, number):number|void} [chessMove] - 战棋移动距离
 */
/**
 * 技能接口
 * @typedef {Object} Skill
 * @property {function(string, Player):boolean} [skillBlocker] - blocker，封印类相关
 * @property {boolean} [deadTarget] - 【主动技中使用】能否选择死亡的玩家
 * @property {boolean} [chessForceAll] - 【主动技中使用】能否在战棋/塔防模式中无视距离上限选择玩家
 * @property {boolean} [includeOut] - 【主动技中使用】能否选择离场的玩家，例如调虎离山等
 * @property {string} [name] - 技能按钮名字，不写则默认为此技能的翻译（可认为为该技能用于显示的翻译名）
 * @property {string} [inherit] - 继承，比较特殊的属性，继承当前技能没有的，而inherit继承技能中有的属性
 * @property {number|string|boolean|[string,number]} [audio] - 配音配置
 * @property {string[]} [audioname] - 指定武将名的音频
 * @property {Record<string,string>} [audioname2] - 添加audioname2机制，用于重定向特定角色的语音到特定技能
 * @property {boolean} [forceaudio] - 强制播放音频
 * @property {SkillTrigger} [trigger] - 触发的时机，一般用于触发技能（被动技能）
 * @property {SkillHookTrigger} [hookTrigger] - 为true时，将该技能加入到_hookTrigger
 * @property {number} [priority] - 同时机技能发动的优先度
 * @property {boolean} [silent] - 强行触发技能标记，并且不提示
 * @property {boolean} [direct] - 使用content接管整个skill发动流程
 * @property {boolean|string|function(GameEvent,Player):number|boolean} [frequent] - 此技能是否可以被设置为自动发动（不询问）
 * @property {string[]} [subfrequent] - 此技能是否可以被设置为自动发动2，可以细分当前技能强制发动选项
 * @property {boolean|number|function(GameEvent,Player):number} [autodelay] - 自动延迟的时间
 * @property {boolean} [firstDo] - 第一时刻执行？（将发动顺序前置到列表前）
 * @property {boolean} [lastDo] - 最后一刻做？（将发动顺序置于列表后方）
 * @property {boolean} [forced] - 此技能是否能固定触发（即自动发动）
 * @property {boolean} [forceDie] - 死亡后是否可以发动技能
 * @property {boolean|string} [popup] - 是否触发技能发动(logSkill)
 * @property {boolean} [nopop] - 获得此技能后武将信息栏将不会显示此技能描述
 * @property {function(GameEvent,Player):void} [oncancel] - 取消触发后的处理
 * @property {function(GameEvent,GameEvent,Player):void} [precontent] - 在content之前执行
 * @property {function(GameEvent,GameEvent,Player):void} [contentBefore] - 在content之前触发内容
 * @property {function(GameEvent,GameEvent,Player):void} [content] - 触发内容（技能内容）
 * @property {function(GameEvent,GameEvent,Player):void} [contentAfter] - 在content之后触发内容
 * @property {function(Player,string):void} [init] - 获得技能时发动，初始化技能
 * @property {function(Player,string):void} [init2] - 添加技能时，初始化技能信息
 * @property {boolean} [ondisable] - 在执行player.disableSkill丧失技能时，若该属性为true，则执行技能的onremove
 * @property {function(Player,string):void|string|string[]|boolean} [onremove] - 失去技能时发动
 * @property {boolean} [keepSkill] - 是否持续的附加技能，在removeSkill中使用
 * @property {string[]} [forbid] - 指定该技能在哪些模式下禁用
 * @property {string[]} [mode] - 与forbid相反，只能在指定玩法模式下才能被使用
 * @property {function(string):boolean} [available] - 当前模式下是否能使用，返回false则不能使用
 * @property {string|string[]} [group] - 技能组，拥有这个技能时相当于拥有技能组内的技能
 * @property {Record<string,Skill>} [subSkill] - 子技能，你不会拥有写在这里面的技能，可以调用，可以用技能组联系起来
 * @property {string|string[]} [global] - 全局技能，你拥有此技能时，所有角色拥有此技能
 * @property {boolean} [globalSilent] - 强行设置global技能
 * @property {number|function(string,Player):number} [usable] - 每回合限制使用次数
 * @property {number} [round] - 每一轮的使用次数
 * @property {string} [roundtext] - 用于"技能名_roundcount"技能中，当前技能不可使用时，"n轮后"xxx，中xxx的部分显示
 * @property {function(Record<string,any>,Player):string} [addintro] - 增加显示的信息，这部分时增加，"n轮后"前面部分
 * @property {number|boolean} [delay] - 延迟的时间
 * @property {boolean|function(string,Player):boolean} [locked] - 锁定技，是否可以被"封印"（内置技能"fengyin"）的技能
 * @property {boolean} [alter] - 是否是旧版技能，值为true，添加到lib.config.vintageSkills中
 * @property {Mod} [mod] - mod技能的设置，如果有，技能视为锁定技
 * @property {boolean} [limited] - 限定技（标记）
 * @property {boolean|string} [skillAnimation] - 是否开启觉醒动画，字符串时取值：epic，legend
 * @property {boolean} [textAnimation] - 是否只显示文字特效
 * @property {string} [animationStr] - 动画文字(可用于觉醒文字)
 * @property {string} [animationColor] - 动画文字颜色(觉醒文字颜色)
 * @property {boolean} [juexingji] - 觉醒技标记
 * @property {boolean|string} [mark] - 获得技能时是否显示此标记
 * @property {string} [marktext] - 标记显示文本，一般为一个字
 * @property {Object} [intro] - 标记显示内容
 * @property {function(Dialog,any,Player,MouseEvent|TouchEvent|PointerEvent,string):string|void} [intro.mark] - 自定义mark弹窗的显示内容
 * @property {string|function(any,Player):string} [intro.name] - 用于info.mark为"character"，添加，移除标记时，log显示的标记名
 * @property {string|function(any,Player):string} [intro.name2] - 标记显示名称2
 * @property {string|function(storage, Player,string):string|void} [intro.content] - 标记显示内容，为cards时显示标记内的牌
 * @property {number|function(any,Player):number|string|string} [intro.markcount] - 标记数
 * @property {boolean} [intro.nocount] - 是否不启用技能标记计数
 * @property {function(any,Player):void|string|boolean} [intro.onunmark] - 移除该标记时的处理方法
 * @property {boolean} [zhuSkill] - 是否为主公技
 * @property {string} [groupSkill] - 是否为势力技，请填写对应势力
 * @property {string} [initGroup] - 是否影响登场势力，请填写对应势力
 * @property {string|boolean} [seatRelated] - 是否与座位号/交换座次相关
 * @property {boolean} [shaRelated] - 是否与【杀】相关，用于DIY张绣〖百鸣〗检测
 * @property {boolean} [changeSeat] - 是否会交换/变更座次
 * @property {boolean} [preHidden] - 是否为预亮技能，用于国战模式
 * @property {string|string[]|function(Card,Player): boolean} [enable] - 可使用的阶段，一般用于主动技能
 * @property {boolean} [popname] - 是否显示弹出该技能使用卡牌的文字
 * @property {string|CardBaseUIData|function(Card[],Player):string|VCard|CardBaseUIData|null} [viewAs] - (视为)目标卡牌，一般用于视为技能
 * @property {function(Player):boolean|void} [viewAsFilter] - 视为技按钮出现条件（即发动条件）
 * @property {function(Result,Player):void} [onuse] - 使用视为牌时触发内容
 * @property {ChooseButtonConfigData} [chooseButton] - 选择按钮（牌），常用于视为技需要实现复杂的功能选项时使用
 * @property {string} [sourceSkill] - 源技能，用于记录执行backup的技能名
 * @property {boolean|ContentFuncByAll|OldContentFuncByAll} [discard] - 是否弃牌
 * @property {boolean} [lose] - 是否失去牌（是否调用player.lose）
 * @property {string|function(Card[],Player,Player[]):string|void} [prepare] - 不弃牌，准备用这些牌来干什么（用于播放动画）
 * @property {OldContentFuncByAll|OldContentFuncByAll[]} [onLose] - 在lose事件中使用，触发执行"lose_卡牌名"事件的content
 * @property {function(Card,Player):boolean} [filterLose] - 在lose事件中使用，必须要失去的卡牌为"equips"（装备牌），有onLose才生效
 * @property {boolean} [loseDelay] - 在lose事件中使用，取值为true，作用貌似强制延迟弃牌动画处理
 * @property {boolean} [losetrigger] - 是否触发lose失去牌阶段
 * @property {boolean} [visible] - 让角色失去卡牌的过程中强制视为正面朝上失去
 * @property {string} [loseTo] - 指定失去特殊区卡牌的去向 (即设置卡牌的position)
 * @property {boolean} [toStorage] - 需要失去的牌的区域ui.special，设置lose事件的toStorage为true，失去的牌到牌记录到自己的storage中
 * @property {boolean} [insert] - 用于将失去的牌置于某个区域的顶端
 * @property {function(*,Player):void} [prerespond] - 技能响应前处理(非联机时，不在线时处理)
 * @property {function(GameEvent,Player):void} [onrespond] - 技能响应(可直接使用技能来响应)
 * @property {function(GameEvent,Player,string?,any?)} [filter] - 过滤发动条件，返回true则可以发动此技能
 * @property {string|string[]|function(Player):string} [targetprompt] - 选择的目标武将牌上出现什么字
 * @property {boolean|number} [multitarget] - 是否每个目标都结算一次(多个目标)
 * @property {string|{color:number[]}|boolean} [line] - 指向线的颜色枚举
 * @property {boolean} [multiline] - 是否显示多条指引线
 * @property {function(GameEvent):void} [onChooseToUse] - 选中该技能使用时,进行处理
 * @property {function(Player):Card[]} [onCompare] - 改变拼点用的牌
 * @property {function(GameEvent):void} [onChooseToRespond] - 在chooseToRespond时使用，前置执行当前chooseToRespond事件player所有的技能该接口
 * @property {number|Select|function():number|Select} [selectCard] - 需要选择多少张牌才能发动
 * @property {number|Select|function():number|Select} [selectTarget] - 需要选择多少个目标才能发动
 * @property {function(Card,Player,GameEvent):boolean} [filterCard] - 选择的牌需要满足的条件
 * @property {boolean} [ignoreMod] - 是否使用mod检测
 * @property {function(Card,Player,Player):boolean|boolean} [filterTarget] - 选择的目标需要满足的条件
 * @property {string} [position] - 指定位置：'h'：手牌区, 'e'：装备区, 'j'：判定区
 * @property {string|function(GameEvent,Player):string} [prompt] - 选择时弹出的提示
 * @property {string|function(GameEvent,Player):string|boolean} [prompt2] - 二次提示
 * @property {function(GameEvent,Player):string} [promptfunc] - 在ui.click.skill中使用，若当前event.skillDialog不存在，可以用该方法生成的文本的dialog作为skillDialog
 * @property {boolean} [longprompt] - 表示这次描述非常长(涉及用了h5文本)，设置为true，重新执行ui.update()
 * @property {function(Button,Player):boolean} [filterButton] - 过滤不可选择按钮
 * @property {number|Select|function():number|Select} [selectButton] - 按钮的可选数量，大多数情况下，默认1
 * @property {boolean} [complexSelect] - 复合选择
 * @property {boolean} [complexCard] - 复合选牌：即每选完一次牌后，都会重新下一次对所有牌的过滤
 * @property {boolean} [complexTarget] - 复合选目标
 * @property {boolean} [allowChooseAll] - 是否允许主动技能选牌时可以使用全选/反选按钮
 * @property {Function} [ai1] - 一般作为chooseCard相关ai
 * @property {Function} [ai2] - 一般作为chooseTarget相关ai
 * @property {function(Player,string):boolean|void} [hiddenCard] - 是否检测隐藏的卡牌
 * @property {function(Player,string|any[]):void} [video] - 录像相关
 * @property {function(Player):void} [process] - 处理方法
 * @property {boolean} [unique] - 唯一，在skillintro中使用（左慈不能化身）
 * @property {boolean} [temp] - 临时技能，在die死亡时，会被移除
 * @property {boolean} [sub] - 子技能标签，在subSkill的技能中，会默认标记该属性为true
 * @property {boolean} [fixed] - 固有技，不能被removeSkill移除
 * @property {boolean} [vanish] - 一次性技能，在resetSkills时，直接移除该技能
 * @property {boolean} [charlotte] - 异能技标签，同时也作为状态技的标签
 * @property {boolean} [superCharlotte] - 在clearSkills中使用,标记此标记，永远不会被该方法删除
 * @property {boolean} [gainable] - 作用不明，并没有什么用，与ui相关，在skillintro中使用
 * @property {boolean} [thundertext] - 在nodeintro中使用，添加classname:thundertext
 * @property {function(Player):void} [clickable] - 设置nodeintro的点击事件
 * @property {function(Player):boolean} [clickableFilter] - 过滤点击
 * @property {string|function(Player,string):string} [duplicatePrefix] - 设置技能重复时此技能的前缀
 * @property {boolean} [nobracket] - 技能名不带【】括号
 * @property {boolean} [logv] - 是否在历史日志中显示，取值为false不显示
 * @property {boolean|string} [log] - 显示场上日志中显示
 * @property {string|function(GameEvent?,Player?,string?,any?):string|Player|Player[]|null|undefined} [logTarget] - 目标日志
 * @property {boolean} [logLine] - 是否通过logTarget显示触发者的目标日志
 * @property {string} [description] - 内容描述，在addCard时，设置"技能名_info"的翻译
 * @property {string[]|string} [derivation] - 来源：若该来源技能不存在，则当前技能会被移除
 * @property {boolean} [forceLoad] - 强制加载该card配置
 * @property {SkillAI} [ai] - ai的详细配置
 * @property {function(Card):number|boolean|void|function(GameEvent,Player,string?,any?):number|boolean|void|function():number|boolean|void} [check] - ai用于检测的方法
 * @property {boolean} [equipSkill] - 装备技能
 * @property {boolean} [cardSkill] - 卡牌技能
 * @property {boolean} [ruleSkill] - 规则技能
 * @property {'number'|boolean|function(Player,string):any} [zhuanhuanji] - 转换技
 * @property {function(string,Player):string[]} [categories] - 手动设置技能的标签
 * @property {function(GameEvent,GameEvent,Player):Promise<any>} [cost] - 将技能的cost选择和content执行分离
 * @property {ContentFuncByAll|OldContentFuncByAll} [callback] - 为技能配置一个自定义在事件中处理的回调事件
 * @property {function(GameEvent,Player,string):number|Iterable<any>} [getIndex] - 用于"按点卖血"类技能和"同时机多个目标分别结算"的技能
 * @property {boolean} [persevereSkill] - 持恒技
 * @property {boolean} [transformSkill] - 变身技
 * @property {boolean} [manualConfirm] - 设置手动确认，为true时必须手动确认
 */
/**
 * ai的配置信息
 * @typedef {Object} SkillAI
 * @property {boolean} [unequip] - 【无视防具1】放在自己身上，表示自己无视别人的防具
 * @property {boolean} [unequip2] - 【无视防具2】放在自己身上，表示自己的防具失效2
 * @property {boolean} [unequip_ai] - 无视防具3
 * @property {boolean} [respondShan] - 【响应闪】作用是告诉AI手里没『闪』也可能出『闪』,防止没『闪』直接掉血
 * @property {boolean} [respondSha] - 【响应杀】作用是告诉AI手里没『杀』也可能出『杀』,防止没『杀』直接掉血
 * @property {boolean} [nofrequent] - 在createTrigger中使用，可以指示技能不强制发动
 * @property {boolean} [maixie] - 【卖血】用于其他AI检测是否是卖血流
 * @property {boolean} [maixie_hp] - 【卖血2】用于chooseDrawRecover 选择抽牌还是回血
 * @property {boolean} [maixie_defend] - 【卖血3】
 * @property {boolean} [neg] - 【负面技】仅拥有此技能时整体为强制发动的负面效果技能
 * @property {boolean} [halfneg] - 【半负面技】仅拥有此技能(combo技则额外考虑有combo技)时发动技能会有较大负面代价、但可能得到正收益的技能
 * @property {boolean} [nohujia] - 【无护甲】视为无护甲，用于damage
 * @property {boolean} [noe] - 【失去装备正收益】视为失去装备正收益
 * @property {boolean} [noh] - 【无手牌】视为无手牌，用于get.buttonValue中
 * @property {boolean} [noCompareSource] - 【不能发起拼点】用于player.canCompare检测玩家是否能发起拼点（作为来源）
 * @property {boolean} [noCompareTarget] - 【不能成为拼点目标】用于player.canCompare检测目标是否能成为拼点的目标
 * @property {boolean} [norespond] - 用于lib.filter.cardRespondable,检测是否可以响应卡牌
 * @property {boolean} [noautowuxie] - 【不能自动无懈】影响lib.filter.wuxieSwap的检测
 * @property {boolean} [save] - 【可救助】在_save全局技能中检测，标记该技能是可用于濒死阶段救助
 * @property {boolean} [respondTao] - 【响应桃】此技能可以用于救人，一般用于视为技
 * @property {boolean} [nomingzhi] - 【不明置】影响game.check的检测
 * @property {boolean} [reverseEquip] - 反转装备的优先值，用于设置装备卡牌card.ai.basic.order的默认优先度
 * @property {boolean} [revertsave] - 非身份，国战使用，濒死阶段，有该标记，可以强行进行复活求帮助
 * @property {boolean} [rejudge] - 改变判定
 * @property {string|string[]} [combo] - 组合技，拥有此标签技能的角色在有标签对应ID的技能时此技能收益远比没有时高
 * @property {boolean} [notemp] - 【非临时技】暂时无法发挥预期效果，如神关羽〖武魂〗
 * @property {boolean} [left_hand] - 逆时针计算距离
 * @property {boolean} [right_hand] - 顺时针计算距离
 * @property {boolean} [undist] - 计算距离时，无视本单位
 * @property {boolean} [nofire] - 不会受到火焰伤害
 * @property {boolean} [nothunder] - 不会受到雷电伤害
 * @property {boolean} [nodamage] - 不会受到伤害
 * @property {boolean} [usedu] - 使用毒会有收益
 * @property {boolean} [nodu] - 不受毒影响
 * @property {boolean} [notrick] - 免疫锦囊伤害（暂定）
 * @property {boolean} [notricksource] - 无效化（暂定，参考无言徐庶）自己使用的锦囊
 * @property {boolean|"use"|"respond"} [useSha] - 【杀】能用则用，即使数量不够
 * @property {boolean|"use"|"respond"} [noSha] - 不用【杀】，即使挨打要濒死
 * @property {boolean} [freeSha] - 无消耗的【杀】，如通过〖傲才〗等白嫖的【杀】
 * @property {boolean|"use"|"respond"} [useShan] - 【闪】能用则用，即使数量不够
 * @property {boolean|"use"|"respond"} [noShan] - 不用【闪】，即使挨打要濒死
 * @property {boolean} [freeShan] - 无消耗的【闪】，如通过【八卦阵】、〖傲才〗等白嫖的【闪】
 * @property {boolean} [nogain] - 此时让技能持有者获得牌没有收益，如〖自书〗
 * @property {boolean} [nolose] - 此时让技能持有者失去牌没有收益，如〖屯田〗
 * @property {boolean} [nodiscard] - 此时让技能持有者弃置牌没有收益，如〖屯田〗
 * @property {boolean} [guanxing] - 是否是观星类技能
 * @property {boolean} [playernowuxie] - 玩家不响应无懈
 * @property {boolean} [jiuOther] - 【响应酒】当你需要使用"酒"时，标记技能可响应
 * @property {boolean} [filterDamage] - 【伤害减免】当你收到伤害时，伤害会减免
 * @property {boolean} [fireAttack] - 此技能能在不使用火属性伤害牌的情况下造成火属性伤害
 * @property {boolean} [noLink] - 不能被横置
 * @property {boolean} [noTurnover] - 不能被翻面
 * @property {boolean} [viewHandcard] - 用于观看其他角色的手牌，令其他角色的手牌对自己可见
 * @property {boolean} [ignoreSkill] - 是否忽略技能检测
 * @property {number|function(string|Card|{name:string}?,Player?):number|void} [order] - ai发动技能的优先度，也用于卡牌的优先度
 * @property {number} [expose] - 发动技能时身份暴露度（0~1，相当于概率）
 * @property {number|function(Player,Player):number|void} [threaten] - 嘲讽值：嘲讽值越大的角色越容易遭受到敌方的攻击
 * @property {Object} [effect] - 效果：影响ai出牌等，效果值为正代表正效果，反之为负效果
 * @property {function(Card,Player,Player,number):"zeroplayer"|"zerotarget"|"zeroplayertarget"|number|number[]|void|boolean} [effect.player] - 返回你作为使用者时，对目标的修正
 * @property {function(Card,Player,Player,number):"zeroplayer"|"zerotarget"|"zeroplayertarget"|number|number[]|boolean|void} [effect.target] - 你作为目标时，返回的是对被使用者的影响
 * @property {Object} [result] - 收益：收益值未在AI声明默认为0，一般用于主动技
 * @property {number|function(Player,Player,Card):number|void|boolean} [result.target] - ai如何选择目标（对目标的收益）
 * @property {number|function(Player,Player,Card):number|void|boolean} [result.target_use] - 主要用于get.effect_use中，优先于target
 * @property {number|function(Player,Player,Card):number|void|boolean} [result.player] - ai是否发动此技能（对玩家（自身）的收益）
 * @property {number|function(Player,Player,Card):number|void|boolean} [result.player_use] - 主要用于get.effect_use中，优先于player
 * @property {boolean} [result.keepAI] - 取值为true时，不默认为"equip（装备）"卡牌，默认设置"card.ai.result.target"方法
 * @property {function(Player,string,any):boolean|void} [skillTagFilter] - 技能标签的生效限制条件
 * @property {number} [useful] - 回合外留牌的价值【一般用于卡牌的ai】
 * @property {number|number[]|function(Player,any):number} [value] - 牌的使用价值【一般用于卡牌的ai】
 * @property {number|function(Card,Player):number} [equipValue] - 该装备的价值
 * @property {Object} [basic] - 主要是使用在card的ai属性，武将技能可以无视
 * @property {number|function(Card,Player):number} [basic.equipValue] - 该装备的价值，同equipValue，优先使用equipValue
 * @property {number|function(Card,Player):number} [basic.order] - 优先度
 * @property {number|function(Card,number):SAAType<number>} [basic.useful] - 回合外留牌的价值(该牌可用价值)
 * @property {number|function(Card,Player,number,any):SAAType<number>} [basic.value] - 该牌的使用价值
 * @property {Object} [tag] - ai的tag【可用于标记卡牌的属性】
 * @property {CardTagType} [tag.respondSha] - 【响应杀】：即手上没有杀时，也有可能响应杀
 * @property {CardTagType} [tag.respondShan] - 【响应闪】：即手上没有闪时，也有可能响应闪
 * @property {CardTagType} [tag.damage] - 【不会受到伤害】
 * @property {CardTagType} [tag.natureDamage] - 【不受元素伤害】
 * @property {CardTagType} [tag.thunderDamage] - 【不受雷属性伤害】
 * @property {CardTagType} [tag.iceDamage] - 【不受冰属性伤害】【v1.9.107】
 * @property {CardTagType} [tag.fireDamage] - 【不受火属性伤害】
 * @property {CardTagType} [tag.multitarget] - 【可以指定多个目标】
 * @property {CardTagType} [tag.recover] - 【回复体力】
 * @property {CardTagType} [tag.loseHp] - 【失去体力】
 * @property {CardTagType} [tag.gain] - 【可获得牌】
 * @property {CardTagType} [tag.save] - 【可自救】
 * @property {CardTagType} [tag.discard] - 【可弃牌】，即弃牌可以有收益
 * @property {CardTagType} [tag.loseCard] - 【失去牌】
 * @property {CardTagType} [tag.multineg] - 【多个目标结算时】
 * @property {CardTagType} [tag.rejudge] - 【可多次/再次判定/改变判定】
 * @property {CardTagType} [tag.draw] - 抽牌相关标记
 * @property {CardTagType} [tag.norepeat] - 不重复相关标记
 * @property {CardTagType} [tag.valueswap] - 【装备替换价值】
 * @property {function(Player,Player,Card):boolean|object} [canLink] - 是否要对"连锁"状态下的目标处理
 */

/**
 * 卡牌的tag的类型，注：作为方法的第二参数很少用上（一般用于二级类型判断）
 * @typedef {number|function(Card,string):boolean|number|function(Card):boolean|number} CardTagType
 */

/**
 * 选择按钮配置
 * @typedef {Object} ChooseButtonConfigData
 * @property {function(GameEvent,Player):Dialog} [dialog] - 选择内容的面板，返回传递给player.chooseButton的参数
 * @property {function(Button,Player):void} [filter] - 卡牌选择条件，既player.chooseButton的filterButton
 * @property {function(Button):number|void|string} [check] - ai如何选牌，既player.chooseButton的ai
 * @property {import("@/library/element/Player/type").BroadSelect} [select] - 选择数目，默认为1，既player.chooseButton的selectButton
 * @property {function(Result['links'],Player):Skill} [backup] - 返回"视为"部分，将该返回内容给event.backup
 * @property {function(Result['links'],Player):string} [prompt] - 选择时弹出的提示
 * @property {function(GameEvent,Player):string[]} [chooseControl] - 在chooseButton类出牌阶段技能中调用chooseControl函数进行第一段选择
 */
export {};