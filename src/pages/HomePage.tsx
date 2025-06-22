// src/pages/HomePage.tsx
import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { type OMDbFilmDetail, type OMDbSearchResponse, type OMDbSearchResult } from '../types/Film'; // OMDbSearchResult'ı da import ettik
import { Link } from 'react-router-dom';
import '../App.css';

const OMDb_API_KEY = 'b1043042'; // <<< KENDİ OMDB API ANAHTARINIZI BURAYA YAPIŞTIRIN >>>
const OMDb_BASE_URL = 'http://www.omdbapi.com/';

// IMDb ID'leri listesi - OMDb'de var olan filmlerin ID'leri olduğundan emin olun
const EXAMPLE_FILM_IDS = [
  'tt1375666', // Inception
  'tt0816692', // Interstellar
  'tt0468569', // The Dark Knight
  'tt6710474', // Parasite
  'tt0110912', // Pulp Fiction
  'tt0133093', // The Matrix
  'tt0111161', // The Shawshank Redemption
  'tt0120737', // The Lord of the Rings: The Fellowship of the Ring
  'tt0167260', // The Lord of the Rings: The Return of the King
  'tt0109830', // Forrest Gump
  'tt0068646', // The Godfather
  'tt0071562', // The Godfather Part II
];

const HomePage: React.FC = () => {
  const [films, setFilms] = useState<OMDbFilmDetail[]>([]); // Popüler filmler veya arama sonuçları
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>(''); // Arama terimi için state
  const [isSearching, setIsSearching] = useState<boolean>(false); // Arama yapılıp yapılmadığını belirtir

  // Popüler filmleri çekme fonksiyonu
  const fetchPopularFilms = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      setIsSearching(false); // Popüler filmleri çekerken arama modunda değiliz

      const filmPromises = EXAMPLE_FILM_IDS.map(id =>
        axios.get<OMDbFilmDetail>(`${OMDb_BASE_URL}?apikey=${OMDb_API_KEY}&i=${id}`)
      );
      const responses = await Promise.all(filmPromises);
      // Sadece başarılı yanıt veren filmleri filtrele (Response: "True")
      const fetchedFilms = responses.map(response => response.data).filter(film => film.Response === "True");
      setFilms(fetchedFilms);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.message);
      } else {
        setError('Bilinmeyen bir hata oluştu.');
      }
      console.error("Popüler filmler çekilirken hata oluştu:", err);
    } finally {
      setLoading(false);
    }
  }, []); // useCallback kullandık, bağımlılık yok

  // Arama fonksiyonu
  const handleSearch = useCallback(async (e?: React.FormEvent) => {
    e?.preventDefault(); // Form submit'ini engelle
    if (!searchTerm.trim()) {
      alert("Lütfen bir film adı giriniz.");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setIsSearching(true); // Arama modundayız
      setFilms([]); // Yeni arama yaparken eski filmleri temizle

      // OMDb arama API'sine istek (bu sadece temel bilgileri döner)
      const searchResponse = await axios.get<OMDbSearchResponse>(`${OMDb_BASE_URL}?apikey=${OMDb_API_KEY}&s=${searchTerm.trim()}`);

      if (searchResponse.data.Response === "True" && searchResponse.data.Search) {
        // Arama sonuçları başarılı ise, her bir film için detaylı bilgi çek
        const searchResultFilms: OMDbSearchResult[] = searchResponse.data.Search;
        const detailPromises = searchResultFilms.map(film =>
          axios.get<OMDbFilmDetail>(`${OMDb_BASE_URL}?apikey=${OMDb_API_KEY}&i=${film.imdbID}`)
        );

        const detailResponses = await Promise.all(detailPromises);
        // Sadece başarılı yanıt veren ve geçerli detaylara sahip filmleri al
        const detailedFilms: OMDbFilmDetail[] = detailResponses
          .map(response => response.data)
          .filter(film => film.Response === "True");

        setFilms(detailedFilms); // Tam detaylı filmleri state'e set et
        if (detailedFilms.length === 0) {
            setError("Aradığınız kriterlere uygun detaylı film bulunamadı.");
        }
      } else {
        // Film bulunamazsa
        setFilms([]); // Film listesini temizle
        setError(searchResponse.data.Error || "Film bulunamadı.");
      }
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.message);
      } else {
        setError('Bilinmeyen bir hata oluştu.');
      }
      console.error("Film aranırken hata oluştu:", err);
    } finally {
      setLoading(false);
    }
  }, [searchTerm]); // searchTerm değiştiğinde handleSearch fonksiyonu yeniden oluşturulur

  // Sayfa yüklendiğinde veya arama bitirildiğinde popüler filmleri çek
  useEffect(() => {
    if (!isSearching) { // Eğer arama modunda değilsek popüler filmleri göster
      fetchPopularFilms();
    }
  }, [isSearching, fetchPopularFilms]); // isSearching veya fetchPopularFilms değiştiğinde tetiklenir

  return (
    <div>
      <h1>{isSearching ? `"${searchTerm}" için Arama Sonuçları` : 'Popüler Filmler'}</h1>

      {/* Arama Çubuğu */}
      <form onSubmit={handleSearch} style={{ display: 'flex', gap: '10px', marginBottom: '30px', justifyContent: 'center' }}>
        <input
          type="text"
          placeholder="Film ara..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            padding: '10px 15px',
            border: '1px solid #ccc',
            borderRadius: '5px',
            fontSize: '1em',
            flexGrow: 1,
            maxWidth: '500px'
          }}
        />
        <button type="submit" className="btn-primary">Ara</button>
        {isSearching && (
          <button
            type="button"
            onClick={() => {
              setSearchTerm(''); // Arama terimini temizle
              setIsSearching(false); // Arama modundan çık
              setError(null); // Hatayı temizle
              // Popüler filmler useEffect tarafından yeniden çekilecektir
            }}
            style={{ backgroundColor: '#6c757d' }}
          >
            Aramayı Temizle
          </button>
        )}
      </form>

      {loading ? (
        <p style={{ textAlign: 'center', fontSize: '1.2em', marginTop: '50px' }}>Filmler yükleniyor...</p>
      ) : error ? (
        <p style={{ textAlign: 'center', color: '#dc3545', fontSize: '1.1em', marginTop: '50px' }}>Hata: {error}</p>
      ) : films.length === 0 ? (
        <p style={{ textAlign: 'center', fontSize: '1.1em', marginTop: '50px' }}>
          {isSearching && searchTerm.trim() !== '' ? `"${searchTerm}" için hiçbir film bulunamadı.` : 'Gösterilecek film bulunamadı.'}
        </p>
      ) : (
        <div className="film-list">
          {films.map((film) => (
            <div key={film.imdbID} className="film-card">
              <Link to={`/film/${film.imdbID}`}>
                {film.Poster && film.Poster !== 'N/A' ? (
                  <img src={film.Poster} alt={film.Title} />
                ) : (
                  <div className="no-poster">Poster Yok</div>
                )}
                <h3>{film.Title} ({film.Year})</h3>
                {/* imdbRating'in OMDbFilmDetail'de her zaman olacağını varsayıyoruz */}
                {film.imdbRating && film.imdbRating !== 'N/A' && (
                  <p>IMDb Puanı: {film.imdbRating} / 10</p>
                )}
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default HomePage;