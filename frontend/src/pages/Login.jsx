// src/pages/Login.jsx
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); 
    const errorMessage = await loginUser(username, password);

    if (errorMessage) {
      setError(errorMessage); 
    } else {
      navigate('/');
    }
  };

  return (
    // Aplicamos a classe CSS
    <div className="login-container"> 
      <h2>Login - Amigo Fiel</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-grupo">
          <label htmlFor="username">Usuário:</label>
          <input 
            id="username"
            type="text" 
            value={username} 
            onChange={(e) => setUsername(e.target.value)} 
            required 
          />
        </div>
        <div className="form-grupo">
          <label htmlFor="password">Senha:</label>
          <input 
            id="password"
            type="password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            required 
          />
        </div>
        
        {/* Usamos a classe de alerta */}
        {error && <p className="alerta-erro">{error}</p>}
        
        <button type="submit">Entrar</button>
      </form>
    </div>
  );
};

export default Login;