import React, { useState, useEffect } from 'react';
import Arena from './components/Arena';
import Configuration from './components/Configuration';
import CollectionManager from './components/CollectionManager';
import PasswordModal from './components/PasswordModal';
import type { Card } from './types';
import { View } from './types';
import { PREDEFINED_COLLECTIONS } from './data/collections';

// A senha para a coleção é definida aqui.
const COLLECTION_PASSWORD = "neegrowdegrees";


// Define a type for the aistudio object for better type safety
// FIX: Corrected the global type definition for `window.aistudio` by augmenting the `AIStudio` interface. This resolves a type conflict and allows `user.isAdmin` to be accessed without errors.
declare global {
  interface AIStudio {
    user?: {
      isAdmin?: () => boolean | Promise<boolean>;
    };
  }
  interface Window {
    aistudio?: AIStudio;
  }
}

const App: React.FC = () => {
  const [collections, setCollections] = useState<Record<string, Card[]>>(() => {
    // Create a base structure with empty arrays for each predefined collection
    const baseStructure: Record<string, Card[]> = Object.keys(PREDEFINED_COLLECTIONS)
      .reduce((acc, key) => {
        acc[key] = [];
        return acc;
      }, {} as Record<string, Card[]>);
    baseStructure['Minha Coleção'] = [];

    try {
      const saved = localStorage.getItem('supertrunfo_collections');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Merge saved data with base structure to ensure all collections exist
        return { ...baseStructure, ...parsed };
      }
    } catch (e) { 
      console.error("Failed to load collections from localStorage", e);
    }
    
    // If nothing is saved, or on error, return the empty base structure
    return baseStructure;
  });

  const [view, setView] = useState<View>(View.Arena);
  
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const [layout, setLayout] = useState<{
    backgroundColor: string;
    backgroundImage: string | null;
  }>({
    backgroundColor: '#111827', // tailwind gray-900
    backgroundImage: null,
  });

  // Load layout from localStorage on initial render
  useEffect(() => {
    try {
      const savedLayout = localStorage.getItem('supertrunfo_layout');
      if (savedLayout) {
        setLayout(JSON.parse(savedLayout));
      }
    } catch (error) {
      console.error("Failed to load layout from localStorage", error);
    }
  }, []);

  // Save collections to localStorage whenever they change
  useEffect(() => {
    try {
        localStorage.setItem('supertrunfo_collections', JSON.stringify(collections));
    } catch (error) {
        console.error("Failed to save collections to localStorage", error);
    }
  }, [collections]);

  // Save layout to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem('supertrunfo_layout', JSON.stringify(layout));
    } catch (error) {
      console.error("Failed to save layout to localStorage", error);
    }
  }, [layout]);
  
  // Apply layout styles to body
  useEffect(() => {
    document.body.style.transition = 'background 0.5s ease';
    if (layout.backgroundImage) {
      document.body.style.backgroundImage = `url(${layout.backgroundImage})`;
      document.body.style.backgroundSize = 'cover';
      document.body.style.backgroundPosition = 'center';
      document.body.style.backgroundRepeat = 'no-repeat';
      document.body.style.backgroundColor = ''; // clear color
    } else {
      document.body.style.backgroundImage = 'none';
      document.body.style.backgroundColor = layout.backgroundColor;
    }
    // Ensure body takes full height for background to be visible
    document.documentElement.style.height = '100%';
    document.body.style.minHeight = '100%';

  }, [layout]);

  const handleAccessCollection = () => {
    setIsPasswordModalOpen(true);
  };

  const handlePasswordSubmit = (submittedPassword: string) => {
    if (submittedPassword === COLLECTION_PASSWORD) {
      setView(View.Collection);
      setIsPasswordModalOpen(false);
      setPasswordError(null);
    } else {
      setPasswordError('Senha incorreta. Tente novamente.');
    }
  };

  const renderView = () => {
    switch (view) {
      case View.Configuration:
        return (
          <Configuration
            collections={collections}
            setCollections={setCollections}
            onAccessCollection={handleAccessCollection}
            setView={setView}
            layout={layout}
            setLayout={setLayout}
          />
        );
      case View.Collection:
        return <CollectionManager collections={collections} setCollections={setCollections} setView={setView} />;
      case View.Arena:
      default:
        return <Arena collections={collections} setCollections={setCollections} setView={setView} />;
    }
  };

  return (
    <>
      {renderView()}
      {isPasswordModalOpen && (
        <PasswordModal 
          onClose={() => setIsPasswordModalOpen(false)}
          onSubmit={handlePasswordSubmit}
          errorMessage={passwordError}
        />
      )}
    </>
  );
};

export default App;