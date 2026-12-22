import { Route, Routes } from 'react-router';
import {
  EditContractPage,
  EditDeliveryPage,
  NewContractPage,
  NewDeliveryPage,
} from './features/contract/ContractFormPages.tsx';
import { ContractPage } from './features/contract/ContractPage.tsx';
import { DashboardPage } from './features/dashboard/DashboardPage.tsx';
import { ExpensesPage } from './features/expenses/ExpensesPage.tsx';
import { NewExpensePage } from './features/expenses/NewExpensePage.tsx';
import { AppLayout } from './layout/AppLayout.tsx';
import { Page } from './layout/Page.tsx';

export function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="expenses" element={<ExpensesPage />} />
        <Route path="expenses/new" element={<NewExpensePage />} />
        <Route path="contract" element={<ContractPage />} />
        <Route path="contract/new" element={<NewContractPage />} />
        <Route path="contract/edit" element={<EditContractPage />} />
        <Route path="contract/deliveries/new" element={<NewDeliveryPage />} />
        <Route path="contract/deliveries/edit" element={<EditDeliveryPage />} />
        <Route path="*" element={<Page title="Not found">This page does not exist.</Page>} />
      </Route>
    </Routes>
  );
}
