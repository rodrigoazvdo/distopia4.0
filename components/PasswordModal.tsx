
import React, { useState } from 'react';

interface PasswordModalProps {
  onClose: () => void;
  onSubmit: (password: string) => void;
  errorMessage: string | null;
}

const PasswordModal: React.FC<PasswordModalProps> = ({ onClose, onSubmit, errorMessage }) => {
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(password);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-lg p-8 max-w-sm w-full mx-4 shadow-2xl">
        <h2 className="text-xl font-bold mb-4 text-cyan-400">Acesso Restrito</h2>
        <p className="text-gray-300 mb-6">Por favor, insira a senha para acessar a coleção.</p>
        <form onSubmit={handleSubmit}>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-gray-700 text-white p-3 rounded-md border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            placeholder="Senha"
            autoFocus
          />
          {errorMessage && <p className="text-red-400 text-sm mt-2">{errorMessage}</p>}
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
              Entrar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PasswordModal;
