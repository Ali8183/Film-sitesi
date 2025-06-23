import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useAuth } from '../context/AuthContext';

// Form değerlerinin tipini tanımlıyoruz
interface RegisterFormInputs {
  email: string;
  password: string;
  confirmPassword: string;
  displayName?: string | null; // displayName alanı hem opsiyonel hem de null olabilir
}

// Yup ile doğrulama şemasını oluşturuyoruz
const schema = yup.object().shape({
  email: yup.string()
    .email("Geçerli bir e-posta adresi girin.")
    .required("E-posta adresi zorunludur."),
  password: yup.string()
    .min(6, "Şifre en az 6 karakter olmalıdır.")
    .required("Şifre zorunludur."),
  confirmPassword: yup.string()
    .oneOf([yup.ref('password')], 'Şifreler eşleşmiyor.')
    .required('Şifre tekrarı zorunludur.'),
  displayName: yup.string()
    .min(3, "Görünen ad en az 3 karakter olmalıdır.")
    .max(30, "Görünen ad en fazla 30 karakter olabilir.")
    .nullable() // null değerlere izin ver
    .optional() // undefined değerlere izin ver
}).required();

const RegisterPage: React.FC = () => {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();

  const { register, handleSubmit, formState: { errors } } = useForm<RegisterFormInputs>({
    resolver: yupResolver(schema),
    // displayName için varsayılan bir değer belirliyoruz.
    defaultValues: {
      displayName: '', // Başlangıçta boş string olarak ayarlıyoruz
    }
  });

  const onSubmit = async (data: RegisterFormInputs) => {
    try {
      // Eğer displayName boş bir string veya null ise, AuthContext'e undefined olarak gönderiyoruz.
      const finalDisplayName = (data.displayName === '' || data.displayName === null) ? undefined : data.displayName;

      await registerUser(data.email, data.password, finalDisplayName);
      alert('Kayıt başarılı! Giriş sayfasına yönlendiriliyorsunuz.');
      navigate('/login');
    } catch (error: any) {
      alert(`Kayıt olurken bir hata oluştu: ${error.message || 'Bilinmeyen Hata'}`);
    }
  };

  return (
    <div className="form-container">
      <h2>Kayıt Ol</h2>
      <form onSubmit={handleSubmit(onSubmit)}>
        {/* Görünen Ad alanı */}
        <div className="form-group">
          <label htmlFor="displayName">Görünen Ad (Opsiyonel):</label>
          <input
            type="text"
            id="displayName"
            // name="displayName" kısmını kaldırdık
            className="form-control"
            {...register("displayName")}
          />
          {errors.displayName && <span className="error-message">{errors.displayName.message}</span>}
        </div>

        {/* E-posta alanı */}
        <div className="form-group">
          <label htmlFor="email">E-posta:</label>
          <input
            type="email"
            id="email"
            // name="email" kısmını kaldırdık
            className="form-control"
            {...register("email")}
          />
          {errors.email && <span className="error-message">{errors.email.message}</span>}
        </div>

        {/* Şifre alanı */}
        <div className="form-group">
          <label htmlFor="password">Şifre:</label>
          <input
            type="password"
            id="password"
            // name="password" kısmını kaldırdık
            className="form-control"
            {...register("password")}
          />
          {errors.password && <span className="error-message">{errors.password.message}</span>}
        </div>

        {/* Şifre Tekrar alanı */}
        <div className="form-group">
          <label htmlFor="confirmPassword">Şifre Tekrar:</label>
          <input
            type="password"
            id="confirmPassword"
            // name="confirmPassword" kısmını kaldırdık
            className="form-control"
            {...register("confirmPassword")}
          />
          {errors.confirmPassword && <span className="error-message">{errors.confirmPassword.message}</span>}
        </div>

        {/* Kayıt Ol butonu */}
        <button type="submit" className="btn-primary">
          Kayıt Ol
        </button>
      </form>
      <p style={{ marginTop: '1rem', textAlign: 'center', color: 'var(--text-color)' }}>
        Zaten bir hesabın var mı? <Link to="/login" style={{ color: 'var(--primary-color)', textDecoration: 'none' }}>Giriş Yap</Link>
      </p>
    </div>
  );
};

export default RegisterPage;