import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ToastProvider } from './context/ToastContext'
import Login from './pages/Login'
import Register from './pages/Register'
import LandingPage from './pages/LandingPage'
import UserDashboard from './pages/UserDashboard'
import BrowseItems from './pages/BrowseItems'
import ReportItem from './pages/ReportItem'
import MyReports from './pages/MyReports'
import AdminDashboard from './pages/AdminDashboard'
import AdminItems from './pages/AdminItems'
import AdminUsers from './pages/AdminUsers'
import AdminMatches from './pages/AdminMatches'
import Sidebar from './components/Sidebar'

function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading, isAdmin } = useAuth()
  if (loading) return <div className="d-flex align-items-center justify-content-center vh-100"><div className="spinner" /></div>
  if (!user) return <Navigate to="/login" replace />
  if (adminOnly && !isAdmin) return <Navigate to="/dashboard" replace />
  return children
}

function AppLayout({ children }) {
  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="main-inner">{children}</div>
      </main>
    </div>
  )
}

// Smart redirect: admin → /admin, user → /dashboard, guest → /
function SmartRedirect() {
  const { user, loading, isAdmin } = useAuth()
  if (loading) return <div className="d-flex align-items-center justify-content-center vh-100"><div className="spinner" /></div>
  if (!user) return <Navigate to="/" replace />
  return <Navigate to={isAdmin ? '/admin' : '/dashboard'} replace />
}

function AppRoutes() {
  const { user, isAdmin } = useAuth()

  // Where to send an already-logged-in user who visits auth pages
  const authRedirect = user ? (isAdmin ? '/admin' : '/dashboard') : null

  return (
    <Routes>
      {/* Public landing */}
      <Route path="/" element={user ? <Navigate to={isAdmin ? '/admin' : '/dashboard'} replace /> : <LandingPage />} />

      {/* Auth */}
      <Route path="/login"    element={authRedirect ? <Navigate to={authRedirect} replace /> : <Login />} />
      <Route path="/register" element={authRedirect ? <Navigate to={authRedirect} replace /> : <Register />} />

      {/* Student routes */}
      <Route path="/dashboard"  element={<ProtectedRoute><AppLayout><UserDashboard /></AppLayout></ProtectedRoute>} />
      <Route path="/browse"     element={<ProtectedRoute><AppLayout><BrowseItems /></AppLayout></ProtectedRoute>} />
      <Route path="/report"     element={<ProtectedRoute><AppLayout><ReportItem /></AppLayout></ProtectedRoute>} />
      <Route path="/my-reports" element={<ProtectedRoute><AppLayout><MyReports /></AppLayout></ProtectedRoute>} />

      {/* Admin routes */}
      <Route path="/admin"         element={<ProtectedRoute adminOnly><AppLayout><AdminDashboard /></AppLayout></ProtectedRoute>} />
      <Route path="/admin/items"   element={<ProtectedRoute adminOnly><AppLayout><AdminItems /></AppLayout></ProtectedRoute>} />
      <Route path="/admin/users"   element={<ProtectedRoute adminOnly><AppLayout><AdminUsers /></AppLayout></ProtectedRoute>} />
      <Route path="/admin/matches" element={<ProtectedRoute adminOnly><AppLayout><AdminMatches /></AppLayout></ProtectedRoute>} />

      {/* Fallback */}
      <Route path="*" element={<SmartRedirect />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <AppRoutes />
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
