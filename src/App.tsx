// src/App.tsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import HomePage from './pages/HomePage';
import FavoritesPage from './pages/FavoritesPage';
import FilmDetailPage from './pages/FilmDetailPage';
import AddEditFilmPage from './pages/AddEditFilmPage'; // <-- Burası artık doğru!

import { FavoritesProvider } from './context/FavoritesContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import './App.css'; // Global CSS dosyamız

// Tema değiştirme butonu için küçük bir component
const ThemeToggleButton: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  return (
    <button
      onClick={toggleTheme}
      style={{
        padding: '8px 15px',
        backgroundColor: theme === 'dark' ? '#3498db' : '#f1c40f', // Farklı renkler
        color: theme === 'dark' ? 'white' : '#333',
        border: 'none',
        borderRadius: '5px',
        cursor: 'pointer',
        fontSize: '0.9em',
        transition: 'background-color 0.3s ease, color 0.3s ease',
        marginLeft: '20px'
      }}
    >
      {theme === 'dark' ? 'Aydınlık Moda Geç' : 'Karanlık Moda Geç'}
    </button>
  );
};

const App: React.FC = () => {
  return (
    <Router>
      <FavoritesProvider>
        <ThemeProvider> {/* ThemeProvider ile uygulamayı sardık */}
          <Header />
          <main className="container">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/favorites" element={<FavoritesPage />} />
              <Route path="/film/:id" element={<FilmDetailPage />} />
              {/* Rota tanımlarını doğru component ile güncelliyoruz: */}
              <Route path="/add-film" element={<AddEditFilmPage />} />
              <Route path="/edit-film/:id" element={<AddEditFilmPage />} />
            </Routes>
          </main>
        </ThemeProvider>
      </FavoritesProvider>
    </Router>
  );
};

// Header component'i (App.tsx içinde veya ayrı bir dosyada olabilir)
const Header: React.FC = () => {
  return (
    <header>
      <h1>Film Koleksiyonum</h1>
      <nav>
        <Link to="/">Anasayfa</Link>
        <Link to="/favorites">Favorilerim</Link>
        <Link to="/add-film">Film Ekle</Link> {/* Bu link de AddEditFilmPage'e gidecek */}
        <ThemeToggleButton /> {/* Tema değiştirme butonunu ekledik */}
      </nav>
    </header>
  );
};

export default App;