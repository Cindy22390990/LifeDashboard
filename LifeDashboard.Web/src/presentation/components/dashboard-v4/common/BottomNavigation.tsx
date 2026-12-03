import { NavLink } from 'react-router-dom';

const navigationItems = [
  { label: '首頁', icon: '⌂', to: '/dashboard-v4/home' },
  { label: '交易', icon: '↕', to: '/dashboard-v4/transactions' },
  { label: '規劃', icon: '◎', to: '/dashboard-v4/plan' },
  { label: '我的', icon: '●', to: '/dashboard-v4/me' },
] as const;

export function BottomNavigation() {
  return (
    <nav aria-label="Dashboard V4 功能導覽" className="bottom-tab-nav">
      {navigationItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) =>
            `bottom-tab${isActive ? ' bottom-tab-active' : ''}`
          }
        >
          <span aria-hidden="true" className="bottom-tab-icon">{item.icon}</span>
          <span className="bottom-tab-label">{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
