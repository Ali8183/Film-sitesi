// src/pages/FavoritesPage.tsx
import React from 'react';
import { useFavorites } from '../context/FavoritesContext';
import { Link } from 'react-router-dom';
import '../App.css'; // CSS dosyasını dahil ettiğinizden emin olun

const FavoritesPage: React.FC = () => {
  const { favorites, removeFavorite } = useFavorites();

  const handleRemoveFavorite = (imdbID: string) => {
    removeFavorite(imdbID);
  };

  return (
    // Buradaki div'i kaldırıp doğrudan .container sınıfını App.tsx'ten kullandığımız için
    // Favoriler sayfası içeriği de aynı genişlik ayarına tabi olacaktır.
    // Başlık ve liste zaten .container'ın içinde yer alacak.
    <div> {/* Bu divi direkt kapsayıcı div olarak kullanabiliriz, App.tsx'teki .container içine alınacak */}
      <h1>Favorilerim</h1>
      {favorites.length === 0 ? (
        <p>Henüz favori filminiz bulunmamaktadır.</p>
      ) : (
        <div className="film-list"> {/* Bu zaten responsive */}
          {favorites.map((film) => (
            <div key={film.imdbID} className="film-card">
              <Link to={`/film/${film.imdbID}`}>
                {film.Poster && film.Poster !== 'N/A' ? (
                  <img src={film.Poster} alt={film.Title} />
                ) : (
                  <div className="no-poster">
                    Poster Yok
                  </div>
                )}
                <h3>{film.Title} ({film.Year})</h3>
                <p>IMDb Puanı: {film.imdbRating !== 'N/A' ? film.imdbRating : 'Belirtilmemiş'}</p>
              </Link>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  handleRemoveFavorite(film.imdbID);
                }}
                style={{
                  marginTop: '10px',
                  padding: '8px 15px',
                  backgroundColor: '#dc3545',
                  color: 'white',
                  border: 'none',
                  borderRadius: '5px',
                  cursor: 'pointer'
                }}
              >
                Favorilerden Çıkar
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FavoritesPage;