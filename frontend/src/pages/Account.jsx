import { useState, useEffect } from 'react';
import api from '../api/axios';
import { ArrowDownLeft, ArrowUpRight, ShoppingBag, Wallet2, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import BottomNav from '../components/BottomNav';

const Account = () => {
  const [summary, setSummary] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [summaryRes, transRes] = await Promise.all([
          api.get('/dashboard/summary'),
          api.get('/transactions?limit=5')
        ]);
        setSummary(summaryRes.data);
        setTransactions(transRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="loader">Загружаем баланс...</div>;

  return (
    <div className="page-shell">
      <div className="hero-card">
        <div className="hero-card__icon">
          <Wallet2 size={22} />
        </div>
        <div>
          <div className="hero-label">Текущий баланс</div>
          <div className="hero-amount">
            {summary?.balance.toLocaleString()} <span>{summary?.currency}</span>
          </div>
        </div>
        <div className="hero-pill">
          <Sparkles size={14} />
          <span>Обновлено</span>
        </div>
      </div>

      <div className="mini-cards">
        <div className="mini-card mini-card--blue">
          <div className="mini-card__icon"><ArrowDownLeft size={16} /></div>
          <div className="mini-card__title">Поступления</div>
          <div className="mini-card__value">
            + {Number(summary?.total_in || 0).toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₸
          </div>
        </div>
        <div className="mini-card mini-card--orange">
          <div className="mini-card__icon"><ShoppingBag size={16} /></div>
          <div className="mini-card__title">Траты</div>
          <div className="mini-card__value">
            - {Number(summary?.total_out || 0).toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₸
          </div>
        </div>
      </div>

      <div className="section-title">Последние операции</div>
      <div className="list-block">
        {transactions.map((t) => (
          <div key={t.id} className="list-row">
            <div className={`list-icon ${t.type === 'IN' ? 'list-icon--in' : 'list-icon--out'}`}>
              {t.type === 'IN' ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}
            </div>
            <div className="list-body">
              <div className="list-title">{t.description}</div>
              <div className="list-sub">{new Date(t.created_at).toLocaleDateString()}</div>
            </div>
            <div className={`list-amount ${t.type === 'IN' ? 'list-amount--in' : 'list-amount--out'}`}>
              {t.type === 'IN' ? '+' : '-'} ₸{parseFloat(t.amount).toFixed(2)}
            </div>
          </div>
        ))}
      </div>

      <div className="cta-grid">
        <Link to="/cards" className="cta-btn cta-btn--ghost">Карты</Link>
        <Link to="/transfer" className="cta-btn">Новый перевод</Link>
      </div>

      <BottomNav />
    </div>
  );
};

export default Account;
