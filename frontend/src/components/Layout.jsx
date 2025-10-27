// src/components/Layout.jsx
import React from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Layout = () => {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  return (
    <div>
      <header className="app-header">
        <div className="logo">🐾 Amigo Fiel</div>
        
        <nav className="app-nav">
          <Link to="/">Dashboard</Link>
          <Link to="/produtos">Produtos</Link>
          <Link to="/clientes">Clientes</Link>
          <Link to="/vendas">Vendas</Link>
        </nav>

        <div>
          <span className="user-info">
            Olá !
          </span>
          <button onClick={handleLogout} className="btn-secundario" style={{ marginLeft: '1rem' }}>
            Logout
          </button>
        </div>
      </header>
      
      {/* O <main> agora tem padding vindo do CSS */}
      <main>
        <Outlet /> 
      </main>
    </div>
  );
};

export default Layout;