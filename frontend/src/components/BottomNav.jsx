import { NavLink, useLocation } from 'react-router-dom';
import { Home, CreditCard, Send, Clock3, Settings } from 'lucide-react';

const navItems = [
  { to: '/', label: 'Главная', icon: Home },
  { to: '/cards', label: 'Карты', icon: CreditCard },
  { to: '/transfer', label: 'Перевод', icon: Send },
  { to: '/history', label: 'История', icon: Clock3 },
  { to: '/settings', label: 'Настройки', icon: Settings },
];

const BottomNav = () => {
  const { pathname } = useLocation();

  return (
    <nav className="bottom-nav">
      {navItems.map(({ to, label, icon: Icon }) => {
        const active = pathname === to;
        return (
          <NavLink key={to} to={to} className="bottom-nav__item">
            <span className={`bottom-nav__icon ${active ? 'bottom-nav__icon--active' : ''}`}>
              <Icon size={20} />
            </span>
            <span className={`bottom-nav__label ${active ? 'bottom-nav__label--active' : ''}`}>{label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
};

export default BottomNav;
