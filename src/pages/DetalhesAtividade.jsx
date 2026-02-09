import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Icon from '@mdi/react';
import { 
  mdiArrowLeft, 
  mdiLock, 
  mdiLockOpen,
  mdiContentSave, 
  mdiCheckCircle, 
  mdiFileDocument, 
  mdiVideo, 
  mdiLink, 
  mdiPaperclip,
  mdiDownload,
  mdiAccountPlus,
  mdiDelete,
  mdiAccountGroup
} from '@mdi/js';
import Navbar from '../components/Navbar';
import { atividadeService } from '../services/atividadeService';
import { respostaService } from '../services/respostaService';
import { inscricaoService } from '../services/inscricaoService';
import { useAuth } from '../contexts/AuthContext';

export default function DetalhesAtividade() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isProfessor, user } = useAuth();
  const [atividade, setAtividade] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [abaAtiva, setAbaAtiva] = useState('atividade'); // 'atividade', 'detalhes', 'entregas' ou 'inscricoes'
  const [respostas, setRespostas] = useState({}); // Armazena respostas do usuário
  const [enviando, setEnviando] = useState(false);
  const [mensagemSucesso, setMensagemSucesso] = useState('');
  const [mostrarConfirmacao, setMostrarConfirmacao] = useState(false);
  const [respostaEnviada, setRespostaEnviada] = useState(false); // Controla se o aluno já enviou
  
  // Estados para inscrições
  const [inscricoes, setInscricoes] = useState([]);
  const [loadingInscricoes, setLoadingInscricoes] = useState(false);
  const [emailsParaAdicionar, setEmailsParaAdicionar] = useState('');
  const [alternandoStatus, setAlternandoStatus] = useState(false);

  // Mock de entregas (substituir por chamada real à API quando implementada)
  const [entregas] = useState([
    {
      id: 1,
      aluno: { nome: 'João Silva', matricula: '2024001' },
      dataEntrega: '2024-02-05',
      status: 'entregue',
      nota: null,
      comentario: '',
    },
    {
      id: 2,
      aluno: { nome: 'Maria Santos', matricula: '2024002' },
      dataEntrega: '2024-02-06',
      status: 'entregue',
      nota: 9.5,
      comentario: 'Excelente trabalho!',
    },
    {
      id: 3,
      aluno: { nome: 'Pedro Costa', matricula: '2024003' },
      dataEntrega: null,
      status: 'pendente',
      nota: null,
      comentario: '',
    },
  ]);

  useEffect(() => {
    carregarAtividade();
  }, [id]);

  const carregarAtividade = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await atividadeService.buscarPorId(id);
      console.log('Resposta da API (detalhes):', response);
      
      // Extrair atividade corretamente (pode vir como response.atividade ou response diretamente)
      let atividadeData = response.atividade || response;
      
      // Normalizar ID
      atividadeData = {
        ...atividadeData,
        _id: atividadeData._id || atividadeData.id
      };
      
      console.log('Atividade processada:', atividadeData);
      setAtividade(atividadeData);
      
      // Carregar respostas salvas (progresso)
      await carregarRespostasSalvas(atividadeData._id || atividadeData.id);
    } catch (err) {
      console.error('Erro ao carregar atividade:', err);
      setError('Erro ao carregar atividade');
    } finally {
      setLoading(false);
    }
  };

  const carregarRespostasSalvas = async (atividadeId) => {
    try {
      console.log('Carregando respostas salvas para atividade:', atividadeId);
      const response = await respostaService.buscarPorQuery(atividadeId);
      console.log('Respostas salvas da API:', response);
      
      // A API pode retornar um array de respostas ou um objeto com a propriedade respostas
      let respostasSalvas = [];
      let enviado = false;
      
      if (Array.isArray(response)) {
        // Se for array direto, pegar o primeiro item (resposta do aluno)
        if (response.length > 0 && response[0].respostas) {
          respostasSalvas = response[0].respostas;
        }
      } else if (response.resposta && response.resposta.respostas) {
        // Se vier como objeto com propriedade resposta
        respostasSalvas = response.resposta.respostas;
      } else if (response.respostas) {
        // Se vier direto com propriedade respostas (novo formato)
        // response.respostas é um array de objetos { alunoId, enviado, resposta: [...] }
        // Precisamos pegar a resposta do aluno atual
        const minhaResposta = response.respostas.find(r => r.alunoId); // Por enquanto pega a primeira
        if (minhaResposta) {
          respostasSalvas = minhaResposta.resposta || [];
          enviado = minhaResposta.enviado || false;
        }
      }
      
      console.log('Respostas processadas:', respostasSalvas);
      console.log('Status enviado:', enviado);
      
      // Marcar se a resposta já foi enviada
      setRespostaEnviada(enviado);
      
      // Transformar array de respostas para objeto { perguntaId: resposta }
      if (Array.isArray(respostasSalvas) && respostasSalvas.length > 0) {
        const respostasObj = {};
        respostasSalvas.forEach(item => {
          if (item.perguntaId && item.resposta) {
            respostasObj[item.perguntaId] = item.resposta;
          }
        });
        
        console.log('Respostas auto-preenchidas:', respostasObj);
        setRespostas(respostasObj);
        setMensagemSucesso('Progresso salvo carregado com sucesso!');
        
        // Limpar mensagem após 3 segundos
        setTimeout(() => {
          setMensagemSucesso('');
        }, 3000);
      }
    } catch (err) {
      // Não exibir erro se não houver respostas salvas (é esperado)
      console.log('Nenhuma resposta salva encontrada ou erro ao carregar:', err);
    }
  };

  const carregarInscricoes = async () => {
    if (!atividade || !isProfessor()) return;
    
    try {
      setLoadingInscricoes(true);
      const atividadeId = atividade._id || atividade.id;
      const response = await inscricaoService.listar(atividadeId);
      console.log('Inscrições:', response);
      const data = Array.isArray(response) ? response : (response.inscricoes || []);
      setInscricoes(data);
    } catch (err) {
      console.error('Erro ao carregar inscrições:', err);
      setError('Erro ao carregar inscrições');
    } finally {
      setLoadingInscricoes(false);
    }
  };

  const handleAdicionarInscricoes = async () => {
    if (!emailsParaAdicionar.trim()) {
      setError('Digite pelo menos um email');
      return;
    }

    try {
      setLoadingInscricoes(true);
      setError('');
      
      // Separar emails por vírgula ou espaço
      const emails = emailsParaAdicionar
        .split(/[,\s]+/)
        .map(e => e.trim())
        .filter(e => e);

      const atividadeId = atividade._id || atividade.id;
      await inscricaoService.criar(atividadeId, emails);
      
      setEmailsParaAdicionar('');
      setMensagemSucesso(`${emails.length} aluno(s) inscrito(s) com sucesso!`);
      setTimeout(() => setMensagemSucesso(''), 3000);
      
      await carregarInscricoes();
    } catch (err) {
      console.error('Erro ao adicionar inscrições:', err);
      setError(err.response?.data?.mensagem || 'Erro ao adicionar inscrições');
    } finally {
      setLoadingInscricoes(false);
    }
  };

  const handleRemoverInscricao = async (inscricaoId) => {
    if (!window.confirm('Tem certeza que deseja remover esta inscrição?')) return;

    try {
      setLoadingInscricoes(true);
      const atividadeId = atividade._id || atividade.id;
      await inscricaoService.remover(inscricaoId, atividadeId);
      
      setMensagemSucesso('Inscrição removida com sucesso!');
      setTimeout(() => setMensagemSucesso(''), 3000);
      
      await carregarInscricoes();
    } catch (err) {
      console.error('Erro ao remover inscrição:', err);
      setError(err.response?.data?.mensagem || 'Erro ao remover inscrição');
    } finally {
      setLoadingInscricoes(false);
    }
  };

  const handleAlternarStatusAtividade = async () => {
    try {
      setAlternandoStatus(true);
      const atividadeId = atividade._id || atividade.id;
      const novoStatus = !atividade.finalizado;
      
      await atividadeService.atualizar(atividadeId, {
        finalizado: novoStatus
      });
      
      setAtividade({
        ...atividade,
        finalizado: novoStatus
      });
      
      setMensagemSucesso(`Atividade ${novoStatus ? 'fechada' : 'aberta'} com sucesso!`);
      setTimeout(() => setMensagemSucesso(''), 3000);
    } catch (err) {
      console.error('Erro ao alternar status:', err);
      setError('Erro ao alternar status da atividade');
    } finally {
      setAlternandoStatus(false);
    }
  };

  useEffect(() => {
    if (atividade && abaAtiva === 'inscricoes' && isProfessor()) {
      carregarInscricoes();
    }
  }, [abaAtiva, atividade]);

  const tipoLabels = {
    avaliativa: 'Avaliação',
    pratica: 'Prática',
    leitura: 'Leitura',
    projeto: 'Projeto',
    diagnostica: 'Diagnóstica',
    revisao: 'Revisão',
  };

  const statusColors = {
    entregue: 'bg-green-100 text-green-800',
    pendente: 'bg-yellow-100 text-yellow-800',
    atrasado: 'bg-red-100 text-red-800',
  };

  const handleVoltar = () => {
    navigate('/dashboard');
  };

  const handleRespostaChange = (questaoId, resposta) => {
    setRespostas(prev => ({
      ...prev,
      [questaoId]: resposta
    }));
  };

  const handleSalvarRespostas = async () => {
    try {
      setEnviando(true);
      setError('');
      setMensagemSucesso('');

      // Verificar se já foi enviado (para alunos)
      if (!isProfessor() && respostaEnviada) {
        setError('Você já enviou esta atividade e não pode mais editá-la.');
        return;
      }

      // Verificar se a atividade já foi finalizada (para professores)
      if (isProfessor() && atividade.finalizado) {
        setError('Esta atividade já foi finalizada e não permite mais edição de respostas.');
        return;
      }

      // Transformar respostas do estado para o formato da API
      const respostasArray = Object.entries(respostas).map(([perguntaId, resposta]) => ({
        perguntaId,
        resposta
      }));

      if (respostasArray.length === 0) {
        setError('Por favor, responda pelo menos uma questão antes de salvar.');
        return;
      }

      // Obter alunoId do contexto de autenticação
      const alunoId = user?._id || user?.id || user?.userId;

      // Enviar respostas (sem finalizar a atividade, enviado: false)
      await respostaService.enviar(atividade._id || atividade.id, alunoId, respostasArray, false);

      setMensagemSucesso('Respostas salvas com sucesso! Você pode continuar editando.');
      
      // Limpar mensagem de sucesso após 5 segundos
      setTimeout(() => {
        setMensagemSucesso('');
      }, 5000);
    } catch (err) {
      console.error('Erro ao salvar respostas:', err);
      setError(err.response?.data?.mensagem || 'Erro ao salvar respostas. Tente novamente.');
    } finally {
      setEnviando(false);
    }
  };

  const handleEnviarRespostas = async () => {
    // Mostrar popup de confirmação para todos (professores e alunos)
    setMostrarConfirmacao(true);
  };

  const executarEnvioRespostas = async () => {
    try {
      setEnviando(true);
      setError('');
      setMensagemSucesso('');
      setMostrarConfirmacao(false);

      // Verificar se já foi enviado (para alunos)
      if (!isProfessor() && respostaEnviada) {
        setError('Você já enviou esta atividade e não pode mais editá-la.');
        return;
      }

      // Verificar se a atividade já foi finalizada (para professores)
      if (isProfessor() && atividade.finalizado) {
        setError('Esta atividade já foi finalizada e não permite mais edição de respostas.');
        return;
      }

      // Transformar respostas do estado para o formato da API
      const respostasArray = Object.entries(respostas).map(([perguntaId, resposta]) => ({
        perguntaId,
        resposta
      }));

      if (respostasArray.length === 0) {
        setError('Por favor, responda pelo menos uma questão antes de enviar.');
        return;
      }

      console.log('Enviando respostas:', respostasArray);

      // Obter alunoId do contexto de autenticação
      const alunoId = user?._id || user?.id || user?.userId;

      if (isProfessor()) {
        // Professor: marcar atividade como finalizada
        await respostaService.enviar(atividade._id || atividade.id, alunoId, respostasArray, false);
        
        const atividadeId = atividade._id || atividade.id;
        await atividadeService.atualizar(atividadeId, {
          finalizado: true
        });

        await carregarAtividade();
        setMensagemSucesso('Respostas enviadas com sucesso! A atividade foi finalizada.');
      } else {
        // Aluno: enviar com enviado: true
        await respostaService.enviar(atividade._id || atividade.id, alunoId, respostasArray, true);
        setRespostaEnviada(true);
        setMensagemSucesso('Respostas enviadas com sucesso!');
      }
      
      // Limpar mensagem de sucesso após 5 segundos
      setTimeout(() => {
        setMensagemSucesso('');
      }, 5000);
    } catch (err) {
      console.error('Erro ao enviar respostas:', err);
      setError(err.response?.data?.mensagem || 'Erro ao enviar respostas. Tente novamente.');
    } finally {
      setEnviando(false);
    }
  };

  const getLetraAlternativa = (index) => {
    return String.fromCharCode(97 + index); // a, b, c, d...
  };

  const handleExportar = () => {
    // Remover IDs para exportação (não incluir _id, id, professorId)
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
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <p className="text-gray-600">Carregando...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !atividade) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error || 'Atividade não encontrada'}
          </div>
          <button onClick={handleVoltar} className="btn-secondary mt-4">
            Voltar
          </button>
        </div>
      </div>
    );
  }

  const stats = {
    totalEntregas: entregas.filter(e => e.status === 'entregue').length,
    totalAlunos: entregas.length,
    mediaNota: entregas.filter(e => e.nota !== null).reduce((acc, e) => acc + e.nota, 0) / entregas.filter(e => e.nota !== null).length || 0,
    pendentes: entregas.filter(e => e.status === 'pendente').length,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-6">
          <button onClick={handleVoltar} className="text-primary-600 hover:text-primary-700 mb-4 flex items-center gap-2">
            <Icon path={mdiArrowLeft} size={0.8} /> Voltar
          </button>
          
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{atividade.titulo}</h1>
              <p className="text-gray-600 mt-1">{atividade.disciplina} - {atividade.serie}</p>
            </div>
            {isProfessor() && (
              <div className="flex gap-3">
                <button
                  onClick={handleAlternarStatusAtividade}
                  disabled={alternandoStatus}
                  className={`btn-${atividade.finalizado ? 'secondary' : 'primary'} flex items-center gap-2 disabled:opacity-50`}
                >
                  <Icon path={atividade.finalizado ? mdiLockOpen : mdiLock} size={0.8} />
                  {alternandoStatus ? 'Alterando...' : (atividade.finalizado ? 'Abrir Atividade' : 'Fechar Atividade')}
                </button>
                <button
                  onClick={handleExportar}
                  className="btn-secondary flex items-center gap-2"
                >
                  <Icon path={mdiDownload} size={0.8} />
                  Exportar
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Abas */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="-mb-px flex gap-8">
            <button
              onClick={() => setAbaAtiva('atividade')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                abaAtiva === 'atividade'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Atividade
            </button>
            <button
              onClick={() => setAbaAtiva('detalhes')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                abaAtiva === 'detalhes'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Detalhes da Atividade
            </button>
            {isProfessor() && (
              <>
                <button
                  onClick={() => setAbaAtiva('entregas')}
                  className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    abaAtiva === 'entregas'
                      ? 'border-primary-600 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  Entregas ({stats.totalEntregas}/{stats.totalAlunos})
                </button>
                <button
                  onClick={() => setAbaAtiva('inscricoes')}
                  className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors flex items-center gap-2 ${
                    abaAtiva === 'inscricoes'
                      ? 'border-primary-600 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon path={mdiAccountGroup} size={0.7} />
                  Inscrições ({inscricoes.length})
                </button>
              </>
            )}
          </nav>
        </div>

        {/* Conteúdo das Abas */}
        {abaAtiva === 'atividade' && (
          <div className="space-y-6">
            {/* Mensagem de Erro */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            {/* Mensagem de Sucesso */}
            {mensagemSucesso && (
              <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
                {mensagemSucesso}
              </div>
            )}

            {/* Alerta de Atividade Finalizada */}
            {((isProfessor() && atividade.finalizado) || (!isProfessor() && respostaEnviada)) && (
              <div className="card bg-yellow-50 border-l-4 border-yellow-600">
                <div className="flex items-start gap-3">
                  <Icon path={mdiLock} size={1.5} className="text-yellow-700 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-yellow-900 mb-1">
                      {isProfessor() ? 'Atividade Finalizada' : 'Atividade Enviada'}
                    </h3>
                    <p className="text-yellow-800">
                      Você já enviou suas respostas para esta atividade. Não é mais possível editar ou enviar novas respostas.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {atividade.conteudo && atividade.conteudo.length > 0 ? (
              <>
                {/* Informações da Atividade */}
                <div className="card bg-primary-50 border-l-4 border-primary-600">
                  <h2 className="text-lg font-semibold text-gray-900 mb-2">{atividade.titulo}</h2>
                  <p className="text-gray-700">{atividade.descricao}</p>
                  {atividade.objetivo && (
                    <p className="text-gray-600 mt-2">
                      <strong>Objetivo:</strong> {atividade.objetivo}
                    </p>
                  )}
                </div>

                {/* Questões */}
                <div className="space-y-6">
                  {atividade.conteudo.map((questao, index) => (
                    <div key={questao._id || index} className="card">
                      {/* Cabeçalho da Questão */}
                      <div className="flex items-start gap-3 mb-4">
                        <span className="flex-shrink-0 w-8 h-8 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold">
                          {index + 1}
                        </span>
                        <div className="flex-1">
                          <p className="text-lg text-gray-900 font-medium">{questao.pergunta}</p>
                          <span className="inline-block mt-2 px-3 py-1 bg-gray-100 text-gray-700 text-xs font-semibold rounded-full">
                            {questao.tipo === 'alternativa' ? 'Múltipla Escolha' : 'Dissertativa'}
                          </span>
                        </div>
                      </div>

                      {/* Questão Alternativa */}
                      {questao.tipo === 'alternativa' && questao.alternativas && questao.alternativas.length > 0 && (
                        <div className="space-y-3 mt-4">
                          {questao.alternativas.map((alternativa, altIndex) => (
                            <label
                              key={altIndex}
                              className={`flex items-start gap-3 p-4 border-2 rounded-lg transition-all ${
                                (isProfessor() && atividade.finalizado) || (!isProfessor() && respostaEnviada)
                                  ? 'cursor-not-allowed opacity-60'
                                  : 'cursor-pointer'
                              } ${
                                respostas[questao._id] === alternativa
                                  ? 'border-primary-600 bg-primary-50'
                                  : 'border-gray-200 hover:border-primary-300 hover:bg-gray-50'
                              }`}
                            >
                              <input
                                type="radio"
                                name={`questao-${questao._id || index}`}
                                value={alternativa}
                                checked={respostas[questao._id] === alternativa}
                                onChange={() => {
                                  const desabilitado = (isProfessor() && atividade.finalizado) || (!isProfessor() && respostaEnviada);
                                  if (!desabilitado) handleRespostaChange(questao._id, alternativa);
                                }}
                                disabled={(isProfessor() && atividade.finalizado) || (!isProfessor() && respostaEnviada)}
                                className="mt-1 h-4 w-4 text-primary-600 focus:ring-primary-500 disabled:opacity-50"
                              />
                              <span className="flex-1">
                                <span className="font-semibold text-gray-700 mr-2">{getLetraAlternativa(altIndex)})</span>
                                <span className="text-gray-900">{alternativa}</span>
                              </span>
                            </label>
                          ))}
                        </div>
                      )}

                      {/* Questão Dissertativa */}
                      {questao.tipo === 'dissertativa' && (
                        <div className="mt-4">
                          <textarea
                            value={respostas[questao._id] || ''}
                            onChange={(e) => {
                              const desabilitado = (isProfessor() && atividade.finalizado) || (!isProfessor() && respostaEnviada);
                              if (!desabilitado) handleRespostaChange(questao._id, e.target.value);
                            }}
                            placeholder={
                              (isProfessor() && atividade.finalizado) || (!isProfessor() && respostaEnviada)
                                ? "Atividade finalizada" 
                                : "Digite sua resposta aqui..."
                            }
                            rows={6}
                            disabled={(isProfessor() && atividade.finalizado) || (!isProfessor() && respostaEnviada)}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-primary-500 focus:ring-2 focus:ring-primary-200 transition-colors resize-none disabled:bg-gray-100 disabled:cursor-not-allowed"
                          />
                          <p className="text-sm text-gray-500 mt-2">
                            {(respostas[questao._id] || '').length} caracteres
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Botões de Ação */}
                {!((isProfessor() && atividade.finalizado) || (!isProfessor() && respostaEnviada)) && (
                  <div className="card bg-gray-50">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-gray-700 font-medium">
                          Questões respondidas: {Object.keys(respostas).length} de {atividade.conteudo.length}
                        </p>
                        <p className="text-sm text-gray-600 mt-1">
                          {isProfessor() 
                            ? 'Salve seu progresso ou envie para finalizar a atividade'
                            : 'Salve seu progresso ou envie suas respostas'}
                        </p>
                      </div>
                      <div className="flex gap-3">
                        <button
                          onClick={handleSalvarRespostas}
                          className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                          disabled={Object.keys(respostas).length === 0 || enviando}
                        >
                          <Icon path={mdiContentSave} size={0.8} />
                          {enviando ? 'Salvando...' : 'Salvar Respostas'}
                        </button>
                        <button
                          onClick={handleEnviarRespostas}
                          className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                          disabled={Object.keys(respostas).length === 0 || enviando}
                        >
                          <Icon path={mdiCheckCircle} size={0.8} />
                          {enviando ? 'Enviando...' : (isProfessor() ? 'Enviar e Finalizar' : 'Enviar')}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="card text-center py-12">
                <Icon path={mdiFileDocument} size={4} className="mx-auto text-gray-400 mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Nenhuma questão disponível
                </h3>
                <p className="text-gray-600">
                  Esta atividade ainda não possui conteúdo definido.
                </p>
              </div>
            )}
          </div>
        )}

        {abaAtiva === 'detalhes' && (
          <div className="space-y-6">
            {/* Card de Informações Gerais */}
            <div className="card">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Informações Gerais</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div>
                  <p className="text-sm text-gray-600 font-medium">Disciplina</p>
                  <p className="text-lg text-gray-900">{atividade.disciplina}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 font-medium">Série</p>
                  <p className="text-lg text-gray-900">{atividade.serie}</p>
                </div>
                {atividade.tipo && (
                  <div>
                    <p className="text-sm text-gray-600 font-medium">Tipo</p>
                    <p className="text-lg text-gray-900">{tipoLabels[atividade.tipo] || atividade.tipo}</p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                  <p className="text-sm text-gray-600 font-medium">Status</p>
                  <p className="text-lg text-gray-900 capitalize">{atividade.status}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 font-medium">Visibilidade</p>
                  <p className="text-lg text-gray-900">{atividade.isPublica ? 'Pública' : 'Privada'}</p>
                </div>
              </div>

              {atividade.criadoEm && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div>
                    <p className="text-sm text-gray-600 font-medium">Criado em</p>
                    <p className="text-lg text-gray-900">{new Date(atividade.criadoEm).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                  {atividade.atualizadoEm && (
                    <div>
                      <p className="text-sm text-gray-600 font-medium">Última atualização</p>
                      <p className="text-lg text-gray-900">{new Date(atividade.atualizadoEm).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                  )}
                </div>
              )}

              <div className="mb-4">
                <p className="text-sm text-gray-600 font-medium mb-2">Descrição</p>
                <p className="text-gray-900 whitespace-pre-wrap">{atividade.descricao}</p>
              </div>

              {atividade.objetivo && (
                <div className="mb-4">
                  <p className="text-sm text-gray-600 font-medium mb-2">Objetivo</p>
                  <p className="text-gray-900 whitespace-pre-wrap">{atividade.objetivo}</p>
                </div>
              )}

              {atividade.materiaisApoio && atividade.materiaisApoio.length > 0 && (
                <div>
                  <p className="text-sm text-gray-600 font-medium mb-2">Materiais de Apoio</p>
                  <div className="space-y-2">
                    {atividade.materiaisApoio.map((material, index) => (
                      <a
                        key={material._id || index}
                        href={material.conteudo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-primary-600 hover:text-primary-700 hover:underline"
                      >
                        {material.tipo === 'pdf' && <Icon path={mdiFileDocument} size={0.8} />}
                        {material.tipo === 'video' && <Icon path={mdiVideo} size={0.8} />}
                        {material.tipo === 'link' && <Icon path={mdiLink} size={0.8} />}
                        {!['pdf', 'video', 'link'].includes(material.tipo) && <Icon path={mdiPaperclip} size={0.8} />}
                        <span>{material.conteudo}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {abaAtiva === 'entregas' && (
          <div className="space-y-6">
            {/* Estatísticas */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="card bg-blue-50 border-l-4 border-blue-600">
                <p className="text-sm text-gray-600 font-medium">Total de Alunos</p>
                <p className="text-3xl font-bold text-blue-600">{stats.totalAlunos}</p>
              </div>
              <div className="card bg-green-50 border-l-4 border-green-600">
                <p className="text-sm text-gray-600 font-medium">Entregas</p>
                <p className="text-3xl font-bold text-green-600">{stats.totalEntregas}</p>
              </div>
              <div className="card bg-yellow-50 border-l-4 border-yellow-600">
                <p className="text-sm text-gray-600 font-medium">Pendentes</p>
                <p className="text-3xl font-bold text-yellow-600">{stats.pendentes}</p>
              </div>
              <div className="card bg-purple-50 border-l-4 border-purple-600">
                <p className="text-sm text-gray-600 font-medium">Média das Notas</p>
                <p className="text-3xl font-bold text-purple-600">
                  {stats.mediaNota > 0 ? stats.mediaNota.toFixed(1) : '-'}
                </p>
              </div>
            </div>

            {/* Lista de Entregas */}
            <div className="card">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Lista de Entregas</h2>
              
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Aluno
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Matrícula
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Data de Entrega
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Nota
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Ações
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {entregas.map((entrega) => (
                      <tr key={entrega.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{entrega.aluno.nome}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-500">{entrega.aluno.matricula}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {entrega.dataEntrega ? new Date(entrega.dataEntrega).toLocaleDateString('pt-BR') : '-'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColors[entrega.status]}`}>
                            {entrega.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {entrega.nota !== null ? entrega.nota.toFixed(1) : '-'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          {entrega.status === 'entregue' ? (
                            <button className="text-primary-600 hover:text-primary-900">
                              Avaliar
                            </button>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {entregas.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-gray-500">Nenhuma entrega registrada</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Aba de Inscrições */}
{abaAtiva === 'inscricoes' && isProfessor() && (
          <div className="space-y-6">
            {/* Formulário para Adicionar Inscrições */}
            <div className="card">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Adicionar Alunos</h2>
              <p className="text-sm text-gray-600 mb-4">
                Inscreva alunos nesta atividade informando seus emails (separados por vírgula ou espaço)
              </p>
              
              <div className="flex gap-3">
                <input
                  type="text"
                  value={emailsParaAdicionar}
                  onChange={(e) => setEmailsParaAdicionar(e.target.value)}
                  placeholder="email1@exemplo.com, email2@exemplo.com"
                  className="input-field flex-1"
                  disabled={loadingInscricoes}
                />
                <button
                  onClick={handleAdicionarInscricoes}
                  disabled={loadingInscricoes || !emailsParaAdicionar.trim()}
                  className="btn-primary flex items-center gap-2 disabled:opacity-50"
                >
                  <Icon path={mdiAccountPlus} size={0.8} />
                  {loadingInscricoes ? 'Adicionando...' : 'Adicionar'}
                </button>
              </div>
            </div>

            {/* Lista de Alunos Inscritos */}
            <div className="card">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Alunos Inscritos ({inscricoes.length})
              </h2>

              {loadingInscricoes && inscricoes.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-600">Carregando inscrições...</p>
                </div>
              ) : inscricoes.length === 0 ? (
                <div className="text-center py-8">
                  <Icon path={mdiAccountGroup} size={3} className="mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-600">Nenhum aluno inscrito ainda</p>
                  <p className="text-sm text-gray-500 mt-2">
                    Use o formulário acima para adicionar alunos
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Nome
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Email
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Data de Inscrição
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Ações
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {inscricoes.map((inscricao) => (
                        <tr key={inscricao._id || inscricao.id}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {inscricao.aluno?.nome || inscricao.alunoNome || 'N/A'}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-500">
                              {inscricao.aluno?.email || inscricao.alunoEmail || 'N/A'}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              {inscricao.criadoEm 
                                ? new Date(inscricao.criadoEm).toLocaleDateString('pt-BR')
                                : '-'}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <button
                              onClick={() => handleRemoverInscricao(inscricao._id || inscricao.id)}
                              disabled={loadingInscricoes}
                              className="text-red-600 hover:text-red-900 disabled:opacity-50"
                            >
                              <Icon path={mdiDelete} size={0.8} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Modal de Confirmação */}
      {mostrarConfirmacao && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Confirmar Envio</h3>
            <p className="text-gray-700 mb-6">
              {isProfessor() 
                ? 'Você não poderá mais editar suas respostas depois de enviado. Deseja continuar?'
                : 'Você não poderá mais editar suas respostas depois de enviado. Deseja continuar?'}
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setMostrarConfirmacao(false)}
                className="btn-secondary"
              >
                Não
              </button>
              <button
                onClick={executarEnvioRespostas}
                className="btn-primary"
              >
                Sim, Enviar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
