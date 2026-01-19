import { useState, useEffect } from 'react';
import api from '../api/axios';
import { Plus, CreditCard, Shield, Eye, EyeOff, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import BottomNav from '../components/BottomNav';

const Cards = () => {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [revealed, setRevealed] = useState({});
  const [deleting, setDeleting] = useState({});

  useEffect(() => {
    api.get('/cards/').then(res => {
      setCards(res.data);
      setLoading(false);
    });
  }, []);

  const issueCard = async () => {
    try {
      setCreating(true);
      const res = await api.post('/cards/');
      setCards((prev) => [res.data, ...prev]);
    } catch (err) {
      alert('Не удалось выпустить карту');
    } finally {
      setCreating(false);
    }
  };

  const formatPan = (pan) => {
    if (!pan) return '';
    return pan.replace(/\s+/g, '').replace(/(.{4})/g, '$1 ').trim();
  };

  const getDisplayNumber = (card) => {
    if (revealed[card.id] && card.full_number) return formatPan(card.full_number);
    return card.masked_number;
  };

  const deleteCard = async (cardId) => {
    if (!window.confirm('Удалить эту карту?')) return;
    try {
      setDeleting((prev) => ({ ...prev, [cardId]: true }));
      await api.delete(`/cards/${cardId}/`);
      setCards((prev) => prev.filter((c) => c.id !== cardId));
    } catch (err) {
      alert('Не удалось удалить карту');
    } finally {
      setDeleting((prev) => ({ ...prev, [cardId]: false }));
    }
  };

  return (
    <div className="page-shell">
      <div className="page-header">
        <div className="page-title">Мои карты</div>
        <div className="page-subtitle">Управляйте оплатами и лимитами</div>
      </div>

      <div className="cards-grid">
        {cards.map((card, idx) => (
          <div key={card.id} className={`card-tile card-tile--${idx % 2 === 0 ? 'cyan' : 'violet'}`}>
            <div className="card-tile__top">
              <span className="card-tile__name">{card.card_name}</span>
              <button
                type="button"
                className="card-eye"
                onClick={() => setRevealed((prev) => ({ ...prev, [card.id]: !prev[card.id] }))}
              >
                {revealed[card.id] ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <div className="card-tile__number">{getDisplayNumber(card)}</div>
            <div className="card-tile__footer">
              <div>
                <p className="card-tile__label">Владелец</p>
                <p className="card-tile__value">{card.account_name || 'Вы'}</p>
              </div>
              <div>
                <p className="card-tile__label">Срок</p>
                <p className="card-tile__value">{card.expiry}</p>
              </div>
              <button
                type="button"
                className="card-delete"
                onClick={() => deleteCard(card.id)}
                disabled={!!deleting[card.id]}
                title="Удалить карту"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

        <div className="card-block">
          <div className="card-block__title"><Shield size={18} /> Действия</div>
          <div className="cta-grid">
            <button className="cta-btn cta-btn--ghost" onClick={issueCard} disabled={creating}>
              <Plus size={16} /> {creating ? 'Выпускаем…' : 'Выпустить новую'}
            </button>
            <Link to="/transfer" className="cta-btn"><Plus size={16} /> Перевод</Link>
          </div>
        </div>

      <BottomNav />
    </div>
  );
};

export default Cards;
