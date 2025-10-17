import React, { useRef } from 'react';
import { View } from '../types';
import type { Card } from '../types';
import BackIcon from './icons/BackIcon';

interface ConfigurationProps {
  collections: Record<string, Card[]>;
  setCollections: (updater: (prevCollections: Record<string, Card[]>) => Record<string, Card[]> | Record<string, Card[]>) => void;
  onAccessCollection: () => void;
  setView: (view: View) => void;
  layout: { backgroundColor: string; backgroundImage: string | null };
  setLayout: (layout: { backgroundColor: string; backgroundImage: string | null }) => void;
}

const PRESET_COLORS = ['#111827', '#1f2937', '#374151', '#064e3b', '#1e3a8a', '#4c1d95'];

const Configuration: React.FC<ConfigurationProps> = ({ collections, setCollections, onAccessCollection, setView, layout, setLayout }) => {

  const importInputRef = useRef<HTMLInputElement>(null);

  const handleColorChange = (color: string) => {
    setLayout({ backgroundColor: color, backgroundImage: null });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLayout({ ...layout, backgroundImage: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setLayout({ ...layout, backgroundImage: null });
    const fileInput = document.getElementById('bg-image-upload') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  };

  const handleImportClick = () => {
    importInputRef.current?.click();
  };

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            const content = event.target?.result;
            if (typeof content !== 'string') throw new Error("File content is not a string");
            
            const importedData = JSON.parse(content);
            
            // Handle full collections object: Record<string, Card[]>
            if (typeof importedData === 'object' && !Array.isArray(importedData) && importedData !== null) {
                let newCardsCount = 0;
                setCollections(prevCollections => {
                    const newCollections = { ...prevCollections };
                    for (const collectionName in importedData) {
                        if (Object.prototype.hasOwnProperty.call(importedData, collectionName)) {
                            const importedCards = importedData[collectionName];
                            if(Array.isArray(importedCards) && importedCards.every(c => 'id' in c)) {
                                const existingCollection = newCollections[collectionName] || [];
                                const existingIds = new Set(existingCollection.map(c => c.id));
                                const newUniqueCards = importedCards.filter(c => !existingIds.has(c.id));
                                
                                newCollections[collectionName] = [...existingCollection, ...newUniqueCards];
                                newCardsCount += newUniqueCards.length;
                            }
                        }
                    }
                    return newCollections;
                });
                if (newCardsCount > 0) {
                    alert(`${newCardsCount} novas cartas foram adicionadas às suas coleções!`);
                } else {
                    alert('Nenhuma carta nova foi adicionada. As cartas importadas já existem ou o formato do arquivo é inválido.');
                }
            } 
            // Handle simple array of cards: Card[] (backward compatibility)
            else if (Array.isArray(importedData) && importedData.every(c => 'id' in c && 'name' in c && 'image' in c)) {
                setCollections(prevCollections => {
                    const myCollection = prevCollections['Minha Coleção'] || [];
                    const existingIds = new Set(myCollection.map(c => c.id));
                    const newUniqueCards = importedData.filter(c => !existingIds.has(c.id));
                    
                    if (newUniqueCards.length > 0) {
                      alert(`${newUniqueCards.length} novas cartas foram adicionadas à "Minha Coleção"!`);
                    } else {
                      alert('Nenhuma carta nova foi adicionada. As cartas importadas já existem na sua coleção.');
                    }

                    return {
                      ...prevCollections,
                      'Minha Coleção': [...myCollection, ...newUniqueCards]
                    };
                });
            } else {
                throw new Error('Invalid JSON format for cards.');
            }
        } catch (err) {
            console.error("Error importing collection:", err);
            alert("Falha ao importar a coleção. Verifique o formato do arquivo .json.");
        }
    };
    reader.readAsText(file);
    if(e.target) e.target.value = ''; // Reset file input
  };


  return (
    <div className="min-h-screen p-4 sm:p-6 md:p-8">
      <div className="max-w-2xl mx-auto">
        <header className="flex items-center mb-8">
          <button
            onClick={() => setView(View.Arena)}
            className="text-gray-400 hover:text-cyan-400 transition-colors mr-4"
            aria-label="Voltar para Arena"
          >
            <BackIcon className="w-8 h-8" />
          </button>
          <h1 className="text-4xl font-bold text-white">Configurações</h1>
        </header>

        <div className="space-y-8">
          <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
            <h2 className="text-2xl font-semibold mb-4 text-cyan-400">Aparência</h2>
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Cor de Fundo</label>
                    <div className="flex items-center gap-3">
                        {PRESET_COLORS.map(color => (
                            <button
                                key={color}
                                onClick={() => handleColorChange(color)}
                                className={`w-8 h-8 rounded-full transition-transform hover:scale-110 ${layout.backgroundColor === color && !layout.backgroundImage ? 'ring-2 ring-offset-2 ring-offset-gray-800 ring-cyan-400' : ''}`}
                                style={{ backgroundColor: color }}
                                aria-label={`Mudar fundo para ${color}`}
                            />
                        ))}
                        <input
                            type="color"
                            value={layout.backgroundColor}
                            onChange={(e) => handleColorChange(e.target.value)}
                            className="w-10 h-10 p-0 border-none rounded-full cursor-pointer bg-gray-700"
                            title="Escolher cor customizada"
                        />
                    </div>
                </div>
                 <div>
                    <label htmlFor="bg-image-upload" className="block text-sm font-medium text-gray-300 mb-2">Imagem de Fundo</label>
                    <input
                        type="file"
                        id="bg-image-upload"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-cyan-600 file:text-white hover:file:bg-cyan-500"
                    />
                </div>
                {layout.backgroundImage && (
                    <button
                        onClick={handleRemoveImage}
                        className="w-full mt-2 px-4 py-2 rounded-md bg-red-600 hover:bg-red-500 font-semibold transition-colors text-sm"
                    >
                        Remover Imagem de Fundo
                    </button>
                )}
            </div>
          </div>
          
          <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
            <h2 className="text-2xl font-semibold mb-4 text-cyan-400">Coleção de Cartas</h2>
            <p className="text-gray-300 mb-4">Gerencie sua coleção para adicionar, editar ou remover cartas. Esta área é protegida por senha.</p>
            <div className="space-y-3">
              <button 
                onClick={onAccessCollection}
                className="w-full px-4 py-3 rounded-md bg-emerald-600 hover:bg-emerald-500 font-semibold transition-colors"
              >
                Gerenciar minha Coleção
              </button>
              <button 
                onClick={handleImportClick}
                className="w-full px-4 py-3 rounded-md bg-sky-600 hover:bg-sky-500 font-semibold transition-colors"
              >
                Importar Coleção
              </button>
              <input type="file" ref={importInputRef} onChange={handleFileSelected} className="hidden" accept=".json" />
              <p className="text-gray-400 text-xs text-center !mt-2">
                Formato de arquivo: (.json)
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Configuration;