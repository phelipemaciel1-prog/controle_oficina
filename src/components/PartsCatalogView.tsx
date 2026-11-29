import React, { useState } from 'react';
import { Search, Sparkles, Plus, X, Tag, Check, Trash2, AlertCircle } from 'lucide-react';

interface PartsCatalogViewProps {
  parts: string[];
  onAddPart: (partName: string) => void;
  onRemovePart: (partName: string) => void;
}

export const PartsCatalogView: React.FC<PartsCatalogViewProps> = ({
  parts,
  onAddPart,
  onRemovePart,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newPartName, setNewPartName] = useState('');
  const [newPartCategory, setNewPartCategory] = useState('Geral');
  const [errorMsg, setErrorMsg] = useState('');

  const filteredParts = parts.filter(p =>
    p.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreatePart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPartName.trim()) {
      setErrorMsg('Informe o nome da peça.');
      return;
    }
    const formatted = newPartName.trim().toUpperCase();
    if (parts.some(p => p.toUpperCase() === formatted)) {
      setErrorMsg('Esta peça já está cadastrada no catálogo!');
      return;
    }
    onAddPart(formatted);
    setNewPartName('');
    setErrorMsg('');
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner & Actions */}
      <div className="bg-gradient-to-r from-[#17324f] to-[#244870] rounded-2xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center space-x-2 text-amber-400 font-semibold text-xs sm:text-sm mb-2">
            <Sparkles className="w-4 h-4" />
            <span>Catálogo Oficial Ambev ({parts.length} Itens Cadastrados)</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight">Catálogo de Peças &amp; Checklist</h2>
          <p className="text-slate-200 text-xs sm:text-sm mt-1 max-w-2xl">
            Gerencie o catálogo oficial de peças e cadastre novos itens personalizados para seleção nas Ordens de Serviço.
          </p>
        </div>
        <button
          onClick={() => {
            setErrorMsg('');
            setIsModalOpen(true);
          }}
          className="bg-amber-500 hover:bg-amber-600 text-white px-5 py-3 rounded-xl font-bold text-sm flex items-center justify-center space-x-2 shadow-lg transition transform active:scale-95 shrink-0"
        >
          <Plus className="w-5 h-5" />
          <span>Cadastrar Nova Peça</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-3">
        <Search className="w-5 h-5 text-slate-400 ml-2 shrink-0" />
        <input
          type="text"
          placeholder="Buscar peça ou componente na lista oficial..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className="w-full bg-transparent border-none outline-none text-slate-700 font-medium placeholder-slate-400 text-sm"
        />
        {searchTerm && (
          <button
            onClick={() => setSearchTerm('')}
            className="text-xs font-bold text-slate-500 hover:text-slate-800 px-2 py-1 rounded bg-slate-100"
          >
            Limpar
          </button>
        )}
      </div>

      {/* Parts Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredParts.map((part, idx) => (
          <div
            key={`${part}-${idx}`}
            className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-start justify-between space-x-3 hover:border-amber-400 hover:shadow-md transition group"
          >
            <div className="flex items-start space-x-3 min-w-0 flex-1">
              <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center font-black text-xs shrink-0 mt-0.5">
                #{idx + 1}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-bold text-slate-800 uppercase tracking-tight break-words">
                  {part}
                </h4>
                <p className="text-xs text-slate-400 mt-1 flex items-center space-x-1">
                  <Tag className="w-3 h-3 text-slate-400" />
                  <span>Componente Oficial / Checklist</span>
                </p>
              </div>
            </div>
            <button
              onClick={() => onRemovePart(part)}
              className="p-1.5 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition opacity-70 group-hover:opacity-100 shrink-0"
              title="Remover peça do catálogo"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Modal Cadastrar Peça */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="bg-[#17324f] text-white px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold">Cadastrar Nova Peça</h3>
                <p className="text-xs text-amber-300">Adicione um novo item ao catálogo do checklist</p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-300 hover:text-white p-1 rounded-lg hover:bg-white/10 transition"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleCreatePart} className="p-6 space-y-4">
              {errorMsg && (
                <div className="flex items-center space-x-2 text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
                  Nome / Descrição da Peça
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: PLACA CONTROLADORA VN50..."
                  value={newPartName}
                  onChange={e => {
                    setNewPartName(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-800 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Categoria</label>
                <select
                  value={newPartCategory}
                  onChange={e => setNewPartCategory(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-800 focus:outline-none focus:border-amber-500"
                >
                  <option value="Geral">Componente Geral</option>
                  <option value="Refrigeração">Refrigeração &amp; Gás</option>
                  <option value="Elétrica">Elétrica &amp; Controladores</option>
                  <option value="Estética">Estética &amp; Adesivos</option>
                </select>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-100 transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-sm font-bold shadow-md transition transform active:scale-95 flex items-center space-x-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>Salvar Peça</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
