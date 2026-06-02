import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Lock, MapPin, ArrowRight, Wrench, Navigation, Star } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { useToast } from '../../components/ui/Toast'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'

const floatingIcons = [
  { icon: Wrench, className: 'top-[15%] left-[8%] w-10 h-10 text-blue-400/15', delay: 0 },
  { icon: Navigation, className: 'top-[25%] right-[12%] w-12 h-12 text-violet-400/15', delay: 1.5 },
  { icon: Star, className: 'bottom-[30%] left-[15%] w-8 h-8 text-cyan-400/15', delay: 3 },
  { icon: MapPin, className: 'bottom-[20%] right-[8%] w-10 h-10 text-blue-300/15', delay: 0.8 },
]

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const { addToast } = useToast()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const user = await login(email, password)
      addToast('Login berhasil!', 'success')
      if (user.role === 'admin') navigate('/admin/dashboard')
      else if (user.role === 'owner') navigate('/owner/bengkel')
      else navigate('/')
    } catch (err) {
      addToast(err.response?.data?.error || 'Login gagal', 'error')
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
        <div className="absolute top-1/2 left-[20%] w-1.5 h-1.5 bg-blue-400/20 rounded-full" />
        <div className="absolute top-[30%] right-[35%] w-2 h-2 bg-violet-400/20 rounded-full" />
        <div className="absolute bottom-[40%] left-[40%] w-1 h-1 bg-cyan-400/20 rounded-full" />
        <div className="absolute bottom-[25%] right-[20%] w-1.5 h-1.5 bg-blue-400/15 rounded-full" />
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
              className="w-16 h-16 bg-gradient-to-br from-blue-500 to-violet-600 dark:from-blue-400 dark:to-cyan-500 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-lg shadow-blue-500/25"
            >
              <MapPin className="w-8 h-8 text-white" />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.3 }}
            >
              <h1 className="text-2xl font-bold font-heading text-slate-900 dark:text-white mb-1">
                Selamat Datang Kembali
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Silakan masuk ke akun Anda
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
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@bengkel.com"
              icon={Mail}
              required
            />
            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan password"
              icon={Lock}
              required
            />

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-blue-600 focus:ring-blue-500" />
                <span className="text-slate-600 dark:text-slate-400">Ingat saya</span>
              </label>
              <a href="#" className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:underline font-medium transition-colors">
                Lupa password?
              </a>
            </div>

            <Button type="submit" className="w-full" size="lg" loading={loading}>
              {loading ? 'Memproses...' : 'Masuk'}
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

          {/* Register Link */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.6 }}
            className="text-center text-sm text-slate-500 dark:text-slate-400"
          >
            Belum punya akun?{' '}
            <Link
              to="/register"
              className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-semibold transition-colors"
            >
              Daftar Sekarang
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </motion.p>
        </div>
      </motion.div>
    </div>
  )
}
