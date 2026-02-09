import { useState, useEffect } from 'react';
import Icon from '@mdi/react';
import { mdiClose } from '@mdi/js';
import Navbar from '../components/Navbar';
import AtividadeCard from '../components/AtividadeCard';
import { atividadeService } from '../services/atividadeService';

export default function DashboardAluno() {
  const [atividades, setAtividades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtros, setFiltros] = useState({
    disciplina: '',
    serie: '',
  });
  const [atividadeSelecionada, setAtividadeSelecionada] = useState(null);

  useEffect(() => {
    carregarAtividades();
  }, [filtros]);

  const carregarAtividades = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await atividadeService.listar(filtros);
      console.log('Resposta da API (Aluno):', response);
      // Garantir que sempre tenhamos um array
      let data = Array.isArray(response) ? response : (response.data || response.atividades || []);
      // Normalizar IDs: garantir que todas atividades tenham _id
      data = data.map(atividade => ({
        ...atividade,
        _id: atividade._id || atividade.id
      })).filter(a => a._id); // Remover atividades sem ID
      // Filtrar apenas atividades públicas
      const atividadesPublicas = data.filter(a => a.isPublica);
      console.log('Atividades públicas:', atividadesPublicas);
      setAtividades(atividadesPublicas);
    } catch (err) {
      setError('Erro ao carregar atividades');
      console.error('Erro ao carregar:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFiltroChange = (e) => {
    setFiltros({
      ...filtros,
      [e.target.name]: e.target.value,
    });
  };

  const limparFiltros = () => {
    setFiltros({
      disciplina: '',
      serie: '',
    });
  };

  const handleVerDetalhes = (atividade) => {
    setAtividadeSelecionada(atividade);
  };

  const disciplinas = [...new Set(atividades.map(a => a.disciplina))];
  const series = [...new Set(atividades.map(a => a.serie))];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Atividades Disponíveis</h1>
          <p className="text-gray-600 mt-1">
            Explore as atividades compartilhadas pelos professores
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="card bg-primary-50 border-l-4 border-primary-600">
            <p className="text-sm text-gray-600 font-medium">Total de Atividades</p>
            <p className="text-3xl font-bold text-primary-600">{atividades.length}</p>
          </div>
          <div className="card bg-blue-50 border-l-4 border-blue-600">
            <p className="text-sm text-gray-600 font-medium">Disciplinas</p>
            <p className="text-3xl font-bold text-blue-600">{disciplinas.length}</p>
          </div>
          <div className="card bg-green-50 border-l-4 border-green-600">
            <p className="text-sm text-gray-600 font-medium">Séries</p>
            <p className="text-3xl font-bold text-green-600">{series.length}</p>
          </div>
        </div>

        {/* Filtros */}
        <div className="card mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Filtros</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              type="text"
              name="disciplina"
              value={filtros.disciplina}
              onChange={handleFiltroChange}
              placeholder="Filtrar por disciplina"
              className="input-field"
            />
            <input
              type="text"
              name="serie"
              value={filtros.serie}
              onChange={handleFiltroChange}
              placeholder="Filtrar por série"
              className="input-field"
            />
            <button
              onClick={limparFiltros}
              className="btn-secondary"
            >
              Limpar Filtros
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        {/* Lista de Atividades */}
        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-600">Carregando...</p>
          </div>
        ) : atividades.length === 0 ? (
          <div className="text-center py-12 card">
            <p className="text-gray-600 text-lg">Nenhuma atividade disponível</p>
            <p className="text-gray-500 mt-2">
              Aguarde enquanto os professores compartilham atividades
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {atividades.map((atividade, index) => (
              <div key={atividade._id || atividade.id || `atividade-${index}`} onClick={() => handleVerDetalhes(atividade)}>
                <AtividadeCard
                  atividade={atividade}
                  isProfessor={false}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal de Detalhes */}
      {atividadeSelecionada && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <h2 className="text-3xl font-bold text-gray-900">
                  {atividadeSelecionada.titulo}
                </h2>
                <button
                  onClick={() => setAtividadeSelecionada(null)}
                  className="text-gray-500 hover:text-gray-700 p-1 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <Icon path={mdiClose} size={1} />
                </button>
              </div>

              <div className="space-y-6">
                <div className="flex flex-wrap gap-2">
                  <span className="bg-primary-100 text-primary-700 px-3 py-1 rounded-full text-sm font-semibold">
                    {atividadeSelecionada.disciplina}
                  </span>
                  <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm font-semibold">
                    {atividadeSelecionada.serie}
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Descrição</h3>
                  <p className="text-gray-700 whitespace-pre-wrap">
                    {atividadeSelecionada.descricao}
                  </p>
                </div>

                {atividadeSelecionada.objetivo && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Objetivo</h3>
                    <p className="text-gray-700 whitespace-pre-wrap">
                      {atividadeSelecionada.objetivo}
                    </p>
                  </div>
                )}

                <div className="pt-4 border-t border-gray-200">
                  <button
                    onClick={() => setAtividadeSelecionada(null)}
                    className="w-full btn-primary"
                  >
                    Fechar
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
