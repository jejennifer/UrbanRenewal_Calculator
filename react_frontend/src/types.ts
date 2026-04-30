export interface VolumeCalcState {
  // Inputs (Red fonts in Excel / Top bar inputs)
  existingBuildingVolume: number; // 建物原容積 (C2)
  ownerShareRatio: number; // 地主分回比例 (建築量體 C2)
  siteArea: number; // 基地面積 (C4)
  coverageRatio: number; // 法定建蔽率 (C5 - derived but user editable in current logic)
  landUseOneArea: number; // 土地使用分區1 面積 (C6)
  landUseZone: string; // 土地使用分區 (D6)
  floorAreaRatio: number; // 容積率 (E6)
  roadWidth: number; // 面前道路寬度 (C8)
  legalArcadeArea: number; // 法定騎樓面積 (C11)
  
  // Bonus Ratios (Outputs from other sheets or manual inputs)
  transferBonusRatio: number; // 容積移轉 (E15)
  disasterBonusRatio: number; // 防災/危老獎勵 (E16)
  buildingUrbanRenewalBonusRatio: number; // 都市更新獎勵 (E17)
  otherBonusRatio: number; // 其他土管獎勵 (E18)
  
  // Additional Inputs
  machineRoomRatio: number; // 機房免計容積比例 (E21)
  staircaseRatio: number; // 梯廳免計容積比例 (E22)
  balconyRatio: number; // 陽台面積比例 (E25)
  rainShieldRatio: number; // 不計入容積雨遮比例 (E26)
  roofProj樓層: number; // 屋突樓層數 (E24)
  excavationRatio: number; // 規劃開挖率 (F6)
  customCarParkingSpaces: number; // 自設汽車位 (D27)
  extraScooterBikeSpaces: number; // 額外機車/腳踏車位 (D28)
  carParkingAreaPerSpace: number; // 汽車位單位面積 (E29)
  scooterParkingAreaPerSpace: number; // 機車位單位面積 (E30)
  bikeParkingAreaPerSpace: number; // 腳踏車位單位面積 (E31)
  basementMachineRoomRatio: number; // 地下層機房比例 (E34)
  buildingDesignFloors: number; // 設計樓層 (C46)
  unitsPerTypicalFloor: number; // 單層戶數 (C47)
}

export interface VolumeCalcResults {
  companyRatio: number; // 公司分回比例 (C3)
  statutoryFAR: number; // 法定容積率 (E5)
  statutoryVolume: number; // 基準容積 (C14)
  totalBonusArea: number; // 獎勵容積總合 area (C19)
  allowedTotalVolume: number; // 允建總容積 area (C20)
  machineRoomExemption: number; // 機房免計容積 area (C21)
  staircaseExemption: number; // 梯廳免計容積 area (C22)
  balconyArea: number; // 陽台面積 (C25)
  totalAboveGroundArea: number; // 地上層總樓地板面積 (C38 approx / sum)
  basementSingleFloorArea: number; // 地下層單層面積 (C32)
  excavationAreaEstimate: number; // 地下室開挖面積概估 (C36)
  excavationLayers: number; // 地下室開挖層數 (D37 rounded)
}

export const INITIAL_STATE: VolumeCalcState = {
  existingBuildingVolume: 0,
  ownerShareRatio: 0.6,
  siteArea: 0,
  coverageRatio: 0.45,
  landUseOneArea: 0,
  landUseZone: '',
  floorAreaRatio: 0,
  roadWidth: 11,
  legalArcadeArea: 0,
  transferBonusRatio: 0,
  disasterBonusRatio: 0,
  buildingUrbanRenewalBonusRatio: 0.7,
  otherBonusRatio: 0,
  machineRoomRatio: 0.15,
  staircaseRatio: 0.05,
  balconyRatio: 0.1,
  rainShieldRatio: 0,
  roofProj樓層: 3,
  excavationRatio: 0.8,
  customCarParkingSpaces: 16,
  extraScooterBikeSpaces: 20,
  carParkingAreaPerSpace: 40,
  scooterParkingAreaPerSpace: 4,
  bikeParkingAreaPerSpace: 1.48,
  basementMachineRoomRatio: 0.05,
  buildingDesignFloors: 12,
  unitsPerTypicalFloor: 8,
};
