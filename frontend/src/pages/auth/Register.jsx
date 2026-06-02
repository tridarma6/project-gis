import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { User, Wrench, Mail, Lock, Phone, ArrowRight, MapPin, Navigation, Star, Check } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { useToast } from '../../components/ui/Toast'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import { cn } from '../../lib/utils'

const floatingIcons = [
  { icon: Wrench, className: 'top-[20%] left-[10%] w-10 h-10 text-blue-400/15', delay: 0 },
  { icon: Navigation, className: 'top-[30%] right-[8%] w-12 h-12 text-violet-400/15', delay: 1.5 },
  { icon: Star, className: 'bottom-[25%] left-[12%] w-8 h-8 text-cyan-400/15', delay: 3 },
  { icon: MapPin, className: 'bottom-[30%] right-[10%] w-10 h-10 text-blue-300/15', delay: 0.8 },
]

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', role: 'customer' })
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()
  const { addToast } = useToast()
  const navigate = useNavigate()

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const user = await register(form)
      addToast('Pendaftaran berhasil! Selamat datang.', 'success')
      navigate(user.role === 'owner' ? '/owner/bengkel' : '/')
    } catch (err) {
      addToast(err.response?.data?.error || 'Pendaftaran gagal', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8 relative overflow-hidden">
      {/* Animated Gradient Background — matching hero */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-950 via-slate-900 to-violet-950 dark:from-black dark:via-slate-950 dark:to-blue-950">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-blue-500/20 via-transparent to-transparent" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] from-violet-500/15 via-transparent to-transparent" />
        <div
          className="absolute inset-0 opacity-30 animated-gradient"
          style={{
            backgroundImage: 'radial-gradient(circle at 30% 50%, rgba(59,130,246,0.25) 0%, transparent 50%), radial-gradient(circle at 70% 50%, rgba(139,92,246,0.15) 0%, transparent 50%)',
          }}
        />
      </div>

      {/* Grid Pattern */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />

      {/* Floating Icons */}
      {floatingIcons.map((item, i) => (
        <motion.div
          key={i}
          className={`absolute pointer-events-none ${item.className}`}
          animate={{ y: [-12, 12, -12], rotate: [0, 5, -5, 0] }}
          transition={{ duration: 6 + item.delay, repeat: Infinity, ease: 'easeInOut', delay: item.delay }}
        >
          <item.icon className="w-full h-full" />
        </motion.div>
      ))}

      {/* Grid Dots */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 right-[20%] w-1.5 h-1.5 bg-violet-400/20 rounded-full" />
        <div className="absolute top-[35%] left-[30%] w-2 h-2 bg-blue-400/20 rounded-full" />
        <div className="absolute bottom-[40%] right-[40%] w-1 h-1 bg-cyan-400/20 rounded-full" />
        <div className="absolute bottom-[20%] left-[25%] w-1.5 h-1.5 bg-blue-400/15 rounded-full" />
      </div>

      {/* Card */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative w-full max-w-md z-10"
      >
        <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-2xl rounded-3xl border border-white/20 dark:border-slate-700/40 shadow-elevated p-8 sm:p-10">
          {/* Header */}
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.4, delay: 0.2, type: 'spring' }}
              className="w-16 h-16 bg-gradient-to-br from-violet-500 to-blue-600 dark:from-cyan-400 dark:to-blue-500 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-lg shadow-violet-500/25"
            >
              <User className="w-8 h-8 text-white" />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.3 }}
            >
              <h1 className="text-2xl font-bold font-heading text-slate-900 dark:text-white mb-1">
                Buat Akun Baru
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {form.role === 'owner'
                  ? 'Daftar sebagai pemilik bengkel dan kelola bengkel Anda'
                  : 'Daftar untuk mulai mencari bengkel terbaik'}
              </p>
            </motion.div>
          </div>

          {/* Form */}
          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.4 }}
            onSubmit={handleSubmit}
            className="space-y-4"
          >
            <Input
              label="Nama Lengkap"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="John Doe"
              icon={User}
              required
            />
            <Input
              label="Email"
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="john@email.com"
              icon={Mail}
              required
            />
            <Input
              label="Password"
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Minimal 6 karakter"
              icon={Lock}
              required
            />
            <Input
              label="No. Telepon"
              type="tel"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="08123456789"
              icon={Phone}
            />

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Daftar sebagai
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={() => setForm({ ...form, role: 'customer' })}
                  className={cn(
                    'relative flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 text-sm font-medium transition-all duration-200',
                    form.role === 'customer'
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600 bg-white dark:bg-slate-800'
                  )}>
                  {form.role === 'customer' && (
                    <div className="absolute top-2 right-2 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                      <Check className="w-3 h-3 text-white" />
                    </div>
                  )}
                  <User className="w-6 h-6" />
                  <span className="font-semibold">Customer</span>
                  <span className="text-[11px] opacity-70 leading-tight text-center">Cari & booking bengkel</span>
                </button>
                <button type="button" onClick={() => setForm({ ...form, role: 'owner' })}
                  className={cn(
                    'relative flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 text-sm font-medium transition-all duration-200',
                    form.role === 'owner'
                      ? 'border-violet-500 bg-violet-50 dark:bg-violet-500/10 text-violet-700 dark:text-violet-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600 bg-white dark:bg-slate-800'
                  )}>
                  {form.role === 'owner' && (
                    <div className="absolute top-2 right-2 w-5 h-5 bg-violet-500 rounded-full flex items-center justify-center">
                      <Check className="w-3 h-3 text-white" />
                    </div>
                  )}
                  <Wrench className="w-6 h-6" />
                  <span className="font-semibold">Pemilik Bengkel</span>
                  <span className="text-[11px] opacity-70 leading-tight text-center">Daftarkan & kelola bengkel</span>
                </button>
              </div>
            </div>

            <div className="flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                required
                className="mt-0.5 w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-blue-600 focus:ring-blue-500 focus:ring-offset-0"
              />
              <span className="text-slate-600 dark:text-slate-400">
                Saya setuju dengan{' '}
                <a href="#" className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:underline transition-colors">Syarat & Ketentuan</a>
                {' '}dan{' '}
                <a href="#" className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:underline transition-colors">Kebijakan Privasi</a>
              </span>
            </div>

            <Button type="submit" className="w-full" size="lg" loading={loading}>
              {loading ? 'Memproses...' : 'Daftar'}
            </Button>
          </motion.form>

          {/* Divider */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.5 }}
            className="relative my-6"
          >
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200 dark:border-slate-700/50" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white dark:bg-slate-900 px-3 text-slate-400">atau</span>
            </div>
          </motion.div>

          {/* Login Link */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.6 }}
            className="text-center text-sm text-slate-500 dark:text-slate-400"
          >
            Sudah punya akun?{' '}
            <Link
              to="/login"
              className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-semibold transition-colors"
            >
              Masuk
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </motion.p>
        </div>
      </motion.div>
    </div>
  )
}
