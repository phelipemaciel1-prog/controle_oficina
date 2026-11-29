import React, { useState, useEffect } from 'react';
import { AppConfig, DEFAULT_CONFIG } from '../types';
import { X, Settings, Plus, Trash2, Check, RotateCcw, AlertCircle } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: AppConfig;
  onSaveConfig: (newConfig: AppConfig) => void;
}

type ConfigCategory = keyof AppConfig;

const CATEGORY_LABELS: { key: ConfigCategory; title: string; badge: string }[] = [
  { key: 'pareceres', title: 'Pareceres Técnicos', badge: 'Parecer' },
  { key: 'statusList', title: 'Status da OS', badge: 'Status OS' },
  { key: 'situacoes', title: 'Situação Atual', badge: 'Situação' },
  { key: 'statusChecklistList', title: 'Status Checklist', badge: 'Checklist' },
  { key: 'cdds', title: 'CDDs Disponíveis', badge: 'CDD' },
  { key: 'marcas', title: 'Marcas / Logomarcas', badge: 'Marca' },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  config,
  onSaveConfig,
}) => {
  const [localConfig, setLocalConfig] = useState<AppConfig>(config);
  const [newItem, setNewItem] = useState<{ type: ConfigCategory; value: string }>({
    type: 'pareceres',
    value: '',
  });
  const [feedback, setFeedback] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      setLocalConfig({
        cdds: [...(config.cdds || DEFAULT_CONFIG.cdds)],
        pareceres: [...(config.pareceres || DEFAULT_CONFIG.pareceres)],
        statusList: [...(config.statusList || DEFAULT_CONFIG.statusList)],
        statusChecklistList: [...(config.statusChecklistList || DEFAULT_CONFIG.statusChecklistList)],
        situacoes: [...(config.situacoes || DEFAULT_CONFIG.situacoes)],
        marcas: [...(config.marcas || DEFAULT_CONFIG.marcas)],
      });
      setFeedback('');
      setNewItem(prev => ({ ...prev, value: '' }));
    }
  }, [isOpen, config]);

  if (!isOpen) return null;

  const handleAdd = () => {
    const raw = newItem.value.trim();
    if (!raw) {
      setFeedback('Digite um nome antes de adicionar.');
      return;
    }
    const val = raw.toUpperCase();
    const targetKey = newItem.type;
    if (localConfig[targetKey].some(item => item.toUpperCase() === val)) {
      setFeedback(`"${val}" já existe nesta lista.`);
      return;
    }
    setLocalConfig({
      ...localConfig,
      [targetKey]: [...localConfig[targetKey], val],
    });
    setNewItem({ ...newItem, value: '' });
    setFeedback('');
  };

  const handleRemove = (type: ConfigCategory, itemToRemove: string) => {
    setLocalConfig({
      ...localConfig,
      [type]: localConfig[type].filter(item => item !== itemToRemove),
    });
  };

  const handleRestoreDefaults = () => {
    setLocalConfig({
      cdds: [...DEFAULT_CONFIG.cdds],
      pareceres: [...DEFAULT_CONFIG.pareceres],
      statusList: [...DEFAULT_CONFIG.statusList],
      statusChecklistList: [...DEFAULT_CONFIG.statusChecklistList],
      situacoes: [...DEFAULT_CONFIG.situacoes],
      marcas: [...DEFAULT_CONFIG.marcas],
    });
    setFeedback('Opções padrão restauradas. Clique em "Salvar Configurações" para confirmar.');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveConfig(localConfig);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-[#17324f] text-white px-5 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center text-white shadow shrink-0">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold">Configurações do Sistema</h3>
              <p className="text-xs text-amber-300">
                Padronize e personalize Pareceres, Status da OS, Situação Atual, Checklist, CDDs e Marcas
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-300 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSave} className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1 text-slate-700">
          {/* Add Item Bar */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
              <select
                value={newItem.type}
                onChange={e => {
                  setNewItem({ ...newItem, type: e.target.value as ConfigCategory });
                  setFeedback('');
                }}
                className="bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 focus:outline-none focus:border-amber-500"
              >
                {CATEGORY_LABELS.map(cat => (
                  <option key={cat.key} value={cat.key}>
                    {cat.title}
                  </option>
                ))}
              </select>

              <input
                type="text"
                placeholder="Digite o novo item para adicionar..."
                value={newItem.value}
                onChange={e => {
                  setNewItem({ ...newItem, value: e.target.value });
                  if (feedback) setFeedback('');
                }}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAdd();
                  }
                }}
                className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-800 focus:outline-none focus:border-amber-500"
              />

              <button
                type="button"
                onClick={handleAdd}
                className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2.5 rounded-xl font-bold text-sm flex items-center justify-center space-x-1.5 shadow transition shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Adicionar</span>
              </button>
            </div>

            {feedback && (
              <div className="flex items-center space-x-2 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
                <span>{feedback}</span>
              </div>
            )}
          </div>

          <div className="text-xs text-slate-500 bg-sky-50 border border-sky-200 rounded-xl px-4 py-2.5">
            <strong>Regra de conclusão automática:</strong> Ordens com Status da OS igual a{' '}
            <span className="font-bold text-emerald-700">ENCERRADA</span>,{' '}
            <span className="font-bold text-emerald-700">OK</span> ou{' '}
            <span className="font-bold text-emerald-700">CONCLUIDO</span>, ou Situação Atual{' '}
            <span className="font-bold text-emerald-700">CONCLUIDO</span>, vão automaticamente para a página{' '}
            <strong>Concluídos / Encerrados</strong> e saem do <strong>Controle Geral</strong>.
          </div>

          {/* Config Lists */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {CATEGORY_LABELS.map(({ key, title }) => (
              <div key={key} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-bold text-slate-600 uppercase">{title}</h4>
                  <span className="text-[11px] font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md">
                    {localConfig[key].length}
                  </span>
                </div>
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {localConfig[key].map((item, idx) => (
                    <div
                      key={`${key}-${idx}`}
                      className="flex items-center justify-between bg-slate-50 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-800 gap-2"
                    >
                      <span className="truncate" title={item}>
                        {item}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemove(key, item)}
                        className="text-slate-400 hover:text-rose-600 transition shrink-0"
                        title="Remover"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Footer Save */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={handleRestoreDefaults}
              className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition flex items-center justify-center space-x-1.5"
            >
              <RotateCcw className="w-4 h-4 text-slate-500" />
              <span>Restaurar Opções Padrão</span>
            </button>

            <div className="flex items-center justify-end space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-100 transition"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-sm font-bold shadow-md transition transform active:scale-95 flex items-center space-x-1.5"
              >
                <Check className="w-4 h-4" />
                <span>Salvar Configurações</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
