import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '@mdi/react';
import { mdiUpload, mdiPlus, mdiMagnify } from '@mdi/js';
import Navbar from '../components/Navbar';
import AtividadeCard from '../components/AtividadeCard';
import AtividadeModal from '../components/AtividadeModal';
import { atividadeService } from '../services/atividadeService';
import { useAuth } from '../contexts/AuthContext';

export default function DashboardProfessor() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [atividades, setAtividades] = useState([]);
  const [atividadesPublicas, setAtividadesPublicas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingPublicas, setLoadingPublicas] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [atividadeEditando, setAtividadeEditando] = useState(null);
  const [filtros, setFiltros] = useState({
    busca: '',
    status: '',
  });
  const [stats, setStats] = useState({
    total: 0,
    rascunhos: 0,
    publicadas: 0,
    publicas: 0,
  });

  useEffect(() => {
    if (user) {
      carregarAtividades();
      carregarAtividadesPublicas();
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      carregarAtividades();
    }
  }, [filtros]);

  const carregarAtividades = async () => {
    try {
      setLoading(true);
      setError('');
      
      if (!user) {
        setLoading(false);
        return;
      }
      
      // Buscar todas as atividades e filtrar no frontend pelo professorId
      const response = await atividadeService.listar({});
      console.log('Resposta da API:', response);
      
      // Garantir que sempre tenhamos um array
      let data = Array.isArray(response) ? response : (response.data || response.atividades || []);
      
      // Normalizar IDs: garantir que todas atividades tenham _id
      data = data.map(atividade => ({
        ...atividade,
        _id: atividade._id || atividade.id
      })).filter(a => a._id); // Remover atividades sem ID
      
      // Filtrar pelo professorId do usuário logado
      const professorId = user._id || user.id || user.userId;
      if (professorId) {
        data = data.filter(atividade => {
          const atividadeProfessorId = atividade.professorId || atividade.professor;
          return atividadeProfessorId === professorId || atividadeProfessorId === professorId.toString();
        });
      }
      
      // Filtrar por status se especificado
      if (filtros.status) {
        data = data.filter(atividade => atividade.status === filtros.status);
      }
      
      // Filtrar por busca no frontend
      if (filtros.busca) {
        const termoBusca = filtros.busca.toLowerCase();
        data = data.filter(atividade => 
          atividade.titulo?.toLowerCase().includes(termoBusca) ||
          atividade.descricao?.toLowerCase().includes(termoBusca) ||
          atividade.disciplina?.toLowerCase().includes(termoBusca) ||
          atividade.serie?.toLowerCase().includes(termoBusca) ||
          atividade.objetivo?.toLowerCase().includes(termoBusca)
        );
      }
      
      console.log('Atividades processadas:', data);
      setAtividades(data);
      calcularStats(data);
    } catch (err) {
      setError('Erro ao carregar atividades');
      console.error('Erro ao carregar:', err);
    } finally {
      setLoading(false);
    }
  };

  const carregarAtividadesPublicas = async () => {
    try {
      setLoadingPublicas(true);
      
      if (!user) {
        setLoadingPublicas(false);
        return;
      }
      
      // Buscar todas as atividades da API
      const response = await atividadeService.listar({});
      console.log('Resposta da API (Públicas):', response);
      
      let data = Array.isArray(response) ? response : (response.data || response.atividades || []);
      
      data = data.map(atividade => ({
        ...atividade,
        _id: atividade._id || atividade.id
      })).filter(a => a._id);
      
      console.log('Todas atividades antes do filtro:', data);
      
      // Filtrar apenas atividades públicas
      data = data.filter(atividade => atividade.isPublica === true);
      console.log('Atividades públicas (isPublica=true):', data);
      
      // Filtrar para excluir as atividades do professor atual
      const professorId = user._id || user.id || user.userId;
      console.log('ID do professor logado:', professorId);
      
      if (professorId) {
        data = data.filter(atividade => {
          const atividadeProfessorId = atividade.professorId || atividade.professor;
          console.log('Comparando:', atividadeProfessorId, '!==', professorId);
          return atividadeProfessorId !== professorId && atividadeProfessorId !== professorId.toString();
        });
      }
      
      console.log('Atividades públicas de outros professores:', data);
      setAtividadesPublicas(data);
    } catch (err) {
      console.error('Erro ao carregar atividades públicas:', err);
    } finally {
      setLoadingPublicas(false);
    }
  };

  const calcularStats = (atividadesData) => {
    // Garantir que temos um array
    const ativs = Array.isArray(atividadesData) ? atividadesData : [];
    setStats({
      total: ativs.length,
      rascunhos: ativs.filter(a => a.status === 'rascunho').length,
      publicadas: ativs.filter(a => a.status === 'publicada').length,
      publicas: ativs.filter(a => a.isPublica).length,
    });
  };

  const handleSalvarAtividade = async (dados) => {
    try {
      // Verificar se é edição (tem ID válido) ou criação
      const id = atividadeEditando?._id || atividadeEditando?.id;
      
      if (id && id !== null && id !== undefined) {
        // Atualizar atividade existente
        console.log('Atualizando atividade ID:', id);
        await atividadeService.atualizar(id, dados);
      } else {
        // Criar nova atividade
        console.log('Criando nova atividade');
        await atividadeService.criar(dados);
      }
      setModalOpen(false);
      setAtividadeEditando(null);
      carregarAtividades();
    } catch (err) {
      console.error('Erro ao salvar:', err);
      setError(err.response?.data?.mensagem || err.message || 'Erro ao salvar atividade');
    }
  };

  const handleEditarAtividade = (atividade) => {
    console.log('Editando atividade:', atividade);
    if (!atividade._id && !atividade.id) {
      console.error('Atividade sem ID:', atividade);
      setError('Erro: Atividade sem identificador');
      return;
    }
    setAtividadeEditando(atividade);
    setModalOpen(true);
  };

  const handleDeletarAtividade = async (atividade) => {
    console.log('Deletando atividade:', atividade);
    const id = atividade._id || atividade.id;
    if (!id) {
      console.error('Atividade sem ID:', atividade);
      setError('Erro: Atividade sem identificador');
      return;
    }
    if (window.confirm(`Tem certeza que deseja excluir "${atividade.titulo}"?`)) {
      try {
        await atividadeService.deletar(id);
        carregarAtividades();
      } catch (err) {
        console.error('Erro ao deletar:', err);
        setError(err.response?.data?.mensagem || 'Erro ao deletar atividade');
      }
    }
  };

  const handleDuplicarAtividade = async (atividade) => {
    console.log('Duplicando atividade:', atividade);
    const id = atividade._id || atividade.id;
    if (!id) {
      console.error('Atividade sem ID:', atividade);
      setError('Erro: Atividade sem identificador');
      return;
    }
    try {
      await atividadeService.duplicar(id);
      carregarAtividades();
    } catch (err) {
      console.error('Erro ao duplicar:', err);
      setError(err.response?.data?.mensagem || 'Erro ao duplicar atividade');
    }
  };

  const handleNovaAtividade = () => {
    setAtividadeEditando(null);
    setModalOpen(true);
  };

  const handleImportar = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      
      try {
        const text = await file.text();
        const atividadeImportada = JSON.parse(text);
        
        // Remover campos que não devem ser importados
        const { _id, id, professorId, criadoEm, atualizadoEm, ...dados } = atividadeImportada;
        
        // Abrir modal com dados importados (sem ID para forçar criação)
        setAtividadeEditando(dados);
        setModalOpen(true);
      } catch (err) {
        console.error('Erro ao importar:', err);
        setError('Erro ao importar arquivo JSON. Verifique o formato.');
      }
    };
    input.click();
  };

  const handleFiltroChange = (e) => {
    setFiltros({
      ...filtros,
      [e.target.name]: e.target.value,
    });
  };

  const limparFiltros = () => {
    setFiltros({
      busca: '',
      status: '',
    });
  };

  const handleVerDetalhes = (atividade) => {
    const id = atividade._id || atividade.id;
    if (id) {
      navigate(`/atividade/${id}`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Minhas Atividades</h1>
            <p className="text-gray-600 mt-1">Gerencie suas atividades pedagógicas</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleImportar}
              className="btn-secondary flex items-center gap-2"
            >
              <Icon path={mdiUpload} size={0.8} />
              Importar Atividade
            </button>
            <button
              onClick={handleNovaAtividade}
              className="btn-primary flex items-center gap-2"
            >
              <Icon path={mdiPlus} size={0.8} />
              Nova Atividade
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="card bg-primary-50 border-l-4 border-primary-600">
            <p className="text-sm text-gray-600 font-medium">Total</p>
            <p className="text-3xl font-bold text-primary-600">{stats.total}</p>
          </div>
          <div className="card bg-yellow-50 border-l-4 border-yellow-600">
            <p className="text-sm text-gray-600 font-medium">Rascunhos</p>
            <p className="text-3xl font-bold text-yellow-600">{stats.rascunhos}</p>
          </div>
          <div className="card bg-green-50 border-l-4 border-green-600">
            <p className="text-sm text-gray-600 font-medium">Publicadas</p>
            <p className="text-3xl font-bold text-green-600">{stats.publicadas}</p>
          </div>
          <div className="card bg-blue-50 border-l-4 border-blue-600">
            <p className="text-sm text-gray-600 font-medium">Públicas</p>
            <p className="text-3xl font-bold text-blue-600">{stats.publicas}</p>
          </div>
        </div>

        {/* Filtros */}
        <div className="card mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 relative">
              <Icon 
                path={mdiMagnify} 
                size={1} 
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                name="busca"
                value={filtros.busca}
                onChange={handleFiltroChange}
                placeholder="Pesquisar por título, descrição, disciplina, série..."
                className="input-field pl-10"
              />
            </div>
            <select
              name="status"
              value={filtros.status}
              onChange={handleFiltroChange}
              className="input-field"
            >
              <option value="">Todos os status</option>
              <option value="rascunho">Rascunho</option>
              <option value="publicada">Publicada</option>
            </select>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        {/* Minhas Atividades */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Minhas Atividades</h2>
          {loading ? (
            <div className="text-center py-12">
              <p className="text-gray-600">Carregando...</p>
            </div>
          ) : atividades.length === 0 ? (
            <div className="text-center py-12 card">
              <p className="text-gray-600 text-lg">Nenhuma atividade encontrada</p>
              <p className="text-gray-500 mt-2">Clique em "Nova Atividade" para começar</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {atividades.map((atividade, index) => (
                <AtividadeCard
                  key={atividade._id || atividade.id || `atividade-${index}`}
                  atividade={atividade}
                  onEdit={handleEditarAtividade}
                  onDelete={handleDeletarAtividade}
                  onDuplicate={handleDuplicarAtividade}
                  onClick={handleVerDetalhes}
                  isProfessor={true}
                />
              ))}
            </div>
          )}
        </div>

        {/* Atividades Públicas */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Atividades Públicas</h2>
          <p className="text-gray-600 mb-6">Atividades compartilhadas por outros professores</p>
          {loadingPublicas ? (
            <div className="text-center py-12">
              <p className="text-gray-600">Carregando...</p>
            </div>
          ) : atividadesPublicas.length === 0 ? (
            <div className="text-center py-12 card">
              <p className="text-gray-600 text-lg">Nenhuma atividade pública disponível</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {atividadesPublicas.map((atividade, index) => (
                <AtividadeCard
                  key={atividade._id || atividade.id || `publica-${index}`}
                  atividade={atividade}
                  onClick={handleVerDetalhes}
                  isProfessor={false}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      <AtividadeModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setAtividadeEditando(null);
        }}
        onSave={handleSalvarAtividade}
        atividade={atividadeEditando}
      />
    </div>
  );
}
