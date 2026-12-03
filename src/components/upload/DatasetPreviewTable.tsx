import type { DatasetPreview } from '../../utils/dataset'

export default function DatasetPreviewTable({ dataset }: { dataset: DatasetPreview }) {
  return <details className="dataset-preview" open>
    <summary>Dataset preview <span>First {dataset.rows.length} of {dataset.recordCount.toLocaleString()} {dataset.recordCount === 1 ? 'record' : 'records'}</span></summary>
    <div className="table-scroll preview-scroll" role="region" aria-label="Dataset preview" tabIndex={0}>
      <table aria-label="Dataset columns and preview rows">
        <thead><tr>{dataset.columns.map((column) => <th scope="col" key={column}>{column}</th>)}</tr></thead>
        <tbody>{dataset.rows.map((row, index) => <tr key={index}>{row.map((cell, position) => <td key={position} title={cell}>{cell || '—'}</td>)}</tr>)}</tbody>
      </table>
    </div>
  </details>
}
