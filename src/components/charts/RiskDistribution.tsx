import { Pie, PieChart, ResponsiveContainer } from 'recharts'
import { risks } from '../../types/assessment'
import type { RiskDistribution as Counts } from '../../types/assessment'
import { riskLabels } from '../../utils/results'

const colors = { low: 'var(--chart-low)', moderate: 'var(--chart-moderate)', high: 'var(--chart-high)' }

export default function RiskDistribution({ counts }: { counts: Counts }) {
  const data = risks.map((risk) => ({ risk, name: riskLabels[risk], value: counts[risk], fill: colors[risk] }))
  const knownCounts = data.flatMap((item) => item.value == null ? [] : [{ ...item, value: item.value }])
  const total = knownCounts.reduce((sum, item) => sum + item.value, 0)
  return <div className="distribution">
    <div className="distribution-chart" aria-hidden="true">
      {total > 0 && <ResponsiveContainer width="100%" height="100%">
        <PieChart accessibilityLayer={false}>
          <Pie data={knownCounts} dataKey="value" nameKey="name" innerRadius="69%" outerRadius="96%"
            startAngle={90} endAngle={-270} paddingAngle={knownCounts.filter((item) => item.value > 0).length > 1 ? 3 : 0}
            stroke="none" isAnimationActive={false} />
        </PieChart>
      </ResponsiveContainer>}
      <div className="distribution-center"><strong>{total.toLocaleString()}</strong><span>classified</span></div>
    </div>
    <ul className="distribution-legend" aria-label="Risk counts">
      {data.map((item) => <li key={item.risk}><i style={{ backgroundColor: item.fill }} aria-hidden="true" />
        <span>{item.name}</span><strong>{item.value?.toLocaleString() ?? 'Unavailable'}</strong>
      </li>)}
    </ul>
  </div>
}
