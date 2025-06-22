// src/pages/FilmDetailPage.tsx
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { type OMDbFilmDetail, type TMDbVideo, type TMDbFindResponse, type TMDbVideosResponse } from '../types/Film';
import { useFavorites } from '../context/FavoritesContext';
import { useComments } from '../hooks/useComments' // Yorum hook'umuzu import ettik
import '../App.css';

// OMDb API Bilgileri (Mevcut)
const OMDb_API_KEY = 'b1043042';
const OMDb_BASE_URL = 'http://www.omdbapi.com/';

// TMDb API Bilgileri
const TMDb_API_KEY = '3e824980f932f033f71223aec1422f1c';
const TMDb_BASE_URL = 'https://api.themoviedb.org/3/';

const FilmDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [film, setFilm] = useState<OMDbFilmDetail | null>(null);
  const [trailerKey, setTrailerKey] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Yorumlar için state'ler
  const [commentAuthor, setCommentAuthor] = useState<string>('');
  const [commentText, setCommentText] = useState<string>('');
  const [commentRating, setCommentRating] = useState<number>(5); // Varsayılan puan 5

  // Favoriler ve Yorumlar hook'ları
  const { addFavorite, removeFavorite, isFavorite, favorites } = useFavorites();
  const { comments, addComment, deleteComment } = useComments(id || ''); // id undefined olabilir, boş string geçtik

  const favorited = film ? isFavorite(film.imdbID) : false;

  useEffect(() => {
    const fetchFilmDetails = async () => {
      if (!id) {
        setError("Film ID bulunamadı.");
        setLoading(false);
        return;
      }

      setLoading(true);

      // --- Kendi Eklediğimiz Filmler İçin Mantık ---
      if (id.startsWith('custom-')) {
        const customFilm = favorites.find(fav => fav.imdbID === id);
        if (customFilm) {
          setFilm(customFilm);
          setError(null);
          setTrailerKey(null);
        } else {
          setError("Özel film bulunamadı.");
        }
        setLoading(false);
        return;
      }

      // --- Gerçek IMDb ID'leri için OMDb ve TMDb API Çağrıları ---
      try {
        const omdbResponse = await axios.get<OMDbFilmDetail>(`${OMDb_BASE_URL}?apikey=${OMDb_API_KEY}&i=${id}&plot=full`);

        if (omdbResponse.data.Response === "True") {
          setFilm(omdbResponse.data);
          setError(null);

          try {
            const tmdbFindResponse = await axios.get<TMDbFindResponse>(
              `${TMDb_BASE_URL}find/${id}?api_key=${TMDb_API_KEY}&external_source=imdb_id`
            );

            if (tmdbFindResponse.data.movie_results.length > 0) {
              const tmdbMovieId = tmdbFindResponse.data.movie_results[0].id;
              const tmdbVideosResponse = await axios.get<TMDbVideosResponse>(
                `${TMDb_BASE_URL}movie/${tmdbMovieId}/videos?api_key=${TMDb_API_KEY}`
              );

              const trailers = tmdbVideosResponse.data.results.filter(
                (video: TMDbVideo) =>
                  video.site === 'YouTube' &&
                  (video.type === 'Trailer' || video.type === 'Teaser')
              );

              if (trailers.length > 0) {
                setTrailerKey(trailers[0].key);
              } else {
                setTrailerKey(null);
              }
            } else {
              setTrailerKey(null);
            }
          } catch (tmdbErr) {
            console.error("TMDb fragmanları çekilirken hata:", tmdbErr);
            setTrailerKey(null);
          }

        } else {
          setError(omdbResponse.data.Error || "Film bulunamadı.");
          setTrailerKey(null);
          console.error("OMDb film detay hatası:", omdbResponse.data.Error || "Film bulunamadı.");
        }
      } catch (omdbErr) {
        if (axios.isAxiosError(omdbErr)) {
          setError(omdbErr.message);
        } else {
          setError('Bilinmeyen bir hata oluştu.');
        }
        setTrailerKey(null);
        console.error(`Film ID ${id} çekilirken OMDb hatası:`, omdbErr);
      } finally {
        setLoading(false);
      }
    };

    fetchFilmDetails();
  }, [id, favorites]);

  const handleFavoriteToggle = () => {
    if (film) {
      if (favorited) {
        removeFavorite(film.imdbID);
      } else {
        addFavorite(film);
      }
    }
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (commentAuthor.trim() === '' || commentText.trim() === '' || !commentRating) {
      alert('Lütfen yazar adı, yorum ve puan giriniz.');
      return;
    }
    if (film?.imdbID) {
      addComment(commentAuthor, commentText, commentRating);
      setCommentAuthor('');
      setCommentText('');
      setCommentRating(5); // Puanı sıfırla
    }
  };

  if (loading) {
    return <p style={{ textAlign: 'center', fontSize: '1.2em', marginTop: '50px' }}>Film detayları yükleniyor...</p>;
  }

  if (error) {
    return (
      <div style={{ textAlign: 'center', marginTop: '50px' }}>
        <p style={{ color: '#dc3545', fontSize: '1.1em', marginBottom: '20px' }}>Hata: {error}</p>
        <button
          onClick={() => navigate('/')}
          style={{
            padding: '10px 20px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer',
            fontSize: '1em',
            transition: 'background-color 0.3s ease'
          }}
        >
          Anasayfaya Dön
        </button>
      </div>
    );
  }

  if (!film) {
    return <p style={{ textAlign: 'center', fontSize: '1.2em', marginTop: '50px' }}>Film detayı bulunamadı.</p>;
  }

  return (
    <div className="film-detail-container">
      <div className="film-detail-poster">
        {film.Poster && film.Poster !== 'N/A' ? (
          <img src={film.Poster} alt={film.Title} />
        ) : (
          <div className="no-poster" style={{ height: '450px' }}>
            Poster Yok
          </div>
        )}
      </div>
      <div className="film-detail-content">
        <h1>{film.Title} ({film.Year})</h1>
        <p><strong>Yönetmen:</strong> {film.Director !== 'N/A' ? film.Director : 'Belirtilmemiş'}</p>
        <p><strong>Oyuncular:</strong> {film.Actors !== 'N/A' ? film.Actors : 'Belirtilmemiş'}</p>
        <p><strong>Tür:</strong> {film.Genre !== 'N/A' ? film.Genre : 'Belirtilmemiş'}</p>
        <p><strong>Yayın Tarihi:</strong> {film.Released !== 'N/A' ? film.Released : 'Belirtilmemiş'}</p>
        <p><strong>Süre:</strong> {film.Runtime !== 'N/A' ? film.Runtime : 'Belirtilmemiş'}</p>
        <p><strong>IMDb Puanı:</strong> {film.imdbRating !== 'N/A' ? film.imdbRating : 'Belirtilmemiş'} / 10</p>
        <p><strong>Konu:</strong> {film.Plot !== 'N/A' ? film.Plot : 'Konu bilgisi bulunamadı.'}</p>

        {/* FRAGMAN OYNATICISI */}
        {trailerKey ? (
          <div className="trailer-container">
            <h2>Fragman</h2>
            <div className="video-responsive">
              <iframe
                width="853"
                height="480"
                src={`https://www.youtube.com/embed/${trailerKey}`} // YouTube embed URL'si
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                title="Film Fragmanı"
              ></iframe>
            </div>
          </div>
        ) : (
          film.imdbID && !film.imdbID.startsWith('custom-') && <p>Bu film için fragman bulunamadı.</p>
        )}

        <div className="detail-buttons">
          <button
            onClick={() => navigate(-1)}
            style={{
              padding: '10px 20px',
              backgroundColor: '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer',
              fontSize: '1em',
              transition: 'background-color 0.3s ease',
              marginRight: '10px'
            }}
          >
            Geri Dön
          </button>
          <button
            onClick={handleFavoriteToggle}
            style={{
              padding: '10px 20px',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer',
              fontSize: '1em',
              transition: 'background-color 0.3s ease',
              backgroundColor: favorited ? '#dc3545' : '#28a745'
            }}
          >
            {favorited ? 'Favorilerden Çıkar' : 'Favorilere Ekle'}
          </button>
        </div>

        {/* YORUM EKLEME ALANI */}
        <div className="comments-section">
          <h2>Yorumlar ve Değerlendirmeler</h2>

          {/* Yorum Formu */}
          <form onSubmit={handleCommentSubmit} className="comment-form">
            <h3>Yorumunuzu Ekleyin</h3>
            <div className="form-group">
              <label htmlFor="commentAuthor">Adınız:</label>
              <input
                id="commentAuthor"
                type="text"
                value={commentAuthor}
                onChange={(e) => setCommentAuthor(e.target.value)}
                placeholder="Adınızı girin"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="commentText">Yorumunuz:</label>
              <textarea
                id="commentText"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Yorumunuzu buraya yazın..."
                rows={4}
                required
              ></textarea>
            </div>
            <div className="form-group">
              <label htmlFor="commentRating">Puanınız (1-10):</label>
              <input
                id="commentRating"
                type="number"
                value={commentRating}
                onChange={(e) => setCommentRating(parseInt(e.target.value) || 0)}
                min="1"
                max="10"
                required
              />
            </div>
            <button type="submit" className="btn-success">Yorumu Gönder</button>
          </form>

          {/* Yorumları Listeleme */}
          <div className="comment-list">
            {comments.length === 0 ? (
              <p>Henüz bu film için yorum bulunmamaktadır.</p>
            ) : (
              comments.map((comment) => (
                <div key={comment.id} className="comment-card">
                  <p><strong>{comment.author}</strong> - Puan: {comment.rating}/10</p>
                  <p>{comment.commentText}</p>
                  <p className="comment-date">
                    {new Date(comment.date).toLocaleDateString('tr-TR', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                  <button
                      onClick={() => deleteComment(comment.id)}
                      className="btn-danger" // class'ı ekledik
                      style={{ padding: '5px 10px', fontSize: '0.8em', marginTop: '5px' }} // Sadece padding, font-size gibi stilleri tut
                  >
                      Sil
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FilmDetailPage;