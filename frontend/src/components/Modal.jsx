// src/components/Modal.jsx
import React from 'react';

// Este é um componente de modal simples e reutilizável
const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) {
    return null; // Não renderiza nada se não estiver aberto
  }

  return (
    // O 'overlay' é o fundo escuro
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{title}</h3>
          <button onClick={onClose} className="modal-close-btn">&times;</button>
        </div>
        <div className="modal-body">
          {children} {/* O conteúdo (nosso formulário) virá aqui */}
        </div>
      </div>
    </div>
  );
};

export default Modal;