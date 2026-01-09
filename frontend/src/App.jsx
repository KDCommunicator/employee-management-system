import { Navigate, Route, BrowserRouter as Router, Routes } from 'react-router-dom'

// Context Providers
import { AuthProvider } from './contexts/AuthContext'
import { ThemeProvider } from './contexts/ThemeContext'

// Components
import PrivateRoute from './components/auth/PrivateRoute'
import ErrorBoundary from './components/common/ErrorBoundary'
import Layout from './components/common/Layout'

// Pages
import Analytics from './pages/Analytics'
import Attendance from './pages/Attendance'
import Dashboard from './pages/Dashboard'
import Employees from './pages/Employees'
import Login from './pages/Login'
import Payroll from './pages/Payroll'
import Performance from './pages/Performance'
import Register from './pages/Register'
import Settings from './pages/Settings'
import Surveys from './pages/Surveys'
import Tasks from './pages/Tasks'
import TimeTracking from './pages/TimeTracking'
import Training from './pages/Training'

function App() {
  return (
    <Router>
      <AuthProvider>
        <ThemeProvider>
          <ErrorBoundary>
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Protected Routes with Layout */}
              <Route element={
                <PrivateRoute>
                  <Layout />
                </PrivateRoute>
              }>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/employees/*" element={<Employees />} />
                <Route path="/attendance/*" element={<Attendance />} />
                <Route path="/payroll/*" element={<Payroll />} />
                <Route path="/tasks/*" element={<Tasks />} />
                <Route path="/performance/*" element={<Performance />} />
                <Route path="/training/*" element={<Training />} />
                <Route path="/surveys" element={<Surveys />} />
                <Route path="/analytics" element={<Analytics />} />
                <Route path="/time-tracking" element={<TimeTracking />} />
                <Route path="/settings" element={<Settings />} />
              </Route>

              {/* Catch all - redirect to dashboard (not root) */}
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </ErrorBoundary>
        </ThemeProvider>
      </AuthProvider>
    </Router>
  )
}

export default App