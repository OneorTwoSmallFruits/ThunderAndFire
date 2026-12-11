import { lib, game, ui, get, ai, _status } from "../../../../../../noname.js";
import { Card, Character, GameEvent, Player, VCard} from '../../../../../../noname/library/element/index.js';
import { 
    extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin, 
    extContent, myCopyFuncs, changeNewContent, extBasic
} from '../../../main.js';
import { CacheContext } from '../../../../../../noname/library/cache/cacheContext.js';
import { GamePromises } from '../../../../../../noname/game/promises.js';
/** @typedef {import('../../../extLib/settings/extConfig.js').yzlhLevelMap} yzlhLevelMap */
/** @typedef {import('../../../extLib/settings/extConfig.js').yzlhStorage} yzlhStorage */
/** @typedef {import('../../../extLib/settings/extConfig.js').yzlhMengjunMap} yzlhMengjunMap */
/** @typedef {import('../../../extLib/settings/extConfig.js').yzlhLevel} yzlhLevel */
import { 军争, allCards } from './allCards.js';
import { modeSkills } from './skills.js';
import { modeGet } from "./modeGet.js";
/**@type {yzlhLevel}*/
const yzlhMode_level = {
    name: undefined,
    level: 0,
    levelMap:{
        passed:{},//已通过关卡
        now:{},//当前关卡
        failed:{},//未通过关卡
    },//
    storage:{
        mengjun_1: {
            name:undefined,//上次游玩时角色名
            playerid:undefined,
            base:0,//获取基础奖励的次数
            skills:[],//奖励技能
            characterMap:{},//奖励技能来源映射
            sourceDie:[],//击败列表
            initDrawNum:0,//下次游玩时初始手牌增加数。
        },
        mengjun_2: {
            name:undefined,//上次游玩时角色名
            playerid:undefined,
            base:0,//获取基础奖励的次数
            skills:[],//奖励技能
            characterMap:{},//奖励技能来源映射
            sourceDie:[],//击败列表
            initDrawNum:0,//下次游玩时初始手牌增加数。
        },
        mengjun_3: {
            name:undefined,//上次游玩时角色名
            playerid:undefined,
            base:0,//获取基础奖励的次数
            skills:[],//奖励技能
            characterMap:{},//奖励技能来源映射
            sourceDie:[],//击败列表
            initDrawNum:0,//下次游玩时初始手牌增加数。
        },
    },
    hulaoMap:{
        level: 1,
        level_1:[], 
        level_2:[], 
        level_3:[],
    },
};
/**
 * 不要删除这个哥们，你copy的话;或者你自己令写一个逻辑
 */
let myHome = {
    modeName:'肉鸽模式',
    draggedCard: null,
    lastNames:[],
};
export const modeGame = {
    /**检查游戏结果*/
    async yzlhMode_checkResult() {
        /** @type {Player[]} */
        const players = game.players.filter(Boolean);
        const sides = new Set(players.map(o => o.side));
        if(sides.size > 1) return;
        const mengjuns = modeGet.yzlhMode_mengjuns();
        const shenqis = modeGet.yzlhMode_shenqis();
        if(mengjuns.length === 0) {
            const mengjuns_all = modeGet.yzlhMode_mengjuns(true);
            if(modeGet.yzlhMode_SkillConfig('rule_05')) {
                /**检查复活币是否使用 */
                const unUseMod_revive = mengjuns_all.filter(o => !o.mod_revive_used);
                if(unUseMod_revive.length > 0) return;
                game.over(false); 
                return;
            } else {
                game.over(false); 
                return;
            }
        } else if(shenqis.length === 0) {
            let levelConfig = modeGet.yzlhMode_level();
            if(levelConfig.name === '肉鸽模式') {
                const level = levelConfig.level;
                const shenqis_all = modeGet.yzlhMode_shenqis(true);
                levelConfig.levelMap.passed[level] = shenqis_all.map(o => o.name).filter(i => typeof i === 'string');
                const remaining = modeGet.yzlhMode_RemainingShenqis();
                if(!remaining.length) {
                    await modeGame.yzlhMode_clearlevel();
                    game.over('恭喜您在这漫长的肉鸽关卡中取得最终胜利，真是太棒啦！',true); 
                    return;
                } else {
                    for(const mengjun of modeGet.yzlhMode_mengjuns()){
                        await mengjun.yzlhMode_ChooseFiveRewardSkills();
                    }
                    const newLevel = level + 1;
                    levelConfig.levelMap.now = {};
                    levelConfig.levelMap.now[newLevel] = remaining.slice(0, 5);
                    levelConfig.level = newLevel;
                    /**@type {Player}*/
                    const findGameMe = mengjuns.find(o => o === game.me);
                    if(findGameMe) {
                        const getResult = await findGameMe.chooseBool('是否进行下一关的挑战？').forResult();
                        if(getResult.bool) {
                            await modeGame.yzlhMode_saveConfig();
                            setTimeout(() => game.reload(), 100);
                            //await modeGame.yzlhMode_State();
                            //await modeGame.yzlhMode_Home();
                        } else {
                            await modeGame.yzlhMode_saveConfig();
                            game.over(true); 
                            return;
                        }
                    } else {
                        await modeGame.yzlhMode_saveConfig();
                        game.over(true); 
                        return;
                    }
                }
            } else if(levelConfig.name === '虎牢模式') {
                //待定
                let hulaoMap = modeGet.yzlhMode_level().hulaoMap;
                if(hulaoMap.level < 3) {
                    hulaoMap.level ++;
                    /**@type {Player}*/
                    const findGameMe = mengjuns.find(o => o === game.me);
                    if(findGameMe) {
                        const getResult = await findGameMe.chooseBool('是否进行下一关的挑战？').forResult();
                        if(getResult.bool) {
                            await modeGame.yzlhMode_saveConfig();
                            setTimeout(() => game.reload(), 1000);
                        } else {
                            await modeGame.yzlhMode_saveConfig();
                            game.over(true); 
                            return;
                        }
                    } else {
                        await modeGame.yzlhMode_saveConfig();
                        game.over(true); 
                        return;
                    }
                } else {
                    hulaoMap.level = 1;
                    hulaoMap.level_1 = [];
                    hulaoMap.level_2 = [];
                    hulaoMap.level_3 = [];
                    await modeGame.yzlhMode_clearlevel();
                    game.over('恭喜您已通关虎牢，真是太棒啦！',true); 
                    return;
                }
            } else if(levelConfig.name === '特设关卡') {
                //待定
                setTimeout(() => game.reload(), 1000);
            } else if(levelConfig.name === '特设Boss') {
                game.over(true); 
                return;
            } else {
                setTimeout(() => game.reload(), 1000);
            }
        } else {
            setTimeout(() => game.reload(), 1000);
        }
    },
    async yzlhMode_init() {
        if(!lib.config.mode_config["yzlhMode"].yzlhMode_level) {
            game.saveConfig('yzlhMode_level', yzlhMode_level, 'yzlhMode');
            _status.yzlhMode_level = yzlhMode_level;
        } else {
            _status.yzlhMode_level = lib.config.mode_config["yzlhMode"].yzlhMode_level;
            _status.yzlhMode_level = yzlhMode_level;
        }
        _status.mode = "yzlhMode";
    },
    async yzlhMode_Home() {
        _status.mode = "yzlhMode";
        lib.card.list = [];
        const getCardPack = modeGet.yzlhMode_SkillConfig('yzlhMode_CardPack');
        if(getCardPack === 1) {
            lib.card.list.push(...军争,...军争);
        } else {
            lib.card.list.push(...allCards);
        }
        myHome.lastNames = modeGet.yzlhMode_lastNames();
        lib.init.onfree();
        game.pause();
        const home = ui.create.div('.yzlh_Home');
        document.body.appendChild(home);
        const homeBody = ui.create.div('.yzlh_HomeBody', home);
        const yzlh_characterBG_info = ui.create.div('.yzlh_characterBG_info', homeBody);
        const title_info = ui.create.div('.yzlh_info_title', yzlh_characterBG_info);
        title_info.innerHTML = '模式选将说明：';
        const info_content = ui.create.div('.yzlh_info_content', yzlh_characterBG_info);
        info_content.innerHTML = '·挑战关卡及已选武将，可双击删除调整数量；<br/>' + 
            '·点击左侧武将栏武将替换【已选武将】；<br/>' + 
            '·可从左侧武将栏拖拽武将替换关卡和已选武将；<br/>' + 
            '·双击关卡武将栏随机替换五名关卡武将；<br/>' +
            '·肉鸽模式武将是从未击败角色随机生成的。';
        //2 创建待选区、已选区、关卡区底层背景
        const yzlh_characterBG_await = ui.create.div('.yzlh_characterBG_await', homeBody);
        const title1 = ui.create.div('.yzlh_characterBG_title', yzlh_characterBG_await);
        title1.innerHTML = '请为盟军选择出战武将<span class="yzlh_title_small">(双击边框重置条件)</span>';
        const yzlh_characterBG_ed = ui.create.div('.yzlh_characterBG_ed', homeBody);
        const title2 = ui.create.div('.yzlh_characterBG_title', yzlh_characterBG_ed);
        title2.innerHTML = '已选武将';
        const yzlh_characterBG_level = ui.create.div('.yzlh_characterBG_level', homeBody);
        const title3 = ui.create.div('.yzlh_characterBG_title', yzlh_characterBG_level);
        title3.innerHTML = '挑战关卡';
        //3 创建待选区、已选区、关卡区武将区域背景
        const chooseCharacter_await = ui.create.div('.yzlh_chooseCharacter_await', yzlh_characterBG_await);
        const chooseCharacter_ed = ui.create.div('.yzlh_chooseCharacter_ed', yzlh_characterBG_ed);
        const chooseCharacter_level = ui.create.div('.yzlh_chooseCharacter_level', yzlh_characterBG_level);
        //4 创建待选区、已选区、关卡区武将区域武将卡片网格
        const grid_await = ui.create.div('.yzlh_CharacterGrid', chooseCharacter_await);
        const grid_ed = ui.create.div('.yzlh_CharacterGrid', chooseCharacter_ed);
        const grid_level = ui.create.div('.yzlh_CharacterGrid', chooseCharacter_level);

        // 2.1筛选区域
        const filterCharacter_bg = ui.create.div('.yzlh_filterCharacter_bg', yzlh_characterBG_await);
        // 2.1.2性别/势力/武将包：筛选背景
        const sexSelect_bg = ui.create.div('.yzlh_sexSelect_bg', filterCharacter_bg);
        const groupSelect_bg = ui.create.div('.yzlh_groupSelect_bg', filterCharacter_bg);
        const packSelect_bg = ui.create.div('.yzlh_packSelect_bg', filterCharacter_bg);
        // 2.1.3性别筛选
        const sexSelect = ui.create.div('.yzlh_sexSelect', sexSelect_bg);
        sexSelect.textContent = '性别：';
        const yzlhsexSelect = document.createElement('select');
        yzlhsexSelect.className = 'yzlh_filterSelect';
        yzlhsexSelect.innerHTML = `
            <option value="">全部</option>
            <option value="男">男</option>
            <option value="女">女</option>
        `;
        sexSelect.appendChild(yzlhsexSelect);
        // 2.1.4势力筛选
        const groupSelect = ui.create.div('.yzlh_groupSelect', groupSelect_bg);
        groupSelect.textContent = '势力：';
        const groups = modeGet.yzlhMode_countGroup();
        const yzlhgroupSelect = document.createElement('select');
        yzlhgroupSelect.className = 'yzlh_filterSelect';
        yzlhgroupSelect.innerHTML = `
            <option value="">全部</option>
            ${groups.map(group => `<option value="${group}">${group}</option>`).join('')}
        `;
        groupSelect.appendChild(yzlhgroupSelect);
        // 2.1.5武将包筛选
        const packSelect = ui.create.div('.yzlh_packSelect', packSelect_bg);
        packSelect.textContent = '武将包：';
        const packs = modeGet.yzlhMode_countPackName();
        const yzlhpackSelect = document.createElement('select');
        yzlhpackSelect.className = 'yzlh_filterSelect';
        yzlhpackSelect.innerHTML = `
            <option value="">全部</option>
            ${packs.map(pack => `<option value="${pack}">${pack}</option>`).join('')}
        `;
        packSelect.appendChild(yzlhpackSelect);
        // 2.1.6搜索框
        const searchInput = document.createElement('input');
        searchInput.type = 'text';
        searchInput.className = 'yzlh_SearchInput';
        searchInput.placeholder = '搜索武将...(已击败|未击败)';
        filterCharacter_bg.appendChild(searchInput);

        // 3.1筛选区域
        const filterlevel_bg = ui.create.div('.yzlh_filterlevel_bg', yzlh_characterBG_level);
        // 3.2模式筛选
        const modeSelect_bg = ui.create.div('.yzlh_modeSelect_bg', filterlevel_bg);
        const modeSelect = ui.create.div('.yzlh_modeSelect', modeSelect_bg);
        modeSelect.textContent = '模式：';
        const yzlhmodeSelect = document.createElement('select');
        yzlhmodeSelect.className = 'yzlh_filterSelect';
        const modes = ['肉鸽模式','虎牢模式','特设关卡','特设Boss']
        yzlhmodeSelect.innerHTML = modes.map(mode => `<option value="${mode}">${mode}</option>`).join('');
        modeSelect.appendChild(yzlhmodeSelect);
        modeSelect.addEventListener('change', (e) => {
            const modes = ['肉鸽模式','虎牢模式','特设关卡','特设Boss']
            myHome.modeName = e.target.value;
            if(modes.includes(myHome.modeName)) {
                switch(myHome.modeName) {
                    case '肉鸽模式': 
                        const nowLevelNames = modeGet.yzlhMode_levelMap_now();
                        if(nowLevelNames.length) {
                            Array.from(grid_level.children).forEach((child) => child.remove());
                            nowLevelNames.forEach(name => modeGame.yzlhMode_creatRouge(name, grid_level, grid_ed));
                        } else {
                            const remaining = modeGet.yzlhMode_RemainingShenqis();
                            Array.from(grid_level.children).forEach((child) => child.remove());
                            const newNames = remaining.slice(0, 5);
                            newNames.forEach(name => modeGame.yzlhMode_creatRouge(name, grid_level, grid_ed));
                        }
                        break;
                    case '虎牢模式': 
                        Array.from(grid_level.children).forEach((child) => child.remove());
                        modeGame.yzlhMode_setHulaoConfig();
                        const hulaoMap = modeGet.yzlhMode_level().hulaoMap;
                        const levelNum = hulaoMap.level;
                        const hulaoList = hulaoMap['level_' + levelNum.toString()];
                        if(hulaoList && Array.isArray(hulaoList) && hulaoList.length) {
                            hulaoList.forEach(name => modeGame.yzlhMode_creatHuLao(name, grid_level));
                        }
                        break;
                    case '特设关卡': 
                        Array.from(grid_level.children).forEach((child) => child.remove());
                        break;
                    case '特设Boss':
                        modeGame.yzlhMode_creatBoss(grid_level)
                        break;
                }
            } else {

            }
        });

        const setNum = 3;
        for(let i = 0; i < setNum; i++) {
            const name = myHome.lastNames[i];
            modeGame.yzlhMode_creatChooseEd(name, grid_ed);
        }

        const allCharacters = modeGet.yzlhMode_packsCharacter().filter(name => !myHome.lastNames.includes(name));
        if(myHome.modeName === '肉鸽模式') {
            const nowLevelNames = modeGet.yzlhMode_levelMap_now();
            if(nowLevelNames.length) {
                Array.from(grid_level.children).forEach((child) => child.remove());
                nowLevelNames.forEach(name => modeGame.yzlhMode_creatRouge(name, grid_level, grid_ed));
            } else {
                const remaining = modeGet.yzlhMode_RemainingShenqis();
                Array.from(grid_level.children).forEach((child) => child.remove());
                const newNames = remaining.slice(0, 5);
                newNames.forEach(name => modeGame.yzlhMode_creatRouge(name, grid_level, grid_ed));
            }
        }
        // 分页控制 - 必须在 filterCharacters 函数之前声明
        const pageSize = 15;
        let filteredCharacters = [...allCharacters];
        let totalPages = Math.ceil(filteredCharacters.length / pageSize);
        let currentPage = 0;
        const yzlh_Pageg_bg = ui.create.div('.yzlh_Pageg_bg', yzlh_characterBG_await);
        // 页码指示器（放在最右边）
        const pageIndicator = ui.create.div('.yzlh_PageIndicator', yzlh_Pageg_bg);
        // 分页控制容器（放在中间）
        const Pagination_bg = ui.create.div('.yzlh_Pagination_bg', yzlh_Pageg_bg);
        // 上一页按钮
        const prevBtn = document.createElement('button');
        prevBtn.className = 'yzlh_PageBtn_prev';
        prevBtn.textContent = '上一页';
        Pagination_bg.appendChild(prevBtn);
        // 页码输入框
        const jumpInput = document.createElement('input');
        jumpInput.type = 'number';
        jumpInput.className = 'yzlh_PageJumpInput';
        jumpInput.min = '1';
        jumpInput.max = totalPages.toString();
        Pagination_bg.appendChild(jumpInput);
        // 下一页按钮
        const nextBtn = document.createElement('button');
        nextBtn.className = 'yzlh_PageBtn_next';
        nextBtn.textContent = '下一页';
        Pagination_bg.appendChild(nextBtn);
        // 渲染页面函数
        function renderPage(pageIndex) {
            while (grid_await.firstChild) {
                grid_await.removeChild(grid_await.firstChild);
            }
            const startIndex = pageIndex * pageSize;
            for (let i = startIndex; i < startIndex + pageSize; i++) {
                const name = filteredCharacters[i];
                if (!name || typeof name !== 'string' || !name.length) {
                    let emptyCard = ui.create.div('.yzlh_CharacterCard.empty', grid_await);
                    continue;
                }
                const info = get.character(name);
                if(!info || typeof info !== 'object' || Object.keys(info).length === 0) {
                    let emptyCard = ui.create.div('.yzlh_CharacterCard.empty', grid_await);
                    continue;
                }
                modeGame.yzlhMode_creatChoose(name, grid_await, grid_ed)
            }
            pageIndicator.textContent = `第 ${pageIndex + 1} / ${totalPages} 页`;
            jumpInput.value = pageIndex + 1;
            jumpInput.max = totalPages.toString();
            prevBtn.disabled = pageIndex === 0;
            nextBtn.disabled = pageIndex >= totalPages - 1;
        }
        // 筛选武将的函数
        function filterCharacters(conditions) {
            const [sex, group, pack, search] = conditions;
            filteredCharacters = modeGet.yzlhMode_packsCharacter(sex, group, pack, search).filter(name => !myHome.lastNames.includes(name));
            totalPages = Math.ceil(filteredCharacters.length / pageSize);
            currentPage = 0;
            renderPage(currentPage);
        }
        // 获取所有筛选条件的函数
        function getFilterConditions() {
            const sex = yzlhsexSelect.value || true;
            const group = yzlhgroupSelect.value || true;
            const pack = yzlhpackSelect.value || true;
            const search = searchInput.value || true;
            return [sex, group, pack, search];
        }
        // 处理筛选变化的回调函数
        function onFilterChange() {
            const conditions = getFilterConditions();
            filterCharacters(conditions);
        }
        yzlhsexSelect.addEventListener('change', onFilterChange);
        yzlhgroupSelect.addEventListener('change', onFilterChange);
        yzlhpackSelect.addEventListener('change', onFilterChange);
        searchInput.addEventListener('input', onFilterChange);

        onFilterChange();
        function nextPage() {
            if (currentPage < totalPages - 1) {
                currentPage++;
                renderPage(currentPage);
            }
        }
        function prevPage() {
            if (currentPage > 0) {
                currentPage--;
                renderPage(currentPage);
            }
        }
        function jumpToPage() {
            let pageNum = parseInt(jumpInput.value);
            if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= totalPages) {
                currentPage = pageNum - 1;
                renderPage(currentPage);
            }
        }
        jumpInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                jumpToPage();
            }
        });
        prevBtn.addEventListener('click', prevPage);
        nextBtn.addEventListener('click', nextPage);
        chooseCharacter_await.addEventListener('wheel', (e) => {
            e.preventDefault();
            if (e.deltaY > 0) {
                nextPage();
            } else {
                prevPage();
            }
        }, { passive: false });
        let touchStartX = 0;
        let touchStartY = 0;
        chooseCharacter_await.addEventListener('touchstart', (e) => {
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
        }, { passive: true });
        chooseCharacter_await.addEventListener('touchend', (e) => {
            const touchEndX = e.changedTouches[0].clientX;
            const touchEndY = e.changedTouches[0].clientY;
            const deltaX = touchEndX - touchStartX;
            const deltaY = touchEndY - touchStartY;
            if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 50) {
                if (deltaX > 0) {
                    prevPage();
                } else {
                    nextPage();
                }
            }
        }, { passive: true });
        renderPage(currentPage);
        yzlh_characterBG_await.addEventListener('click', (e) => {
            if (e.target === yzlh_characterBG_await) {
                let numbers = [1,2,3,4];
                if(_status.chooseCharacter_bgm) {
                    numbers = numbers.filter(num => num !== _status.chooseCharacter_bgm);
                }
                const num = numbers.randomGet();
                _status.chooseCharacter_bgm = num;
                const name = 'daqiao' + num;
                game.playAudio("..", "extension", "银竹离火/audio/effect/setpackage", name);
            }
        });
        yzlh_characterBG_await.addEventListener('dblclick', (e) => {
            if (e.target === yzlh_characterBG_await) {
                yzlhsexSelect.value = '';
                yzlhgroupSelect.value = '';
                yzlhpackSelect.value = '';
                searchInput.value = '';
                onFilterChange();
            }
        });
        yzlh_characterBG_level.addEventListener('dblclick', (e) => {
            if (e.target === yzlh_characterBG_level) {
                yzlhmodeSelect.value = '肉鸽模式';
                /**
                 * 待定目前测试用
                 */
                const allCharacters = modeGet.yzlhMode_packsCharacter().filter(name => !myHome.lastNames.includes(name));
                const nowLevelNames = extFunction.randomGets(allCharacters, 5);
                if(nowLevelNames.length) {
                    const oldLevelPlayers = Array.from(grid_level.children);
                    oldLevelPlayers.forEach(player => player.remove());
                    nowLevelNames.forEach(name => modeGame.yzlhMode_creatRouge(name, grid_level, grid_ed));
                }

            }
        });
        const startBtn = ui.create.div('.yzlh_StartBtn', homeBody);
        startBtn.textContent = '开始游戏';
        startBtn.addEventListener('click', function() {
            const chooseEds = Array.from(grid_ed.children).map(ed => ed.link).filter(i => typeof i == 'string');
            debugger
            const levelEds = Array.from(grid_level.children).map(ed => ed.link).filter(i => typeof i == 'string');
            debugger
            if(chooseEds.length && levelEds.length) {
                const goon = () => {
                    switch(myHome.modeName) {
                        case '肉鸽模式': 
                            return true;
                        case '虎牢模式': 
                            return true;
                        case '特设关卡': 
                            return false;
                        case '特设Boss':
                            return levelEds.length === 1;
                        default:
                            return false;
                    }
                };
                if(goon()) {
                    if (home && home.parentNode) {
                        home.parentNode.removeChild(home);
                    }
                    game.resume();
                    debugger
                    let next = game.createEvent('yzlhMode_gameStart');
                    next.modeName = myHome.modeName;
                    next.mengjuns = chooseEds;
                    next.shenqis = levelEds;
                    next.setContent('yzlhMode_gameStart');
                    return next;
                }
            } else {
                alert(`《银竹离火》：未选择出战武将，或者关卡武将。`);
            }
        });
    },
    /**
     * 创建待选区域武将
     * @param {string} name 
     * @param {HTMLDivElement} grid_await - 待选武将区域容器
     * @param {HTMLDivElement} grid_ed - 已选武将区域容器
     */
    yzlhMode_creatChoose(name, grid_await, grid_ed) {
        if(!name || typeof name !== 'string' || !name.length) return name;
        const info = get.character(name);
        if(!info || typeof info !== 'object' || Object.keys(info).length === 0) return name;
        /**@type {HTMLDivElement}*/
        const player = ui.create.buttonPresets.character(name, "character");
        player.classList.add('yzlh_CharacterCard');
        player.ischooseCard = true;//未选择标志！
        player.ischooseEdCard = false;//已选择区域的标志！
        player.islevelCard = false;//肉鸽武将标志！！！
        player.draggable = true;
        player.addEventListener('dragstart', (e) => {
            myHome.draggedCard = player;
            e.dataTransfer.effectAllowed = 'move';
            player.style.opacity = '0.5';
        });
        player.addEventListener('dragend', () => {
            myHome.draggedCard = null;
            player.style.opacity = '1';
            Array.from(grid_ed.children).forEach(child => {
                child.classList.remove('yzlh_drag-over');
            });
        });
        player.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            if (myHome.draggedCard && myHome.draggedCard !== player) {
                player.classList.add('yzlh_drag-over');
            }
        });
        player.addEventListener('dragleave', () => {
            player.classList.remove('yzlh_drag-over');
        });
        player.addEventListener('click', () => {
            const chooseEds = Array.from(grid_ed.children);
            const chooseEdsNames = chooseEds.map(item => item.link).filter(i =>typeof i === 'string');
            if(!chooseEdsNames.includes(name)) {
                if(chooseEds.length < 3) {
                    modeGame.yzlhMode_creatChooseEd(name, grid_ed);
                } else {
                    grid_ed.children[0].remove();
                    modeGame.yzlhMode_creatChooseEd(name, grid_ed);
                }
                myHome.lastNames = Array.from(grid_ed.children).map(child => child.link).filter(i=> typeof i == 'string');
            }
        });
        grid_await.appendChild(player);
        return player;
    },
    /**
     * 创建已选区域武将
     * @param {string} name 
     * @param {HTMLDivElement} grid_ed - 已选武将区域容器
     */
    yzlhMode_creatChooseEd(name, grid_ed) {
        if(!name || typeof name !== 'string' || !name.length) return name;
        const info = get.character(name);
        if(!info || typeof info !== 'object' || Object.keys(info).length === 0) return name;
        /**@type {HTMLDivElement}*/
        const player = ui.create.buttonPresets.character(name, "character");
        player.classList.add('yzlh_CharacterCard');
        player.ischooseCard = false;//未选择标志！
        player.ischooseEdCard = true;//已选择区域的标志！
        player.islevelCard = false;//肉鸽武将标志！！！
        player.draggable = true;
        player.addEventListener('dragstart', (e) => {
            myHome.draggedCard = player;
            e.dataTransfer.effectAllowed = 'move';
            player.style.opacity = '0.5';
        });
        player.addEventListener('dragend', () => {
            myHome.draggedCard = null;
            player.style.opacity = '1';
            Array.from(grid_ed.children).forEach(child => {
                child.classList.remove('yzlh_drag-over');
            });
        });
        player.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            if (myHome.draggedCard && myHome.draggedCard !== player) {
                player.classList.add('yzlh_drag-over');
            }
        });
        player.addEventListener('dragleave', () => {
            player.classList.remove('yzlh_drag-over');
        });
        player.addEventListener('drop', (e) => {
            e.preventDefault();
            player.classList.remove('yzlh_drag-over');
            if (myHome.draggedCard && myHome.draggedCard !== player) {
                if(myHome.draggedCard.ischooseEdCard && player.ischooseEdCard) {
                    const draggedIndex = myHome.draggedCard.chooseEdCardIndex;
                    const targetIndex = player.chooseEdCardIndex;
                    const parent = grid_ed;
                    const referenceNode = draggedIndex < targetIndex ? player.nextSibling : player;
                    parent.removeChild(myHome.draggedCard);
                    parent.insertBefore(myHome.draggedCard, referenceNode);
                    Array.from(grid_ed.children).forEach((child, i) => {
                        child.chooseEdCardIndex = i;
                    });
                    myHome.lastNames = Array.from(grid_ed.children).map(child => child.link).filter(i=> typeof i == 'string');
                } else if(myHome.draggedCard.ischooseCard && player.ischooseEdCard) {
                    const name2 = myHome.draggedCard.link;
                    const targetIndex = player.chooseEdCardIndex;
                    const playerName = player.link;
                    const oldlist = Array.from(grid_ed.children).map(item => item.link).filter(i => typeof i == 'string');
                    if(!oldlist.includes(name2)) {
                        //玩家选择武将时，条件比较宽松
                        grid_ed.removeChild(player);
                        const newPlayer = modeGame.yzlhMode_creatChooseEd(name2, grid_ed);
                        const referenceNode = grid_ed.children[targetIndex] || null;
                        grid_ed.insertBefore(newPlayer, referenceNode);
                        Array.from(grid_ed.children).forEach((child, i) => {
                            child.chooseEdCardIndex = i;
                        });
                        myHome.lastNames = Array.from(grid_ed.children).map(child => child.link).filter(i=> typeof i == 'string');
                    }
                }
            }
        });
        player.addEventListener('dblclick', () => {
            grid_ed.removeChild(player);
            Array.from(grid_ed.children).forEach((child, i) => {
                child.chooseEdCardIndex = i;
            });
            myHome.lastNames = Array.from(grid_ed.children).map(child => child.link).filter(i=> typeof i == 'string');
        });
        grid_ed.appendChild(player);
        player.chooseEdCardIndex = Array.from(grid_ed.children).indexOf(player);
        return player;
    },
    /**
     * 创建肉鸽模式关卡武将
     * @param {string} name 
     * @param {HTMLDivElement} grid_level - 关卡武将区域容器
     * @param {HTMLDivElement} grid_ed - 已选武将区域容器
     */
    yzlhMode_creatRouge(name, grid_level, grid_ed) {
        if(!name || typeof name !== 'string' || !name.length) return name;
        const info = get.character(name);
        if(!info || typeof info !== 'object' || Object.keys(info).length === 0) return name;
        /**@type {HTMLDivElement}*/
        const player = ui.create.buttonPresets.character(name, "character");
        player.classList.add('yzlh_CharacterCard');
        player.ischooseCard = false;//未选择标志！
        player.ischooseEdCard = false;//已选择区域的标志！
        player.islevelCard = true;//肉鸽武将标志！！！
        player.draggable = true;
        player.addEventListener('dragstart', (e) => {
            myHome.draggedCard = player;
            e.dataTransfer.effectAllowed = 'move';
            player.style.opacity = '0.5';
        });
        player.addEventListener('dragend', () => {
            myHome.draggedCard = null;
            player.style.opacity = '1';
            Array.from(grid_level.children).forEach(child => {
                child.classList.remove('yzlh_drag-over');
            });
        });
        player.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            if (myHome.draggedCard && myHome.draggedCard !== player) {
                player.classList.add('yzlh_drag-over');
            }
        });
        player.addEventListener('dragleave', () => {
            player.classList.remove('yzlh_drag-over');
        });
        player.addEventListener('drop', (e) => {
            e.preventDefault();
            player.classList.remove('yzlh_drag-over');
            if (myHome.draggedCard && myHome.draggedCard !== player) {
                if(myHome.draggedCard.islevelCard && player.islevelCard) {
                    const draggedIndex = myHome.draggedCard.levelCardIndex;
                    const targetIndex = player.levelCardIndex;
                    const parent = grid_level;
                    const referenceNode = draggedIndex < targetIndex ? player.nextSibling : player;
                    parent.removeChild(myHome.draggedCard);
                    parent.insertBefore(myHome.draggedCard, referenceNode);
                    Array.from(grid_level.children).forEach((child, i) => {
                        child.levelCardIndex = i;
                    });
                } else if(myHome.draggedCard.ischooseCard && player.islevelCard) {
                    const name2 = myHome.draggedCard.link;
                    const targetIndex = player.levelCardIndex;
                    const playerName = player.link;
                    const oldlist = Array.from(grid_level.children).map(item => item.link).filter(i => typeof i == 'string');
                    const chooseEds = Array.from(grid_ed.children).map(item => item.link).filter(i => typeof i == 'string');
                    const getALLpassedShenqis = modeGet.yzlhMode_levelMap_passed();
                    if(getALLpassedShenqis.includes(name2)) {
                         alert(`${get.translation(name2)}，是您已击败的神祇阵营角色，注意不能替换哦，亲。(#^.^#)`);
                    }
                    if(!oldlist.includes(name2) && !chooseEds.includes(name2) && !getALLpassedShenqis.includes(name2)) {
                        grid_level.removeChild(player);
                        const newPlayer = modeGame.yzlhMode_creatRouge(name2, grid_level, grid_ed);
                        const referenceNode = grid_level.children[targetIndex] || null;
                        grid_level.insertBefore(newPlayer, referenceNode);
                        Array.from(grid_level.children).forEach((child, i) => {
                            child.levelCardIndex = i;
                        });
                    }
                }
            }
        });
        player.addEventListener('dblclick', () => {
            grid_level.removeChild(player);
            Array.from(grid_level.children).forEach((child, i) => {
                child.levelCardIndex = i;
            });
        });
        grid_level.appendChild(player);
        player.levelCardIndex = Array.from(grid_level.children).indexOf(player);
        return player;
    },
    /**
     * 创建特设Boss关卡武将
     * @param {HTMLDivElement} grid_level 
     */
    yzlhMode_creatBoss(grid_level) {
        Array.from(grid_level.children).forEach((child) => child.remove());
        const chars = ['TAF_boss_shenguigaoda','TAF_boss_shenlvbu1','TAF_boss_sunwukong','TAF_boss_yangjian'];
        const creatBoss = (name) => {
            const info = get.character(name);
            if(!info || typeof info !== 'object' || Object.keys(info).length === 0) return name;
            /**@type {HTMLDivElement}*/
            const player = ui.create.buttonPresets.character(name, "character");
            player.classList.add('yzlh_CharacterCard');
            player.clickCount = 0;
            player.getOtherBoos = chars.filter(i => i !== name);
            player.addEventListener('click', () => {
                player.clickCount++;
                if (player.clickCount % 2 === 1) {
                    const others = Array.from(grid_level.children).filter(child => child !== player);
                    others.forEach((child) => child.remove());
                } else {
                    const others = player.getOtherBoos;
                    if(others.length) others.forEach((i) => creatBoss(i));
                }
            });
            grid_level.appendChild(player);
            return player;
        }
        for(const name of chars) {
            const info = get.character(name);
            if(!info || typeof info !== 'object' || Object.keys(info).length === 0) continue;
            creatBoss(name);
        }
    },
    /**
     * 创建特设虎牢关卡武将
     * @param {HTMLDivElement} grid_level
     */
    yzlhMode_creatHuLao(name, grid_level){
        if(!name || typeof name !== 'string' || !name.length) return name;
        const info = get.character(name);
        if(!info || typeof info !== 'object' || Object.keys(info).length === 0) return name;
        /**@type {HTMLDivElement}*/
        const player = ui.create.buttonPresets.character(name, "character");
        player.classList.add('yzlh_CharacterCard');
        grid_level.appendChild(player);
        return player;
    },
    yzlhMode_setHulaoConfig(){
        let hulaoMap = modeGet.yzlhMode_level().hulaoMap;
        let needUpdate = false
        if(hulaoMap.level_1.length !== 5) needUpdate = true;
        if(hulaoMap.level_2.length !== 5) needUpdate = true;
        if(hulaoMap.level_3.length !== 1 || !hulaoMap.level_3.includes('TAF_boss_shenlvbu1')) needUpdate = true;
        if(needUpdate) {
            const characters = [
                ['ice_caoying','ice_lvlingqi','ice_diaochan','ice_zhangqiying','ice_zhangning'],
                ['fire_zhaoxiang','fire_zhangxingcai','fire_jiangwei','fire_guanyinping','fire_baosanniang'],
                ['water_lukang','water_sunshangxiang','water_sunce','water_sunhanhua','water_luxun'],
                ['thunder_caochun','thunder_wangji','thunder_caopi','thunder_wenyang','thunder_zhonghui'],
            ];
            const list = extFunction.fyShuffle(characters).slice(0,2);
            hulaoMap.level_1 = list[0];
            hulaoMap.level_2 = list[1];
            hulaoMap.level_3 = ['TAF_boss_shenlvbu1'];
            game.saveConfig('yzlhMode_level', lib.config.mode_config["yzlhMode"].yzlhMode_level, 'yzlhMode');
            _status.yzlhMode_level = yzlhMode_level;
        }
    },
    /**添加模式规则技*/
    async yzlhMode_addRuleSkills(){//调试完成
        const skillsList = Object.keys(modeSkills);
        for (const skillName of skillsList) {
            await game.addGlobalSkill(skillName);
        }
        if (ui.window) {
            const ruleSkillsDiv = ui.create.div('.ruleSkills-银竹离火');
            ruleSkillsDiv.innerHTML = ``;
            const hoverInfo = ui.create.div('.skill-tooltip', ruleSkillsDiv);
            const updateSkillTooltip = () => {
                hoverInfo.innerHTML = '';
                const currentSkills = Object.keys(modeSkills);
                for(const skill of currentSkills) {
                    const info = get.info(skill);
                    const name = lib.translate[skill];
                    const modeSet = get.info(skill)?.modeSet;
                    if(!modeSet) continue;
                    const skillInfo = get.info(skill)?.skillInfo;
                    if(!skillInfo || typeof skillInfo !== 'function') continue;
                    const result = get.info(skill).getNumConfig();
                    if(typeof result === 'boolean' && !result) continue;
                    if(typeof result === 'number' && result <= 0) continue;
                    const translation = get.info(skill)?.skillInfo();
                    const skillCount = (hoverInfo.innerHTML.match(/[\d]+[.．]/g) || []).length + 1;
                    hoverInfo.innerHTML += `${skillCount}.${name}:<br>　　${translation}<br>`;
                }
            };
            updateSkillTooltip();
            ruleSkillsDiv.addEventListener('mouseenter', updateSkillTooltip);
            ui.window.appendChild(ruleSkillsDiv);
            game.makeDiyDraggable(ruleSkillsDiv, { right: 250, bottom: 180 }, 'TAF_ruleSkills_position');
        }
    },
    /**
     * 重置关卡储存信息
     * @returns { yzlhLevel }
     * @example
     * await modeGame.yzlhMode_clearlevel();
     * await game.yzlhMode_clearlevel();
     */
    async yzlhMode_clearlevel() {
        game.saveConfig('yzlhMode_level', yzlhMode_level, 'yzlhMode');
        _status.yzlhMode_level = yzlhMode_level;
        return lib.config.mode_config["yzlhMode"].yzlhMode_level;
    },
    /**
     * 保持关卡所有信息
     * @returns { yzlhLevel }
     */
    async yzlhMode_saveConfig(arg) {
        game.saveConfig('yzlhMode_level', lib.config.mode_config["yzlhMode"].yzlhMode_level, 'yzlhMode');
        _status.yzlhMode_level = yzlhMode_level;
        return lib.config.mode_config["yzlhMode"].yzlhMode_level;
    },
    /**
     * 肉鸽模式选技能过滤
     * @param {string} skill 
     * @param {Player} [player] 
     */
    yzlhMode_filterSkill(skill, player){
        if(!extGame.yzlhFilterSkills(skill, player)) return false;
        if(modeGet.yzlhMode_mengjunSkills().includes(skill)) return false;
        if(modeGet.yzlhMode_mengjunRewardSkills().includes(skill)) return false;
        const bannedTypes = [
            "主公技","限定技","觉醒技","隐匿技","势力技",
            "使命技","阵法技","主将技","副将技","君主技",
            "Charlotte","宗族技","威主技"
        ];
        let categories = get.skillCategoriesOf(skill, player);
        if(bannedTypes.some(i => categories.includes(i))) return false;
        return true;
    },
    /**
     * @param {string} item 
     * @param {*} type 
     * @param {*} position 
     * @param {*} noclick 
     * @param {HTMLDivElement} node 
     * @returns 
     */
    rewardsButton(item, type = "character", position, noclick, node){
        node = ui.create.buttonPresets.character(item, "character", position, noclick);
        const info = lib.character[item] || get.character(item);
        const getSkills = () => {
            const getSkills = [];
            if(info) {
                const skills = info.skills;
                if(skills && skills.length) {
                    const filterSkills = skills.filter((skill) => modeGame.yzlhMode_filterSkill(skill, get.player()));
                    getSkills.push(...filterSkills);
                }
            }
            return getSkills;
        };
        const skills = getSkills();
        if (skills.length) {
            const skillstr = skills.map(i => `[${get.translation(i)}]`).join("<br>");
            const skillnode = ui.create.caption(`<div class="text" data-nature=${get.groupnature(info[1], "raw")}m style="font-family: ${lib.config.name_font || "xinwei"},xinwei">${skillstr}</div>`, node);
            skillnode.style.left = "2px";
            skillnode.style.bottom = "2px";
        }
        node._customintro = function (uiintro, evt) {
            const character = node.link, characterInfo = get.character(node.link);
            let capt = get.translation(character);
            if (characterInfo) {
                capt += `&nbsp;&nbsp;${get.translation(characterInfo.sex)}`;
                let charactergroup;
                const charactergroups = get.is.double(character, true);
                if (charactergroups) {
                    charactergroup = charactergroups.map(i => get.translation(i)).join("/");
                } else {
                    charactergroup = get.translation(characterInfo.group);
                }
                capt += `&nbsp;&nbsp;${charactergroup}`;
            }
            uiintro.add(capt);
            if (lib.characterTitle[node.link]) {
                uiintro.addText(get.colorspan(lib.characterTitle[node.link]));
            }
            for (let i = 0; i < skills.length; i++) {
                if (lib.translate[skills[i] + "_info"]) {
                    let translation = lib.translate[skills[i] + "_ab"] || get.translation(skills[i]).slice(0, 2);
                    if (lib.skill[skills[i]] && lib.skill[skills[i]].nobracket) {
                        uiintro.add('<div><div class="skilln">' + get.translation(skills[i]) + "</div><div>" + get.skillInfoTranslation(skills[i]) + "</div></div>");
                    } else {
                        uiintro.add('<div><div class="skill">【' + translation + "】</div><div>" + get.skillInfoTranslation(skills[i]) + "</div></div>");
                    }
                    if (lib.translate[skills[i] + "_append"]) {
                        uiintro._place_text = uiintro.add('<div class="text">' + lib.translate[skills[i] + "_append"] + "</div>");
                    }
                }
            }
        };
        return node;
    },
    /**
     * @param {string} item 
     * @param {*} type 
     * @param {*} position 
     * @param {*} noclick 
     * @param {HTMLDivElement} node 
     * @returns 
     */
    rewardsButton2(item, type = "character", position, noclick, node){
        node = ui.create.buttonPresets.character(item, "character", position, noclick);
        const info = lib.character[item] || get.character(item);
        const getSkills = () => {
            const getSkills = [];
            if(info) {
                const skills = info.skills;
                if(skills && skills.length) {
                    const filterSkills = skills.filter((skill) => modeGet.yzlhMode_mengjunRewardSkills().includes(skill));
                    getSkills.push(...filterSkills);
                }
            }
            return getSkills;
        };
        const skills = getSkills();
        if (skills.length) {
            const skillstr = skills.map(i => `[${get.translation(i)}]`).join("<br>");
            const skillnode = ui.create.caption(`<div class="text" data-nature=${get.groupnature(info[1], "raw")}m style="font-family: ${lib.config.name_font || "xinwei"},xinwei">${skillstr}</div>`, node);
            skillnode.style.left = "2px";
            skillnode.style.bottom = "2px";
        }
        node._customintro = function (uiintro, evt) {
            const character = node.link, characterInfo = get.character(node.link);
            let capt = get.translation(character);
            if (characterInfo) {
                capt += `&nbsp;&nbsp;${get.translation(characterInfo.sex)}`;
                let charactergroup;
                const charactergroups = get.is.double(character, true);
                if (charactergroups) {
                    charactergroup = charactergroups.map(i => get.translation(i)).join("/");
                } else {
                    charactergroup = get.translation(characterInfo.group);
                }
                capt += `&nbsp;&nbsp;${charactergroup}`;
            }
            uiintro.add(capt);
            if (lib.characterTitle[node.link]) {
                uiintro.addText(get.colorspan(lib.characterTitle[node.link]));
            }
            for (let i = 0; i < skills.length; i++) {
                if (lib.translate[skills[i] + "_info"]) {
                    let translation = lib.translate[skills[i] + "_ab"] || get.translation(skills[i]).slice(0, 2);
                    if (lib.skill[skills[i]] && lib.skill[skills[i]].nobracket) {
                        uiintro.add('<div><div class="skilln">' + get.translation(skills[i]) + "</div><div>" + get.skillInfoTranslation(skills[i]) + "</div></div>");
                    } else {
                        uiintro.add('<div><div class="skill">【' + translation + "】</div><div>" + get.skillInfoTranslation(skills[i]) + "</div></div>");
                    }
                    if (lib.translate[skills[i] + "_append"]) {
                        uiintro._place_text = uiintro.add('<div class="text">' + lib.translate[skills[i] + "_append"] + "</div>");
                    }
                }
            }
        };
        return node;
    },
    /**
     * 游戏进场保存玩家信息，分配技能奖励！
     * @param {GameEvent} event 
     */
    async yzlhMode_saveConfig_init(event) {
        let levelConfig = modeGet.yzlhMode_level();
        const mengjuns = modeGet.yzlhMode_mengjuns(true);
        const shenqis = modeGet.yzlhMode_shenqis(true);
        if(mengjuns.length) {
            const storage = levelConfig.storage;
            const list = Object.keys(storage);
            for(let i = 0; i < list.length; i++) {
                const key = list[i];
                const mengjun = mengjuns[i];
                if(mengjun) {
                    storage[key].name = mengjun.name;
                    storage[key].playerid = mengjun.playerid;
                } else {
                    storage[key].name = undefined;
                    storage[key].playerid = undefined;
                }
            }   
        }
        levelConfig.name = event.modeName;
        const levelDiv = ui.create.div('.level-银竹离火');
        levelDiv.innerHTML = modeGet.yzlhMode_levelName();
        game.makeDiyDraggable(levelDiv, { left: 8, top: 112 }, 'TAF_level_position');
        if(event.modeName === '肉鸽模式') {
            const num = levelConfig.level;
            if(num === 0) levelConfig.level = 1;
            levelConfig.levelMap.now = {};
            levelConfig.levelMap.now[levelConfig.level] = shenqis.map(i => i.name);
            levelDiv.innerHTML = `<font color='#EE9A00'>肉鸽模式：第${levelConfig.level}关</font>`;
            const bool = modeGet.yzlhMode_SkillConfig('rule_07');
            if(bool) {
                const add = Math.min(30, Math.max(Math.floor((levelConfig.level - 1) / 3), 0));
                for(const shenqi of shenqis) {
                    const maxHpNum = shenqi.maxHp + add;
                    shenqi.maxHp = maxHpNum;
                    const hpNum = shenqi.hp + add;
                    shenqi.hp = hpNum;
                    shenqi.update();
                }
            }
        } else if(event.modeName === '虎牢模式') {
            let hulaoMap = modeGet.yzlhMode_level().hulaoMap;
            levelDiv.innerHTML = `<font color='#EE9A00'>虎牢模式：第${hulaoMap.level}关</font>`;
            const lx = hulaoMap.level + 2;
            if(hulaoMap.level < 3) {
                for(const shenqi of shenqis) {
                    const maxHpNum = shenqi.maxHp * lx;
                    shenqi.maxHp = maxHpNum;
                    const hpNum = Math.ceil(maxHpNum * 0.75);
                    shenqi.hp = hpNum;
                    shenqi.update();
                }
            }
        }
        ui.window.appendChild(levelDiv);
        game.log('欢迎来到：', modeGet.yzlhMode_levelName() ,'；主公，祝你好运，加油！');
        setTimeout(() => {
            if(game.me){
                game.me.$fullscreenpop(modeGet.yzlhMode_levelName(), "fire");
            }
        }, 1500);
        for(const mengjun of modeGet.yzlhMode_mengjuns(true)) {
            const RewardSkills = modeGet. yzlhMode_UpdateRewardSkills(mengjun);
            await mengjun.addSkill(RewardSkills);
            const storage = modeGet.yzlhMode_storage(mengjun);
            if(storage.base > 0) {
                const maxHpNum = mengjun.maxHp + Math.min(3, storage.base);
                const hpNum = mengjun.hp + Math.min(3, storage.base);
                mengjun.maxHp = maxHpNum;
                mengjun.hp = hpNum;
                mengjun.update();
            }
        }
        await modeGame.yzlhMode_saveConfig();
    },
    /**
     * 移除一名玩家
     */
    yzlhMode_removePlayer(player) {
        if (_status.roundStart == player) {
            _status.roundStart = player.next || player.getNext() || game.players[0];
        }
        const players = game.players.concat(game.dead);
        player.style.left = `${player.getLeft()}px`;
        player.style.top = `${player.getTop()}px`;
        if (player == void 0) {
            player = game.dead[0] || game.me.next;
        }
        const position = parseInt(player.dataset.position);
        players.forEach((value) => {
            if (parseInt(value.dataset.position) > position) {
                value.dataset.position = parseInt(value.dataset.position) - 1;
            }
        });
        if (player.isAlive()) {
            player.next.previous = player.previous;
            player.previous.next = player.next;
        }
        player.nextSeat.previousSeat = player.previousSeat;
        player.previousSeat.nextSeat = player.nextSeat;
        player.delete();
        game.players.remove(player);
        game.dead.remove(player);
        ui.arena.setNumber(players.length - 1);
        player.removed = true;
        if (player == game.me) {
            ui.me.hide();
            ui.auto.hide();
            ui.wuxie.hide();
        }
        setTimeout(() => player.removeAttribute("style"), 500);
        return player;
    },
    /**
     * @example
     * await game.yzlhMode_State();
     */
    async yzlhMode_State() {
        if (ui.auto.classList.contains("hidden")) ui.auto.classList.remove("hidden");
        const clearUI = async () => {
            /**@type {Player[]} */
            const allPlayers = game.players.concat(game.dead);
            await Promise.all(allPlayers.map(i => {
                const cards = i.getCards('hesjx');
                if(cards && cards.length) {
                    cards.forEach(card => {
                        card.fix();
                        card.remove();
                        card.destroyed = true;
                    });
                }
                i.directgains(i.getCards('h'));
            }));
            game.updateRoundNumber();
            const divNames = ['special', 'cardPile', 'discardPile', 'historybar', 'sidebar', 'sidebar3'];
            await Promise.all(divNames.map(i => {
                const div = ui[i];
                if(div) {
                    div.innerHTML = '';
                    console.log([i,div]);
                }
            }));
            if (ui.thrown && ui.thrown.length > 0) {
                for (var i = 0; i < ui.thrown.length; i++) {
                    ui.thrown[i].remove();
                }
            }
            await Promise.all(allPlayers.map(i => {
                i.clearSkills();
                modeGame.yzlhMode_removePlayer(i);//用旧函数
            }));
            ui.clear();
            ui.mebg.remove();
            ui.me.remove();
            ui.handcards1Container.remove();
            ui.handcards2Container.remove();
            document.querySelectorAll('.dialog').forEach(el => {
                if (!el.classList.contains('menu')) {
                    el.remove();
                }
            });
            if(ui.controls) {
                await Promise.all(ui.controls.map(i => i.innerHTML = ''));
            }
        };
        await clearUI();
        const clearStatus = async () => {
            _status.gameStarted = false;
            _status.gameDrawed = false;
            _status.ai = {};
            _status.skillaudio = [];
            _status.lastdragchange = [];
            _status.dieClose = [];
            _status.dragline = [];
            _status.dying = [];
            _status.globalHistory = [{
                cardMove: [],
                custom: [],
                useCard: [],
                changeHp: [],
                everything: []
            }];
            _status.cardtag = {
                yingbian_zhuzhan: [],
                yingbian_kongchao: [],
                yingbian_fujia: [],
                yingbian_canqu: [],
                yingbian_force: []
            };
            _status.renku = [];
            _status.sxrmConnectCards = [];
            _status.prehidden_skills = [];
            _status.postReconnect = {};
            _status.roundStart = void 0;
            _status.roundSkipped = void 0;
            _status.lastPhasedPlayer = void 0;
            _status.currentPhase = void 0;
            const cards = _status.discarded;
            if(cards && cards.length) {
                cards.forEach(card => {
                    card.fix();
                    card.remove();
                    card.destroyed = true;
                });
            }
            _status.discarded = [];
            const firstEvent = _status.eventManager.eventStack[0];
            if(get.itemtype(firstEvent) == 'event') {
                firstEvent.after = [];
                firstEvent.childEvents = [];
                _status.eventManager.eventStack = [firstEvent];
                _status.eventManager.rootEvent = firstEvent;
            }
        };
        await clearStatus();
        const clearGame = async () => {
            game.players = [];
            game.dead = [];
            game.imported = [];
            game.playerMap = {};
            game.dataRequestMap = {};
            game.phaseNumber = 0;
            game.roundNumber = 0;
            game.shuffleNumber = 0;
            game.promises = new GamePromises();
            game.me = void 0;
            game.chess = void 0;
            game.zhu = void 0;
        };
        await clearGame();
        if (CacheContext && typeof CacheContext.removeCacheContext === 'function') {
            try {
                CacheContext.removeCacheContext();
            } catch (e) {
                console.warn('清理缓存失败:', e);
            }
        }
        game.delay();
        game.pause();
    },
};