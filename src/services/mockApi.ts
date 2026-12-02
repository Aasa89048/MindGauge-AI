import type { AssessmentRequest, AssessmentResponse, RecordPrediction } from '../types/assessment'

const example: AssessmentResponse = {
  wellness_score: 68,
  classification: 'moderate',
  indicators: {
    screen_time_hours: 7.2,
    sleep_hours: 6.3,
    physical_activity_minutes: 32,
    social_media_hours: 2.4,
    gaming_hours: 1.1,
    sleep_quality: 6.3,
    stress_level: 5.2,
  },
  contributing_factors: [
    { name: 'Sleep duration', description: 'Shorter reported sleep was a prominent signal in this example.', importance: 0.42 },
    { name: 'Daily screen time', description: 'Higher screen use appeared alongside a lower score.', importance: 0.28 },
    { name: 'Self-reported stress', description: 'Reported stress added context to the wellness estimate.', importance: 0.17 },
  ],
  recommendations: [
    { title: 'Keep a consistent sleep schedule', description: 'Try choosing a bedtime and wake-up time you can follow on most days.', category: 'Sleep', priority: 'high' },
    { title: 'Build in screen breaks', description: 'Find a natural point between tasks to step away from your screen for a few minutes.', category: 'Digital habits', priority: 'medium' },
    { title: 'Make time for a short walk', description: 'If it works for you, add a comfortable walk to a part of the day you already have free.', category: 'Physical activity' },
  ],
}

const rows: RecordPrediction[] = [
  { wellness_score: 86, classification: 'low', indicators: { sleep_hours: 7.7, screen_time_hours: 5.2 } },
  { wellness_score: 72, classification: 'moderate', indicators: { sleep_hours: 6.6, screen_time_hours: 7.1 } },
  { wellness_score: 65, classification: 'moderate', indicators: { sleep_hours: 6.1, screen_time_hours: 8.4 } },
  { wellness_score: 81, classification: 'low', indicators: { sleep_hours: 8, screen_time_hours: 4.8 } },
  { wellness_score: 46, classification: 'high', indicators: { sleep_hours: 5.3, screen_time_hours: 9.2 } },
  { wellness_score: 58, classification: 'moderate', indicators: { sleep_hours: 5.3, screen_time_hours: 8.5 } },
]

export async function getDemoAssessment({ file, recordCount, signal }: AssessmentRequest): Promise<AssessmentResponse> {
  await new Promise<void>((resolve, reject) => {
    signal.throwIfAborted()
    function abort() {
      window.clearTimeout(timer)
      reject(signal.reason)
    }
    const timer = window.setTimeout(() => {
      signal.removeEventListener('abort', abort)
      resolve()
    }, 850)
    signal.addEventListener('abort', abort, { once: true })
  })

  const predictions = recordCount > 1
    ? Array.from({ length: Math.min(recordCount, 6) }, (_, index) => ({ ...rows[index], record_id: `MG-00${index + 1}` }))
    : undefined
  const scoreTotal = predictions?.reduce((total, row) => total + (row.wellness_score ?? 0), 0)
  return {
    ...example,
    assessment_id: 'demo-assessment',
    filename: file.name,
    assessed_at: new Date().toISOString(),
    records_analyzed: predictions?.length ?? 1,
    average_wellness_score: scoreTotal && predictions ? Math.round(scoreTotal / predictions.length) : undefined,
    predictions,
  }
}
