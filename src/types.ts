/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface GemApplications {
  jewelry: string;
  collecting: string;
  industrial: string;
}

export interface GemTrivia {
  producingCountries: string[];
  majorSpecimens: string[];
  auctionRecords: string[];
}

export interface Material {
  id: string;
  name: string;
  chemicalFormula: string;
  type: string;
  hardness: number; // Mohs scale
  refractiveIndex: number;
  dispersion: number;
  density: number; // g/cm^3
  baseValuePerCt: number; // in USD
  color: string; // HEX for physical rendering
  translucency: number; // 0-1
  
  // Advanced Gemological fields
  scientificName?: string;
  mineralFamily?: string;
  primaryColor?: string;
  colorPrincipal?: string;
  colorVariations?: string[];
  birefringence?: string;
  crystalSystem?: string;
  transparency?: string;
  geologicalOrigin?: string;
  rarityRange?: 'Muito Comum' | 'Comum' | 'Incomum' | 'Raro' | 'Muito Raro' | 'Extremamente Raro' | 'Raridade Especial';
  
  // Encyclopedia tabs
  description?: string;
  history?: string;
  geologicalFormation?: string;
  opticalProperties?: string;
  physicalProperties?: string;
  
  applications?: GemApplications;
  trivia?: GemTrivia;
  isCustom?: boolean;
}

export interface CutStyle {
  id: string;
  name: string;
  facetsCount: number;
  baseEfficiency: number; // 0-1 (rough estimated light return)
  description: string;
}

export interface Inclusion {
  id: string;
  x: number; // -1 to 1 relative
  y: number; // -1 to 1 relative
  z: number; // -1 to 1 relative
  size: number; // scale
  type: 'pinpoint' | 'cloud' | 'feather' | 'crystal';
}

export interface CuttingPlane {
  elevation: number; // relative height of slice plane (-1.0 to 1.0)
  tiltX: number; // tilt angle degrees
  tiltY: number; // tilt angle degrees
  enabled: boolean;
}

export interface FacetGroup {
  id: string;
  name: string;
  polish: 'Fair' | 'Good' | 'Excellent';
  symmetry: 'Fair' | 'Good' | 'Excellent';
  facetIndices: number[];
}

export interface LightSource {
  id: string;
  name: string;
  intensity: number; // 0 to 100000 lux
  colorTemperature: number; // 1000 to 20000 K
  azimuth: number; // 0 to 360 degrees
  elevation: number; // -90 to 90 degrees
  distance: number; // 0.1 to 10.0 m
  enabled: boolean;
}

export type HDRIEnvironment = 'studio' | 'lab' | 'jewelry' | 'white' | 'black' | 'custom';

export interface LightingInspection {
  showLightRays: boolean;
  showInternalReflections: boolean;
  showSpectralDispersion: boolean;
  showOpticalTrajectories: boolean;
  showBrightnessMap: boolean;
}

export interface GemState {
  // Materials and Library
  selectedMaterialId: string;
  selectedCutStyleId: string;
  materials: Material[];
  cutStyles: CutStyle[];

  // Stone Geometry Properties
  rawWeight: number; // input raw material weight in carats
  crownAngle: number; // degrees
  pavilionAngle: number; // degrees
  tableSize: number; // percentage of diameter (40 - 80)
  girdleThickness: number; // percentage of height (1 - 10)
  
  // Custom cutting plane
  cuttingPlane: CuttingPlane;
  
  // Inclusions Map
  inclusions: Inclusion[];
  showInclusions: boolean;
  
  // Scene View Settings
  viewMode: 'pbr' | 'wireframe' | 'optical' | 'normals';
  showRays: boolean;
  cameraPreset: 'top' | 'front' | 'side' | 'iso';
  
  // Facet Editor State
  facetGroups: FacetGroup[];
  selectedFacetGroupId: string | null;

  // Real-time analysis metrics (calculated dynamically)
  metrics: {
    brilliance: number; // %
    symmetryRank: 'Fair' | 'Good' | 'Very Good' | 'Excellent';
    yield: number; // % of raw weight remained after cut
    remainingWeight: number; // carats
    estimatedValue: number; // USD
    dispersionRating: 'Low' | 'Medium' | 'High' | 'Very High';
    isOptimized: boolean;
  };

  // Professional Lighting System State
  lights: LightSource[];
  activeLightId: string;
  hdriEnvironment: HDRIEnvironment;
  customHdriUrl: string | null;
  inspection: LightingInspection;

  // Comparison & Customization State
  compareGemIds: string[];
}

export interface GemActions {
  selectMaterial: (id: string) => void;
  addCustomMaterial: (material: Material) => void;
  toggleCompareGem: (id: string) => void;
  clearCompareGems: () => void;
  selectCutStyle: (id: string) => void;
  updateParameters: (params: {
    crownAngle?: number;
    pavilionAngle?: number;
    tableSize?: number;
    girdleThickness?: number;
    rawWeight?: number;
  }) => void;
  updateCuttingPlane: (plane: Partial<CuttingPlane>) => void;
  toggleViewMode: (mode: GemState['viewMode']) => void;
  toggleShowRays: () => void;
  toggleShowInclusions: () => void;
  setCameraPreset: (preset: GemState['cameraPreset']) => void;
  addInclusion: (inc: Omit<Inclusion, 'id'>) => void;
  removeInclusion: (id: string) => void;
  generateRandomInclusions: () => void;
  clearInclusions: () => void;
  updateFacetGroup: (groupId: string, updates: Partial<FacetGroup>) => void;
  selectFacetGroup: (groupId: string | null) => void;
  calculateOptimizedCut: () => void;
  resetToDefaults: () => void;

  // Lighting System Actions
  addLight: (light?: Partial<LightSource>) => void;
  removeLight: (id: string) => void;
  updateLight: (id: string, updates: Partial<LightSource>) => void;
  setActiveLight: (id: string) => void;
  setHdriEnvironment: (env: HDRIEnvironment) => void;
  setCustomHdriUrl: (url: string | null) => void;
  updateInspection: (updates: Partial<LightingInspection>) => void;
  applyLightingPreset: (preset: 'lab' | 'daylight' | 'jewelry' | 'product_photo' | 'office' | 'dark') => void;
}
