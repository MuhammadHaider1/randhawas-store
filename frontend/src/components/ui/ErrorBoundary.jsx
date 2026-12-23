import { Component } from 'react'
import { HiOutlineExclamationCircle, HiOutlineRefresh } from 'react-icons/hi'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
          <div className="w-full max-w-md rounded-[2rem] border border-line bg-surface p-8 text-center shadow-card">
            <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-primary-50 text-primary-500 dark:bg-primary-950/50 dark:text-primary-300">
              <HiOutlineExclamationCircle size={38} />
            </span>
            <h1 className="mt-6 font-serif text-3xl font-semibold text-ink">
              Something went wrong
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">
              An unexpected error occurred. Please refresh the page — or message us on WhatsApp if it continues.
            </p>
            <button
              type="button"
              onClick={() => { this.setState({ hasError: false }); window.location.reload() }}
              className="btn-primary mt-7"
            >
              <HiOutlineRefresh size={18} /> Refresh Page
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
