import React from 'react';
import type { Card } from '../types';

interface CardComponentProps {
  card: Card;
  showInfo?: boolean;
}

const CardComponent: React.FC<CardComponentProps> = ({ card, showInfo = true }) => {
  if (!card) return null;

  return (
    <div className="bg-gray-800 border-2 border-cyan-500 rounded-xl shadow-lg shadow-cyan-500/20 overflow-hidden w-full max-w-sm aspect-[7/9] flex flex-col transition-transform duration-300 hover:scale-105">
      <div className={`w-full bg-gray-700 ${showInfo ? 'h-3/5' : 'h-full'}`}>
        <img src={card.image} alt={card.name} className="w-full h-full object-cover" />
      </div>
      {showInfo && (
        <div className="p-4 flex-grow flex flex-col justify-center">
          <h3 className="text-2xl font-bold text-center text-cyan-400 truncate">{card.name}</h3>
          <p className="text-gray-300 mt-2 text-center text-sm flex-grow overflow-y-auto">
            {card.description}
          </p>
        </div>
      )}
    </div>
  );
};

export default CardComponent;
