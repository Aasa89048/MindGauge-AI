export type Risk = 'low' | 'moderate' | 'high'

export type IndicatorKey =
  | 'screen_time_hours'
  | 'social_media_hours'
  | 'gaming_hours'
  | 'sleep_hours'
  | 'sleep_quality'
  | 'physical_activity_minutes'
  | 'stress_level'

export type Indicators = Partial<Record<IndicatorKey, number | null>>
export type RiskDistribution = Partial<Record<Risk, number | null>>

export interface Factor {
  name: string
  description?: string | null
  importance?: number | null
}

export interface Recommendation {
  title: string
  description?: string | null
  category?: string | null
  priority?: string | null
}

export interface Prediction {
  wellness_score?: number | null
  classification?: Risk | null
  confidence?: number | null
  confidence_calibrated?: boolean | null
  indicators?: Indicators | null
  contributing_factors?: Factor[] | null
  recommendations?: Recommendation[] | null
}

export interface RecordPrediction extends Prediction {
  record_id?: string | number | null
}

export interface AssessmentResponse extends Prediction {
  assessment_id?: string | null
  filename?: string | null
  assessed_at?: string | null
  records_analyzed?: number | null
  average_wellness_score?: number | null
  risk_distribution?: RiskDistribution | null
  predictions?: RecordPrediction[] | null
}

export interface Assessment extends AssessmentResponse {
  filename: string
  assessed_at: string
  demo: boolean
}

export interface AssessmentRequest {
  file: File
  recordCount: number
  signal: AbortSignal
}

export const risks = ['low', 'moderate', 'high'] as const

export const indicatorKeys: IndicatorKey[] = [
  'screen_time_hours', 'social_media_hours', 'gaming_hours', 'sleep_hours',
  'sleep_quality', 'physical_activity_minutes', 'stress_level',
]
