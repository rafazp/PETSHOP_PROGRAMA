// src/pages/Vendas.jsx
import React, { useState, useEffect, useMemo } from 'react';
import api from '../services/api';

const Vendas = () => {
  const [clientes, setClientes] = useState([]);
  const [produtos, setProdutos] = useState([]);
  
  // --- Estados do Formulário ---
  const [clienteId, setClienteId] = useState('');
  const [produtoId, setProdutoId] = useState('');
  const [quantidade, setQuantidade] = useState(1);
  const [dataVenda, setDataVenda] = useState(new Date().toISOString().split('T')[0]); // Hoje

  // --- NOVOS Estados de Filtro ---
  const [clienteSearchTerm, setClienteSearchTerm] = useState('');
  const [produtoSearchTerm, setProdutoSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(''); // "" = Todas

  // --- Estados de Feedback ---
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);

  // 1. Carregar dados (Clientes e Produtos)
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [clientesRes, produtosRes] = await Promise.all([
          api.get('/clientes/'),
          api.get('/produtos/')
        ]);
        setClientes(clientesRes.data);
        setProdutos(produtosRes.data);
      } catch (err) {
        setError("Falha ao carregar dados iniciais.");
      }
    };
    fetchData();
  }, []);

  // --- Memos para Otimizar Listas ---

  // 2. Memo para ordenar produtos (como antes)
  const produtosOrdenados = useMemo(() => {
    return [...produtos].sort((a, b) => a.nome.localeCompare(b.nome));
  }, [produtos]);

  // 3. NOVO: Memo para pegar categorias únicas
  const uniqueCategories = useMemo(() => {
    const categories = new Set(produtos.map(p => p.categoria));
    return Array.from(categories).sort();
  }, [produtos]);

  // 4. NOVO: Memo para filtrar clientes (busca por nome)
  const filteredClientes = useMemo(() => {
    // Primeiro, ordena
    const sortedClientes = [...clientes].sort((a, b) => a.nome.localeCompare(b.nome));
    
    // Depois, filtra
    if (!clienteSearchTerm) {
      return sortedClientes;
    }
    return sortedClientes.filter(c => 
      c.nome.toLowerCase().includes(clienteSearchTerm.toLowerCase())
    );
  }, [clientes, clienteSearchTerm]);

  // 5. NOVO: Memo para filtrar produtos (categoria E nome)
  const filteredProdutos = useMemo(() => {
    let items = produtosOrdenados;

    // Filtra por Categoria
    if (selectedCategory) {
      items = items.filter(p => p.categoria === selectedCategory);
    }

    // Filtra por Nome
    if (produtoSearchTerm) {
      items = items.filter(p => 
        p.nome.toLowerCase().includes(produtoSearchTerm.toLowerCase())
      );
    }

    return items;
  }, [produtosOrdenados, selectedCategory, produtoSearchTerm]);


  // 6. Função de Submit (sem alterações)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(null);

    try {
      const response = await api.post('/vendas/realizar/', {
        cliente_id: clienteId,
        produto_id: produtoId,
        quantidade: quantidade,
        data_venda: dataVenda
      });
      
      setSuccess(response.data);
      
      // Atualiza o estoque na lista local
      const updatedProdutos = produtos.map(p => 
        p.id.toString() === produtoId
          ? { ...p, quantidade: response.data.novo_estoque } 
          : p
      );
      setProdutos(updatedProdutos);
      
      setProdutoId('');
      setQuantidade(1);
      setProdutoSearchTerm('');
      setSelectedCategory('');

    } catch (err) {
      setError(err.response?.data?.error || "Erro ao processar a venda.");
    }
  };

  return (
    <div>
      <h2>Gestão de Vendas</h2>
      
      {/* 7. NOVO LAYOUT DO FORMULÁRIO */}
      <form onSubmit={handleSubmit} className="vendas-form-container">
        
        {/* Grupo 1: Cliente */}
        <div className="vendas-form-grupo">
          <h4>1. Cliente</h4>
          <div className="form-grupo">
            <label htmlFor="cliente-search">Buscar por Nome:</label>
            <input
              type="text"
              id="cliente-search"
              placeholder="Digite o nome do cliente..."
              value={clienteSearchTerm}
              onChange={(e) => setClienteSearchTerm(e.target.value)}
            />
          </div>
          <div className="form-grupo">
            <label htmlFor="cliente-select">Selecionar Cliente:</label>
            <select id="cliente-select" value={clienteId} onChange={(e) => setClienteId(e.target.value)} required>
              <option value="">Selecione...</option>
              {filteredClientes.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
            </select>
          </div>
        </div>

        {/* Grupo 2: Produto */}
        <div className="vendas-form-grupo">
          <h4>2. Produto</h4>
          <div className="form-grupo">
            <label htmlFor="categoria-select">Filtrar por Categoria:</label>
            <select id="categoria-select" value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
              <option value="">Todas as Categorias</option>
              {uniqueCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>
          <div className="form-grupo">
            <label htmlFor="produto-search">Buscar por Nome:</label>
            <input
              type="text"
              id="produto-search"
              placeholder="Digite o nome do produto..."
              value={produtoSearchTerm}
              onChange={(e) => setProdutoSearchTerm(e.target.value)}
            />
          </div>
          <div className="form-grupo">
            <label htmlFor="produto-select">Selecionar Produto:</label>
            <select id="produto-select" value={produtoId} onChange={(e) => setProdutoId(e.target.value)} required>
              <option value="">Selecione...</option>
              {filteredProdutos.map(p => (
                <option key={p.id} value={p.id}>
                  {p.nome} (Estoque: {p.quantidade})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Grupo 3: Venda */}
        <div className="vendas-form-grupo">
          <h4>3. Registrar</h4>
          <div className="form-grupo">
            <label htmlFor="quantidade">Quantidade:</label>
            <input
              type="number" 
              id="quantidade"
              min="1" 
              value={quantidade} 
              onChange={(e) => setQuantidade(Number(e.target.value))} 
              required
            />
          </div>
          <div className="form-grupo">
            <label htmlFor="data">Data:</label>
            <input 
              type="date"
              id="data"
              value={dataVenda} 
              onChange={(e) => setDataVenda(e.target.value)} 
              required 
            />
          </div>
          <button type="submit" className="btn-destaque" style={{ width: '100%', marginTop: '1rem' }}>
            Registrar Venda
          </button>
        </div>
      </form>
      
      {/* Feedback de Sucesso e Erro (sem alteração) */}
      {success && (
        <div className="alerta-sucesso">
          <h4>Venda Registrada com Sucesso! (ID: {success.id_venda})</h4>
          <p>Cliente: {success.cliente}</p>
          <p>Produto: {success.produto}</p>
          <p>Valor Total: R$ {success.valor_total}</p>
          <p>Novo Estoque: {success.novo_estoque}</p>
        </div>
      )}

      {error && (
        <div className="alerta-erro" style={{ marginTop: '1.5rem' }}>
          <h4>Erro ao registrar venda!</h4>
          <p>{error}</p>
        </div>
      )}
    </div>
  );
};

export default Vendas;