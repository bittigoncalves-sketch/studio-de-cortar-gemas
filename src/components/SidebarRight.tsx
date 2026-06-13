/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useGemStore } from '../store/useGemStore';
import { Inclusion } from '../types';
import { Scissors, Target, Sparkles, Plus, Trash2, ShieldAlert, Cpu, Lightbulb, Sun, Trash, Upload, Check } from 'lucide-react';
import { CADNumberInput } from './CADNumberInput';

export const SidebarRight: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'cut' | 'inclusions' | 'facets' | 'lighting'>('cut');

  // Zustand State & Actions
  const {
    selectedCutStyleId,
    cutStyles,
    selectCutStyle,
    crownAngle,
    pavilionAngle,
    tableSize,
    girdleThickness,
    updateParameters,
    cuttingPlane,
    updateCuttingPlane,
    inclusions,
    addInclusion,
    removeInclusion,
    generateRandomInclusions,
    clearInclusions,
    facetGroups,
    updateFacetGroup,
    selectedFacetGroupId,
    selectFacetGroup,
    calculateOptimizedCut,
    metrics,

    // Lighting
    lights,
    addLight,
    removeLight,
    updateLight,
    activeLightId,
    setActiveLight,
    hdriEnvironment,
    setHdriEnvironment,
    setCustomHdriUrl,
    inspection,
    updateInspection,
    applyLightingPreset
  } = useGemStore();

  // Inclusion Builder local state (mapped to CAD-style precise adjustments)
  const [newIncX, setNewIncX] = useState<number>(0);
  const [newIncY, setNewIncY] = useState<number>(0);
  const [newIncZ, setNewIncZ] = useState<number>(0);
  const [newIncSize, setNewIncSize] = useState<number>(0.06);
  const [newIncType, setNewIncType] = useState<Inclusion['type']>('pinpoint');

  const selectedFacetGroup = facetGroups.find(fg => fg.id === selectedFacetGroupId);

  const handleAddInclusion = () => {
    addInclusion({
      x: parseFloat(newIncX.toFixed(3)),
      y: parseFloat(newIncY.toFixed(3)),
      z: parseFloat(newIncZ.toFixed(3)),
      size: parseFloat(newIncSize.toFixed(3)),
      type: newIncType
    });
    // Randomize offsets slightly for next placement
    setNewIncX(parseFloat((Math.random() * 0.6 - 0.3).toFixed(2)));
    setNewIncY(parseFloat((Math.random() * 0.8 - 0.4).toFixed(2)));
    setNewIncZ(parseFloat((Math.random() * 0.6 - 0.3).toFixed(2)));
  };

  // Human-readable names for inclusion types in Portuguese
  const inclusionTypeName = (type: Inclusion['type']) => {
    const names = {
      pinpoint: 'Pontos Carbono',
      cloud: 'Nuvem Micro',
      feather: 'Fratura Pluma',
      crystal: 'Cristal Opaco'
    };
    return names[type] || type;
  };

  const translatedPolishSymmetry = (rating: string) => {
    const ratings = {
      'Fair': 'Regular',
      'Good': 'Bom',
      'Excellent': 'Excelente'
    };
    return ratings[rating as any] || rating;
  };

  return (
    <aside id="sidebar-right-container" className="w-[280px] border-l border-[#3A3A3A] bg-[#1E1E1E] flex flex-col flex-shrink-0 select-none overflow-hidden h-full">
      {/* PROFESSIONAL TABS NAV */}
      <div className="flex border-b border-[#3A3A3A] bg-[#111111]/90">
        <button
          id="tab-btn-cut"
          onClick={() => setActiveTab('cut')}
          className={`flex-1 py-2 text-[10px] uppercase font-mono tracking-wider font-bold flex flex-col items-center gap-1 transition-colors ${
            activeTab === 'cut' ? 'text-white border-b-2 border-[#2563EB] bg-[#1E1E1E]' : 'text-gray-400 hover:text-white hover:bg-[#1E1E1E]/50'
          }`}
        >
          <Scissors size={12} />
          Lapidação
        </button>
        <button
          id="tab-btn-inclusions"
          onClick={() => setActiveTab('inclusions')}
          className={`flex-1 py-2 text-[10px] uppercase font-mono tracking-wider font-bold flex flex-col items-center gap-1 transition-colors ${
            activeTab === 'inclusions' ? 'text-white border-b-2 border-[#2563EB] bg-[#1E1E1E]' : 'text-gray-400 hover:text-white hover:bg-[#1E1E1E]/50'
          }`}
        >
          <Target size={12} />
          Inclusões
        </button>
        <button
          id="tab-btn-facets"
          onClick={() => setActiveTab('facets')}
          className={`flex-1 py-2 text-[10px] uppercase font-mono tracking-wider font-bold flex flex-col items-center gap-1 transition-colors ${
            activeTab === 'facets' ? 'text-white border-b-2 border-[#2563EB] bg-[#1E1E1E]' : 'text-gray-400 hover:text-white hover:bg-[#1E1E1E]/50'
          }`}
        >
          <Sparkles size={12} />
          Editor Facetas
        </button>
        <button
          id="tab-btn-lighting"
          onClick={() => setActiveTab('lighting')}
          className={`flex-1 py-2 text-[10px] uppercase font-mono tracking-wider font-bold flex flex-col items-center gap-1 transition-colors ${
            activeTab === 'lighting' ? 'text-white border-b-2 border-[#2563EB] bg-[#1E1E1E]' : 'text-gray-400 hover:text-white hover:bg-[#1E1E1E]/50'
          }`}
        >
          <Lightbulb size={12} />
          Iluminação
        </button>
      </div>

      {/* CORE DISPLAY PANELS */}
      <div className="flex-1 overflow-y-auto">
        
        {/* TAB 1: CUT PLANNING */}
        {activeTab === 'cut' && (
          <div id="panel-cut" className="flex flex-col h-full">
            {/* Cut Library */}
            <div className="bg-[#3A3A3A] px-3 py-1.5 uppercase font-mono text-[9px] tracking-wider text-[#D0D0D0] font-bold border-b border-[#3A3A3A]">
              Biblioteca de Silhuetas (CAD)
            </div>
            <div className="p-3 border-b border-[#3A3A3A] bg-[#111111]/20">
              <div className="grid grid-cols-2 gap-1 max-h-[148px] overflow-y-auto pr-1">
                {cutStyles.map((style) => {
                  const isCutActive = style.id === selectedCutStyleId;
                  return (
                    <button
                      key={style.id}
                      id={`btn-cut-${style.id}`}
                      onClick={() => selectCutStyle(style.id)}
                      className={`text-[10px] font-mono py-1.5 px-2 border text-left truncate transition-colors duration-150 ${
                        isCutActive
                          ? 'border-[#2563EB] bg-[#2563EB]/10 text-white font-bold'
                          : 'border-[#3A3A3A] bg-[#111111]/30 text-gray-400 hover:bg-[#1E1E1E] hover:text-white'
                      }`}
                    >
                      ▪ {style.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Precise CAD Parameters */}
            <div className="bg-[#3A3A3A] px-3 py-1.5 uppercase font-mono text-[9px] tracking-wider text-[#D0D0D0] font-bold border-b border-[#3A3A3A]">
              Parâmetros de Simetria e Ângulos
            </div>
            <div className="p-3 space-y-4 border-b border-[#3A3A3A] font-mono text-xs">
              
              {/* Crown Angle */}
              <div className="space-y-1">
                <div className="flex justify-between items-center text-gray-400 text-[10px] mb-1">
                  <span>Ângulo da Coroa (Bezel)</span>
                </div>
                <CADNumberInput
                  id="input-crown-angle-cad"
                  value={crownAngle}
                  min={24.0}
                  max={48.0}
                  step={0.01}
                  precision={2}
                  suffix=" °"
                  onChange={(val) => updateParameters({ crownAngle: val })}
                  className="w-full"
                />
                <input
                  id="input-crown-angle"
                  type="range"
                  min="24.0"
                  max="48.0"
                  step="0.05"
                  value={crownAngle}
                  onChange={(e) => updateParameters({ crownAngle: parseFloat(e.target.value) })}
                  className="w-full accent-[#2563EB] cursor-pointer h-1 bg-[#111111] rounded-none appearance-none mt-1.5"
                />
              </div>

              {/* Pavilion Angle */}
              <div className="space-y-1">
                <div className="flex justify-between items-center text-gray-400 text-[10px] mb-1">
                  <span>Ângulo do Pavilhão</span>
                </div>
                <CADNumberInput
                  id="input-pavilion-angle-cad"
                  value={pavilionAngle}
                  min={32.0}
                  max={48.0}
                  step={0.01}
                  precision={2}
                  suffix=" °"
                  onChange={(val) => updateParameters({ pavilionAngle: val })}
                  className="w-full"
                />
                <input
                  id="input-pavilion-angle"
                  type="range"
                  min="32.0"
                  max="48.0"
                  step="0.05"
                  value={pavilionAngle}
                  onChange={(e) => updateParameters({ pavilionAngle: parseFloat(e.target.value) })}
                  className="w-full accent-[#2563EB] cursor-pointer h-1 bg-[#111111] rounded-none appearance-none mt-1.5"
                />
              </div>

              {/* Table Size */}
              <div className="space-y-1">
                <div className="flex justify-between items-center text-gray-400 text-[10px] mb-1">
                  <span>Largura de Mesa (Tampo)</span>
                </div>
                <CADNumberInput
                  id="input-table-size-cad"
                  value={tableSize}
                  min={42.0}
                  max={78.0}
                  step={0.01}
                  precision={2}
                  suffix=" %"
                  onChange={(val) => updateParameters({ tableSize: val })}
                  className="w-full"
                />
                <input
                  id="input-table-size"
                  type="range"
                  min="42.0"
                  max="78.0"
                  step="0.1"
                  value={tableSize}
                  onChange={(e) => updateParameters({ tableSize: parseFloat(e.target.value) })}
                  className="w-full accent-[#2563EB] cursor-pointer h-1 bg-[#111111] rounded-none appearance-none mt-1.5"
                />
              </div>

              {/* Girdle Band */}
              <div className="space-y-1">
                <div className="flex justify-between items-center text-gray-400 text-[10px] mb-1">
                  <span>Espessura do Rondista</span>
                </div>
                <CADNumberInput
                  id="input-girdle-thick-cad"
                  value={girdleThickness}
                  min={1.0}
                  max={8.0}
                  step={0.01}
                  precision={2}
                  suffix=" %"
                  onChange={(val) => updateParameters({ girdleThickness: val })}
                  className="w-full"
                />
                <input
                  id="input-girdle-thick"
                  type="range"
                  min="1.0"
                  max="8.0"
                  step="0.05"
                  value={girdleThickness}
                  onChange={(e) => updateParameters({ girdleThickness: parseFloat(e.target.value) })}
                  className="w-full accent-[#2563EB] cursor-pointer h-1 bg-[#111111] rounded-none appearance-none mt-1.5"
                />
              </div>
            </div>

            {/* Slicing / Sectioning Plane Controls */}
            <div className="bg-[#3A3A3A] px-3 py-1.5 uppercase font-mono text-[9px] tracking-wider text-[#D0D0D0] font-bold border-b border-[#3A3A3A]">
              Plano de Seccionamento / Corte
            </div>
            <div className="p-3 space-y-4 font-mono text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-gray-400 uppercase tracking-wide">Plano de Corte</span>
                <button
                  id="btn-toggle-cutting-plane"
                  onClick={() => updateCuttingPlane({ enabled: !cuttingPlane.enabled })}
                  className={`px-3 py-1 text-[10px] uppercase border transition-colors ${
                    cuttingPlane.enabled
                      ? 'bg-[#2563EB] border-[#2563EB] text-white font-bold'
                      : 'border-[#3A3A3A] bg-[#111111]/30 text-gray-400 hover:text-white'
                  }`}
                >
                  {cuttingPlane.enabled ? 'Ativado' : 'Desativado'}
                </button>
              </div>

              {cuttingPlane.enabled && (
                <div className="space-y-3 pt-2 border-t border-[#3A3A3A]/40">
                  <div className="space-y-1">
                    <div className="flex justify-between items-center text-[10px] text-gray-400 mb-1">
                      <span>Elevação do Plano</span>
                    </div>
                    <CADNumberInput
                      id="input-plane-elevation-cad"
                      value={cuttingPlane.elevation}
                      min={-1.0}
                      max={1.0}
                      step={0.01}
                      precision={2}
                      suffix=" mm"
                      onChange={(val) => updateCuttingPlane({ elevation: val })}
                      className="w-full"
                    />
                    <input
                      id="input-plane-elevation"
                      type="range"
                      min="-1.0"
                      max="1.0"
                      step="0.01"
                      value={cuttingPlane.elevation}
                      onChange={(e) => updateCuttingPlane({ elevation: parseFloat(e.target.value) })}
                      className="w-full accent-[#2563EB] cursor-pointer h-1.5 bg-[#111111] mt-1.5"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <span className="text-[9px] text-gray-400">Inclinação X</span>
                      <CADNumberInput
                        id="input-plane-tilt-x-cad"
                        value={cuttingPlane.tiltX}
                        min={-25}
                        max={25}
                        step={1}
                        precision={0}
                        suffix="°"
                        onChange={(val) => updateCuttingPlane({ tiltX: val })}
                        className="w-full"
                      />
                      <input
                        id="input-plane-tilt-x"
                        type="range"
                        min="-25"
                        max="25"
                        value={cuttingPlane.tiltX}
                        onChange={(e) => updateCuttingPlane({ tiltX: parseInt(e.target.value) })}
                        className="w-full accent-[#2563EB] h-1 bg-[#111111] mt-1"
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9px] text-gray-400">Inclinação Y</span>
                      <CADNumberInput
                        id="input-plane-tilt-y-cad"
                        value={cuttingPlane.tiltY}
                        min={-25}
                        max={25}
                        step={1}
                        precision={0}
                        suffix="°"
                        onChange={(val) => updateCuttingPlane({ tiltY: val })}
                        className="w-full"
                      />
                      <input
                        id="input-plane-tilt-y"
                        type="range"
                        min="-25"
                        max="25"
                        value={cuttingPlane.tiltY}
                        onChange={(e) => updateCuttingPlane({ tiltY: parseInt(e.target.value) })}
                        className="w-full accent-[#2563EB] h-1 bg-[#111111] mt-1"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Dynamic Optimized Solve Trigger */}
              <button
                id="btn-optimize-cut"
                onClick={calculateOptimizedCut}
                className={`w-full mt-2 py-3 text-center border font-bold text-[10px] uppercase tracking-wider transition-all duration-150 flex items-center justify-center gap-1.5 ${
                  metrics.isOptimized
                    ? 'border-[#2563EB]/40 text-[#2563EB] bg-[#2563EB]/5 hover:bg-[#2563EB]/10'
                    : 'bg-[#2563EB] border-[#2563EB] text-white hover:bg-opacity-95 shadow-md shadow-[#2563EB]/15'
                }`}
              >
                <Cpu size={12} />
                Lapidação Ideal Calculada
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: INCLUSIONS MAP */}
        {activeTab === 'inclusions' && (
          <div id="panel-inclusions" className="p-3 space-y-4">
            {/* Top scanning utilities */}
            <div className="flex gap-1">
              <button
                id="btn-scan-inclusions"
                onClick={generateRandomInclusions}
                className="flex-1 py-1.5 border border-[#3A3A3A] bg-[#111111]/40 text-[10px] font-mono uppercase tracking-wider text-gray-300 hover:bg-[#1E1E1E] hover:text-white cursor-pointer"
              >
                Escanear Gema
              </button>
              <button
                id="btn-clear-inclusions"
                onClick={clearInclusions}
                className="flex-1 py-1.5 border border-[#3A3A3A] bg-[#111111]/40 text-[10px] font-mono uppercase tracking-wider text-gray-300 hover:bg-[#1E1E1E] hover:text-white cursor-pointer"
              >
                Vaporizar Tudo
              </button>
            </div>

            {/* Visual inclusions list */}
            <div className="border border-[#3A3A3A] bg-[#111111]/30 p-2 text-xs font-mono max-h-[160px] overflow-y-auto space-y-1.5">
              <div className="text-[10px] text-gray-500 uppercase pb-1 border-b border-[#3A3A3A] tracking-wider font-bold">
                Imperfeições Mapeadas ({inclusions.length})
              </div>
              {inclusions.length === 0 ? (
                <div className="text-[10px] italic text-gray-500 text-center py-4">
                  Gema pura. Sem imperfeições.
                </div>
              ) : (
                inclusions.map((inc, i) => (
                  <div key={inc.id} className="flex items-center justify-between py-1 border-b border-[#3A3A3A]/40 text-[11px]">
                    <div className="flex items-center gap-1.5 truncate">
                      <span className={`w-2 h-2 rounded-full ${
                        inc.type === 'feather' ? 'bg-[#EF4444]' : 'bg-[#2563EB]'
                      }`} />
                      <span className="text-gray-300 capitalize">{inclusionTypeName(inc.type)} #{i+1}</span>
                      <span className="text-gray-500 text-[10.5px]">({(inc.size * 10).toFixed(1)} mm)</span>
                    </div>
                    <button
                      id={`btn-remove-inc-${inc.id}`}
                      onClick={() => removeInclusion(inc.id)}
                      className="text-gray-500 hover:text-red-500 transition-colors p-0.5 cursor-pointer"
                    >
                      <Trash2 size={11} />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Manual Spot Mounter form */}
            <div className="border border-[#3A3A3A] p-3 space-y-3 font-mono text-xs bg-[#111111]/15">
              <div className="text-[10px] text-gray-400 uppercase font-bold tracking-wide flex items-center gap-1">
                <Plus size={11} className="text-[#2563EB]" />
                Injetar Imperfeição Manual (Laser)
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center text-[10px] text-gray-400">
                  <span>Classificação:</span>
                  <select
                    id="select-inc-type"
                    value={newIncType}
                    onChange={(e: any) => setNewIncType(e.target.value)}
                    className="bg-[#111111] border border-[#3A3A3A] px-1.5 py-0.5 text-white font-sans text-[11px]"
                  >
                    <option value="pinpoint">Pontos Carbono</option>
                    <option value="cloud">Nuvem Micro</option>
                    <option value="feather">Fratura Pluma</option>
                    <option value="crystal">Cristal Opaco</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] text-gray-500 mb-1">
                    <span>Eixo X</span>
                  </div>
                  <CADNumberInput
                    id="slider-inc-x-cad"
                    value={newIncX}
                    min={-0.6}
                    max={0.6}
                    step={0.01}
                    precision={2}
                    suffix=""
                    onChange={(val) => setNewIncX(val)}
                    className="w-full"
                  />
                  <input
                    id="slider-inc-x"
                    type="range"
                    min="-0.6"
                    max="0.6"
                    step="0.05"
                    value={newIncX}
                    onChange={(e) => setNewIncX(parseFloat(e.target.value))}
                    className="w-full h-1 accent-[#2563EB] bg-[#1E1E1E] mt-1.5"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] text-gray-500 mb-1">
                    <span>Eixo Y (Altura)</span>
                  </div>
                  <CADNumberInput
                    id="slider-inc-y-cad"
                    value={newIncY}
                    min={-0.65}
                    max={0.4}
                    step={0.01}
                    precision={2}
                    suffix=""
                    onChange={(val) => setNewIncY(val)}
                    className="w-full"
                  />
                  <input
                    id="slider-inc-y"
                    type="range"
                    min="-0.65"
                    max="0.4"
                    step="0.05"
                    value={newIncY}
                    onChange={(e) => setNewIncY(parseFloat(e.target.value))}
                    className="w-full h-1 accent-[#2563EB] bg-[#1E1E1E] mt-1.5"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] text-gray-500 mb-1">
                    <span>Eixo Z</span>
                  </div>
                  <CADNumberInput
                    id="slider-inc-z-cad"
                    value={newIncZ}
                    min={-0.6}
                    max={0.6}
                    step={0.01}
                    precision={2}
                    suffix=""
                    onChange={(val) => setNewIncZ(val)}
                    className="w-full"
                  />
                  <input
                    id="slider-inc-z"
                    type="range"
                    min="-0.6"
                    max="0.6"
                    step="0.05"
                    value={newIncZ}
                    onChange={(e) => setNewIncZ(parseFloat(e.target.value))}
                    className="w-full h-1 accent-[#2563EB] bg-[#1E1E1E] mt-1.5"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] text-gray-500 mb-1">
                    <span>Raio da Inclusão (mm)</span>
                  </div>
                  <CADNumberInput
                    id="slider-inc-size-cad"
                    value={newIncSize * 10}
                    min={0.2}
                    max={2.0}
                    step={0.1}
                    precision={1}
                    suffix=" mm"
                    onChange={(val) => setNewIncSize(val / 10)}
                    className="w-full"
                  />
                  <input
                    id="slider-inc-size"
                    type="range"
                    min="0.02"
                    max="0.2"
                    step="0.01"
                    value={newIncSize}
                    onChange={(e) => setNewIncSize(parseFloat(e.target.value))}
                    className="w-full h-1 accent-[#2563EB] bg-[#1E1E1E] mt-1.5"
                  />
                </div>
              </div>

              <button
                id="btn-add-inclusion"
                onClick={handleAddInclusion}
                className="w-full py-2 border border-[#2563EB] bg-[#2563EB]/10 hover:bg-[#2563EB] text-[#2563EB] hover:text-white font-bold text-[10px] uppercase tracking-wider transition-colors cursor-pointer"
              >
                Registrar Imperfeição
              </button>
            </div>
          </div>
        )}

        {/* TAB 3: FACETS EDITOR */}
        {activeTab === 'facets' && (
          <div id="panel-facets" className="flex flex-col h-full">
            <div className="bg-[#3A3A3A] px-3 py-1.5 uppercase font-mono text-[9px] tracking-wider text-[#D0D0D0] font-bold border-b border-[#3A3A3A]">
              Grupos Interativos de Facetas
            </div>
            
            {/* Facet list panel */}
            <div className="p-3 space-y-2 border-b border-[#3A3A3A]">
              {facetGroups.map((fg) => {
                const isSelected = fg.id === selectedFacetGroupId;
                return (
                  <button
                    key={fg.id}
                    id={`btn-facet-group-${fg.id}`}
                    onClick={() => selectFacetGroup(isSelected ? null : fg.id)}
                    className={`w-full text-left p-2 border transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#2563EB] bg-[#2563EB]/10'
                        : 'border-[#3A3A3A] bg-[#111111]/30 hover:bg-[#1E1E1E]'
                    }`}
                  >
                    <div className="flex justify-between items-center font-mono text-[11px] font-bold">
                      <span className={isSelected ? 'text-[#2563EB]' : 'text-gray-200'}>{fg.name}</span>
                      <span className="text-[9px] text-gray-500">FACETAS: {fg.facetIndices.length}</span>
                    </div>

                    <div className="flex gap-2.5 mt-1.5 font-mono text-[9px] text-gray-400">
                      <span>POLIMENTO: <span className="text-white">{translatedPolishSymmetry(fg.polish)}</span></span>
                      <span>SIMETRIA: <span className="text-white">{translatedPolishSymmetry(fg.symmetry)}</span></span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Selected Facet editor properties */}
            {selectedFacetGroupId && selectedFacetGroup ? (
              <div className="p-3 space-y-4 font-mono text-xs">
                <div className="text-[10px] text-[#2563EB] uppercase font-bold tracking-wider">
                  Sintonia Fina: {selectedFacetGroup.name}
                </div>

                {/* Polish Tuning */}
                <div className="space-y-1.5">
                  <span className="text-[10px] text-gray-400 uppercase">Qualidade do Polimento</span>
                  <div className="grid grid-cols-3 gap-1">
                    {['Fair', 'Good', 'Excellent'].map((rating) => {
                      const isRateActive = selectedFacetGroup.polish === rating;
                      return (
                        <button
                          key={rating}
                          id={`btn-polish-${rating}`}
                          onClick={() => updateFacetGroup(selectedFacetGroup.id, { polish: rating as any })}
                          className={`py-1 text-[9px] uppercase border transition-colors cursor-pointer ${
                            isRateActive
                              ? 'bg-[#2563EB] border-[#2563EB] text-white font-bold'
                              : 'border-[#3A3A3A] text-gray-400 bg-[#111111]/40 hover:text-white'
                          }`}
                        >
                          {translatedPolishSymmetry(rating)}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Symmetry Tuning */}
                <div className="space-y-1.5 pt-1">
                  <span className="text-[10px] text-gray-400 uppercase">Alinhamento de Simetria</span>
                  <div className="grid grid-cols-3 gap-1">
                    {['Fair', 'Good', 'Excellent'].map((rating) => {
                      const isRateActive = selectedFacetGroup.symmetry === rating;
                      return (
                        <button
                          key={rating}
                          id={`btn-symmetry-${rating}`}
                          onClick={() => updateFacetGroup(selectedFacetGroup.id, { symmetry: rating as any })}
                          className={`py-1 text-[9px] uppercase border transition-colors cursor-pointer ${
                            isRateActive
                              ? 'bg-[#2563EB] border-[#2563EB] text-white font-bold'
                              : 'border-[#3A3A3A] text-gray-400 bg-[#111111]/40 hover:text-white'
                          }`}
                        >
                          {translatedPolishSymmetry(rating)}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="p-2 border border-[#3A3A3A] bg-[#111111]/40 text-[10px] text-gray-500 italic space-y-1">
                  <div>• O polimento "Excelente" maximiza as reflexões internas sugeridas e a avaliação financeira.</div>
                  <div>• Desvios e desalinhaments manuais reduzem o rendimento de luz de forma contínua.</div>
                </div>
              </div>
            ) : (
              <div className="p-4 text-center font-mono text-[10px] text-gray-500 italic flex items-center justify-center min-h-[140px]">
                Selecione um grupo de facetas na lista acima para ajustar sua qualidade ou polimento...
              </div>
            )}
          </div>
        )}

        {/* TAB 4: ADVANCED LIGHTING CONTROLS */}
        {activeTab === 'lighting' && (
          <div id="panel-lighting" className="flex flex-col h-full font-mono text-xs">
            {/* Quick Presets */}
            <div className="bg-[#3A3A3A] px-3 py-1.5 uppercase font-mono text-[9px] tracking-wider text-[#D0D0D0] font-bold border-b border-[#3A3A3A]">
              Ambiente e Presets Rápidos
            </div>
            
            <div className="p-3 border-b border-[#3A3A3A] space-y-2">
              <span className="text-[10px] text-gray-400 uppercase">Presets Profissionais</span>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { id: 'lab', label: 'Técnico Lab.' },
                  { id: 'daylight', label: 'Luz do Dia' },
                  { id: 'jewelry', label: 'Vitr. Joalheria' },
                  { id: 'product_photo', label: 'Foto de Produto' },
                  { id: 'office', label: 'Escritório' },
                  { id: 'dark', label: 'Modo Escuro' }
                ].map((p) => (
                  <button
                    key={p.id}
                    id={`btn-preset-${p.id}`}
                    onClick={() => applyLightingPreset(p.id as any)}
                    className="py-1 px-1 text-[9px] text-center border border-[#3A3A3A] bg-[#111111]/30 text-gray-400 hover:bg-[#1E1E1E] hover:text-white transition-colors cursor-pointer"
                  >
                    ✦ {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* HDRI Environment Selection */}
            <div className="p-3 border-b border-[#3A3A3A] space-y-3">
              <span className="text-[10px] text-gray-400 uppercase block">Ambiente HDRI</span>
              <div className="grid grid-cols-2 gap-1">
                {[
                  { id: 'studio', label: 'Estúdio Foto.' },
                  { id: 'lab', label: 'Laboratório' },
                  { id: 'jewelry', label: 'Joalheria' },
                  { id: 'white', label: 'Fundo Branco' },
                  { id: 'black', label: 'Fundo Preto' },
                  { id: 'custom', label: 'Pers. (Carregado)' }
                ].map((env) => {
                  const isEnvActive = hdriEnvironment === env.id;
                  return (
                    <button
                      key={env.id}
                      id={`btn-env-${env.id}`}
                      onClick={() => setHdriEnvironment(env.id as any)}
                      className={`text-[9.5px] py-1 px-1 border text-left truncate transition-colors duration-150 cursor-pointer ${
                        isEnvActive
                          ? 'border-[#2563EB] bg-[#2563EB]/10 text-white font-bold'
                          : 'border-[#3A3A3A] bg-[#111111]/30 text-gray-400 hover:bg-[#1E1E1E]'
                      }`}
                    >
                      ▫ {env.label}
                    </button>
                  );
                })}
              </div>

              {/* Import HDRI File Uploader */}
              <div className="space-y-1.5 pt-1">
                <span className="text-[9.5px] text-gray-500 block">Importar Mapeamento HDRI Externo:</span>
                <label className="flex items-center justify-center gap-1.5 py-1.5 px-2 border border-[#3A3A3A] bg-[#111111]/40 text-[9.5px] text-gray-400 hover:text-white hover:bg-[#1E1E1E]/50 transition-colors cursor-pointer text-center">
                  <Upload size={11} className="text-[#2563EB]" />
                  <span>Selecione arquivo HDR / Imagem</span>
                  <input
                    id="input-import-hdri"
                    type="file"
                    accept=".hdr,.jpg,.jpeg,.png"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (event) => {
                          if (event.target?.result) {
                            setCustomHdriUrl(event.target.result as string);
                            setHdriEnvironment('custom');
                          }
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Lights Manager */}
            <div className="bg-[#3A3A3A] px-3 py-1.5 uppercase font-mono text-[9px] tracking-wider text-[#D0D0D0] font-bold border-b border-[#3A3A3A] flex justify-between items-center">
              <span>Fontes de Luz ({lights.length})</span>
              <button
                id="btn-add-light"
                onClick={() => addLight()}
                className="px-1.5 py-0.5 bg-[#2563EB] text-white hover:bg-opacity-90 transition-colors text-[8.5px] font-bold flex items-center gap-0.5 cursor-pointer"
              >
                <Plus size={10} /> ADD
              </button>
            </div>

            <div className="p-3 border-b border-[#3A3A3A] max-h-[140px] overflow-y-auto space-y-1.5 bg-[#111111]/10">
              {lights.map((l) => {
                const isActive = l.id === activeLightId;
                return (
                  <div
                    key={l.id}
                    className={`p-1.5 border flex items-center justify-between transition-all ${
                      isActive
                        ? 'border-[#2563EB] bg-[#2563EB]/10'
                        : 'border-[#3A3A3A]/60 bg-[#111111]/20 hover:border-[#3A3A3A]'
                    }`}
                  >
                    <button
                      type="button"
                      id={`btn-select-light-${l.id}`}
                      onClick={() => setActiveLight(l.id)}
                      className="flex-grow text-left font-mono text-[10.5px] font-bold truncate text-gray-200 cursor-pointer"
                    >
                      {isActive ? '▶ ' : '▫ '}{l.name}
                      <span className="text-[8.5px] font-normal text-gray-500 block">
                        {l.enabled ? `${l.intensity.toLocaleString()} lux • ${l.colorTemperature}K` : 'Desativada'}
                      </span>
                    </button>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      {/* Enabled Checkbox */}
                      <input
                        type="checkbox"
                        checked={l.enabled}
                        onChange={(e) => updateLight(l.id, { enabled: e.target.checked })}
                        className="w-3.5 h-3.5 accent-[#2563EB] cursor-pointer"
                        title="Ativar/Desativar"
                      />
                      
                      {/* Delete Button (can't delete if only 1 light remains) */}
                      {lights.length > 1 && (
                        <button
                          id={`btn-delete-light-${l.id}`}
                          onClick={() => removeLight(l.id)}
                          className="text-gray-500 hover:text-red-500 transition-colors p-0.5 cursor-pointer"
                          title="Remover fonte"
                        >
                          <Trash size={11} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Active Light Parameters Inspector */}
            {(() => {
              const activeLight = lights.find((l) => l.id === activeLightId);
              if (!activeLight) return null;
              return (
                <div className="p-3 border-b border-[#3A3A3A] space-y-4">
                  <div className="flex justify-between items-center pb-1 border-b border-[#3A3A3A]/40">
                    <span className="text-[10px] text-[#2563EB] uppercase font-bold">
                      Ajuste: {activeLight.name}
                    </span>
                    <input
                      type="text"
                      value={activeLight.name}
                      onChange={(e) => updateLight(activeLight.id, { name: e.target.value })}
                      className="bg-[#111111] border border-[#3A3A3A] px-1 py-0.5 text-white font-sans text-[10px] w-[110px]"
                      placeholder="Nome do refletor"
                    />
                  </div>

                  {/* Intensity */}
                  <div className="space-y-1">
                    <span className="text-[9.5px] text-gray-400 block font-mono">Intensidade da Luz (Lux)</span>
                    <CADNumberInput
                      id={`input-intensity-cad-${activeLight.id}`}
                      value={activeLight.intensity}
                      min={0}
                      max={100000}
                      step={1000}
                      precision={0}
                      suffix=" lux"
                      onChange={(val) => updateLight(activeLight.id, { intensity: val })}
                      className="w-full"
                    />
                    <input
                      id={`slider-intensity-${activeLight.id}`}
                      type="range"
                      min="0"
                      max="100000"
                      step="1000"
                      value={activeLight.intensity}
                      onChange={(e) => updateLight(activeLight.id, { intensity: parseFloat(e.target.value) })}
                      className="w-full accent-[#2563EB] cursor-pointer h-1 bg-[#111111] mt-1.5"
                    />
                  </div>

                  {/* Temperature */}
                  <div className="space-y-1">
                    <span className="text-[9.5px] text-gray-400 block font-mono">Temperatura de Cor (Kelvin)</span>
                    <CADNumberInput
                      id={`input-temp-cad-${activeLight.id}`}
                      value={activeLight.colorTemperature}
                      min={1000}
                      max={20000}
                      step={100}
                      precision={0}
                      suffix=" K"
                      onChange={(val) => updateLight(activeLight.id, { colorTemperature: val })}
                      className="w-full"
                    />
                    <input
                      id={`slider-temp-${activeLight.id}`}
                      type="range"
                      min="1000"
                      max="20000"
                      step="100"
                      value={activeLight.colorTemperature}
                      onChange={(e) => updateLight(activeLight.id, { colorTemperature: parseFloat(e.target.value) })}
                      className="w-full accent-[#2563EB] cursor-pointer h-1 bg-[#111111] mt-1.5"
                    />
                    
                    {/* Color Temperature shortcuts */}
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {[
                        { k: 2700, label: 'Lâmpada Quente' },
                        { k: 4000, label: 'Neutra' },
                        { k: 5500, label: 'Luz Dia' },
                        { k: 6500, label: 'Lab' },
                        { k: 10000, label: 'Fria' }
                      ].map((t) => (
                        <button
                          key={t.k}
                          type="button"
                          id={`btn-temp-shortcut-${activeLight.id}-${t.k}`}
                          onClick={() => updateLight(activeLight.id, { colorTemperature: t.k })}
                          className={`px-1 py-0.5 border text-[7.5px] rounded-none transition-colors duration-100 cursor-pointer ${
                            activeLight.colorTemperature === t.k
                              ? 'border-[#2563EB] bg-[#2563EB]/25 text-white'
                              : 'border-[#3A3A3A] bg-[#111111]/30 text-gray-500 hover:text-white hover:bg-[#1E1E1E]'
                          }`}
                        >
                          {t.k}K ({t.label})
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Direction: Azimuth & Elevation & Distance */}
                  <div className="space-y-3 pt-2 border-t border-[#3A3A3A]/40">
                    <span className="text-[10px] text-gray-400 uppercase tracking-wide block">Geometria do Foco</span>

                    {/* Azimuth / Rotação Horizontal */}
                    <div className="space-y-1">
                      <span className="text-[9.5px] text-gray-400 block font-mono">Orientação Horizontal (Azimute)</span>
                      <CADNumberInput
                        id={`input-azimuth-cad-${activeLight.id}`}
                        value={activeLight.azimuth}
                        min={0}
                        max={360}
                        step={0.5}
                        precision={1}
                        suffix="°"
                        onChange={(val) => updateLight(activeLight.id, { azimuth: val })}
                        className="w-full"
                      />
                      <input
                        id={`slider-azimuth-${activeLight.id}`}
                        type="range"
                        min="0"
                        max="360"
                        step="1"
                        value={activeLight.azimuth}
                        onChange={(e) => updateLight(activeLight.id, { azimuth: parseFloat(e.target.value) })}
                        className="w-full accent-[#2563EB] h-1 bg-[#111111] mt-1.5"
                      />
                    </div>

                    {/* Elevation / Rotação Vertical */}
                    <div className="space-y-1">
                      <span className="text-[9.5px] text-gray-400 block font-mono">Orientação Vertical (Elevação)</span>
                      <CADNumberInput
                        id={`input-elevation-cad-${activeLight.id}`}
                        value={activeLight.elevation}
                        min={-90}
                        max={90}
                        step={0.5}
                        precision={1}
                        suffix="°"
                        onChange={(val) => updateLight(activeLight.id, { elevation: val })}
                        className="w-full"
                      />
                      <input
                        id={`slider-elevation-${activeLight.id}`}
                        type="range"
                        min="-90"
                        max="90"
                        step="1"
                        value={activeLight.elevation}
                        onChange={(e) => updateLight(activeLight.id, { elevation: parseFloat(e.target.value) })}
                        className="w-full accent-[#2563EB] h-1 bg-[#111111] mt-1.5"
                      />
                    </div>

                    {/* Distance */}
                    <div className="space-y-1">
                      <span className="text-[9.5px] text-gray-400 block font-mono">Distância da Fonte (Raio r)</span>
                      <CADNumberInput
                        id={`input-distance-cad-${activeLight.id}`}
                        value={activeLight.distance}
                        min={0.1}
                        max={10.0}
                        step={0.05}
                        precision={2}
                        suffix=" m"
                        onChange={(val) => updateLight(activeLight.id, { distance: val })}
                        className="w-full"
                      />
                      <input
                        id={`slider-distance-${activeLight.id}`}
                        type="range"
                        min="0.1"
                        max="10.0"
                        step="0.05"
                        value={activeLight.distance}
                        onChange={(e) => updateLight(activeLight.id, { distance: parseFloat(e.target.value) })}
                        className="w-full accent-[#2563EB] h-1 bg-[#111111] mt-1.5"
                      />
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Professional Inspection Controls */}
            <div className="bg-[#3A3A3A] px-3 py-1.5 uppercase font-mono text-[9px] tracking-wider text-[#D0D0D0] font-bold border-b border-[#3A3A3A]">
              Análise Óptica & Inspeção Visual
            </div>
            
            <div className="p-3 space-y-2.5">
              {[
                { id: 'showLightRays', label: 'Ver Projetores de Luz', desc: 'Exibe os feixes incidentes vindos de cada fonte ativa' },
                { id: 'showInternalReflections', label: 'Ver Reflexões Internas', desc: 'Destaca vetores de reflexão que batem nas facetas' },
                { id: 'showSpectralDispersion', label: 'Ver Dispersão Espectral (Arco-Íris)', desc: 'Divide raios de luz em espectro cromático de cores' },
                { id: 'showOpticalTrajectories', label: 'Ver Trajetórias Ópticas', desc: 'Traça o caminho completo dos fótons pelas facetas' },
                { id: 'showBrightnessMap', label: 'Exibir Mapa de Brilho', desc: 'Altera render para falso-colorido de alta reflexão técnica' }
              ].map((tool) => (
                <div key={tool.id} className="space-y-0.5 animate-fade-in">
                  <label className="flex items-start gap-2 text-[10.5px] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={(inspection as any)[tool.id]}
                      onChange={(e) => updateInspection({ [tool.id]: e.target.checked })}
                      className="w-3.5 h-3.5 accent-[#2563EB] cursor-pointer mt-0.5 flex-shrink-0"
                    />
                    <div className="font-bold text-gray-200">
                      {tool.label}
                      <span className="text-[8.5px] text-gray-500 font-normal block leading-tight mt-0.5">
                        {tool.desc}
                      </span>
                    </div>
                  </label>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Safety Critical Alert (Sarin inclusions alert) */}
      <div id="panel-warning-inclusions" className="m-3 p-2 bg-[#111111] border border-[#3A3A3A] flex items-start gap-2 select-text">
        <ShieldAlert size={14} className="text-[#2563EB] flex-shrink-0 mt-0.5 animate-pulse" />
        <div className="font-mono text-[9px] text-gray-400 leading-normal">
          {inclusions.length > 0 ? (
            <span>
              STATUS: <span className="text-[#2563EB] font-bold">ALERTA</span>. Detectadas {inclusions.length} imperfeições de cristal e fraturas no volume. Valor rebaixado.
            </span>
          ) : (
            <span>
              STATUS: <span className="text-[#10B981] font-bold">LIMPO</span>. Sem imperfeições dentro do limite de lapidação. Brilho máximo IF/FL alcançado.
            </span>
          )}
        </div>
      </div>
    </aside>
  );
};
