import { BudgetView } from '../components/dashboard-v4/plan/BudgetView';
import { GoalView } from '../components/dashboard-v4/plan/GoalView';

export default function PlanPage() {
  return (
    <main className="v4-feature-page">
      <BudgetView />
      <GoalView />
    </main>
  );
}
