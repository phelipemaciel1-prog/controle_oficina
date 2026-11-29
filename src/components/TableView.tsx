import React, { useState, useMemo, useEffect } from 'react';
import { ServiceOrder, AppConfig, isOrderCompleted } from '../types';
import {
  Search,
  Edit2,
  Trash2,
  Eye,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  CheckCircle2,
  FilterX,
} from 'lucide-react';

interface TableViewProps {
  orders: ServiceOrder[];
  config: AppConfig;
  onEdit: (order: ServiceOrder) => void;
  onDelete: (id: string) => void;
  onViewSummary: (order: ServiceOrder) => void;
  onConclude: (order: ServiceOrder) => void;
}

function parseBrDate(val: string): number {
  const clean = (val || '').trim();
  const match = clean.match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?/);
  if (!match) return 0;
  const day = parseInt(match[1], 10);
  const month = parseInt(match[2], 10);
  const yearRaw = match[3] ? parseInt(match[3], 10) : 2026;
  const year = yearRaw < 100 ? 2000 + yearRaw : yearRaw;
  return year * 10000 + month * 100 + day;
}

function getPageNumbers(current: number, total: number): number[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const start = Math.max(1, Math.min(current - 2, total - 4));
  const end = Math.min(total, start + 4);
  const pages: number[] = [];
  for (let i = start; i <= end; i++) pages.push(i);
  return pages;
}

export const TableView: React.FC<TableViewProps> = ({
  orders,
  config,
  onEdit,
  onDelete,
  onViewSummary,
  onConclude,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  // Column header filters
  const [filterData, setFilterData] = useState('');
  const [filterCDD, setFilterCDD] = useState('');
  const [filterOS, setFilterOS] = useState('');
  const [filterReprocesso, setFilterReprocesso] = useState('');
  const [filterRG, setFilterRG] = useState('');
  const [filterMarca, setFilterMarca] = useState('');
  const [filterModelo, setFilterModelo] = useState('');
  const [filterParecer, setFilterParecer] = useState('');
  const [filterChecklist, setFilterChecklist] = useState('');
  const [filterStatusOS, setFilterStatusOS] = useState('');
  const [filterSituacao, setFilterSituacao] = useState('');

  // Sorting state
  const [sortField, setSortField] = useState<keyof ServiceOrder>('dataAvaliacao');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // Pagination state (15 default, switchable to 50 or 100)
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(15);

  // ONLY non-completed orders belong in Controle Geral
  const activeOrders = useMemo(
    () => orders.filter(o => !isOrderCompleted(o)),
    [orders]
  );

  // Unique dropdown values merged with config options
  const uniqueValues = useMemo(() => {
    const collect = (arr: string[], extractor: (o: ServiceOrder) => string) => {
      const set = new Set<string>(arr.filter(Boolean));
      for (const o of activeOrders) {
        const v = (extractor(o) || '').trim();
        if (v) set.add(v);
      }
      return Array.from(set).sort((a, b) => a.localeCompare(b, 'pt-BR'));
    };

    return {
      cdds: collect(config.cdds, o => o.cdd),
      marcas: collect(config.marcas, o => o.marca),
      pareceres: collect(config.pareceres, o => o.parecerTecnico),
      checklists: collect(config.statusChecklistList, o => o.statusChecklist),
      statusList: collect(
        config.statusList.filter(s => !['ENCERRADA', 'OK', 'CONCLUIDO', 'CONCLUÍDO'].includes(s.toUpperCase())),
        o => o.statusOS
      ),
      situacoes: collect(
        config.situacoes.filter(s => !['CONCLUIDO', 'CONCLUÍDO'].includes(s.toUpperCase())),
        o => o.situacaoAtual
      ),
    };
  }, [activeOrders, config]);

  const hasActiveFilters = Boolean(
    searchQuery ||
      filterData ||
      filterCDD ||
      filterOS ||
      filterReprocesso ||
      filterRG ||
      filterMarca ||
      filterModelo ||
      filterParecer ||
      filterChecklist ||
      filterStatusOS ||
      filterSituacao
  );

  const clearAllFilters = () => {
    setSearchQuery('');
    setFilterData('');
    setFilterCDD('');
    setFilterOS('');
    setFilterReprocesso('');
    setFilterRG('');
    setFilterMarca('');
    setFilterModelo('');
    setFilterParecer('');
    setFilterChecklist('');
    setFilterStatusOS('');
    setFilterSituacao('');
    setCurrentPage(1);
  };

  const handleSort = (field: keyof ServiceOrder) => {
    if (sortField === field) {
      setSortDirection(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
    setCurrentPage(1);
  };

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeOrders.filter(o => {
      const matchesGlobal =
        !q ||
        (o.osOrcamento || '').toLowerCase().includes(q) ||
        (o.osReprocesso || '').toLowerCase().includes(q) ||
        (o.rg || '').toLowerCase().includes(q) ||
        (o.cdd || '').toLowerCase().includes(q) ||
        (o.marca || '').toLowerCase().includes(q) ||
        (o.modelo || '').toLowerCase().includes(q) ||
        (o.parecerTecnico || '').toLowerCase().includes(q) ||
        (o.statusOS || '').toLowerCase().includes(q) ||
        (o.resumoPecas || '').toLowerCase().includes(q) ||
        (o.observacoes || '').toLowerCase().includes(q);

      const matchesData = (o.dataAvaliacao || '').toLowerCase().includes(filterData.toLowerCase());
      const matchesCDD = !filterCDD || (o.cdd || '').toLowerCase() === filterCDD.toLowerCase();
      const matchesOS = (o.osOrcamento || '').toLowerCase().includes(filterOS.toLowerCase());
      const matchesRep = (o.osReprocesso || '').toLowerCase().includes(filterReprocesso.toLowerCase());
      const matchesRG = (o.rg || '').toLowerCase().includes(filterRG.toLowerCase());
      const matchesMarca = !filterMarca || (o.marca || '').toLowerCase() === filterMarca.toLowerCase();
      const matchesModelo = (o.modelo || '').toLowerCase().includes(filterModelo.toLowerCase());
      const matchesParecer =
        !filterParecer || (o.parecerTecnico || '').toLowerCase() === filterParecer.toLowerCase();
      const matchesChecklist =
        !filterChecklist || (o.statusChecklist || '').toLowerCase() === filterChecklist.toLowerCase();
      const matchesStatusOS =
        !filterStatusOS || (o.statusOS || '').toLowerCase() === filterStatusOS.toLowerCase();
      const matchesSit =
        !filterSituacao || (o.situacaoAtual || '').toLowerCase() === filterSituacao.toLowerCase();

      return (
        matchesGlobal &&
        matchesData &&
        matchesCDD &&
        matchesOS &&
        matchesRep &&
        matchesRG &&
        matchesMarca &&
        matchesModelo &&
        matchesParecer &&
        matchesChecklist &&
        matchesStatusOS &&
        matchesSit
      );
    });
  }, [
    activeOrders,
    searchQuery,
    filterData,
    filterCDD,
    filterOS,
    filterReprocesso,
    filterRG,
    filterMarca,
    filterModelo,
    filterParecer,
    filterChecklist,
    filterStatusOS,
    filterSituacao,
  ]);

  const sortedOrders = useMemo(() => {
    return [...filteredOrders].sort((a, b) => {
      if (sortField === 'dataAvaliacao' || sortField === 'dataFinalizacao') {
        const da = parseBrDate(String(a[sortField] || ''));
        const db = parseBrDate(String(b[sortField] || ''));
        return sortDirection === 'asc' ? da - db : db - da;
      }

      const aVal = (a[sortField] || '').toString().trim();
      const bVal = (b[sortField] || '').toString().trim();
      const cmp = aVal.localeCompare(bVal, 'pt-BR', { numeric: true, sensitivity: 'base' });
      return sortDirection === 'asc' ? cmp : -cmp;
    });
  }, [filteredOrders, sortField, sortDirection]);

  const totalPages = Math.max(1, Math.ceil(sortedOrders.length / itemsPerPage));

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentOrders = sortedOrders.slice(startIndex, startIndex + itemsPerPage);
  const pageNumbers = getPageNumbers(currentPage, totalPages);

  const SortIcon = ({ field }: { field: keyof ServiceOrder }) => {
    if (sortField !== field) return <ArrowUpDown className="w-3.5 h-3.5 opacity-45 shrink-0" />;
    return sortDirection === 'asc' ? (
      <ArrowUp className="w-3.5 h-3.5 text-amber-400 shrink-0" />
    ) : (
      <ArrowDown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
    );
  };

  return (
    <div className="space-y-4">
      {/* Search & Info Bar */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="relative flex-1 max-w-xl">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Busca rápida por OS Orçamento, OS Reprocesso, RG, Marca, Modelo ou Peças..."
            value={searchQuery}
            onChange={e => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-sm font-medium text-slate-700 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2 text-xs">
          {hasActiveFilters && (
            <button
              onClick={clearAllFilters}
              className="inline-flex items-center space-x-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold px-3 py-2 rounded-xl border border-rose-200 transition"
            >
              <FilterX className="w-3.5 h-3.5" />
              <span>Limpar Filtros</span>
            </button>
          )}
          <span className="bg-amber-50 border border-amber-200 text-amber-900 font-bold px-3 py-2 rounded-xl">
            Em aberto: {activeOrders.length} OS (Concluídas ficam na aba Concluídos)
          </span>
        </div>
      </div>

      {/* Mobile Cards (< md) */}
      <div className="md:hidden space-y-3">
        {currentOrders.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center text-slate-400 font-medium border border-slate-100">
            Nenhuma ordem de serviço em aberto encontrada.
          </div>
        ) : (
          currentOrders.map(order => (
            <div
              key={order.id}
              className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-sky-50 text-sky-700">
                      {order.cdd}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">{order.dataAvaliacao}</span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm mt-1">
                    {order.marca || '-'} <span className="font-medium text-slate-500">{order.modelo}</span>
                  </h4>
                </div>
                <span className="text-[11px] font-bold px-2 py-1 rounded-lg bg-amber-100 text-amber-800 shrink-0">
                  {order.statusOS}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-2.5 rounded-xl">
                <div>
                  <span className="block text-[10px] font-bold text-slate-400 uppercase">OS Orçamento</span>
                  <span className="font-mono font-bold text-amber-700">{order.osOrcamento || '-'}</span>
                </div>
                <div>
                  <span className="block text-[10px] font-bold text-slate-400 uppercase">OS Reprocesso</span>
                  <span className="font-mono font-bold text-indigo-700">{order.osReprocesso || '-'}</span>
                </div>
                <div>
                  <span className="block text-[10px] font-bold text-slate-400 uppercase">RG</span>
                  <span className="font-mono text-slate-700">{order.rg || '-'}</span>
                </div>
                <div>
                  <span className="block text-[10px] font-bold text-slate-400 uppercase">Parecer</span>
                  <span className="font-bold text-slate-800">{order.parecerTecnico || '-'}</span>
                </div>
              </div>

              {order.resumoPecas && (
                <p className="text-xs text-slate-600 truncate">
                  <strong>Peças:</strong> {order.resumoPecas}
                </p>
              )}

              <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-slate-100">
                <button
                  onClick={() => onConclude(order)}
                  className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center space-x-1"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Concluir</span>
                </button>
                <button
                  onClick={() => onViewSummary(order)}
                  className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg"
                  title="Ver Resumo"
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onEdit(order)}
                  className="p-2 bg-slate-100 hover:bg-amber-500 hover:text-white text-slate-700 rounded-lg"
                  title="Editar"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onDelete(order.id)}
                  className="p-2 bg-slate-100 hover:bg-rose-500 hover:text-white text-slate-700 rounded-lg"
                  title="Excluir"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Table (>= md) */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#17324f] text-white text-[11px] uppercase tracking-wider font-bold">
                <th onClick={() => handleSort('dataAvaliacao')} className="py-3 px-2.5 cursor-pointer hover:bg-slate-800 select-none whitespace-nowrap">
                  <div className="flex items-center space-x-1">
                    <span>Data</span>
                    <SortIcon field="dataAvaliacao" />
                  </div>
                </th>
                <th onClick={() => handleSort('cdd')} className="py-3 px-2.5 cursor-pointer hover:bg-slate-800 select-none whitespace-nowrap">
                  <div className="flex items-center space-x-1">
                    <span>CDD</span>
                    <SortIcon field="cdd" />
                  </div>
                </th>
                <th onClick={() => handleSort('osOrcamento')} className="py-3 px-2.5 cursor-pointer hover:bg-slate-800 select-none bg-amber-900/40 text-amber-200 whitespace-nowrap">
                  <div className="flex items-center space-x-1">
                    <span>OS Orçamento</span>
                    <SortIcon field="osOrcamento" />
                  </div>
                </th>
                <th onClick={() => handleSort('osReprocesso')} className="py-3 px-2.5 cursor-pointer hover:bg-slate-800 select-none bg-indigo-900/40 text-indigo-200 whitespace-nowrap">
                  <div className="flex items-center space-x-1">
                    <span>OS Reprocesso</span>
                    <SortIcon field="osReprocesso" />
                  </div>
                </th>
                <th onClick={() => handleSort('rg')} className="py-3 px-2.5 cursor-pointer hover:bg-slate-800 select-none whitespace-nowrap">
                  <div className="flex items-center space-x-1">
                    <span>RG</span>
                    <SortIcon field="rg" />
                  </div>
                </th>
                <th onClick={() => handleSort('marca')} className="py-3 px-2.5 cursor-pointer hover:bg-slate-800 select-none whitespace-nowrap">
                  <div className="flex items-center space-x-1">
                    <span>Marca</span>
                    <SortIcon field="marca" />
                  </div>
                </th>
                <th onClick={() => handleSort('modelo')} className="py-3 px-2.5 cursor-pointer hover:bg-slate-800 select-none whitespace-nowrap">
                  <div className="flex items-center space-x-1">
                    <span>Modelo</span>
                    <SortIcon field="modelo" />
                  </div>
                </th>
                <th onClick={() => handleSort('parecerTecnico')} className="py-3 px-2.5 cursor-pointer hover:bg-slate-800 select-none whitespace-nowrap">
                  <div className="flex items-center space-x-1">
                    <span>Parecer</span>
                    <SortIcon field="parecerTecnico" />
                  </div>
                </th>
                <th onClick={() => handleSort('statusChecklist')} className="py-3 px-2.5 cursor-pointer hover:bg-slate-800 select-none whitespace-nowrap">
                  <div className="flex items-center space-x-1">
                    <span>Checklist</span>
                    <SortIcon field="statusChecklist" />
                  </div>
                </th>
                <th onClick={() => handleSort('statusOS')} className="py-3 px-2.5 cursor-pointer hover:bg-slate-800 select-none whitespace-nowrap">
                  <div className="flex items-center space-x-1">
                    <span>Status OS</span>
                    <SortIcon field="statusOS" />
                  </div>
                </th>
                <th onClick={() => handleSort('situacaoAtual')} className="py-3 px-2.5 cursor-pointer hover:bg-slate-800 select-none whitespace-nowrap">
                  <div className="flex items-center space-x-1">
                    <span>Situação</span>
                    <SortIcon field="situacaoAtual" />
                  </div>
                </th>
                <th className="py-3 px-2.5 whitespace-nowrap">Resumo Peças</th>
                <th className="py-3 px-2.5 text-right whitespace-nowrap">Ações</th>
              </tr>

              {/* Header Filter Row */}
              <tr className="bg-[#102338] text-slate-200 text-xs">
                <th className="p-1.5">
                  <input
                    type="text"
                    placeholder="Data..."
                    value={filterData}
                    onChange={e => { setFilterData(e.target.value); setCurrentPage(1); }}
                    className="w-20 bg-slate-800/80 border border-slate-700 rounded px-2 py-1 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-amber-400"
                  />
                </th>
                <th className="p-1.5">
                  <select
                    value={filterCDD}
                    onChange={e => { setFilterCDD(e.target.value); setCurrentPage(1); }}
                    className="w-28 bg-slate-800/80 border border-slate-700 rounded px-1.5 py-1 text-xs text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value="">Todos</option>
                    {uniqueValues.cdds.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </th>
                <th className="p-1.5">
                  <input
                    type="text"
                    placeholder="Orç..."
                    value={filterOS}
                    onChange={e => { setFilterOS(e.target.value); setCurrentPage(1); }}
                    className="w-24 bg-slate-800/80 border border-slate-700 rounded px-2 py-1 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-amber-400"
                  />
                </th>
                <th className="p-1.5">
                  <input
                    type="text"
                    placeholder="Reproc..."
                    value={filterReprocesso}
                    onChange={e => { setFilterReprocesso(e.target.value); setCurrentPage(1); }}
                    className="w-24 bg-slate-800/80 border border-slate-700 rounded px-2 py-1 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-amber-400"
                  />
                </th>
                <th className="p-1.5">
                  <input
                    type="text"
                    placeholder="RG..."
                    value={filterRG}
                    onChange={e => { setFilterRG(e.target.value); setCurrentPage(1); }}
                    className="w-28 bg-slate-800/80 border border-slate-700 rounded px-2 py-1 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-amber-400"
                  />
                </th>
                <th className="p-1.5">
                  <select
                    value={filterMarca}
                    onChange={e => { setFilterMarca(e.target.value); setCurrentPage(1); }}
                    className="w-28 bg-slate-800/80 border border-slate-700 rounded px-1.5 py-1 text-xs text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value="">Todas</option>
                    {uniqueValues.marcas.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                </th>
                <th className="p-1.5">
                  <input
                    type="text"
                    placeholder="Modelo..."
                    value={filterModelo}
                    onChange={e => { setFilterModelo(e.target.value); setCurrentPage(1); }}
                    className="w-24 bg-slate-800/80 border border-slate-700 rounded px-2 py-1 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-amber-400"
                  />
                </th>
                <th className="p-1.5">
                  <select
                    value={filterParecer}
                    onChange={e => { setFilterParecer(e.target.value); setCurrentPage(1); }}
                    className="w-28 bg-slate-800/80 border border-slate-700 rounded px-1.5 py-1 text-xs text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value="">Todos</option>
                    {uniqueValues.pareceres.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </th>
                <th className="p-1.5">
                  <select
                    value={filterChecklist}
                    onChange={e => { setFilterChecklist(e.target.value); setCurrentPage(1); }}
                    className="w-24 bg-slate-800/80 border border-slate-700 rounded px-1.5 py-1 text-xs text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value="">Todos</option>
                    {uniqueValues.checklists.map(sc => <option key={sc} value={sc}>{sc}</option>)}
                  </select>
                </th>
                <th className="p-1.5">
                  <select
                    value={filterStatusOS}
                    onChange={e => { setFilterStatusOS(e.target.value); setCurrentPage(1); }}
                    className="w-28 bg-slate-800/80 border border-slate-700 rounded px-1.5 py-1 text-xs text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value="">Todos</option>
                    {uniqueValues.statusList.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </th>
                <th className="p-1.5">
                  <select
                    value={filterSituacao}
                    onChange={e => { setFilterSituacao(e.target.value); setCurrentPage(1); }}
                    className="w-28 bg-slate-800/80 border border-slate-700 rounded px-1.5 py-1 text-xs text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value="">Todas</option>
                    {uniqueValues.situacoes.map(sit => <option key={sit} value={sit}>{sit}</option>)}
                  </select>
                </th>
                <th className="p-1.5" colSpan={2}></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
              {currentOrders.length === 0 ? (
                <tr>
                  <td colSpan={13} className="text-center py-12 text-slate-400 font-medium text-sm">
                    Nenhuma ordem de serviço em aberto encontrada com os filtros atuais.
                  </td>
                </tr>
              ) : (
                currentOrders.map(order => (
                  <tr key={order.id} className="hover:bg-slate-50/90 transition">
                    <td className="py-2.5 px-2.5 font-semibold text-slate-500 whitespace-nowrap">
                      {order.dataAvaliacao || '-'}
                    </td>
                    <td className="py-2.5 px-2.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold ${
                          (order.cdd || '').includes('GAMA')
                            ? 'bg-indigo-50 text-indigo-700'
                            : 'bg-sky-50 text-sky-700'
                        }`}
                      >
                        {order.cdd || '-'}
                      </span>
                    </td>
                    <td className="py-2.5 px-2.5 font-mono font-bold text-amber-700 bg-amber-50/20 whitespace-nowrap">
                      {order.osOrcamento || '-'}
                    </td>
                    <td className="py-2.5 px-2.5 font-mono font-bold text-indigo-700 bg-indigo-50/20 whitespace-nowrap">
                      {order.osReprocesso || '-'}
                    </td>
                    <td className="py-2.5 px-2.5 font-mono text-slate-600 whitespace-nowrap">
                      {order.rg || '-'}
                    </td>
                    <td className="py-2.5 px-2.5 font-bold text-slate-800 max-w-[130px] truncate" title={order.marca}>
                      {order.marca || '-'}
                    </td>
                    <td className="py-2.5 px-2.5 text-slate-600 max-w-[120px] truncate" title={order.modelo}>
                      {order.modelo || '-'}
                    </td>
                    <td className="py-2.5 px-2.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold ${
                          order.parecerTecnico === 'HIGIENIZAÇÃO'
                            ? 'bg-emerald-50 text-emerald-700'
                            : order.parecerTecnico === 'SUCATA'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {order.parecerTecnico || '-'}
                      </span>
                    </td>
                    <td className="py-2.5 px-2.5 whitespace-nowrap text-[11px] font-semibold text-slate-600">
                      {order.statusChecklist || '-'}
                    </td>
                    <td className="py-2.5 px-2.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold ${
                          (order.statusOS || '').includes('AG.') || (order.statusOS || '').includes('AGUARDANDO')
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-800'
                        }`}
                      >
                        {order.statusOS || '-'}
                      </span>
                    </td>
                    <td className="py-2.5 px-2.5 whitespace-nowrap">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-sky-50 text-sky-800">
                        {order.situacaoAtual || 'EM ABERTO'}
                      </span>
                    </td>
                    <td
                      className="py-2.5 px-2.5 text-slate-500 max-w-[180px] truncate"
                      title={order.resumoPecas}
                    >
                      {order.resumoPecas || '-'}
                    </td>
                    <td className="py-2.5 px-2.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center space-x-1">
                        <button
                          onClick={() => onConclude(order)}
                          className="p-1.5 bg-emerald-50 hover:bg-emerald-600 hover:text-white text-emerald-700 rounded-lg transition"
                          title="Concluir OS (Mover para Concluídos)"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onViewSummary(order)}
                          className="p-1.5 bg-slate-100 hover:bg-sky-600 hover:text-white text-slate-600 rounded-lg transition"
                          title="Ver Resumo / Peças / Parecer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onEdit(order)}
                          className="p-1.5 bg-slate-100 hover:bg-amber-500 hover:text-white text-slate-600 rounded-lg transition"
                          title="Editar"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDelete(order.id)}
                          className="p-1.5 bg-slate-100 hover:bg-rose-500 hover:text-white text-slate-600 rounded-lg transition"
                          title="Excluir"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="bg-slate-50 px-4 sm:px-6 py-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 text-xs text-slate-600 font-medium">
            <span>
              Mostrando {sortedOrders.length > 0 ? startIndex + 1 : 0} a{' '}
              {Math.min(startIndex + itemsPerPage, sortedOrders.length)} de {sortedOrders.length} em aberto
            </span>
            <div className="flex items-center space-x-1.5">
              <span>Por página:</span>
              <select
                value={itemsPerPage}
                onChange={e => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-bold text-slate-700 focus:outline-none focus:border-amber-500"
              >
                <option value={15}>15</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
          </div>

          <div className="flex items-center space-x-1">
            <button
              onClick={() => setCurrentPage(1)}
              disabled={currentPage === 1}
              className="p-1.5 bg-white border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
              title="Primeira Página"
            >
              <ChevronsLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 bg-white border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
              title="Página Anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {pageNumbers.map(num => (
              <button
                key={num}
                onClick={() => setCurrentPage(num)}
                className={`min-w-[30px] h-8 px-2 rounded-lg text-xs font-bold border transition ${
                  num === currentPage
                    ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {num}
              </button>
            ))}

            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 bg-white border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
              title="Próxima Página"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentPage(totalPages)}
              disabled={currentPage === totalPages}
              className="p-1.5 bg-white border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
              title="Última Página"
            >
              <ChevronsRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
