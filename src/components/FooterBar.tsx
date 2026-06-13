/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useGemStore } from '../store/useGemStore';
import { RotateCcw } from 'lucide-react';

export const FooterBar: React.FC = () => {
  const { metrics, resetToDefaults } = useGemStore();

  const translatedSymmetryRank = {
    'Fair': 'REGULAR',
    'Good': 'BOM',
    'Very Good': 'MUITO BOM',
    'Excellent': 'EXCELENTE'
  }[metrics.symmetryRank] || metrics.symmetryRank.toUpperCase();

  return (
    <footer id="footer-workspace-telemetry" className="h-10 bg-[#000000] border-t border-[#3A3A3A] flex items-center px-4 justify-between font-mono text-[10px] tracking-wider text-[#D0D0D0] flex-shrink-0 select-none">
      <div className="flex gap-4.5 sm:gap-6 items-center overflow-x-auto whitespace-nowrap scrollbar-none">
        {/* Métrica 1 */}
        <div id="metric-brilliance" className="flex items-center gap-1.5 border-r border-[#3A3A3A]/60 pr-4 sm:pr-6">
          <span className="text-gray-500">BRILHO:</span>
          <span className={`font-extrabold ${metrics.brilliance >= 90 ? 'text-[#2563EB]' : 'text-gray-300'}`}>
            {metrics.brilliance.toFixed(1)}%
          </span>
        </div>

        {/* Métrica 2 */}
        <div id="metric-symmetry" className="flex items-center gap-1.5 border-r border-[#3A3A3A]/60 pr-4 sm:pr-6">
          <span className="text-gray-500">SIMETRIA:</span>
          <span className="text-[#2563EB] font-extrabold">
            {translatedSymmetryRank}
          </span>
        </div>

        {/* Métrica 3 */}
        <div id="metric-yield" className="flex items-center gap-1.5 border-r border-[#3A3A3A]/60 pr-4 sm:pr-6">
          <span className="text-gray-500">RENDIMENTO:</span>
          <span className="text-white font-extrabold">{metrics.yield.toFixed(1)}%</span>
        </div>

        {/* Métrica 4 */}
        <div id="metric-weight" className="flex items-center gap-1.5 border-r border-[#3A3A3A]/60 pr-4 sm:pr-6">
          <span className="text-gray-500">PESO FINAL:</span>
          <span className="text-[#2563EB] font-extrabold">{metrics.remainingWeight.toFixed(3)} ct</span>
        </div>

        {/* Métrica 5 */}
        <div id="metric-evaluation" className="flex items-center gap-1.5">
          <span className="text-gray-400">VALOR ESTIMADO:</span>
          <span className="text-[#10B981] font-extrabold text-[11px]">
            ${metrics.estimatedValue.toLocaleString()} USD
          </span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Reset */}
        <button
          id="btn-factory-reset"
          onClick={resetToDefaults}
          className="flex items-center gap-1 text-gray-500 hover:text-white transition-colors duration-150 border border-transparent hover:border-[#3A3A3A] px-2 py-1 bg-transparent cursor-pointer text-[10px]"
        >
          <RotateCcw size={10} />
          Redefinir Projeto
        </button>
      </div>
    </footer>
  );
};
