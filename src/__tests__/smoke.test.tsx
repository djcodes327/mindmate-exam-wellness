import { render, screen } from '@testing-library/react'
import LandingPage from '../app/page'
import OnboardingPage from '../app/onboarding/page'
import CheckinPage from '../app/checkin/page'
import DashboardPage from '../app/dashboard/page'
import CoachPage from '../app/coach/page'
import InterventionsPage from '../app/interventions/page'

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useRouter() {
    return {
      push: jest.fn(),
      prefetch: jest.fn(),
    }
  },
  usePathname() {
    return '/'
  }
}))

// Mock recharts
jest.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: any) => <div>{children}</div>,
  LineChart: ({ children }: any) => <div>{children}</div>,
  Line: () => <div />,
  XAxis: () => <div />,
  YAxis: () => <div />,
  CartesianGrid: () => <div />,
  Tooltip: () => <div />,
}))

describe('ExamSaathi AI — Smoke Tests', () => {
  it('renders landing page without crashing', () => {
    render(<LandingPage />)
    expect(screen.getByRole('main')).toBeInTheDocument()
  })
  it('renders onboarding and shows name input', () => {
    render(<OnboardingPage />)
    expect(screen.getByTestId('name-input')).toBeInTheDocument()
  })
  it('renders checkin and shows mood selector', () => {
    render(<CheckinPage />)
    expect(screen.getByTestId('mood-selector-1')).toBeInTheDocument()
  })
  it('renders dashboard and shows wellness gauge', () => {
    render(<DashboardPage />)
    expect(screen.getByTestId('wellness-score-gauge')).toBeInTheDocument()
  })
  it('renders coach and shows chat input', () => {
    render(<CoachPage />)
    expect(screen.getByTestId('chat-input')).toBeInTheDocument()
  })
  it('renders interventions and shows breathing circle', () => {
    render(<InterventionsPage />)
    expect(screen.getByTestId('breathing-circle')).toBeInTheDocument()
  })
})
