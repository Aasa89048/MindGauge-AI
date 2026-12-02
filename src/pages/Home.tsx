import { Activity, ChartNoAxesCombined, ChartPie, ClipboardCheck, Database, FileUp, Gauge, ScanLine, ShieldCheck, Sprout } from 'lucide-react'
import { Link } from 'react-router-dom'
import UploadPanel from '../components/upload/UploadPanel'
import type { Assessment } from '../types/assessment'

const steps = [
  { title: 'Upload', copy: 'Add a CSV or Excel file with your lifestyle and technology-use data.', icon: FileUp },
  { title: 'Analyse', copy: 'The assessment model evaluates the indicators in your dataset.', icon: ScanLine },
  { title: 'Discover', copy: 'Explore your wellness score, contributing factors, and suggested next steps.', icon: Activity },
]

const features = [
  { title: 'Intelligent wellness assessment', copy: 'Review your overall wellness estimate in a single score.', icon: Gauge },
  { title: 'Lifestyle pattern analysis', copy: 'Compare available indicators for sleep, activity, and digital habits.', icon: ChartNoAxesCombined },
  { title: 'Data-driven risk classification', copy: 'See the risk category returned for your assessment.', icon: ChartPie },
  { title: 'Explainable AI insights', copy: 'Review the factors the model identified as relevant to its estimate.', icon: ClipboardCheck },
  { title: 'Personalised recommendations', copy: 'Explore suggestions based on your assessment results.', icon: Sprout },
  { title: 'Privacy-conscious processing', copy: 'Preview your dataset locally and choose when to submit it.', icon: ShieldCheck },
]

export default function Home({ onComplete }: { onComplete: (result: Assessment) => void }) {
  return <>
    <div className="container hero">
      <div className="hero-editorial">
        <div className="eyebrow hero-eyebrow"><Activity size={16} strokeWidth={2} aria-hidden="true" /> Mental wellness assessment</div>
        <h1 id="page-title" tabIndex={-1}>Understand your mind.<br /><em>Find your balance.</em></h1>
        <p>Explore how sleep, screen time, activity, and other everyday habits relate to your mental wellness.</p>
        <div className="hero-actions">
          <Link to="/#assessment" className="button button-primary">Start assessment</Link>
          <Link to="/#how-it-works" className="text-link">How it works</Link>
        </div>
        <figure className="hero-photo">
          <img src={`${import.meta.env.BASE_URL}morning-valley.jpg`} alt="Morning mist settling between layers of forested hills" fetchPriority="high" />
        </figure>
      </div>
      <UploadPanel onComplete={onComplete} />
    </div>

    <section id="how-it-works" className="how-section" tabIndex={-1}>
      <div className="container">
        <div className="section-heading"><h2>How it works</h2><p>From a dataset to a clearer picture of your habits.</p></div>
        <ol className="steps">
          {steps.map(({ title, copy, icon: Icon }) => <li key={title}>
            <span className="step-icon"><Icon size={22} strokeWidth={1.7} aria-hidden="true" /></span>
            <div><h3>{title}</h3><p>{copy}</p></div>
          </li>)}
        </ol>
      </div>
    </section>

    <section className="container features-section" aria-labelledby="features-title">
      <div className="section-heading"><h2 id="features-title">What your assessment includes</h2></div>
      <ul className="feature-list">
        {features.map(({ title, copy, icon: Icon }) => <li key={title}>
          <Icon size={21} strokeWidth={1.7} aria-hidden="true" /><div><h3>{title}</h3><p>{copy}</p></div>
        </li>)}
      </ul>
    </section>

    <section id="about" className="about-section" tabIndex={-1}>
      <div className="container about-inner">
        <div><span className="eyebrow"><Database size={15} aria-hidden="true" /> University capstone</span><h2>About MindGauge AI</h2></div>
        <p>MindGauge AI explores how lifestyle and technology-use indicators can support mental wellness awareness. It brings patterns in sleep, activity, stress, and digital habits together so you can reflect on them and track changes over time.</p>
      </div>
    </section>
  </>
}
