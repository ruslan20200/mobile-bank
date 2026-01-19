import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Landmark, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

const Auth = () => {
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('testuser');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('password123');
  const [displayName, setDisplayName] = useState('');
  const [pinCode, setPinCode] = useState('1234');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const extractError = (data) => {
    if (!data) return null;
    if (typeof data === 'string') return data;
    if (data.detail) return data.detail;
    if (data.error) return data.error;
    const firstKey = Object.keys(data)[0];
    if (!firstKey) return null;
    const val = data[firstKey];
    if (Array.isArray(val)) return val[0];
    if (typeof val === 'string') return val;
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(username, password);
      } else {
        await register({ username, email, password, displayName, pinCode });
      }
      navigate('/pin');
    } catch (err) {
      const message = extractError(err.response?.data) || 'Ошибка входа/регистрации';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full auth-shell">
      <div className="auth-hero">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="auth-hero__badge">
          <Sparkles size={16} />
          <span>Новый опыт банкинга</span>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="auth-hero__icon">
          <Landmark size={40} />
        </motion.div>
        <motion.h1 initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="auth-hero__title">
          Mobile Bank 2.0
        </motion.h1>
        <p className="auth-hero__subtitle">Войдите по паролю, подтвердите 4-значным кодом, продолжайте с того же места.</p>
        <div className="auth-toggle">
          <button className={mode === 'login' ? 'auth-toggle__btn auth-toggle__btn--active' : 'auth-toggle__btn'} onClick={() => setMode('login')}>
            Вход
          </button>
          <button className={mode === 'register' ? 'auth-toggle__btn auth-toggle__btn--active' : 'auth-toggle__btn'} onClick={() => setMode('register')}>
            Регистрация
          </button>
        </div>
      </div>

      <motion.form initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} onSubmit={handleSubmit} className="auth-form">
        <label className="auth-label">Имя пользователя</label>
        <input className="auth-input" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="username" required />

        {mode === 'register' && (
          <>
            <label className="auth-label">Email</label>
            <input type="email" className="auth-input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />

            <label className="auth-label">Отображаемое имя</label>
            <input className="auth-input" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Как вас называть" />
          </>
        )}

        <label className="auth-label">Пароль</label>
        <input type="password" className="auth-input" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Пароль" required />

        {mode === 'register' && (
          <>
            <label className="auth-label">4-значный код</label>
            <input
              maxLength={4}
              className="auth-input"
              value={pinCode}
              onChange={(e) => setPinCode(e.target.value.replace(/[^0-9]/g, ''))}
              placeholder="Например 1234"
              required
            />
          </>
        )}

        {error && <p className="auth-error">{error}</p>}

        <button type="submit" className="auth-submit" disabled={loading}>
          {loading ? 'Загрузка...' : mode === 'login' ? 'Войти' : 'Создать аккаунт'}
        </button>
        <p className="auth-hint">После входа мы попросим подтвердить код, чтобы восстановить сессию.</p>
      </motion.form>
    </div>
  );
};

export default Auth;
