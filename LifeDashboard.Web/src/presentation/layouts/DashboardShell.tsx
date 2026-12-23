import { useMemo, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { formatDate } from '../../i18n/formatters';
import { getNameInitial, useDisplayName } from '../../hooks/dashboardV4/useProfile';
import NavigationDrawer from '../components/dashboard-v3/NavigationDrawer';
// 頂欄樣式與 --v3-* 色票定義在此檔，殼層內所有頁面都依賴它。
import '../pages/DashboardV3Page.css';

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
  const displayName = useDisplayName();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [businessDate, setBusinessDate] = useState<string | null>(() =>
    // 首頁與 V3 頁面會自行設定營業日，其餘頁面顯示今天。
    location.pathname.startsWith('/dashboard-v4/')
      ? getLocalDateIso()
      : null,
  );
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage ?? i18n.language;
  const outletContext = useMemo(
    () => ({ setBusinessDate }),
    [setBusinessDate],
  );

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
          <span className="dashboard-v3__user-avatar" aria-label={displayName} role="img">
            {getNameInitial(displayName)}
          </span>
        </div>
      </header>

      <div className="dashboard-shell__outlet-container">
        <Outlet context={outletContext} />
      </div>

      <div className="dashboard-shell__drawer-container">
        <NavigationDrawer
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
        />
      </div>
    </div>
  );
}
