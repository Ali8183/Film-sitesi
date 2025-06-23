// src/App.tsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';

// Sayfa import'larınız
import HomePage from './pages/HomePage';
import FilmDetailPage from './pages/FilmDetailPage';
import FavoritesPage from './pages/FavoritesPage';
import AddEditFilmPage from './pages/AddEditFilmPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage'; // <--- YENİ: ProfilePage import'u

// AuthContext ve ProtectedRoute
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Diğer context import'larınız
import { ThemeProvider } from './context/ThemeContext';
import { FavoritesProvider } from './context/FavoritesContext';

// --- AuthStatus bileşeni: Giriş durumu ve Çıkış butonu için ---
const AuthStatus: React.FC = () => {
  const { user, isLoggedIn, logout } = useAuth();

  // Kullanıcının görünen adını belirle: displayName varsa onu kullan, yoksa email'in ilk kısmını
  const displayUserName = user?.displayName || (user?.email ? user.email.split('@')[0] : 'Kullanıcı');


  return (
    <>
      {isLoggedIn ? (
        <>
          <li className="nav-item">
            <Link to="/home" className="nav-link">Anasayfa</Link>
          </li>
          <li className="nav-item">
            <Link to="/favorites" className="nav-link">Favoriler</Link>
          </li>
          <li className="nav-item">
            <Link to="/add-film" className="nav-link">Film Ekle</Link>
          </li>
          <li className="nav-item">
            <Link to="/profile" className="nav-link">Profil</Link>
          </li>
          <li className="nav-item">
            {/* GÜNCELLENMİŞ KISIM: displayName'i göster */}
            <span className="nav-link" style={{ color: 'white' }}>
              Hoş Geldin, {displayUserName}!
            </span>
          </li>
          <li className="nav-item">
            <button
              onClick={logout}
              className="nav-link btn-link"
              style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', padding: '0.5rem 1rem' }}
            >
              Çıkış Yap
            </button>
          </li>
        </>
      ) : (
        <>
          <li className="nav-item">
            <Link to="/login" className="nav-link">Giriş Yap</Link>
          </li>
          <li className="nav-item">
            <Link to="/register" className="nav-link">Kayıt Ol</Link>
          </li>
        </>
      )}
    </>
  );
};
// --- AuthStatus bileşeni sonu ---


const App: React.FC = () => {
  return (
    <AuthProvider>
      <ThemeProvider>
        <FavoritesProvider>
          <Router>
            <header>
              <Link to="/" className="navbar-brand">Film Uygulaması</Link>
              <nav>
                <ul className="navbar-nav">
                  <AuthStatus />
                </ul>
              </nav>
            </header>

            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              <Route path="/" element={<Navigate to="/home" replace />} />

              {/* KORUMALI ROTLAR: Sadece giriş yapmış kullanıcılar erişebilir */}
              <Route element={<ProtectedRoute />}>
                <Route path="/home" element={<HomePage />} />
                <Route path="/film/:id" element={<FilmDetailPage />} />
                <Route path="/favorites" element={<FavoritesPage />} />
                <Route path="/add-film" element={<AddEditFilmPage />} />
                <Route path="/profile" element={<ProfilePage />} />
              </Route>

              <Route path="*" element={<Navigate to="/home" replace />} />
            </Routes>
          </Router>
        </FavoritesProvider>
      </ThemeProvider>
    </AuthProvider>
  );
};

export default App;