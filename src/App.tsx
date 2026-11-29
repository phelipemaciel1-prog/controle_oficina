import React, { useState, useEffect, useMemo } from 'react';
import * as XLSX from 'xlsx';
import {
  ServiceOrder,
  AppConfig,
  DEFAULT_CONFIG,
  INITIAL_PARTS,
  isOrderCompleted,
  getTodayFormatted,
} from './types';
import { INITIAL_SERVICE_ORDERS } from './data/initialData';
import { Navbar } from './components/Navbar';
import { TableView } from './components/TableView';
import { CompletedTableView } from './components/CompletedTableView';
import { PartsCatalogView } from './components/PartsCatalogView';
import { DashboardView } from './components/DashboardView';
import { OrderModal } from './components/OrderModal';
import { OSSummaryModal } from './components/OSSummaryModal';
import { SettingsModal } from './components/SettingsModal';
import { ImportModal } from './components/ImportModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { AlertTriangle, X } from 'lucide-react';

const ORDERS_STORAGE_KEY = 'c_oficina_orders_v9';
const PARTS_STORAGE_KEY = 'c_oficina_parts_v9';
const CONFIG_STORAGE_KEY = 'c_oficina_config_v3';

export default function App() {
  const [activeTab, setActiveTab] = useState<'table' | 'completed' | 'catalog' | 'dashboard'>('table');

  const [orders, setOrders] = useState<ServiceOrder[]>(() => {
    const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      } catch (e) {
        console.error('Error parsing saved orders', e);
      }
    }
    return INITIAL_SERVICE_ORDERS;
  });

  const [parts, setParts] = useState<string[]>(() => {
    const saved = localStorage.getItem(PARTS_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      } catch (e) {
        console.error('Error parsing saved parts', e);
      }
    }
    return INITIAL_PARTS;
  });

  const [config, setConfig] = useState<AppConfig>(() => {
    const saved = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          ...DEFAULT_CONFIG,
          ...parsed,
        };
      } catch (e) {
        console.error('Error parsing saved config', e);
      }
    }
    return DEFAULT_CONFIG;
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<ServiceOrder | null>(null);

  const [isSummaryOpen, setIsSummaryOpen] = useState(false);
  const [summaryOrder, setSummaryOrder] = useState<ServiceOrder | null>(null);

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);

  const [confirmDialog, setConfirmDialog] = useState<{
    title: string;
    message: string;
    confirmLabel: string;
    onConfirm: () => void;
  } | null>(null);

  useEffect(() => {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem(PARTS_STORAGE_KEY, JSON.stringify(parts));
  }, [parts]);

  useEffect(() => {
    localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
  }, [config]);

  const activeOrdersCount = useMemo(
    () => orders.filter(o => !isOrderCompleted(o)).length,
    [orders]
  );

  const completedOrdersCount = useMemo(
    () => orders.filter(isOrderCompleted).length,
    [orders]
  );

  const handleSaveOrder = (order: ServiceOrder) => {
    const exists = orders.some(o => o.id === order.id);
    if (exists) {
      setOrders(prev => prev.map(o => (o.id === order.id ? order : o)));
    } else {
      setOrders(prev => [order, ...prev]);
    }
  };

  const handleConcludeOrder = (order: ServiceOrder) => {
    const currentStatus = (order.statusOS || '').trim().toUpperCase();
    const nextStatus = ['ENCERRADA', 'OK', 'CONCLUIDO', 'CONCLUÍDO'].includes(currentStatus)
      ? order.statusOS
      : 'OK';

    const updated: ServiceOrder = {
      ...order,
      statusOS: nextStatus,
      situacaoAtual: 'CONCLUIDO',
      dataFinalizacao: order.dataFinalizacao || getTodayFormatted(),
    };

    setOrders(prev => prev.map(o => (o.id === order.id ? updated : o)));
  };

  const handleReopenOrder = (order: ServiceOrder) => {
    const updated: ServiceOrder = {
      ...order,
      statusOS: 'EM MANUTENÇÃO',
      situacaoAtual: 'EM ANDAMENTO',
      dataFinalizacao: '',
    };
    setOrders(prev => prev.map(o => (o.id === order.id ? updated : o)));
  };

  const handleDeleteOrder = (id: string) => {
    const target = orders.find(o => o.id === id);
    setConfirmDialog({
      title: 'Excluir Ordem de Serviço',
      message: `Tem certeza que deseja excluir a OS ${target?.osOrcamento || target?.rg || ''}? Esta ação não pode ser desfeita.`,
      confirmLabel: 'Excluir OS',
      onConfirm: () => {
        setOrders(prev => prev.filter(o => o.id !== id));
        setConfirmDialog(null);
      },
    });
  };

  const handleAddPart = (newPart: string) => {
    if (!parts.includes(newPart)) {
      setParts(prev => [...prev, newPart]);
    }
  };

  const handleRemovePart = (partToRemove: string) => {
    setParts(prev => prev.filter(p => p !== partToRemove));
  };

  const handleImportOrders = (newOrders: ServiceOrder[], mode: 'append' | 'replace') => {
    if (mode === 'replace') {
      setOrders(newOrders);
    } else {
      setOrders(prev => [...newOrders, ...prev]);
    }
  };

  const handleResetData = () => {
    setConfirmDialog({
      title: 'Restaurar Dados Originais',
      message: `Deseja restaurar todas as ${INITIAL_SERVICE_ORDERS.length} linhas da planilha original, as ${INITIAL_PARTS.length} peças do catálogo e as configurações padrão?`,
      confirmLabel: 'Restaurar Tudo',
      onConfirm: () => {
        setOrders(INITIAL_SERVICE_ORDERS);
        setParts(INITIAL_PARTS);
        setConfig(DEFAULT_CONFIG);
        setConfirmDialog(null);
      },
    });
  };

  const handleExportXLSX = () => {
    const headers = [
      'Data Avaliação',
      'Data Finalização',
      'CDD',
      'OS Orçamento',
      'OS Reprocesso',
      'RG',
      'Marca / Logomarca',
      'Modelo',
      'Parecer Técnico',
      'Status Checklist',
      'Status da OS',
      'Situação Atual',
      'Resumo Peças',
      'Peças (Observação)',
      'Referência Ambev',
      'Observações',
    ];

    const buildSheetRows = (list: ServiceOrder[]) => [
      headers,
      ...list.map(o => [
        o.dataAvaliacao || '',
        o.dataFinalizacao || '',
        o.cdd || '',
        o.osOrcamento || '',
        o.osReprocesso || '',
        o.rg || '',
        o.marca || '',
        o.modelo || '',
        o.parecerTecnico || '',
        o.statusChecklist || '',
        o.statusOS || '',
        o.situacaoAtual || '',
        o.resumoPecas || '',
        o.pecasObservacao || '',
        o.referenciaAmbev || '',
        o.observacoes || '',
      ]),
    ];

    const wb = XLSX.utils.book_new();
    const activeList = orders.filter(o => !isOrderCompleted(o));
    const completedList = orders.filter(isOrderCompleted);

    const wsAll = XLSX.utils.aoa_to_sheet(buildSheetRows(orders));
    const wsActive = XLSX.utils.aoa_to_sheet(buildSheetRows(activeList));
    const wsCompleted = XLSX.utils.aoa_to_sheet(buildSheetRows(completedList));

    XLSX.utils.book_append_sheet(wb, wsActive, 'Controle Geral');
    XLSX.utils.book_append_sheet(wb, wsCompleted, 'Concluídos');
    XLSX.utils.book_append_sheet(wb, wsAll, 'Todos os Registros');

    XLSX.writeFile(wb, `controle_oficina_tec_mov_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  return (
    <div className="min-h-screen bg-slate-900/5 text-slate-900 flex flex-col font-sans">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onNewOrder={() => {
          setEditingOrder(null);
          setIsModalOpen(true);
        }}
        onExport={handleExportXLSX}
        onImportClick={() => setIsImportOpen(true)}
        onSettingsClick={() => setIsSettingsOpen(true)}
        onReset={handleResetData}
        activeOrdersCount={activeOrdersCount}
        completedOrdersCount={completedOrdersCount}
        partsCount={parts.length}
      />

      <main className="flex-1 max-w-[1600px] w-full mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeTab === 'table' && (
          <TableView
            orders={orders}
            config={config}
            onEdit={order => {
              setEditingOrder(order);
              setIsModalOpen(true);
            }}
            onDelete={handleDeleteOrder}
            onViewSummary={order => {
              setSummaryOrder(order);
              setIsSummaryOpen(true);
            }}
            onConclude={handleConcludeOrder}
          />
        )}

        {activeTab === 'completed' && (
          <CompletedTableView
            orders={orders}
            config={config}
            onEdit={order => {
              setEditingOrder(order);
              setIsModalOpen(true);
            }}
            onDelete={handleDeleteOrder}
            onViewSummary={order => {
              setSummaryOrder(order);
              setIsSummaryOpen(true);
            }}
            onReopen={handleReopenOrder}
          />
        )}

        {activeTab === 'catalog' && (
          <PartsCatalogView
            parts={parts}
            onAddPart={handleAddPart}
            onRemovePart={handleRemovePart}
          />
        )}

        {activeTab === 'dashboard' && <DashboardView orders={orders} />}
      </main>

      <OrderModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveOrder}
        initialOrder={editingOrder}
        partsList={parts}
        config={config}
      />

      <OSSummaryModal
        isOpen={isSummaryOpen}
        onClose={() => setIsSummaryOpen(false)}
        order={summaryOrder}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        config={config}
        onSaveConfig={newCfg => setConfig(newCfg)}
      />

      <ImportModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onImport={handleImportOrders}
        config={config}
        partsList={parts}
      />

      {/* Custom In-App Confirmation Modal (no window.confirm) */}
      {confirmDialog && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="bg-[#17324f] text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <AlertTriangle className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-bold">{confirmDialog.title}</h3>
              </div>
              <button
                onClick={() => setConfirmDialog(null)}
                className="text-slate-300 hover:text-white p-1 rounded-lg hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-5">
              <p className="text-sm text-slate-600 font-medium">{confirmDialog.message}</p>
              <div className="flex items-center justify-end space-x-3">
                <button
                  onClick={() => setConfirmDialog(null)}
                  className="px-4 py-2 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-100 transition"
                >
                  Cancelar
                </button>
                <button
                  onClick={confirmDialog.onConfirm}
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-sm font-bold shadow transition"
                >
                  {confirmDialog.confirmLabel}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <OfflineIndicator />
    </div>
  );
}
