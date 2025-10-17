
import React, { useState, useRef, useEffect } from 'react';
import type { Card } from '../types';
import CardComponent from './CardComponent';

interface CardModalProps {
  card: Card | null;
  onClose: () => void;
}

const CardModal: React.FC<CardModalProps> = ({ card, onClose }) => {
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  
  const cardRef = useRef<HTMLDivElement>(null);
  const initialDistance = useRef<number | null>(null);
  const initialPosition = useRef({ x: 0, y: 0 });

  useEffect(() => {
    // Reset zoom when card changes or modal closes
    setScale(1);
    setPosition({ x: 0, y: 0 });
  }, [card]);

  if (!card) return null;
  
  const getDistance = (touches: React.TouchList) => {
    const [touch1, touch2] = [touches[0], touches[1]];
    return Math.hypot(touch1.clientX - touch2.clientX, touch1.clientY - touch2.clientY);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      e.preventDefault();
      initialDistance.current = getDistance(e.touches);
    } else if (e.touches.length === 1 && scale > 1) {
      e.preventDefault();
      initialPosition.current = {
          x: e.touches[0].clientX - position.x,
          y: e.touches[0].clientY - position.y,
      };
    }
  };
  
  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && initialDistance.current) {
        e.preventDefault();
        const newDistance = getDistance(e.touches);
        const newScale = scale * (newDistance / initialDistance.current);
        setScale(Math.min(Math.max(1, newScale), 4));
        initialDistance.current = newDistance;
    } else if (e.touches.length === 1 && scale > 1) {
        e.preventDefault();
        const newX = e.touches[0].clientX - initialPosition.current.x;
        const newY = e.touches[0].clientY - initialPosition.current.y;
        
        const cardEl = cardRef.current;
        if (cardEl) {
          const rect = cardEl.getBoundingClientRect();
          const max_x = (rect.width * scale - rect.width) / 2;
          const max_y = (rect.height * scale - rect.height) / 2;
          
          setPosition({
              x: Math.max(-max_x, Math.min(max_x, newX)),
              y: Math.max(-max_y, Math.min(max_y, newY)),
          });
        }
    }
  };

  const handleTouchEnd = () => {
    initialDistance.current = null;
  };
  
  const handleDoubleClick = () => {
    if (scale > 1) {
        setScale(1);
        setPosition({ x: 0, y: 0 });
    } else {
        setScale(2);
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div 
        ref={cardRef}
        className="relative transition-transform duration-200 w-[80vw] max-w-[350px]"
        onClick={(e) => e.stopPropagation()}
        onDoubleClick={handleDoubleClick}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{
          transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
          touchAction: 'none'
        }}
      >
        <CardComponent card={card} showInfo={false} />
        
        <button 
          onClick={onClose} 
          className="absolute -top-3 -right-3 bg-white text-black rounded-full w-8 h-8 flex items-center justify-center text-xl font-bold shadow-lg transition-opacity"
          aria-label="Fechar"
          style={{ opacity: scale > 1 ? 0 : 1, pointerEvents: scale > 1 ? 'none' : 'auto' }}
        >
          &times;
        </button>
      </div>
       <div 
        className="absolute bottom-4 text-gray-300 text-sm text-center px-4 transition-opacity"
        style={{ opacity: scale > 1 ? 0 : 1, pointerEvents: scale > 1 ? 'none' : 'auto' }}
       >
            Dê um duplo clique ou use o gesto de pinça para dar zoom. Clique fora para fechar.
        </div>
    </div>
  );
};

export default CardModal;
