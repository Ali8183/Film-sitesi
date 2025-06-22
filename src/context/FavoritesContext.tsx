// src/context/FavoritesContext.tsx
import React, { createContext, useState, useContext, type ReactNode } from 'react';
import { type OMDbFilmDetail } from '../types/Film'; // Film detay tipini kullanacağız

// Favori filmler context'i için tip tanımlaması
interface FavoritesContextType {
  favorites: OMDbFilmDetail[];
  addFavorite: (film: OMDbFilmDetail) => void;
  removeFavorite: (imdbID: string) => void;
  isFavorite: (imdbID: string) => boolean;
}

// Context'i oluşturuyoruz. Başlangıç değeri null olabilir veya varsayılan bir değerle başlayabilir.
// Tip güvenliği için varsayılan bir değer sağlamak daha iyidir.
const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

// Favori filmleri sağlayacak olan Provider bileşeni
export const FavoritesProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Favori filmler state'i. Başlangıçta localStorage'dan yüklemeyi deneyebiliriz.
  const [favorites, setFavorites] = useState<OMDbFilmDetail[]>(() => {
    try {
      const storedFavorites = localStorage.getItem('film-favorites');
      return storedFavorites ? JSON.parse(storedFavorites) : [];
    } catch (error) {
      console.error("Favoriler localStorage'dan yüklenirken hata oluştu:", error);
      return [];
    }
  });

  // Favoriler değiştiğinde localStorage'a kaydet
  React.useEffect(() => {
    try {
      localStorage.setItem('film-favorites', JSON.stringify(favorites));
    } catch (error) {
      console.error("Favoriler localStorage'a kaydedilirken hata oluştu:", error);
    }
  }, [favorites]);

  const addFavorite = (film: OMDbFilmDetail) => {
    setFavorites((prevFavorites) => {
      // Favorilerde aynı ID'ye sahip film zaten varsa ekleme
      if (!prevFavorites.some(fav => fav.imdbID === film.imdbID)) {
        return [...prevFavorites, film];
      }
      return prevFavorites;
    });
  };

  const removeFavorite = (imdbID: string) => {
    setFavorites((prevFavorites) => prevFavorites.filter(film => film.imdbID !== imdbID));
  };

  const isFavorite = (imdbID: string): boolean => {
    return favorites.some(film => film.imdbID === imdbID);
  };

  return (
    <FavoritesContext.Provider value={{ favorites, addFavorite, removeFavorite, isFavorite }}>
      {children}
    </FavoritesContext.Provider>
  );
};

// Context'i kolayca kullanmak için özel bir hook
export const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (context === undefined) {
    throw new Error('useFavorites hook must be used within a FavoritesProvider');
  }
  return context;
};