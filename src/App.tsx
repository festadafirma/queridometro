import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from '@/hooks/useAuth'
import ProtectedRoute from '@/components/admin/ProtectedRoute'
import AdminLayout from '@/components/admin/AdminLayout'

// Public pages
import HomePage from '@/pages/public/HomePage'
import VotingPage from '@/pages/public/VotingPage'
import PublicResultsPage from '@/pages/public/ResultsPage'

// Admin pages
import LoginPage from '@/pages/admin/LoginPage'
import DashboardPage from '@/pages/admin/DashboardPage'
import CompaniesPage from '@/pages/admin/CompaniesPage'
import VotingsPage from '@/pages/admin/VotingsPage'
import ResultsPage from '@/pages/admin/ResultsPage'
import SettingsPage from '@/pages/admin/SettingsPage'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/" element={<HomePage />} />
          <Route path="/v/:slug" element={<VotingPage />} />
          <Route path="/resultados/:slug" element={<PublicResultsPage />} />

          {/* Admin auth */}
          <Route path="/admin/login" element={<LoginPage />} />

          {/* Admin protected */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AdminLayout />}>
              <Route path="/admin" element={<DashboardPage />} />
              <Route path="/admin/empresas" element={<CompaniesPage />} />
              <Route path="/admin/votacoes" element={<VotingsPage />} />
              <Route path="/admin/resultados" element={<ResultsPage />} />
              <Route path="/admin/configuracoes" element={<SettingsPage />} />
            </Route>
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#14141f',
            color: '#fff',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '12px',
            fontFamily: 'DM Sans, sans-serif',
            fontSize: '14px',
          },
          success: { iconTheme: { primary: '#22c55e', secondary: '#fff' } },
          error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
        }}
      />
    </AuthProvider>
  )
}
