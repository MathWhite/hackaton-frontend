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
  mdiAccountGroup,
  mdiClipboardTextOutline,
  mdiInformationOutline,
  mdiTrayArrowUp,
  mdiEye
} from '@mdi/js';
import Navbar from '../components/Navbar';
import { atividadeService } from '../services/atividadeService';
import { respostaService } from '../services/respostaService';
import { inscricaoService } from '../services/inscricaoService';
import { usuarioService } from '../services/usuarioService';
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

  // Estados para entregas
  const [entregas, setEntregas] = useState([]);
  const [loadingEntregas, setLoadingEntregas] = useState(false);
  const [usuarios, setUsuarios] = useState([]);
  
  // Estado para modal de avaliação
  const [modalAvaliacaoAberto, setModalAvaliacaoAberto] = useState(false);
  const [respostasAvaliar, setRespostasAvaliar] = useState(null);
  const [alunoAvaliar, setAlunoAvaliar] = useState(null);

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
      
      // Buscar inscrições e usuários em paralelo
      const [response, todosUsuarios] = await Promise.all([
        inscricaoService.listar(atividadeId),
        usuarioService.buscarTodos()
      ]);
      
      console.log('Inscrições (raw):', response);
      console.log('Usuários disponíveis:', todosUsuarios);
      
      const inscricoesData = Array.isArray(response) ? response : (response.inscricoes || []);
      
      // Enriquecer inscrições com dados dos usuários
      const inscricoesEnriquecidas = inscricoesData.map(inscricao => {
        // Buscar usuário pelo EMAIL (não pelo ID, pois inscricao só tem alunoEmail)
        const alunoEmail = inscricao.alunoEmail;
        const usuario = todosUsuarios.find(u => u.email === alunoEmail);
        
        console.log(`Inscricao email: ${alunoEmail}, Usuario encontrado:`, usuario);
        
        return {
          ...inscricao,
          alunoId: usuario?.id || usuario?._id, // Adicionar o alunoId que estava faltando
          aluno: usuario ? {
            _id: usuario._id || usuario.id,
            id: usuario.id || usuario._id,
            nome: usuario.nome,
            email: usuario.email
          } : null,
          alunoNome: usuario?.nome,
          alunoEmail: inscricao.alunoEmail,
          criadoEm: inscricao.inscritoEm || inscricao.criadoEm
        };
      });
      
      console.log('Inscrições enriquecidas:', inscricoesEnriquecidas);
      setInscricoes(inscricoesEnriquecidas);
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
    if (atividade && isProfessor()) {
      if (abaAtiva === 'inscricoes') {
        carregarInscricoes();
      } else if (abaAtiva === 'entregas') {
        carregarEntregas();
      }
    }
  }, [abaAtiva, atividade]);

  const carregarEntregas = async () => {
    if (!atividade || !isProfessor()) return;
    
    try {
      setLoadingEntregas(true);
      setError('');
      
      const atividadeId = atividade._id || atividade.id;
      
      // 1. Buscar todos os dados necessários em paralelo
      const [todosUsuarios, responseInscricoes, atividadeCompleta] = await Promise.all([
        usuarioService.buscarTodos(),
        inscricaoService.listar(atividadeId),
        atividadeService.buscarPorId(atividadeId)
      ]);
      
      setUsuarios(todosUsuarios);
      console.log('Usuários para entregas:', todosUsuarios);
      
      const inscricoesData = Array.isArray(responseInscricoes) ? responseInscricoes : (responseInscricoes.inscricoes || []);
      console.log('Inscrições para entregas:', inscricoesData);
      
      const atividadeData = atividadeCompleta.atividade || atividadeCompleta;
      const respostasArray = atividadeData.respostas || [];
      console.log('Respostas da atividade:', respostasArray);
      
      // 2. Montar array de entregas
      const entregasProcessadas = inscricoesData.map(inscricao => {
        // Buscar usuário pelo EMAIL (não ID, pois inscricao só tem alunoEmail)
        const alunoEmail = inscricao.alunoEmail;
        const usuario = todosUsuarios.find(u => u.email === alunoEmail);
        const alunoId = usuario?.id || usuario?._id;
        
        console.log(`\n===== Processando Inscrição =====`);
        console.log(`Email: ${alunoEmail}`);
        console.log(`Usuario encontrado:`, usuario);
        console.log(`AlunoId extraído: ${alunoId}`);
        console.log(`Tipo de alunoId: ${typeof alunoId}`);
        
        // Buscar respostas deste aluno usando o ID obtido do usuário
        // Converter ambos para string para garantir comparação correta
        const alunoIdStr = String(alunoId);
        const respostasAluno = respostasArray.filter(r => {
          const rAlunoIdStr = String(r.alunoId);
          const match = rAlunoIdStr === alunoIdStr;
          console.log(`  Comparando resposta alunoId: ${rAlunoIdStr} === ${alunoIdStr} ? ${match}`);
          return match;
        });
        
        console.log(`Total de respostas encontradas para ${alunoId}:`, respostasAluno.length);
        console.log(`Respostas:`, respostasAluno);
        
        // Determinar status
        let status = 'não iniciado';
        let dataEntrega = null;
        
        if (respostasAluno.length > 0) {
          // Verificar se alguma resposta foi enviada
          const temEnviado = respostasAluno.some(r => r.enviado === true);
          console.log(`  Tem enviado: ${temEnviado}`);
          
          if (temEnviado) {
            status = 'entregue';
            // Pegar a data da última atualização de uma resposta enviada
            const respostasEnviadas = respostasAluno.filter(r => r.enviado === true);
            const ultimaResposta = respostasEnviadas.sort((a, b) => 
              new Date(b.atualizadoEm) - new Date(a.atualizadoEm)
            )[0];
            dataEntrega = ultimaResposta?.atualizadoEm;
          } else {
            status = 'pendente';
          }
        }
        
        console.log(`  Status final: ${status}`);
        console.log(`===================================\n`);
        
        // Pegar o array de respostas interno (resposta[]) do objeto de resposta mais recente
        // Para o modal de avaliação, precisamos do array interno, não do objeto pai
        let respostasParaAvaliacao = [];
        if (respostasAluno.length > 0) {
          // Pegar a resposta mais recente (ou enviada, se houver)
          const respostaParaExibir = respostasAluno
            .filter(r => r.enviado === true)
            .sort((a, b) => new Date(b.atualizadoEm) - new Date(a.atualizadoEm))[0] 
            || respostasAluno[0];
          
          // Extrair o array interno 'resposta'
          respostasParaAvaliacao = respostaParaExibir?.resposta || [];
          console.log(`  Respostas para avaliação (array interno):`, respostasParaAvaliacao);
        }
        
        return {
          id: inscricao._id || inscricao.id,
          aluno: {
            id: alunoId,
            nome: usuario?.nome || 'N/A',
            email: alunoEmail || 'N/A'
          },
          dataEntrega,
          status,
          respostas: respostasParaAvaliacao
        };
      });
      
      console.log('Entregas processadas:', entregasProcessadas);
      setEntregas(entregasProcessadas);
    } catch (err) {
      console.error('Erro ao carregar entregas:', err);
      setError('Erro ao carregar entregas');
    } finally {
      setLoadingEntregas(false);
    }
  };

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
    'não iniciado': 'bg-gray-100 text-gray-800',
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
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors flex items-center gap-2 ${
                abaAtiva === 'atividade'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Icon path={mdiClipboardTextOutline} size={0.7} />
              Atividade
            </button>
            <button
              onClick={() => setAbaAtiva('detalhes')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors flex items-center gap-2 ${
                abaAtiva === 'detalhes'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Icon path={mdiInformationOutline} size={0.7} />
              Detalhes da Atividade
            </button>
            {isProfessor() && (
              <>
                <button
                  onClick={() => setAbaAtiva('entregas')}
                  className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors flex items-center gap-2 ${
                    abaAtiva === 'entregas'
                      ? 'border-primary-600 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon path={mdiTrayArrowUp} size={0.7} />
                  Entregas ({entregas.filter(e => e.status === 'entregue').length}/{entregas.length})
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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="card bg-blue-50 border-l-4 border-blue-600">
                <p className="text-sm text-gray-600 font-medium">Total de Inscritos</p>
                <p className="text-3xl font-bold text-blue-600">{entregas.length}</p>
              </div>
              <div className="card bg-green-50 border-l-4 border-green-600">
                <p className="text-sm text-gray-600 font-medium">Entregas</p>
                <p className="text-3xl font-bold text-green-600">
                  {entregas.filter(e => e.status === 'entregue').length}
                </p>
              </div>
              <div className="card bg-yellow-50 border-l-4 border-yellow-600">
                <p className="text-sm text-gray-600 font-medium">Pendentes</p>
                <p className="text-3xl font-bold text-yellow-600">
                  {entregas.filter(e => e.status === 'pendente').length}
                </p>
              </div>
            </div>

            {/* Lista de Entregas */}
            <div className="card">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Lista de Entregas</h2>
              
              {loadingEntregas ? (
                <div className="text-center py-8">
                  <p className="text-gray-600">Carregando entregas...</p>
                </div>
              ) : entregas.length === 0 ? (
                <div className="text-center py-8">
                  <Icon path={mdiTrayArrowUp} size={3} className="mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-600">Nenhuma inscrição encontrada</p>
                  <p className="text-sm text-gray-500 mt-2">
                    Adicione alunos na aba "Inscrições"
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Aluno
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Email
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Data de Entrega
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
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
                            <div className="text-sm text-gray-500">{entrega.aluno.email}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              {entrega.dataEntrega ? new Date(entrega.dataEntrega).toLocaleDateString('pt-BR', {
                                day: '2-digit',
                                month: '2-digit',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              }) : '-'}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColors[entrega.status]}`}>
                              {entrega.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            {entrega.status === 'entregue' ? (
                              <button 
                                onClick={() => {
                                  setAlunoAvaliar(entrega.aluno);
                                  setRespostasAvaliar(entrega.respostas);
                                  setModalAvaliacaoAberto(true);
                                }}
                                className="text-primary-600 hover:text-primary-900 flex items-center gap-1"
                              >
                                <Icon path={mdiEye} size={0.7} />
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
                              {(inscricao.inscritoEm || inscricao.criadoEm)
                                ? new Date(inscricao.inscritoEm || inscricao.criadoEm).toLocaleDateString('pt-BR')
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

      {/* Modal de Avaliação */}
      {modalAvaliacaoAberto && alunoAvaliar && respostasAvaliar && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-lg max-w-4xl w-full p-6 my-8">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-bold text-gray-900">Avaliar Atividade</h3>
                <p className="text-sm text-gray-600 mt-1">
                  Aluno: <span className="font-medium">{alunoAvaliar.nome}</span> ({alunoAvaliar.email})
                </p>
              </div>
              <button
                onClick={() => {
                  setModalAvaliacaoAberto(false);
                  setAlunoAvaliar(null);
                  setRespostasAvaliar(null);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-6 max-h-[70vh] overflow-y-auto">
              {atividade.conteudo && atividade.conteudo.map((questao, index) => {
                // Encontrar a resposta do aluno para esta questão
                const respostaAluno = respostasAvaliar.find(r => r.perguntaId === questao._id);
                const respostaRaw = respostaAluno?.resposta;
                
                // Normalizar resposta: pode vir como string ou array
                let resposta = [];
                if (respostaRaw) {
                  if (Array.isArray(respostaRaw)) {
                    resposta = respostaRaw;
                  } else if (typeof respostaRaw === 'string') {
                    resposta = [respostaRaw];
                  }
                }
                
                console.log(`Questão ${index + 1} (${questao._id}):`, {
                  respostaAluno,
                  respostaRaw,
                  respostaNormalizada: resposta
                });

                return (
                  <div key={questao._id || index} className="border-b border-gray-200 pb-6">
                    <div className="mb-3">
                      <h4 className="font-medium text-gray-900 mb-2">
                        Questão {index + 1}
                      </h4>
                      <p className="text-gray-700 whitespace-pre-wrap">{questao.pergunta}</p>
                    </div>

                    {questao.tipo === 'dissertativa' && (
                      <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                        <p className="text-sm text-gray-600 font-medium mb-2">Resposta do aluno:</p>
                        <p className="text-gray-900 whitespace-pre-wrap">
                          {resposta.length > 0 ? resposta[0] : <em className="text-gray-500">Não respondida</em>}
                        </p>
                      </div>
                    )}

                    {(questao.tipo === 'objetiva' || questao.tipo === 'alternativa') && (
                      <div className="space-y-2 mt-3">
                        {questao.alternativas && questao.alternativas.map((alternativa, altIndex) => {
                          const letra = String.fromCharCode(97 + altIndex);
                          // Verificar se foi selecionada por letra ou por conteúdo
                          const foiSelecionada = resposta.includes(letra) || resposta.includes(alternativa);

                          return (
                            <div
                              key={altIndex}
                              className={`p-3 rounded-lg border ${
                                foiSelecionada
                                  ? 'bg-blue-50 border-blue-300 font-medium'
                                  : 'bg-gray-50 border-gray-200'
                              }`}
                            >
                              <span className="font-medium mr-2">{letra})</span>
                              <span>{alternativa}</span>
                              {foiSelecionada && (
                                <span className="ml-2 text-blue-600 text-sm">(Selecionado)</span>
                              )}
                            </div>
                          );
                        })}
                        {resposta.length === 0 && (
                          <p className="text-gray-500 italic text-sm">Não respondida</p>
                        )}
                      </div>
                    )}

                    {questao.tipo === 'multipla-escolha' && (
                      <div className="space-y-2 mt-3">
                        {questao.alternativas && questao.alternativas.map((alternativa, altIndex) => {
                          const letra = String.fromCharCode(97 + altIndex);
                          // Verificar se foi selecionada por letra ou por conteúdo
                          const foiSelecionada = resposta.includes(letra) || resposta.includes(alternativa);

                          return (
                            <div
                              key={altIndex}
                              className={`p-3 rounded-lg border ${
                                foiSelecionada
                                  ? 'bg-blue-50 border-blue-300 font-medium'
                                  : 'bg-gray-50 border-gray-200'
                              }`}
                            >
                              <span className="font-medium mr-2">{letra})</span>
                              <span>{alternativa}</span>
                              {foiSelecionada && (
                                <span className="ml-2 text-blue-600 text-sm">(Selecionado)</span>
                              )}
                            </div>
                          );
                        })}
                        {resposta.length === 0 && (
                          <p className="text-gray-500 italic text-sm">Não respondida</p>
                        )}
                      </div>
                    )}

                    {questao.tipo === 'verdadeiro-falso' && (
                      <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                        <p className="text-sm text-gray-600 font-medium mb-2">Resposta do aluno:</p>
                        <p className="text-gray-900">
                          {resposta.length > 0 ? (
                            <span className="font-medium">
                              {resposta[0] === 'verdadeiro' ? 'Verdadeiro' : 'Falso'}
                            </span>
                          ) : (
                            <em className="text-gray-500">Não respondida</em>
                          )}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
              <button
                onClick={() => {
                  setModalAvaliacaoAberto(false);
                  setAlunoAvaliar(null);
                  setRespostasAvaliar(null);
                }}
                className="btn-secondary"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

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
