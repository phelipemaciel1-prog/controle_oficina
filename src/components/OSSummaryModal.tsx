import React, { useState } from 'react';
import { ServiceOrder, isOrderCompleted } from '../types';
import {
  X,
  Wrench,
  Package,
  FileText,
  CheckCircle2,
  Printer,
  Copy,
  Check,
  Calendar,
} from 'lucide-react';

interface OSSummaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: ServiceOrder | null;
}

export const OSSummaryModal: React.FC<OSSummaryModalProps> = ({ isOpen, onClose, order }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !order) return null;

  const completed = isOrderCompleted(order);
  const partsList =
    order.pecasSelecionadas && order.pecasSelecionadas.length > 0
      ? order.pecasSelecionadas
      : order.resumoPecas
      ? order.resumoPecas
          .split(',')
          .map(s => s.trim())
          .filter(Boolean)
      : [];

  const handlePrint = () => {
    window.print();
  };

  const handleCopy = async () => {
    const text = [
      `OS ORÇAMENTO: ${order.osOrcamento || '-'}`,
      `OS REPROCESSO: ${order.osReprocesso || '-'}`,
      `RG: ${order.rg || '-'}`,
      `CDD: ${order.cdd || '-'}`,
      `DATA AVALIAÇÃO: ${order.dataAvaliacao || '-'}`,
      `DATA FINALIZAÇÃO: ${order.dataFinalizacao || '-'}`,
      `MARCA / MODELO: ${order.marca} / ${order.modelo}`,
      `PARECER TÉCNICO: ${order.parecerTecnico || '-'}`,
      `STATUS CHECKLIST: ${order.statusChecklist || '-'}`,
      `STATUS DA OS: ${order.statusOS || '-'}`,
      `SITUAÇÃO ATUAL: ${order.situacaoAtual || '-'}`,
      `PEÇAS: ${order.resumoPecas || partsList.join(', ') || 'Sem troca de peças'}`,
      order.pecasObservacao ? `PEÇAS (OBS): ${order.pecasObservacao}` : '',
      order.referenciaAmbev ? `REF. AMBEV: ${order.referenciaAmbev}` : '',
      order.observacoes ? `OBSERVAÇÕES: ${order.observacoes}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-[#17324f] text-white px-5 sm:px-6 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center space-x-3 min-w-0">
            <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center font-bold text-white shadow shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-bold truncate">Resumo da Ordem de Serviço</h3>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs font-mono">
                <span className="text-amber-300 font-bold">OS Orç.: {order.osOrcamento || '-'}</span>
                <span className="text-indigo-200 font-bold">
                  OS Reproc.: {order.osReprocesso || 'N/A'}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-1.5 shrink-0">
            <button
              onClick={handleCopy}
              className="bg-slate-700 hover:bg-slate-600 text-white px-2.5 py-2 rounded-lg transition flex items-center space-x-1 text-xs font-semibold"
              title="Copiar resumo completo"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              <span className="hidden sm:inline">{copied ? 'Copiado!' : 'Copiar'}</span>
            </button>
            <button
              onClick={handlePrint}
              className="bg-slate-700 hover:bg-slate-600 text-white p-2 rounded-lg transition"
              title="Imprimir Resumo"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="text-slate-300 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1 text-slate-700">
          {/* Top Info Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <span className="block text-[11px] font-bold text-slate-400 uppercase">OS Orçamento</span>
              <span className="text-sm font-mono font-black text-amber-700">{order.osOrcamento || '-'}</span>
            </div>
            <div>
              <span className="block text-[11px] font-bold text-slate-400 uppercase">OS Reprocesso</span>
              <span className="text-sm font-mono font-black text-indigo-700">{order.osReprocesso || 'N/A'}</span>
            </div>
            <div>
              <span className="block text-[11px] font-bold text-slate-400 uppercase">RG / Equipamento</span>
              <span className="text-sm font-mono font-bold text-slate-800 break-all">{order.rg || '-'}</span>
            </div>
            <div>
              <span className="block text-[11px] font-bold text-slate-400 uppercase">CDD</span>
              <span className="text-sm font-bold text-indigo-600">{order.cdd || '-'}</span>
            </div>
            <div>
              <span className="block text-[11px] font-bold text-slate-400 uppercase">Data Avaliação</span>
              <span className="text-sm font-bold text-slate-800 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                {order.dataAvaliacao || '-'}
              </span>
            </div>
            <div>
              <span className="block text-[11px] font-bold text-slate-400 uppercase">Data Finalização</span>
              <span className="text-sm font-bold text-emerald-700">
                {order.dataFinalizacao || (completed ? 'Concluído' : '-')}
              </span>
            </div>
            <div>
              <span className="block text-[11px] font-bold text-slate-400 uppercase">Marca</span>
              <span className="text-sm font-bold text-slate-800">{order.marca || '-'}</span>
            </div>
            <div>
              <span className="block text-[11px] font-bold text-slate-400 uppercase">Modelo</span>
              <span className="text-sm font-semibold text-slate-700">{order.modelo || '-'}</span>
            </div>
          </div>

          {/* Status & Parecer Técnico */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-amber-50/70 border border-amber-200 p-4 rounded-xl">
              <div className="flex items-center space-x-2 text-amber-800 font-bold text-xs uppercase mb-1">
                <Wrench className="w-4 h-4 text-amber-600" />
                <span>Parecer Técnico</span>
              </div>
              <div className="text-base font-black text-amber-900 mt-1">
                {order.parecerTecnico || '-'}
              </div>
              {order.statusChecklist && (
                <div className="text-xs font-semibold text-amber-800 mt-2">
                  Checklist: <span className="font-bold">{order.statusChecklist}</span>
                </div>
              )}
            </div>

            <div className={`border p-4 rounded-xl ${
              completed ? 'bg-emerald-50/70 border-emerald-200' : 'bg-sky-50/70 border-sky-200'
            }`}>
              <div className={`flex items-center space-x-2 font-bold text-xs uppercase mb-1 ${
                completed ? 'text-emerald-800' : 'text-sky-800'
              }`}>
                <CheckCircle2 className={`w-4 h-4 ${completed ? 'text-emerald-600' : 'text-sky-600'}`} />
                <span>Status da OS &amp; Situação Atual</span>
              </div>
              <div className={`text-base font-black mt-1 ${
                completed ? 'text-emerald-900' : 'text-sky-900'
              }`}>
                {order.statusOS || '-'}
              </div>
              <div className="text-xs font-bold mt-2 text-slate-700">
                Situação: <span className="uppercase">{order.situacaoAtual || 'EM ABERTO'}</span>
              </div>
            </div>
          </div>

          {/* Peças Selecionadas */}
          <div className="border border-slate-200 rounded-xl p-4 bg-white">
            <div className="flex items-center space-x-2 text-slate-800 font-bold text-sm uppercase mb-3">
              <Package className="w-4 h-4 text-amber-500" />
              <span>Peças Aplicadas / Selecionadas ({partsList.length})</span>
            </div>

            {partsList.length === 0 ? (
              <p className="text-xs text-slate-400 italic">
                Nenhuma peça selecionada (Higienização padrão ou aguardando levantamento).
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {partsList.map((part, idx) => (
                  <span
                    key={idx}
                    className="bg-amber-100 text-amber-900 font-bold text-xs px-3 py-1.5 rounded-lg border border-amber-300 shadow-sm"
                  >
                    {part}
                  </span>
                ))}
              </div>
            )}

            {order.resumoPecas && (
              <div className="mt-4 pt-3 border-t border-slate-100">
                <span className="block text-xs font-bold text-slate-400 uppercase mb-1">Resumo das Peças</span>
                <p className="text-xs font-semibold text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-100 font-mono">
                  {order.resumoPecas}
                </p>
              </div>
            )}
          </div>

          {/* Extras & Observações */}
          {(order.pecasObservacao || order.referenciaAmbev || order.observacoes) && (
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
              {order.pecasObservacao && (
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase mb-0.5">
                    Peças (Detalhamento / Quantidade)
                  </span>
                  <p className="text-sm text-slate-800 font-medium">{order.pecasObservacao}</p>
                </div>
              )}
              {order.referenciaAmbev && (
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase mb-0.5">
                    Referência Ambev
                  </span>
                  <p className="text-sm text-slate-800 font-medium">{order.referenciaAmbev}</p>
                </div>
              )}
              {order.observacoes && (
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase mb-0.5">
                    Observações Gerais
                  </span>
                  <p className="text-sm text-slate-800 font-medium">{order.observacoes}</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-[#17324f] hover:bg-slate-800 text-white rounded-xl text-sm font-bold shadow transition"
          >
            Fechar Resumo
          </button>
        </div>
      </div>
    </div>
  );
};
