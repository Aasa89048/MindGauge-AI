import * as Dialog from '@radix-ui/react-dialog'
import { ChartPie, ChevronDown, ChevronLeft, ChevronRight, Search, X } from 'lucide-react'
import { lazy, Suspense, useMemo, useState } from 'react'
import { risks } from '../../types/assessment'
import type { Assessment, RecordPrediction, Risk, RiskDistribution } from '../../types/assessment'
import { formatNumber, riskLabels } from '../../utils/results'
import { FactorList, IndicatorsList, RecommendationList, RiskBadge, RiskSummary } from './Insights'

const Distribution = lazy(() => import('../charts/RiskDistribution'))
const pageSize = 10

function RecordDetails({ row, name, demo }: { row: RecordPrediction; name: string; demo: boolean }) {
  return <Dialog.Root>
    <Dialog.Trigger asChild><button className="text-button detail-trigger" type="button" aria-label={`View details for ${name}`}>
      <span className="full-detail-label">View details</span><span className="compact-detail-label">Details</span>
    </button></Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Overlay className="dialog-overlay" />
      <Dialog.Content className="dialog">
        <Dialog.Close asChild><button className="icon-button dialog-close" type="button" aria-label="Close record details"><X size={21} /></button></Dialog.Close>
        <Dialog.Title>{name}</Dialog.Title>
        <Dialog.Description>{demo ? 'Demo Data — Not a Real Prediction' : 'Individual wellness assessment'}</Dialog.Description>
        <div className="dialog-score"><span>Wellness score</span><strong>{row.wellness_score == null ? 'Unavailable' : `${formatNumber(row.wellness_score)} / 100`}</strong></div>
        <div className="dialog-risk"><RiskSummary assessment={row} /></div>
        {row.indicators && Object.values(row.indicators).some((value) => value != null) && <section><h3>Lifestyle indicators</h3><IndicatorsList indicators={row.indicators} /></section>}
        {Boolean(row.contributing_factors?.length) && <section><h3>Contributing factors</h3><FactorList factors={row.contributing_factors} /></section>}
        {Boolean(row.recommendations?.length) && <section><h3>Recommendations</h3><RecommendationList recommendations={row.recommendations} /></section>}
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
}

export default function DatasetResults({ assessment }: { assessment: Assessment }) {
  const [search, setSearch] = useState('')
  const [riskFilter, setRiskFilter] = useState<Risk | ''>('')
  const [requestedPage, setPage] = useState(0)
  const matches = useMemo(() => {
    const query = search.trim().toLowerCase()
    return (assessment.predictions ?? []).flatMap((row, index) => {
      const name = row.record_id == null ? `Record ${index + 1}` : String(row.record_id)
      if ((riskFilter && row.classification !== riskFilter) || !name.toLowerCase().includes(query)) return []
      return [{ row, name, index }]
    })
  }, [assessment.predictions, search, riskFilter])
  const predictions = assessment.predictions ?? []
  const returnedCounts = assessment.risk_distribution ?? {}
  const counts: RiskDistribution = { ...returnedCounts }
  if (predictions.length && !risks.some((risk) => returnedCounts[risk] != null)) {
    const actualCounts: Record<Risk, number> = { low: 0, moderate: 0, high: 0 }
    for (const item of predictions) {
      if (item.classification) actualCounts[item.classification] += 1
    }
    if (Object.values(actualCounts).some(Boolean)) Object.assign(counts, actualCounts)
  }
  const pages = Math.max(1, Math.ceil(matches.length / pageSize))
  const page = Math.min(requestedPage, pages - 1)
  const first = page * pageSize

  return <section className="result-panel dataset-results spotlight-surface" aria-labelledby="individual-title">
    <div className="result-section-title"><ChartPie size={20} aria-hidden="true" /><div><h2 id="individual-title">Dataset results</h2><p>Explore the risk distribution and individual assessments.</p></div></div>
    <div className="dataset-overview">
      <dl className="dataset-numbers">
        <div><dt>Records analysed</dt><dd>{assessment.records_analyzed?.toLocaleString() ?? 'Unavailable'}</dd></div>
        <div><dt>Average wellness score</dt><dd>{assessment.average_wellness_score == null ? 'Unavailable' : <>{formatNumber(assessment.average_wellness_score)} <span>/ 100</span></>}</dd></div>
      </dl>
      {risks.some((risk) => counts[risk] != null)
        ? <Suspense fallback={<p className="empty-inline" role="status">Loading risk distribution…</p>}><Distribution counts={counts} /></Suspense>
        : <p className="empty-inline">Risk counts are unavailable for this dataset.</p>}
    </div>
    {predictions.length > 0 && <>
      <div className="dataset-table-tools no-print">
        <label className="search-field"><Search size={18} aria-hidden="true" />
          <input type="search" value={search} onChange={(event) => { setSearch(event.target.value); setPage(0) }} placeholder="Search by record ID" aria-label="Search by record ID" />
        </label>
        <label className="select-field"><span className="sr-only">Filter by risk</span>
          <select value={riskFilter} onChange={(event) => { setRiskFilter(event.target.value as Risk | ''); setPage(0) }}>
            <option value="">All risk levels</option>
            {risks.map((risk) => <option value={risk} key={risk}>{riskLabels[risk]}</option>)}
          </select><ChevronDown size={16} aria-hidden="true" />
        </label>
      </div>
      <div className="table-scroll" tabIndex={0} role="region" aria-label="Individual assessment results">
        <table className="results-table">
          <thead><tr><th scope="col">Record ID</th><th scope="col">Wellness score</th><th scope="col">Risk level</th><th scope="col" className="no-print"><span className="sr-only">Actions</span></th></tr></thead>
          <tbody>
            {matches.slice(first, first + pageSize).map(({ row, name, index }) => <tr key={index}>
              <th scope="row">{name}</th><td>{row.wellness_score == null ? '—' : `${formatNumber(row.wellness_score)} / 100`}</td>
              <td><RiskBadge risk={row.classification} /></td><td className="no-print"><RecordDetails row={row} name={name} demo={assessment.demo} /></td>
            </tr>)}
            {matches.length === 0 && <tr><td colSpan={4}>No records match your search and filter.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="table-pagination">
        <span role="status">{matches.length ? `Showing ${first + 1}–${Math.min(first + pageSize, matches.length)} of ${matches.length.toLocaleString()} records` : '0 matching records'}</span>
        {pages > 1 && <div className="no-print">
          <button type="button" className="icon-button" aria-label="Previous page" disabled={page === 0} onClick={() => setPage(page - 1)}><ChevronLeft size={20} /></button>
          <button type="button" className="icon-button" aria-label="Next page" disabled={page >= pages - 1} onClick={() => setPage(page + 1)}><ChevronRight size={20} /></button>
        </div>}
      </div>
    </>}
  </section>
}
