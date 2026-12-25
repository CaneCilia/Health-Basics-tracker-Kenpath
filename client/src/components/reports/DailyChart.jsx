import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  XAxis,
  YAxis,
  LabelList,
} from 'recharts'
import { slots } from '../../utils/constants'
export default function DailyChart({ values }) {
  const data = Object.entries(slots).map(([id, [name]]) => ({
    name,
    value: values[id] ?? null,
  }))
  return (
    <section className="panel" aria-label="Daily glucose chart">
      <h2>
        Glucose by time slot <small>mg/dL</small>
      </h2>
      <ResponsiveContainer width="100%" height={210} minWidth={0}>
        <BarChart layout="vertical" data={data} margin={{ right: 36 }}>
          <CartesianGrid horizontal={false} stroke="var(--border)" />
          <XAxis type="number" tick={{ fontSize: 11 }} allowDecimals={false} />
          <YAxis
            type="category"
            dataKey="name"
            tick={{ fontSize: 11 }}
            width={86}
            axisLine={false}
            tickLine={false}
          />
          <Bar
            dataKey="value"
            fill="var(--primary)"
            radius={[0, 8, 8, 0]}
            barSize={22}
            isAnimationActive={false}
          >
            <LabelList dataKey="value" position="right" fontSize={12} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </section>
  )
}
