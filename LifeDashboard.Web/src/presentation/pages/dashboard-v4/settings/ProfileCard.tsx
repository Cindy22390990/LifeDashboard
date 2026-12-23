import { useState, type FormEvent } from 'react';
import { useAuthStore } from '../../../../application/stores/authStore';
import {
  getNameInitial,
  useDisplayName,
  useUpdateDisplayNameMutation,
} from '../../../../hooks/dashboardV4/useProfile';
import { DashboardCard } from '../../../components/dashboard-v4/common/DashboardCard';
import './ProfileCard.css';

export function ProfileCard() {
  const username = useAuthStore((state) => state.username);
  const displayName = useDisplayName();
  const mutation = useUpdateDisplayNameMutation();
  // null 代表檢視模式。
  const [draft, setDraft] = useState<string | null>(null);
  const name = draft?.trim() ?? '';

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name) return;
    mutation.mutate(name, { onSuccess: () => setDraft(null) });
  };

  return (
    <DashboardCard id="profile-settings" title="個人資料">
      {draft === null ? (
        <div className="profile-card">
          <span aria-hidden="true" className="profile-card__avatar">
            {getNameInitial(displayName)}
          </span>
          <p className="profile-card__identity">
            <strong>{displayName}</strong>
            <small>登入帳號：{username ?? '—'}</small>
          </p>
          <button
            onClick={() => {
              mutation.reset();
              setDraft(displayName);
            }}
            type="button"
          >
            修改名稱
          </button>
        </div>
      ) : (
        <form className="profile-card__form" onSubmit={handleSubmit}>
          <label>
            顯示名稱
            <input
              autoFocus
              disabled={mutation.isPending}
              maxLength={50}
              name="displayName"
              onChange={(event) => setDraft(event.target.value)}
              required
              value={draft}
            />
          </label>
          <small>只會改變畫面上的稱呼，登入帳號不變。</small>
          {mutation.error && (
            <p role="alert">{mutation.error.detail || '無法儲存名稱，請稍後再試。'}</p>
          )}
          <div className="profile-card__actions">
            <button
              disabled={mutation.isPending}
              onClick={() => setDraft(null)}
              type="button"
            >
              取消
            </button>
            <button disabled={mutation.isPending || !name} type="submit">
              {mutation.isPending ? '儲存中…' : '儲存'}
            </button>
          </div>
        </form>
      )}
    </DashboardCard>
  );
}
