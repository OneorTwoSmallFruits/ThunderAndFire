import { extFunction } from'../../../main.js';
import { TAF_sunSkills } from'./skills/TAF_sunSkills.js';
import { TAF_sanfenSkills } from'./skills/TAF_sanfenSkills.js';
import { TAF_MoonAndStarsSkills } from'./skills/TAF_MoonAndStarsSkills.js';
import { TAF_weiSkills } from'./skills/TAF_weiSkills.js';
import { TAF_shuSkills } from'./skills/TAF_shuSkills.js';
import { TAF_wuSkills } from'./skills/TAF_wuSkills.js';
import { TAF_qunSkills } from'./skills/TAF_qunSkills.js';
import { TAF_shenhuaSkills } from'./skills/TAF_shenhuaSkills.js';
import { TAF_moyuanSkills } from'./skills/TAF_moyuanSkills.js';
const skill_original = {
    ...TAF_sunSkills,
    ...TAF_sanfenSkills,
    ...TAF_MoonAndStarsSkills,
    ...TAF_weiSkills,
    ...TAF_shuSkills,
    ...TAF_wuSkills,
    ...TAF_qunSkills,
    ...TAF_shenhuaSkills,
    ...TAF_moyuanSkills,
};
//const skill_one = extFunction.setChangeSkinKey(skill_original);
const skill_one = skill_original;
export default skill_one;