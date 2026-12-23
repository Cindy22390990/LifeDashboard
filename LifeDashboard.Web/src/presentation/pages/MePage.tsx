import { AssetOverview } from '../components/dashboard-v4/me/AssetOverview';
import { AccountList } from '../components/dashboard-v4/me/AccountList';

export default function MePage() {
  return (
    <main className="v4-feature-page">
      <AssetOverview />
      <AccountList />
    </main>
  );
}
