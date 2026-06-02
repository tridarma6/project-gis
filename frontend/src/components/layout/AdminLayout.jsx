import { Outlet, useLocation } from 'react-router-dom'
import AdminSidebar from './AdminSidebar'
import Navbar from './Navbar'

export default function AdminLayout() {
  const location = useLocation()

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950" key={location.pathname}>
      <Navbar />
      <div className="flex">
        <AdminSidebar />
        <main className="flex-1 p-4 lg:p-6 pt-20 lg:pt-24 min-h-screen">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export function OwnerLayout() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <main className="max-w-7xl mx-auto p-4 lg:p-6 pt-20 lg:pt-24">
        <Outlet />
      </main>
    </div>
  )
}
