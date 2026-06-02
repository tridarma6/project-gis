import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Calendar, Clock, User, Phone, MapPin, Check, X, AlertTriangle } from 'lucide-react'
import { bookingAPI } from '../../services/api'
import { useToast } from '../../components/ui/Toast'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import EmptyState from '../../components/ui/EmptyState'
import StatusTabs from '../../components/ui/StatusTabs'
import { PageLoading } from '../../components/ui/Loading'

const statusConfig = {
  pending: { label: 'Menunggu', color: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300' },
  confirmed: { label: 'Dikonfirmasi', color: 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300' },
  completed: { label: 'Selesai', color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300' },
  cancelled: { label: 'Dibatalkan', color: 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300' },
}

const statusTabs = [
  { key: '', label: 'Semua' },
  { key: 'pending', label: 'Menunggu' },
  { key: 'confirmed', label: 'Dikonfirmasi' },
  { key: 'completed', label: 'Selesai' },
  { key: 'cancelled', label: 'Dibatalkan' },
]

const statusActions = {
  pending: [
    { label: 'Konfirmasi', status: 'confirmed', variant: 'primary', icon: Check },
    { label: 'Tolak', status: 'cancelled', variant: 'danger', icon: X },
  ],
  confirmed: [
    { label: 'Selesai', status: 'completed', variant: 'primary', icon: Check },
    { label: 'Batalkan', status: 'cancelled', variant: 'danger', icon: X },
  ],
}

export default function BookingManagement() {
  const { addToast } = useToast()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('')
  const [cancelTarget, setCancelTarget] = useState(null)
  const [cancelNotes, setCancelNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const fetchBookings = async (status) => {
    setLoading(true)
    try {
      const params = {}
      if (status) params.status = status
      const res = await bookingAPI.getOwnerList(params)
      setBookings(res.data.data?.data || [])
    } catch {
      addToast('Gagal memuat booking', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchBookings(statusFilter) }, [statusFilter])

  const handleStatusChange = async (id, status) => {
    setSubmitting(true)
    try {
      await bookingAPI.updateStatus(id, { status, notes: '' })
      addToast(`Booking ${statusConfig[status]?.label || status}`, 'success')
      fetchBookings(statusFilter)
    } catch (err) {
      addToast(err.response?.data?.error || 'Gagal memperbarui status', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const openCancelDialog = (booking) => {
    setCancelTarget(booking)
    setCancelNotes('')
  }

  const handleCancel = async () => {
    if (!cancelTarget) return
    setSubmitting(true)
    try {
      await bookingAPI.updateStatus(cancelTarget.id, { status: 'cancelled', notes: cancelNotes })
      addToast('Booking dibatalkan', 'success')
      setCancelTarget(null)
      fetchBookings(statusFilter)
    } catch (err) {
      addToast(err.response?.data?.error || 'Gagal membatalkan', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <PageLoading />

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Kelola Booking</h1>
          <p className="text-sm text-slate-500">Atur jadwal booking dari pelanggan</p>
        </div>
      </div>

      <StatusTabs tabs={statusTabs} active={statusFilter} onChange={setStatusFilter} className="mb-6" />

      {bookings.length === 0 ? (
        <EmptyState icon={Calendar} title="Tidak Ada Booking" message="Belum ada booking yang masuk." />
      ) : (
        <div className="space-y-4">
          {bookings.map((booking, i) => (
            <motion.div
              key={booking.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card>
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-lg font-semibold">
                        {booking.bengkel?.name || '-'}
                      </h3>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${statusConfig[booking.status]?.color || ''}`}>
                        {statusConfig[booking.status]?.label || booking.status}
                      </span>
                    </div>

                    {booking.user && (
                      <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                        <User className="h-4 w-4" />
                        {booking.user.name}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                      <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                        <Calendar className="h-4 w-4 text-blue-500" />
                        {booking.booking_date}
                      </div>
                      <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                        <Clock className="h-4 w-4 text-blue-500" />
                        {booking.booking_time}
                      </div>
                      <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                        <Phone className="h-4 w-4 text-blue-500" />
                        {booking.phone || booking.user?.phone || '-'}
                      </div>
                      <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                        <MapPin className="h-4 w-4 text-blue-500" />
                        {booking.bengkel?.kecamatan || '-'}
                      </div>
                    </div>

                    {booking.service_description && (
                      <p className="text-sm text-slate-500 bg-slate-50 dark:bg-slate-900/50 p-3 rounded-xl">
                        {booking.service_description}
                      </p>
                    )}

                    {booking.notes && (
                      <p className="text-xs text-slate-400 italic">Catatan: {booking.notes}</p>
                    )}
                  </div>

                  <div className="flex lg:flex-col gap-2 shrink-0">
                    {(statusActions[booking.status] || []).map((action) => (
                      action.status === 'cancelled' ? (
                        <Button key={action.status} variant={action.variant} size="sm" onClick={() => openCancelDialog(booking)}>
                          <action.icon className="h-4 w-4" />
                          {action.label}
                        </Button>
                      ) : (
                        <Button key={action.status} variant={action.variant} size="sm" onClick={() => handleStatusChange(booking.id, action.status)} loading={submitting}>
                          <action.icon className="h-4 w-4" />
                          {action.label}
                        </Button>
                      )
                    ))}
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      <Modal isOpen={!!cancelTarget} onClose={() => setCancelTarget(null)} title="Batalkan Booking" size="sm">
        <div className="text-center py-2">
          <div className="w-14 h-14 rounded-full bg-red-100 dark:bg-red-500/10 flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-7 h-7 text-red-600 dark:text-red-400" />
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
            Yakin ingin membatalkan booking{cancelTarget ? ` dari ${cancelTarget.user?.name}` : ''}?
          </p>
          <textarea
            value={cancelNotes}
            onChange={(e) => setCancelNotes(e.target.value)}
            placeholder="Alasan pembatalan (opsional)"
            rows={3}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm outline-none focus:border-red-400 focus:ring-2 focus:ring-red-500/20 transition-all resize-none mb-4"
          />
          <div className="flex gap-3 justify-center">
            <Button variant="secondary" type="button" onClick={() => setCancelTarget(null)}>Batal</Button>
            <Button variant="danger" onClick={handleCancel} loading={submitting}>Ya, Batalkan</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
