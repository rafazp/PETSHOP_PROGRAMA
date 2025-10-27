// src/pages/Dashboard.jsx
import React, { useState, useEffect } from 'react'; // 1. Importar useState e useEffect
import { Link } from 'react-router-dom';
import api from '../services/api'; // 2. Importar api

const Dashboard = () => {
  // 3. Estados para guardar os dados, loading e erro
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 4. useEffect para buscar os dados quando a página carregar
  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const response = await api.get('/dashboard-stats/');
        setStats(response.data);
        setError(null);
      } catch (err) {
        setError("Não foi possível carregar as estatísticas.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []); // [] = Roda apenas uma vez, quando o componente é montado

  return (
    <div>
      <h2>Dashboard - Amigo Fiel</h2>
      
      {/* 5. Seção de Estatísticas */}
      <div className="dashboard-stats-grid">
        {/* Card Total de Clientes */}
        <div className="stat-card">
          <h4>Total de Clientes</h4>
          {loading ? <p>...</p> : 
            <span className="stat-numero">{stats?.total_clientes}</span>
          }
        </div>
        
        {/* Card Vendas Hoje */}
        <div className="stat-card">
          <h4>Vendas Hoje</h4>
          {loading ? <p>...</p> : 
            <span className="stat-numero">{stats?.vendas_hoje}</span>
          }
        </div>
        
        {/* Card Estoque Baixo */}
        <div className="stat-card low-stock">
          <h4>Produtos c/ Estoque Baixo</h4>
          {loading ? <p>...</p> : 
            <>
              <span className="stat-numero">{stats?.produtos_baixo_estoque_count}</span>
              {/* Lista bônus de produtos */}
              <ul className="stat-lista">
                {stats?.lista_produtos_baixo_estoque.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </>
          }
        </div>
      </div>
      
      {error && <p className="alerta-erro" style={{marginTop: '1rem'}}>{error}</p>}
      
      {/* 6. Seção de Atalhos (que já existia) */}
      <h3 className="dashboard-subtitulo">Acesso Rápido</h3>
      <div className="dashboard-botoes">
        <Link to="/vendas" className="button btn-destaque">
          Registrar Nova Venda 🐾
        </Link>
        <Link to="/produtos" className="button">
          Gerenciar Produtos
        </Link>
        <Link to="/clientes" className="button">
          Gerenciar Clientes
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;