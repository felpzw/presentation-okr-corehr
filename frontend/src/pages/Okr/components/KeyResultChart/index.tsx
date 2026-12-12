import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { OkrSeriesPoint } from '../../models';

interface KeyResultChartProps {
  data: OkrSeriesPoint[];
  variant?: 'line' | 'bar';
  formatValue?: (value: number) => string;
}

const tooltipFormatter =
  (formatValue?: (value: number) => string) =>
  (value: number, name: string): [string, string] => [
    formatValue ? formatValue(value) : String(value),
    name === 'planned' ? 'Planejado' : 'Realizado',
  ];

export const KeyResultChart = ({
  data,
  variant = 'line',
  formatValue,
}: KeyResultChartProps) => (
  <div className="h-[240px] w-full">
    <ResponsiveContainer width="100%" height="100%">
      {variant === 'bar' ? (
        <ComposedChart
          data={data}
          margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
        >
          <CartesianGrid vertical={false} stroke="#EEF0F2" />
          <XAxis
            dataKey="month"
            tickLine={false}
            axisLine={false}
            tick={{ fill: '#9CA3AF', fontSize: 12 }}
          />
          <YAxis hide domain={[0, 'dataMax']} />
          <Tooltip formatter={tooltipFormatter(formatValue)} labelClassName="text-xs" />
          <Bar
            dataKey="realized"
            name="realized"
            fill="#D12B57"
            radius={[4, 4, 0, 0]}
            maxBarSize={28}
          />
          <Line
            type="monotone"
            dataKey="planned"
            name="planned"
            stroke="#9CA3AF"
            strokeDasharray="5 5"
            strokeWidth={1.5}
            dot={false}
            connectNulls
          />
        </ComposedChart>
      ) : (
        <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke="#EEF0F2" />
          <XAxis
            dataKey="month"
            tickLine={false}
            axisLine={false}
            tick={{ fill: '#9CA3AF', fontSize: 12 }}
          />
          <YAxis hide domain={['dataMin', 'dataMax']} />
          <Tooltip formatter={tooltipFormatter(formatValue)} labelClassName="text-xs" />
          <Line
            type="monotone"
            dataKey="planned"
            name="planned"
            stroke="#9CA3AF"
            strokeDasharray="5 5"
            strokeWidth={1.5}
            dot={false}
            connectNulls
          />
          <Line
            type="monotone"
            dataKey="realized"
            name="realized"
            stroke="#1C1D3C"
            strokeWidth={2.5}
            dot={{ r: 3, fill: '#1C1D3C' }}
            connectNulls
          />
        </LineChart>
      )}
    </ResponsiveContainer>
  </div>
);
