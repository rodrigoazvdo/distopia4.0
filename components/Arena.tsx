import React, { useState, useMemo } from 'react';
import type { Card } from '../types';
import { View } from '../types';
import CardComponent from './CardComponent';
import GearIcon from './icons/GearIcon';
import CardModal from './CardModal';
import BackIcon from './icons/BackIcon';

const COMBINATION_MODES = {
  'Uno': { name: 'Uno', count: 1 },
  'Double': { name: 'Double', count: 2 },
  'Tríade': { name: 'Tríade', count: 3 },
  'Full': { name: 'Full', count: 5 }, // 4 predefined + 1 user's
};

// FIX: Define an interface for game modes to provide a consistent shape, making properties like `isUnlimited` optional and accessible without type errors.
interface GameMode {
  name: string;
  limit: number | null;
  description: string;
  isUnlimited?: boolean;
}

const GAME_MODES: Record<string, GameMode> = {
    'Torneio': { name: 'Torneio', limit: 5, description: "Batalha rápida com 5 cartas." },
    'Confronto': { name: 'Confronto', limit: 10, description: "Use 10 cartas para vencer." },
    'Batalha': { name: 'Batalha', limit: 15, description: "Um desafio com 15 cartas." },
    'Desafio': { name: 'Desafio', limit: 20, description: "Prove seu valor com 20 cartas." },
    'Supremo': { name: 'Supremo', limit: null, description: "Use todas as cartas selecionadas." },
    'Unlimited': { name: 'Unlimited', limit: null, isUnlimited: true, description: "Jogue sem parar com um baralho que se reembaralha." },
};

type GameStep = 'COMBINATION_SELECTION' | 'COLLECTION_SELECTION' | 'GAME_MODE_SELECTION' | 'GAME_STARTED';
type CombinationType = keyof typeof COMBINATION_MODES | null;
type GameModeType = keyof typeof GAME_MODES | null;


interface ArenaProps {
  collections: Record<string, Card[]>;
  setCollections: (updater: (prevCollections: Record<string, Card[]>) => Record<string, Card[]> | Record<string, Card[]>) => void;
  setView: (view: View) => void;
}

const Arena: React.FC<ArenaProps> = ({ collections, setCollections, setView }) => {
  const [drawnCard, setDrawnCard] = useState<Card | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [modalCard, setModalCard] = useState<Card | null>(null);
  
  const [step, setStep] = useState<GameStep>('COMBINATION_SELECTION');
  const [combinationType, setCombinationType] = useState<CombinationType>(null);
  const [gameMode, setGameMode] = useState<GameModeType>(null);
  const [selectedCollectionNames, setSelectedCollectionNames] = useState<string[]>([]);
  
  const [roundDeck, setRoundDeck] = useState<Card[]>([]);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isRoundOver, setIsRoundOver] = useState(false);

  const availableCollections = useMemo(() => collections, [collections]);

  const handleCombinationSelect = (type: CombinationType) => {
    setCombinationType(type);
    if (type === 'Full') {
      const allCollections = Object.keys(availableCollections).filter(name => availableCollections[name] && availableCollections[name].length > 0);
      setSelectedCollectionNames(allCollections);
      setStep('GAME_MODE_SELECTION');
    } else {
      setSelectedCollectionNames([]);
      setStep('COLLECTION_SELECTION');
    }
  };
  
  const handleCollectionToggle = (name: string) => {
    if (!combinationType) return;
    const maxSelections = COMBINATION_MODES[combinationType].count;
    
    setSelectedCollectionNames(prev => {
        const isSelected = prev.includes(name);
        if (isSelected) {
            return prev.filter(item => item !== name);
        } else {
            if (prev.length < maxSelections) {
                return [...prev, name];
            }
            return prev;
        }
    });
  };

  const startGame = (collectionNames: string[], selectedGameMode: GameModeType) => {
    if (!selectedGameMode) return;

    const combinedDeck = collectionNames.flatMap(name => availableCollections[name] || []);
    let finalDeck = [...combinedDeck].sort(() => 0.5 - Math.random()); // Shuffle

    const modeDetails = GAME_MODES[selectedGameMode];
    if (modeDetails.limit) {
        finalDeck = finalDeck.slice(0, modeDetails.limit);
    }
    
    setGameMode(selectedGameMode);
    setRoundDeck(finalDeck);
    setSelectedCollectionNames(collectionNames);
    setCurrentCardIndex(0);
    setDrawnCard(null);
    setIsRoundOver(false);
    setStep('GAME_STARTED');
  };

  const drawCard = () => {
    if (isRoundOver || !gameMode) return;

    setIsDrawing(true);
    setTimeout(() => {
      setDrawnCard(roundDeck[currentCardIndex]);
      const nextIndex = currentCardIndex + 1;
      
      if (Array.isArray(roundDeck) && nextIndex >= roundDeck.length) {
          if (GAME_MODES[gameMode]?.isUnlimited) {
              const shuffled = [...roundDeck].sort(() => 0.5 - Math.random());
              setRoundDeck(shuffled);
              setCurrentCardIndex(0);
          } else {
              setIsRoundOver(true);
          }
      } else {
          setCurrentCardIndex(nextIndex);
      }

      setIsDrawing(false);
    }, 500);
  };
  
  const handleRestart = () => {
      setStep('COMBINATION_SELECTION');
      setCombinationType(null);
      setGameMode(null);
      setSelectedCollectionNames([]);
      setRoundDeck([]);
      setCurrentCardIndex(0);
      setDrawnCard(null);
      setIsRoundOver(false);
  }

  const renderCombinationSelection = () => (
    <div className="z-10 text-center">
        <h1 className="text-5xl font-bold text-white tracking-wider">ARENA</h1>
        <p className="text-cyan-400 mt-2 mb-8">Passo 1: Selecione a combinação de coleções</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-md mx-auto">
            {Object.values(COMBINATION_MODES).map(mode => (
                <button
                    key={mode.name}
                    onClick={() => handleCombinationSelect(mode.name as CombinationType)}
                    className="px-6 py-4 bg-gray-800 text-white font-bold rounded-lg border border-cyan-500 shadow-lg hover:bg-cyan-700 hover:border-cyan-400 transform hover:scale-105 transition-all duration-300"
                >
                    <span className="text-xl">{mode.name}</span>
                    <span className="block text-sm text-cyan-400">
                      {mode.name === 'Full' ? 'Todas as Coleções' : `Combine ${mode.count} Coleç${mode.count > 1 ? 'ões' : 'ão'}`}
                    </span>
                </button>
            ))}
        </div>
        {// Add Array.isArray check to act as a type guard, preventing errors when cards' type is inferred as 'unknown'.
        Array.isArray(collections['Minha Coleção']) && collections['Minha Coleção'].length === 0 && <p className="text-yellow-400 mt-8">Sua coleção pessoal está vazia. Adicione cartas nas configurações ou importe uma coleção.</p>}
    </div>
  );

  const renderCollectionSelection = () => {
    if (!combinationType) return null;
    const maxSelections = COMBINATION_MODES[combinationType].count;
    const canStart = selectedCollectionNames.length === maxSelections;

    return (
      <div className="z-10 text-center max-w-2xl w-full">
        <h1 className="text-4xl font-bold text-white tracking-wider">Modo {combinationType}</h1>
        <p className="text-cyan-400 mt-2 mb-8">Passo 2: Selecione {maxSelections} coleç{maxSelections > 1 ? 'ões' : 'ão'} para a batalha.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mx-auto">
          {Object.entries(availableCollections).map(([name, collectionCards]) => {
            const isSelected = selectedCollectionNames.includes(name);
            const collectionExists = Array.isArray(collectionCards);
            const isDisabled = !collectionExists || collectionCards.length === 0;
            return (
              <button
                key={name}
                onClick={() => !isDisabled && handleCollectionToggle(name)}
                disabled={isDisabled}
                className={`p-4 rounded-lg border-2 transition-all duration-200 ${isSelected ? 'bg-cyan-900 border-cyan-400 scale-105' : 'bg-gray-800 border-gray-600 hover:border-cyan-500'} ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                <span className="text-lg font-bold">{name}</span>
                <span className="block text-sm text-gray-400">({collectionExists ? collectionCards.length : 0} cartas)</span>
              </button>
            )
          })}
        </div>
        <div className="mt-8 flex justify-center items-center gap-4">
            <button onClick={() => setStep('COMBINATION_SELECTION')} className="px-6 py-3 rounded-md bg-gray-600 hover:bg-gray-500 font-semibold transition-colors">Voltar</button>
            <button 
              onClick={() => setStep('GAME_MODE_SELECTION')}
              disabled={!canStart}
              className="px-8 py-3 rounded-md bg-emerald-600 hover:bg-emerald-500 font-semibold transition-colors disabled:bg-gray-700 disabled:text-gray-500 disabled:cursor-not-allowed"
            >
              Próximo
            </button>
        </div>
      </div>
    );
  };

  const renderGameModeSelection = () => {
    const combinedDeck = selectedCollectionNames.flatMap(name => availableCollections[name] || []);
    
    return (
        <div className="z-10 text-center max-w-4xl w-full">
            <h1 className="text-4xl font-bold text-white tracking-wider">Modo de Jogo</h1>
            <p className="text-cyan-400 mt-2 mb-8">Passo 3: Escolha as regras da partida. ({combinedDeck.length} cartas disponíveis)</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mx-auto">
                {Object.entries(GAME_MODES).map(([key, mode]) => {
                    const isDisabled = mode.limit != null && combinedDeck.length < mode.limit;
                    return (
                        <button
                            key={key}
                            onClick={() => !isDisabled && startGame(selectedCollectionNames, key as GameModeType)}
                            disabled={isDisabled}
                            className="px-6 py-4 bg-gray-800 text-white font-bold rounded-lg border border-cyan-500 shadow-lg hover:bg-cyan-700 hover:border-cyan-400 transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-gray-800 disabled:hover:scale-100"
                        >
                            <span className="text-xl">{mode.name}</span>
                            <span className="block text-sm text-cyan-400 h-12">{mode.description}</span>
                            {isDisabled && <span className="block text-xs text-red-400 mt-1">Cartas insuficientes</span>}
                        </button>
                    )
                })}
            </div>
            <div className="mt-8 flex justify-center items-center gap-4">
                <button onClick={() => combinationType === 'Full' ? setStep('COMBINATION_SELECTION') : setStep('COLLECTION_SELECTION')} className="px-6 py-3 rounded-md bg-gray-600 hover:bg-gray-500 font-semibold transition-colors">Voltar</button>
            </div>
        </div>
    )
  };

  const renderGameArena = () => (
    <>
        <button
          onClick={handleRestart}
          className="absolute top-6 left-6 text-gray-400 hover:text-cyan-400 transition-colors z-20"
          aria-label="Encerrar Partida"
          title="Encerrar Partida"
        >
          <BackIcon className="w-8 h-8" />
        </button>
        <div className="z-10 text-center mb-8 max-w-4xl">
            <h1 className="text-5xl font-bold text-white tracking-wider">ARENA</h1>
            <p className="text-cyan-400">
              {gameMode && GAME_MODES[gameMode]?.isUnlimited 
                ? `Carta ${currentCardIndex + 1}` 
                : `Carta ${currentCardIndex > 0 ? currentCardIndex : 1} de ${roundDeck.length}`}
            </p>
            <p className="text-xs text-gray-400 mt-1">Coleções em jogo: {selectedCollectionNames.join(', ')}</p>
        </div>

        <div className={`transition-all duration-500 w-full max-w-4xl mb-8 flex items-center justify-center min-h-[500px] ${isDrawing ? 'transform scale-90 opacity-0' : 'transform scale-100 opacity-100'}`}>
            {drawnCard ? (
              <div
                className="flex flex-col md:flex-row items-center justify-center gap-8 w-full cursor-pointer"
                onClick={() => setModalCard(drawnCard)}
                title="Clique para ampliar a carta"
              >
                <div className="w-full max-w-sm flex-shrink-0">
                  <CardComponent card={drawnCard} showInfo={false} />
                </div>
                <div className="w-full max-w-sm bg-gray-800 p-6 rounded-lg shadow-lg border border-cyan-500/20 self-stretch flex flex-col">
                  <h3 className="text-3xl font-bold text-center text-cyan-400">{drawnCard.name}</h3>
                  <div className="w-1/3 h-px bg-cyan-500/50 my-4 mx-auto"></div>
                  <p className="text-gray-300 text-center text-base flex-grow overflow-y-auto">
                    {drawnCard.description}
                  </p>
                </div>
              </div>
            ) : (
            <div className="bg-gray-800 border-2 border-dashed border-gray-600 rounded-xl w-full max-w-sm aspect-[7/9] flex items-center justify-center">
                <p className="text-gray-400 text-center p-4">
                Aguardando sorteio...
                </p>
            </div>
            )}
        </div>
        
        {isRoundOver ? (
            <div className="z-10 text-center">
                 <p className="text-2xl font-bold text-green-400 mb-4">Fim da rodada! Todas as cartas foram sorteadas.</p>
                 <button
                    onClick={handleRestart}
                    className="px-8 py-4 bg-emerald-600 text-white font-bold rounded-lg shadow-lg hover:bg-emerald-500 transform hover:scale-105 transition-all duration-300"
                >
                    Jogar Novamente
                </button>
            </div>
        ) : (
             <button
                onClick={drawCard}
                disabled={isDrawing || !Array.isArray(roundDeck) || roundDeck.length === 0}
                className="z-10 px-8 py-4 bg-cyan-600 text-white font-bold rounded-lg shadow-lg hover:bg-cyan-500 transform hover:scale-105 transition-all duration-300 disabled:bg-gray-500 disabled:cursor-not-allowed disabled:scale-100"
            >
                {isDrawing ? 'Sorteando...' : 'Sortear Carta'}
            </button>
        )}
    </>
  );

  const renderContent = () => {
    switch(step) {
      case 'COMBINATION_SELECTION':
        return renderCombinationSelection();
      case 'COLLECTION_SELECTION':
        return renderCollectionSelection();
      case 'GAME_MODE_SELECTION':
        return renderGameModeSelection();
      case 'GAME_STARTED':
        return renderGameArena();
      default:
        return renderCombinationSelection();
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_rgba(22,78,99,0.3)_0,_transparent_60%)]"></div>
      
      <button
            onClick={() => setView(View.Configuration)}
            className="absolute top-6 right-6 text-gray-400 hover:text-cyan-400 transition-colors z-20"
            aria-label="Configurações"
        >
            <GearIcon className="w-8 h-8" />
      </button>

      {renderContent()}

      <CardModal card={modalCard} onClose={() => setModalCard(null)} />
    </div>
  );
};

export default Arena;