import { lib, game, ui, get, ai, _status } from '../../../../../noname.js';
export const createMenu = {
    setpackageCharacter : function(Packname,info) {
        const getmenu = ui?.create?.menu;
        if (!getmenu) return '本体菜单配置读取失败!';
        const originLoading = ui.create.menu;
        ui.create.menu = function() {
            const result = originLoading.apply(this, arguments);
            const characterPack = Array.from(document.getElementsByTagName('div')).find(div => div.innerHTML === '武将');
            if (characterPack) {
                const originClick = characterPack.onclick || function () { };
                characterPack.onclick = () => {
                    originClick.apply(this, arguments);
					const targetPackage = Packname;
					const allPackages = Array.from(document.querySelectorAll('.menubutton.large'));
					const findtargetPackage = allPackages.find(div => div.innerHTML === targetPackage);
					if (findtargetPackage) {
						const originClick2 = findtargetPackage.onclick || function () { };
						findtargetPackage.onclick = () => {
							originClick2.apply(this, arguments);
							const targetMenus = document.querySelector('.menu-buttons.leftbutton');
							if (targetMenus && !targetMenus.init) {
								targetMenus.init = true;
								const cfgNodes = targetMenus.querySelectorAll('.config.toggle');
								for (let i = 0; i < cfgNodes.length; i++) {
                                    for (const key in info) {
                                        const value = info[key];
                                        if (cfgNodes[i].textContent.includes('点将') && key === '前言' && typeof value === 'string') {
                                            const addIntro = document.createElement('div');
                                            addIntro.classList.add('config', 'pointerspan');
                                            addIntro.innerHTML = value;
                                            cfgNodes[i].parentNode.insertBefore(addIntro, cfgNodes[i]);
                                        } else {
                                            if (cfgNodes[i].textContent.includes(key) && typeof value === 'string') {
                                                const addIntro = document.createElement('div');
                                                addIntro.classList.add('config', 'pointerspan');
                                                addIntro.innerHTML = value;
                                                cfgNodes[i].parentNode.insertBefore(addIntro, cfgNodes[i].nextSibling);
                                                if (key === '测试专属' || key === '群友专属') {
                                                    const addIntroClick = addIntro.onclick || function () { };
                                                    addIntro.onclick = () => {
                                                        addIntroClick.apply(this, arguments);
                                                        let numbers = [1,2,3,4];
                                                        if(_status.chooseCharacter_bgm) {
                                                            numbers = numbers.filter(num => num !== _status.chooseCharacter_bgm);
                                                        }
                                                        const num = numbers.randomGet();
                                                        _status.chooseCharacter_bgm = num;
                                                        const name = 'daqiao' + num;
                                                        game.playAudio("..", "extension", "银竹离火/audio/effect/setpackage", name);
                                                    };
                                                }
                                            }
                                        }
                                    }
								}
							}
						};
					}
                };
            }
            return result;
        };
    },
    setpackageCard : function(Packname,info) {
        const getmenu = ui?.create?.menu;
        if (!getmenu) return '本体菜单配置读取失败!';
        const originLoading = ui.create.menu;
        ui.create.menu = function() {
            const result = originLoading.apply(this, arguments);
            const cardPack = Array.from(document.getElementsByTagName('div')).find(div => div.innerHTML === '卡牌');
            if (cardPack) {
                const originClick = cardPack.onclick || function () { };
                cardPack.onclick = () => {
                    originClick.apply(this, arguments);
                    const targetPackage = Packname;
                    const allPackages = Array.from(document.querySelectorAll('.menubutton.large'));
                    const findtargetPackage = allPackages.find(div => div.innerHTML === targetPackage);
                    if (findtargetPackage) {
                        const originClick2 = findtargetPackage.onclick || function () { };
                        findtargetPackage.onclick = () => {
                            originClick2.apply(this, arguments);
							const targetMenus = document.querySelector('.menu-buttons.leftbutton');
                            if (targetMenus && !targetMenus.init) {
                                targetMenus.init = true;
                                const cfgNodes = targetMenus.querySelectorAll('.config.toggle');
                                for (let i = 0; i < cfgNodes.length; i++) {
                                    const cfgNode = cfgNodes[i];
                                    if (cfgNode.textContent === '开启') {
                                        for (const key in info) {
                                            const value = info[key];
                                            if(key === '前言' && typeof value === 'string') {
                                                const addIntro = document.createElement('div');
                                                addIntro.classList.add('config', 'pointerspan');
                                                addIntro.innerHTML = value;
                                                cfgNodes[i].parentNode.insertBefore(addIntro, cfgNode.nextSibling);
                                            }
                                        }
                                    }
                                }
                            }
                        };
                    }
                }
            }
            return result;
        };
    },
};
export {
    createMenu as default
};