/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useGemStore } from '../store/useGemStore';
import { Layers, Database, Activity } from 'lucide-react';
import { CADNumberInput } from './CADNumberInput';

export const SidebarLeft: React.FC = () => {
  const {
    selectedMaterialId,
    materials,
    selectMaterial,
    rawWeight,
    updateParameters,
    viewMode,
    toggleViewMode,
    showRays,
    toggleShowRays,
    showInclusions,
    toggleShowInclusions,
    metrics
  } = useGemStore();

  const currentMaterial = materials.find((m) => m.id === selectedMaterialId) || materials[0];

  const translatedDispersionRating = {
    'Low': 'Baixo',
    'Medium': 'Médio',
    'High': 'Alto',
    'Very High': 'Muito Alto'
  }[metrics.dispersionRating] || metrics.dispersionRating;

  return (
    <aside id="sidebar-left-container" className="w-[240px] border-r border-[#3A3A3A] bg-[#1E1E1E] flex flex-col flex-shrink-0 overflow-y-auto select-none">
      {/* 1. SEÇÃO: BIBLIOTECA DE MATERIAIS */}
      <div className="bg-[#3A3A3A] px-3 py-1.5 uppercase font-mono text-[9px] tracking-wider text-[#D0D0D0] font-bold border-b border-[#3A3A3A] flex items-center gap-1">
        <Database size={11} className="text-[#2563EB]" />
        Biblioteca de Materiais
      </div>
      <div id="material-list" className="p-3 space-y-2 border-b border-[#3A3A3A]">
        {materials.map((mat) => {
          const isActive = mat.id === selectedMaterialId;
          return (
            <button
              key={mat.id}
              id={`btn-mat-${mat.id}`}
              onClick={() => selectMaterial(mat.id)}
              className={`w-full text-left p-2.5 border transition-all duration-150 relative ${
                isActive
                  ? 'border-[#2563EB] bg-[#2563EB]/10'
                  : 'border-[#3A3A3A] bg-[#111111]/40 hover:bg-[#111111]/80 hover:border-gray-500'
              }`}
            >
              {isActive && (
                <span className="absolute top-0 right-0 w-2 h-2 bg-[#2563EB] rounded-bl"></span>
              )}
              <div className="flex justify-between items-center">
                <span className={`font-semibold text-xs ${isActive ? 'text-[#2563EB]' : 'text-gray-200'}`}>
                  {mat.name}
                </span>
                <span className="font-mono text-[9px] text-gray-500">{mat.chemicalFormula}</span>
              </div>
              <div className="text-[10px] text-gray-400 mt-1 flex justify-between">
                <span>IR: {mat.refractiveIndex.toFixed(4)}</span>
                <span>{mat.hardness.toFixed(1)} Mohs</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* 2. SEÇÃO: ESPECIFICAÇÕES DA GEMA BRUTA */}
      <div className="bg-[#3A3A3A] px-3 py-1.5 uppercase font-mono text-[9px] tracking-wider text-[#D0D0D0] font-bold border-b border-[#3A3A3A] flex items-center gap-1">
        <Activity size={11} className="text-[#2563EB]" />
        Especificações do Bruto
      </div>
      <div id="rough-specs-panel" className="p-3 space-y-3.5 border-b border-[#3A3A3A] font-mono text-xs">
        
        {/* CAD Numerical Input for Rough Weight */}
        <div className="space-y-1">
          <div className="flex justify-between items-center text-gray-400 text-[10px] mb-1">
            <span className="uppercase tracking-wider">Peso Bruto (Carat)</span>
          </div>
          <CADNumberInput
            id="input-raw-weight-cad"
            value={rawWeight}
            min={1.000}
            max={25.000}
            step={0.01}
            precision={3}
            suffix=" ct"
            onChange={(val) => updateParameters({ rawWeight: val })}
            className="w-full"
          />
          <input
            id="input-raw-weight"
            type="range"
            min="1.000"
            max="25.000"
            step="0.001"
            value={rawWeight}
            onChange={(e) => updateParameters({ rawWeight: parseFloat(e.target.value) })}
            className="w-full accent-[#2563EB] cursor-pointer h-1.5 bg-[#111111] rounded-none appearance-none mt-2"
          />
        </div>

        {/* Informações Físicas da Gema */}
        <div className="space-y-2 pt-1 border-t border-[#3A3A3A]/40 text-[11px]">
          <div className="flex justify-between py-1 border-b border-[#3A3A3A]/20">
            <span className="text-gray-400">Classe / Tipo:</span>
            <span className="text-gray-200 text-right">{currentMaterial.type}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-[#3A3A3A]/20">
            <span className="text-gray-400">Índice Refr. (η):</span>
            <span className="text-[#2563EB] font-bold">{currentMaterial.refractiveIndex.toFixed(4)}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-[#3A3A3A]/20">
            <span className="text-gray-400">Dureza:</span>
            <span className="text-gray-200">{currentMaterial.hardness.toFixed(1)} Mohs</span>
          </div>
          <div className="flex justify-between py-1 border-b border-[#3A3A3A]/20">
            <span className="text-gray-400">Densidade:</span>
            <span className="text-gray-200">{currentMaterial.density.toFixed(2)} g/cm³</span>
          </div>
          <div className="flex justify-between py-1 border-b border-[#3A3A3A]/20">
            <span className="text-gray-400">Dispersion:</span>
            <span className={`font-bold ${metrics.dispersionRating === 'Very High' ? 'text-[#2563EB]' : 'text-gray-300'}`}>
              {currentMaterial.dispersion.toFixed(3)} ({translatedDispersionRating})
            </span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-gray-400">Valor Base/ct:</span>
            <span className="text-gray-200">${currentMaterial.baseValuePerCt.toLocaleString()} USD</span>
          </div>
        </div>
      </div>

      {/* 3. SEÇÃO: CONTROLES DE RENDERIZAÇÃO */}
      <div className="bg-[#3A3A3A] px-3 py-1.5 uppercase font-mono text-[9px] tracking-wider text-[#D0D0D0] font-bold border-b border-[#3A3A3A] flex items-center gap-1">
        <Layers size={11} className="text-[#2563EB]" />
        Modos de Exibição & Sombra
      </div>
      <div id="render-properties" className="p-3 space-y-4 flex-grow">
        <div className="grid grid-cols-2 gap-1.5">
          <button
            id="btn-view-pbr"
            onClick={() => toggleViewMode('pbr')}
            className={`py-1.5 text-[10px] font-mono uppercase tracking-wider border text-center transition-colors ${
              viewMode === 'pbr'
                ? 'bg-[#2563EB] border-[#2563EB] text-white font-bold'
                : 'border-[#3A3A3A] bg-[#111111]/40 text-gray-400 hover:bg-[#111111]/80 hover:text-white'
            }`}
          >
            Física PBR
          </button>
          <button
            id="btn-view-wireframe"
            onClick={() => toggleViewMode('wireframe')}
            className={`py-1.5 text-[10px] font-mono uppercase tracking-wider border text-center transition-colors ${
              viewMode === 'wireframe'
                ? 'bg-[#2563EB] border-[#2563EB] text-white font-bold'
                : 'border-[#3A3A3A] bg-[#111111]/40 text-gray-400 hover:bg-[#111111]/80 hover:text-white'
            }`}
          >
            Aramado
          </button>
          <button
            id="btn-view-optical"
            onClick={() => toggleViewMode('optical')}
            className={`py-1.5 text-[10px] font-mono uppercase tracking-wider border text-center transition-colors ${
              viewMode === 'optical'
                ? 'bg-[#2563EB] border-[#2563EB] text-white font-bold'
                : 'border-[#3A3A3A] bg-[#111111]/40 text-gray-400 hover:bg-[#111111]/80 hover:text-white'
            }`}
          >
            Raios Ópticos
          </button>
          <button
            id="btn-view-normals"
            onClick={() => toggleViewMode('normals')}
            className={`py-1.5 text-[10px] font-mono uppercase tracking-wider border text-center transition-colors ${
              viewMode === 'normals'
                ? 'bg-[#2563EB] border-[#2563EB] text-white font-bold'
                : 'border-[#3A3A3A] bg-[#111111]/40 text-gray-400 hover:bg-[#111111]/80 hover:text-white'
            }`}
          >
            Mapa Normais
          </button>
        </div>

        {/* Visibilidade das Camadas */}
        <div className="space-y-2 border-t border-[#3A3A3A]/40 pt-3 text-[11px] font-mono">
          <label className="flex items-center gap-2 cursor-pointer text-gray-300 hover:text-white select-none">
            <input
              id="chk-show-rays"
              type="checkbox"
              checked={showRays}
              onChange={toggleShowRays}
              className="accent-[#2563EB] bg-[#111111] border-[#3A3A3A] rounded-none cursor-pointer"
            />
            <span>Visualizar Raios</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer text-gray-300 hover:text-white select-none">
            <input
              id="chk-show-inclusions"
              type="checkbox"
              checked={showInclusions}
              onChange={toggleShowInclusions}
              className="accent-[#2563EB] bg-[#111111] border-[#3A3A3A] rounded-none cursor-pointer"
            />
            <span>Destacar Inclusões</span>
          </label>
        </div>
      </div>
    </aside>
  );
};
