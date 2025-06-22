// src/types/Film.ts

// OMDb API'sinden gelen Rating objesi için tip
export interface OMDbRating {
  Source: string;
  Value: string;
}

// OMDb API arama sonuçlarındaki her bir film objesi için temel tip
// Bu arayüz, OMDbFilmDetail'dan daha az bilgi içerir.
// Daha önceki "SearchResultFilm" interface'i yerine bu kullanılacak.
export interface OMDbSearchResult {
  Title: string;
  Year: string;
  imdbID: string; // Film ID'si
  Type: string;
  Poster: string; // Poster URL'si
}

// OMDb API arama yanıtı için tip
export interface OMDbSearchResponse {
  Search?: OMDbSearchResult[]; // Arama sonuçları listesi (API "False" döndüğünde bu alan olmayabilir)
  totalResults?: string;       // Toplam sonuç sayısı (string olarak gelir) (API "False" döndüğünde bu alan olmayabilir)
  Response: "True" | "False";  // API yanıtının başarılı olup olmadığını belirtir
  Error?: string;              // Hata durumunda dönecek mesaj (OMDb API'si hata durumunda bu alanı döner)
}


// Tek bir film detayı için kullanılan tip (örneğin Film Detay Sayfası)
export interface OMDbFilmDetail {
  Title: string;
  Year: string;
  Rated: string;
  Released: string;
  Runtime: string;
  Genre: string;
  Director: string;
  Writer: string;
  Actors: string;
  Plot: string;
  Language: string;
  Country: string;
  Awards: string;
  Poster: string;
  Ratings: OMDbRating[]; // OMDbRating interface'ini kullanıyoruz
  Metascore: string;
  imdbRating: string; // Puan
  imdbVotes: string;
  imdbID: string; // Film ID'si
  Type: string;
  DVD: string;
  BoxOffice: string;
  Production: string;
  Website: string;
  Response: "True" | "False"; // "True" veya "False" olarak kesinleştirildi
  Error?: string; // Hata durumunda döner
}


// TMDb API'sinden gelen video objesi için tip
export interface TMDbVideo {
  iso_639_1: string;
  iso_3166_1: string;
  name: string;
  key: string; // YouTube video ID'si
  site: string; // "YouTube" olması beklenir
  size: number;
  type: string; // "Trailer", "Teaser", "Clip" vb.
  official: boolean;
  published_at: string;
  id: string;
}

// TMDb API'sinden gelen videolar yanıtı için tip
export interface TMDbVideosResponse {
  id: number;
  results: TMDbVideo[];
}

// TMDb API'sinin Find by ID yanıtı için tip (IMDb ID'sini TMDb ID'ye dönüştürmek için)
export interface TMDbFindResponse {
  movie_results: {
    id: number; // TMDb'nin kendi film ID'si
    // ... Diğer film bilgileri (şimdilik sadece id gerekli)
  }[];
  // ... Diğer tipler (person_results, tv_results vb.)
}

// Yeni: Yorum ve Değerlendirme için Tip
export interface FilmComment {
  id: string; // Yorumun benzersiz ID'si
  filmImdbID: string; // Hangi filme ait olduğu
  author: string; // Yorumu yapan kişi
  commentText: string; // Yorum metni
  rating: number; // 1-10 arası puan (isteğe bağlı, ama burada zorunlu yapabiliriz)
  date: string; // Yorumun yapıldığı tarih (ISO string formatında)
}

// Yorumları localStorage'da saklamak için bir "map" yapısı kullanabiliriz:
// { "imdbID1": [yorum1, yorum2], "imdbID2": [yorum3] }
// Ancak her film için doğrudan yorum listesi tutmak daha basit.