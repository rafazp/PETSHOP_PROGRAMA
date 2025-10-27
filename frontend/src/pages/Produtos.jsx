// src/pages/Produtos.jsx
import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Modal from '../components/Modal'; 

const Produtos = () => {
  const [produtos, setProdutos] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [errors, setErrors] = useState({});
  const [editingProductId, setEditingProductId] = useState(null); 
  
  // 1. MUDANÇA AQUI: Ajustamos o estado inicial da categoria para string vazia ""
  // Isso garante que o "Selecione..." funcione corretamente.
  const [formData, setFormData] = useState({
    nome: '',
    categoria: '', // <-- Mudado de null ou undefined para ""
    preco: '',
    quantidade: 0
  });

  // --- Lista de Categorias ---
  const categoriasOptions = [
    "Alimentação",
    "Higiene e Beleza",
    "Saúde",
    "Acessórios"
  ];

  // --- Funções de API (fetchProdutos, handleDelete) ---
  // ... (elas continuam exatamente iguais) ...
  const fetchProdutos = async () => {
    try {
      const response = await api.get('/produtos/', {
        params: { search: searchTerm }
      });
      setProdutos(response.data);
    } catch (error) {
      console.error("Erro ao buscar produtos:", error);
    }
  };

  useEffect(() => {
    fetchProdutos();
  }, [searchTerm]);

  const handleDelete = async (id) => {
    if (window.confirm("Tem certeza que deseja excluir este produto?")) {
      try {
        await api.delete(`/produtos/${id}/`);
        fetchProdutos(); 
      } catch (error) {
        console.error("Erro ao excluir:", error);
      }
    }
  };


  // --- Funções do Modal e Formulário ---
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prevErrors => ({
        ...prevErrors,
        [name]: null
      }));
    }
  };

  const handleOpenCreateModal = () => {
    // 2. MUDANÇA AQUI: Garante que categoria começa como ""
    setFormData({ nome: '', categoria: '', preco: '', quantidade: 0 }); 
    setEditingProductId(null);
    setErrors({});
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (produto) => {
    setFormData({
      nome: produto.nome,
      categoria: produto.categoria,
      preco: produto.preco,
      quantidade: produto.quantidade
    });
    setEditingProductId(produto.id);
    setErrors({});
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  // ... (handleSubmit continua igual, com as validações de preço e qtd) ...
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});

    // Validações do Lado do Cliente
    if (parseFloat(formData.preco) <= 0) {
      setErrors({ preco: "Preço deve ser um valor maior que zero." });
      return;
    }
    if (parseInt(formData.quantidade) < 0 || formData.quantidade === '') {
       setErrors({ quantidade: "Quantidade deve ser maior ou igual a zero." });
       return;
    }
    
    const dataToSend = {
      ...formData,
      preco: parseFloat(formData.preco),
      quantidade: parseInt(formData.quantidade)
    };

    try {
      if (editingProductId) {
        await api.put(`/produtos/${editingProductId}/`, dataToSend);
      } else {
        await api.post('/produtos/', dataToSend);
      }
      
      handleCloseModal();
      fetchProdutos();

    } catch (error) {
      if (error.response && error.response.status === 400) {
        setErrors(error.response.data); 
      } else {
        setErrors({ geral: "Ocorreu um erro. Tente novamente." });
      }
    }
  };


  return (
    <div>
      <h2>Gestão de Produtos</h2>
      
      {/* ... (Botão de busca e "Novo Produto") ... */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <input 
          type="text"
          placeholder="Buscar produto por nome..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ width: '300px' }}
        />
        <button onClick={handleOpenCreateModal}>Novo Produto</button>
      </div>

      {/* ... (Tabela de Produtos) ... */}
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Nome</th>
            <th>Categoria</th>
            <th>Preço (R$)</th>
            <th>Qtd.</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {produtos.map((produto) => {
            const isLowStock = produto.quantidade < 5;
            return (
              <tr key={produto.id} className={isLowStock ? "estoque-baixo" : ""}>
                <td>{produto.id}</td>
                <td>
                  {isLowStock && <span className="icone-alerta">⚠️</span>}
                  {produto.nome}
                </td>
                <td>{produto.categoria}</td>
                <td>{produto.preco}</td>
                <td>{produto.quantidade}</td>
                <td className="acoes">
                  <button 
                    className="btn-secundario"
                    onClick={() => handleOpenEditModal(produto)}
                  >
                    Editar
                  </button>
                  <button 
                    className="btn-perigo" 
                    onClick={() => handleDelete(produto.id)}
                  >
                    Excluir
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* --- O Modal --- */}
      <Modal 
        title={editingProductId ? "Editar Produto" : "Cadastrar Novo Produto"} 
        isOpen={isModalOpen} 
        onClose={handleCloseModal}
      >
        <form onSubmit={handleSubmit}>
          
          <div className="form-grupo">
            <label htmlFor="nome">Nome do Produto:</label>
            <input
              type="text"
              id="nome"
              name="nome"
              value={formData.nome}
              onChange={handleChange}
              required
            />
            {errors.nome && <small className="alerta-erro-campo">{errors.nome}</small>}
          </div>

          {/* 3. GRANDE MUDANÇA AQUI */}
          <div className="form-grupo">
            <label htmlFor="categoria">Categoria:</label>
            <select
              id="categoria"
              name="categoria"
              value={formData.categoria}
              onChange={handleChange}
              required // Garante que o usuário escolha uma
            >
              <option value="">Selecione uma categoria...</option>
              {categoriasOptions.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            {errors.categoria && <small className="alerta-erro-campo">{errors.categoria}</small>}
          </div>
          
          <div className="form-grupo">
            <label htmlFor="preco">Preço (R$):</label>
            <input
              type="number"
              id="preco"
              name="preco"
              value={formData.preco}
              onChange={handleChange}
              step="0.01" 
              min="0.01"  
              required
            />
            {errors.preco && <small className="alerta-erro-campo">{errors.preco}</small>}
          </div>

          <div className="form-grupo">
            <label htmlFor="quantidade">Quantidade em Estoque:</label>
            <input
              type="number"
              id="quantidade"
              name="quantidade"
              value={formData.quantidade}
              onChange={handleChange}
              step="1" 
              min="0"  
              required
            />
            {errors.quantidade && <small className="alerta-erro-campo">{errors.quantidade}</small>}
          </div>
          
          {errors.geral && <p className="alerta-erro">{errors.geral}</p>}

          <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
            <button type="button" className="btn-secundario" onClick={handleCloseModal}>
              Cancelar
            </button>
            <button type="submit" className="btn-destaque">
              Salvar Produto
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
};

export default Produtos;