// src/services/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api', 
});

// 1. Interceptor de REQUISIÇÃO (você já tem este)
// Adiciona o token em todo request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 2. NOVO: Interceptor de RESPOSTA
// Lida com erros globais, como o 401
api.interceptors.response.use(
  (response) => {
    // Se a resposta for boa (2xx), apenas a retorna
    return response;
  },
  (error) => {
    // Se o erro for 401 (token expirado/inválido)
    if (error.response && error.response.status === 401) {
      console.log("Erro 401: Token expirado. Deslogando...");
      
      // Limpa o token antigo do storage
      localStorage.removeItem('access_token');
      
      // Força o re-carregamento da página,
      // o que vai redirecionar para /login (via ProtectedRoute)
      window.location.href = '/login';
    }
    
    // Retorna o erro para que o .catch() no componente (ex: Clientes.jsx)
    // ainda possa lidar com outros erros (como 400 - validação)
    return Promise.reject(error);
  }
);

export default api;