import React, { useState, useRef } from 'react';
import type { Card } from '../types';
import { View } from '../types';
import BackIcon from './icons/BackIcon';
import TrashIcon from './icons/TrashIcon';
import PencilIcon from './icons/PencilIcon';
import EditCardModal from './EditCardModal';
import UploadIcon from './icons/UploadIcon';

// --- SUB-COMPONENTS ---

interface AddCardFormProps {
  collectionName: string;
  onAddCard: (collectionName: string, newCard: Omit<Card, 'id'>) => void;
  onAddMultipleCards: (collectionName: string, newCards: Omit<Card, 'id'>[]) => void;
}

const AddCardForm: React.FC<AddCardFormProps> = ({ collectionName, onAddCard, onAddMultipleCards }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const resetForm = () => {
    setName('');
    setDescription('');
    setImage(null);
    setError(null);
    const fileInput = document.getElementById(`image-upload-${collectionName}`) as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  };

  const processMultipleFiles = (files: FileList) => {
    const imageFiles = Array.from(files).filter(file => file.type.startsWith('image/'));
    if (imageFiles.length === 0) return;

    const newCardsData: Omit<Card, 'id'>[] = [];
    let filesProcessed = 0;

    imageFiles.forEach((file: File) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        newCardsData.push({
          name: file.name.replace(/\.[^/.]+$/, ""), // Use filename as name
          description: '',
          image: reader.result as string,
        });
        filesProcessed++;
        if (filesProcessed === imageFiles.length) {
          onAddMultipleCards(collectionName, newCardsData);
          resetForm();
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (files.length > 1) {
      processMultipleFiles(files);
    } else {
      const file = files[0];
      const reader = new FileReader();
      reader.onloadend = () => setImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleAddCard = () => {
    if (!image) {
      setError('A imagem é obrigatória.');
      return;
    }
    onAddCard(collectionName, { name, description, image });
    resetForm();
  };
  
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      processMultipleFiles(files);
    }
  };

  return (
    <div className="bg-gray-800 p-6 rounded-lg shadow-lg self-start">
      <h3 className="text-xl font-semibold mb-4 text-cyan-400">Adicionar Nova Carta</h3>
      <div className="space-y-4">
        <div>
          <label htmlFor={`name-${collectionName}`} className="block text-sm font-medium text-gray-300 mb-1">Nome</label>
          <input type="text" id={`name-${collectionName}`} value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-gray-700 text-white p-2 rounded-md border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500" />
        </div>
        <div>
          <label htmlFor={`description-${collectionName}`} className="block text-sm font-medium text-gray-300 mb-1">Descrição</label>
          <textarea id={`description-${collectionName}`} value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="w-full bg-gray-700 text-white p-2 rounded-md border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500"></textarea>
        </div>
        <div onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop} className={`relative p-4 border-2 border-dashed rounded-lg transition-colors ${isDragging ? 'border-cyan-400 bg-gray-700/50' : 'border-gray-600'}`}>
          <div className="text-center">
            <UploadIcon className="w-10 h-10 mx-auto mb-2 text-gray-500" />
            <label htmlFor={`image-upload-${collectionName}`} className="font-medium text-cyan-500 hover:text-cyan-400 cursor-pointer">Clique para carregar</label>
            <span className="text-gray-400"> ou arraste e solte</span>
            <p className="text-xs text-gray-500 mt-1">Imagens (PNG, JPG, etc.)</p>
            <input type="file" id={`image-upload-${collectionName}`} accept="image/*" multiple onChange={handleImageUpload} className="hidden"/>
          </div>
          {image && <img src={image} alt="Preview" className="mt-4 rounded-md max-h-40 mx-auto" />}
        </div>
        {error && <p className="text-red-400 text-sm">{error}</p>}
        <button onClick={handleAddCard} className="w-full py-3 bg-cyan-600 text-white font-bold rounded-lg hover:bg-cyan-500 transition-colors">Adicionar Carta</button>
      </div>
    </div>
  );
};


// --- MAIN COMPONENT ---

interface CollectionManagerProps {
  collections: Record<string, Card[]>;
  setCollections: (updater: (prev: Record<string, Card[]>) => Record<string, Card[]>) => void;
  setView: (view: View) => void;
}

const CollectionManager: React.FC<CollectionManagerProps> = ({ collections, setCollections, setView }) => {
  const [editingState, setEditingState] = useState<{ card: Card, collectionName: string } | null>(null);
  const importInputRef = useRef<HTMLInputElement>(null);
  const [importTargetCollection, setImportTargetCollection] = useState<string | null>(null);

  const handleAddCard = (collectionName: string, newCardData: Omit<Card, 'id'>) => {
    const newCard: Card = {
      ...newCardData,
      id: new Date().toISOString(),
    };
    setCollections(prev => ({
      ...prev,
      [collectionName]: [...(prev[collectionName] || []), newCard]
    }));
  };

  const handleAddMultipleCards = (collectionName: string, newCardsData: Omit<Card, 'id'>[]) => {
    const newCards: Card[] = newCardsData.map((cardData, index) => ({
      ...cardData,
      id: new Date().toISOString() + `-${index}`,
    }));
    setCollections(prev => ({
      ...prev,
      [collectionName]: [...(prev[collectionName] || []), ...newCards]
    }));
  };

  const deleteCard = (collectionName: string, cardId: string) => {
    if (window.confirm('Tem certeza que deseja apagar esta carta?')) {
      setCollections(prev => ({
        ...prev,
        [collectionName]: prev[collectionName].filter(card => card.id !== cardId)
      }));
    }
  };

  const handleClearCollection = (collectionName: string) => {
    if (window.confirm(`Tem certeza que deseja apagar TODAS as cartas da coleção "${collectionName}"? Esta ação não pode ser desfeita.`)) {
        setCollections(prev => ({
            ...prev,
            [collectionName]: []
        }));
    }
  };

  const handleUpdateCard = (updatedCard: Card) => {
    if (!editingState) return;
    const { collectionName } = editingState;
    setCollections(prev => ({
      ...prev,
      [collectionName]: prev[collectionName].map(card => card.id === updatedCard.id ? updatedCard : card)
    }));
    setEditingState(null);
  };
  
  const handleExport = () => {
    // FIX: Add Array.isArray check to safely access 'length' property on collection arrays.
    if (Object.values(collections).every(arr => Array.isArray(arr) && arr.length === 0)) {
      alert('Todas as coleções estão vazias. Não há nada para exportar.');
      return;
    }
    const jsonString = JSON.stringify(collections, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'supertrunfo-colecoes.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
  
  const handleImportClick = (collectionName: string) => {
    setImportTargetCollection(collectionName);
    importInputRef.current?.click();
  };

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!importTargetCollection) return;

    const file = e.target.files?.[0];
    if (!file) {
      setImportTargetCollection(null);
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            const content = event.target?.result;
            if (typeof content !== 'string') throw new Error("O conteúdo do arquivo não é uma string");
            
            const importedCards: unknown = JSON.parse(content);
            
            if (Array.isArray(importedCards) && importedCards.every(c => 'id' in c && 'name' in c && 'image' in c)) {
                setCollections(prevCollections => {
                    const targetCollection = prevCollections[importTargetCollection] || [];
                    const existingIds = new Set(targetCollection.map(c => c.id));
                    const newUniqueCards = importedCards.filter(c => !existingIds.has(c.id));
                    
                    if (newUniqueCards.length > 0) {
                      alert(`${newUniqueCards.length} novas cartas foram adicionadas à coleção "${importTargetCollection}"!`);
                    } else {
                      alert('Nenhuma carta nova foi adicionada. As cartas importadas já existem nesta coleção.');
                    }

                    return {
                      ...prevCollections,
                      [importTargetCollection]: [...targetCollection, ...newUniqueCards]
                    };
                });
            } else {
                throw new Error('Formato JSON inválido. O arquivo deve conter um array de cartas.');
            }
        } catch (err) {
            console.error(`Erro ao importar para ${importTargetCollection}:`, err);
            alert(`Falha ao importar a coleção. Verifique o formato do arquivo .json.`);
        } finally {
           setImportTargetCollection(null);
        }
    };
    reader.readAsText(file);
    if(e.target) e.target.value = ''; // Reset file input
  };

  return (
    <div className="min-h-screen p-4 sm:p-6 md:p-8">
      <input 
        type="file" 
        ref={importInputRef} 
        onChange={handleFileSelected} 
        className="hidden" 
        accept=".json" 
      />
      <div className="max-w-7xl mx-auto">
        <header className="flex flex-col sm:flex-row items-start sm:items-center sm:justify-between gap-4 mb-8">
           <div className="flex items-center">
             <button
              onClick={() => setView(View.Configuration)}
              className="text-gray-400 hover:text-cyan-400 transition-colors mr-4"
              aria-label="Voltar"
            >
              <BackIcon className="w-8 h-8" />
            </button>
            <h1 className="text-4xl font-bold text-white">Gerenciar Coleções</h1>
          </div>
          <button 
            onClick={handleExport}
            className="w-full sm:w-auto px-4 py-2 rounded-md bg-gray-600 hover:bg-gray-500 font-semibold transition-colors flex items-center justify-center gap-2"
          >
            <UploadIcon className="w-5 h-5" />
            Exportar Todas as Coleções (.json)
          </button>
        </header>

        <div className="space-y-12">
            {Object.entries(collections).map(([collectionName, cards]) => (
                <section key={collectionName} className="bg-gray-900/50 p-6 rounded-xl shadow-lg border border-gray-700">
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6 border-b-2 border-gray-700 pb-3">
                        <h2 className="text-3xl font-bold text-cyan-400">{collectionName}</h2>
                         <div className="flex items-center gap-2 flex-wrap self-start sm:self-center">
                            <button
                                onClick={() => handleImportClick(collectionName)}
                                className="flex items-center justify-center gap-2 px-3 py-2 text-sm font-semibold text-white bg-sky-600 rounded-md hover:bg-sky-500 transition-colors"
                                title={`Importar para ${collectionName}`}
                            >
                                <UploadIcon className="w-4 h-4" />
                                Importar (.json)
                            </button>
                            {Array.isArray(cards) && cards.length > 0 && (
                                <button
                                    onClick={() => handleClearCollection(collectionName)}
                                    className="flex items-center justify-center gap-2 px-3 py-2 text-sm font-semibold text-white bg-red-600 rounded-md hover:bg-red-500 transition-colors"
                                    title={`Limpar toda a coleção ${collectionName}`}
                                >
                                    <TrashIcon className="w-4 h-4" />
                                    Limpar Coleção
                                </button>
                            )}
                        </div>
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-1">
                            <AddCardForm 
                              collectionName={collectionName}
                              onAddCard={handleAddCard}
                              onAddMultipleCards={handleAddMultipleCards}
                            />
                        </div>
                        <div className="lg:col-span-2">
                            {/* FIX: Add Array.isArray check to safely access 'length' property on 'cards'. */}
                            <h3 className="text-xl font-semibold mb-4 text-gray-300">Cartas na Coleção ({Array.isArray(cards) ? cards.length : 0})</h3>
                            {/* FIX: Add Array.isArray check to safely access 'length' and 'map' on 'cards', preventing runtime errors. */}
                            {(!Array.isArray(cards) || cards.length === 0) ? (
                                <div className="flex items-center justify-center h-48 bg-gray-800 rounded-lg">
                                    <p className="text-gray-500">Nenhuma carta nesta coleção.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                                    {cards.map(card => (
                                        <div key={card.id} className="bg-gray-800 rounded-lg overflow-hidden relative group">
                                            <img src={card.image} alt={card.name} className="w-full h-48 object-cover" />
                                            <div className="p-4">
                                                <h3 className="font-bold text-lg truncate">{card.name || 'Carta sem nome'}</h3>
                                                <p className="text-gray-400 text-sm h-10 overflow-hidden">{card.description}</p>
                                            </div>
                                            <div className="absolute top-2 right-2 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button onClick={() => setEditingState({ card, collectionName })} title="Editar" className="p-2 bg-blue-600 rounded-full text-white">
                                                    <PencilIcon className="w-5 h-5" />
                                                </button>
                                                <button onClick={() => deleteCard(collectionName, card.id)} title="Apagar" className="p-2 bg-red-600 rounded-full text-white">
                                                    <TrashIcon className="w-5 h-5" />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </section>
            ))}
        </div>

      </div>
      {editingState && (
        <EditCardModal
          card={editingState.card}
          onUpdate={handleUpdateCard}
          onClose={() => setEditingState(null)}
        />
      )}
    </div>
  );
};

export default CollectionManager;