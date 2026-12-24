const yzlhSkillTipFunc = {
    nameColor:(string)=>{
        if(!string || typeof string !=='string') return '';
        return `<span style='color:#0088CC;font-weight:bold;position:relative;display:inline-block;'>${string}<span style='position:absolute;left:0;bottom:-1px;width:100%;height:1px;background-color:#FF2400;'></span></span>`;
    },
    /**@param {string} string */
    infoColor:(string)=>{
        if(!string || typeof string !=='string') return '';

        // ========== 第零步：提取并保护已有的 HTML 样式 ==========
        const preservedContent = [];
        const htmlTagRegex = /<font[^\u003e]*>[^\u003c]*<\/font>/gi;

        string = string.replace(htmlTagRegex, (match) => {
            const index = preservedContent.length;
            preservedContent.push(match);
            return `{{PRESERVED_${index}}}`;
        });

        const escapeRegex = (str) => {
            const specialChars = ['.', '*', '+', '?', '^', '$', '{', '}', '(', ')', '|', '[', ']', '\\\\'];
            let result = str;
            for (const char of specialChars) {
                result = result.split(char).join('\\\\' + char);
            }
            return result;
        };

        // 存储所有已处理的区域 {start, end}
        const processedRanges = [];

        // ========== 第一步：处理特殊格式标签 ==========
        let result = string;

        // 1. 处理 〖...〗 格式 - #0088CC
        const bracketsRegex = /〖([\u4e00-\u9fa5a-zA-Z0-9]+)〗/g;
        result = result.replace(bracketsRegex, (match, content, offset) => {
            processedRanges.push({ start: offset, end: offset + match.length });
            return `〖<font color= #0088CC><b>${content}</b></font>〗`;
        });

        // 2. 处理 「.../...」 格式（含斜杠） - #EE9A00
        const slashRegex = /「([\u4e00-\u9fa50-9]+(?:\/[\u4e00-\u9fa50-9]+)+)」/g;
        result = result.replace(slashRegex, (match, content, offset) => {
            // 检查是否已被处理
            const isProcessed = processedRanges.some(r => offset >= r.start && offset < r.end);
            if (isProcessed) return match;

            processedRanges.push({ start: offset, end: offset + match.length });
            const parts = content.split('/');
            const formattedParts = parts.map(part => `<font color= #EE9A00><b>${part}</b></font>`);
            return `「${formattedParts.join('/')}」`;
        });

        // 3. 处理 「...丨...」 格式（含竖线） - #0088CC
        const pipeRegex = /「([\u4e00-\u9fa50-9]+(?:丨[\u4e00-\u9fa50-9]+)+)」/g;
        result = result.replace(pipeRegex, (match, content, offset) => {
            const isProcessed = processedRanges.some(r => offset >= r.start && offset < r.end);
            if (isProcessed) return match;

            processedRanges.push({ start: offset, end: offset + match.length });
            const parts = content.split('丨');
            const formattedParts = parts.map(part => `<font color= #0088CC><b>${part}</b></font>`);
            return `「${formattedParts.join('丨')}」`;
        });

        // 4. 处理单独的 「...」 格式 - #0088CC
        const singleBracketRegex = /「([\u4e00-\u9fa50-9]+)」/g;
        result = result.replace(singleBracketRegex, (match, content, offset) => {
            const isProcessed = processedRanges.some(r => offset >= r.start && offset < r.end);
            if (isProcessed) return match;

            processedRanges.push({ start: offset, end: offset + match.length });
            return `「<font color= #0088CC><b>${content}</b></font>」`;
        });

        // ========== 第二步：处理完整语句（排除第一步已处理的内容） ==========
        let plainText = result;
        processedRanges.sort((a, b) => b.end - a.end);
        processedRanges.forEach(range => {
            plainText = plainText.substring(0, range.start) + plainText.substring(range.end);
        });

        // 在纯文本中匹配完整语句
        const getredRegExp = () => {
            const list1 = [
                '每轮游戏限一次完整转换', '回合内下个阶段开始前','则新的一轮开始前',
                '延时类锦囊牌','Min','min','Max','max','琴音','书笔','注解',
            ];
            const list2 = () => {
                const getlist = ['本回合限','该回合限','每回合限','本阶段限','该阶段限','每轮限','每轮游戏限','出牌阶段限','每名其他角色限','每名角色限'];
                const start = ['本回合','本阶段','每回合','每轮','每轮游戏','出牌阶段'];
                const end = ['每项限','每名角色限','每名其他角色限','每名角色每项限','每名角色此项限','每名其他角色每项限','每名其他角色此项限'];
                let list = [];
                for (const s of start) {
                    for (const e of end) {
                        list.push(s + e);
                    }
                }
                return getlist.concat(list);
            };
            const result = [];
            for (const str of list1) {
                result.push(new RegExp(escapeRegex(str), 'g'));
            }
            for(const str of list2()) {
                const pattern = `${escapeRegex(str)}\\s*(\\d+|[一二两三四五六七八九十百千万亿壹贰叁伍陆柒捌玖拾]+)次`;
                result.push(new RegExp(pattern, 'g'));
            }
            return result;
        };

        const getblueRegExp = () => {
            const list = [
                '若该回合当前本技能使用次数大于你已损失体力值数，则你将区域内牌数调整至四翻面横置并受到一点⚡伤害，然后本技能失效至该回合结束。',
                '整体四项为循环列表，每被选择一项移除一项；且目标角色在其下个回合结束前无法选择已选项',
                '若该回合当前本技能使用次数大于你已损失体力值数，则你将区域内牌数调整至三翻面横置并受到一点无来源的⚡伤害，然后本技能失效至该回合结束。',
                '当获取标记数等于三时，选择一名其他角色与其均横置并弃置一张牌，然后本技能失效至该回合结束。',
                '若该回合本技能使用次数不小于七时，本技能失效至该回合结束。',
                '若该回合当前本技能使用次数大于其已损失体力值数，则你将区域内牌数调整至三翻面横置并受到一点无来源的🔥伤害，然后本技能失效至该回合结束。',
                '若该回合当前本技能使用次数大于你已损失体力值数，则你将区域内牌数调整至体力值上限数且暂时横置无法解除，然后本技能失效至该回合结束。',
                '弃X张牌并选择一名手牌数与体力值上限不同且可使用“雷杀”的角色',
                '摸X张牌',
                '横置一名角色，令其弃一张同此牌花色的牌',
                '重铸一张不为此牌花色的牌，然后弃一张牌',
                '然后本技能失效至该回合结束',
                '棋势','画意','力烽','地机','中枢','气海','天冲',
                '回合开始前/阶段开始前/回合结束前',
                '阶段信息/回合信息',
                '每回合限一次，你可以摸一张牌。',
            ];
            const result = [];
            for(const str of list) {
                result.push(new RegExp(escapeRegex(str), 'g'));
            }
            return result;
        };

        // 获取所有在纯文本中匹配到的完整语句
        const matchedFullSentences = new Set();

        getredRegExp().forEach(reg => {
            let match;
            while ((match = reg.exec(plainText)) !== null) {
                matchedFullSentences.add({ text: match[0], color: '#FF2400' });
            }
        });

        getblueRegExp().forEach(reg => {
            let match;
            while ((match = reg.exec(plainText)) !== null) {
                matchedFullSentences.add({ text: match[0], color: '#0088CC' });
            }
        });

        // 应用完整语句的格式（只在未处理区域）
        matchedFullSentences.forEach(item => {
            result = result.replace(new RegExp(escapeRegex(item.text), 'g'), `<font color= ${item.color}><b>${item.text}</b></font>`);
        });
        matchedFullSentences.forEach(item => {
            const regex = new RegExp(escapeRegex(item.text), 'g');
            let match;
            while ((match = regex.exec(result)) !== null) {
                processedRanges.push({ start: match.index, end: match.index + match[0].length });
            }
        });

        // ========== 第三步：处理关键词（排除前两步已处理的内容） ==========
        plainText = result;
        processedRanges.sort((a, b) => b.end - a.end);
        processedRanges.forEach(range => {
            plainText = plainText.substring(0, range.start) + plainText.substring(range.end);
        });

        const skillsTypes = ["势力转换技","非锁定技","锁定技","主公技","限定技","觉醒技","转换技","隐匿技","宗族技","势力技","使命技","蓄力技","阵法技","主将技","副将技","君主技","蓄能技","Charlotte","昂扬技","持恒技","连招技","威主技","战场技","衍生技","羁绊技","神隐技","状态技","光环技","绝恒技"];
        const blackSymbols = ["♠", "♣"];  // #0088CC
        const redSymbols = ["♥", "♦"];    // #FF2400
        const letters = ["X", "Y", "Z"];   // #0088CC
        const lingyu_in = ["领域内"];   // <span class=firetext>${'领域内'}</span>
        const lingyu_out = ["领域外"];   // <span class=bluetext>${'领域外'}</span>
        const matchedKeywords = new Set();
        skillsTypes.forEach(keyword => {
            if (plainText.includes(keyword)) {
                matchedKeywords.add({ text: keyword, color: '#FF2400' });
            }
        });
        blackSymbols.forEach(symbol => {
            if (plainText.includes(symbol)) {
                matchedKeywords.add({ text: symbol, color: '#0088CC' });
            }
        });
        redSymbols.forEach(symbol => {
            if (plainText.includes(symbol)) {
                matchedKeywords.add({ text: symbol, color: '#FF2400' });
            }
        });
        letters.forEach(symbol => {
            if (plainText.includes(symbol)) {
                matchedKeywords.add({ text: symbol, color: '#0088CC' });
            }
        });
        lingyu_in.forEach(keyword => {
            if (plainText.includes(keyword)) {
                matchedKeywords.add({ text: keyword, html: `<span class=firetext>${keyword}</span>` });
            }
        });
        lingyu_out.forEach(keyword => {
            if (plainText.includes(keyword)) {
                matchedKeywords.add({ text: keyword, html: `<span class=bluetext>${keyword}</span>` });
            }
        });
        matchedKeywords.forEach(item => {
            result = result.replace(new RegExp(escapeRegex(item.text), 'g'), item.html || `<font color= ${item.color}><b>${item.text}</b></font>`);
        });

        // ========== 最后一步：还原已保护的 HTML 内容 ==========
        preservedContent.forEach((content, index) => {
            result = result.replace(`{{PRESERVED_${index}}}`, content);
        });

        return result;
    },
    /**
     * 为弹窗添加拖动功能
     * @param {Dialog | HTMLElement} dialog 
     */
    makePoptipDraggable(dialog) {
      if (!dialog || dialog._yzlhDraggable) return;
      dialog._yzlhDraggable = true;
      let dragging = false;
      let moved = false;
      let startX = 0;
      let startY = 0;
      let startLeft = 0;
      let startTop = 0;
      const getPos = (e) => {
          const t = e.touches ? e.touches[0] : e;
          return { x: t.clientX, y: t.clientY };
      };
      const onMove = (e) => {
          if (!dragging) return;
          const pos = getPos(e);
          const dx = pos.x - startX;
          const dy = pos.y - startY;
          if (Math.abs(dx) + Math.abs(dy) > 3) {
              moved = true;
          }
          dialog.style.left = (startLeft + dx) + "px";
          dialog.style.top = (startTop + dy) + "px";
          if (e.cancelable) {
              e.preventDefault();
          }
      };
      const onUp = () => {
          dragging = false;
          window.removeEventListener("mousemove", onMove);
          window.removeEventListener("mouseup", onUp);
          window.removeEventListener("touchmove", onMove);
          window.removeEventListener("touchend", onUp);
      };
      const onDown = (e) => {
          const target = e.target;
          if (target && target.closest && target.closest("button, a, input, textarea, select, [contenteditable]")) {
              return;
          }
          const pos = getPos(e);
          dragging = true;
          moved = false;
          startX = pos.x;
          startY = pos.y;
          startLeft = dialog.offsetLeft;
          startTop = dialog.offsetTop;
          if (dialog.style.transform) {
              dialog._yzlhOriginalTransform = dialog.style.transform;
              dialog.style.transform = "";
          }
          window.addEventListener("mousemove", onMove);
          window.addEventListener("mouseup", onUp);
          window.addEventListener("touchmove", onMove, { passive: false });
          window.addEventListener("touchend", onUp);
          if (e.cancelable) {
              e.preventDefault();
          }
      };
      dialog.addEventListener("mouseleave", (e) => {
          if (dragging) {
              e.stopPropagation();
              e.stopImmediatePropagation();
          }
      }, true);
      dialog.addEventListener("click", (e) => {
          if (moved) {
              e.stopPropagation();
              e.stopImmediatePropagation();
              moved = false;
          }
      }, true);
      dialog.addEventListener("mousedown", onDown);
      dialog.addEventListener("touchstart", onDown, { passive: false });
    },
};
export {
    yzlhSkillTipFunc
}