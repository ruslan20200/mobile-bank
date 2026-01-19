import { useState, useEffect } from 'react';
import api from '../api/axios';
import { ArrowDownLeft, ArrowUpRight, Sparkles } from 'lucide-react';
import { BarChart, Bar, XAxis, ResponsiveContainer, Cell } from 'recharts';
import BottomNav from '../components/BottomNav';

const History = () => {
  const [transactions, setTransactions] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const [summaryRes, transRes] = await Promise.all([
        api.get('/dashboard/summary'),
        api.get('/transactions?limit=20')
      ]);
      setChartData(summaryRes.data.chart_data);
      setTransactions(transRes.data);
      setLoading(false);
    };
    fetchData();
  }, []);

  return (
    <div className="page-shell">
      <div className="page-header">
        <div className="page-title">История</div>
        <div className="page-subtitle">График и последние операции</div>
      </div>

      <div className="card-block">
        <div className="card-block__title"><Sparkles size={18} /> Статистика</div>
        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9CA3AF' }} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={index === 3 ? '#4F46E5' : '#E5E7EB'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="section-title">Последние транзакции</div>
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

      <BottomNav />
    </div>
  );
};

export default History;
