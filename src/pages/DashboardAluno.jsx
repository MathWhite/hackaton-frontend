import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '@mdi/react'  ;
import { mdiMagnify } from '@mdi/js';
import Navbar from '../components/Navbar';
import AtividadeCard from '../components/AtividadeCard';
import { atividadeService } from '../services/atividadeService';
import { respostaService } from '../services/respostaService';
import { useAuth } from '../contexts/AuthContext';

export default function DashboardAluno() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [atividades, setAtividades] = useState([]);
  const [atividadesEmAndamento, setAtividadesEmAndamento] = useState([]);
  const [atividadesFinalizadas, setAtividadesFinalizadas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtros, setFiltros] = useState({
    busca: '',
  });

  useEffect(() => {
    if (user) {
      carregarAtividades();
    }
  }, [filtros, user]);

  const carregarAtividades = async () => {
    try {
      setLoading(true);
      setError('');
      
      if (!user) {
        setLoading(false);
        return;
      }
      
      const response = await atividadeService.listar({});
      console.log('Resposta da API (Aluno):', response);
      // Garantir que sempre tenhamos um array
      let data = Array.isArray(response) ? response : (response.data || response.atividades || []);
      // Normalizar IDs: garantir que todas atividades tenham _id
      data = data.map(atividade => ({
        ...atividade,
        _id: atividade._id || atividade.id
      })).filter(a => a._id); // Remover atividades sem ID
      
      // Filtrar apenas atividades públicas
      data = data.filter(a => a.isPublica);
      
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
      
      console.log('Atividades públicas:', data);
      setAtividades(data);
      
      // Buscar respostas do aluno para cada atividade
      await separarAtividadesPorStatus(data);
    } catch (err) {
      setError('Erro ao carregar atividades');
      console.error('Erro ao carregar:', err);
    } finally {
      setLoading(false);
    }
  };

  const separarAtividadesPorStatus = async (atividades) => {
    const emAndamento = [];
    const finalizadas = [];

    for (const atividade of atividades) {
      try {
        const atividadeId = atividade._id || atividade.id;
        const response = await respostaService.buscarPorQuery(atividadeId);
        
        let enviado = false;
        
        // Processar resposta para encontrar se foi enviada
        if (response && response.respostas && Array.isArray(response.respostas)) {
          // Novo formato: array de respostas com alunoId
          const alunoId = user._id || user.id || user.userId;
          const minhaResposta = response.respostas.find(r => 
            r.alunoId === alunoId || r.alunoId === alunoId?.toString()
          );
          enviado = minhaResposta?.enviado || false;
        }
        
        if (enviado) {
          finalizadas.push(atividade);
        } else {
          emAndamento.push(atividade);
        }
      } catch (err) {
        // Se não há resposta, está em andamento
        console.log('Sem resposta para atividade:', atividade._id);
        emAndamento.push(atividade);
      }
    }
    
    setAtividadesEmAndamento(emAndamento);
    setAtividadesFinalizadas(finalizadas);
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
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Atividades Disponíveis</h1>
            <p className="text-gray-600 mt-1">
              Explore as atividades compartilhadas pelos professores
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-600 font-medium">Total de Atividades</p>
            <p className="text-4xl font-bold text-primary-600">{atividades.length}</p>
          </div>
        </div>

        {/* Filtros */}
        <div className="card mb-8">
          <div className="relative">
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
              className="input-field pl-10 w-full"
            />
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        {/* Loading */}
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
          <>
            {/* Seção Em Andamento */}
            <div className="mb-12">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Em Andamento</h2>
              {atividadesEmAndamento.length === 0 ? (
                <div className="text-center py-12 card">
                  <p className="text-gray-600">Nenhuma atividade em andamento</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {atividadesEmAndamento.map((atividade, index) => (
                    <AtividadeCard
                      key={atividade._id || atividade.id || `andamento-${index}`}
                      atividade={atividade}
                      onClick={handleVerDetalhes}
                      isProfessor={false}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Seção Finalizadas */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Finalizadas</h2>
              {atividadesFinalizadas.length === 0 ? (
                <div className="text-center py-12 card">
                  <p className="text-gray-600">Nenhuma atividade finalizada</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {atividadesFinalizadas.map((atividade, index) => (
                    <AtividadeCard
                      key={atividade._id || atividade.id || `finalizada-${index}`}
                      atividade={atividade}
                      onClick={handleVerDetalhes}
                      isProfessor={false}
                    />
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
