// src/pages/LoginPage.tsx
import React from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { useNavigate } from 'react-router-dom'; // Yönlendirme için
import { useAuth } from '../context/AuthContext'; // AuthContext'i kullanmak için

interface ILoginFormInputs {
  email: string;
  password: string;
}

const LoginPage: React.FC = () => {
  const { register, handleSubmit, formState: { errors }, setError } = useForm<ILoginFormInputs>();
  const navigate = useNavigate(); // Yönlendirme hook'u
  const { login } = useAuth(); // AuthContext'ten login fonksiyonunu al

  const onSubmit: SubmitHandler<ILoginFormInputs> = async (data) => {
    try {
      const success = await login(data.email, data.password); // AuthContext'teki login fonksiyonunu çağır
      if (success) {
        navigate('/home'); // Giriş başarılıysa Anasayfa'ya yönlendir
      } else {
        // Hatalı giriş için spesifik bir hata mesajı gösterebiliriz
        setError('password', { type: 'manual', message: 'E-posta veya şifre yanlış.' });
      }
    } catch (err) {
      console.error("Giriş sırasında bir hata oluştu:", err);
      setError('password', { type: 'manual', message: 'Giriş sırasında bir hata oluştu.' });
    }
  };

  return (
    <div className="container" style={{ paddingTop: '2rem', maxWidth: '500px', margin: 'auto' }}>
      <h2>Giriş Yap</h2>
      <form onSubmit={handleSubmit(onSubmit)} className="form-container">
        <div className="form-group">
          <label htmlFor="email">E-posta:</label>
          <input
            id="email"
            type="email"
            {...register('email', { required: 'E-posta alanı zorunludur', pattern: /^\S+@\S+$/i })}
            className="form-control"
          />
          {errors.email && <p className="error-message">{errors.email.message}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="password">Şifre:</label>
          <input
            id="password"
            type="password"
            {...register('password', { required: 'Şifre alanı zorunludur', minLength: { value: 6, message: 'Şifre en az 6 karakter olmalıdır' } })}
            className="form-control"
          />
          {errors.password && <p className="error-message">{errors.password.message}</p>}
        </div>

        <button type="submit" className="btn-primary" style={{ marginTop: '1rem' }}>Giriş Yap</button>
      </form>
    </div>
  );
};

export default LoginPage;