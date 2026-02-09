import { useState, useEffect } from 'react';
import Icon from '@mdi/react';
import { mdiClose, mdiPlus, mdiDelete, mdiArrowLeft, mdiArrowRight, mdiCheck } from '@mdi/js';

export default function AtividadeModal({ isOpen, onClose, onSave, atividade }) {
  const [etapaAtual, setEtapaAtual] = useState(1);
  const [formData, setFormData] = useState({
    titulo: '',
    descricao: '',
    disciplina: '',
    serie: '',
    objetivo: '',
    tipo: 'avaliativa',
    status: 'rascunho',
    isPublica: false,
  });

  // Estado para as questões
  const [questoes, setQuestoes] = useState([]);
  const [questaoAtual, setQuestaoAtual] = useState({
    pergunta: '',
    tipo: 'alternativa',
    alternativas: [''],
    resposta: ''
  });
  const [editandoQuestaoIndex, setEditandoQuestaoIndex] = useState(-1);

  // Mapeamento de tipos simplificados para o sistema
  const tiposAtividade = [
    { value: 'avaliativa', label: 'Avaliação', descricao: 'Provas, testes e avaliações' },
    { value: 'pratica', label: 'Prática', descricao: 'Exercícios práticos e laboratórios' },
    { value: 'leitura', label: 'Leitura', descricao: 'Textos e materiais de leitura' },
    { value: 'projeto', label: 'Projeto', descricao: 'Projetos de longo prazo' },
    { value: 'diagnostica', label: 'Diagnóstica', descricao: 'Avaliação diagnóstica inicial' },
    { value: 'revisao', label: 'Revisão', descricao: 'Revisão de conteúdo' },
  ];

  useEffect(() => {
    if (isOpen) {
      // Reset wizard quando abre o modal
      setEtapaAtual(1);
      setQuestoes([]);
      setQuestaoAtual({
        pergunta: '',
        tipo: 'alternativa',
        alternativas: [''],
        resposta: ''
      });
      setEditandoQuestaoIndex(-1);

      if (atividade) {
        setFormData({
          titulo: atividade.titulo || '',
          descricao: atividade.descricao || '',
          disciplina: atividade.disciplina || '',
          serie: atividade.serie || '',
          objetivo: atividade.objetivo || '',
          tipo: atividade.tipo || 'avaliativa',
          status: atividade.status || 'rascunho',
          isPublica: atividade.isPublica || false,
        });
        
        // Carregar questões existentes se houver
        if (atividade.conteudo && Array.isArray(atividade.conteudo)) {
          setQuestoes(atividade.conteudo);
        }
      } else {
        setFormData({
          titulo: '',
          descricao: '',
          disciplina: '',
          serie: '',
          objetivo: '',
          tipo: 'avaliativa',
          status: 'rascunho',
          isPublica: false,
        });
      }
    }
  }, [atividade, isOpen]);

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({
      ...formData,
      [e.target.name]: value,
    });
  };

  // Funções para manipular questões
  const handleQuestaoChange = (field, value) => {
    setQuestaoAtual({
      ...questaoAtual,
      [field]: value
    });
  };

  const handleAddAlternativa = () => {
    setQuestaoAtual({
      ...questaoAtual,
      alternativas: [...questaoAtual.alternativas, '']
    });
  };

  const handleRemoveAlternativa = (index) => {
    const novasAlternativas = questaoAtual.alternativas.filter((_, i) => i !== index);
    setQuestaoAtual({
      ...questaoAtual,
      alternativas: novasAlternativas
    });
  };

  const handleAlternativaChange = (index, value) => {
    const novasAlternativas = [...questaoAtual.alternativas];
    novasAlternativas[index] = value;
    setQuestaoAtual({
      ...questaoAtual,
      alternativas: novasAlternativas
    });
  };

  const handleAddQuestao = () => {
    // Validar questão
    if (!questaoAtual.pergunta.trim()) {
      alert('Por favor, preencha a pergunta.');
      return;
    }

    if (questaoAtual.tipo === 'alternativa') {
      const alternativasValidas = questaoAtual.alternativas.filter(alt => alt.trim() !== '');
      if (alternativasValidas.length < 2) {
        alert('Adicione pelo menos 2 alternativas.');
        return;
      }
      if (!questaoAtual.resposta.trim()) {
        alert('Por favor, indique a resposta correta.');
        return;
      }
    }

    const novaQuestao = {
      pergunta: questaoAtual.pergunta,
      tipo: questaoAtual.tipo,
      alternativas: questaoAtual.tipo === 'alternativa' 
        ? questaoAtual.alternativas.filter(alt => alt.trim() !== '')
        : undefined,
      resposta: questaoAtual.resposta
    };

    if (editandoQuestaoIndex >= 0) {
      // Editando questão existente
      const novasQuestoes = [...questoes];
      novasQuestoes[editandoQuestaoIndex] = novaQuestao;
      setQuestoes(novasQuestoes);
      setEditandoQuestaoIndex(-1);
    } else {
      // Adicionando nova questão
      setQuestoes([...questoes, novaQuestao]);
    }

    // Resetar formulário
    setQuestaoAtual({
      pergunta: '',
      tipo: 'alternativa',
      alternativas: [''],
      resposta: ''
    });
  };

  const handleEditQuestao = (index) => {
    const questao = questoes[index];
    setQuestaoAtual({
      pergunta: questao.pergunta,
      tipo: questao.tipo,
      alternativas: questao.alternativas || [''],
      resposta: questao.resposta
    });
    setEditandoQuestaoIndex(index);
  };

  const handleRemoveQuestao = (index) => {
    const novasQuestoes = questoes.filter((_, i) => i !== index);
    setQuestoes(novasQuestoes);
  };

  const handleCancelarEdicaoQuestao = () => {
    setQuestaoAtual({
      pergunta: '',
      tipo: 'alternativa',
      alternativas: [''],
      resposta: ''
    });
    setEditandoQuestaoIndex(-1);
  };

  const handleProximaEtapa = (e) => {
    e.preventDefault();
    
    // Validar campos obrigatórios da etapa 1
    if (!formData.titulo.trim() || !formData.descricao.trim() || 
        !formData.disciplina.trim() || !formData.serie.trim()) {
      alert('Por favor, preencha todos os campos obrigatórios.');
      return;
    }
    
    setEtapaAtual(2);
  };

  const handleVoltarEtapa = () => {
    setEtapaAtual(1);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Incluir questões no campo conteudo
    const dadosFinais = {
      ...formData,
      conteudo: questoes
    };
    
    onSave(dadosFinais);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              {atividade ? 'Editar Atividade' : 'Nova Atividade'}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 p-1 hover:bg-gray-100 rounded-full transition-colors"
            >
              <Icon path={mdiClose} size={1} />
            </button>
          </div>

          {/* Indicador de Etapas */}
          <div className="mb-8">
            <div className="flex items-center justify-center">
              <div className="flex items-center gap-4">
                {/* Etapa 1 */}
                <div className="flex items-center">
                  <div className={`flex items-center justify-center w-10 h-10 rounded-full font-semibold ${
                    etapaAtual === 1 
                      ? 'bg-primary-600 text-white' 
                      : 'bg-green-500 text-white'
                  }`}>
                    {etapaAtual > 1 ? <Icon path={mdiCheck} size={0.8} /> : '1'}
                  </div>
                  <span className={`ml-2 font-medium ${
                    etapaAtual === 1 ? 'text-primary-600' : 'text-gray-600'
                  }`}>
                    Dados Básicos
                  </span>
                </div>

                {/* Linha conectora */}
                <div className={`w-16 h-1 ${
                  etapaAtual === 2 ? 'bg-primary-600' : 'bg-gray-300'
                }`}></div>

                {/* Etapa 2 */}
                <div className="flex items-center">
                  <div className={`flex items-center justify-center w-10 h-10 rounded-full font-semibold ${
                    etapaAtual === 2 
                      ? 'bg-primary-600 text-white' 
                      : 'bg-gray-300 text-gray-600'
                  }`}>
                    2
                  </div>
                  <span className={`ml-2 font-medium ${
                    etapaAtual === 2 ? 'text-primary-600' : 'text-gray-400'
                  }`}>
                    Questionários
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Etapa 1: Dados Básicos */}
          {etapaAtual === 1 && (
            <form onSubmit={handleProximaEtapa} className="space-y-4">
              <div>
                <label htmlFor="titulo" className="block text-sm font-medium text-gray-700 mb-1">
                  Título *
                </label>
                <input
                  type="text"
                  id="titulo"
                  name="titulo"
                  value={formData.titulo}
                  onChange={handleChange}
                  required
                  className="input-field"
                  placeholder="Ex: Equações de Segundo Grau"
                />
              </div>

              <div>
                <label htmlFor="descricao" className="block text-sm font-medium text-gray-700 mb-1">
                  Descrição *
                </label>
                <textarea
                  id="descricao"
                  name="descricao"
                  value={formData.descricao}
                  onChange={handleChange}
                  required
                  rows={4}
                  className="input-field"
                  placeholder="Descreva a atividade..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="disciplina" className="block text-sm font-medium text-gray-700 mb-1">
                    Disciplina *
                  </label>
                  <input
                    type="text"
                    id="disciplina"
                    name="disciplina"
                    value={formData.disciplina}
                    onChange={handleChange}
                    required
                    className="input-field"
                    placeholder="Ex: Matemática"
                  />
                </div>

                <div>
                  <label htmlFor="serie" className="block text-sm font-medium text-gray-700 mb-1">
                    Série *
                  </label>
                  <input
                    type="text"
                    id="serie"
                    name="serie"
                    value={formData.serie}
                    onChange={handleChange}
                    required
                    className="input-field"
                    placeholder="Ex: 9º ano"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="objetivo" className="block text-sm font-medium text-gray-700 mb-1">
                  Objetivo
                </label>
                <textarea
                  id="objetivo"
                  name="objetivo"
                  value={formData.objetivo}
                  onChange={handleChange}
                  rows={3}
                  className="input-field"
                  placeholder="Objetivo da atividade..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Que tipo de atividade você quer criar? *
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {tiposAtividade.map((tipo) => (
                    <label
                      key={tipo.value}
                      className={`relative flex flex-col p-4 border-2 rounded-lg cursor-pointer transition-all ${
                        formData.tipo === tipo.value
                          ? 'border-primary-600 bg-primary-50'
                          : 'border-gray-200 hover:border-primary-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="tipo"
                        value={tipo.value}
                        checked={formData.tipo === tipo.value}
                        onChange={handleChange}
                        className="sr-only"
                      />
                      <span className="font-semibold text-gray-900">{tipo.label}</span>
                      <span className="text-sm text-gray-600 mt-1">{tipo.descricao}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="input-field"
                >
                  <option value="rascunho">Rascunho</option>
                  <option value="publicada">Publicada</option>
                </select>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isPublica"
                  name="isPublica"
                  checked={formData.isPublica}
                  onChange={handleChange}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <label htmlFor="isPublica" className="ml-2 block text-sm text-gray-700">
                  Tornar atividade pública (outros professores podem visualizar e duplicar)
                </label>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="btn-secondary"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn-primary flex items-center gap-2"
                >
                  Próximo
                  <Icon path={mdiArrowRight} size={0.8} />
                </button>
              </div>
            </form>
          )}

          {/* Etapa 2: Questionários */}
          {etapaAtual === 2 && (
            <div className="space-y-6">
              {/* Lista de Questões Criadas */}
              {questoes.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Questões Adicionadas ({questoes.length})
                  </h3>
                  <div className="space-y-3">
                    {questoes.map((questao, index) => (
                      <div key={index} className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="bg-primary-100 text-primary-700 text-xs font-semibold px-2 py-1 rounded">
                                Questão {index + 1}
                              </span>
                              <span className={`text-xs font-semibold px-2 py-1 rounded ${
                                questao.tipo === 'alternativa' 
                                  ? 'bg-blue-100 text-blue-700' 
                                  : 'bg-purple-100 text-purple-700'
                              }`}>
                                {questao.tipo === 'alternativa' ? 'Múltipla Escolha' : 'Dissertativa'}
                              </span>
                            </div>
                            <p className="font-medium text-gray-900 mb-2">{questao.pergunta}</p>
                            {questao.tipo === 'alternativa' && questao.alternativas && (
                              <div className="ml-4 space-y-1">
                                {questao.alternativas.map((alt, altIndex) => (
                                  <div key={altIndex} className="flex items-center gap-2">
                                    <span className={`text-sm ${
                                      alt === questao.resposta 
                                        ? 'text-green-600 font-semibold' 
                                        : 'text-gray-600'
                                    }`}>
                                      {String.fromCharCode(65 + altIndex)}) {alt}
                                      {alt === questao.resposta && ' ✓'}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                          <div className="flex gap-2 ml-4">
                            <button
                              type="button"
                              onClick={() => handleEditQuestao(index)}
                              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveQuestao(index)}
                              className="text-red-600 hover:text-red-800"
                            >
                              <Icon path={mdiDelete} size={0.7} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Formulário de Nova Questão */}
              <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  {editandoQuestaoIndex >= 0 ? 'Editar Questão' : 'Adicionar Nova Questão'}
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Pergunta *
                    </label>
                    <textarea
                      value={questaoAtual.pergunta}
                      onChange={(e) => handleQuestaoChange('pergunta', e.target.value)}
                      rows={3}
                      className="input-field"
                      placeholder="Digite a pergunta..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tipo de Questão *
                    </label>
                    <div className="flex gap-4">
                      <label className={`flex items-center px-4 py-3 border-2 rounded-lg cursor-pointer flex-1 ${
                        questaoAtual.tipo === 'alternativa'
                          ? 'border-primary-600 bg-primary-50'
                          : 'border-gray-200 hover:border-primary-300'
                      }`}>
                        <input
                          type="radio"
                          value="alternativa"
                          checked={questaoAtual.tipo === 'alternativa'}
                          onChange={(e) => {
                            handleQuestaoChange('tipo', e.target.value);
                            if (questaoAtual.alternativas.length === 0) {
                              handleQuestaoChange('alternativas', ['']);
                            }
                          }}
                          className="sr-only"
                        />
                        <span className="font-medium">Múltipla Escolha</span>
                      </label>
                      <label className={`flex items-center px-4 py-3 border-2 rounded-lg cursor-pointer flex-1 ${
                        questaoAtual.tipo === 'dissertativa'
                          ? 'border-primary-600 bg-primary-50'
                          : 'border-gray-200 hover:border-primary-300'
                      }`}>
                        <input
                          type="radio"
                          value="dissertativa"
                          checked={questaoAtual.tipo === 'dissertativa'}
                          onChange={(e) => handleQuestaoChange('tipo', e.target.value)}
                          className="sr-only"
                        />
                        <span className="font-medium">Dissertativa</span>
                      </label>
                    </div>
                  </div>

                  {/* Alternativas (só aparece se tipo = alternativa) */}
                  {questaoAtual.tipo === 'alternativa' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Alternativas *
                      </label>
                      <div className="space-y-2">
                        {questaoAtual.alternativas.map((alternativa, index) => (
                          <div key={index} className="flex gap-2">
                            <span className="flex items-center justify-center w-8 h-10 bg-gray-100 rounded text-sm font-medium text-gray-600">
                              {String.fromCharCode(65 + index)}
                            </span>
                            <input
                              type="text"
                              value={alternativa}
                              onChange={(e) => handleAlternativaChange(index, e.target.value)}
                              className="input-field flex-1"
                              placeholder={`Alternativa ${String.fromCharCode(65 + index)}`}
                            />
                            {questaoAtual.alternativas.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleRemoveAlternativa(index)}
                                className="text-red-600 hover:text-red-800 p-2"
                              >
                                <Icon path={mdiDelete} size={0.8} />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={handleAddAlternativa}
                        className="mt-2 text-primary-600 hover:text-primary-700 font-medium text-sm flex items-center gap-1"
                      >
                        <Icon path={mdiPlus} size={0.7} />
                        Adicionar Alternativa
                      </button>
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Resposta Correta *
                    </label>
                    {questaoAtual.tipo === 'alternativa' ? (
                      <select
                        value={questaoAtual.resposta}
                        onChange={(e) => handleQuestaoChange('resposta', e.target.value)}
                        className="input-field"
                      >
                        <option value="">Selecione a alternativa correta</option>
                        {questaoAtual.alternativas
                          .filter(alt => alt.trim() !== '')
                          .map((alt, index) => (
                            <option key={index} value={alt}>
                              {String.fromCharCode(65 + index)}) {alt}
                            </option>
                          ))}
                      </select>
                    ) : (
                      <textarea
                        value={questaoAtual.resposta}
                        onChange={(e) => handleQuestaoChange('resposta', e.target.value)}
                        rows={3}
                        className="input-field"
                        placeholder="Digite a resposta esperada ou critérios de correção..."
                      />
                    )}
                  </div>

                  <div className="flex gap-2 pt-2">
                    {editandoQuestaoIndex >= 0 && (
                      <button
                        type="button"
                        onClick={handleCancelarEdicaoQuestao}
                        className="btn-secondary"
                      >
                        Cancelar Edição
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleAddQuestao}
                      className="btn-primary flex items-center gap-2"
                    >
                      <Icon path={mdiPlus} size={0.8} />
                      {editandoQuestaoIndex >= 0 ? 'Salvar Alterações' : 'Adicionar Questão'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Botões de Navegação */}
              <div className="flex justify-between pt-4 border-t">
                <button
                  type="button"
                  onClick={handleVoltarEtapa}
                  className="btn-secondary flex items-center gap-2"
                >
                  <Icon path={mdiArrowLeft} size={0.8} />
                  Voltar
                </button>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="btn-secondary"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmit}
                    className="btn-primary flex items-center gap-2"
                  >
                    <Icon path={mdiCheck} size={0.8} />
                    {atividade ? 'Salvar Alterações' : 'Criar Atividade'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
