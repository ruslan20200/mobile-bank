import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Delete } from 'lucide-react';
import { motion } from 'framer-motion';

const keypad = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['empty', '0', 'back'],
];

const Pin = () => {
  const { verifyPin, logout, user } = useAuth();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (pin.length === 4 && !submitting) {
      submit(pin);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pin]);

  const submit = async (value) => {
    if (value.length !== 4) return;
    setSubmitting(true);
    setError('');
    try {
      await verifyPin(value);
      navigate('/');
    } catch (err) {
      setError('Неверный код');
      setPin('');
    } finally {
      setSubmitting(false);
    }
  };

  const handleKey = (key) => {
    if (submitting) return;
    if (key === 'back') {
      setPin((prev) => prev.slice(0, -1));
      return;
    }
    if (key === 'empty') return;
    if (pin.length >= 4) return;
    setPin((prev) => prev + key);
  };

  return (
    <div className="pin-shell pin-shell--soft">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="pin-card pin-card--soft">
        <div className="pin-lock"><Lock size={28} /></div>
        <h2 className="pin-title">Подтвердите PIN</h2>
        <p className="pin-sub">Это поможет защитить ваш аккаунт, {user?.profile?.display_name || user?.username}.</p>

        <div className="pin-dots">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={pin.length > i ? 'pin-dot pin-dot--filled' : 'pin-dot'} />
          ))}
        </div>

        <div className="pin-keypad">
          {keypad.map((row, rIdx) => (
            <div key={rIdx} className="pin-keypad__row">
              {row.map((key) => {
                if (key === 'empty') return <div key={key + rIdx} />;
                if (key === 'back') {
                  return (
                    <button key={key + rIdx} type="button" className="pin-key pin-key--action" onClick={() => handleKey('back')}>
                      <Delete size={22} />
                    </button>
                  );
                }
                return (
                  <button key={key + rIdx} type="button" className="pin-key" onClick={() => handleKey(key)} disabled={submitting}>
                    {key}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {error && <p className="auth-error text-center mt-2">{error}</p>}
        <p className="pin-hint">This keeps your account secure.</p>
        <button type="button" className="pin-logout" onClick={() => logout()}>
          Выйти и войти другим аккаунтом
        </button>
      </motion.div>
    </div>
  );
};

export default Pin;
