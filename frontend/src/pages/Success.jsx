import { Check } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import BottomNav from '../components/BottomNav';

const Success = () => {
  const location = useLocation();
  const amount = location.state?.amount || '0.00';

  return (
    <div className="page-shell">
      <div className="success-card">
        <div className="success-icon"><Check size={36} /></div>
        <div className="success-title">Платеж отправлен</div>
        <div className="success-amount">{parseFloat(amount).toLocaleString()} KZT</div>
        <div className="success-sub">Квитанция сохранена в истории транзакций.</div>
        <div className="cta-grid mt-4">
          <button className="cta-btn cta-btn--ghost">Скачать чек</button>
          <Link to="/transfer" className="cta-btn">Новый платеж</Link>
        </div>
      </div>
      <BottomNav />
    </div>
  );
};

export default Success;
