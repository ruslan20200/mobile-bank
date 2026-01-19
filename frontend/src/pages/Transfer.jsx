import { useState, useEffect } from 'react';
import api from '../api/axios';
import { ArrowRightLeft, CreditCard, Sparkles, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../components/BottomNav';

const Transfer = () => {
  const [accounts, setAccounts] = useState([]);
  const [cards, setCards] = useState([]);
  const [amount, setAmount] = useState('250.00');
  const [selectedCard, setSelectedCard] = useState(null);
  const [recipients, setRecipients] = useState([]);
  const [selectedRecipient, setSelectedRecipient] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      const [accRes, cardRes, recRes] = await Promise.all([
        api.get('/accounts/'),
        api.get('/cards/'),
        api.get('/recipients'),
      ]);
      setAccounts(accRes.data);
      setCards(cardRes.data);
      setRecipients(recRes.data);
      if (cardRes.data.length > 0) setSelectedCard(cardRes.data[0]);
      if (recRes.data.length > 0) setSelectedRecipient(recRes.data[0]);
      setLoading(false);
    };
    fetchData();
  }, []);

  const handleTransfer = async () => {
    try {
      if (!selectedRecipient) {
        alert('Выберите получателя');
        return;
      }
      const fromAcc = accounts[0].id;
      const toAcc = selectedRecipient.account_id;
      await api.post('/transfer', {
        from_account: fromAcc,
        to_account: toAcc,
        amount: parseFloat(amount)
      });
      navigate('/success', { state: { amount } });
    } catch (err) {
      alert('Transfer failed: ' + (err.response?.data?.error || 'Unknown error'));
    }
  };

  return (
    <div className="page-shell">
      <div className="page-header">
        <div className="page-title">Новый перевод</div>
        <div className="page-subtitle">Выберите карту и сумму</div>
      </div>

      <div className="card-block">
        <div className="card-block__title"><ArrowRightLeft size={18} /> Сумма</div>
        <div className="amount-row">
          <input type="text" value={amount} onChange={(e) => setAmount(e.target.value)} className="amount-input" />
          <div className="amount-currency">KZT</div>
        </div>
      </div>

      <div className="card-block">
        <div className="card-block__title"><CreditCard size={18} /> Карта списания</div>
        <div className="card-select">
          {cards.map((card) => (
            <button
              key={card.id}
              className={`card-select__item ${selectedCard?.id === card.id ? 'card-select__item--active' : ''}`}
              onClick={() => setSelectedCard(card)}
            >
              <div className="card-select__name">{card.card_name}</div>
              <div className="card-select__number">{card.masked_number}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="card-block">
        <div className="card-block__title"><Sparkles size={18} /> Получатель</div>
        <div className="recipient-list">
          {recipients.length === 0 && <div className="placeholder-row">Нет других клиентов</div>}
          {recipients.map((r) => (
            <button
              key={r.user_id}
              className={`recipient-item ${selectedRecipient?.user_id === r.user_id ? 'recipient-item--active' : ''}`}
              onClick={() => setSelectedRecipient(r)}
            >
              <div className="recipient-avatar"><Users size={16} /></div>
              <div className="recipient-info">
                <div className="recipient-name">{r.display_name || r.username}</div>
                <div className="recipient-card">{r.card?.masked_number || 'Без карты'}</div>
              </div>
              <div className="recipient-currency">{r.currency}</div>
            </button>
          ))}
        </div>
      </div>

      <button onClick={handleTransfer} className="cta-btn fullwidth">Отправить деньги</button>

      <BottomNav />
    </div>
  );
};

export default Transfer;
