import React from 'react';
import {
  Wrench,
  ClipboardList,
  Package,
  BarChart3,
  Plus,
  Download,
  Upload,
  RotateCcw,
  Settings,
  CheckCircle2,
} from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

interface NavbarProps {
  activeTab: 'table' | 'completed' | 'catalog' | 'dashboard';
  setActiveTab: (tab: 'table' | 'completed' | 'catalog' | 'dashboard') => void;
  onNewOrder: () => void;
  onExport: () => void;
  onImportClick: () => void;
  onSettingsClick: () => void;
  onReset: () => void;
  activeOrdersCount: number;
  completedOrdersCount: number;
  partsCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onNewOrder,
  onExport,
  onImportClick,
  onSettingsClick,
  onReset,
  activeOrdersCount,
  completedOrdersCount,
  partsCount,
}) => {
  return (
    <header className="bg-[#17324f] text-white shadow-lg sticky top-0 z-30">
      <div className="max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 py-3 sm:h-20 sm:py-0">
          {/* Logo & Title */}
          <div className="flex items-center space-x-3 min-w-0">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-amber-500 rounded-xl flex items-center justify-center shadow-md shrink-0">
              <Wrench className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
            </div>
            <div className="min-w-0">
              <h1 className="text-base sm:text-xl lg:text-2xl font-black tracking-tight text-white uppercase truncate">
                CONTROLE DE OFICINA TEC. MOV.
              </h1>
              <p className="text-[11px] sm:text-xs text-amber-200/90 font-medium truncate">
                Gestão de Ordens de Serviço &amp; Catálogo de Peças Ambev
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center space-x-1.5 sm:space-x-2.5 shrink-0">
            <PWAInstallButton />

            <button
              onClick={onNewOrder}
              className="bg-amber-500 hover:bg-amber-600 text-white px-3 sm:px-3.5 py-2 rounded-lg font-bold text-xs sm:text-sm flex items-center space-x-1.5 shadow-md transition transform active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Nova OS</span>
            </button>

            <button
              onClick={onImportClick}
              className="bg-slate-700 hover:bg-slate-600 text-slate-100 px-2.5 sm:px-3.5 py-2 rounded-lg font-medium text-xs sm:text-sm flex items-center space-x-1.5 transition"
              title="Importar Planilha XLSX / CSV"
            >
              <Upload className="w-4 h-4 text-sky-400" />
              <span className="hidden md:inline">Importar XLSX</span>
            </button>

            <button
              onClick={onExport}
              className="bg-slate-700 hover:bg-slate-600 text-slate-100 px-2.5 sm:px-3.5 py-2 rounded-lg font-medium text-xs sm:text-sm flex items-center space-x-1.5 transition"
              title="Exportar Planilha Excel (.xlsx)"
            >
              <Download className="w-4 h-4 text-emerald-400" />
              <span className="hidden md:inline">Exportar XLSX</span>
            </button>

            <button
              onClick={onSettingsClick}
              className="bg-slate-700 hover:bg-slate-600 text-slate-100 p-2 rounded-lg transition"
              title="Configurações (Parecer, Status, CDD, Marcas)"
            >
              <Settings className="w-4 h-4 text-amber-400" />
            </button>

            <button
              onClick={onReset}
              className="bg-slate-700 hover:bg-slate-600 text-slate-100 p-2 rounded-lg transition"
              title="Restaurar Dados Originais da Planilha"
            >
              <RotateCcw className="w-4 h-4 text-rose-400" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex flex-wrap items-center gap-1.5 border-t border-slate-700/60 py-2">
          <button
            onClick={() => setActiveTab('table')}
            className={`flex items-center space-x-2 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition ${
              activeTab === 'table'
                ? 'bg-amber-500 text-white shadow'
                : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
            }`}
          >
            <ClipboardList className="w-4 h-4 shrink-0" />
            <span>Controle Geral</span>
            <span className={`px-1.5 py-0.5 rounded-md text-[11px] font-bold ${
              activeTab === 'table' ? 'bg-amber-700/60 text-white' : 'bg-slate-800 text-amber-300'
            }`}>
              {activeOrdersCount}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('completed')}
            className={`flex items-center space-x-2 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition ${
              activeTab === 'completed'
                ? 'bg-emerald-600 text-white shadow'
                : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Concluídos / Encerrados</span>
            <span className={`px-1.5 py-0.5 rounded-md text-[11px] font-bold ${
              activeTab === 'completed' ? 'bg-emerald-800/60 text-white' : 'bg-slate-800 text-emerald-300'
            }`}>
              {completedOrdersCount}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('catalog')}
            className={`flex items-center space-x-2 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition ${
              activeTab === 'catalog'
                ? 'bg-amber-500 text-white shadow'
                : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
            }`}
          >
            <Package className="w-4 h-4 shrink-0" />
            <span>Catálogo de Peças</span>
            <span className={`px-1.5 py-0.5 rounded-md text-[11px] font-bold ${
              activeTab === 'catalog' ? 'bg-amber-700/60 text-white' : 'bg-slate-800 text-slate-300'
            }`}>
              {partsCount}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center space-x-2 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition ${
              activeTab === 'dashboard'
                ? 'bg-amber-500 text-white shadow'
                : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
            }`}
          >
            <BarChart3 className="w-4 h-4 shrink-0" />
            <span>Dashboard</span>
          </button>
        </nav>
      </div>
    </header>
  );
};
