import api from './api';

export const inscricaoService = {
  // Inscrever alunos em uma atividade
  async criar(atividadeId, emails) {
    const response = await api.post('/inscricoes', {
      atividadeId,
      emails
    });
    return response.data;
  },

  // Listar inscrições de uma atividade
  async listar(atividadeId) {
    const response = await api.get(`/inscricoes?atividadeId=${atividadeId}`);
    return response.data;
  },

  // Remover inscrição
  async remover(inscricaoId, atividadeId) {
    const response = await api.delete(`/inscricoes/${inscricaoId}?atividadeId=${atividadeId}`);
    return response.data;
  },
};
