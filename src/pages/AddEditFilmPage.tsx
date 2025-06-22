// src/pages/AddEditFilmPage.tsx
import React, { useEffect } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form'; // type eklendi
import { useNavigate, useParams } from 'react-router-dom';
import { useFavorites } from '../context/FavoritesContext';
import { type OMDbFilmDetail } from '../types/Film';
import axios from 'axios';
import '../App.css'; // CSS dosyasını dahil ettiğinizden emin olun

interface FilmFormInputs {
  Title: string;
  Year: string;
  Director: string;
  Plot: string;
  Poster: string;
  imdbRating?: string;
  Genre?: string;
  Actors?: string;
  imdbID?: string;
}

const OMDb_API_KEY = 'b1043042'; // Kendi OMDb API Anahtarınız
const OMDb_BASE_URL = 'http://www.omdbapi.com/';

const AddEditFilmPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addFavorite } = useFavorites();

  const { register, handleSubmit, formState: { errors }, setValue, reset } = useForm<FilmFormInputs>();

  const isEditMode = !!id;

  useEffect(() => {
    if (isEditMode && id) {
      const fetchFilmForEdit = async () => {
        try {
          const response = await axios.get<OMDbFilmDetail>(`${OMDb_BASE_URL}?apikey=${OMDb_API_KEY}&i=${id}&plot=full`);
          if (response.data.Response === "True") {
            setValue('Title', response.data.Title);
            setValue('Year', response.data.Year);
            setValue('Director', response.data.Director);
            setValue('Plot', response.data.Plot);
            setValue('Poster', response.data.Poster === 'N/A' ? '' : response.data.Poster);
            setValue('Genre', response.data.Genre);
            setValue('Actors', response.data.Actors);
            setValue('imdbID', response.data.imdbID);
          } else {
            console.error("Filmi düzenlemek için çekerken hata:", response.data.Error);
          }
        } catch (error) {
          console.error("Filmi düzenlemek için çekerken bir hata oluştu:", error);
        }
      };
      fetchFilmForEdit();
    } else {
      reset();
    }
  }, [id, isEditMode, setValue, reset]);

  const onSubmit: SubmitHandler<FilmFormInputs> = (data) => {
    console.log("Form verileri:", data);

    const newOrUpdatedFilm: OMDbFilmDetail = {
      Title: data.Title,
      Year: data.Year,
      Director: data.Director,
      Plot: data.Plot,
      Poster: data.Poster,
      Genre: data.Genre || 'Unknown',
      Actors: data.Actors || 'N/A',
      imdbID: data.imdbID || `custom-${Date.now()}`,
      imdbRating: 'N/A',
      Rated: 'N/A', Released: 'N/A', Runtime: 'N/A', Writer: 'N/A',
      Language: 'N/A', Country: 'N/A', Awards: 'N/A', Ratings: [],
      Metascore: 'N/A', imdbVotes: 'N/A', Type: 'movie',
      DVD: 'N/A', BoxOffice: 'N/A', Production: 'N/A', Website: 'N/A',
      Response: 'True'
    };

    addFavorite(newOrUpdatedFilm); // Favorilere ekleyerek "kaydedilmiş" gibi gösteriyoruz

    navigate('/favorites');
    alert(`Film ${isEditMode ? 'düzenlendi' : 'eklendi'} ve favorilerinize kaydedildi!`);
  };

  return (
    <div className="form-container"> {/* Ana kapsayıcı için className */}
      <h1>{isEditMode ? 'Filmi Düzenle' : 'Yeni Film Ekle'}</h1>
      <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <div className="form-group"> {/* Her input grubu için className */}
          <label htmlFor="Title">Film Adı:</label>
          <input
            id="Title"
            {...register('Title', { required: 'Film adı zorunludur' })}
            style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }}
          />
          {errors.Title && <p style={{ color: 'red', fontSize: '0.8em', marginTop: '5px' }}>{errors.Title.message}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="Year">Yayın Yılı:</label>
          <input
            id="Year"
            type="number"
            {...register('Year', {
              required: 'Yayın yılı zorunludur',
              min: { value: 1888, message: 'Geçerli bir yıl giriniz (örn: 1900)' },
              max: { value: new Date().getFullYear(), message: `Yıl en fazla ${new Date().getFullYear()} olabilir` },
              pattern: { value: /^\d{4}$/, message: 'Lütfen 4 haneli bir yıl giriniz' }
            })}
            style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }}
          />
          {errors.Year && <p style={{ color: 'red', fontSize: '0.8em', marginTop: '5px' }}>{errors.Year.message}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="Director">Yönetmen:</label>
          <input
            id="Director"
            {...register('Director', { required: 'Yönetmen zorunludur' })}
            style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }}
          />
          {errors.Director && <p style={{ color: 'red', fontSize: '0.8em', marginTop: '5px' }}>{errors.Director.message}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="Plot">Konu (Özet):</label>
          <textarea
            id="Plot"
            {...register('Plot', { required: 'Konu özeti zorunludur' })}
            rows={5}
            style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px', resize: 'vertical' }}
          />
          {errors.Plot && <p style={{ color: 'red', fontSize: '0.8em', marginTop: '5px' }}>{errors.Plot.message}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="Poster">Poster URL:</label>
          <input
            id="Poster"
            type="url" // URL tipi
            {...register('Poster', {
              required: 'Poster URL zorunludur',
              pattern: {
                value: /^(ftp|http|https):\/\/[^ "]+$/,
                message: 'Geçerli bir URL giriniz'
              }
            })}
            style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }}
          />
          {errors.Poster && <p style={{ color: 'red', fontSize: '0.8em', marginTop: '5px' }}>{errors.Poster.message}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="Genre">Türler (Virgülle Ayırın):</label>
          <input
            id="Genre"
            {...register('Genre')}
            style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }}
            placeholder="Örn: Action, Sci-Fi, Drama"
          />
        </div>

        <div className="form-group">
          <label htmlFor="Actors">Oyuncular (Virgülle Ayırın):</label>
          <input
            id="Actors"
            {...register('Actors')}
            style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }}
            placeholder="Örn: Tom Hanks, Brad Pitt"
          />
        </div>

        <button
          type="submit"
          style={{
            padding: '10px 20px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer',
            fontSize: '1em',
            marginTop: '10px'
          }}
        >
          {isEditMode ? 'Filmi Güncelle' : 'Film Ekle'}
        </button>
      </form>
    </div>
  );
};

export default AddEditFilmPage;