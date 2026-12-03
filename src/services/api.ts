import { indicatorKeys, risks } from '../types/assessment'
import type { Assessment, AssessmentRequest, Factor, Prediction, Recommendation, RecordPrediction, Risk } from '../types/assessment'

export const demoMode = import.meta.env.VITE_DEMO_MODE === 'true'
const baseUrl = (import.meta.env.VITE_API_BASE_URL?.trim() || 'http://localhost:8000').replace(/\/+$/, '')

function object(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {}
}

function label(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined
}

function number(value: unknown, max = Infinity) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= max ? value : undefined
}

function count(value: unknown) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : undefined
}

function risk(value: unknown): Risk | undefined {
  return risks.find((category) => category === value)
}

function parseItems<T>(value: unknown, parse: (entry: Record<string, unknown>) => T | undefined): T[] {
  return Array.isArray(value) ? value.flatMap((item) => {
    const parsed = parse(object(item))
    return parsed === undefined ? [] : [parsed]
  }) : []
}

function prediction(raw: Record<string, unknown>): Prediction {
  const indicators = object(raw.indicators)
  return {
    wellness_score: number(raw.wellness_score, 100),
    classification: risk(raw.classification),
    confidence: number(raw.confidence, 1),
    confidence_calibrated: raw.confidence_calibrated === true,
    indicators: Object.fromEntries(indicatorKeys.map((key) => [key, number(indicators[key])])),
    contributing_factors: parseItems<Factor>(raw.contributing_factors, (factor) => {
      const name = label(factor.name)
      return name ? { name, description: label(factor.description), importance: number(factor.importance) } : undefined
    }),
    recommendations: parseItems<Recommendation>(raw.recommendations, (item) => {
      const title = label(item.title)
      return title ? { title, description: label(item.description), category: label(item.category), priority: label(item.priority) } : undefined
    }),
  }
}

function parseAssessment(value: unknown, file: File, demo: boolean): Assessment {
  const raw = object(value)
  if (raw.success === false || ['error', 'failed', 'pending', 'processing', 'cancelled'].includes(label(raw.status)?.toLowerCase() ?? '')) {
    throw new Error('The assessment service did not return a completed prediction. Please try again.')
  }

  const overview = prediction(raw)
  const average = number(raw.average_wellness_score, 100)
  const distribution = object(raw.risk_distribution)
  const predictions = parseItems<RecordPrediction>(raw.predictions, (entry) => {
    const item = prediction(entry)
    if (item.wellness_score == null && !item.classification) return
    return { ...item, record_id: label(entry.record_id) ?? count(entry.record_id) }
  })
  const riskDistribution = Object.fromEntries(risks.map((key) => [key, count(distribution[key])]))
  if (overview.wellness_score == null && !overview.classification && average == null && predictions.length === 0
    && !risks.some((key) => (riskDistribution[key] ?? 0) > 0)) {
    throw new Error('The assessment service returned no valid prediction data. Please try again.')
  }
  const assessedAt = label(raw.assessed_at)

  return {
    ...overview,
    assessment_id: label(raw.assessment_id),
    filename: label(raw.filename) ?? file.name,
    assessed_at: assessedAt && Number.isFinite(Date.parse(assessedAt)) ? assessedAt : new Date().toISOString(),
    records_analyzed: count(raw.records_analyzed),
    average_wellness_score: average,
    risk_distribution: riskDistribution,
    predictions,
    demo,
  }
}

export async function assessDataset(request: AssessmentRequest): Promise<Assessment> {
  if (demoMode) {
    const { getDemoAssessment } = await import('./mockApi')
    return parseAssessment(await getDemoAssessment(request), request.file, true)
  }

  const form = new FormData()
  form.append('file', request.file)
  const timeout = AbortSignal.timeout(90_000)
  try {
    const response = await fetch(`${baseUrl}/api/predict`, {
      method: 'POST',
      body: form,
      signal: AbortSignal.any([request.signal, timeout]),
      headers: { Accept: 'application/json' },
    })

    if ([400, 413, 415, 422].includes(response.status)) {
      throw new Error('The service rejected this dataset. Check the file format and expected columns, then try again.')
    }
    if (!response.ok) {
      throw new Error(`The assessment service is unavailable (HTTP ${response.status}). Please try again.`)
    }
    const payload: unknown = await response.json().catch(() => {
      throw new Error('The assessment service returned an unreadable response. Please try again.')
    })
    return parseAssessment(payload, request.file, false)
  } catch (error) {
    if (request.signal.aborted) throw error
    if (timeout.aborted) throw new Error('The assessment took too long. Please try again.')
    if (error instanceof TypeError) throw new Error('Could not reach the assessment service. Check your connection and try again.')
    throw error
  }
}
