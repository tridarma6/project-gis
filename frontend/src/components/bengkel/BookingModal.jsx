import { useState, useEffect } from 'react'
import { bookingAPI } from '../../services/booking.service'
import { useAuth } from '../../contexts/AuthContext'
import { useToast } from '../ui/Toast'
import Modal from '../ui/Modal'
import Input from '../ui/Input'
import Button from '../ui/Button'

export default function BookingModal({ isOpen, onClose, bengkelId }) {
  const { user } = useAuth()
  const { addToast } = useToast()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    booking_date: '', booking_time: '', service_description: '', phone: user?.phone || '',
  })

  useEffect(() => {
    if (user?.phone && !form.phone) {
      setForm((prev) => ({ ...prev, phone: user.phone }))
    }
  }, [user])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!user) { addToast('Silakan login untuk booking', 'warning'); return }
    setLoading(true)
    try {
      await bookingAPI.create(bengkelId, form)
      addToast('Booking berhasil dikirim! Silakan tunggu konfirmasi dari pemilik bengkel.', 'success')
      onClose()
      setForm({ booking_date: '', booking_time: '', service_description: '', phone: user?.phone || '' })
    } catch (err) {
      addToast(err.response?.data?.error || 'Gagal membuat booking', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Buat Booking" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Tanggal Booking" type="date" value={form.booking_date}
          onChange={(e) => setForm({ ...form, booking_date: e.target.value })} required />
        <Input label="Jam Booking" type="time" value={form.booking_time}
          onChange={(e) => setForm({ ...form, booking_time: e.target.value })} required />
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Deskripsi Servis</label>
          <textarea value={form.service_description}
            onChange={(e) => setForm({ ...form, service_description: e.target.value })}
            placeholder="Jelaskan servis yang Anda butuhkan..."
            rows={3}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 transition-all resize-none"
          />
        </div>
        <Input label="No. Telepon" type="tel" value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
        <div className="flex justify-end gap-3 pt-4">
          <Button variant="secondary" type="button" onClick={onClose}>Batal</Button>
          <Button type="submit" loading={loading}>Kirim Booking</Button>
        </div>
      </form>
    </Modal>
  )
}
