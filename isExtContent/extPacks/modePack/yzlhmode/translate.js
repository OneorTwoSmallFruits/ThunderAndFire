import { lib, game, ui, get, ai, _status } from "../../../../../../noname.js";
import { 
    extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin, 
    extContent, myCopyFuncs, changeNewContent, extBasic
} from '../../../main.js';
/**
 * @param {'rule_01'|'rule_02'|'rule_03'|'rule_04'|'rule_05'|'rule_06'} arg 
 */
const getConfig = (arg) => {
    const config = lib.config.mode_config["yzlhMode"];
    if(["rule_01","rule_02","rule_03","rule_04"].includes(arg)){
        if(!config) return 0;
        if(!config[arg]) return 0;
        const num = Number(config[arg]);
        if(isNaN(num)) return 0;
        return num * 10;
    } else if(["rule_05","rule_06"].includes(arg)){
        if(!config) return false;
        if(!config[arg]) return false;
        const result = config[arg];
        if(!result || typeof result !== 'boolean') return false;
        return result;
    } else {
        return undefined;
    }
};
const buffs = {
    mod_chonghuoshengji:"重获生机",
    mod_chonghuoshengji_info:"回合开始时，有" + getConfig("rule_01") + "%的概率恢复一点体力值。",
    mod_mianjianyishang:"免减一伤",
    mod_mianjianyishang_info:"受到伤害时，有" + getConfig("rule_02") + "%的减少一点伤害。",
    mod_wuligaishi:"武力盖世",
    mod_wuligaishi_info:"于回合内造成伤害时，有" + getConfig("rule_03") + "%的概率令此伤害增加一点。",
    mod_paiduoliangzu:"粮多牌足",
    mod_paiduoliangzu_info:"摸牌阶段摸牌时，有" + getConfig("rule_04") + "%的概率额外摸一张牌。",
    mod_revive:"复活",
    mod_revive_info:"盟军阵营每名角色首次死亡后，复活。",
};
const 阵营 = {
    TAF_shenqi: '神祇',
    TAF_mengjun: '盟军',
};
const translates = { ...阵营, ...buffs};
export {
    translates
};