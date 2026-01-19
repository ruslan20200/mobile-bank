import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Landmark } from 'lucide-react';

const Login = () => {
  const [username, setUsername] = useState('testuser');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(username, password);
      navigate('/');
    } catch (err) {
      setError('Invalid credentials');
    }
  };

  return (
    <div className="h-full flex flex-col bg-white">
      <div className="h-1/3 bg-bank-gradient flex items-center justify-center rounded-b-[3rem] shadow-lg">
        <div className="w-24 h-24 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/30">
          <Landmark size={48} className="text-white" />
        </div>
      </div>
      
      <div className="flex-1 px-8 pt-12">
        <h1 className="text-2xl font-bold text-bank-darkBlue mb-2">BANK</h1>
        <p className="text-gray-400 mb-8">Welcome back! Please login to your account.</p>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">User name</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 bg-blue-50 border-none rounded-2xl focus:ring-2 focus:ring-bank-blue outline-none transition-all"
              placeholder="Enter username"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Enter login PIN code</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-blue-50 border-none rounded-2xl focus:ring-2 focus:ring-bank-blue outline-none transition-all"
              placeholder="••••••"
            />
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}
          
          <button
            type="submit"
            className="w-full py-4 bg-bank-gradient text-white font-bold rounded-2xl shadow-lg shadow-bank-blue/30 active:scale-95 transition-transform mt-8"
          >
            Log in
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
