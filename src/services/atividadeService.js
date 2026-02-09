import api from './api';

export const atividadeService = {
  // Criar nova atividade (professor)
  async criar(dados) {
    const response = await api.post('/atividades', dados);
    return response.data;
  },

  // Listar atividades
  async listar(filtros = {}) {
    const params = new URLSearchParams();
    
    if (filtros.disciplina) params.append('disciplina', filtros.disciplina);
    if (filtros.serie) params.append('serie', filtros.serie);
    if (filtros.status) params.append('status', filtros.status);
    
    const response = await api.get(`/atividades?${params.toString()}`);
    return response.data;
  },

  // Buscar atividade por ID
  async buscarPorId(id) {
    const response = await api.get(`/atividades/${id}`);
    return response.data;
  },

  // Atualizar atividade (professor)
  async atualizar(id, dados) {
    const response = await api.put(`/atividades/${id}`, dados);
    return response.data;
  },

  // Deletar atividade (professor)
  async deletar(id) {
    const response = await api.delete(`/atividades/${id}`);
    return response.data;
  },

  // Duplicar atividade (professor)
  async duplicar(id) {
    const response = await api.post(`/atividades/${id}/duplicar`);
    return response.data;
  },

  // Listar atividades públicas (todas as atividades com isPublica = true)
  async listarPublicas() {
    const response = await api.get('/atividades/publicas');
    return response.data;
  },
};
