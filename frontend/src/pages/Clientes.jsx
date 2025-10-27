// src/pages/Clientes.jsx
import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Modal from '../components/Modal'; 

const Clientes = () => {
  const [clientes, setClientes] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [formData, setFormData] = useState({
    nome: '',
    telefone: '',
    email: ''
  });
  
  const [editingClientId, setEditingClientId] = useState(null);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [errors, setErrors] = useState({});

  // --- Funções de API ---

  const fetchClientes = async () => {
    try {
      const response = await api.get('/clientes/', {
        params: { search: searchTerm }
      });
      setClientes(response.data);
    } catch (error) {
      console.error("Erro ao buscar clientes:", error);
    }
  };

  useEffect(() => {
    fetchClientes();
  }, [searchTerm]);

  const handleDelete = async (id) => {
    if (window.confirm("Tem certeza que deseja excluir este cliente?")) {
      try {
        await api.delete(`/clientes/${id}/`);
        fetchClientes(); 
      } catch (error) {
        console.error("Erro ao excluir:", error);
      }
    }
  };

  // --- Funções do Modal e Formulário ---

  // Alteração de handleChange (para aceitar apenas números)
  const handleChange = (e) => {
    const { name, value } = e.target;
    
    let processedValue = value;

    if (name === 'telefone') {
      processedValue = value.replace(/[^0-9]/g, ''); 
    }

    setFormData(prevState => ({
      ...prevState,
      [name]: processedValue 
    }));

    if (errors[name]) {
      setErrors(prevErrors => ({
        ...prevErrors,
        [name]: null
      }));
    }
  };

  const handleOpenCreateModal = () => {
    setFormData({ nome: '', telefone: '', email: '' }); 
    setEditingClientId(null); 
    setErrors({});
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (cliente) => {
    setFormData({ 
      nome: cliente.nome, 
      telefone: cliente.telefone, 
      email: cliente.email 
    });
    setEditingClientId(cliente.id); 
    setErrors({});
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  // 1. ALTERAÇÃO AQUI: Validação de 'minLength' no handleSubmit
  const handleSubmit = async (e) => {
    e.preventDefault(); 
    setErrors({}); 

    // Adicionamos esta verificação:
    // Se o telefone foi preenchido E tem menos de 11 dígitos...
    if (formData.telefone && formData.telefone.length < 11) {
      setErrors({ telefone: "O telefone deve ter 11 dígitos (DDD + número)." });
      return; // Para a submissão
    }
    // Fim da verificação

    try {
      if (editingClientId) {
        await api.put(`/clientes/${editingClientId}/`, formData);
      } else {
        await api.post('/clientes/', formData);
      }
      
      handleCloseModal(); 
      fetchClientes();    
      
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
      <h2>Gestão de Clientes</h2>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <input 
          type="text"
          placeholder="Buscar cliente por nome..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ width: '300px' }}
        />
        
        <button onClick={handleOpenCreateModal}>Novo Cliente</button>
      </div>

      <table>
        {/* ... (thead da tabela) ... */}
        <thead>
          <tr>
            <th>ID</th>
            <th>Nome</th>
            <th>Telefone</th>
            <th>E-mail</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {clientes.map((cliente) => (
            <tr key={cliente.id}>
              <td>{cliente.id}</td>
              <td>{cliente.nome}</td>
              <td>{cliente.telefone}</td>
              <td>{cliente.email}</td>
              <td className="acoes">
                <button 
                  className="btn-secundario" 
                  onClick={() => handleOpenEditModal(cliente)}
                >
                  Editar
                </button>
                <button 
                  className="btn-perigo" 
                  onClick={() => handleDelete(cliente.id)}
                >
                  Excluir
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <Modal 
        title={editingClientId ? "Editar Cliente" : "Cadastrar Novo Cliente"} 
        isOpen={isModalOpen} 
        onClose={handleCloseModal}
      >
        <form onSubmit={handleSubmit}>
          {/* ... (campo nome) ... */}
          <div className="form-grupo">
            <label htmlFor="nome">Nome:</label>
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
          
          {/* ... (campo email) ... */}
          <div className="form-grupo">
            <label htmlFor="email">E-mail:</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
            {errors.email && <small className="alerta-erro-campo">{errors.email}</small>}
          </div>

          {/* 2. ALTERAÇÃO AQUI: Adicionado 'minLength' ao input */}
          <div className="form-grupo">
            <label htmlFor="telefone">Telefone (DDD + Número):</label>
            <input
              type="tel"
              id="telefone"
              name="telefone"
              value={formData.telefone}
              onChange={handleChange}
              maxLength="11"
              minLength="11" // Adicionado
              placeholder="Ex: 11999998888"
            />
            {/* Este 'small' agora mostrará o erro do 'handleSubmit' */}
            {errors.telefone && <small className="alerta-erro-campo">{errors.telefone}</small>}
          </div>
          
          {errors.geral && <p className="alerta-erro">{errors.geral}</p>}

          <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
            <button type="button" className="btn-secundario" onClick={handleCloseModal}>
              Cancelar
            </button>
            <button type="submit" className="btn-destaque">
              Salvar Cliente
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Clientes;