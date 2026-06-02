import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { ThemeProvider } from './contexts/ThemeContext'
import { ToastProvider } from './components/ui/Toast'
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import MobileBottomNav from './components/layout/MobileBottomNav'
import ProtectedRoute from './components/layout/ProtectedRoute'
import AdminLayout from './components/layout/AdminLayout'
import { OwnerLayout } from './components/layout/AdminLayout'
import { PageLoading } from './components/ui/Loading'
import ErrorBoundary from './components/ui/ErrorBoundary'
import NotFound from './pages/NotFound'

const LandingPage = lazy(() => import('./pages/user/LandingPage'))
const BengkelList = lazy(() => import('./pages/user/BengkelList'))
const BengkelDetail = lazy(() => import('./pages/user/BengkelDetail'))
const MyBookings = lazy(() => import('./pages/user/MyBookings'))
const MapPage = lazy(() => import('./pages/map/MapPage'))
const Login = lazy(() => import('./pages/auth/Login'))
const Register = lazy(() => import('./pages/auth/Register'))
const AdminDashboard = lazy(() => import('./pages/admin/Dashboard'))
const BengkelManagement = lazy(() => import('./pages/admin/BengkelManagement'))
const CategoryManagement = lazy(() => import('./pages/admin/CategoryManagement'))
const UserManagement = lazy(() => import('./pages/admin/UserManagement'))
const OwnerDashboard = lazy(() => import('./pages/owner/OwnerDashboard'))
const BookingManagement = lazy(() => import('./pages/owner/BookingManagement'))

function PublicLayout({ children }) {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />
      <main className="pt-16 lg:pt-20 pb-16 md:pb-0">
        <ErrorBoundary>
          <Suspense fallback={<PageLoading />}>
            {children}
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
      <MobileBottomNav />
    </div>
  )
}

function AdminSuspense({ children }) {
  return (
    <ErrorBoundary>
      <Suspense fallback={<PageLoading />}>{children}</Suspense>
    </ErrorBoundary>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <ToastProvider>
            <ErrorBoundary>
              <Routes>
                <Route path="/" element={<PublicLayout><LandingPage /></PublicLayout>} />
                <Route path="/bengkel" element={<PublicLayout><BengkelList /></PublicLayout>} />
                <Route path="/bengkel/:id" element={<PublicLayout><BengkelDetail /></PublicLayout>} />
                <Route path="/map" element={
                <div className="h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
                  <Navbar />
                  <main className="flex-1 pt-16 lg:pt-20 min-h-0">
                    <ErrorBoundary>
                      <Suspense fallback={<PageLoading />}>
                        <MapPage />
                      </Suspense>
                    </ErrorBoundary>
                  </main>
                  <Footer />
                  <MobileBottomNav />
                </div>
              } />
                <Route path="/bookings" element={<ProtectedRoute roles={['customer', 'owner', 'admin']}><PublicLayout><MyBookings /></PublicLayout></ProtectedRoute>} />
                <Route path="/login" element={<PublicLayout><Login /></PublicLayout>} />
                <Route path="/register" element={<PublicLayout><Register /></PublicLayout>} />

                {/* Admin Routes */}
                <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminLayout /></ProtectedRoute>}>
                  <Route path="dashboard" element={<AdminSuspense><AdminDashboard /></AdminSuspense>} />
                  <Route path="bengkel" element={<AdminSuspense><BengkelManagement /></AdminSuspense>} />
                  <Route path="categories" element={<AdminSuspense><CategoryManagement /></AdminSuspense>} />
                  <Route path="users" element={<AdminSuspense><UserManagement /></AdminSuspense>} />
                </Route>

                {/* Owner Routes */}
                <Route path="/owner" element={<ProtectedRoute roles={['owner']}><OwnerLayout /></ProtectedRoute>}>
                  <Route path="bengkel" element={<AdminSuspense><OwnerDashboard /></AdminSuspense>} />
                  <Route path="bookings" element={<AdminSuspense><BookingManagement /></AdminSuspense>} />
                </Route>

                {/* 404 */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </ErrorBoundary>
          </ToastProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  )
}
