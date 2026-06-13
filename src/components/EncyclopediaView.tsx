import React, { useState, useMemo } from 'react';
import { useGemStore } from '../store/useGemStore';
import { Material } from '../types';
import { Search, SlidersHorizontal, Plus, BookOpen, Layers, Award, Sparkles, Scale, Info, Check, HelpCircle } from 'lucide-react';

interface EncyclopediaViewProps {
  onBackToSimulator: () => void;
}

export const EncyclopediaView: React.FC<EncyclopediaViewProps> = ({ onBackToSimulator }) => {
  const {
    materials,
    selectedMaterialId,
    selectMaterial,
    addCustomMaterial,
    compareGemIds,
    toggleCompareGem
  } = useGemStore();

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedColor, setSelectedColor] = useState('Todos');
  const [selectedFamily, setSelectedFamily] = useState('Todos');
  const [selectedRarity, setSelectedRarity] = useState('Todos');
  const [minHardness, setMinHardness] = useState<number>(0);
  const [maxRefractiveIndex, setMaxRefractiveIndex] = useState<number>(3.0);
  const [selectedTransparency, setSelectedTransparency] = useState('Todos');

  // Selected Gem for detailed reading
  const [readingGemId, setReadingGemId] = useState<string>(selectedMaterialId || 'diamond');
  const [activeSubTab, setActiveSubTab] = useState<'geral' | 'tecnico' | 'aplicacoes' | 'trivia'>('geral');

  // Custom Gem Creator State
  const [isCreatorOpen, setIsCreatorOpen] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customSciName, setCustomSciName] = useState('');
  const [customFamily, setCustomFamily] = useState('');
  const [customFormula, setCustomFormula] = useState('');
  const [customColorName, setCustomColorName] = useState('');
  const [customColorHex, setCustomColorHex] = useState('#3B82F6');
  const [customHardness, setCustomHardness] = useState<number>(7.0);
  const [customRI, setCustomRI] = useState<number>(1.62);
  const [customDispersion, setCustomDispersion] = useState<number>(0.015);
  const [customDensity, setCustomDensity] = useState<number>(2.7);
  const [customTransparency, setCustomTransparency] = useState('Transparente');
  const [customValue, setCustomValue] = useState<number>(200);
  const [customDesc, setCustomDesc] = useState('');

  // Extract unique families and colors from current materials
  const families = useMemo(() => {
    const list = new Set<string>();
    materials.forEach(m => {
      if (m.mineralFamily) list.add(m.mineralFamily);
    });
    return ['Todos', ...Array.from(list)];
  }, [materials]);

  const colors = useMemo(() => {
    // Unique color category words like "Vermelho", "Azul", "Verde", etc. derived from descriptions/colorPrincipal
    return ['Todos', 'Incolor', 'Vermelho', 'Azul', 'Verde', 'Roxo', 'Rosa', 'Amarelo', 'Laranja', 'Preto', 'Castanho'];
  }, []);

  // Filter logic matching Name, Color, Family, Hardness, Rarity, Price/Value, Refractive index, Transparency
  const filteredGems = useMemo(() => {
    return materials.filter(m => {
      // 1. Search term (Name, scientific name, chemical formula)
      const matchesSearch =
        m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (m.scientificName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.chemicalFormula.toLowerCase().includes(searchTerm.toLowerCase());

      if (!matchesSearch) return false;

      // 2. Color filter
      if (selectedColor !== 'Todos') {
        const descAndColor = `${m.colorPrincipal || ''} ${m.name}`.toLowerCase();
        if (!descAndColor.includes(selectedColor.toLowerCase())) return false;
      }

      // 3. Family filter
      if (selectedFamily !== 'Todos' && m.mineralFamily !== selectedFamily) return false;

      // 4. Hardness criteria
      if (m.hardness < minHardness) return false;

      // 5. Refractive index criteria
      if (m.refractiveIndex > maxRefractiveIndex) return false;

      // 6. Transparency
      if (selectedTransparency !== 'Todos') {
        const mTrans = (m.transparency || '').toLowerCase();
        if (!mTrans.includes(selectedTransparency.toLowerCase())) return false;
      }

      return true;
    });
  }, [materials, searchTerm, selectedColor, selectedFamily, minHardness, maxRefractiveIndex, selectedTransparency]);

  // Find the active reading gem
  const readingGem = useMemo(() => {
    return materials.find(m => m.id === readingGemId) || materials[0];
  }, [materials, readingGemId]);

  // Reset filters
  const resetFilters = () => {
    setSearchTerm('');
    setSelectedColor('Todos');
    setSelectedFamily('Todos');
    setMinHardness(0);
    setMaxRefractiveIndex(3.0);
    setSelectedTransparency('Todos');
  };

  // Create gem submit handler
  const handleCreateCustomGem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName) return;

    const newGemId = 'custom-' + Date.now().toString();
    const newMaterial: Material = {
      id: newGemId,
      name: customName,
      chemicalFormula: customFormula || 'NC (Personalizado)',
      type: 'Estúdio • Criação do Usuário',
      hardness: customHardness,
      refractiveIndex: customRI,
      dispersion: customDispersion,
      density: customDensity,
      baseValuePerCt: customValue,
      color: customColorHex,
      translucency: customTransparency === 'Transparente' ? 0.95 : customTransparency === 'Translúcido' ? 0.60 : 0.05,
      isCustom: true,
      scientificName: customSciName || `${customName} artificialis`,
      mineralFamily: customFamily || 'Customizado',
      colorPrincipal: customColorName || 'Variável',
      transparency: customTransparency,
      geologicalOrigin: 'Sintetizado via Laboratório de Simulação',
      description: customDesc || 'Pedra artificial personalizada concebida através do módulo avançado de laboratório no Gem Cutter Studio Pro.',
      history: 'Sintetizada artificialmente na ferramenta de estudos mineralógicos contemporâneos.',
      geologicalFormation: 'Fusão induzida por pressões e temperaturas simuladas em alta frequência para fins de joalharia, física ótica e lapidação.',
      opticalProperties: 'Dispersão de fogo de grau customizado com brilho e reflexão simulada.',
      physicalProperties: 'Dureza controlada e peso específico sintetizado.',
      applications: {
        jewelry: 'Exclusivamente focado para ourivesaria moderna alternativa de design próprio.',
        collecting: 'Arquivamento digital para fins de design, laboratório e estudos acadêmicos.',
        industrial: 'Aplicação óptica teórica em guias luminosos laser.'
      },
      trivia: {
        producingCountries: ['Laboratório do Usuário'],
        majorSpecimens: ['Amostra Nº 1 (Criada no Studio)'],
        auctionRecords: ['Não leiloado comercialmente']
      }
    };

    addCustomMaterial(newMaterial);
    setReadingGemId(newGemId);
    setIsCreatorOpen(false);
    
    // Clear form inputs
    setCustomName('');
    setCustomSciName('');
    setCustomFamily('');
    setCustomFormula('');
    setCustomColorName('');
    setCustomColorHex('#3B82F6');
    setCustomHardness(7.0);
    setCustomRI(1.62);
    setCustomDispersion(0.015);
    setCustomDensity(2.7);
    setCustomTransparency('Transparente');
    setCustomValue(200);
    setCustomDesc('');
  };

  return (
    <div id="encyclopedia-container" className="flex-1 flex bg-[#0E0E0E] text-white overflow-hidden h-full">
      {/* LEFT COLUMN: FILTERS & MATCHING LIST CARD */}
      <div id="encyclopedia-left-panel" className="w-[380px] border-r border-[#2C2C2C] flex flex-col h-full bg-[#131313]">
        {/* Header toolbar */}
        <div className="p-4 border-b border-[#2C2C2C] flex justify-between items-center">
          <div className="flex items-center gap-2">
            <BookOpen className="text-[#2563EB]" size={18} />
            <span className="font-bold uppercase font-mono text-[13px] tracking-wider">Enciclopédia de Gemas</span>
          </div>
          <button
            id="btn-open-creator"
            onClick={() => setIsCreatorOpen(true)}
            className="px-2.5 py-1.5 bg-[#2563EB] hover:bg-[#3B82F6] text-[10px] font-mono font-bold uppercase tracking-wider transition-colors flex items-center gap-1 cursor-pointer"
          >
            <Plus size={12} /> Criar Gema
          </button>
        </div>

        {/* Search bar inputs */}
        <div className="p-3 border-b border-[#2C2C2C] bg-[#111111]/80 space-y-2.5">
          <div className="relative">
            <Search className="absolute left-2.5 top-2 text-gray-500" size={14} />
            <input
              id="txt-search"
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar pedra, família, fórmula..."
              className="w-full bg-[#1C1C1C] border border-[#333] pl-8 pr-3 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#2563EB] font-sans"
            />
          </div>

          <div className="flex items-center justify-between text-[10px] font-mono text-gray-400">
            <span className="flex items-center gap-1"><SlidersHorizontal size={10} /> Filtros de Estudo</span>
            <button id="btn-reset-filters" onClick={resetFilters} className="text-[#2563EB] hover:underline cursor-pointer">Limpar Todos</button>
          </div>

          {/* Collapsible advanced form grids */}
          <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
            {/* Color Select */}
            <div className="space-y-1">
              <span className="text-gray-500 text-[9px] uppercase">Cor Principal</span>
              <select
                id="select-filter-color"
                value={selectedColor}
                onChange={(e) => setSelectedColor(e.target.value)}
                className="w-full bg-[#1C1C1C] border border-[#333] text-gray-200 px-1 py-1 text-[11px]"
              >
                {colors.map(col => <option key={col} value={col}>{col}</option>)}
              </select>
            </div>

            {/* Family Select */}
            <div className="space-y-1">
              <span className="text-gray-500 text-[9px] uppercase">Família Mineral</span>
              <select
                id="select-filter-family"
                value={selectedFamily}
                onChange={(e) => setSelectedFamily(e.target.value)}
                className="w-full bg-[#1C1C1C] border border-[#333] text-gray-200 px-1 py-1 text-[10px] truncate"
              >
                {families.map(fam => <option key={fam} value={fam}>{fam}</option>)}
              </select>
            </div>

            {/* Transparency Select */}
            <div className="space-y-1">
              <span className="text-gray-500 text-[9px] uppercase">Transparência</span>
              <select
                id="select-filter-transparency"
                value={selectedTransparency}
                onChange={(e) => setSelectedTransparency(e.target.value)}
                className="w-full bg-[#1C1C1C] border border-[#333] text-gray-200 px-1 py-1 text-[11px]"
              >
                <option value="Todos">Todos</option>
                <option value="Transparente">Transparente</option>
                <option value="Translúcido">Translúcido</option>
                <option value="Opaco">Opaco</option>
              </select>
            </div>

            {/* Limit Hardness input slider */}
            <div className="space-y-1">
              <span className="text-gray-500 text-[9px] uppercase">Dureza mínima: {minHardness.toFixed(1)}</span>
              <input
                id="slider-filter-hardness"
                type="range"
                min="0"
                max="10"
                step="0.5"
                value={minHardness}
                onChange={(e) => setMinHardness(parseFloat(e.target.value))}
                className="w-full accent-[#2563EB] cursor-pointer h-1 bg-[#222]"
              />
            </div>
          </div>
        </div>

        {/* Dynamic Card List of gems */}
        <div id="encyclopedia-list" className="flex-1 overflow-y-auto p-3 space-y-2">
          <div className="text-[10px] text-gray-500 font-mono mb-2 uppercase tracking-wide">{filteredGems.length} Resultados Encontrados</div>
          
          {filteredGems.map((gem) => {
            const isReading = gem.id === readingGemId;
            const isCurrentlySelectedInSim = gem.id === selectedMaterialId;
            const isCompared = compareGemIds.includes(gem.id);

            return (
              <div
                key={gem.id}
                id={`gen-card-${gem.id}`}
                onClick={() => setReadingGemId(gem.id)}
                className={`p-3 border text-left cursor-pointer transition-all ${
                  isReading
                    ? 'border-[#2563EB] bg-[#2563EB]/5'
                    : 'border-[#2A2A2A] bg-[#1A1A1A]/55 hover:bg-[#1A1A1A] hover:border-[#444]'
                }`}
              >
                <div className="flex justify-between items-start gap-1">
                  <div className="flex items-center gap-2">
                    {/* Circle Color Accent representative */}
                    <span
                      className="w-3.5 h-3.5 rounded-full inline-block border border-black flex-shrink-0"
                      style={{ backgroundColor: gem.color }}
                    />
                    <div>
                      <h3 className="font-bold text-xs text-gray-100 flex items-center gap-1.5">
                        {gem.name}
                        {gem.isCustom && <span className="text-[8px] bg-[#2563EB]/20 text-[#2563EB] px-1 font-mono uppercase">LAB</span>}
                        {isCurrentlySelectedInSim && <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" title="Ativo no simulador" />}
                      </h3>
                      <p className="text-[10px] text-gray-400 italic font-sans truncate max-w-[210px]">{gem.scientificName}</p>
                    </div>
                  </div>
                  <span className="font-mono text-[9px] text-[#2563EB] font-bold bg-[#2563EB]/10 px-1 py-0.5 whitespace-nowrap">
                    {gem.hardness.toFixed(1)} Mohs
                  </span>
                </div>

                <div className="mt-2.5 flex justify-between items-center text-[10px] font-mono text-gray-400">
                  <span>η: {gem.refractiveIndex.toFixed(3)}</span>
                  <span>Família: {gem.mineralFamily || 'Outra'}</span>
                </div>

                {/* Quick card buttons */}
                <div className="mt-3 pt-2.5 border-t border-[#2A2A2A]/40 flex gap-2" onClick={(e) => e.stopPropagation()}>
                  <button
                    id={`btn-act-comparar-${gem.id}`}
                    onClick={() => toggleCompareGem(gem.id)}
                    className={`flex-1 py-1 text-[9px] font-mono font-bold uppercase transition-colors text-center cursor-pointer border ${
                      isCompared
                        ? 'border-[#2563EB] bg-[#2563EB] text-white'
                        : 'border-[#333] bg-[#111] hover:bg-[#222] text-gray-300'
                    }`}
                  >
                    {isCompared ? '✓ Comparando (' + compareGemIds.length + ')' : '+ Comparar'}
                  </button>
                  <button
                    id={`btn-act-lapidar-${gem.id}`}
                    onClick={() => {
                      selectMaterial(gem.id);
                      onBackToSimulator();
                    }}
                    className="flex-1 py-1 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-mono font-bold uppercase text-[9px] text-center cursor-pointer"
                  >
                    Lapidar 3D
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* RIGHT COLUMN: PROFESSIONAL TECHNICAL COMPRESSIVE DETAILS */}
      <div id="encyclopedia-right-panel" className="flex-1 flex flex-col h-full bg-[#0A0A0A] overflow-hidden">
        {/* Detail Header bar */}
        <div className="p-5 border-b border-[#2C2C2C] bg-[#111111]/40 flex justify-between items-center flex-shrink-0">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <span
                className="w-4.5 h-4.5 rounded-full border border-[#444]"
                style={{ backgroundColor: readingGem.color }}
              />
              <h1 className="text-2xl font-bold font-sans tracking-tight text-white">{readingGem.name}</h1>
              {readingGem.isCustom && <span className="text-[10px] bg-[#2563EB]/30 text-[#3B82F6] border border-[#2563EB]/50 px-1.5 font-mono uppercase font-bold">Gema Customizada via Laboratório</span>}
            </div>
            <p className="text-gray-400 font-mono text-xs italic">
              {readingGem.scientificName} • Família {readingGem.mineralFamily}
            </p>
          </div>

          <button
            id="btn-back-to-sim"
            onClick={() => {
              selectMaterial(readingGem.id);
              onBackToSimulator();
            }}
            className="px-4 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-xs font-mono font-bold uppercase tracking-wider transition-all shadow-md cursor-pointer flex items-center gap-1.5"
          >
            <Layers size={13} /> Carregar no Simulador 3D
          </button>
        </div>

        {/* DETAILS SUB-TABS INTERFACE */}
        <div className="flex border-b border-[#2C2C2C] bg-[#111111]" id="details-subtab-bar">
          {[
            { id: 'geral', label: 'Geral & História', icon: <BookOpen size={12} /> },
            { id: 'tecnico', label: 'Propriedades Técnicas', icon: <Scale size={12} /> },
            { id: 'aplicacoes', label: 'Uso & Aplicações', icon: <Award size={12} /> },
            { id: 'trivia', label: 'Países & Curiosidades', icon: <Sparkles size={12} /> }
          ].map(tab => (
            <button
              key={tab.id}
              id={`btn-subtab-${tab.id}`}
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`flex-1 py-3 text-[10px] uppercase font-mono tracking-wider font-bold flex items-center justify-center gap-2 transition-colors ${
                activeSubTab === tab.id ? 'text-white border-b-2 border-[#2563EB] bg-[#1E1E1E]/40' : 'text-gray-400 hover:text-white hover:bg-white/5'
              } cursor-pointer`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* ACTIVE SUB-TAB VIEWPORT */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* TAB: GERAL */}
          {activeSubTab === 'geral' && (
            <div id="details-subtab-geral" className="space-y-6 max-w-3xl">
              <div className="space-y-2">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-[#2563EB] font-mono">Descrição Geral</h3>
                <p className="text-gray-300 leading-relaxed text-[13px]">{readingGem.description || 'Nenhum resumo descritivo fornecido para esta gema preciosa.'}</p>
              </div>

              <div className="space-y-2 border-t border-[#222] pt-5">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-[#2563EB] font-mono">Contexto Histórico</h3>
                <p className="text-gray-300 leading-relaxed text-[13px]">{readingGem.history || 'Nenhum contexto histórico registrado na enciclopédia para este mineral.'}</p>
              </div>

              <div className="space-y-2 border-t border-[#222] pt-5">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-[#2563EB] font-mono">Formação Geológica</h3>
                <p className="text-gray-300 leading-relaxed text-[13px]">{readingGem.geologicalFormation || 'Informações sobre deposição hidrotermal ou metamórfica indisponíveis.'}</p>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-6 p-4 bg-[#111] border border-[#222] font-mono text-[11px]">
                <div>
                  <span className="text-gray-500 block uppercase">Origem Tectônica Predominante</span>
                  <span className="text-gray-200 mt-1 block">{readingGem.geologicalOrigin || 'Não catalogado'}</span>
                </div>
                <div>
                  <span className="text-gray-500 block uppercase">Transparência</span>
                  <span className="text-gray-200 mt-1 block">{readingGem.transparency || 'Transparente'}</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB: TECNICO */}
          {activeSubTab === 'tecnico' && (
            <div id="details-subtab-tecnico" className="space-y-6 max-w-4xl font-mono text-xs">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-[#2563EB] border-b border-[#222] pb-2">Planilha de Análise Cristalográfica</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-[#111] border border-[#222] space-y-3">
                  <div className="flex justify-between py-1 border-b border-[#222]">
                    <span className="text-gray-500">Fórmula Química:</span>
                    <span className="text-white font-bold">{readingGem.chemicalFormula}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-[#222]">
                    <span className="text-gray-500">Sistema Cristalino:</span>
                    <span className="text-white">{readingGem.crystalSystem || 'Cúbico'}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-[#222]">
                    <span className="text-gray-500">Dureza (Escala Mohs):</span>
                    <span className="text-white font-bold text-[#2563EB]">{readingGem.hardness.toFixed(1)} / 10.0</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-gray-500">Densidade Específica:</span>
                    <span className="text-white">{readingGem.density.toFixed(2)} g/cm³</span>
                  </div>
                </div>

                <div className="p-4 bg-[#111] border border-[#222] space-y-3">
                  <div className="flex justify-between py-1 border-b border-[#222]">
                    <span className="text-gray-500">Índice de Refração (η):</span>
                    <span className="text-[#2563EB] font-bold">{readingGem.refractiveIndex.toFixed(4)}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-[#222]">
                    <span className="text-gray-500">Birrefringência:</span>
                    <span className="text-white">{readingGem.birefringence || 'Isotrópico (Nenhuma)'}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-[#222]">
                    <span className="text-gray-500">Dispersão (Fogo):</span>
                    <span className="text-white">{readingGem.dispersion.toFixed(4)}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-gray-500">Valor Estimado Base:</span>
                    <span className="text-emerald-500 font-bold">${readingGem.baseValuePerCt.toLocaleString()} USD/ct</span>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-[#1C1917]/20 border border-[#292524] rounded-md space-y-2 mt-4 text-[11px] leading-relaxed">
                <span className="text-[#2563EB] font-bold flex items-center gap-1"><Info size={12} /> Notas de Ensaio Mecânico</span>
                <p className="text-gray-300">{readingGem.physicalProperties || 'Amostra estável sob condições normais de pressão atmosférica. Sem propensão à clivagem perigosa no corte comum.'}</p>
                <p className="text-gray-400 mt-1">{readingGem.opticalProperties || 'Garante refração total interna quando polido nos ângulos ótimos correspondente à sua silhueta.'}</p>
              </div>
            </div>
          )}

          {/* TAB: APLICACOES */}
          {activeSubTab === 'aplicacoes' && (
            <div id="details-subtab-aplicacoes" className="space-y-6 max-w-3xl">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Joalheria */}
                <div className="p-4 bg-[#111] border border-[#222] space-y-2">
                  <span className="text-[#2563EB] font-mono text-[10px] uppercase font-bold block">Uso em Joalheria</span>
                  <p className="text-gray-300 text-xs leading-relaxed">{readingGem.applications?.jewelry || 'Uso nobre consolidado para anéis presidenciais e tiaras imperiais de prestígio.'}</p>
                </div>

                {/* Colecionismo */}
                <div className="p-4 bg-[#111] border border-[#222] space-y-2">
                  <span className="text-[#2563EB] font-mono text-[10px] uppercase font-bold block">Colecionismo Mineral</span>
                  <p className="text-gray-300 text-xs leading-relaxed">{readingGem.applications?.collecting || 'Cristais euédricos perfeitos preservados em rochas matriz são disputados.'}</p>
                </div>

                {/* Industrial */}
                <div className="p-4 bg-[#111] border border-[#222] space-y-2">
                  <span className="text-[#2563EB] font-mono text-[10px] uppercase font-bold block">Aplicações Técnicas</span>
                  <p className="text-gray-300 text-xs leading-relaxed">{readingGem.applications?.industrial || 'Foco puramente estético e colecionável acadêmico devido à fragilidade molecular.'}</p>
                </div>
              </div>
            </div>
          )}

          {/* TAB: TRIVIA */}
          {activeSubTab === 'trivia' && (
            <div id="details-subtab-trivia" className="space-y-6 max-w-4xl font-mono text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h4 className="text-gray-500 uppercase text-[10px] pb-1 border-b border-[#222]">Principais Países Produtores</h4>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {readingGem.trivia?.producingCountries.map(c => (
                        <span key={c} className="bg-[#1A1A1A] border border-[#333] text-gray-200 px-2 py-1 text-[11px]">{c}</span>
                      )) || <span className="text-gray-400">Dados indisponíveis</span>}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-gray-500 uppercase text-[10px] pb-1 border-b border-[#222] mt-4">Estatutos de Leilão Históricos</h4>
                    <ul className="list-disc pl-4 space-y-1 text-gray-300 text-[11px] mt-2">
                      {readingGem.trivia?.auctionRecords.map((rec, i) => (
                        <li key={i}>{rec}</li>
                      )) || <li>Nenhum recorde monetário indexado na enciclopédia</li>}
                    </ul>
                  </div>
                </div>

                <div className="p-4 bg-[#111] border border-[#222] space-y-3">
                  <h4 className="text-[#2563EB] uppercase text-[10px] font-bold pb-1 border-b border-[#222]">Maiores Amostras Encontradas</h4>
                  <ul className="space-y-1.5 text-gray-300 text-[11px]">
                    {readingGem.trivia?.majorSpecimens.map((spec, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="text-[#2563EB]">✦</span>
                        <span>{spec}</span>
                      </li>
                    )) || <li>Variáveis registradas em museus estaduais</li>}
                  </ul>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* FLOATING DIALOG CORE: CREATE CUSTOM GEM MODAL */}
      {isCreatorOpen && (
        <div id="custom-gem-modal-overlay" className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div id="custom-gem-modal" className="bg-[#1E1E1E] border border-[#333] w-full max-w-lg p-6 shadow-2xl overflow-y-auto max-h-[90vh]">
            <div className="flex justify-between items-center pb-3 border-b border-[#2A2A2A] mb-4">
              <h2 className="text-base font-bold font-mono uppercase tracking-wider text-white flex items-center gap-1.5">
                <Sparkles size={16} className="text-[#2563EB]" /> Sintetizador de Gema Avançado
              </h2>
              <button
                id="btn-close-modal"
                onClick={() => setIsCreatorOpen(false)}
                className="text-gray-400 hover:text-white transition-colors cursor-pointer text-sm font-bold block"
              >
                ✕ Fechar
              </button>
            </div>

            <form onSubmit={handleCreateCustomGem} className="space-y-4 font-mono text-xs">
              
              <div className="grid grid-cols-2 gap-3">
                {/* Nome */}
                <div className="space-y-1.5">
                  <label className="text-gray-400 text-[10px] uppercase">Nome Comercial</label>
                  <input
                    id="txt-custom-name"
                    type="text"
                    required
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="ex: Cristal Escarlate"
                    className="w-full bg-[#111] border border-[#333] text-gray-100 px-2 py-1 text-[11px] focus:outline-none focus:border-[#2563EB]"
                  />
                </div>

                {/* Nome Científico */}
                <div className="space-y-1.5">
                  <label className="text-gray-400 text-[10px] uppercase">Nome Científico</label>
                  <input
                    id="txt-custom-sciname"
                    type="text"
                    value={customSciName}
                    onChange={(e) => setCustomSciName(e.target.value)}
                    placeholder="ex: Oxidis artificialis"
                    className="w-full bg-[#111] border border-[#333] text-gray-100 px-2 py-1 text-[11px] focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* Família */}
                <div className="space-y-1.5">
                  <label className="text-gray-400 text-[10px] uppercase">Família Mineralogica</label>
                  <input
                    id="txt-custom-family"
                    type="text"
                    value={customFamily}
                    onChange={(e) => setCustomFamily(e.target.value)}
                    placeholder="ex: Silicato Complexo"
                    className="w-full bg-[#111] border border-[#333] text-gray-100 px-2 py-1 text-[11px] focus:outline-none focus:border-[#2563EB]"
                  />
                </div>

                {/* Fórmula Química */}
                <div className="space-y-1.5">
                  <label className="text-gray-400 text-[10px] uppercase">Fórmula Química</label>
                  <input
                    id="txt-custom-formula"
                    type="text"
                    value={customFormula}
                    onChange={(e) => setCustomFormula(e.target.value)}
                    placeholder="ex: SiO2:Co2+"
                    className="w-full bg-[#111] border border-[#333] text-gray-100 px-2 py-1 text-[11px] focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {/* Dureza slider */}
                <div className="space-y-1 bg-[#111] border border-[#222] p-2">
                  <label className="text-gray-400 text-[8.5px] uppercase block">Dureza: {customHardness.toFixed(1)} Mohs</label>
                  <input
                    id="slider-custom-hardness"
                    type="range"
                    min="1.0"
                    max="10.0"
                    step="0.05"
                    value={customHardness}
                    onChange={(e) => setCustomHardness(parseFloat(e.target.value))}
                    className="w-full h-1 accent-[#2563EB] cursor-pointer mt-1"
                  />
                </div>

                {/* Índice de Refração */}
                <div className="space-y-1 bg-[#111] border border-[#222] p-2">
                  <label className="text-gray-400 text-[8.5px] uppercase block">Refração (η): {customRI.toFixed(3)}</label>
                  <input
                    id="slider-custom-ri"
                    type="range"
                    min="1.10"
                    max="3.00"
                    step="0.01"
                    value={customRI}
                    onChange={(e) => setCustomRI(parseFloat(e.target.value))}
                    className="w-full h-1 accent-[#2563EB] cursor-pointer mt-1"
                  />
                </div>

                {/* Densidade */}
                <div className="space-y-1 bg-[#111] border border-[#222] p-2">
                  <label className="text-gray-400 text-[8.5px] uppercase block">Densid.: {customDensity.toFixed(2)} g/cm³</label>
                  <input
                    id="slider-custom-density"
                    type="range"
                    min="1.0"
                    max="6.0"
                    step="0.05"
                    value={customDensity}
                    onChange={(e) => setCustomDensity(parseFloat(e.target.value))}
                    className="w-full h-1 accent-[#2563EB] cursor-pointer mt-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* Dispersão */}
                <div className="space-y-1">
                  <label className="text-gray-400 text-[9.5px] uppercase">Dispersão Ótica (Fogo)</label>
                  <input
                    id="num-custom-dispersion"
                    type="number"
                    min="0.001"
                    max="0.250"
                    step="0.001"
                    value={customDispersion}
                    onChange={(e) => setCustomDispersion(parseFloat(e.target.value) || 0.01)}
                    className="w-full bg-[#111] border border-[#333] text-gray-200 px-2 py-1 text-xs"
                  />
                </div>

                {/* Valor base */}
                <div className="space-y-1">
                  <label className="text-gray-400 text-[9.5px] uppercase">Valor Mercado ($ USD/ct)</label>
                  <input
                    id="num-custom-value"
                    type="number"
                    min="1"
                    max="50000"
                    value={customValue}
                    onChange={(e) => setCustomValue(parseInt(e.target.value, 10) || 50)}
                    className="w-full bg-[#111] border border-[#333] text-gray-200 px-2 py-1 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* Transparência */}
                <div className="space-y-1">
                  <label className="text-gray-400 text-[9.5px] uppercase">Transparência</label>
                  <select
                    id="select-custom-transparency"
                    value={customTransparency}
                    onChange={(e) => setCustomTransparency(e.target.value)}
                    className="w-full bg-[#111] border border-[#333] text-gray-200 px-1 py-1"
                  >
                    <option value="Transparente">Transparente</option>
                    <option value="Translúcido">Translúcido</option>
                    <option value="Opaco">Opaco</option>
                  </select>
                </div>

                {/* Color Picker HEX & Name */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-gray-400 text-[9.5px] uppercase">
                    <span>Aparência Cor</span>
                    <input
                      id="color-custom-hex"
                      type="color"
                      value={customColorHex}
                      onChange={(e) => setCustomColorHex(e.target.value)}
                      className="w-6 h-4 border-0 p-0 cursor-pointer bg-transparent"
                    />
                  </div>
                  <input
                    id="txt-custom-colorname"
                    type="text"
                    value={customColorName}
                    onChange={(e) => setCustomColorName(e.target.value)}
                    placeholder="ex: Azul Neon Intenso"
                    className="w-full bg-[#111] border border-[#333] text-gray-100 px-2 py-1 text-[11px] focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
              </div>

              {/* Descrição */}
              <div className="space-y-1">
                <label className="text-gray-400 text-[10px] uppercase">Notas Gerais e Descrição</label>
                <textarea
                  id="txt-custom-desc"
                  rows={2}
                  maxLength={300}
                  value={customDesc}
                  onChange={(e) => setCustomDesc(e.target.value)}
                  placeholder="ex: Síntese de alta tecnologia em laboratório para fins de design facetado."
                  className="w-full bg-[#111] border border-[#333] text-gray-100 px-2 py-1 text-xs focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              {/* Submit Button */}
              <div className="pt-3 flex gap-2">
                <button
                  type="button"
                  id="btn-cancel-creator"
                  onClick={() => setIsCreatorOpen(false)}
                  className="flex-1 py-2 bg-transparent border border-[#444] text-[10px] text-gray-300 hover:text-white hover:bg-white/5 uppercase tracking-wider font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  id="btn-submit-custom-gem"
                  className="flex-1 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[10px] uppercase tracking-wider font-bold cursor-pointer"
                >
                  Confirmar Fusão no Lab
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
