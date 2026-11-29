import React, { useState, useEffect, useMemo } from 'react';
import { ServiceOrder, AppConfig, getTodayFormatted, isOrderCompleted } from '../types';
import { X, Check, Search, CheckCircle2 } from 'lucide-react';

interface OrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (order: ServiceOrder) => void;
  initialOrder?: ServiceOrder | null;
  partsList: string[];
  config: AppConfig;
}

function mergeOptions(list: string[], currentValue?: string): string[] {
  const clean = (currentValue || '').trim();
  if (!clean) return list;
  if (list.some(item => item.toUpperCase() === clean.toUpperCase())) return list;
  return [clean, ...list];
}

export const OrderModal: React.FC<OrderModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialOrder,
  partsList,
  config,
}) => {
  const createEmptyOrder = (): ServiceOrder => ({
    id: `os-${Date.now()}`,
    dataAvaliacao: new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
    dataFinalizacao: '',
    cdd: config.cdds[0] || 'CDD GAMA',
    osOrcamento: '',
    rg: '',
    marca: config.marcas[0] || 'BUDWEISER',
    modelo: '',
    parecerTecnico: config.pareceres[0] || 'AGUARDANDO AVALIAÇÃO',
    statusChecklist: config.statusChecklistList[0] || 'OK',
    osReprocesso: '',
    statusOS: config.statusList[0] || 'AG. CHECKLIST',
    pecasObservacao: '',
    referenciaAmbev: '',
    pecasSelecionadas: [],
    resumoPecas: '',
    observacoes: '',
    situacaoAtual: config.situacoes[0] || 'EM ABERTO',
  });

  const [formData, setFormData] = useState<ServiceOrder>(createEmptyOrder);
  const [partSearch, setPartSearch] = useState('');

  useEffect(() => {
    if (isOpen) {
      setPartSearch('');
      if (initialOrder) {
        const parsedParts =
          initialOrder.pecasSelecionadas && initialOrder.pecasSelecionadas.length > 0
            ? initialOrder.pecasSelecionadas
            : initialOrder.resumoPecas
            ? initialOrder.resumoPecas
                .split(',')
                .map(s => s.trim())
                .filter(Boolean)
            : [];
        setFormData({
          ...initialOrder,
          pecasSelecionadas: parsedParts,
          dataFinalizacao: initialOrder.dataFinalizacao || '',
          osReprocesso: initialOrder.osReprocesso || '',
          pecasObservacao: initialOrder.pecasObservacao || '',
          referenciaAmbev: initialOrder.referenciaAmbev || '',
          observacoes: initialOrder.observacoes || '',
          statusChecklist: initialOrder.statusChecklist || 'OK',
          situacaoAtual: initialOrder.situacaoAtual || 'EM ABERTO',
        });
      } else {
        setFormData(createEmptyOrder());
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialOrder, isOpen]);

  const cddOptions = useMemo(() => mergeOptions(config.cdds, formData.cdd), [config.cdds, formData.cdd]);
  const marcaOptions = useMemo(() => mergeOptions(config.marcas, formData.marca), [config.marcas, formData.marca]);
  const parecerOptions = useMemo(
    () => mergeOptions(config.pareceres, formData.parecerTecnico),
    [config.pareceres, formData.parecerTecnico]
  );
  const checklistOptions = useMemo(
    () => mergeOptions(config.statusChecklistList, formData.statusChecklist),
    [config.statusChecklistList, formData.statusChecklist]
  );
  const statusOSOptions = useMemo(
    () => mergeOptions(config.statusList, formData.statusOS),
    [config.statusList, formData.statusOS]
  );
  const situacaoOptions = useMemo(
    () => mergeOptions(config.situacoes, formData.situacaoAtual),
    [config.situacoes, formData.situacaoAtual]
  );

  if (!isOpen) return null;

  const handleStatusOSChange = (newStatus: string) => {
    const upper = newStatus.trim().toUpperCase();
    const shouldComplete = ['ENCERRADA', 'OK', 'CONCLUIDO', 'CONCLUÍDO'].includes(upper);
    setFormData(prev => ({
      ...prev,
      statusOS: newStatus,
      situacaoAtual: shouldComplete ? 'CONCLUIDO' : prev.situacaoAtual === 'CONCLUIDO' ? 'EM ANDAMENTO' : prev.situacaoAtual,
      dataFinalizacao: shouldComplete ? prev.dataFinalizacao || getTodayFormatted() : prev.dataFinalizacao,
    }));
  };

  const handleSituacaoChange = (newSit: string) => {
    const upper = newSit.trim().toUpperCase();
    const shouldComplete = upper === 'CONCLUIDO' || upper === 'CONCLUÍDO';
    const currentStatusUpper = (formData.statusOS || '').trim().toUpperCase();
    const isAlreadyClosedStatus = ['ENCERRADA', 'OK', 'CONCLUIDO', 'CONCLUÍDO'].includes(currentStatusUpper);

    setFormData(prev => ({
      ...prev,
      situacaoAtual: newSit,
      statusOS: shouldComplete && !isAlreadyClosedStatus ? 'OK' : prev.statusOS,
      dataFinalizacao: shouldComplete ? prev.dataFinalizacao || getTodayFormatted() : prev.dataFinalizacao,
    }));
  };

  const handlePartToggle = (part: string) => {
    const exists = formData.pecasSelecionadas.includes(part);
    const updated = exists
      ? formData.pecasSelecionadas.filter(p => p !== part)
      : [...formData.pecasSelecionadas, part];
    setFormData({
      ...formData,
      pecasSelecionadas: updated,
      resumoPecas: updated.join(', '),
    });
  };

  const buildFinalOrder = (forceConclude = false): ServiceOrder => {
    const base: ServiceOrder = forceConclude
      ? {
          ...formData,
          situacaoAtual: 'CONCLUIDO',
          statusOS: ['ENCERRADA', 'OK', 'CONCLUIDO'].includes(formData.statusOS.toUpperCase())
            ? formData.statusOS
            : 'OK',
          dataFinalizacao: formData.dataFinalizacao || getTodayFormatted(),
        }
      : { ...formData };

    if (isOrderCompleted(base)) {
      if (!base.dataFinalizacao) {
        base.dataFinalizacao = getTodayFormatted();
      }
      if ((base.situacaoAtual || '').trim().toUpperCase() !== 'CONCLUIDO') {
        base.situacaoAtual = 'CONCLUIDO';
      }
    }
    return base;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(buildFinalOrder(false));
    onClose();
  };

  const handleSaveAndConclude = () => {
    onSave(buildFinalOrder(true));
    onClose();
  };

  const filteredPartsForModal = partsList.filter(p =>
    p.toLowerCase().includes(partSearch.toLowerCase())
  );

  const willMoveToCompleted = isOrderCompleted(formData);

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-[#17324f] text-white px-5 sm:px-6 py-4 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold">
              {initialOrder ? 'Editar Ordem de Serviço' : 'Nova Ordem de Serviço'}
            </h3>
            <p className="text-xs text-amber-300">
              OS de Orçamento, OS de Reprocesso, Data de Finalização e Seleção de Peças
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-300 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1 text-slate-700">
          {willMoveToCompleted && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                Esta OS está marcada como concluída ({formData.statusOS} / {formData.situacaoAtual}) e ficará na aba{' '}
                <strong>Concluídos / Encerrados</strong>.
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Data Avaliação</label>
              <input
                type="text"
                value={formData.dataAvaliacao}
                onChange={e => setFormData({ ...formData, dataAvaliacao: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-medium text-slate-800 focus:outline-none focus:border-amber-500"
                placeholder="Ex: 24/11"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-emerald-700 uppercase mb-1">Data Finalização</label>
              <input
                type="text"
                value={formData.dataFinalizacao || ''}
                onChange={e => setFormData({ ...formData, dataFinalizacao: e.target.value })}
                className="w-full bg-emerald-50/40 border border-emerald-200 rounded-xl px-3 py-2 text-sm font-medium text-slate-800 focus:outline-none focus:border-emerald-500"
                placeholder="Preenchida auto ao concluir"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase mb-1">CDD</label>
              <select
                value={formData.cdd}
                onChange={e => setFormData({ ...formData, cdd: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-medium text-slate-800 focus:outline-none focus:border-amber-500"
              >
                {cddOptions.map((c, idx) => (
                  <option key={idx} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-amber-700 uppercase mb-1">OS Orçamento *</label>
              <input
                type="text"
                value={formData.osOrcamento}
                onChange={e => setFormData({ ...formData, osOrcamento: e.target.value })}
                className="w-full bg-amber-50/50 border border-amber-300 rounded-xl px-3 py-2 text-sm font-bold text-slate-900 focus:outline-none focus:border-amber-500"
                placeholder="Ex: 13831147"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-indigo-700 uppercase mb-1">OS Reprocesso</label>
              <input
                type="text"
                value={formData.osReprocesso}
                onChange={e => setFormData({ ...formData, osReprocesso: e.target.value })}
                className="w-full bg-indigo-50/50 border border-indigo-200 rounded-xl px-3 py-2 text-sm font-bold text-slate-900 focus:outline-none focus:border-indigo-500"
                placeholder="Ex: 14163926"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase mb-1">RG (Equipamento) *</label>
              <input
                type="text"
                value={formData.rg}
                onChange={e => setFormData({ ...formData, rg: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-medium text-slate-800 focus:outline-none focus:border-amber-500"
                placeholder="Ex: 2210207360091-4"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Marca / Logomarca</label>
              <select
                value={formData.marca}
                onChange={e => setFormData({ ...formData, marca: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-medium text-slate-800 focus:outline-none focus:border-amber-500"
              >
                {marcaOptions.map((m, idx) => (
                  <option key={idx} value={m}>{m}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Modelo</label>
              <input
                type="text"
                value={formData.modelo}
                onChange={e => setFormData({ ...formData, modelo: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-medium text-slate-800 focus:outline-none focus:border-amber-500"
                placeholder="Ex: VN28RCD064"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Parecer Técnico</label>
              <select
                value={formData.parecerTecnico}
                onChange={e => setFormData({ ...formData, parecerTecnico: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-medium text-slate-800 focus:outline-none focus:border-amber-500"
              >
                {parecerOptions.map((p, idx) => (
                  <option key={idx} value={p}>{p}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Status Checklist</label>
              <select
                value={formData.statusChecklist}
                onChange={e => setFormData({ ...formData, statusChecklist: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-medium text-slate-800 focus:outline-none focus:border-amber-500"
              >
                {checklistOptions.map((sc, idx) => (
                  <option key={idx} value={sc}>{sc}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Status da OS</label>
              <select
                value={formData.statusOS}
                onChange={e => handleStatusOSChange(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-medium text-slate-800 focus:outline-none focus:border-amber-500"
              >
                {statusOSOptions.map((s, idx) => (
                  <option key={idx} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Situação Atual</label>
              <select
                value={formData.situacaoAtual}
                onChange={e => handleSituacaoChange(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-medium text-slate-800 focus:outline-none focus:border-amber-500"
              >
                {situacaoOptions.map((sit, idx) => (
                  <option key={idx} value={sit}>{sit}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Multi-Select Parts Selection */}
          <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h4 className="text-sm font-bold text-slate-800 uppercase">Peças (Seleção Múltipla)</h4>
                <p className="text-xs text-slate-500">Selecione os itens do checklist aplicados nesta OS</p>
              </div>
              <div className="bg-amber-100 text-amber-800 font-bold text-xs px-2.5 py-1 rounded-lg">
                {formData.pecasSelecionadas.length} selecionadas
              </div>
            </div>

            {/* Search filter for parts */}
            <div className="relative mb-3">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Filtrar peças do catálogo..."
                value={partSearch}
                onChange={e => setPartSearch(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:border-amber-500"
              />
            </div>

            {/* Checklist options grid */}
            <div className="max-h-44 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2 p-1">
              {filteredPartsForModal.map((part, idx) => {
                const selected = formData.pecasSelecionadas.includes(part);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handlePartToggle(part)}
                    className={`flex items-center justify-between p-2.5 rounded-xl text-left text-xs font-semibold transition border ${
                      selected
                        ? 'bg-amber-500 text-white border-amber-600 shadow-sm'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <span className="truncate pr-2">{part}</span>
                    {selected && <Check className="w-4 h-4 shrink-0 text-white" />}
                  </button>
                );
              })}
            </div>

            {/* Resumo Automático */}
            <div className="mt-3 pt-3 border-t border-slate-200">
              <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Resumo das Peças</label>
              <input
                type="text"
                value={formData.resumoPecas}
                onChange={e => setFormData({ ...formData, resumoPecas: e.target.value })}
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:border-amber-500"
                placeholder="Resumo gerado automaticamente ao marcar peças ou digite manualmente..."
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Peças / Detalhamento (Obs.)</label>
              <input
                type="text"
                value={formData.pecasObservacao}
                onChange={e => setFormData({ ...formData, pecasObservacao: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-medium text-slate-800 focus:outline-none focus:border-amber-500"
                placeholder="Ex: 2 dobradiças, 1 gaxeta..."
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Referência Ambev</label>
              <input
                type="text"
                value={formData.referenciaAmbev}
                onChange={e => setFormData({ ...formData, referenciaAmbev: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-medium text-slate-800 focus:outline-none focus:border-amber-500"
                placeholder="Código / referência interna..."
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Observações</label>
            <textarea
              rows={2}
              value={formData.observacoes}
              onChange={e => setFormData({ ...formData, observacoes: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-medium text-slate-800 focus:outline-none focus:border-amber-500"
              placeholder="Observações adicionais..."
            />
          </div>

          {/* Footer Buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t border-slate-100">
            <div>
              {!willMoveToCompleted && formData.osOrcamento.trim() && (
                <button
                  type="button"
                  onClick={handleSaveAndConclude}
                  className="w-full sm:w-auto px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-bold shadow transition flex items-center justify-center space-x-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Salvar e Concluir OS</span>
                </button>
              )}
            </div>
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
                className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-sm font-bold shadow-md transition transform active:scale-95"
              >
                Salvar Ordem de Serviço
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
