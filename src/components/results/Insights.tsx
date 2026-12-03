import * as Tooltip from '@radix-ui/react-tooltip'
import { Activity, Footprints, Gamepad2, HeartPulse, Info, Leaf, Monitor, Moon, Smartphone, Sparkles, Waves } from 'lucide-react'
import { indicatorKeys } from '../../types/assessment'
import type { Factor, IndicatorKey, Prediction, Recommendation, Risk } from '../../types/assessment'
import { formatNumber, riskLabels } from '../../utils/results'

const indicatorDetails = {
  screen_time_hours: { label: 'Screen time', unit: 'hrs', icon: Monitor },
  social_media_hours: { label: 'Social media', unit: 'hrs', icon: Smartphone },
  gaming_hours: { label: 'Gaming', unit: 'hrs', icon: Gamepad2 },
  sleep_hours: { label: 'Sleep duration', unit: 'hrs', icon: Moon },
  sleep_quality: { label: 'Sleep quality', unit: 'rating', icon: Sparkles },
  physical_activity_minutes: { label: 'Physical activity', unit: 'min', icon: Footprints },
  stress_level: { label: 'Stress level', unit: 'rating', icon: Waves },
} satisfies Record<IndicatorKey, { label: string; unit: string; icon: typeof Monitor }>

export function RiskBadge({ risk }: { risk?: Risk | null }) {
  return risk ? <span className={`risk-badge risk-${risk}`}><span aria-hidden="true" />{riskLabels[risk]}</span>
    : <span className="text-muted">Not provided</span>
}

const riskExplanations: Record<Risk, string> = {
  low: 'The reported indicators suggest a lower level of wellness concern in this assessment.',
  moderate: 'The reported indicators suggest there may be patterns worth paying closer attention to.',
  high: 'The reported indicators suggest a higher level of wellness concern. Consider discussing these patterns with a qualified professional.',
}

export function RiskSummary({ assessment }: { assessment: Prediction }) {
  return <>
    <div className="risk-summary-label"><HeartPulse size={21} strokeWidth={1.7} aria-hidden="true" /><h2>Risk classification</h2></div>
    <div className="primary-risk"><RiskBadge risk={assessment.classification} /></div>
    <p>{assessment.classification ? riskExplanations[assessment.classification] : 'A risk classification was unavailable for this assessment.'}</p>
    <div className="confidence">
      <Tooltip.Provider delayDuration={200}>
        <Tooltip.Root>
          <Tooltip.Trigger asChild><button type="button" className="confidence-button icon-button" aria-label="About model confidence"><Info size={17} /></button></Tooltip.Trigger>
          <Tooltip.Portal><Tooltip.Content className="tooltip" sideOffset={9}>
            Confidence is shown only when the service provides a calibrated probability. It does not measure clinical certainty.
            <Tooltip.Arrow className="tooltip-arrow" />
          </Tooltip.Content></Tooltip.Portal>
        </Tooltip.Root>
      </Tooltip.Provider>
      {assessment.confidence_calibrated && assessment.confidence != null
        ? <span>Calibrated model confidence <strong>{formatNumber(assessment.confidence * 100)}%</strong></span>
        : <span>Calibrated confidence is unavailable. Interpret the estimate with care.</span>}
    </div>
  </>
}

export function IndicatorsList({ indicators }: { indicators: Prediction['indicators'] }) {
  const available = indicatorKeys.filter((key) => indicators?.[key] != null)
  if (!available.length) return <p className="empty-inline">Lifestyle indicators were unavailable for this assessment.</p>
  return <dl className="indicator-grid">
    {available.map((key) => {
      const { label, unit, icon: Icon } = indicatorDetails[key]
      return <div key={key}>
        <dt><Icon size={17} strokeWidth={1.8} aria-hidden="true" />{label}</dt>
        <dd>{formatNumber(indicators![key]!)} <span>{unit}</span></dd>
      </div>
    })}
  </dl>
}

export function FactorList({ factors }: { factors?: Factor[] | null }) {
  if (!factors?.length) return <p className="empty-inline">The service did not provide contributing factors.</p>
  const max = factors.reduce((highest, factor) => Math.max(highest, factor.importance ?? 0), 0)
  return <ul className="factor-list">
    {factors.map((factor, index) => <li key={`${factor.name}-${index}`}>
      <div className="factor-title"><h3>{factor.name}</h3>
        {factor.importance != null && <span aria-label={`Reported importance ${formatNumber(factor.importance)}`}>{formatNumber(factor.importance)}</span>}
      </div>
      {factor.description && <p>{factor.description}</p>}
      {factor.importance != null && <div className="factor-bar" aria-hidden="true">
        <div style={{ width: `${max ? 100 * factor.importance / max : 0}%` }} />
      </div>}
    </li>)}
  </ul>
}

function recommendationIcon(category?: string | null) {
  const name = category?.toLowerCase() ?? ''
  if (name.includes('sleep')) return Moon
  if (/(digital|screen|social)/.test(name)) return Monitor
  if (/(activity|exercise|movement)/.test(name)) return Footprints
  if (name.includes('stress')) return Activity
  return Leaf
}

export function RecommendationList({ recommendations }: { recommendations?: Recommendation[] | null }) {
  if (!recommendations?.length) return <p className="empty-inline">The service did not provide personalised recommendations.</p>
  return <ul className="recommendation-list">
    {recommendations.map((item, index) => {
      const Icon = recommendationIcon(item.category)
      return <li key={`${item.title}-${index}`}>
        <span className="symbol-tile"><Icon size={20} strokeWidth={1.7} aria-hidden="true" /></span>
        <div className="recommendation-copy">
          {(item.category || item.priority) && <div className="recommendation-meta">
            {item.category && <span>{item.category}</span>}
            {item.priority && <span className={`priority ${item.priority.toLowerCase() === 'high' ? 'priority-high' : ''}`}>{item.priority} priority</span>}
          </div>}
          <h3>{item.title}</h3>
          {item.description && <p>{item.description}</p>}
        </div>
      </li>
    })}
  </ul>
}
