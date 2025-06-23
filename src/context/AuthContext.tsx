// src/context/AuthContext.tsx
import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';

interface User {
  id: string;
  email: string;
  displayName?: string;
}

interface RegisteredUser {
  email: string;
  passwordHash: string;
  displayName?: string;
}

// AuthContext'in tipi - BURAYA YENİ FONKSİYONLAR EKLİYORUZ
interface AuthContextType {
  user: User | null;
  isLoggedIn: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  register: (email: string, password: string, displayName?: string) => Promise<boolean>; // YENİ: displayName eklendi
  updateProfile: (newDisplayName: string) => Promise<void>; // YENİ: Profil güncelleme
  changePassword: (oldPassword: string, newPassword: string) => Promise<void>; // YENİ: Şifre değiştirme
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const storedUser = localStorage.getItem('currentUser');
      return storedUser ? JSON.parse(storedUser) : null;
    } catch (e) {
      console.error("Failed to parse user from localStorage:", e);
      return null;
    }
  });

  const [registeredUsers, setRegisteredUsers] = useState<RegisteredUser[]>(() => {
    try {
      const storedUsers = localStorage.getItem('registeredUsers');
      return storedUsers ? JSON.parse(storedUsers) : [];
    } catch (e) {
      console.error("Failed to parse registered users from localStorage:", e);
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('registeredUsers', JSON.stringify(registeredUsers));
  }, [registeredUsers]);

  const isLoggedIn = !!user;

  const login = async (email: string, password: string): Promise<boolean> => {
    const foundUser = registeredUsers.find(
      u => u.email === email && u.passwordHash === password
    );

    if (foundUser) {
      const loggedInUser: User = {
        id: `user-${foundUser.email}`,
        email: foundUser.email,
        displayName: foundUser.displayName || foundUser.email.split('@')[0]
      };
      setUser(loggedInUser);
      localStorage.setItem('currentUser', JSON.stringify(loggedInUser));
      return true;
    }
    throw new Error('Geçersiz e-posta veya şifre.');
  };

  // register fonksiyonunu güncelliyoruz: displayName alabilir
  const register = async (email: string, password: string, displayName?: string): Promise<boolean> => {
    const existingUser = registeredUsers.find(u => u.email === email);
    if (existingUser) {
      throw new Error('Bu e-posta adresi zaten kayıtlı.');
    }

    const newUser: RegisteredUser = {
      email: email,
      passwordHash: password,
      displayName: displayName || email.split('@')[0] // Eğer displayName verilmezse e-postadan türet
    };
    setRegisteredUsers(prevUsers => [...prevUsers, newUser]);
    return true;
  };

  // YENİ: Profil güncelleme fonksiyonu
  const updateProfile = async (newDisplayName: string): Promise<void> => {
    if (!user) {
      throw new Error("Kullanıcı girişi yapılmamış.");
    }

    // registeredUsers listesinde mevcut kullanıcıyı bul ve displayName'ini güncelle
    const updatedRegisteredUsers = registeredUsers.map(registeredUser => {
      if (registeredUser.email === user.email) {
        return { ...registeredUser, displayName: newDisplayName };
      }
      return registeredUser;
    });

    setRegisteredUsers(updatedRegisteredUsers);

    // Giriş yapmış kullanıcının state'ini de güncelle
    const updatedUser: User = { ...user, displayName: newDisplayName };
    setUser(updatedUser);
    localStorage.setItem('currentUser', JSON.stringify(updatedUser)); // localStorage'ı da güncelle
    console.log(`Profil güncellendi: ${newDisplayName}`);
  };

  // YENİ: Şifre değiştirme fonksiyonu
  const changePassword = async (oldPassword: string, newPassword: string): Promise<void> => {
    if (!user) {
      throw new Error("Kullanıcı girişi yapılmamış.");
    }

    // registeredUsers listesinde mevcut kullanıcıyı bul
    const userToUpdateIndex = registeredUsers.findIndex(u => u.email === user.email);

    if (userToUpdateIndex === -1) {
      throw new Error("Kullanıcı bulunamadı.");
    }

    const currentUserData = registeredUsers[userToUpdateIndex];

    // Eski şifreyi doğrula (mock ortamında düz metin karşılaştırma)
    if (currentUserData.passwordHash !== oldPassword) {
      throw new Error("Mevcut şifre yanlış.");
    }

    // Yeni şifreyi güncelle (GERÇEKTE: yeni şifreyi de hash'leyin!)
    const updatedRegisteredUsers = registeredUsers.map((u, index) => {
      if (index === userToUpdateIndex) {
        return { ...u, passwordHash: newPassword };
      }
      return u;
    });

    setRegisteredUsers(updatedRegisteredUsers);
    console.log(`Şifre başarıyla değiştirildi.`);
    // Şifre değişiminden sonra genellikle oturumu yenilemeye veya tekrar giriş yapmaya gerek yoktur.
    // Ancak güvenlik için oturumu sonlandırmak veya kullanıcıyı tekrar giriş yapmaya zorlamak isteyebilirsiniz.
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('currentUser');
  };

  const contextValue: AuthContextType = {
    user,
    isLoggedIn,
    login,
    logout,
    register,
    updateProfile, // YENİ: Eklendi
    changePassword, // YENİ: Eklendi
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};