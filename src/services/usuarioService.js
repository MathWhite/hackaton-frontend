import api from './api';

export const usuarioService = {
  // Buscar todos os alunos
  async buscarAlunos() {
    try {
      const response = await api.get('/usuarios/alunos');
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar alunos:', error);
      throw error;
    }
  },

  // Buscar todos os professores
  async buscarProfessores() {
    try {
      const response = await api.get('/usuarios/professores');
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar professores:', error);
      throw error;
    }
  },

  // Buscar todos os usuários (alunos + professores)
  async buscarTodos() {
    try {
      const [alunos, professores] = await Promise.all([
        this.buscarAlunos(),
        this.buscarProfessores()
      ]);
      
      // Normalizar e combinar os arrays
      const alunosNormalized = Array.isArray(alunos) ? alunos : (alunos.alunos || []);
      const professoresNormalized = Array.isArray(professores) ? professores : (professores.professores || []);
      
      // Normalizar IDs para garantir compatibilidade
      const todosUsuarios = [...alunosNormalized, ...professoresNormalized].map(usuario => ({
        ...usuario,
        _id: usuario._id || usuario.id,
        id: usuario.id || usuario._id
      }));
      
      console.log('Usuários carregados:', todosUsuarios);
      return todosUsuarios;
    } catch (error) {
      console.error('Erro ao buscar usuários:', error);
      throw error;
    }
  },

  // Buscar usuário por ID (tanto aluno quanto professor)
  async buscarPorId(id, usuarios = null) {
    // Se já temos a lista de usuários em memória, buscar nela
    if (usuarios) {
      return usuarios.find(u => (u._id || u.id) === id);
    }
    
    // Caso contrário, buscar da API
    try {
      const todosUsuarios = await this.buscarTodos();
      return todosUsuarios.find(u => (u._id || u.id) === id);
    } catch (error) {
      console.error('Erro ao buscar usuário por ID:', error);
      return null;
    }
  }
};
