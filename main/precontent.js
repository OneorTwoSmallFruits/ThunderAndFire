import { lib, game, ui, get, ai, _status } from '../../../noname.js';
import { 
    extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin, 
    extContent, myCopyFuncs, changeNewContent, extBasic
} from '../isExtContent/main.js';
import { qhlyExtSkin } from '../isExtContent/extSkin/extSkin.js';
export async function precontent(ThisExtension) {
    const enable = Boolean(ThisExtension.enable);
    if (enable) {
        //------版本检查
        await extFunction.checkVersion()
        //------银竹离火 武将包
        const getResult1 = extGet.yzlhPackInfo('银竹离火','character');
        if(getResult1.bool) await extGame.yzlhAddPack(getResult1.info);
        //------六合归元 武将包
        const getResult2 = extGet.yzlhPackInfo('六合归元','character');
        if(getResult2.bool) await extGame.yzlhAddPack(getResult2.info);
        //------银竹离火 卡牌包
        const getResult3 = extGet.yzlhPackInfo('银竹离火',"card");
        if(getResult3.bool) await extGame.yzlhAddPack(getResult3.info);
        //------将灵装备 卡牌包
        const getResult4 = extGet.yzlhPackInfo('将灵装备',"card");
        if(getResult4.bool) await extGame.yzlhAddPack(getResult4.info);
        //------银竹离火 模式包
        const getResult5 = extGet.yzlhPackInfo('银竹离火',"mode");
        if(getResult5.bool) await extGame.yzlhAddPack(getResult5.info);
        //------添加本扩展的技能语音及阵亡台词
        await extGame.yzlhAddOriginalVoices();
        //------挂载千幻聆音显示本扩展皮肤 - 千幻聆音预留接口
        const yzlhAddqhlySkins = async () =>{
            if(!lib.qhlypkg) lib.qhlypkg = [];
            qhlyExtSkin.skininfo = extLib.qhlySkins;
            const originalcharacterTaici = qhlyExtSkin.characterTaici;
            qhlyExtSkin.characterTaici = new Proxy(originalcharacterTaici,{
                apply(target, thisArg, argumentsList) {
                    return extLib.qhlyOriginalTaci[argumentsList[0]]
                }
            });
            lib.qhlypkg.push(qhlyExtSkin);
        };
        await yzlhAddqhlySkins();
    }
};