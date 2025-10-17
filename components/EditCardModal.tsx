import React, { useState, useEffect } from 'react';
import type { Card } from '../types';

interface EditCardModalProps {
  card: Card;
  onUpdate: (updatedCard: Card) => void;
  onClose: () => void;
}

const EditCardModal: React.FC<EditCardModalProps> = ({ card, onUpdate, onClose }) => {
  const [name, setName] = useState(card.name);
  const [description, setDescription] = useState(card.description);

  useEffect(() => {
    setName(card.name);
    setDescription(card.description);
  }, [card]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdate({ ...card, name, description });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4 shadow-2xl">
        <h2 className="text-2xl font-bold mb-4 text-cyan-400">Editar Carta</h2>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <img src={card.image} alt={card.name} className="w-full h-48 object-contain rounded-md bg-gray-700" />
            <div>
              <label htmlFor="edit-name" className="block text-sm font-medium text-gray-300 mb-1">Nome</label>
              <input 
                type="text" 
                id="edit-name" 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                className="w-full bg-gray-700 text-white p-2 rounded-md border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500" 
              />
            </div>
            <div>
              <label htmlFor="edit-description" className="block text-sm font-medium text-gray-300 mb-1">Descrição</label>
              <textarea 
                id="edit-description" 
                value={description} 
                onChange={(e) => setDescription(e.target.value)} 
                rows={4} 
                className="w-full bg-gray-700 text-white p-2 rounded-md border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              ></textarea>
            </div>
          </div>
          <div className="mt-6 flex justify-end space-x-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-md bg-gray-600 hover:bg-gray-500 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-md bg-cyan-600 hover:bg-cyan-500 font-semibold transition-colors"
            >
              Salvar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditCardModal;
