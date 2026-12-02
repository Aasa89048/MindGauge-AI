import { CircleAlert, LoaderCircle } from 'lucide-react'

export function ErrorMessage({ children }: { children: string }) {
  return <div className="error-message" role="alert"><CircleAlert size={18} aria-hidden="true" /><span>{children}</span></div>
}

export function Spinner({ size = 22 }: { size?: number }) {
  return <LoaderCircle className="spinner" size={size} aria-hidden="true" />
}
