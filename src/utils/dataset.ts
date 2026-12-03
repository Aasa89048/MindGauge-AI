import Papa from 'papaparse'

export const maxFileSize = 10 * 1024 * 1024

export interface DatasetPreview {
  columns: string[]
  rows: string[][]
  recordCount: number
}

function cellText(value: unknown) {
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  return value == null ? '' : String(value)
}

async function readRows(file: File, extension: string): Promise<unknown[][]> {
  if (extension === 'xlsx') {
    try {
      const { default: readXlsx } = await import('read-excel-file')
      return await readXlsx(file)
    } catch {
      throw new Error('This Excel workbook could not be read. Save an unprotected .xlsx copy and try again.')
    }
  }

  const source = await file.text()
  if (source.includes('\0') || source.includes('\ufffd')) {
    throw new Error('This CSV could not be read. Save it as UTF-8 CSV and try again.')
  }
  const { data, errors } = Papa.parse<string[]>(source, { skipEmptyLines: 'greedy', delimiter: ',' })
  if (errors.length) throw new Error('This CSV has invalid formatting. Check its commas and quotation marks.')
  return data
}

export async function previewDataset(file: File): Promise<DatasetPreview> {
  const extension = /\.(csv|xlsx)$/i.exec(file.name)?.[1].toLowerCase()
  if (!extension) throw new Error('Choose a CSV (.csv) or Excel (.xlsx) file.')
  if (!file.size) throw new Error('This file is empty. Add data and choose it again.')
  if (file.size > maxFileSize) throw new Error('This file is larger than 10 MB. Choose a smaller dataset.')

  const [header, ...data] = await readRows(file, extension)
  if (!header) throw new Error('Add a header row and at least one data record.')
  const columns = header.map((cell) => cellText(cell).trim())
  if (columns.some((column) => !column) || new Set(columns.map((column) => column.toLowerCase())).size !== columns.length) {
    throw new Error('Give each column a unique, non-empty name in the first row.')
  }

  const records = data.filter((row) => row.some((value) => cellText(value).trim()))
  if (records.length === 0) throw new Error('The dataset needs at least one data record beneath the header row.')
  const inconsistent = records.findIndex((row) => row.length > columns.length
    || (extension === 'csv' && row.length !== columns.length))
  if (inconsistent >= 0) {
    throw new Error(`Data record ${inconsistent + 1} has a different number of cells than the header row.`)
  }

  return {
    columns,
    rows: records.slice(0, 5).map((row) => columns.map((_, index) => cellText(row[index]))),
    recordCount: records.length,
  }
}

export function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
