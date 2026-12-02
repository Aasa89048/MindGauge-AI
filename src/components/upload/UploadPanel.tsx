import { Activity, Check, Download, FileSpreadsheet, FlaskConical, LockKeyhole, Upload, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { DragEvent, FormEvent } from 'react'
import { assessDataset, demoMode } from '../../services/api'
import type { Assessment } from '../../types/assessment'
import { formatFileSize, previewDataset } from '../../utils/dataset'
import type { DatasetPreview } from '../../utils/dataset'
import { ErrorMessage, Spinner } from '../common/Feedback'
import DatasetPreviewTable from './DatasetPreviewTable'

const sampleUrl = `${import.meta.env.BASE_URL}mindgauge-sample.csv`

export default function UploadPanel({ onComplete }: { onComplete: (result: Assessment) => void }) {
  const [selection, setSelection] = useState<{ file: File; preview: DatasetPreview } | null>(null)
  const [consented, setConsented] = useState(false)
  const [validating, setValidating] = useState(false)
  const [sending, setSending] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [validationError, setValidationError] = useState('')
  const [submissionError, setSubmissionError] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const browseButton = useRef<HTMLButtonElement>(null)
  const attempt = useRef(0)
  const activeRequest = useRef<AbortController | null>(null)
  const dragDepth = useRef(0)

  useEffect(() => () => {
    attempt.current += 1
    activeRequest.current?.abort()
  }, [])

  async function validate(loadFiles: () => Promise<File[]>) {
    if (activeRequest.current) return
    const attemptId = ++attempt.current
    setValidating(true)
    setSubmissionError('')
    setValidationError('')
    try {
      const files = await loadFiles()
      if (files.length !== 1) throw new Error('Choose one dataset at a time.')
      const file = files[0]
      const preview = await previewDataset(file)
      if (attemptId === attempt.current) {
        setSelection({ file, preview })
        setConsented(false)
      }
    } catch (error) {
      if (attemptId === attempt.current) setValidationError(error instanceof Error ? error.message : 'Could not read this file.')
    } finally {
      if (attemptId === attempt.current) setValidating(false)
    }
  }

  function clearFile() {
    attempt.current += 1
    setSelection(null)
    setValidating(false)
    setConsented(false)
    setValidationError('')
    setSubmissionError('')
    requestAnimationFrame(() => browseButton.current?.focus())
  }

  function dropFile(event: DragEvent<HTMLElement>) {
    event.preventDefault()
    dragDepth.current = 0
    setDragging(false)
    const files = Array.from(event.dataTransfer.files)
    if (files.length) void validate(async () => files)
  }

  function useSample() {
    void validate(async () => {
      const response = await fetch(sampleUrl)
      if (!response.ok) throw new Error('The sample dataset could not be loaded. Try downloading it instead.')
      return [new File([await response.blob()], 'mindgauge-sample.csv', { type: 'text/csv' })]
    })
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selection || !consented || validating || validationError || activeRequest.current) return
    const controller = new AbortController()
    activeRequest.current = controller
    setSending(true)
    setSubmissionError('')
    try {
      const result = await assessDataset({
        file: selection.file, recordCount: selection.preview.recordCount, signal: controller.signal,
      })
      if (!controller.signal.aborted) onComplete(result)
    } catch (error) {
      if (!controller.signal.aborted) {
        setSubmissionError(error instanceof Error ? error.message : 'Something went wrong. Please try again.')
      }
    } finally {
      activeRequest.current = null
      if (!controller.signal.aborted) setSending(false)
    }
  }

  return <section id="assessment" className="upload-panel" aria-labelledby="assessment-title" tabIndex={-1}>
    <div className="upload-heading">
      <div className="symbol-tile"><FileSpreadsheet size={22} strokeWidth={1.7} aria-hidden="true" /></div>
      <div><h2 id="assessment-title">Upload your dataset</h2><p>Add a lifestyle dataset to begin your assessment.</p></div>
    </div>
    {sending && selection
      ? <div className="processing" role="status">
        <div className="processing-icon"><Spinner size={34} /></div>
        <h3>Your wellness data is being analysed.</h3>
        <p className="processing-file">{selection.file.name}</p>
        <p>{demoMode ? 'Preparing your sample assessment.' : 'Waiting for the assessment service to return your results.'}</p>
      </div>
      : <form onSubmit={submit}>
        <input ref={input} type="file" accept=".csv,.xlsx" hidden onChange={(event) => {
          const files = Array.from(event.currentTarget.files ?? [])
          event.currentTarget.value = ''
          if (files.length) void validate(async () => files)
        }} />
        <div className={`dropzone ${dragging ? 'is-dragging' : ''} ${selection ? 'has-file' : ''}`}
          onDragEnter={(event) => {
            if (!event.dataTransfer.types.includes('Files')) return
            event.preventDefault()
            dragDepth.current += 1
            setDragging(true)
          }}
          onDragOver={(event) => {
            if (!event.dataTransfer.types.includes('Files')) return
            event.preventDefault()
            event.dataTransfer.dropEffect = 'copy'
          }}
          onDragLeave={() => {
            dragDepth.current = Math.max(0, dragDepth.current - 1)
            if (!dragDepth.current) setDragging(false)
          }}
          onDrop={dropFile}>
          {selection ? <>
            <span className="symbol-tile"><FileSpreadsheet size={21} aria-hidden="true" /></span>
            <div className="file-info">
              <strong title={selection.file.name}>{selection.file.name}</strong>
              <span>{formatFileSize(selection.file.size)} <span aria-hidden="true">·</span> {selection.preview.recordCount.toLocaleString()} {selection.preview.recordCount === 1 ? 'record' : 'records'}</span>
            </div>
            <button type="button" className="text-button" onClick={() => input.current?.click()} disabled={validating}>Replace</button>
            <button type="button" className="icon-button" onClick={clearFile} aria-label="Remove selected file"><X size={19} /></button>
          </> : <>
            <div className="drop-icon"><Upload size={23} strokeWidth={1.65} aria-hidden="true" /></div>
            <strong>Drag and drop your file here</strong>
            <span className="drop-meta">CSV or XLSX · Up to 10 MB</span>
            <button ref={browseButton} type="button" className="button button-outline browse" onClick={() => input.current?.click()} disabled={validating}>
              Browse files
            </button>
          </>}
        </div>
        {validating && <p className="validation-status" role="status"><Spinner size={17} /> Checking your dataset…</p>}
        {validationError && <ErrorMessage>{validationError}</ErrorMessage>}
        {selection && <DatasetPreviewTable dataset={selection.preview} />}
        <div className="sample-row">
          <a href={sampleUrl} className="text-link" download="mindgauge-sample.csv"><Download size={17} /> Download sample dataset</a>
          {demoMode && <button type="button" className="text-button" onClick={useSample} disabled={validating}>Use sample</button>}
        </div>
        <label className="consent">
          <input type="checkbox" checked={consented} onChange={(event) => setConsented(event.target.checked)}
            disabled={validating} />
          <span>{demoMode ? 'I consent to this assessment. Demo mode keeps my file in this browser.' : 'I consent to sending this dataset to the assessment service for analysis.'}</span>
        </label>
        {submissionError && <ErrorMessage>{submissionError}</ErrorMessage>}
        <button type="submit" className="button button-primary analyse-button" disabled={!selection || !consented || validating || Boolean(validationError)}>
          <Activity size={18} aria-hidden="true" /> {submissionError ? 'Retry analysis' : 'Analyse wellness data'}
        </button>
      </form>
    }
    <div className="upload-footnote">
      {demoMode ? <><FlaskConical size={15} aria-hidden="true" /> Demo mode · Simulated results</>
        : <><LockKeyhole size={15} aria-hidden="true" /> Preview stays on this device until you submit.</>}
      {selection && !sending && !validating && !validationError && <span className="ready-label" role="status"><Check size={15} aria-hidden="true" /> File ready</span>}
    </div>
  </section>
}
