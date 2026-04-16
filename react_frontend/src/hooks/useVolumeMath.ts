import { useMemo } from 'react';
import type { VolumeCalcState, VolumeCalcResults } from '../types';

export const useVolumeMath = (state: VolumeCalcState): VolumeCalcResults => {
  return useMemo(() => {
    // 1. 公司分回比例 (C3) = 1 - 建物原容積 (C2)
    const companyRatio = 1 - state.existingBuildingVolume;

    // 2. 法定容積率 (E5) = (土地使用分區1 面積 * 土地使用分區1 容積率) / 基地面積
    // Note: Assuming single use zone for now as per current Excel extract
    const statutoryFAR = (state.landUseOneArea * state.floorAreaRatio) / state.siteArea;

    // 3. 基準容積 (C14) = 基地面積 * 法定容積率
    const statutoryVolume = state.siteArea * statutoryFAR;

    // 4. 獎勵容積總合 (C19) area = 基準容積 * (防災 + 都市更新 + 其他)
    const bonusRatioSum = state.disasterBonusRatio + state.urbanRenewalBonusRatio + state.otherBonusRatio;
    const totalBonusArea = statutoryVolume * bonusRatioSum;

    // 5. 允建總容積 (C20) = 基準容積 + 容積移轉面積 + 獎勵容積面積
    const transferBonusArea = statutoryVolume * state.transferBonusRatio;
    const allowedTotalVolume = statutoryVolume + transferBonusArea + totalBonusArea;

    // 6. 免計容積計算
    // 機房免計容積 (C21) = 允建總容積 * 比例
    const machineRoomExemption = allowedTotalVolume * state.machineRoomRatio;
    
    // 梯廳免計容積 (C22) = (允建總容積 + 機房免計) / 0.95 * 比例
    const staircaseExemption = ((allowedTotalVolume + machineRoomExemption) / 0.95) * state.staircaseRatio;

    // 7. 陽台面積 (C25) = (允建總容積 + 機房免計) / 0.95 * 比例
    const balconyArea = ((allowedTotalVolume + machineRoomExemption) / 0.95) * state.balconyRatio;

    // 8. 屋突面積 (C24) = (可用基地面積 * 規劃建蔽率) / 8 * 屋突數
    // Note: C10 in Excel is "可用基地面積", usually same as Base Area
    const roofArea = (state.siteArea * state.coverageRatio) / 8 * state.roofProj樓層;

    // 9. 地上層總樓地板面積 (C38)
    // Formula: 法定騎樓 + 允建總容積 + 梯廳免計 + 1F車道 + 機房免計 + 屋突總面積
    // Simplified for now (騎樓 and 車道 are 0 in current extract)
    const totalAboveGroundArea = allowedTotalVolume + staircaseExemption + machineRoomExemption + roofArea;

    // 10. 地下層計算
    // 地下層單層面積 (C32) = 基地面積 * 規劃開挖率
    const basementSingleFloorArea = state.siteArea * state.excavationRatio;

    // 地下室開挖面積概估 (C36)
    // Sum of parking areas + basement machine room
    // Simplified estimate based on statutory volume for now
    const basementMachineRoom = statutoryVolume * 0.05;
    const parkingAreaEstimate = (allowedTotalVolume / 120) * 40; // Approx logic from Excel
    const excavationAreaEstimate = basementMachineRoom + parkingAreaEstimate;

    // 地下室開挖層數 (D37 rounded)
    const excavationLayers = Math.max(1, Math.ceil(excavationAreaEstimate / basementSingleFloorArea));

    return {
      companyRatio,
      statutoryFAR,
      statutoryVolume,
      totalBonusArea,
      allowedTotalVolume,
      machineRoomExemption,
      staircaseExemption,
      balconyArea,
      totalAboveGroundArea,
      basementSingleFloorArea,
      excavationAreaEstimate,
      excavationLayers,
    };
  }, [state]);
};
