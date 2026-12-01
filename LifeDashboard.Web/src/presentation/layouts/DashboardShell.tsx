import { useMemo, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { formatDate } from '../../i18n/formatters';
import NavigationDrawer from '../components/dashboard-v3/NavigationDrawer';

function getLocalDateIso(): string {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${date.getFullYear()}-${month}-${day}`;
}

export interface DashboardShellOutletContext {
  setBusinessDate: (businessDate: string | null) => void;
}

export function DashboardShell() {
  const location = useLocation();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [businessDate, setBusinessDate] = useState<string | null>(() =>
    [
      '/dashboard-v4/transactions',
      '/dashboard-v4/accounts',
      '/dashboard-v4/goals',
    ].includes(location.pathname)
      ? getLocalDateIso()
      : null,
  );
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage ?? i18n.language;
  const outletContext = useMemo(
    () => ({ setBusinessDate }),
    [setBusinessDate],
  );

  const handleReportsClick = () => {
    setIsDrawerOpen(false);
    document.getElementById('reports-placeholder')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  return (
    <div className="dashboard-v3 dashboard-shell">
      <header className="dashboard-v3__topbar dashboard-shell__header-container">
        <div className="dashboard-v3__topbar-start">
          <button
            aria-label={t('dashboard.openNavigation')}
            className="dashboard-v3__menu-trigger"
            onClick={() => setIsDrawerOpen(true)}
            type="button"
          >
            <span />
            <span />
            <span />
          </button>
          <strong>{t('dashboard.title')}</strong>
        </div>
        <div className="dashboard-v3__topbar-end">
          {businessDate && (
            <time dateTime={businessDate}>
              {formatDate(businessDate, locale, {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </time>
          )}
          <span className="dashboard-v3__user-avatar" aria-label="Cindy">C</span>
        </div>
      </header>

      <div className="dashboard-shell__outlet-container">
        <Outlet context={outletContext} />
      </div>

      <div className="dashboard-shell__drawer-container">
        <NavigationDrawer
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          onReportsClick={handleReportsClick}
        />
      </div>
    </div>
  );
}
