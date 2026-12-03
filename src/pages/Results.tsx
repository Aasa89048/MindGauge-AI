import { Activity, CalendarDays, ChevronRight, CircleCheck, ClipboardList, Download, FileSpreadsheet, FlaskConical, Gauge, Layers3, Printer, ShieldCheck, Sprout, Upload } from 'lucide-react'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import ScoreGauge from '../components/charts/ScoreGauge'
import DatasetResults from '../components/results/DatasetResults'
import { FactorList, IndicatorsList, RecommendationList, RiskSummary } from '../components/results/Insights'
import { risks } from '../types/assessment'
import type { Assessment } from '../types/assessment'
import { exportAssessment } from '../utils/results'

export default function Results({ assessment, onStartNew }: { assessment: Assessment | null; onStartNew: () => void }) {
  useEffect(() => document.getElementById('page-title')?.focus({ preventScroll: true }), [])

  if (!assessment) return <div className="container empty-results">
    <div className="symbol-tile"><ClipboardList size={25} aria-hidden="true" /></div>
    <h1 id="page-title" tabIndex={-1}>No assessment to display</h1>
    <p>Upload a dataset to begin. Results are available during your current visit.</p>
    <Link className="button button-primary" to="/#assessment"><Upload size={18} aria-hidden="true" /> Start assessment</Link>
  </div>

  const averageOnly = assessment.wellness_score == null && assessment.average_wellness_score != null
  const hasDatasetResults = (assessment.records_analyzed ?? 0) > 1
    || Boolean(assessment.predictions?.length)
    || risks.some((risk) => assessment.risk_distribution?.[risk] != null)

  return <div className="container results-page">
    <div className="breadcrumb no-print"><Link to="/">Home</Link><ChevronRight size={14} aria-hidden="true" /><span aria-current="page">Results</span></div>
    <div className="results-heading">
      <div><h1 id="page-title" tabIndex={-1}>Your wellness assessment</h1><p>Explore your wellness estimate, lifestyle indicators, and suggested next steps.</p></div>
      <div className="export-actions no-print">
        <button type="button" className="button button-outline" onClick={() => exportAssessment(assessment)}><Download size={17} aria-hidden="true" /> Download CSV</button>
        <button type="button" className="button button-outline" onClick={() => window.print()}><Printer size={17} aria-hidden="true" /> Print / Save PDF</button>
      </div>
    </div>

    {assessment.demo && <div className="demo-notice"><FlaskConical size={20} aria-hidden="true" /><div><strong>Demo Data — Not a Real Prediction</strong><p>These sample results illustrate how the report works. They are independent of the values in your uploaded file.</p></div></div>}

    <section className="assessment-overview spotlight-surface" aria-label="Assessment overview">
      <dl>
        <div><dt><FileSpreadsheet size={16} aria-hidden="true" /> Dataset</dt><dd title={assessment.filename}>{assessment.filename}</dd></div>
        <div><dt><CalendarDays size={16} aria-hidden="true" /> Assessment date</dt><dd><time dateTime={assessment.assessed_at}>
          {new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date(assessment.assessed_at))}
        </time></dd></div>
        <div><dt><Layers3 size={16} aria-hidden="true" /> Records analysed</dt><dd>{assessment.records_analyzed?.toLocaleString() ?? 'Unavailable'}</dd></div>
        <div><dt><CircleCheck size={16} aria-hidden="true" /> Status</dt><dd className="complete-status">Completed</dd></div>
      </dl>
    </section>

    <div className="key-results">
      <section className="score-panel spotlight-surface" aria-label="Wellness score">
        <div className="score-title"><Gauge size={21} strokeWidth={1.7} aria-hidden="true" /><h2>{averageOnly ? 'Average wellness score' : 'Wellness score'}</h2></div>
        <ScoreGauge score={assessment.wellness_score ?? assessment.average_wellness_score} />
      </section>
      <section className="risk-panel spotlight-surface" aria-label="Risk classification"><RiskSummary assessment={assessment} /></section>
    </div>

    <section className="result-panel lifestyle-panel spotlight-surface" aria-labelledby="indicators-title">
      <div className="result-section-title"><Activity size={20} aria-hidden="true" /><div><h2 id="indicators-title">Lifestyle indicators</h2><p>Reported values from the assessment service.</p></div></div>
      <IndicatorsList indicators={assessment.indicators} />
    </section>

    <div className="support-grid">
      <section className="result-panel spotlight-surface" aria-labelledby="factors-title">
        <div className="result-section-title"><Layers3 size={20} aria-hidden="true" /><div><h2 id="factors-title">Contributing factors</h2><p>These factors describe associations observed by the model.</p></div></div>
        <FactorList factors={assessment.contributing_factors} />
      </section>
      <section className="result-panel spotlight-surface" aria-labelledby="recommendations-title">
        <div className="result-section-title"><Sprout size={20} aria-hidden="true" /><div><h2 id="recommendations-title">Personalised recommendations</h2><p>Suggested actions to consider as part of your routine.</p></div></div>
        <RecommendationList recommendations={assessment.recommendations} />
      </section>
    </div>

    {hasDatasetResults && <DatasetResults assessment={assessment} />}

    <div className="result-disclaimer"><ShieldCheck size={20} aria-hidden="true" /><p><strong>About these results.</strong> This assessment is for wellness awareness and is not a clinical diagnosis or a substitute for professional healthcare advice.</p></div>
    <div className="result-actions no-print">
      <button type="button" className="button button-primary" onClick={onStartNew}>Start new assessment</button>
      <Link to="/#assessment" className="button button-outline"><Upload size={17} aria-hidden="true" /> Upload another dataset</Link>
    </div>
  </div>
}
