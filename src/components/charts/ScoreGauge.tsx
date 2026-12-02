import { formatNumber } from '../../utils/results'

export default function ScoreGauge({ score }: { score?: number | null }) {
  return <div className="score-gauge" role="img" aria-label={score == null ? 'Wellness score not provided' : `Wellness score ${formatNumber(score)} out of 100`}>
    <svg viewBox="0 0 224 116" aria-hidden="true">
      <path className="gauge-track" d="M 14 112 A 98 98 0 0 1 210 112" pathLength="100" />
      {score != null && score > 0 && <path className="gauge-value" d="M 14 112 A 98 98 0 0 1 210 112" pathLength="100" strokeDasharray={`${score} 100`} />}
    </svg>
    <div className="gauge-readout" aria-hidden="true">
      <strong>{score == null ? '—' : formatNumber(score)}</strong>
      <span>{score == null ? 'Not provided' : 'out of 100'}</span>
    </div>
    <div className="gauge-scale" aria-hidden="true"><span>0</span><span>100</span></div>
  </div>
}
