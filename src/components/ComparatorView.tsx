import React, { useMemo } from 'react';
import { useGemStore } from '../store/useGemStore';
import { Scale, Layers, Trash2, ShieldAlert } from 'lucide-react';

interface ComparatorViewProps {
  onBackToSimulator: () => void;
}

export const ComparatorView: React.FC<ComparatorViewProps> = ({ onBackToSimulator }) => {
  const {
    materials,
    compareGemIds,
    toggleCompareGem,
    clearCompareGems,
    selectMaterial
  } = useGemStore();

  const comparedGems = useMemo(() => {
    return materials.filter(m => compareGemIds.includes(m.id));
  }, [materials, compareGemIds]);

  // Compute "Brilho Estimado" based on Refractive Index
  const calculateEstimatedBrilliance = (ri: number) => {
    const ratio = ri / 2.417; // relative to diamond
    return Math.max(15, Math.min(100, Math.round(ratio * 96)));
  };

  // Compute "Facilidade de Lapidação" based on physical parameters
  const getEaseOfCutting = (hardness: number, name: string) => {
    const lName = name.toLowerCase();
    if (hardness === 10) return 'Extrema (Requer pó de diamante e alinhamento cristalográfico)';
    if (lName.includes('esmeralda') || lName.includes('emerald')) return 'Crítica (Risco severo de cissiparidade devido a fraturas)';
    if (hardness >= 9) return 'Excelente (Gema ideal, sem direções frágeis de clivagem)';
    if (hardness >= 7.5) return 'Moderada (Bom retorno, requer rebolo fino diamantado)';
    if (hardness >= 7) return 'Muito Fácil (Gema didática e altamente estável)';
    if (hardness >= 5) return 'Sensível (Exige controle manual leve e temperatura refrigerada)';
    return 'Péssima (Extremamente macia, propensa a esfarelar no rebolo)';
  };

  return (
    <div id="comparator-container" className="flex-grow flex flex-col bg-[#0E0E0E] text-white p-6 overflow-y-auto h-full font-mono text-xs">
      
      {/* Dynamic Comparison Header */}
      <div className="flex justify-between items-center pb-4 border-b border-[#2C2C2C] mb-6 flex-shrink-0">
        <div className="flex items-center gap-2">
          <Scale size={18} className="text-[#2563EB]" />
          <h1 className="text-base font-bold uppercase tracking-wider">Painel de Comparação de Gemas</h1>
          <span className="text-[10px] bg-[#2563EB]/20 text-[#2563EB] px-2 py-0.5 rounded-full font-bold">
            {comparedGems.length} de no máximo 4 selecionadas
          </span>
        </div>

        <div className="flex gap-2">
          {comparedGems.length > 0 && (
            <button
              id="btn-clear-compares"
              onClick={clearCompareGems}
              className="px-3 py-1.5 border border-red-500/50 hover:bg-red-500/10 text-red-400 font-bold uppercase text-[10px] transition-colors cursor-pointer"
            >
              Remover Todas
            </button>
          )}
          <button
            id="btn-back-from-compare"
            onClick={onBackToSimulator}
            className="px-3 py-1.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold uppercase text-[10px] transition-all cursor-pointer"
          >
            Voltar ao simulador
          </button>
        </div>
      </div>

      {/* COMPACT MATRIX LAYOUT */}
      {comparedGems.length === 0 ? (
        <div id="compare-empty-state" className="flex-1 flex flex-col items-center justify-center text-center p-10 border border-[#222] bg-[#111]/30 max-w-2xl mx-auto my-12 rounded-lg space-y-4">
          <ShieldAlert size={40} className="text-gray-600" />
          <h2 className="text-sm font-bold uppercase text-gray-400">Nenhuma Gema Selecionada para Comparação</h2>
          <p className="text-gray-500 leading-relaxed text-xs font-sans max-w-md">
            Abra a <span className="text-white font-mono">Enciclopédia</span> na barra de navegação superior, explore as gemas e clique em <span className="text-[#2563EB] font-bold font-mono">+ Comparar</span> em até 4 pedras de forma a visualizar a tabela comparativa estrutural aqui.
          </p>
        </div>
      ) : (
        <div className="max-w-7xl mx-auto w-full overflow-x-auto">
          <table id="tbl-compare-matrix" className="w-full border-collapse border border-[#2C2C2C] text-left">
            <thead>
              <tr className="bg-[#111111] text-gray-400 text-[9.5px] uppercase border-b border-[#2C2C2C]">
                <th className="p-3 border-r border-[#2C2C2C] w-[200px]">Propriedades de Física e Mercado</th>
                {comparedGems.map(gem => (
                  <th key={gem.id} className="p-3 border-r border-[#2C2C2C] min-w-[200px] text-center bg-[#181818]/60 relative">
                    <button
                      id={`btn-rem-comp-${gem.id}`}
                      onClick={() => toggleCompareGem(gem.id)}
                      className="absolute top-2 right-2 text-gray-500 hover:text-red-500 transition-colors cursor-pointer"
                      title="Excluir da listagem"
                    >
                      <Trash2 size={12} />
                    </button>
                    <div className="flex flex-col items-center gap-1.5 mt-2">
                      <span className="w-3 h-3 rounded-full border border-black inline-block" style={{ backgroundColor: gem.color }} />
                      <span className="text-white font-bold text-xs">{gem.name}</span>
                      <span className="text-[9px] text-gray-500 italic lowercase block max-w-[180px] truncate">{gem.scientificName}</span>
                    </div>
                  </th>
                ))}
                {/* Pad columns to reach standard size of 4 */}
                {Array.from({ length: Math.max(0, 4 - comparedGems.length) }).map((_, i) => (
                  <th key={i} className="p-3 border-r border-[#2C2C2C] bg-[#111]/10 text-center text-gray-600 italic font-normal text-[10px]">
                    Espaço reservado para o comparador
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {/* Refractive Index */}
              <tr className="border-b border-[#2A2A2A] hover:bg-white/2 bg-[#141414]/10">
                <td className="p-3 border-r border-[#2C2C2C] font-semibold text-gray-400 uppercase tracking-wider text-[9.5px]">Índice de Refração (η)</td>
                {comparedGems.map(gem => (
                  <td key={gem.id} className="p-3 border-r border-[#2C2C2C] text-center text-white font-bold font-sans text-xs">
                    {gem.refractiveIndex.toFixed(4)}
                  </td>
                ))}
                {Array.from({ length: Math.max(0, 4 - comparedGems.length) }).map((_, i) => (
                  <td key={i} className="p-3 border-r border-[#2C2C2C] bg-[#111]/10 text-center text-gray-700">-</td>
                ))}
              </tr>

              {/* Hardness */}
              <tr className="border-b border-[#2A2A2A] hover:bg-white/2">
                <td className="p-3 border-r border-[#2C2C2C] font-semibold text-gray-400 uppercase tracking-wider text-[9.5px]">Dureza de Risco (Mohs)</td>
                {comparedGems.map(gem => (
                  <td key={gem.id} className="p-3 border-r border-[#2C2C2C] text-center text-white font-bold text-xs">
                    {gem.hardness.toFixed(1)} / 10
                  </td>
                ))}
                {Array.from({ length: Math.max(0, 4 - comparedGems.length) }).map((_, i) => (
                  <td key={i} className="p-3 border-r border-[#2C2C2C] bg-[#111]/10 text-center text-gray-700">-</td>
                ))}
              </tr>

              {/* Dispersion / Fire */}
              <tr className="border-b border-[#2A2A2A] hover:bg-white/2 bg-[#141414]/10">
                <td className="p-3 border-r border-[#2C2C2C] font-semibold text-gray-400 uppercase tracking-wider text-[9.5px]">Dispersão Ótica (Fogo)</td>
                {comparedGems.map(gem => (
                  <td key={gem.id} className="p-3 border-r border-[#2C2C2C] text-center text-gray-300 text-xs">
                    {gem.dispersion.toFixed(4)}
                  </td>
                ))}
                {Array.from({ length: Math.max(0, 4 - comparedGems.length) }).map((_, i) => (
                  <td key={i} className="p-3 border-r border-[#2C2C2C] bg-[#111]/10 text-center text-gray-700">-</td>
                ))}
              </tr>

              {/* Density */}
              <tr className="border-b border-[#2A2A2A] hover:bg-white/2">
                <td className="p-3 border-r border-[#2C2C2C] font-semibold text-gray-400 uppercase tracking-wider text-[9.5px]">Densidade Relativa</td>
                {comparedGems.map(gem => (
                  <td key={gem.id} className="p-3 border-r border-[#2C2C2C] text-center text-gray-300">
                    {gem.density.toFixed(2)} g/cm³
                  </td>
                ))}
                {Array.from({ length: Math.max(0, 4 - comparedGems.length) }).map((_, i) => (
                  <td key={i} className="p-3 border-r border-[#2C2C2C] bg-[#111]/10 text-center text-gray-700">-</td>
                ))}
              </tr>

              {/* Estimated Brilliance */}
              <tr className="border-b border-[#2A2A2A] hover:bg-white/2 bg-[#141414]/10">
                <td className="p-3 border-r border-[#2C2C2C] font-semibold text-gray-400 uppercase tracking-wider text-[9.5px]">Retorno Luminoso (Brilho Est.)</td>
                {comparedGems.map(gem => (
                  <td key={gem.id} className="p-3 border-r border-[#2C2C2C] text-center text-[#2563EB] font-bold text-xs font-sans">
                    ~{calculateEstimatedBrilliance(gem.refractiveIndex)}%
                  </td>
                ))}
                {Array.from({ length: Math.max(0, 4 - comparedGems.length) }).map((_, i) => (
                  <td key={i} className="p-3 border-r border-[#2C2C2C] bg-[#111]/10 text-center text-gray-700">-</td>
                ))}
              </tr>

              {/* Formula */}
              <tr className="border-b border-[#2A2A2A] hover:bg-white/2">
                <td className="p-3 border-r border-[#2C2C2C] font-semibold text-gray-400 uppercase tracking-wider text-[9.5px]">Constituição Química</td>
                {comparedGems.map(gem => (
                  <td key={gem.id} className="p-3 border-r border-[#2C2C2C] text-center text-gray-400 text-[11px] truncate max-w-[180px]" title={gem.chemicalFormula}>
                    {gem.chemicalFormula}
                  </td>
                ))}
                {Array.from({ length: Math.max(0, 4 - comparedGems.length) }).map((_, i) => (
                  <td key={i} className="p-3 border-r border-[#2C2C2C] bg-[#111]/10 text-center text-gray-700">-</td>
                ))}
              </tr>

              {/* Market base value */}
              <tr className="border-b border-[#2A2A2A] hover:bg-white/2 bg-[#141414]/10">
                <td className="p-3 border-r border-[#2C2C2C] font-semibold text-gray-400 uppercase tracking-wider text-[9.5px]">Cotação Médio Comercial</td>
                {comparedGems.map(gem => (
                  <td key={gem.id} className="p-3 border-r border-[#2C2C2C] text-center text-emerald-500 font-bold text-xs font-sans">
                    ${gem.baseValuePerCt.toLocaleString()} USD / ct
                  </td>
                ))}
                {Array.from({ length: Math.max(0, 4 - comparedGems.length) }).map((_, i) => (
                  <td key={i} className="p-3 border-r border-[#2C2C2C] bg-[#111]/10 text-center text-gray-700">-</td>
                ))}
              </tr>

              {/* Ease of Cutting */}
              <tr className="border-b border-[#2C2C2C] hover:bg-white/2">
                <td className="p-3 border-r border-[#2C2C2C] font-semibold text-gray-400 uppercase tracking-wider text-[9.5px]">Facilidade de Lapidação</td>
                {comparedGems.map(gem => (
                  <td key={gem.id} className="p-3 border-r border-[#2C2C2C] text-center text-gray-300 leading-relaxed text-[11px] max-w-[200px]" style={{ hyphens: 'auto' }}>
                    {getEaseOfCutting(gem.hardness, gem.name)}
                  </td>
                ))}
                {Array.from({ length: Math.max(0, 4 - comparedGems.length) }).map((_, i) => (
                  <td key={i} className="p-3 border-r border-[#2C2C2C] bg-[#111]/10 text-center text-gray-700">-</td>
                ))}
              </tr>

              {/* Load Action Button */}
              <tr className="bg-[#111]/20">
                <td className="p-3 border-r border-[#2C2C2C] font-semibold text-gray-400 uppercase tracking-wider text-[9.5px]">Ações do Ateliê</td>
                {comparedGems.map(gem => (
                  <td key={gem.id} className="p-3 border-r border-[#2C2C2C] text-center bg-[#2563EB]/5">
                    <button
                      id={`btn-comp-load-sim-${gem.id}`}
                      onClick={() => {
                        selectMaterial(gem.id);
                        onBackToSimulator();
                      }}
                      className="w-full py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-mono font-bold uppercase text-[9px] transition-all cursor-pointer flex items-center justify-center gap-1"
                    >
                      <Layers size={11} /> Lapidar Gema
                    </button>
                  </td>
                ))}
                {Array.from({ length: Math.max(0, 4 - comparedGems.length) }).map((_, i) => (
                  <td key={i} className="p-3 border-r border-[#2C2C2C] bg-[#111]/10 text-center text-gray-700">-</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}

    </div>
  );
};
