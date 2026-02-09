import { useState, useRef, useEffect } from 'react';
import Icon from '@mdi/react';
import { mdiDotsVertical, mdiPencil, mdiContentDuplicate, mdiDownload, mdiDelete, mdiLockOpen, mdiLock } from '@mdi/js';

export default function AtividadeCard({ atividade, onEdit, onDelete, onDuplicate, onExport, onClick, isProfessor }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const statusColors = {
    rascunho: 'bg-yellow-100 text-yellow-800',
    publicada: 'bg-green-100 text-green-800',
  };

  const tipoLabels = {
    avaliativa: 'Avaliação',
    pratica: 'Prática',
    leitura: 'Leitura',
    projeto: 'Projeto',
    diagnostica: 'Diagnóstica',
    revisao: 'Revisão',
  };

  const tipoColors = {
    avaliativa: 'bg-red-100 text-red-700',
    pratica: 'bg-green-100 text-green-700',
    leitura: 'bg-blue-100 text-blue-700',
    projeto: 'bg-purple-100 text-purple-700',
    diagnostica: 'bg-orange-100 text-orange-700',
    revisao: 'bg-cyan-100 text-cyan-700',
  };

  // Fechar menu ao clicar fora
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [menuOpen]);

  const handleCardClick = (e) => {
    // Não acionar onClick se clicar em botões ou no menu
    if (e.target.closest('button') || e.target.closest('.menu-dropdown')) return;
    if (onClick) onClick(atividade);
  };

  const handleExport = (e) => {
    e.stopPropagation();
    setMenuOpen(false);
    
    // Remover IDs para exportação
    const { _id, id, professorId, criadoEm, atualizadoEm, ...atividadeParaExportar } = atividade;
    
    // Remover _id dos materiaisApoio se existir
    if (atividadeParaExportar.materiaisApoio) {
      atividadeParaExportar.materiaisApoio = atividadeParaExportar.materiaisApoio.map(({ _id, ...material }) => material);
    }
    
    const dataStr = JSON.stringify(atividadeParaExportar, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `atividade-${atividade.titulo.replace(/\s+/g, '-').toLowerCase()}.json`;
    link.click();
    URL.revokeObjectURL(url);
    if (onExport) onExport(atividade);
  };

  const handleMenuAction = (action, callback) => (e) => {
    e.stopPropagation();
    setMenuOpen(false);
    if (callback) callback(atividade);
  };

  return (
    <div 
      className={`card hover:shadow-lg transition-shadow relative ${onClick ? 'cursor-pointer' : ''}`}
      onClick={handleCardClick}
    >
      {/* Menu Dropdown - Canto Superior Direito */}
      {isProfessor && (
        <div className="absolute top-4 right-4 menu-dropdown" ref={menuRef}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen(!menuOpen);
            }}
            className="p-1 hover:bg-gray-100 rounded-full transition-colors"
            aria-label="Menu de opções"
          >
            <Icon path={mdiDotsVertical} size={1} className="text-gray-600" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10">
              {onEdit && (
                <button
                  onClick={handleMenuAction('edit', onEdit)}
                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-3"
                >
                  <Icon path={mdiPencil} size={0.8} className="text-primary-600" />
                  Editar
                </button>
              )}
              {onDuplicate && (
                <button
                  onClick={handleMenuAction('duplicate', onDuplicate)}
                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-3"
                >
                  <Icon path={mdiContentDuplicate} size={0.8} className="text-blue-600" />
                  Duplicar
                </button>
              )}
              <button
                onClick={handleExport}
                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-3"
              >
                <Icon path={mdiDownload} size={0.8} className="text-gray-600" />
                Exportar
              </button>
              {onDelete && (
                <>
                  <div className="border-t border-gray-200 my-1"></div>
                  <button
                    onClick={handleMenuAction('delete', onDelete)}
                    className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-3"
                  >
                    <Icon path={mdiDelete} size={0.8} className="text-red-600" />
                    Excluir
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      )}

      <div className="flex justify-between items-start mb-3 pr-8">
        <h3 className="text-xl font-semibold text-gray-900">{atividade.titulo}</h3>
        <div className="flex flex-col gap-2">
          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${statusColors[atividade.status] || 'bg-gray-100 text-gray-800'}`}>
            {atividade.status}
          </span>
          <span className={`px-2 py-1 rounded-full text-xs font-semibold flex items-center gap-1 ${
            atividade.finalizado ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
          }`}>
            <Icon path={atividade.finalizado ? mdiLock : mdiLockOpen} size={0.5} />
            {atividade.finalizado ? 'Fechada' : 'Aberta'}
          </span>
        </div>
      </div>

      <p className="text-gray-600 mb-4 line-clamp-2">{atividade.descricao}</p>

      <div className="flex flex-wrap gap-2 mb-4">
        {atividade.tipo && (
          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${tipoColors[atividade.tipo] || 'bg-gray-100 text-gray-700'}`}>
            {tipoLabels[atividade.tipo] || atividade.tipo}
          </span>
        )}
        <span className="bg-primary-100 text-primary-700 px-3 py-1 rounded-full text-sm">
          {atividade.disciplina}
        </span>
        <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm">
          {atividade.serie}
        </span>
        {atividade.isPublica && (
          <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">
            Pública
          </span>
        )}
      </div>

      {atividade.objetivo && (
        <p className="text-sm text-gray-500 mb-4">
          <strong>Objetivo:</strong> {atividade.objetivo}
        </p>
      )}
    </div>
  );
}
