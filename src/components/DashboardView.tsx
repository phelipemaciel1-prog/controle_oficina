import React from 'react';
import { ServiceOrder, isOrderCompleted } from '../types';
import {
  ClipboardList,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Wrench,
  Building2,
  Tag,
} from 'lucide-react';

interface DashboardViewProps {
  orders: ServiceOrder[];
}

export const DashboardView: React.FC<DashboardViewProps> = ({ orders }) => {
  const total = orders.length;
  const completedCount = orders.filter(isOrderCompleted).length;
  const openCount = total - completedCount;
  const agRetorno = orders.filter(
    o => !isOrderCompleted(o) && (o.statusOS || '').toUpperCase().includes('RETORNO')
  ).length;
  const sucatas = orders.filter(o => (o.parecerTecnico || '').toUpperCase().includes('SUCATA')).length;

  // Dynamic CDD counts
  const cddMap = new Map<string, number>();
  const parecerMap = new Map<string, number>();
  const marcaMap = new Map<string, number>();

  for (const o of orders) {
    const cddKey = (o.cdd || 'NÃO INFORMADO').trim().toUpperCase();
    cddMap.set(cddKey, (cddMap.get(cddKey) || 0) + 1);

    const parecerKey = (o.parecerTecnico || 'NÃO INFORMADO').trim().toUpperCase();
    parecerMap.set(parecerKey, (parecerMap.get(parecerKey) || 0) + 1);

    const marcaKey = (o.marca || 'NÃO INFORMADA').trim().toUpperCase();
    marcaMap.set(marcaKey, (marcaMap.get(marcaKey) || 0) + 1);
  }

  const topCdds = Array.from(cddMap.entries()).sort((a, b) => b[1] - a[1]);
  const topPareceres = Array.from(parecerMap.entries()).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const topMarcas = Array.from(marcaMap.entries()).sort((a, b) => b[1] - a[1]).slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Top Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Em Aberto (Controle Geral)</p>
            <h3 className="text-3xl font-black text-slate-800 mt-1">{openCount}</h3>
            <p className="text-xs text-slate-500 font-medium mt-1">De {total} registros totais</p>
          </div>
          <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-[#17324f]">
            <ClipboardList className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Concluídos / Encerrados</p>
            <h3 className="text-3xl font-black text-emerald-600 mt-1">{completedCount}</h3>
            <p className="text-xs text-emerald-600 font-medium mt-1">
              {total > 0 ? Math.round((completedCount / total) * 100) : 0}% do total concluído
            </p>
          </div>
          <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Ag. Retorno MTF</p>
            <h3 className="text-3xl font-black text-amber-500 mt-1">{agRetorno}</h3>
            <p className="text-xs text-amber-600 font-medium mt-1">Aguardando aprovação/retorno</p>
          </div>
          <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-500">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Sucatas</p>
            <h3 className="text-3xl font-black text-rose-600 mt-1">{sucatas}</h3>
            <p className="text-xs text-rose-600 font-medium mt-1">Equipamentos marcados como sucata</p>
          </div>
          <div className="w-12 h-12 bg-rose-50 rounded-2xl flex items-center justify-center text-rose-600">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Secondary Stats & Breakdowns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* CDD Breakdown */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-9 h-9 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
              <Building2 className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-800">Distribuição por CDD</h3>
          </div>
          <div className="space-y-3.5">
            {topCdds.map(([cdd, count]) => (
              <div key={cdd}>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                  <span>{cdd}</span>
                  <span>
                    {count} ({total > 0 ? Math.round((count / total) * 100) : 0}%)
                  </span>
                </div>
                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                  <div
                    className="bg-indigo-600 h-full rounded-full transition-all duration-500"
                    style={{ width: `${total > 0 ? (count / total) * 100 : 0}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Parecer Técnico Breakdown */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-9 h-9 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600">
              <Wrench className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-800">Parecer Técnico</h3>
          </div>
          <div className="space-y-2.5">
            {topPareceres.map(([parecer, count]) => (
              <div key={parecer} className="flex justify-between items-center p-2.5 bg-slate-50 rounded-xl">
                <span className="font-semibold text-slate-700 text-xs truncate pr-2">{parecer}</span>
                <span className="bg-amber-100 text-amber-800 font-bold px-2.5 py-1 rounded-lg text-xs shrink-0">
                  {count}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Marcas */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-9 h-9 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
              <Tag className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-800">Principais Marcas</h3>
          </div>
          <div className="space-y-2.5">
            {topMarcas.map(([marca, count]) => (
              <div key={marca} className="flex justify-between items-center p-2.5 bg-slate-50 rounded-xl">
                <span className="font-semibold text-slate-700 text-xs truncate pr-2">{marca}</span>
                <span className="bg-emerald-100 text-emerald-800 font-bold px-2.5 py-1 rounded-lg text-xs shrink-0">
                  {count}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
