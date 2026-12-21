import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from 'recharts';
import styles from './Charts.module.css';
import { formatAmount, formatCompact } from './format.ts';
import type { MonthRow } from './months.ts';

interface ChartProps {
  rows: MonthRow[];
  year: number;
  currency: string;
}

const chartStyle = { width: '100%', height: '16rem' };
const margin = { top: 8, right: 8, bottom: 0, left: 0 };
const axisTick = { fill: 'var(--muted-foreground)', fontSize: 12 };

function Legend({ year, shape }: { year: number; shape: 'bar' | 'line' }) {
  return (
    <ul className={styles.legend} data-shape={shape}>
      <li>
        <span className={styles.previousKey} aria-hidden="true" />
        {year - 1}
      </li>
      <li>
        <span className={styles.currentKey} aria-hidden="true" />
        {year}
      </li>
    </ul>
  );
}

function ChartTooltip({
  active,
  payload,
  label,
  currency,
}: TooltipContentProps & { currency: string }) {
  if (!active || !payload.length) {
    return null;
  }

  return (
    <div className={styles.tooltip}>
      <p className={styles.tooltipTitle}>{label}</p>
      {payload.map((item) => (
        <p key={item.name} className={styles.tooltipRow}>
          <span className={styles.tooltipKey} style={{ backgroundColor: item.color }} />
          <strong>
            {formatAmount(Number(item.value))} {currency}
          </strong>
          <span className={styles.tooltipName}>{item.name}</span>
        </p>
      ))}
    </div>
  );
}

function axes() {
  return (
    <>
      <CartesianGrid vertical={false} stroke="var(--border)" />
      <XAxis dataKey="month" tick={axisTick} tickLine={false} stroke="var(--border)" />
      <YAxis
        tick={axisTick}
        tickLine={false}
        axisLine={false}
        width={48}
        tickFormatter={formatCompact}
      />
    </>
  );
}

/** Spending per month, next to the same month of the previous year. */
export function MonthlyChart({ rows, year, currency }: ChartProps) {
  return (
    <>
      <Legend year={year} shape="bar" />
      <BarChart responsive style={chartStyle} data={rows} margin={margin} barGap={2}>
        {axes()}
        <Tooltip
          cursor={{ fill: 'var(--muted)', stroke: 'none' }}
          content={(props) => <ChartTooltip {...props} currency={currency} />}
        />
        <Bar
          dataKey="previous"
          name={String(year - 1)}
          fill="var(--chart-previous)"
          maxBarSize={24}
          radius={[4, 4, 0, 0]}
        />
        <Bar
          dataKey="current"
          name={String(year)}
          fill="var(--chart-current)"
          maxBarSize={24}
          radius={[4, 4, 0, 0]}
        />
      </BarChart>
    </>
  );
}

/** The running total through the year, compared with the previous one. */
export function CumulativeChart({ rows, year, currency }: ChartProps) {
  return (
    <>
      <Legend year={year} shape="line" />
      <LineChart responsive style={chartStyle} data={rows} margin={margin}>
        {axes()}
        <Tooltip content={(props) => <ChartTooltip {...props} currency={currency} />} />
        <Line
          dataKey="previousCumulative"
          name={String(year - 1)}
          stroke="var(--chart-previous)"
          strokeWidth={2}
          dot={false}
        />
        <Line
          dataKey="cumulative"
          name={String(year)}
          stroke="var(--chart-current)"
          strokeWidth={2}
          dot={false}
        />
      </LineChart>
    </>
  );
}
