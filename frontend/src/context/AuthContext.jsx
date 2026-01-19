import { createContext, useState, useContext, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pinVerified, setPinVerified] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    const rememberedPin = localStorage.getItem('pin_verified') === 'true';

    const bootstrap = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const meRes = await api.get('/auth/me');
        setUser(meRes.data);
        setPinVerified(rememberedPin);
      } catch (err) {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
      } finally {
        setLoading(false);
      }
    };

    bootstrap();
  }, []);

  const login = async (username, password) => {
    const response = await api.post('/auth/login', { username, password });
    localStorage.setItem('access_token', response.data.access);
    localStorage.setItem('refresh_token', response.data.refresh);
    localStorage.removeItem('pin_verified');
    setPinVerified(false);
    setUser(response.data.user);
    return response.data.user;
  };

  const register = async ({ username, email, password, displayName, pinCode }) => {
    await api.post('/auth/register', {
      username,
      email,
      password,
      display_name: displayName,
      pin_code: pinCode,
    });
    // Auto-login after registration
    return login(username, password);
  };

  const verifyPin = async (pin) => {
    await api.post('/auth/verify-pin', { pin });
    setPinVerified(true);
    localStorage.setItem('pin_verified', 'true');
  };

  const updateProfile = async (payload) => {
    const res = await api.patch('/auth/profile', payload);
    setUser((prev) => (prev ? { ...prev, profile: res.data } : prev));
    return res.data;
  };

  const changePassword = async ({ currentPassword, newPassword }) => {
    await api.post('/auth/change-password', {
      current_password: currentPassword,
      new_password: newPassword,
    });
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('pin_verified');
    setUser(null);
    setPinVerified(false);
  };

  return (
    <AuthContext.Provider value={{
      user,
      login,
      register,
      verifyPin,
      updateProfile,
      changePassword,
      logout,
      loading,
      pinVerified,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
