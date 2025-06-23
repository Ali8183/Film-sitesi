// src/pages/ProfilePage.tsx
import React, { useEffect } from 'react'; // useEffect'i ekledik
import { useAuth } from '../context/AuthContext';
import { useForm } from 'react-hook-form'; // React Hook Form'u import ediyoruz
import { yupResolver } from '@hookform/resolvers/yup'; // Yup ile entegrasyon için
import * as yup from 'yup'; // Yup'ı import ediyoruz

// Profil Bilgilerini Güncelleme Formu için tip ve şema
interface ProfileFormInputs {
  displayName: string;
}

const profileSchema = yup.object().shape({
  displayName: yup.string()
    .required("Görünen ad zorunludur.")
    .min(3, "Görünen ad en az 3 karakter olmalıdır.")
    .max(30, "Görünen ad en fazla 30 karakter olabilir."),
}).required();

// Şifre Değiştirme Formu için tip ve şema
interface PasswordFormInputs {
  oldPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

const passwordSchema = yup.object().shape({
  oldPassword: yup.string().required("Mevcut şifre zorunludur."),
  newPassword: yup.string()
    .min(6, "Yeni şifre en az 6 karakter olmalıdır.")
    .required("Yeni şifre zorunludur."),
  confirmNewPassword: yup.string()
    .oneOf([yup.ref('newPassword')], 'Yeni şifreler eşleşmiyor.')
    .required('Yeni şifre tekrarı zorunludur.'),
}).required();

const ProfilePage: React.FC = () => {
  const { user, isLoggedIn, updateProfile, changePassword } = useAuth(); // Yeni fonksiyonları aldık

  // Kullanıcı giriş yapmamışsa veya user objesi yoksa
  if (!isLoggedIn || !user) {
    return (
      <div className="container" style={{ paddingTop: '2rem', textAlign: 'center' }}>
        <h2>Erişim Reddedildi</h2>
        <p>Bu sayfayı görüntülemek için giriş yapmalısınız.</p>
      </div>
    );
  }

  // Profil Güncelleme Formu için useForm hook'u
  const {
    register: registerProfile, // İsim çakışmasını önlemek için yeniden adlandırdık
    handleSubmit: handleSubmitProfile,
    setValue: setProfileValue, // Değerleri ayarlamak için
    formState: { errors: profileErrors }
  } = useForm<ProfileFormInputs>({
    resolver: yupResolver(profileSchema),
    defaultValues: {
      displayName: user.displayName || '', // Kullanıcının mevcut görünen adını varsayılan olarak ayarla
    }
  });

  // Şifre Değiştirme Formu için useForm hook'u
  const {
    register: registerPassword, // İsim çakışmasını önlemek için yeniden adlandırdık
    handleSubmit: handleSubmitPassword,
    reset: resetPasswordForm, // Şifre formunu sıfırlamak için
    formState: { errors: passwordErrors }
  } = useForm<PasswordFormInputs>({
    resolver: yupResolver(passwordSchema)
  });

  // Kullanıcı bilgileri değiştiğinde displayName alanını güncelle
  useEffect(() => {
    if (user?.displayName) {
      setProfileValue('displayName', user.displayName);
    }
  }, [user?.displayName, setProfileValue]);


  // Profil güncelleme formu gönderildiğinde
  const onProfileSubmit = async (data: ProfileFormInputs) => {
    try {
      await updateProfile(data.displayName);
      alert('Profiliniz başarıyla güncellendi!');
    } catch (error: any) {
      alert(`Profil güncellenirken bir hata oluştu: ${error.message || 'Bilinmeyen Hata'}`);
    }
  };

  // Şifre değiştirme formu gönderildiğinde
  const onPasswordSubmit = async (data: PasswordFormInputs) => {
    try {
      await changePassword(data.oldPassword, data.newPassword);
      alert('Şifreniz başarıyla değiştirildi!');
      resetPasswordForm(); // Formu sıfırla
    } catch (error: any) {
      alert(`Şifre değiştirilirken bir hata oluştu: ${error.message || 'Bilinmeyen Hata'}`);
    }
  };

  return (
    <div className="container" style={{ paddingTop: '2rem', maxWidth: '600px', margin: 'auto' }}>
      <h2>Profilim</h2>

      {/* Profil Bilgilerini Güncelleme Formu */}
      <div className="form-container" style={{ marginTop: '1rem', marginBottom: '2rem' }}>
        <h3>Görünen Adı Güncelle</h3>
        <form onSubmit={handleSubmitProfile(onProfileSubmit)}>
          <div className="form-group">
            <label htmlFor="displayName">Görünen Ad:</label>
            <input
              type="text"
              id="displayName"
              className="form-control"
              {...registerProfile("displayName")}
            />
            {profileErrors.displayName && <span className="error-message">{profileErrors.displayName.message}</span>}
          </div>
          <button type="submit" className="btn-primary">
            Görünen Adı Güncelle
          </button>
        </form>
      </div>

      {/* Şifre Değiştirme Formu */}
      <div className="form-container">
        <h3>Şifreyi Değiştir</h3>
        <form onSubmit={handleSubmitPassword(onPasswordSubmit)}>
          <div className="form-group">
            <label htmlFor="oldPassword">Mevcut Şifre:</label>
            <input
              type="password"
              id="oldPassword"
              className="form-control"
              {...registerPassword("oldPassword")}
            />
            {passwordErrors.oldPassword && <span className="error-message">{passwordErrors.oldPassword.message}</span>}
          </div>
          <div className="form-group">
            <label htmlFor="newPassword">Yeni Şifre:</label>
            <input
              type="password"
              id="newPassword"
              className="form-control"
              {...registerPassword("newPassword")}
            />
            {passwordErrors.newPassword && <span className="error-message">{passwordErrors.newPassword.message}</span>}
          </div>
          <div className="form-group">
            <label htmlFor="confirmNewPassword">Yeni Şifre Tekrar:</label>
            <input
              type="password"
              id="confirmNewPassword"
              className="form-control"
              {...registerPassword("confirmNewPassword")}
            />
            {passwordErrors.confirmNewPassword && <span className="error-message">{passwordErrors.confirmNewPassword.message}</span>}
          </div>
          <button type="submit" className="btn-primary">
            Şifreyi Değiştir
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;