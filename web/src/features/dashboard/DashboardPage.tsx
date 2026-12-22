import { lazy, Suspense, useState, type ReactNode } from 'react';
import { Alert, AlertDescription, AlertTitle } from '../../components/ui/alert.tsx';
import { Button } from '../../components/ui/button.tsx';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card.tsx';
import { Field, FieldControl } from '../../components/ui/field.tsx';
import { NativeSelect } from '../../components/ui/native-select.tsx';
import { useI18n } from '../../i18n/i18n.ts';
import { Page } from '../../layout/Page.tsx';
import { currencies, today } from '../expenses/expenseForm.ts';
import { HealthStatus } from '../health/HealthStatus.tsx';
import styles from './DashboardPage.module.css';
import { monthRows } from './months.ts';
import { LargestExpenses, MonthlyTable } from './StatsTables.tsx';
import { StatTiles } from './StatTiles.tsx';
import { TopDescriptions } from './TopDescriptions.tsx';
import { useStats, useStatsYears } from './useStats.ts';

// The chart library is large, so it loads only when there is something to draw.
const loadCharts = () => import('./MonthlyCharts.tsx');
const MonthlyChart = lazy(async () => ({ default: (await loadCharts()).MonthlyChart }));
const CumulativeChart = lazy(async () => ({ default: (await loadCharts()).CumulativeChart }));

function Panel({ title, children }: { title: string; children: ReactNode }) {
  const { t } = useI18n();

  return (
    <Card className={styles.panel}>
      <CardHeader>
        <CardTitle>
          <h2>{title}</h2>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Suspense fallback={<p role="status">{t.common.loading}</p>}>{children}</Suspense>
      </CardContent>
    </Card>
  );
}

export function DashboardPage() {
  const { t, format } = useI18n();
  const date = today();
  const currentYear = Number(date.slice(0, 4));
  const [year, setYear] = useState(currentYear);
  const [currency, setCurrency] = useState('RSD');
  const years = useStatsYears();
  const { data, isError, isPlaceholderData, refetch } = useStats(year, currency, date);

  // The current year is offered even before it has expenses.
  const yearOptions = [...new Set([currentYear, year, ...(years.data?.years ?? [])])].sort(
    (a, b) => b - a,
  );
  const rows = data ? monthRows(data, data.year, date, format.shortMonths) : [];

  return (
    <Page title={t.pages.dashboard}>
      <search aria-label={t.dashboard.filters} className={styles.filters}>
        <Field label={t.common.year}>
          <FieldControl
            render={
              <NativeSelect>
                {yearOptions.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </NativeSelect>
            }
            name="year"
            value={String(year)}
            onChange={(event: { currentTarget: { value: string } }) => {
              setYear(Number(event.currentTarget.value));
            }}
          />
        </Field>
        <Field label={t.common.currency}>
          <FieldControl
            render={
              <NativeSelect>
                {currencies.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </NativeSelect>
            }
            name="currency"
            value={currency}
            onChange={(event: { currentTarget: { value: string } }) => {
              setCurrency(event.currentTarget.value);
            }}
          />
        </Field>
      </search>

      {isError && (
        <Alert variant="destructive">
          <AlertTitle>{t.dashboard.loadFailed}</AlertTitle>
          <AlertDescription>
            <Button variant="outline" size="sm" onClick={() => void refetch()}>
              {t.common.tryAgain}
            </Button>
          </AlertDescription>
        </Alert>
      )}
      {!data && !isError && <p role="status">{t.common.loading}</p>}

      {data && (
        <div className={styles.stats} data-stale={isPlaceholderData || undefined}>
          <StatTiles stats={data} year={data.year} currency={data.currency} today={date} />
          {data.count ? (
            <>
              <div className={styles.panels}>
                <Panel title={t.dashboard.byMonth(data.currency)}>
                  <MonthlyChart rows={rows} year={data.year} currency={data.currency} />
                </Panel>
                <Panel title={t.dashboard.runningTotal(data.currency)}>
                  <CumulativeChart rows={rows} year={data.year} currency={data.currency} />
                </Panel>
              </div>
              <MonthlyTable rows={rows} year={data.year} />
              <div className={styles.panels}>
                <Panel title={t.dashboard.byDescription(data.currency)}>
                  <TopDescriptions rows={data.topDescriptions} />
                </Panel>
                <Panel title={t.dashboard.largestIn(data.currency)}>
                  <LargestExpenses rows={data.largest} />
                </Panel>
              </div>
            </>
          ) : (
            <p className={styles.empty}>{t.dashboard.empty(data.currency, data.year)}</p>
          )}
        </div>
      )}

      <HealthStatus />
    </Page>
  );
}
