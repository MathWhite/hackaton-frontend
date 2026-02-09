import { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Carregar usuário do localStorage ao iniciar
    const loadUser = () => {
      const savedUser = authService.getCurrentUser();
      if (savedUser) {
        setUser(savedUser);
      }
      setLoading(false);
    };
    
    loadUser();
  }, []);

  const login = async (email, senha) => {
    try {
      const data = await authService.login(email, senha);
      setUser(data.usuario);
      return data;
    } catch (error) {
      throw error;
    }
  };

  const registrar = async (dados) => {
    try {
      const data = await authService.registrar(dados);
      // Após registrar, fazer login automático
      if (data.usuario) {
        await login(dados.email, dados.senha);
      }
      return data;
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const isProfessor = () => {
    return user?.tipo === 'professor';
  };

  const isAluno = () => {
    return user?.tipo === 'aluno';
  };

  const value = {
    user,
    loading,
    login,
    registrar,
    logout,
    isProfessor,
    isAluno,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
};
