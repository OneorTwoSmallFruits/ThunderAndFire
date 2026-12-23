import { extFunction } from'../../../main.js';
import { TAF_ExcForGroupFriends } from'./skills/TAF_ExcForGroupFriends.js';
import { TAF_anotherWorld } from'./skills/TAF_anotherWorld.js';
import { TAF_mojingxin } from'./skills/TAF_mojingxin.js';
import { TAF_baoliaoSkills } from'./skills/TAF_baoliaoSkills.js';
import { TAF_wuxingSkills } from'./skills/TAF_wuxingSkills.js';
import { TAF_BossSkills } from'./skills/TAF_BossSkills.js';
import TAF_jianglingSkills  from'./skills/TAF_jianglingSkills.js';
import { TAF_ceshiSkills } from'./skills/TAF_ceshiSkills.js';
const skill_original = {
    ...TAF_ExcForGroupFriends, 
    ...TAF_anotherWorld, 
    ...TAF_mojingxin, 
    ...TAF_baoliaoSkills, 
    ...TAF_wuxingSkills, 
    ...TAF_BossSkills, 
    ...TAF_jianglingSkills, 
    ...TAF_ceshiSkills, 
};
//const skill_two = extFunction.setChangeSkinKey(skill_original);
const skill_two = skill_original;
export default skill_two;