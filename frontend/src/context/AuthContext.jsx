// src/context/AuthContext.jsx
import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../services/api';
import { jwtDecode } from 'jwt-decode'; // Instale: npm install jwt-decode

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [authTokens, setAuthTokens] = useState(() => 
    localStorage.getItem('access_token') 
    ? { access: localStorage.getItem('access_token') } 
    : null
  );

  useEffect(() => {
    if (authTokens) {
      // Decodifica o token para pegar o nome do usuário
      const decodedUser = jwtDecode(authTokens.access); 
      setUser(decodedUser); // Você pode querer armazenar { username: decodedUser.username }
    }
  }, [authTokens]);

  const loginUser = async (username, password) => {
    try {
      const response = await api.post('/token/', {
        username: username,
        password: password,
      });
      
      const data = response.data;
      setAuthTokens(data);
      localStorage.setItem('access_token', data.access);
      
      const decodedUser = jwtDecode(data.access);
      setUser(decodedUser); // Ajuste conforme o payload do seu token (ex: decodedUser.username)
      
      return null; // Sem erro
    } catch (error) {
      // Retorna a mensagem de erro da API
      return error.response?.data?.detail || "Erro desconhecido";
    }
  };

  const logoutUser = () => {
    setAuthTokens(null);
    setUser(null);
    localStorage.removeItem('access_token');
  };

  const contextData = {
    user,
    loginUser,
    logoutUser,
  };

  return (
    <AuthContext.Provider value={contextData}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);