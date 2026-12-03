# MindGauge AI

MindGauge AI is a university capstone frontend for exploring how sleep, stress, activity, and digital habits relate to mental wellness. Upload a CSV or XLSX dataset, review a five-record preview, consent to analysis, and explore the returned scores, factors, and recommendations. Results can be exported as CSV or printed and saved as PDF.

## Run locally

Requires Node.js 20.19+ or 22.12+ and npm.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

On Windows PowerShell, use `Copy-Item .env.example .env.local`. Open the local URL shown by Vite. Run `npm run build` for type checking and the production bundle, then `npm run preview` to serve that bundle locally.

Deploy `dist/` to static hosting with a fallback to `index.html` on client routes such as `/results`. Configure Vite environment variables before building. Restart the development server after changing them.

## Demo mode

`.env.example` enables demo mode. Choose **Use sample** on the homepage, tick the consent checkbox, and select **Analyse wellness data**. You can also download the example CSV and upload it yourself. Demo mode uses up to six synthetic record predictions and never sends the file to an assessment API. Demo labels appear in the report, individual record details, and exported CSV.

## Backend integration

Set these values in `.env.local` (or the deployment build environment):

```dotenv
VITE_API_BASE_URL=http://localhost:8000
VITE_DEMO_MODE=false
```

The browser sends `POST /api/predict` to the configured service as `multipart/form-data` with a single field named `file`. Allow the frontend origin in the backend CORS configuration. Serve an HTTPS API for an HTTPS frontend. All `VITE_*` values are public and must never contain secrets.

The reusable request client and response interfaces are in `src/services/api.ts` and `src/types/assessment.ts`. The response is a JSON object. Optional fields may be missing or null.

| Field | Format |
| --- | --- |
| `assessment_id`, `filename` | Strings |
| `assessed_at` | ISO 8601 timestamp. Defaults to when the frontend received the assessment. |
| `records_analyzed` | Nonnegative integer |
| `wellness_score`, `average_wellness_score` | Number from 0 to 100 under the backend’s documented scale |
| `classification` | `low`, `moderate`, or `high` |
| `confidence`, `confidence_calibrated` | Probability from 0 to 1 and boolean. A percentage appears only when the boolean is true. |
| `indicators` | Object of numeric values keyed by the column names in the sample dataset. Screen time, social media, gaming, and sleep use hours. Physical activity uses minutes. Sleep quality and stress display as reported ratings. |
| `contributing_factors` | Array of `{ name, description?, importance? }`. Supply comparable nonnegative numerical importance values to render bars. |
| `recommendations` | Array of `{ title, description?, category?, priority? }` |
| `risk_distribution` | Object of nonnegative integer counts by risk level. If absent, the frontend counts the classifications in the returned records. |
| `predictions` | Array of records with an optional `record_id` and their own score or classification. Records can also include confidence, indicators, factors, and recommendations. |

The response must include at least one valid score, classification, individual prediction, or nonzero risk count. The frontend does not calculate scores or substitute sample data for a failed live request. Use the sample CSV to agree on the required columns with the backend team. Frontend validation checks file structure, headers, and the 10 MB file limit. Excel previews use the first worksheet. Validate the expected schema and the uploaded payload on the backend as well.

Files and results exist in browser memory for the current visit. A reload clears the assessment. The browser sends live files only after consent. Any server-side retention is controlled by the assessment service.

MindGauge AI supports wellness awareness and education. It does not provide a clinical diagnosis or replace professional healthcare advice.

The homepage artwork was rendered from [Rock 09 by Jenelle van Heerden](https://polyhaven.com/a/rock_09), a [CC0 model from Poly Haven](https://polyhaven.com/license).
