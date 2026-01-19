import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { UserRound, Lock, KeyRound, LogOut, CheckCircle2 } from 'lucide-react';
import BottomNav from '../components/BottomNav';

const Settings = () => {
  const { user, updateProfile, changePassword, logout } = useAuth();
  const [displayName, setDisplayName] = useState(user?.profile?.display_name || '');
  const [pin, setPin] = useState(user?.profile?.pin_code || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const saveProfile = async () => {
    setMessage('');
    setSavingProfile(true);
    try {
      await updateProfile({ display_name: displayName, pin_code: pin });
      setMessage('Профиль обновлен');
    } catch (err) {
      setMessage('Ошибка сохранения профиля');
    } finally {
      setSavingProfile(false);
    }
  };

  const savePassword = async () => {
    setMessage('');
    setSavingPassword(true);
    try {
      await changePassword({ currentPassword, newPassword });
      setMessage('Пароль обновлен');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      setMessage('Ошибка смены пароля');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="page-shell">
      <div className="page-header">
        <div className="page-title">Настройки</div>
        <div className="page-subtitle">Управляйте доступом и именем</div>
      </div>

      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="card-block">
        <div className="card-block__title"><UserRound size={18} /> Профиль</div>
        <label className="auth-label">Отображаемое имя</label>
        <input className="auth-input" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Имя" />

        <label className="auth-label">4-значный код</label>
        <input
          className="auth-input"
          maxLength={4}
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/[^0-9]/g, ''))}
          placeholder="0000"
        />

        <button className="auth-submit mt-3" onClick={saveProfile} disabled={savingProfile}>
          {savingProfile ? 'Сохраняем...' : 'Сохранить профиль'}
        </button>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="card-block">
        <div className="card-block__title"><Lock size={18} /> Смена пароля</div>
        <label className="auth-label">Текущий пароль</label>
        <input type="password" className="auth-input" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />

        <label className="auth-label">Новый пароль</label>
        <input type="password" className="auth-input" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />

        <button className="auth-submit mt-3" onClick={savePassword} disabled={savingPassword}>
          {savingPassword ? 'Обновляем...' : 'Обновить пароль'}
        </button>
      </motion.div>

      {message && (
        <div className="toast-success">
          <CheckCircle2 size={16} />
          <span>{message}</span>
        </div>
      )}

      <button className="logout-btn" onClick={logout}>
        <LogOut size={18} /> Выйти
      </button>

      <BottomNav />
    </div>
  );
};

export default Settings;
