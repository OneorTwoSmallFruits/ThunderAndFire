import { lib, game, ui, get, ai, _status } from "../../../../../noname.js";
import { Button, Card, Character, Client, Content,Control, Dialog, GameEvent, NodeWS, Player,VCard } from '../../../../../noname/library/element/index.js';
/**
 * 卡牌基础属性
 * @typedef {Object} CardBaseUIData
 * @property {string} [cardid] - 卡牌唯一id
 * @property {string} [name] - 卡牌名称
 * @property {string} [suit] - 卡牌花色
 * @property {number} [number] - 卡牌点数
 * @property {string | null | undefined} [nature] - 卡牌伤害属性
 * @property {Record<string, any>} [storage] - 卡牌的自定义存储数据
 * @property {string | string[]} [type] - 【过滤用】卡牌类型，用于某些方法过滤卡牌的额外结构
 * @property {string} [subtype] - 【过滤用】卡牌子类型
 * @property {string} [color] - 【过滤用】卡牌颜色
 * @property {boolean} [isCard] - 是否是视为牌<br><br>是本来的卡牌，则为true,作为视为牌则为false/undefined<br>在useCard使用时，作为视为牌，会把next.cards,设置为card.cards;
 * @property {string[]} [gaintag] - 卡牌标签列表
 * @property {Card[]} [cards] - 真实使用的卡牌（视为牌背后的实际卡牌）
 */
/**
 * 事件的结果
 * @typedef {Object} Result
 * @property {boolean} [bool] - 最终结果<br>大多代表该事件到达这一步骤过程中的结果；<br>一般用来标记当前事件是否按预定执行的，即执行成功<br><br>大部分事件间接接触game.check，一般最终结果不变，大多数是这种<br><br>其实主要是ok方法会有直接的bool，主要涉及game.check；
 * @property {Card[]} cards - 【choose系】记录返回当前事件操作过程中的卡牌
 * @property {Player[]} targets - 【choose系】记录返回当前事件操作过程中的目标
 * @property {Button[]} buttons - 【choose系】记录返回当前事件操作过程中的按钮
 * @property {any[]} links - 【choose系】记录buttons内所有button.link(即该按钮的类型，link的类型很多，参考按钮的item)
 * @property {string} control - 【control系】control操作面板的选中结果，即该按钮的link，即名字（直接control系列没有result.bool）
 * @property {number} index - 【control系】control的下标
 * @property {string} confirm - 【ok系】记录返回当前事件操作过程中，面板按钮的确定ok取消cancel
 * @property {string} skill - 【ok系】一般为触发的"视为"技能
 * @property {Card | CardBaseUIData} card - 【ok系】当前事件操作的"视为"牌，<br>当前有"视为"操作，该card参数特供给视为牌，不需要cards[0]获取视为牌 ；<br>判断是否为视为牌：card.isCard，false为视为牌
 * @property {Record<string, any>} cost_data - 技能或卡牌消耗过程中存储的自定义数据，内容依具体技能而定，可能是control/index/links/对象等任意类型
 * @property {any} [key] - 任意扩展属性
 */
/**
 * 技能content执行函数
 * @typedef {(event: GameEvent, trigger: GameEvent, player: Player) => Promise<any>} ContentFuncByAll
 * @typedef {Array<function(GameEvent, GameEvent, Player, Partial<Result>):Promise<any>>} ContentFuncsByAll
 * @typedef {function():void} OldContentFuncByAll
 */
/**
 * 范围选择器（固定长度为2的数字元组：[起始值, 结束值]）
 * @typedef {number[]} Select
 */
/**
 * 玩家存储数据
 * @typedef {Object.<string, any>} Pstorage
 */
/**
 * enable时机
 * @typedef {'chooseToUse' | 'chooseToRespond' | 'chooseCard'} EnableSignal1
 * @typedef {'phaseUse' | EnableSignal1 | EnableSignal1[]} EnableSignal
 */

/**
 * 技能标记内容配置
 * @typedef {Object} markIntro
 * @property {(dialog: Dialog, storage: Pstorage, player: Player, event: MouseEvent | TouchEvent | PointerEvent, skill: string)=> string | void} [mark] - 自定义mark弹窗的显示内容<br><br>参数dialog：弹窗对象；storage：存储数据；player：玩家；event：鼠标/触摸/指针事件；skill：技能名
 * @property {string|function(Pstorage,Player):string} [name] - 用于info.mark为"character"，添加，移除标记时，log显示的标记名（好像意义不大）
 * @property {string|function(Pstorage,Player):string} [name2] - 标记显示名称2
 * @property {string | ((storage: Pstorage, player: Player, skill: string) => string | void)} [content] - 标记显示内容<br><br>为cards时显示标记内的牌。<br><br>当标记显示内容是文本（预定义值）：<br><br>&emsp;"mark"：有（数）个标记；<br>&emsp;"card"：一张牌；<br>&emsp;"cards"：多张牌；<br>&emsp;"limited"：限定技，觉醒技专用；(若没设置，在info.limited为true时会默认设置这个)<br>&emsp;"time"：剩余发动次数；<br>&emsp;"turn"：剩余回合数；<br>&emsp;"cardCount"：牌数；<br>&emsp;"info"：技能描述；<br>&emsp;"character"：武将牌；<br>&emsp;"player"：一个玩家；<br>&emsp;"players"：多个玩家；<br><br>也可以只是一个描述文本；<br><br>在get.storageintro中使用，以上即为该方法的type，返回标记的描述内容<br><br>若info.mark为"character"，则一般为一个描述文本；<br><br>注：info.mark为true时，也可以使用文本描述，比较自由（按道理都可以，不过默认搭配而已）；<br><br>其中，文本可使用以下占位符：<br><br>&emsp;"#"：(this.storage[skill])获取对应的计数；<br>&emsp;"&"：get.cnNumber(this.storage[skill])获取对应的计数(需要使用到get.cnNumber来获取的数量)；<br>&emsp;"$"：get.translation(this.storage[skill])获取对应描述(一般是描述的角色名)<br><br>也可以是个自定义的方法
 * @property {number|function(Pstorage,Player):number|string|string} [markcount] - 标记数<br><br>主要在player.updateMark时使用，实际顶替this.storage[i+'_markcount']获取标记数
 * @property {boolean} [nocount] - 是否不启用技能标记计数
 * @property {((storage: Pstorage, player: Player) => void) | string | boolean} [onunmark] - 移除该标记时，在unmarkSkill执行<br><br>若值为字符串"throw"，该玩家缓存中该技能标记的为牌时，播放丢牌动画；<br><br>若是方法，则直接使用该回调方法处理。<br><br>注：该参数原本只在把整个标记移除时执行，后续可能自己扩展；
 */
/**
 * 时机触发配置
 * @typedef {Object} SkillTrigger
 * @property {string | string[]} [global] - 全场任意一名角色触发事件时（代表所有人）
 * @property {string | string[]} [player] - 玩家自己作为事件发起者时触发（需要是自己引发的事件）
 * @property {string | string[]} [target] - 你自己成为目标时
 * @property {string | string[]} [source] - 来源是你自己时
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
 * @property {(skill: string, player: Player, num: number)=> number} [sznLingyuNumber] - 修改此技能拥有者领域技的领域范围的初始值
 * @property {(skill: string, player: Player, num: number)=> number} [sznLingyuNumberResult] - 修改此技能拥有者领域技的领域范围的最终值
 * @property {(skill: string, player: Player, target: Player, result: Player[], bool: boolean)=> boolean} [playerInSznLingyu] - 令此技能拥有者是否在领域技拥有者的领域范围内生效：<br>skill, 领域技；player，此技能拥有者；target，领域技拥有者；result，原始领域范围玩家列表；bool，原始布尔值：此技能拥有是否在领域范围内。
 * @property {(player: Player, num: number)=> number} [yzlhDyingNumberResult] - 修改此技能拥有者濒死临界值的最终值
 * 
 * @property {function(Card, Player, string|undefined, boolean|"unchanged"):boolean|"unchanged"|void} [cardDiscardable] - 卡牌能否主动弃置
 * @property {function(Card|VCard|CardBaseUIData, Player, GameEvent|"forceEnable"|undefined, boolean|"unchanged"):boolean|"unchanged"|void} [cardEnabled] - 卡牌是否可用(卡牌能否被选择)<br>比cardEnabled2更弱一些<br><br>适用范围：player.canUse，lib.filter.cardEnabled，默认lib.filter.filterCard
 * @property {function(Card|VCard|CardBaseUIData, Player, GameEvent|"forceEnable"|undefined, boolean|"unchanged"):boolean|"unchanged"|void} [cardEnabled2] - 卡牌是否可用（适用范围基本可以视为所有情况下）<br><br>比cardEnable更弱一些<br><br>适用范围：event.backup中技能信息触发（viewAS），cardEnabled（优先于该mod的触发），cardRespondable（优先于该mod的触发），_save（优先于cardSavable的mod触发）中均触发
 * @property {function(Card, Player, Player, boolean|"unchanged"):boolean|"unchanged"|void} [cardGiftable] - 卡牌能否被赠与
 * @property {function(Card, Player, Player, boolean|"unchanged"):boolean|"unchanged"|void} [cardRecastable] - 卡牌能否被重铸
 * @property {function(Card|VCard, Player, number):boolean|number|void} [cardUsable] - 卡牌是否可用（改变卡牌的使用次数）<br><br>要与cardEnabled一起使用（目前看来两个效果一致）<br><br>参数card：牌；player：玩家；num：使用次数
 * @property {function(Card|VCard, Player, boolean|"unchanged"):boolean|"unchanged"|void} [cardRespondable] - 卡牌是否可以响应<br><br>要与cardEnabled一起使用（目前看来两个效果一致）
 * @property {function(Card|VCard|CardBaseUIData, Player, Player, boolean|"unchanged"):boolean|"unchanged"|void} [cardSavable] - 卡牌是否可以救人<br><br>要与cardEnabled一起使用（目前看来两个效果一致）<br><br>注：还是和cardEnabled不同，设置了该mod检测，只要是在_save，濒死求救阶段，都可以触发；<br><br>不过前提，可能还是要通过该阶段的cardEnabled的检测，目前还没确定，日后再做分析<br><br>适用范围：濒死阶段的filterCard<br><br>参数card：牌；player：玩家；taregt：当前处于濒死求救得玩家
 * @property {(from: Player, to: Player, current: number) => number | void} [globalTo] - 在全局的防御范围 （globalToYou其他玩家到你的距离）<br>注：防御距离就是要和别人的距离越远，所以，拉开距离需要增加；<br><br>参数from：表示其他玩家；to：表示技能的拥有者；current：当前的数值
 * @property {(from: Player, to: Player, current: number) => number | void} [globalFrom] - 在全局的进攻距离 （globalFormYou其他玩家远离你的距离）<br>注：进攻距离就是要和别人的距离越近，所以，要打到别人需要减少；<br><br>参数from：技能的拥有者；to：表示其他玩家；current：当前的距离
 * @property {(from: Player, to: Player, range: number) => number | void} [attackFrom] - 你对其他角色的攻击范围<br><br>参数from：技能的拥有者；to：自带到谁的攻击距离；range：当前的数值<br><br>注：和globalForm同理，减少距离，减少；
 * @property {(from: Player, to: Player, range: number) => number | void} [attackTo] - 其他角色对你的攻击距离<br><br>参数from：表示其他玩家；to：表示技能的拥有者；range：当前的数值<br><br>注：和globalTo同理，拉开距离，增加；
 * @property {function(Player, number):number|void} [maxCharge] - 蓄力值上限<br><br>参数player：玩家；max：当前上限
 * @property {function(Player, number):number|void} [maxHandcard] - 手牌上限
 * @property {function(Card|VCard|CardBaseUIData, Player, Select):void} [selectTarget] - 选择的目标范围,直接对range进行修改即可，无需返回值。
 * @property {function(Card|VCard|CardBaseUIData, Player, Player, boolean|"unchanged"):boolean|"unchanged"|void} [playerEnabled] - 【表示能否成为你的目标，返回true表示必须是你的目标，false不能成为你的目标】<br><br>参数card：牌；player：源玩家（使用牌的角色）；target：目标玩家
 * @property {function(Card|VCard|CardBaseUIData, Player, Player, boolean|"unchanged"):boolean|"unchanged"|void} [targetEnabled] - 【表示你能否成为其他角色的目标】<br><br>参数card：牌；player：使用牌的角色；target：玩家
 * @property {(card: Card | VCard | CardBaseUIData, player: Player, target: Player, result: boolean | "unchanged")=> boolean | "unchanged" | void} [targetInRange] - 可以指定任意（范围内）目标<br><br>参数card：牌；player：玩家(使用牌的角色)；target：目标<br><br>@return 返回bool值可以不接受，范围检测，使用返回的结果；返回number，即计算距离是增加该距离；不返回，默认正常的范围检测
 * @property {function(Card, Player, boolean):boolean|void} [ignoredHandcard] - 弃牌阶段时，忽略弃置的手牌<br><br>参数card：牌；player：玩家
 * @property {(card: Card | VCard, player: Player, target: Player, eventName: string | undefined, result: boolean | "unchanged")=> boolean | "unchanged" | void} [canBeDiscarded] - 表示自己牌能否被别人弃置
 * @property {(card: Card, player: Player, target: Player, eventName: string | undefined, reslut: boolean | "unchanged")=> boolean | "unchanged" | void} [canBeGained] - 自己的牌能否被别人获得<br>装备区的牌能否被移动到其他角色装备区内<br><br>（注：第五参数为reslut）
 * @property {function(Card|VCard, Player, boolean|"unchanged"):boolean|"unchanged"|void} [canBeReplaced] - 往往用于装备牌，能否被顶替
 * @property {function(Card, string):string|void} [suit] - 改变花色<br>用于get.suit
 * @property {function(Player, Result):Result|void} [judge] - 改变最终的判定结果<br><br>参数player：玩家；result：判定结果
 * @property {(card: Card, player: Player, target: Player, result: boolean | "unchanged")=> boolean | "unchanged" | void} [wuxieJudgeEnabled] - 是否能在判定阶段使用无懈<br><br>（注：第四参数为reslut）
 * @property {(card: Card, player: Player, target: Player, result: boolean | "unchanged")=> boolean | "unchanged" | void} [wuxieJudgeRespondable] - 是否能在判定阶段响应无懈
 * @property {(card: Card, player: Player, target: Player, result: boolean | "unchanged")=> boolean | "unchanged" | void} [wuxieEnabled] - 是否能使用无懈
 * @property {(card: Card, player: Player, target: Player, result: boolean | "unchanged")=> boolean | "unchanged" | void} [wuxieRespondable] - 是否能响应无懈
 * @property {function(Card, Player, string):string|void} [cardname] - 改变卡牌名字<br>用于get.name
 * @property {function(Card, Player, string):string|void|boolean} [cardnature] - 改变卡牌伤害属性<br>用于get.nature
 * @property {function(Card, Player, number):number|void} [cardnumber] - 改变卡牌的点数<br>用于get.number
 * @property {function(Card, Player, string):string|void} [cardsuit] - 改变最终花色<br>用于get.suit
 * @property {function(Card|VCard|CardBaseUIData, Player, Player, boolean):boolean|void} [cardUsableTarget] - 对特定角色使用牌的次数限制（用于优化【对特定角色使用牌无次数限制】的机制）【v1.9.105】
 * @property {function(Player, Card, number):number|void} [aiValue] - 用于get.value，对最后得返回value结果做处理
 * @property {function(Player, Card, number):number|void} [aiOrder] - 用于get.order，对最后得返回order结果做处理
 * @property {(from: Player, to: Player, current: boolean) => boolean | void} [inRange] - 其他角色（to）是否在玩家（from）攻击范围内<br><br>参数from：指代技能的拥有者；to：表示其他迭代玩家
 * @property {(from: Player, to: Player, current: boolean) => boolean | void} [inRangeOf] - 玩家（to）是否在其他角色（from）的攻击范围内<br><br>参数from：表示其他人，迭代玩家；to：表示技能拥有者，即自己
 * @property {function(Player, number):number|void} [maxHandcardBase] - 用于手牌上限的判断，最先生效，主要用于改变手牌上限基数
 * @property {function(Player, number):number|void} [maxHandcardFinal] - 用于手牌上限的判断，最后生效，主要用于实现固定手牌上限
 * @property {function(Player, Card, number):number|void} [aiUseful] - 用于get.useful，对最后得返回useful结果做处理
 * @property {function(Player, number):number|void} [attackRange] - 玩家的攻击范围<br><br>参数player：玩家；num：当前的数值
 * @property {function(Player, number):number|void} [attackRangeBase] - 玩家的攻击范围的基数<br><br>参数player：玩家；num：当前的数值
 * @property {function(Player, number):number|void} [attackRangeFinal] - 玩家的攻击范围的最终数值<br><br>参数player：玩家；num：当前的数值
 * @property {function(Player, number):number|void} [chessMove] - 战棋移动距离
 */
/**
 * 技能接口
 * @typedef {Object} Skill
 * @property {((skill: string, player: Player)=> number | boolean) | boolean | number} [sznLingyuSkill] - 十周年领域技设定
 * @property {function(string, Player):boolean} [skillBlocker] - blocker，封印类相关
 * @property {function(string, Player):boolean} [disSkillAfter] - 在player.disableSkill、player.addSkillBlocker、player.removeSkill、player.die后执行。
 * @property {string | string[]} [yzlhViewAs] - 转化牌的技能可以在禁卡的时候，使用本扩展的衍生卡牌。
 * @property {string[]} [changeGroup] - 势力转换技的势力数组，开局默认第一个势力
 * @property {string[]} [changeSkins] - 势力转换技切换皮肤的皮肤id列表
 * 
 * @property {boolean} [deadTarget] - 【主动技中使用】能否选择死亡的玩家
 * @property {boolean} [chessForceAll] - 【主动技中使用】能否在战棋/塔防模式中无视距离上限选择玩家
 * @property {boolean} [includeOut] - 【主动技中使用】能否选择离场的玩家，例如调虎离山等
 * @property {string} [name] - 技能按钮名字，不写则默认为此技能的翻译（可认为为该技能用于显示的翻译名）
 * @property {string} [inherit] - 继承，比较特殊的属性，继承当前技能没有的，而inherit继承技能中有的属性；其中"audio"属性，尽可能直接继承赋值为inherit的名字；同时，对应的翻译会覆盖成继承技能的翻译
 * @property {number|string|boolean|[string,number]} [audio] - 配音配置
 * @property {string[]} [audioname] - 指定武将名的音频
 * @property {Record<string,string>} [audioname2] - 添加audioname2机制，用于重定向特定角色的语音到特定技能，其key值为人物的name
 * @property {boolean} [forceaudio] - 强制播放音频
 * @property {SkillTrigger} [trigger] - 触发的时机，一般用于触发技能（被动技能）。注：主动触发enable，是没有event._trigger；有trigger，就表示这是一个触发技能，触发技能必须要有触发内容"content"，没有会引发报错
 * @property {SkillHookTrigger} [hookTrigger] - 为true时，将该技能加入到_hookTrigger
 * @property {number} [priority] - 同时机技能发动的优先度
 * @property {boolean} [silent] - 强行触发技能标记，并且不提示
 * @property {boolean} [direct] - 使用content接管整个skill发动流程
 * @property {boolean|string|function(GameEvent,Player):number|boolean} [frequent] - 此技能是否可以被设置为自动发动（不询问）。若该属性值是"check"，则调用当前技能得check方法检测
 * @property {string[]} [subfrequent] - 此技能是否可以被设置为自动发动2，可以细分当前技能强制发动选项
 * @property {boolean|number|function(GameEvent,Player):number} [autodelay] - 自动延迟的时间，可以影响技能触发响应时间
 * @property {boolean} [firstDo] - 第一时刻执行？（将发动顺序前置到列表前）
 * @property {boolean} [lastDo] - 最后一刻做？（将发动顺序置于列表后方）
 * @property {boolean} [forced] - 此技能是否能固定触发（即自动发动）。true为固定触发（可视为一种锁定技的，锁定技实质是mod里的技能）。【核心】作为game.check检测用的标准属性之一
 * @property {boolean} [forceDie] - 死亡后是否可以发动技能
 * @property {boolean|string} [popup] - 是否触发技能发动(logSkill)。若为false，发动技能将不会自动在武将牌上弹出技能发动文本；若为字符串，则在触发技能时，使用player.popup弹出该提示文本
 * @property {boolean} [nopop] - 获得此技能后武将信息栏将不会显示此技能描述，一般用于有技能描述但不属于"主技能"的技能
 * @property {function(GameEvent,Player):void} [oncancel] - 取消触发后的处理
 * @property {ContentFuncByAll|OldContentFuncByAll} [precontent] - 在content之前执行
 * @property {ContentFuncByAll|OldContentFuncByAll} [contentBefore] - 在content之前触发内容
 * @property {ContentFuncByAll|OldContentFuncByAll} [content] - 触发内容（技能内容）。作为被动触发技能：在createTrigger，step3中创建当前技能的事件；作为主动触发技能：在useSkill中创建当前技能的事件，分步执行(通过step x分割开执行逻辑步骤)
 * @property {ContentFuncByAll|OldContentFuncByAll} [contentAfter] - 在content之后触发内容
 * @property {function(Player,string):void} [init] - 获得技能时发动，初始化技能
 * @property {function(Player,string):void} [init2] - 添加技能时，初始化技能信息，在addSkill中调用，每次添加都会执行
 * @property {boolean} [ondisable] - 在执行player.disableSkill丧失技能时，若该属性为true，则执行技能的onremove
 * @property {((player: Player, type: string) => void) | string | string[] | boolean} [onremove] - 失去技能时发动。当值为string时："storage"删除storage缓存；"discard"丢牌动画后移除；"lose"和discard差不多，不过不播丢牌动画；当值为true时，直接移除player.storage[skill]
 * @property {boolean} [keepSkill] - 是否持续的附加技能，在removeSkill中使用
 * @property {string[]} [forbid] - 指定该技能在哪些模式下禁用。在指定模式被禁用的技能，会被设置成空对象，并且"技能_info"的描述变成"此模式下不可用"
 * @property {string[]} [mode] - 与forbid相反，只能在指定玩法模式下才能被使用，其他逻辑一致
 * @property {function(string):boolean} [available] - 当前模式下是否能使用，返回false则不能使用，其实和forbid逻辑一致
 * @property {string|string[]} [group] - 技能组，拥有这个技能时相当于拥有技能组内的技能。特殊技能标签"undist"：不计入距离的计算且不能使用牌且不是牌的合法目标
 * @property {Record<string,Skill>} [subSkill] - 子技能，你不会拥有写在这里面的技能，可以调用，可以用技能组联系起来。子技能名字："主技能_子技能"，翻译为主技能翻译
 * @property {string|string[]} [global] - 全局技能，你拥有此技能时，所有角色拥有此技能（global的值为技能名）。注：无论是否拥有此技能，此技能都为全局技能写法：技能名前 + _
 * @property {boolean} [globalSilent] - 强行设置global技能
 * @property {number|function(string,Player):number} [usable] - 每回合限制使用次数。enable类技能触发后，添加到玩家stat.skill属性中；trigger类技能触发后，计数记录在player.storage.counttrigger中
 * @property {number} [round] - 每一轮的使用次数。设置了该属性，会创建一个"技能名_roundcount"技能，将其加入group（技能组）中
 * @property {string} [roundtext] - 用于"技能名_roundcount"技能中，当前技能不可使用时，"n轮后"xxx，中xxx的部分显示（即后面部分）
 * @property {function(Record<string,any>,Player):string} [addintro] - 增加显示的信息，这部分时增加，"n轮后"前面部分
 * @property {number|boolean} [delay] - 延迟的时间
 * @property {boolean|function(string,Player):boolean} [locked] - 锁定技，是否可以被"封印"（内置技能"fengyin"）的技能。若取值false，则get.is.locked，直接返回就false了
 * @property {boolean} [alter] - 是否是旧版技能，值为true，添加到lib.config.vintageSkills中，可以实现新/旧版技能切换，如果该为true，则"原翻译名_alter"即作为当前的翻译
 * @property {Mod} [mod] - mod技能的设置，如果有，技能视为锁定技
 * @property {boolean} [limited] - 限定技（标记）。该标记为true时，若没有设置以下内容，则会自动设置：mark设置为true；intro.content设置为"limited"；skillAnimation设置为true；init设置为初始化玩家缓存的该技能名标记为false
 * @property {boolean|string} [skillAnimation] - 是否开启觉醒动画，实际是指技能动画。字符串时取值：epic，legend
 * @property {boolean} [textAnimation] - 是否只显示文字特效
 * @property {string} [animationStr] - 动画文字(可用于觉醒文字)
 * @property {string} [animationColor] - 动画文字颜色(觉醒文字颜色)
 * @property {boolean} [juexingji] - 觉醒技标记
 * @property {boolean|string} [mark] - 获得技能时是否显示此标记。常量值："card","cards","image","character"，表示标记显示的特殊形式（UI上）
 * @property {string} [marktext] - 标记显示文本，一般为一个字
 * @property {markIntro} [intro] - 标记显示内容（详细配置见 markIntro typedef）
 * @property {boolean} [zhuSkill] - 是否为主公技，true时，将这个技能设置为主公技
 * @property {string} [groupSkill] - 是否为势力技，请填写对应势力
 * @property {string} [initGroup] - 是否影响登场势力，请填写对应势力
 * @property {string|boolean} [seatRelated] - 是否与座位号/交换座次相关（若为字符串'changeSeat'则表示与交换座次相关）。必须要用到座位号的技能都应有此标签
 * @property {boolean} [shaRelated] - 是否与【杀】相关，用于DIY张绣〖百鸣〗检测。@deprecated 类似的判断请按照神典韦的"判断技能描述是否含有牌名【杀】"进行
 * @property {boolean} [changeSeat] - 是否会交换/变更座次。@deprecated 与此相关的判断请改为使用seatRelated:'changeSeat'
 * @property {boolean} [preHidden] - 是否为预亮技能，用于国战模式。有此标签可在暗置状态选择激活此技能，在技能对应触发时机系统将会询问是否发动技能
 * @property {EnableSignal} [enable] - 可使用的阶段，一般用于主动技能。常用的阶段：phaseUse（出牌阶段使用）；chooseToRespond（用以响应）；chooseToUse（常用于"濒死使用"/打出使用）
 * @property {boolean} [popname] - 是否显示弹出该技能使用卡牌的文字。useCard中使用，若为true的话，则执行player.popup
 * @property {string|CardBaseUIData|function(Card[],Player):string|VCard|CardBaseUIData|null} [viewAs] - (视为)目标卡牌，一般用于视为技能。【v1.9.102】扩展：可以使用函数式viewAs
 * @property {function(Player):boolean|void} [viewAsFilter] - 视为技按钮出现条件（即发动条件）
 * @property {function(Result,Player):void} [onuse] - 使用视为牌时触发内容。result.cards是视为前的牌。注：实际是useResult，若当前处理的是技能，则先触发这个
 * @property {ChooseButtonConfigData} [chooseButton] - 选择按钮（牌），常用于视为技需要实现复杂的功能选项时使用
 * @property {string} [sourceSkill] - 源技能，用于记录执行backup的技能名（动态生成的，非配置）
 * @property {boolean|ContentFuncByAll|OldContentFuncByAll} [discard] - 是否弃牌。在useSkill中调用，选择牌发动技能后，被选择的牌都要弃置。取值false（因为undefined != false结果为true，故默认不填和true效果一致）
 * @property {boolean} [lose] - 是否失去牌（是否调用player.lose）。取值为false
 * @property {string|function(Card[],Player,Player[]):string|void} [prepare] - 不弃牌，准备用这些牌来干什么（用于播放动画）。其字符串枚举有：give，give2，throw，throw2
 * @property {ContentFuncByAll|OldContentFuncByAll|OldContentFuncByAll[]} [onLose] - 在lose事件中使用，触发执行"lose_卡牌名"事件的content
 * @property {function(Card,Player):boolean} [filterLose] - 在lose事件中使用，必须要失去的卡牌为"equips"（装备牌），有onLose才生效
 * @property {boolean} [loseDelay] - 在lose事件中使用，取值为true，作用貌似强制延迟弃牌动画处理
 * @property {boolean} [losetrigger] - 是否触发lose失去牌阶段。取值false则跳过该触发（均仅在discard为false且lose不为false时有效）
 * @property {boolean} [visible] - 让角色失去卡牌的过程中强制视为正面朝上失去（losetrigger不为false时生效）
 * @property {string} [loseTo] - 指定失去特殊区卡牌的去向 (即设置卡牌的position)。取值："special","discardPile","cardPile","ordering"
 * @property {boolean} [toStorage] - 需要失去的牌的区域ui.special，设置lose事件的toStorage为true，失去的牌到牌记录到自己的storage中
 * @property {boolean} [insert] - 用于将失去的牌置于某个区域的顶端；【v1.9.108.6】
 * @property {function(Result,Player):void} [prerespond] - 技能响应前处理(非联机时，不在线时处理，估计时用于自动响应)。在chooseToRespond中使用
 * @property {function(GameEvent,Player):void} [onrespond] - 技能响应(可直接使用技能来响应，在这里进行响应的处理)。在respond中使用
 * @property {(event: GameEvent, player: Player, name?: string, indexedData?: any)=>boolean | void | null} [filter] - 过滤发动条件，返回true则可以发动此技能。主要在filterTrigger,game.check中处理,返回false则不处理（可以不设置该配置，相当于默认true结果）
 * @property {string|string[]|function(Player):string} [targetprompt] - 选择的目标武将牌上出现什么字。如果是数组第几元素对应第几个目标；如果是方法，则直接根据入参target，判断返回的文本
 * @property {boolean|number} [multitarget] - 是否每个目标都结算一次(多个目标)。true为可选择多名目标
 * @property {string|{color:number[]}|boolean} [line] - 指向线的颜色枚举：fire（橙红色FF9244），thunder（浅蓝色8DD8FF），green（青色8DFFD8）
 * @property {boolean} [multiline] - 是否显示多条指引线
 * @property {function(GameEvent):void} [onChooseToUse] - 选中该技能使用时,进行处理。在chooseToUse的content中调用
 * @property {function(Player):Card[]} [onCompare] - 改变拼点用的牌。在chooseToCompare和chooseToCompareMultiple，step2中使用
 * @property {function(GameEvent):void} [onChooseToRespond] - 在chooseToRespond时使用，前置执行当前chooseToRespond事件player所有的技能该接口；【v1.9.106】
 * @property {number|Select|function():number|Select} [selectCard] - 需要选择多少张牌才能发动。-1时，选择所有牌,否则就是指定数量的牌；数组时就是选择牌数的区间
 * @property {number|Select|function():number|Select} [selectTarget] - 需要选择多少个目标才能发动。为-1时，选择全部人；为数组时，这个数组就是选择目标数的区间
 * @property {boolean|CardBaseUIData|((card: Card, player: Player, event: GameEvent|undefined) => boolean)} [filterCard] - 选择的牌需要满足的条件。可以使用键值对的简便写法，也可以使用函数返回值（推荐），直接填true则优先过滤可使用的卡牌
 * @property {boolean} [ignoreMod] - 是否使用mod检测（取值true）。在event.backup使用，当info.viewAs有值的时候（即该技能为视为技），不设置filterCard时默认设置一个cardEnabled2的mod检测
 * @property {((card: Card, player: Player, target: Player) => boolean) | boolean} [filterTarget] - 选择的目标需要满足的条件
 * @property {string} [position] - 指定位置：'h'：手牌区, 'e'：装备区, 'j'：判定区
 * @property {string|function(GameEvent,Player):string} [prompt] - 选择时弹出的提示。注：即触发技能/主动发动技能的提示描述信息
 * @property {string|function(GameEvent,Player):string|boolean} [prompt2] - 二次提示。主要在createTrigger，step1中设置event.prompt2。若是boolean类型false，则不显示prompt2，默认使用翻译中技能的info描述
 * @property {function(GameEvent,Player):string} [promptfunc] - 在ui.click.skill中使用，若当前event.skillDialog不存在，可以用该方法生成的文本的dialog作为skillDialog
 * @property {boolean} [longprompt] - 表示这次描述非常长(涉及用了h5文本)，设置为true，重新执行ui.update()，设置skillDialog.forcebutton为true
 * @property {function(Button,Player):boolean} [filterButton] - 过滤不可选择按钮
 * @property {number|Select|function():number|Select} [selectButton] - 按钮的可选数量，大多数情况下，默认1
 * @property {boolean} [complexSelect] - 复合选择
 * @property {boolean} [complexCard] - 复合选牌：即每选完一次牌后，都会重新下一次对所有牌的过滤
 * @property {boolean} [complexTarget] - 复合选目标
 * @property {boolean} [allowChooseAll] - 是否允许主动技能选牌时可以使用全选/反选按钮，仅在没有complexCard和complexSelect的情况下生效
 * @property {(card:Card)=>number|boolean|void} [ai1] - 一般作为chooseCard相关ai
 * @property {(target:Player)=>number|boolean|void} [ai2] - 一般作为chooseTarget相关ai
 * @property {function(Player,string):boolean|void} [hiddenCard] - 是否检测隐藏的卡牌。使用范围：player.hasUsableCard，player.hasWuxie。常用：让系统知道玩家"有无懈"
 * @property {function(Player,string|any[]):void} [video] - 录像相关，game.videoContent.skill中相关
 * @property {function(Player):void} [process] - 处理方法
 * @property {boolean} [unique] - 唯一，在skillintro中使用（左慈不能化身）。注：该技能是否为特殊技能，即左慈化身能否获取等等
 * @property {boolean} [temp] - 临时技能，在die死亡时，会被移除
 * @property {boolean} [sub] - 子技能标签，在subSkill的技能中，会默认标记该属性为true
 * @property {boolean} [fixed] - 固有技，不能被removeSkill移除
 * @property {boolean} [vanish] - 一次性技能，在resetSkills时，直接移除该技能
 * @property {boolean} [charlotte] - 异能技标签，同时也作为状态技的标签。不会受"fengyin"，"baiban"等技能移除，不会被【化身】之类的技能获得、删除
 * @property {boolean} [superCharlotte] - 在clearSkills中使用,标记此标记，永远不会被该方法删除
 * @property {boolean} [gainable] - 作用不明，并没有什么用，与ui相关，在skillintro中使用,值为true
 * @property {boolean} [thundertext] - 在nodeintro中使用，添加classname:thundertext,值为true
 * @property {function(Player):void} [clickable] - 设置nodeintro的点击事件
 * @property {function(Player):boolean} [clickableFilter] - 过滤点击，过滤弹出面板是否能点击
 * @property {string|function(Player,string):string} [duplicatePrefix] - 设置技能重复时此技能的前缀
 * @property {boolean} [nobracket] - 技能名不带【】括号
 * @property {boolean} [logv] - 是否在历史日志中显示，取值为false不显示
 * @property {boolean|string} [log] - 显示场上日志中显示。在useSkill时，若值为"notarget"，则不显示出对所有"对..."目标相关描述的日志；在useCard时，若该设置为false，则不执行player.logSkill
 * @property {string|function(GameEvent?,Player?,string?,any?):string|Player|Player[]|null|undefined} [logTarget] - 目标日志。若是字符串则配置trigger事件的玩家元素，若是方法则直接返回文本或玩家
 * @property {boolean} [logLine] - 是否通过logTarget显示触发者的目标日志。取值false，不使用logTarget，显示logSkill
 * @property {string} [description] - 内容描述，在addCard时，设置"技能名_info"的翻译。若为subSkill子技能，则设置"技能名_子技能名_info"的翻译
 * @property {string[]|string} [derivation] - 来源：若该来源技能不存在，则当前技能会被移除
 * @property {boolean} [forceLoad] - 强制加载该card配置，例如一些原本不用于contect模式得卡，设置该值可强制加载
 * @property {SkillAI} [ai] - ai的详细配置
 * @property {SkillUI} [ui] - ui的详细配置
 * @property {((card: Card) => number|boolean|void) | ((event: GameEvent, player: Player, triggername?: string, indexedData?: any) => number|boolean|void) | (() => number|boolean|void)} [check] - ai用于检测的方法。基本ai.basic使用：ai如何选牌、选按钮、选玩家；在触发createTrigger中使用时：技能过滤触发条件（info.frequent=='check'时），或者告诉ai是否发动此技能（返回true则发动）
 * @property {boolean} [equipSkill] - 装备技能
 * @property {boolean} [cardSkill] - 卡牌技能
 * @property {boolean} [ruleSkill] - 规则技能
 * @property {'number'|boolean|function(Player,string):any} [zhuanhuanji] - 转换技
 * @property {((skill: string, player: Player) => string[])} [categories] - 手动设置技能的标签
 * @property {function(GameEvent,GameEvent,Player):Promise<any>} [cost] - 将技能的cost选择和content执行分离，从而回避原本的含糊不清的情况。v1.10.11新增，使用例见张辽【突袭】
 * @property {ContentFuncByAll|OldContentFuncByAll} [callback] - 为技能配置一个自定义在事件中处理的回调事件。用于以下场合：judge，chooseToCompareMultiple，chooseToCompare。新版本的judge事件中可以通过设置callback事件 在judgeEnd和judgeAfter时机之前对判定牌进行操作
 * @property {function(GameEvent,Player,string):number|Iterable<any>} [getIndex] - 用于"按点卖血"类技能和"同时机多个目标分别结算"的技能。v1.10.11新增，用例见郭嘉【遗计】。如果返回值为数组或任意可遍历对象，则会分别结算每个目标
 * @property {boolean} [persevereSkill] - 持恒技
 * @property {boolean} [transformSkill] - 变身技
 * @property {boolean} [manualConfirm] - 设置手动确认，为true时必须手动确认
 * @property {(result: { card: Card, name: string, number: number,
 *   suit: 'spade'|'heart'|'diamond'|'club'|'none'|undefined,
 *   color: 'red'|'black'|undefined, node: Node, judge?: number, bool?: boolean|null }) => number} [judge]
 *   - 延时锦囊牌判定函数；返回正数判定为真、负数为假、0 为中性。
 * @property {(result: { card: Card, name: string, number: number,
 *   suit: 'spade'|'heart'|'diamond'|'club'|'none'|undefined,
 *   color: 'red'|'black'|undefined, node: Node, judge?: number, bool?: boolean|null }) => boolean} [judge2]
 *   - 延时锦囊牌的最终结果。返回布尔值，true为判定成功，false为失败
 * @property {(event: GameEvent, trigger: GameEvent|undefined, player: Player, result: {
 *   card: Card,
 *   name: string,
 *   number: number,
 *   suit: 'spade'|'heart'|'diamond'|'club'|'none'|undefined,
 *   color: 'red'|'black'|undefined,
 *   node: Node,
 *   judge: number,
 *   bool: boolean|null
 * })=>void} [effect] - 延时锦囊牌的效果内容，判定完成后执行，用 result.bool 判断是否结算效果
 * @property {(event: GameEvent, trigger: GameEvent, player: Player)=>void} [cancel] -延时锦囊牌的判定被取消（event.cancelled 且非 direct）时执行；
 */
/**
 * ai的配置信息
 * @typedef {Object} SkillAI
 * @property {(card: Card, player: Player, target: Player, skill: string)=>boolean} [shownPlayerCard] - 场上其他角色手牌是否被自己可见：player代表此标签拥有者
 * @property {(card: Card, player: Player, target: Player, skill: string)=>boolean} [shownTargetCard] - 自己的手牌是否被场上其他角色可见；player代表此标签拥有者
 * @property {string[]|string|((skill: string, player: Player)=>string|string[])} [disPhase] - 令自身直接移除六大阶段中的某些阶段；phaseList = ['phaseZhunbei', 'phaseJudge', 'phaseDraw', 'phaseUse', 'phaseDiscard', 'phaseJieshu'];
 * @property {number|(skill: string, player: Player)=>number} [dyingNum] - ；令自身濒死临界值设定为谋个数值，该数值为设定初始值。规则：濒死临界值小于玩家的最大体力值上限，无下限。
 * @property {Skill} [changeCards] - ；(简化高达绝境写法)
 * @property {(skill: string, event: GameEvent, player: Player)=>void} [updateCards] ；(更新手牌)
 * @property {(skill: string, event: GameEvent, player: Player, result: {card: Card, fakeCard: Card, tags: string[], target: Player|undefined})=>void} [useFakeCard] ；(使用或打出拷贝牌的回调，必须有updateCards属性才执行)
 * @property {number|(skill: string, player: Player)=>number} [setMaxHp] - ；(简化固定最大生命值设定)
 * @property {number|(skill: string, player: Player)=>number} [setHp] - ；(简化体力值无法超过谋个数值)
 * @property {boolean|string[]|string|(skill: string, player: Player)=> boolean|string[]|string} [skipList] - 令玩家某些阶段无法被跳过，有全局AI策略不用在技能上重复写。phaseList = ['phaseZhunbei', 'phaseJudge', 'phaseDraw', 'phaseUse', 'phaseDiscard', 'phaseJieshu'];
 * @property {(player: Player, target: Player, card: Card|VCard|CardBaseUIData, map: {
 *   event: GameEvent,          // 触发伤害的事件对象
 *   baseDamage: number,        // 基础伤害值
 *   effect: number,            // 此牌站在你的角度对你的收益
 *   getCanRespondBool: boolean | undefined,// 获取除此属性闪外的其他可响应的卡牌。|若放到技能上面没有此属性
 *   natureShanCards: Card[]|VCard[], // 当前可用的属性闪（雷闪/火闪/冰闪）
 *   canRespondCards: Card[]|VCard[], // 除属性闪外其他可响应的卡牌
 *   basicAI: (name:'TAF_leishan'|'TAF_huoshan'|'TAF_bingshan') => number | undefined  // 各属性闪的基础AI评分函数/卡牌无此项
 * }) => number | void} [natureShan]  - 属性闪AI决策函数，返回值大于0表示使用该闪，无返回值则走默认AI逻辑
 * 
 * @property {boolean} [noTurnover] - 不可被翻面，其实是不可被翻至背面。 - 银竹离火扩展已添加对应功能。
 * @property {boolean} [noLink] - 不能被横置- 银竹离火扩展已添加对应功能。
 * @property {boolean} [isLink] - 始终处于横置 - 银竹离火扩展已添加对应功能。
 * @property {boolean} [nofire] - 不会受到火焰伤害 - 银竹离火扩展已添加对应功能。
 * @property {boolean} [nothunder] - 不会受到雷电伤害 - 银竹离火扩展已添加对应功能。
 * @property {boolean} [noice] - 不会受到冰属性伤害 - 银竹离火扩展已添加对应功能。
 * @property {boolean} [nonature] - 不会受到属性伤害 - 银竹离火扩展已添加对应功能。
 * @property {boolean} [nodamage] - 不会受到伤害 - 银竹离火扩展已添加对应功能。
 * @property {boolean} [noTrickDamage] - 免疫锦囊伤害 - 银竹离火扩展已添加对应功能。
 * @property {boolean} [noTrickTarget] - 你使用锦囊牌对其他角色无效。
 * @property {boolean} [noTrickPlayer] - 你使用锦囊牌对自己无效。
 * 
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

 * @property {boolean} [usedu] - 使用毒会有收益
 * @property {boolean} [nodu] - 不受毒影响
 * @property {boolean} [notrick] - 免疫锦囊伤害（暂定）
 * @property {boolean} [notricksource] - 无效化（暂定，参考无言徐庶）自己使用的锦囊
 * @property {boolean|"use"|"respond"} [useSha] - 【杀】能用则用，即使数量不够
 * @property {boolean|"use"|"respond"} [noSha] - 不用【杀】，即使挨打要濒死
 * @property {boolean} [freeSha] - 无消耗的【杀】，如通过〖傲才〗等白嫖的【杀】。有此标签时，即使【杀】不足人机也会尝试打出
 * @property {boolean|"use"|"respond"} [useShan] - 【闪】能用则用，即使数量不够
 * @property {boolean|"use"|"respond"} [noShan] - 不用【闪】，即使挨打要濒死
 * @property {boolean} [freeShan] - 无消耗的【闪】，如通过【八卦阵】、〖傲才〗等白嫖的【闪】。有此标签时，即使【闪】不足人机也会尝试打出
 * @property {boolean} [nogain] - 此时让技能持有者获得牌没有收益，如〖自书〗
 * @property {boolean} [nolose] - 此时让技能持有者失去牌没有收益，如〖屯田〗
 * @property {boolean} [nodiscard] - 此时让技能持有者弃置牌没有收益，如〖屯田〗
 * @property {boolean} [guanxing] - 是否是观星类技能。目前主要用于延时锦囊的无懈AI；若有此标签且没有"guanxing_fail"技能，人机（队友）将不会对你判定区的延时锦囊使用【无懈可击】
 * @property {boolean} [playernowuxie] - 玩家不响应无懈
 * @property {boolean} [jiuOther] - 【响应酒】当你需要使用"酒"时，标记技能可响应
 * @property {boolean} [filterDamage] - 【伤害减免】当你收到伤害时，伤害会减免
 * @property {boolean} [fireAttack] - 此技能能在不使用火属性伤害牌的情况下造成火属性伤害
 * @property {boolean} [viewHandcard] - 【v1.9.102】用于观看其他角色的手牌，令其他角色的手牌对自己可见；只需令自己拥有viewHandcard的技能标签即可，通过调整skillTagFilter即可实现对特定角色的手牌可见。例：ai:{viewHandcard:true,skillTagFilter:function(player,tag,arg){if(player==arg)return false;}} 可看见除自己外所有人的手牌
 * @property {boolean} [ignoreSkill] - 是否忽略技能检测，用于get.effect，处理target时，检测是否处理target的result
 * @property {number|(card:string|Card|VCard|CardBaseUIData, player:Player) => number} [order] - ai发动技能的优先度 【也用于卡牌的优先度】；要具体比什么先发动，可以使用函数返回结果
 * @property {number} [expose] - 发动技能时身份暴露度（0~1，相当于概率），用于帮助AI判断身份；AI中未写expose其他AI将会无法判断其身份
 * @property {number|function(Player,Player):number|void} [threaten] - 嘲讽值：嘲讽值越大的角色越容易遭受到敌方的攻击，默认为1，一般在0~4中取值即可（缔盟threaten值为3）
 * @property {Object} [effect] - 效果：影响ai出牌等，效果值为正代表正效果，反之为负效果。ai里面的effect是上帝视角，target不代表目标角色，player也不代表拥有此技能的玩家本身，因为effect是写给别的AI看的，所以target代表玩家本身，player代表其他人（可以是正在犹豫是否要杀你的任何一位玩家）。返回值可有3种形式：1.一个数a,对目标总的收益为a*n；2.长度为2的数组[a,b],对目标的总收益为a*n+b；3.长度为4的数组[a,b,c,d],对目标的总收益为a*n+b,对使用者的总收益为c*n'+d。示例：防止火焰伤害 return 0；防止并摸1牌 return [0,1]；防止并令使用者弃1牌 return [0,0,1,-1]
 * @property {(card:string|Card|VCard|CardBaseUIData, player:Player, target:Player, result:number, linking:boolean|Record<string, any>)=>"zeroplayer"|"zerotarget"|"zeroplayertarget"|number|number[]|void|boolean} [effect.player] - 返回你作为使用者时，对目标（对被使用者的影响）的修正。result1参数即当前ai.result.player的结果。返回字符串可指定最终收益置0：zeroplayer(使用者)/zerotarget(目标)/zeroplayertarget(双方)。返回数组[a,b,c,d]：对被使用者a*result+b 对使用者c*result+d
 * @property {(card:string|Card|VCard|CardBaseUIData, player:Player, target:Player, result:number,  linking:boolean|Record<string, any>)=>"zeroplayer"|"zerotarget"|"zeroplayertarget"|number|number[]|boolean|void} [effect.target] - 你作为目标时，即你成为牌的目标时，返回的是对被使用者的影响（对你的影响）。result2参数即当前ai.result.target的结果。返回字符串可指定最终收益置0：zeroplayer(使用者)/zerotarget(目标)/zeroplayertarget(双方)。返回数组[a,b,c,d]：对被使用者a*result+b 对使用者c*result+d
 * @property {Object} [result] - 收益：收益值未在AI声明默认为0（对玩家对目标均是如此）。一般用于主动技；在get.result中使用。
 * @property {number|(player:Player, target:Player, card:string|Card|VCard|CardBaseUIData, linking:boolean|Record<string, any>)=>number|void} [result.target] - ai如何选择目标（对目标的收益）：返回负，选敌人；返回正，选队友；没有返回值则不选
 * @property {number|(player:Player, target:Player, card:string|Card|VCard|CardBaseUIData, linking:boolean|Record<string, any>)=>number|void} [result.target_use] - 主要用于get.effect_use中，优先于上面的target
 * @property {number|(player:Player, target:Player, card:string|Card|VCard|CardBaseUIData, linking:boolean|Record<string, any>)=>number|void} [result.player] - ai是否发动此技能（对玩家（自身）的收益）：返回正，发动，否则不发动
 * @property {number|(player:Player, target:Player, card:string|Card|VCard|CardBaseUIData, linking:boolean|Record<string, any>)=>number|void} [result.player_use] - 主要用于get.effect_use中，优先于上面的player
 * @property {boolean} [result.keepAI] - 取值为true时，不默认为"equip（装备）"卡牌，默认设置"card.ai.result.target"方法
 * @property {function(Player,string,any):boolean|void} [skillTagFilter] - 技能标签的生效限制条件。例：视为技中使用，ai什么时候可以发动视为技（决定某些技能标签的true/false）；在player.hasSkillTag,player.hasGlobalTag中使用
 * @property {number} [useful] - 回合外留牌的价值【一般用于卡牌的ai】。大致价值标准：tao [8,6.5,5,4]>shan [7,2]>wuxie [6,4]>sha,nanman [5,1]>wuzhong 4.5>shunshou,tiesuo 4 ... 当结果为数组时，标识当前card在手牌中位置，根据该牌所处位置获得对应下标不同的value
 * @property {number|number[]|function(Player,any):number} [value] - 牌的使用价值【一般用于卡牌的ai】。数字越大，在一些ai会选用的牌范围越广，8以上甚至会选用桃发动技能，一般为6-get.value(card)。大致价值标准：wuzhong 9.2>shunshou 9>lebu 8>tao [8,6.5,5,4]>shan [7,2]>wuxie [6,4]>juedou 5.5... 当结果为数组时，标识当前card在手牌中位置，根据该牌所处位置获得对应下标不同的value
 * @property {number|function(Card,Player):number} [equipValue] - 该装备的价值
 * @property {number|(target:Player, card:Card, player:Player, viewer:Player, state:number)=>number|undefined} [wuxie] - 玩家是否使用无懈 “state”代表非判定阶段为1，判定阶段为-1
 * @property {Object} [basic] - 主要是使用在card的ai属性，武将技能可以无视
 * @property {number|function(Card,Player):number} [basic.equipValue] - 该装备的价值，同equipValue，优先使用equipValue，没有则ai.basic.equipValue
 * @property {number|function(Card,Player):number} [basic.order] - 优先度
 * @property {number|(card:Card, index:number)=>number} [basic.useful] - 回合外留牌的价值(该牌可用价值)，number为当前事件玩家的手牌的下标
 * @property {number|(card:Card, player:Player, index:number, method:("raw"|"raw2"|undefined))=>number} [basic.value] - 该牌的使用价值
 * @property {Object} [tag] - ai的tag【可用于标记卡牌的属性】，get.tag(卡牌,标签名) 检测是否有指定卡牌标签。主要是使用在card中，独立制定的一些标记来描述自身的一些特性,有则标记1，默认是没有（实质上用bool也行），可能有少许标记参与运算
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
 * @property {CardTagType} [tag.multineg] - 【多个目标结算时（？存疑）】
 * @property {CardTagType} [tag.rejudge] - 【可多次/再次判定/改变判定】
 * @property {CardTagType} [tag.draw] - 抽牌相关标记
 * @property {CardTagType} [tag.norepeat] - 不重复相关标记
 * @property {CardTagType} [tag.valueswap] - 【装备替换价值】
 * @property {function(Player,Player,Card):boolean|object} [canLink] - 是否要对"连锁"状态下的目标处理；新增，在get.effect中使用。参数：player(使用者)、target(目标，伤害传导的起点)、card(所使用卡牌)。返回是否处理(boolean)，或在确定要处理时返回一个存放所需数据的字典（默认设返回值.source为target）
 */
/**
 * ui的配置信息
 * @typedef {Object} SkillUI
 * @property {(event: GameEvent, player: Player, skill:string)=>void} [controlBegin] - 一般用于主动技能上，游戏内点击技能按钮时，执行该函数[举例：银竹离火扩展，神孙权筹汐，按下技能按钮后，才在手牌区生成可选牌]
 * @property {(event: GameEvent, player: Player, skill:string)=>void} [controlEnd] - 一般用于主动技能上，若该技能被触发或取消，用于监听按钮动作更新玩家状态[举例：银竹离火扩展，神孙权筹汐，技能发动后，或取消技能发动，均执行此函数删除不该存在的可选牌]
 */
/**
 * 卡牌的tag的类型，注：作为方法的第二参数很少用上（一般用于二级类型判断）
 * @typedef {number|function(Card,string):(boolean|number)|function(Card):(boolean|number)} CardTagType
 */

/**
 * 选择按钮配置
 * 
 * 时机：chooseToUse
 * 
 * 当你在选择使用时，选择的是技能，若技能有chooseButton设置，则执行player.chooseButton方法；
 * 以下则为调用该chooseButton的相关参数。
 * 
 * 将操作返回的"视为"结果卡牌，通过event.backup通过视为卡牌的操作，重新操作该操作（一个绕的逻辑）；
 * 其实质：是一种视为技的操作，弥补一些视为使用某些xxx锦囊时的复杂操作；
 * 
 * 当前使用范围：chooseToUse / chooseToRespond【v1.9.106】
 * 
 * @typedef {Object} ChooseButtonConfigData
 * @property {function(GameEvent,Player):Dialog} [dialog] - 【player.chooseButton的参数】选择内容的面板，需要操作的内容在这里创建，返回传递给player.chooseButton的参数；其中参数event为当前chooseToUse事件
 * @property {function(Button,Player):void} [filter] - 【player.chooseButton的filterButton】卡牌选择条件
 * @property {function(Button):number|void|string} [check] - 【player.chooseButton的ai】ai如何选牌
 * @property {number | Select} [select] - 【player.chooseButton的selectButton】选择数目，默认为1
 * @property {function(Result['links'],Player):Skill} [backup] - 返回"视为"部分（即当作该选择为视为的操作逻辑），将该返回内容给event.backup，视为当前返回的信息条件作为使用；links参数为result.links（由get.links获得，一般是指当前面板上的所有可选择按钮的link数据,一般为卡牌信息）
 * @property {function(Result['links'],Player):string} [prompt] - 选择时弹出的提示；links参数为result.links
 * @property {function(GameEvent,Player):string[]} [chooseControl] - 【v1.9.105】进行额外的选择时，在chooseButton类出牌阶段技能中调用chooseControl函数而不是chooseButton函数进行第一段选择。返回的结果是提供给player.chooseControl方法的参数列表。参考例：神户小鸟【花绽】。注意生成中所有选项记得加上cancel2！其选择结果在result.control。
 */

/**
 * 扩展包主体对象结构
 * @typedef {Object} extPack
 * @property {string} name - 扩展包唯一标识名称
 * @property {boolean} connect - 是否联机
 * @property {Object.<string, Character>} [character] - 武将数据
 * @property {Object.<string, Object.<string,string[]>>} [characterSort] - 武将分栏
 * @property {Object.<string,(mode:string)=>boolean>} [characterFilter] - 武将模式禁用
 * @property {Object.<string, string>} [characterTitle] - 武将称号配置
 * @property {Object.<string,(player:Player)=>string>} [dynamicTranslate] - 动态翻译配置
 * @property {Object.<string, string>} [characterIntro] - 武将简介配置
 * @property {Object.<string, string[]>} [characterReplace] - 同名武将替换
 * @property {Object.<string, Skill>} [card] - 卡牌对象
 * @property {Object<string, Skill>} [skill] - 技能对象
 * @property {Array<['spade'|'club'|'heart'|'diamond', number, string, string?]>} [list]  - 卡牌列表加入牌堆的
 * @property {Object.<string, string>} [translate] - 扩展包主体对象翻译数据
 * @property {Object} [pinyins] - 拼音数据
 * @property {Object.<string, string>} [voices] - 武将台词
 */
/**
 * 本扩展包的扩展包信息结构
 * @typedef {Object} extPackInfo
 * @property {string} name - 扩展包唯一标识名称
 * @property {"character"|"mode"|"card"} type - 扩展包类型
 * @property {Object.<string, string>} translate - 扩展包信息翻译映射表
 * @property {extPack} pack - 扩展包主体对象
 * @property {Object.<string, string>} [cardPackInfo] - 卡牌包菜单界面信息注释
 * @property {Object.<string, string>} [characterSortInfo] - 武将包菜单界面信息注释
 * @property {Object.<string, Object>} [config] - 模式菜单配置项
 */

/**
 * @typedef {Object} sznJLCards - 将灵装备卡牌对象
 * @property {string} jlCardname - 装备汉字名称
 * @property {string} type - 装备类型（szn_equip）
 * @property {string} subtype - 装备子类型（szn_equip1、szn_equip2、szn_equip3）
 * @property {string[]} basicSkills - 基础技能ID列表
 * @property {string[]} otherSkills - 额外技能ID列表（经过去重和全局互斥处理后，最多保留2个）
 * @property {string} skillInfo - 将灵装备翻译
 * @property {Record<string, number>} probabilitySkills - 附加技能ID及对应触发概率数字number
 */
/**
 * @typedef {Object.<string, string>} sznJLCardsTranslates - 将灵装备附加技能翻译文本对象
 */
//----------以下是本扩展肉鸽模式"yzlhMode"的配置项
/**
 * 关卡神祇阵营角色映射表
 * @typedef {Object} yzlhLevelMap
 * @property {Object.<number,string[]>} passed - 已通过的关卡角色映射表
 * @property {Object.<number,string[]>} now - 当前关卡角色映射表
 * @property {Object.<number,string[]>} failed - 未通过关卡角色映射表
 */
/**
 * 盟军角色储存信息
 * @typedef {Object} yzlhStorage
 * @property {string|undefined} name - 上次游玩时角色名
 * @property {string|undefined} playerid - 玩家唯一标志ID
 * @property {number} base - 获取基础奖励的次数
 * @property {string[]} skills - 奖励技能
 * @property {Object.<string,string[]>} characterMap - 奖励技能来源映射
 * @property {string[]} sourceDie - 击败列表
 * @property {number} initDrawNum - 下次游玩时初始手牌增加数。
 */
/**
 * 三位盟军角色储存信息映射表
 * @typedef {Object} yzlhMengjunMap
 * @property {yzlhStorage} mengjun_1 - 第一个盟军角色储存信息
 * @property {yzlhStorage} mengjun_2 - 第二个盟军角色储存信息
 * @property {yzlhStorage} mengjun_3 - 第三个盟军角色储存信息
 */
/**
 * 三位盟军角色储存信息映射表
 * @typedef {Object} yzlhHulaoLevel
 * @property {number} level - 当前正在攻略的关卡
 * @property {string[]} level_1 - 虎牢第一关
 * @property {string[]} level_2 - 虎牢第二关
 * @property {string[]} level_3 - 虎牢第三关，Boss吕布
 */
/**
 * 银竹离火模式扩展储存信息
 * @typedef {Object} yzlhLevel
 * @property {...('肉鸽模式'|'虎牢模式'|'特设关卡'|'特设Boss')} name - 模式名称
 * @property {number} level - 当前关卡层数
 * @property {yzlhLevelMap} levelMap - 关卡神祇阵营角色映射表
 * @property {yzlhMengjunMap} storage - 三位盟军角色储存信息映射表
 * @property {yzlhHulaoLevel} hulaoMap - 虎牢关：共三关
 */
/**
 * @typedef {Object} yzlhTips
 * @property {string} [type] 类型
 * @property {string} name 特殊名词
 * @property {string} info 对应解释
 */
//----------以下是本扩展最新皮肤格式
/**
 * 技能及阵亡台词
 * @typedef {Object} VoiceData
 * @property {Object<string, string[]>} skill - 各技能对应的语音数组，键为技能名（如 "一技能"），值为该技能的语音文件路径数组
 * @property {string[]} die - 阵亡语音文件路径数组
 * @property {Object<string, string[]>} card - 卡牌id和对应的语音列表。
 */
/**
 * 提供修改本扩展技能语音播报的参数
 * @typedef {Object} AudioData
 * @property {Object.<string, { audioList: string[], textList: string[]}>} skill
 * @property {{ audioList: string[], textList: string[]}} die - 阵亡台词数组
 */
/**
 * 单个皮肤对象（skinsMap 数组中的每一项）
 * @typedef {Object} SkinData
 * @property {string} name - 武将id
 * @property {string} skinid - 皮肤id
 * @property {string} skinpath - 标准皮肤路径
 * @property {string} skinpath2 - 露头皮肤路径
 * @property {string} audioSkillPath - 技能语音文件路径
 * @property {string} audioDiePath - 阵亡语音文件路径
 * @property {string} translation - 翻译/名称
 * @property {string} painter - 画师
 * @property {string} level - 等级
 * @property {number} order - 排序序号
 * @property {string[]} skills - 技能名列表
 * @property {string[]} derivation - 派生技能名列表
 * @property {VoiceData} voice - 技能及阵亡台词
 * @property {AudioData} audio - 提供修改本扩展技能语音播报的参数
 */
export {};
