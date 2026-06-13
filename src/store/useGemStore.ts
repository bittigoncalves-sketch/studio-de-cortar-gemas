/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { create } from 'zustand';
import { GemState, GemActions, Material, CutStyle, Inclusion, CuttingPlane, FacetGroup, LightSource, HDRIEnvironment, LightingInspection } from '../types';
import { ALL_GEMS_LIBRARY } from '../data/gemsData';

// Default lists
const DEFAULT_MATERIALS: Material[] = ALL_GEMS_LIBRARY;

const DEFAULT_CUTS: CutStyle[] = [
  { id: 'round', name: 'Brilhante Redondo', facetsCount: 57, baseEfficiency: 0.98, description: 'Design de ângulo brilhante padrão otimizando o retorno total de luz.' },
  { id: 'princess', name: 'Princesa', facetsCount: 58, baseEfficiency: 0.94, description: 'Lapidação brilhante quadrada que oferece alto rendimento de material e brilho intenso.' },
  { id: 'emerald', name: 'Esmeralda', facetsCount: 57, baseEfficiency: 0.85, description: 'Lapidação em degraus retangular priorizando a profundidade de cor e refração límpida.' },
  { id: 'cushion', name: 'Cushion (Almofada)', facetsCount: 58, baseEfficiency: 0.92, description: 'Lapidação quadrada almofadada com cantos arredondados, mesclando proporções brilhantes e clássicas.' },
  { id: 'oval', name: 'Oval', facetsCount: 57, baseEfficiency: 0.91, description: 'Formato brilhante alongado maximizando o tamanho aparente e o fogo da gema.' },
  { id: 'pear', name: 'Pera (Gota)', facetsCount: 58, baseEfficiency: 0.89, description: 'Lapidação em formato de lágrima exigindo extrema simetria para uma faceta de fundo posicionada.' },
  { id: 'marquise', name: 'Marquise', facetsCount: 57, baseEfficiency: 0.90, description: 'Lapidação em formato de barco com pontas duplas, exibindo um elegante alongamento sob luz.' },
  { id: 'heart', name: 'Coração', facetsCount: 59, baseEfficiency: 0.85, description: 'Corte simbólico que exige precisão extrema no alinhamento da fenda e lóbulos.' },
  { id: 'asscher', name: 'Asscher', facetsCount: 74, baseEfficiency: 0.88, description: 'Corte quadrado em degraus com cantos chanfrados, criando reflexos concêntricos.' },
  { id: 'radiant', name: 'Radiante', facetsCount: 70, baseEfficiency: 0.93, description: 'Corte brilhante octogonal mesclando a coroa em degraus com pavilhão brilhante para maior reflexão.' }
];

const DEFAULT_FACETS: FacetGroup[] = [
  { id: 'table', name: 'Mesa', polish: 'Excellent', symmetry: 'Excellent', facetIndices: [0] },
  { id: 'crown', name: 'Facetas da Coroa', polish: 'Excellent', symmetry: 'Excellent', facetIndices: Array.from({length: 16}, (_, i) => i + 1) },
  { id: 'girdle', name: 'Rondista', polish: 'Excellent', symmetry: 'Excellent', facetIndices: Array.from({length: 16}, (_, i) => i + 17) },
  { id: 'pavilion', name: 'Facetas do Pavilhão', polish: 'Excellent', symmetry: 'Excellent', facetIndices: Array.from({length: 24}, (_, i) => i + 33) }
];

const defaultInclusions: Inclusion[] = [
  { id: '1', x: 0.15, y: -0.22, z: 0.12, size: 0.05, type: 'pinpoint' },
  { id: '2', x: -0.30, y: 0.18, z: -0.20, size: 0.08, type: 'crystal' },
  { id: '3', x: 0.0, y: -0.45, z: -0.15, size: 0.12, type: 'feather' }
];

// Calculation engine helper
function calculateMetrics(state: Omit<GemState, 'metrics'>): GemState['metrics'] {
  const mat = state.materials.find(m => m.id === state.selectedMaterialId) || DEFAULT_MATERIALS[0];
  const cut = state.cutStyles.find(s => s.id === state.selectedCutStyleId) || DEFAULT_CUTS[0];

  // Primary optimal angles per style
  let optCrown = 34.5;
  let optPavilion = 40.8;
  let optTable = 57.0;

  if (cut.id === 'princess') {
    optCrown = 33.0; optPavilion = 40.0; optTable = 68.0;
  } else if (cut.id === 'emerald') {
    optCrown = 30.0; optPavilion = 41.5; optTable = 60.0;
  } else if (cut.id === 'cushion') {
    optCrown = 34.0; optPavilion = 41.0; optTable = 58.0;
  } else if (cut.id === 'asscher') {
    optCrown = 32.5; optPavilion = 42.0; optTable = 62.0;
  } else if (cut.id === 'oval' || cut.id === 'pear' || cut.id === 'marquise') {
    optCrown = 34.0; optPavilion = 41.2; optTable = 59.0;
  }

  const devCrown = Math.abs(state.crownAngle - optCrown);
  const devPav = Math.abs(state.pavilionAngle - optPavilion);
  const devTable = Math.abs(state.tableSize - optTable);

  // Optical brilliance calculation
  const riFactor = Math.min(1.0, (mat.refractiveIndex / DEFAULT_MATERIALS[0].refractiveIndex)); // relative to diamond
  const baseB = cut.baseEfficiency * 96 * riFactor;
  // Penalty multipliers
  const anglePenalty = (devCrown * 2.8) + (devPav * 3.8) + (devTable * 1.5);
  const rawBrilliance = Math.max(15, Math.round(baseB - anglePenalty));

  // Incorporate lighting intensity and active environments in the dynamic brilliance
  const activeLights = state.lights ? state.lights.filter(l => l.enabled) : [];
  let totalIntensity = 0;
  activeLights.forEach(l => {
    totalIntensity += l.intensity;
  });

  const envBackingValue = state.hdriEnvironment === 'black' ? 2000 : state.hdriEnvironment === 'white' ? 12000 : 6000;
  const effectiveIllumination = totalIntensity + envBackingValue;
  // Multiplier for poor or overly intense lighting (ideal around 15,000 to 45,000 lux)
  let lightingBrillianceMult = 1.0;
  if (effectiveIllumination < 3000) {
    lightingBrillianceMult = 0.15; // Dark rooms do not bounce light
  } else if (effectiveIllumination < 12000) {
    lightingBrillianceMult = 0.65; // Dim lighting
  } else if (effectiveIllumination > 120000) {
    lightingBrillianceMult = 0.85; // Overexposed wash-out
  } else {
    lightingBrillianceMult = 1.0; // Optimal lab/jeweler conditions
  }

  const brilliance = Math.max(5, Math.min(100, Math.round(rawBrilliance * lightingBrillianceMult)));

  // Symmetry scoring based on custom parameters + facet edits
  let symScore = 100;
  state.facetGroups.forEach(fg => {
    if (fg.polish === 'Fair') symScore -= 6;
    if (fg.polish === 'Good') symScore -= 2;
    if (fg.symmetry === 'Fair') symScore -= 12;
    if (fg.symmetry === 'Good') symScore -= 4;
  });

  const tiltDev = Math.sqrt(
    state.cuttingPlane.tiltX * state.cuttingPlane.tiltX + 
    state.cuttingPlane.tiltY * state.cuttingPlane.tiltY
  );
  symScore -= tiltDev * 1.4;

  let symmetryRank: GemState['metrics']['symmetryRank'] = 'Excellent';
  if (symScore < 50) symmetryRank = 'Fair';
  else if (symScore < 76) symmetryRank = 'Good';
  else if (symScore < 92) symmetryRank = 'Very Good';

  // Material Yield Percentage Model
  let baseYield = 0.44; // round brilliant preserves ~44%
  if (cut.id === 'princess') baseYield = 0.58; // square cut keeps more rough weight
  if (cut.id === 'emerald' || cut.id === 'asscher') baseYield = 0.62; // heavy step weights
  if (cut.id === 'cushion') baseYield = 0.48;

  // Deeper facets keep more weight, but lower optical precision
  const crownWeightMod = ((state.crownAngle - optCrown) / optCrown) * 0.15;
  const pavWeightMod = ((state.pavilionAngle - optPavilion) / optPavilion) * 0.22;
  const tableWeightMod = ((state.tableSize - optTable) / optTable) * 0.05;
  
  let finalYield = baseYield + crownWeightMod + pavWeightMod + tableWeightMod;

  // Cutting plane material removal factor
  if (state.cuttingPlane.enabled) {
    // Elev -1 is bottom, 1 is top. Any cut below 1.0 reduces volume
    const fractionRemoved = Math.max(0, (1.0 - state.cuttingPlane.elevation) * 0.45);
    finalYield *= (1.0 - fractionRemoved);
  }

  finalYield = Math.max(0.10, Math.min(0.85, finalYield));
  const remainingWeight = parseFloat((state.rawWeight * finalYield).toFixed(2));

  // Sarin inclusion pricing engine
  // Evaluate surviving inclusions in the actual cut volume
  let insideInclusionsCount = 0;
  let inclusionImpactAmount = 0;

  state.inclusions.forEach(inc => {
    // 1. Check cutting plane exclusion
    if (state.cuttingPlane.enabled && inc.y > state.cuttingPlane.elevation) {
      // inclusion shorn off! Safely removed.
      return;
    }

    // 2. Check general 3D boundary of the active faceted model
    // At height height (inc.y), check radius boundary
    let profileRadius = 0.95;
    if (inc.y < 0) {
      // pavilion slope (approximated cone)
      profileRadius = Math.max(0.1, 1.0 - Math.abs(inc.y) / 0.65);
    } else {
      // crown slope
      profileRadius = Math.max(0.2, 1.0 - inc.y / 0.42);
    }

    const distFromAxis = Math.sqrt(inc.x * inc.x + inc.z * inc.z);
    // If inside, this inclusion reduces purity grade
    if (distFromAxis <= profileRadius && inc.y >= -0.65 && inc.y <= 0.42) {
      insideInclusionsCount++;
      const penaltyMap = { pinpoint: 0.1, cloud: 0.25, feather: 0.4, crystal: 0.3 };
      inclusionImpactAmount += penaltyMap[inc.type] * inc.size;
    }
  });

  // Structural clarity estimation multiplier
  let clarityFactor = 2.0; // flawless premium
  if (insideInclusionsCount === 0) clarityFactor = 2.2;
  else if (inclusionImpactAmount < 0.1) clarityFactor = 1.6; // VVS1-VVS2
  else if (inclusionImpactAmount < 0.25) clarityFactor = 1.1; // VS1-VS2
  else if (inclusionImpactAmount < 0.5) clarityFactor = 0.75; // SI1-SI2
  else clarityFactor = 0.35; // I1-I3

  // Light precision return value multiplier
  const symmetryMultiplier = symScore >= 95 ? 1.2 : symScore >= 85 ? 1.0 : symScore >= 70 ? 0.8 : 0.5;
  const opticalMultiplier = 0.3 + (brilliance / 100) * 1.3 * symmetryMultiplier;

  // Calculated estimated value per carat
  const valPerCtFraction = mat.baseValuePerCt * clarityFactor * opticalMultiplier;
  let estimatedValue = Math.round(remainingWeight * valPerCtFraction);
  // Degrade estimation value under poor lighting to encourage professional setup
  estimatedValue = Math.round(estimatedValue * Math.max(0.1, Math.min(1.15, 0.4 + 0.6 * brilliance / 98)));

  // Dispersion rating
  let dispersionRating: GemState['metrics']['dispersionRating'] = 'Medium';
  if (mat.dispersion >= 0.08) dispersionRating = 'Very High';
  else if (mat.dispersion >= 0.04) dispersionRating = 'High';
  else if (mat.dispersion >= 0.016) dispersionRating = 'Medium';
  else dispersionRating = 'Low';

  const isOptimized = devCrown < 0.6 && devPav < 0.6 && devTable < 1.2;

  return {
    brilliance,
    symmetryRank,
    yield: Math.round(finalYield * 1000) / 10,
    remainingWeight,
    estimatedValue,
    dispersionRating,
    isOptimized
  };
}

export const useGemStore = create<GemState & GemActions>((set) => ({
  // Core State Properties
  selectedMaterialId: 'diamond',
  selectedCutStyleId: 'round',
  materials: DEFAULT_MATERIALS,
  cutStyles: DEFAULT_CUTS,
  compareGemIds: [],

  rawWeight: 8.42,
  crownAngle: 34.5,
  pavilionAngle: 40.8,
  tableSize: 57.0,
  girdleThickness: 3.0,

  cuttingPlane: {
    elevation: 1.0,
    tiltX: 0.0,
    tiltY: 0.0,
    enabled: false
  },

  inclusions: defaultInclusions,
  showInclusions: true,

  viewMode: 'pbr',
  showRays: true,
  cameraPreset: 'iso',

  facetGroups: DEFAULT_FACETS,
  selectedFacetGroupId: null,

  // Professional Lighting System State
  lights: [
    {
      id: 'main',
      name: 'Luz Principal (D65)',
      intensity: 30000,
      colorTemperature: 6500,
      azimuth: 45,
      elevation: 35,
      distance: 2.50,
      enabled: true
    },
    {
      id: 'secondary',
      name: 'Luz Secundária',
      intensity: 12000,
      colorTemperature: 4200,
      azimuth: 240,
      elevation: 20,
      distance: 3.20,
      enabled: true
    },
    {
      id: 'fill',
      name: 'Luz de Suporte',
      intensity: 6000,
      colorTemperature: 3000,
      azimuth: 135,
      elevation: 15,
      distance: 2.80,
      enabled: false
    }
  ],
  activeLightId: 'main',
  hdriEnvironment: 'studio',
  customHdriUrl: null,
  inspection: {
    showLightRays: true,
    showInternalReflections: false,
    showSpectralDispersion: false,
    showOpticalTrajectories: false,
    showBrightnessMap: false
  },

  metrics: {
    brilliance: 98,
    symmetryRank: 'Excellent',
    yield: 48.9,
    remainingWeight: 4.12,
    estimatedValue: 42850,
    dispersionRating: 'High',
    isOptimized: true
  },

  // Actions
  selectMaterial: (id) => set((state) => {
    const newState = { ...state, selectedMaterialId: id };
    return {
      selectedMaterialId: id,
      metrics: calculateMetrics(newState)
    };
  }),

  addCustomMaterial: (material) => set((state) => {
    const updatedMaterials = [...state.materials, { ...material, isCustom: true }];
    const newState = { ...state, materials: updatedMaterials, selectedMaterialId: material.id };
    return {
      materials: updatedMaterials,
      selectedMaterialId: material.id,
      metrics: calculateMetrics(newState)
    };
  }),

  toggleCompareGem: (id) => set((state) => {
    const isCompared = state.compareGemIds.includes(id);
    let nextCompareIds = [];
    if (isCompared) {
      nextCompareIds = state.compareGemIds.filter(cid => cid !== id);
    } else {
      if (state.compareGemIds.length >= 4) {
        nextCompareIds = [...state.compareGemIds.slice(1), id];
      } else {
        nextCompareIds = [...state.compareGemIds, id];
      }
    }
    return { compareGemIds: nextCompareIds };
  }),

  clearCompareGems: () => set({ compareGemIds: [] }),

  selectCutStyle: (id) => set((state) => {
    // Adjust optimal defaults for specific styles automatically
    let newCrown = 34.5;
    let newPavilion = 40.8;
    let newTable = 57.0;

    if (id === 'princess') {
      newCrown = 33.0; newPavilion = 40.0; newTable = 68.0;
    } else if (id === 'emerald') {
      newCrown = 30.0; newPavilion = 41.5; newTable = 60.0;
    } else if (id === 'cushion') {
      newCrown = 34.0; newPavilion = 41.0; newTable = 58.0;
    } else if (id === 'asscher') {
      newCrown = 32.5; newPavilion = 42.0; newTable = 62.0;
    } else if (id === 'oval' || id === 'pear' || id === 'marquise') {
      newCrown = 34.0; newPavilion = 41.2; newTable = 59.0;
    }

    const newState = { 
      ...state, 
      selectedCutStyleId: id,
      crownAngle: newCrown,
      pavilionAngle: newPavilion,
      tableSize: newTable
    };
    
    return {
      selectedCutStyleId: id,
      crownAngle: newCrown,
      pavilionAngle: newPavilion,
      tableSize: newTable,
      metrics: calculateMetrics(newState)
    };
  }),

  updateParameters: (params) => set((state) => {
    const newState = { ...state, ...params };
    return {
      ...params,
      metrics: calculateMetrics(newState)
    };
  }),

  updateCuttingPlane: (plane) => set((state) => {
    const nextPlane = { ...state.cuttingPlane, ...plane };
    const newState = { ...state, cuttingPlane: nextPlane };
    return {
      cuttingPlane: nextPlane,
      metrics: calculateMetrics(newState)
    };
  }),

  toggleViewMode: (mode) => set({ viewMode: mode }),
  
  toggleShowRays: () => set((state) => ({ showRays: !state.showRays })),
  
  toggleShowInclusions: () => set((state) => ({ showInclusions: !state.showInclusions })),
  
  setCameraPreset: (preset) => set({ cameraPreset: preset }),

  addInclusion: (inc) => set((state) => {
    const newInclusion: Inclusion = {
      ...inc,
      id: Date.now().toString()
    };
    const nextInclusions = [...state.inclusions, newInclusion];
    const newState = { ...state, inclusions: nextInclusions };
    return {
      inclusions: nextInclusions,
      metrics: calculateMetrics(newState)
    };
  }),

  removeInclusion: (id) => set((state) => {
    const nextInclusions = state.inclusions.filter((inc) => inc.id !== id);
    const newState = { ...state, inclusions: nextInclusions };
    return {
      inclusions: nextInclusions,
      metrics: calculateMetrics(newState)
    };
  }),

  generateRandomInclusions: () => set((state) => {
    const types: Inclusion['type'][] = ['pinpoint', 'cloud', 'feather', 'crystal'];
    const count = 3 + Math.floor(Math.random() * 4);
    const generated: Inclusion[] = Array.from({ length: count }, (_, i) => ({
      id: `rand-${Date.now()}-${i}`,
      x: parseFloat((Math.random() * 0.8 - 0.4).toFixed(3)),
      y: parseFloat((Math.random() * 0.9 - 0.55).toFixed(3)),
      z: parseFloat((Math.random() * 0.8 - 0.4).toFixed(3)),
      size: parseFloat((Math.random() * 0.12 + 0.03).toFixed(3)),
      type: types[Math.floor(Math.random() * types.length)]
    }));
    const newState = { ...state, inclusions: generated };
    return {
      inclusions: generated,
      metrics: calculateMetrics(newState)
    };
  }),

  clearInclusions: () => set((state) => {
    const newState = { ...state, inclusions: [] };
    return {
      inclusions: [],
      metrics: calculateMetrics(newState)
    };
  }),

  updateFacetGroup: (groupId, updates) => set((state) => {
    const updatedGroups = state.facetGroups.map((fg) => {
      if (fg.id === groupId) {
        return { ...fg, ...updates };
      }
      return fg;
    });
    const newState = { ...state, facetGroups: updatedGroups };
    return {
      facetGroups: updatedGroups,
      metrics: calculateMetrics(newState)
    };
  }),

  selectFacetGroup: (groupId) => set({ selectedFacetGroupId: groupId }),

  calculateOptimizedCut: () => set((state) => {
    // Simulated CAD solver: optimize crown/pavilion/table angles for max valuation
    let targetCrown = 34.5;
    let targetPavilion = 40.8;
    let targetTable = 57.0;

    if (state.selectedCutStyleId === 'princess') {
      targetCrown = 33.0; targetPavilion = 40.0; targetTable = 68.0;
    } else if (state.selectedCutStyleId === 'emerald') {
      targetCrown = 30.0; targetPavilion = 41.5; targetTable = 60.0;
    } else if (state.selectedCutStyleId === 'cushion') {
      targetCrown = 34.0; targetPavilion = 41.0; targetTable = 58.0;
    } else if (state.selectedCutStyleId === 'asscher') {
      targetCrown = 32.5; targetPavilion = 42.0; targetTable = 62.0;
    } else if (state.selectedCutStyleId === 'oval' || state.selectedCutStyleId === 'pear' || state.selectedCutStyleId === 'marquise') {
      targetCrown = 34.0; targetPavilion = 41.2; targetTable = 59.0;
    }

    const newState = {
      ...state,
      crownAngle: targetCrown,
      pavilionAngle: targetPavilion,
      tableSize: targetTable
    };

    return {
      crownAngle: targetCrown,
      pavilionAngle: targetPavilion,
      tableSize: targetTable,
      metrics: calculateMetrics(newState)
    };
  }),

  resetToDefaults: () => set((state) => {
    const nextState = {
      ...state,
      crownAngle: 34.5,
      pavilionAngle: 40.8,
      tableSize: 57.0,
      girdleThickness: 3.0,
      rawWeight: 8.42,
      cuttingPlane: {
        elevation: 1.0,
        tiltX: 0.0,
        tiltY: 0.0,
        enabled: false
      },
      inclusions: defaultInclusions,
      facetGroups: DEFAULT_FACETS,
      lights: [
        {
          id: 'main',
          name: 'Luz Principal (D65)',
          intensity: 30000,
          colorTemperature: 6500,
          azimuth: 45,
          elevation: 35,
          distance: 2.50,
          enabled: true
        },
        {
          id: 'secondary',
          name: 'Luz Secundária',
          intensity: 12000,
          colorTemperature: 4200,
          azimuth: 240,
          elevation: 20,
          distance: 3.20,
          enabled: true
        },
        {
          id: 'fill',
          name: 'Luz de Suporte',
          intensity: 6000,
          colorTemperature: 3000,
          azimuth: 135,
          elevation: 15,
          distance: 2.80,
          enabled: false
        }
      ],
      activeLightId: 'main',
      hdriEnvironment: 'studio' as const,
      customHdriUrl: null,
      inspection: {
        showLightRays: true,
        showInternalReflections: false,
        showSpectralDispersion: false,
        showOpticalTrajectories: false,
        showBrightnessMap: false
      }
    };
    return {
      ...nextState,
      metrics: calculateMetrics(nextState)
    };
  }),

  addLight: (light) => set((state) => {
    const id = `light-${Date.now()}`;
    const name = light?.name || `Refletor #${state.lights.length + 1}`;
    const newLight: LightSource = {
      id,
      name,
      intensity: light?.intensity ?? 15000,
      colorTemperature: light?.colorTemperature ?? 5500,
      azimuth: light?.azimuth ?? 180,
      elevation: light?.elevation ?? 30,
      distance: light?.distance ?? 2.8,
      enabled: light?.enabled ?? true
    };
    const nextLights = [...state.lights, newLight];
    const newState = { ...state, lights: nextLights };
    return {
      lights: nextLights,
      activeLightId: id,
      metrics: calculateMetrics(newState)
    };
  }),

  removeLight: (id) => set((state) => {
    const nextLights = state.lights.filter(l => l.id !== id);
    let nextActiveId = state.activeLightId;
    if (nextActiveId === id && nextLights.length > 0) {
      nextActiveId = nextLights[0].id;
    }
    const newState = { ...state, lights: nextLights, activeLightId: nextActiveId };
    return {
      lights: nextLights,
      activeLightId: nextActiveId,
      metrics: calculateMetrics(newState)
    };
  }),

  updateLight: (id, updates) => set((state) => {
    const nextLights = state.lights.map(l => l.id === id ? { ...l, ...updates } : l);
    const newState = { ...state, lights: nextLights };
    return {
      lights: nextLights,
      metrics: calculateMetrics(newState)
    };
  }),

  setActiveLight: (id) => set({ activeLightId: id }),

  setHdriEnvironment: (env) => set((state) => {
    const newState = { ...state, hdriEnvironment: env };
    return {
      hdriEnvironment: env,
      metrics: calculateMetrics(newState)
    };
  }),

  setCustomHdriUrl: (url) => set({ customHdriUrl: url }),

  updateInspection: (updates) => set((state) => {
    const nextInspection = { ...state.inspection, ...updates };
    const newState = { ...state, inspection: nextInspection };
    return {
      inspection: nextInspection,
      metrics: calculateMetrics(newState)
    };
  }),

  applyLightingPreset: (preset) => set((state) => {
    let nextLights: LightSource[] = [];
    let nextEnv: HDRIEnvironment = 'studio';

    if (preset === 'lab') {
      nextEnv = 'lab';
      nextLights = [
        {
          id: 'lab-main',
          name: 'Luz Técnica (D65)',
          intensity: 35000,
          colorTemperature: 6500,
          azimuth: 45,
          elevation: 45,
          distance: 2.2,
          enabled: true
        },
        {
          id: 'lab-fill',
          name: 'Luz Difusa Lab',
          intensity: 10000,
          colorTemperature: 5000,
          azimuth: 220,
          elevation: 20,
          distance: 3.2,
          enabled: true
        }
      ];
    } else if (preset === 'daylight') {
      nextEnv = 'studio';
      nextLights = [
        {
          id: 'day-sun',
          name: 'Sol Direto',
          intensity: 50000,
          colorTemperature: 5500,
          azimuth: 90,
          elevation: 50,
          distance: 2.5,
          enabled: true
        },
        {
          id: 'day-sky',
          name: 'Abóbora Celeste',
          intensity: 15000,
          colorTemperature: 9000,
          azimuth: 270,
          elevation: 30,
          distance: 3.5,
          enabled: true
        }
      ];
    } else if (preset === 'jewelry') {
      nextEnv = 'jewelry';
      nextLights = [
        {
          id: 'jewel-spot1',
          name: 'Halogênia Superior',
          intensity: 40000,
          colorTemperature: 3200,
          azimuth: 30,
          elevation: 55,
          distance: 1.8,
          enabled: true
        },
        {
          id: 'jewel-spot2',
          name: 'Vitrine Lateral',
          intensity: 22000,
          colorTemperature: 4500,
          azimuth: 150,
          elevation: 35,
          distance: 2.2,
          enabled: true
        },
        {
          id: 'jewel-sparkle',
          name: 'Destaque de Cintilação',
          intensity: 15000,
          colorTemperature: 6500,
          azimuth: 270,
          elevation: 25,
          distance: 2.5,
          enabled: true
        }
      ];
    } else if (preset === 'product_photo') {
      nextEnv = 'studio';
      nextLights = [
        {
          id: 'prod-key',
          name: 'Fotografia Key Light',
          intensity: 45000,
          colorTemperature: 5600,
          azimuth: 45,
          elevation: 30,
          distance: 2.4,
          enabled: true
        },
        {
          id: 'prod-fill',
          name: 'Fotografia Fill Light',
          intensity: 20000,
          colorTemperature: 4000,
          azimuth: 315,
          elevation: 25,
          distance: 2.8,
          enabled: true
        },
        {
          id: 'prod-rim',
          name: 'Contraluz de Silhueta',
          intensity: 32000,
          colorTemperature: 7500,
          azimuth: 180,
          elevation: 45,
          distance: 2.0,
          enabled: true
        }
      ];
    } else if (preset === 'office') {
      nextEnv = 'lab';
      nextLights = [
        {
          id: 'off-overhead',
          name: 'Calha Fluorescente',
          intensity: 14000,
          colorTemperature: 4000,
          azimuth: 0,
          elevation: 85,
          distance: 2.2,
          enabled: true
        },
        {
          id: 'off-ambient',
          name: 'Iluminação Escritório',
          intensity: 6000,
          colorTemperature: 3500,
          azimuth: 120,
          elevation: 15,
          distance: 3.0,
          enabled: true
        }
      ];
    } else if (preset === 'dark') {
      nextEnv = 'black';
      nextLights = [
        {
          id: 'dark-spark',
          name: 'Facho Mínimo',
          intensity: 1500,
          colorTemperature: 9500,
          azimuth: 45,
          elevation: 25,
          distance: 2.5,
          enabled: true
        }
      ];
    }

    const nextActiveId = nextLights[0]?.id || 'main';
    const nextState = {
      ...state,
      lights: nextLights,
      activeLightId: nextActiveId,
      hdriEnvironment: nextEnv
    };

    return {
      lights: nextLights,
      activeLightId: nextActiveId,
      hdriEnvironment: nextEnv,
      metrics: calculateMetrics(nextState)
    };
  })

}));
