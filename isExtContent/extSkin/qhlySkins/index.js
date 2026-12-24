import { lib, game, ui, get, ai, _status } from "../../../../../noname.js";
import skinsMap from "../yzlhSkins/index.js";
import { extGet } from '../../main.js';
import gonglve from './gonglve.js';
const list = [`输出`, `生存`, `过牌`, `控制`, `辅助`, `难度`];
const colotItem = ['red', 'green', 'blue', 'navy', 'deeppink', 'brown'];
const getConfig = Boolean(game.getExtensionConfig("银竹离火", "TAFset_SkillsTips"));
/**将本扩展皮肤格式转换为qhly格式 */
const creatqhlySkin = () => {
    const skininfo = {};
    for(const [name, skins] of skinsMap) {
        for(const skin of skins) {
            if(skin.skinid === name) continue;
            skininfo[skin.skinid] = {
                info: skin.painter,
                level: skin.level,
                order: skin.order,
                translation: skin.translation,
                skill: {},
            };
            const voice = skin.voice;
            if(!voice) continue;
            const { skill , die } = voice;
            let allSkills = skin.skills;
            if(!getConfig) {
                const derivation = skin.derivation;
                allSkills = allSkills.concat(derivation);
            }
            for(let i = 0; i < allSkills.length; i++) {
                const skillName = allSkills[i];
                if(skill.hasOwnProperty(skillName)) {
                    skininfo[skin.skinid].skill[skillName] = { order: i + 1, content: ``};
                    const list = skill[skillName];
                    skininfo[skin.skinid].skill[skillName].content = list.join(`<br>`);
                }
            }
            skininfo[skin.skinid].skill['die'] = { content: ``};
            skininfo[skin.skinid].skill['die'].content = die.join(`<br>`);
        }
    }
    return skininfo;
};
const qhlyExtSkin = {
    isExt: true,
    filterCharacter: (name) => extGet.yzlhCharacters(false).includes(name),
    characterNameTranslate: (name) => get.translation(name),
    characterTaici: (name) => {
        const taici = {};
        const skins = skinsMap.get(name);
        if (!skins) return taici;
        for (const skin of skins) {
            if(name !== skin.skinid) continue;
            const voice = skin.voice;
            if(!voice) continue;
            const { skill , die } = voice;
            let allSkills = skin.skills;
            if(!getConfig) {
                const derivation = skin.derivation;
                allSkills = allSkills.concat(derivation);
            }
            for(let i = 0; i < allSkills.length; i++) {
                const skillName = allSkills[i];
                if(skill.hasOwnProperty(skillName)) {
                    taici[skillName] = { order: i + 1, content: ``};
                    const list = skill[skillName];
                    taici[skillName].content = list.join(`<br>`);
                }
            }
            taici['die'] = { content: ``};
            taici['die'].content = die.join(`<br>`);
            break;
        }
        return taici;
    },
    originSkinInfo: (name) => {
        const skins = skinsMap.get(name);
        if (!skins) return ``;
        for (const skin of skins) {
            if(name !== skin.skinid) continue;
            return skin.painter;
        }
        return ``;
    },
    characterGonglve: (name) => {
        const gl = gonglve[name];
        if (!gl) return;
        if (typeof gl == 'string') return gl;
        const score = gl.score;
        const maxScore = 5;
        const n = score.length;
        // ===== 雷达图大小相关参数，调大小主要改下面这几个 =====
        const size = 320;             // 【画布大小】整个 SVG 的宽高，调大雷达图整体变大
        const cx = size / 2;          // 中心点 x，随 size 自动算，一般不用改
        const cy = size / 2;          // 中心点 y，随 size 自动算，一般不用改
        const radius = size / 2 - 44; // 【实际半径】网格多边形到中心的距离。44 是给外侧标签留的边距，
                                      //   想让图形更撑满就减小这个数；想给标签多留点空就增大它
        const startAngle = 120;       // 第一个轴（输出）的起始角度，改它会旋转整个雷达图的朝向
        const labelOffset = maxScore + 1.2; // 【标签位置】标签放在第几圈上。越大标签离中心越远（越靠外）
        const svgNS = 'http://www.w3.org/2000/svg';
        const pointAt = function (value, i) {
            const angle = (startAngle - i * (360 / n)) * Math.PI / 180;
            const r = (value / maxScore) * radius;
            return [cx + r * Math.cos(angle), cy - r * Math.sin(angle)];
        };
        const svg = document.createElementNS(svgNS, 'svg');
        svg.setAttribute('width', size);
        svg.setAttribute('height', size);
        svg.style.display = 'block';
        svg.style.margin = '0 auto';
        for (let level = 1; level <= maxScore; level++) {
            const pts = [];
            for (let i = 0; i < n; i++) {
                const p = pointAt(level, i);
                pts.push(p[0] + ',' + p[1]);
            }
            const grid = document.createElementNS(svgNS, 'polygon');
            grid.setAttribute('points', pts.join(' '));
            grid.setAttribute('fill', 'none');
            grid.setAttribute('stroke', 'red');
            grid.setAttribute('stroke-width', level === maxScore ? '1.5' : '1');
            if (level < maxScore) grid.setAttribute('stroke-dasharray', '3,3');
            svg.appendChild(grid);
        }
        for (let i = 0; i < n; i++) {
            const p = pointAt(maxScore, i);
            const axis = document.createElementNS(svgNS, 'line');
            axis.setAttribute('x1', cx);
            axis.setAttribute('y1', cy);
            axis.setAttribute('x2', p[0]);
            axis.setAttribute('y2', p[1]);
            axis.setAttribute('stroke', 'red');
            axis.setAttribute('stroke-width', '1');
            axis.setAttribute('stroke-dasharray', '3,3');
            svg.appendChild(axis);
        }
        const dataPts = [];
        for (let i = 0; i < n; i++) {
            const p = pointAt(score[i], i);
            dataPts.push(p[0] + ',' + p[1]);
        }
        const dataPoly = document.createElementNS(svgNS, 'polygon');
        dataPoly.setAttribute('points', dataPts.join(' '));
        dataPoly.setAttribute('fill', 'rgba(30, 144, 255, 0.25)');
        dataPoly.setAttribute('stroke', '#1e90ff');
        dataPoly.setAttribute('stroke-width', '2');
        svg.appendChild(dataPoly);
        for (let i = 0; i < n; i++) {
            const p = pointAt(score[i], i);
            const dot = document.createElementNS(svgNS, 'circle');
            dot.setAttribute('cx', p[0]);
            dot.setAttribute('cy', p[1]);
            dot.setAttribute('r', '3');
            dot.setAttribute('fill', '#1e90ff');
            svg.appendChild(dot);
        }
        for (let i = 0; i < n; i++) {
            const p = pointAt(labelOffset, i);
            const label = document.createElementNS(svgNS, 'text');
            label.setAttribute('x', p[0]);
            label.setAttribute('y', p[1]);
            label.setAttribute('fill', colotItem[i] || 'red');
            label.setAttribute('font-size', '17'); // 【标签字号】调大画布后可同步调大字号
            label.setAttribute('text-anchor', 'middle');
            label.setAttribute('dominant-baseline', 'middle');
            label.textContent = list[i] || '';
            svg.appendChild(label);
        }
        const div = ui.create.div({
            position: 'relative',
            width: '90%',    // 【容器宽度】雷达图在攻略面板里占的宽度比例，画布过大时可适当调小
            marginTop: '15px',
        });
        div.appendChild(svg);
        return {
            handleView: function (view) {
                view.innerHTML +=
                    '<br><font color=red>【武将评分】</font><br> ';
                view.appendChild(div);
                const commentDiv = document.createElement('div');
                commentDiv.style.position = 'relative';
                commentDiv.innerHTML = gl.comment;
                view.appendChild(commentDiv);
            },
        };
    },
    characterIntroduceExtra: (name) => {
        const arr = [];
        if (gonglve[name]) {
            arr.push({ name: '攻略', func: 'characterGonglve' });
        }
        if (arr.length) return arr;
    },
    prefix: 'extension/银竹离火/image/character/standard/', // 原皮前缀，标识原皮肤的位置。
    isLutou: game.getExtensionConfig("银竹离火", "TAFset_lutou") === '2', // 判断是否当前启用露头，没有露头皮肤可不需要此项。
    lutouPrefix: 'extension/银竹离火/image/character/lutou/', // 没有露头皮肤可不需要此项。
    skin: {
        standard: 'extension/银竹离火/image/ThunderAndFireSkins/standard/', // 可切换普通皮肤的前缀
        lutou: 'extension/银竹离火/image/ThunderAndFireSkins/loutou/', // 可切换露头皮肤的前缀
    },
    audioOrigin: 'extension/银竹离火/audio/character/skill/', // 原技能配音位置
    audio: 'extension/银竹离火/image/ThunderAndFireSkins/audio/', // 切换皮肤后的技能配音位置
    skininfo: creatqhlySkin(),
};
export {
    qhlyExtSkin as default,
}