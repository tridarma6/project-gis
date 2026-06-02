import { useState, useEffect } from 'react'
import { bookingAPI } from '../../services/booking.service'
import { useAuth } from '../../contexts/AuthContext'
import { useToast } from '../../components/ui/Toast'
import EmptyState from '../../components/ui/EmptyState'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import { PageLoading } from '../../components/ui/Loading'
import PageHeader from '../../components/ui/PageHeader'
import BookingCard from '../../components/booking/BookingCard'
import { Calendar } from 'lucide-react'
import { Link } from 'react-router-dom'
import Button from '../../components/ui/Button'

export default function MyBookings() {
  const { user } = useAuth()
  const { addToast } = useToast()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [cancelId, setCancelId] = useState(null)
  const [cancelling, setCancelling] = useState(false)

  const fetchBookings = async () => {
    setLoading(true)
    try {
      const res = await bookingAPI.getMy()
      setBookings(res.data.data?.data || [])
    } catch {
      addToast('Gagal memuat booking', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchBookings() }, [])

  const handleCancel = async () => {
    if (!cancelId) return
    setCancelling(true)
    try {
      await bookingAPI.cancel(cancelId)
      addToast('Booking berhasil dibatalkan', 'success')
      setCancelId(null)
      fetchBookings()
    } catch (err) {
      addToast(err.response?.data?.error || 'Gagal membatalkan', 'error')
    } finally {
      setCancelling(false)
    }
  }

  if (loading) return <PageLoading />

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <PageHeader
        title="Booking Saya"
        subtitle="Kelola jadwal booking bengkel Anda"
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-10">
        {bookings.length === 0 ? (
          <EmptyState
            icon={Calendar}
            title="Belum Ada Booking"
            message="Anda belum melakukan booking bengkel"
            actionLabel="Cari Bengkel"
            onAction={() => {}}
          />
        ) : (
          <div className="space-y-4">
            {bookings.map((booking, i) => (
              <BookingCard key={booking.id} booking={booking} index={i} onCancel={setCancelId} />
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={!!cancelId}
        onClose={() => setCancelId(null)}
        onConfirm={handleCancel}
        title="Batalkan Booking"
        message="Yakin ingin membatalkan booking ini? Tindakan ini tidak dapat dibatalkan."
        confirmLabel="Ya, Batalkan"
        loading={cancelling}
      />
      <div className="h-12" />
    </div>
  )
}
