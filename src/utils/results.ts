import Papa from 'papaparse'
import type { Assessment, Risk } from '../types/assessment'

export const riskLabels: Record<Risk, string> = { low: 'Low risk', moderate: 'Moderate risk', high: 'High risk' }
export const formatNumber = new Intl.NumberFormat('en', { maximumFractionDigits: 2 }).format

export function exportAssessment(assessment: Assessment) {
  const predictions = assessment.predictions ?? []
  const overview = {
    assessment_id: assessment.assessment_id,
    dataset: assessment.filename,
    assessed_at: assessment.assessed_at,
    records_analyzed: assessment.records_analyzed,
    demo_status: assessment.demo ? 'Demo Data — Not a Real Prediction' : '',
  }
  const rows = (predictions.length ? predictions : [assessment]).map((row) => ({
    ...overview,
    record_id: 'record_id' in row ? row.record_id : '',
    wellness_score: row.wellness_score,
    classification: row.classification,
    confidence: row.confidence_calibrated ? row.confidence : '',
    average_wellness_score: assessment.average_wellness_score,
    ...row.indicators,
  }))
  const fields = Array.from(new Set(rows.flatMap((row) => Object.keys(row))))
  const csv = Papa.unparse({ fields, data: rows }, { escapeFormulae: /^[\s\u0000-\u001f]*[=+\-@]|^[\t\r\n]/ })
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8;' }))
  const link = document.createElement('a')
  link.href = url
  link.download = assessment.demo ? 'mindgauge-demo-results.csv' : 'mindgauge-assessment.csv'
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
