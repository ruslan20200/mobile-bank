import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Auth from './pages/Auth';
import Pin from './pages/Pin';
import Account from './pages/Account';
import Cards from './pages/Cards';
import Transfer from './pages/Transfer';
import Success from './pages/Success';
import History from './pages/History';
import Settings from './pages/Settings';

const PrivateRoute = ({ children }) => {
  const { user, loading, pinVerified } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/auth" />;
  if (!pinVerified) return <Navigate to="/pin" />;
  return children;
};

const PinRoute = ({ children }) => {
  const { user, loading, pinVerified } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/auth" />;
  if (pinVerified) return <Navigate to="/" />;
  return children;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="desktop-overlay">
          <div className="bg-white p-8 rounded-3xl text-bank-darkBlue max-w-md">
            <h2 className="text-2xl font-bold mb-4">Только мобильная версия</h2>
            <p>Пожалуйста, используйте мобильное устройство или уменьшите ширину окна браузера для просмотра приложения.</p>
          </div>
        </div>

        <div className="mobile-container">
          <Routes>
            <Route path="/auth" element={<Auth />} />
            <Route path="/pin" element={<PinRoute><Pin /></PinRoute>} />
            <Route path="/" element={<PrivateRoute><Account /></PrivateRoute>} />
            <Route path="/cards" element={<PrivateRoute><Cards /></PrivateRoute>} />
            <Route path="/transfer" element={<PrivateRoute><Transfer /></PrivateRoute>} />
            <Route path="/success" element={<PrivateRoute><Success /></PrivateRoute>} />
            <Route path="/history" element={<PrivateRoute><History /></PrivateRoute>} />
            <Route path="/settings" element={<PrivateRoute><Settings /></PrivateRoute>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
