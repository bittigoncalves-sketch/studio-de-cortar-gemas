/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { SidebarLeft } from './components/SidebarLeft';
import { SidebarRight } from './components/SidebarRight';
import { GemWorkspace } from './components/GemWorkspace';
import { FooterBar } from './components/FooterBar';
import { useGemStore } from './store/useGemStore';
import { EncyclopediaView } from './components/EncyclopediaView';
import { ComparatorView } from './components/ComparatorView';
import { Layers, BookOpen, Scale } from 'lucide-react';

export default function App() {
  const { selectedCutStyleId, compareGemIds } = useGemStore();
  const [activeWorktab, setActiveWorktab] = useState<'simulator' | 'encyclopedia' | 'comparator'>('simulator');

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-[#1D1D1D] text-white">
      {/* 1. PROFESSIONAL CAD HEADER BAR */}
      <header id="cad-main-header" className="h-10 bg-[#000000] border-b border-[#3A3A3A] flex items-center justify-between px-4 flex-shrink-0 select-none">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2.5">
            {/* Logo symbol */}
            <div className="w-4 h-4 bg-[#2563EB] relative flex items-center justify-center">
              <span className="text-[9px] text-white font-extrabold font-mono font-sans">G</span>
            </div>
            <span className="font-bold text-[11px] uppercase tracking-wider text-gray-200">
              Gem Cutter Studio Pro <span className="font-light text-gray-400 opacity-60">v4.2.0</span>
            </span>
          </div>

          {/* Segmented CAD Workspaces Switcher */}
          <div className="hidden sm:flex bg-[#111111] border border-[#3A3A3A] p-0.5" id="nav-workspaces-bar">
            <button
              id="btn-workspace-tab-sim"
              onClick={() => setActiveWorktab('simulator')}
              className={`px-3 py-1 text-[9.5px] uppercase font-mono tracking-wider font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeWorktab === 'simulator'
                  ? 'bg-[#2563EB] text-white font-bold'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Layers size={10} /> Ateliê 3D
            </button>
            <button
              id="btn-workspace-tab-encyclopedia"
              onClick={() => setActiveWorktab('encyclopedia')}
              className={`px-3 py-1 text-[9.5px] uppercase font-mono tracking-wider font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeWorktab === 'encyclopedia'
                  ? 'bg-[#2563EB] text-white font-bold'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <BookOpen size={10} /> Enciclopédia
            </button>
            <button
              id="btn-workspace-tab-comparator"
              onClick={() => setActiveWorktab('comparator')}
              className={`px-3 py-1 text-[9.5px] uppercase font-mono tracking-wider font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeWorktab === 'comparator'
                  ? 'bg-[#2563EB] text-white font-bold'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Scale size={10} /> Comparador ({compareGemIds.length})
            </button>
          </div>
        </div>

        {/* Fake CAD active metadata tags */}
        <div className="flex gap-5 font-mono text-[9px] text-[#D0D0D0]">
          <div className="hidden sm:inline">
            PROJETO: <span className="text-white font-bold">RE-D34_DIAMANTE_BR_01</span>
          </div>
          <div className="hidden md:inline">
            MODO: <span className="text-[#2563EB] font-bold">TRAÇADO_RAIOS_TEMPO_REAL</span>
          </div>
          <div>
            SILHUETA ATIVA: <span className="text-white font-bold uppercase">{selectedCutStyleId}</span>
          </div>
        </div>
      </header>

      {/* Mobile view sub-navigation if screen size is extremely narrow */}
      <div className="sm:hidden flex bg-[#111111] border-b border-[#3A3A3A] p-1 justify-around flex-shrink-0 text-[10px] font-mono select-none" id="mobile-nav-workspaces-bar">
        <button
          onClick={() => setActiveWorktab('simulator')}
          className={`flex-1 py-1.5 text-center font-bold uppercase ${activeWorktab === 'simulator' ? 'text-white border-b border-[#2563EB]' : 'text-gray-400'}`}
        >
          Ateliê
        </button>
        <button
          onClick={() => setActiveWorktab('encyclopedia')}
          className={`flex-1 py-1.5 text-center font-bold uppercase ${activeWorktab === 'encyclopedia' ? 'text-white border-b border-[#2563EB]' : 'text-gray-400'}`}
        >
          Enciclopédia
        </button>
        <button
          onClick={() => setActiveWorktab('comparator')}
          className={`flex-1 py-1.5 text-center font-bold uppercase ${activeWorktab === 'comparator' ? 'text-white border-b border-[#2563EB]' : 'text-gray-400'}`}
        >
          Comparador ({compareGemIds.length})
        </button>
      </div>

      {/* 2. DYNAMIC WORKSPACE COMPOSITE (LEFT / WORKSPACE / RIGHT) */}
      <div id="workspace-composite" className="flex-1 flex overflow-hidden min-h-0 relative">
        {activeWorktab === 'simulator' && (
          <>
            <SidebarLeft />
            <GemWorkspace />
            <SidebarRight />
          </>
        )}

        {activeWorktab === 'encyclopedia' && (
          <EncyclopediaView onBackToSimulator={() => setActiveWorktab('simulator')} />
        )}

        {activeWorktab === 'comparator' && (
          <ComparatorView onBackToSimulator={() => setActiveWorktab('simulator')} />
        )}
      </div>

      {/* 3. DYNAMIC TELEMETRY FOOTER BAR */}
      <FooterBar />
    </div>
  );
}
