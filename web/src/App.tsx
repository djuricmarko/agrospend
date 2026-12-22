import { Route, Routes } from 'react-router';
import { LoginPage, RegisterPage } from './features/auth/AuthPages.tsx';
import { RequireUser } from './features/auth/RequireUser.tsx';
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
import { I18nProvider } from './i18n/I18nProvider.tsx';
import { useI18n } from './i18n/i18n.ts';
import { AppLayout } from './layout/AppLayout.tsx';
import { Page } from './layout/Page.tsx';

function NotFoundPage() {
  const { t } = useI18n();

  return <Page title={t.pages.notFound}>{t.pages.notFoundText}</Page>;
}

export function App() {
  return (
    <I18nProvider>
      <Routes>
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route element={<RequireUser />}>
          <Route element={<AppLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="expenses" element={<ExpensesPage />} />
            <Route path="expenses/new" element={<NewExpensePage />} />
            <Route path="contract" element={<ContractPage />} />
            <Route path="contract/new" element={<NewContractPage />} />
            <Route path="contract/edit" element={<EditContractPage />} />
            <Route path="contract/deliveries/new" element={<NewDeliveryPage />} />
            <Route path="contract/deliveries/edit" element={<EditDeliveryPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Route>
      </Routes>
    </I18nProvider>
  );
}
