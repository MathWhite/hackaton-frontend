import api from './api';

export const authService = {
  // Registrar novo usuário
  async registrar(dados) {
    const response = await api.post('/auth/registrar', dados);
    return response.data;
  },

  // Fazer login
  async login(email, senha) {
    const response = await api.post('/auth/login', { email, senha });
    const { usuario, token } = response.data;
    
    // Salvar token e dados do usuário
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(usuario));
    
    return response.data;
  },

  // Fazer logout
  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  // Obter perfil do usuário
  async getPerfil() {
    const response = await api.get('/auth/perfil');
    return response.data;
  },

  // Verificar se está autenticado
  isAuthenticated() {
    return !!localStorage.getItem('token');
  },

  // Obter usuário atual
  getCurrentUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },
};
