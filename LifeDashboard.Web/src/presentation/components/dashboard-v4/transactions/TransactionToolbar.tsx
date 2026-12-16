import { FilterChip } from '../common/FilterChip';
import { SearchBar } from './SearchBar';
import type {
  TransactionFilterStateViewModel,
  TransactionFilterViewModel,
} from '../../../pages/dashboard-v4/transactions/types';

export type TransactionFilter = TransactionFilterViewModel;

interface TransactionToolbarProps {
  monthLabel: string;
  filter: TransactionFilterStateViewModel;
  accounts: readonly { id: string; name: string }[];
  onCreate: () => void;
  onQueryChange: (value: string) => void;
  onAccountChange: (value: string) => void;
  onFilterChange: (value: TransactionFilter) => void;
  onMonthChange: (value: string) => void;
  onPreviousMonth: () => void;
  onNextMonth: () => void;
}

export function TransactionToolbar({
  monthLabel,
  filter,
  accounts,
  onCreate,
  onQueryChange,
  onAccountChange,
  onFilterChange,
  onMonthChange,
  onPreviousMonth,
  onNextMonth,
}: TransactionToolbarProps) {
  return (
    <section className="transactions-toolbar" aria-label="交易搜尋與篩選">
      <div className="transactions-toolbar__search-row">
        <div className="transactions-toolbar__search-field">
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <circle cx="10.8" cy="10.8" r="6.8" />
            <path d="m16 16 4.5 4.5" />
          </svg>
          <SearchBar value={filter.query} onChange={onQueryChange} />
        </div>

        <div className="transactions-toolbar__month">
          <button type="button" onClick={onPreviousMonth} aria-label="上一個月">‹</button>
          <strong>{monthLabel}</strong>
          <button type="button" onClick={onNextMonth} aria-label="下一個月">›</button>
        </div>

        <button
          className="transactions-toolbar__create"
          type="button"
          onClick={onCreate}
        >
          ＋ 新增交易
        </button>
      </div>

      <div className="transactions-toolbar__filters">
        <div className="transactions-toolbar__types" aria-label="交易類型篩選">
          <FilterChip
            label="全部"
            selected={filter.type === 'all'}
            onClick={() => onFilterChange('all')}
          />
          <FilterChip
            label="支出"
            selected={filter.type === 'expense'}
            onClick={() => onFilterChange('expense')}
          />
          <FilterChip
            label="收入"
            selected={filter.type === 'income'}
            onClick={() => onFilterChange('income')}
          />
        </div>

        <label className="transactions-toolbar__account-field">
          <span>帳戶：</span>
          <select
            className="transactions-toolbar__account"
            value={filter.account}
            aria-label="帳戶"
            onChange={(event) => onAccountChange(event.target.value)}
          >
            <option value="">所有帳戶</option>
            {accounts.map((account) => (
              <option key={account.id} value={account.id}>{account.name}</option>
            ))}
          </select>
        </label>

        <label className="transactions-toolbar__calendar">
          <span aria-hidden="true">📅 月曆</span>
          <input
            aria-label="選擇交易月份"
            onChange={(event) => {
              if (event.currentTarget.value) {
                onMonthChange(event.currentTarget.value);
              }
            }}
            type="month"
            value={filter.selectedMonth}
          />
        </label>
      </div>
    </section>
  );
}
