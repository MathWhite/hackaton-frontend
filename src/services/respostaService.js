import api from './api';

export const respostaService = {
  // Enviar respostas da atividade
  async enviar(atividadeId, alunoId, respostas, enviado = false) {
    const response = await api.post('/respostas', {
      atividadeId,
      alunoId,
      respostas,
      enviado
    });
    return response.data;
  },

  // Buscar respostas de uma atividade (se necessário no futuro)
  async buscarPorAtividade(atividadeId) {
    const response = await api.get(`/respostas/atividade/${atividadeId}`);
    return response.data;
  },

  // Buscar respostas usando query parameter (para carregar progresso salvo)
  async buscarPorQuery(atividadeId) {
    const response = await api.get(`/respostas?atividadeId=${atividadeId}`);
    return response.data;
  },
};
