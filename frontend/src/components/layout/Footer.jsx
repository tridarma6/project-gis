import { memo } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, Mail, Phone, MapPinned, Instagram, Facebook, Youtube } from 'lucide-react'

const footerLinks = [
  {
    title: 'Navigasi',
    links: [
      { label: 'Beranda', to: '/' },
      { label: 'Cari Bengkel', to: '/bengkel' },
      { label: 'Peta Interaktif', to: '/map' },
      { label: 'Tentang Kami', to: '#' },
    ],
  },
  {
    title: 'Kategori',
    links: [
      { label: 'Bengkel Resmi', to: '/bengkel?kategori=resmi' },
      { label: 'Bengkel Umum', to: '/bengkel?kategori=umum' },
      { label: 'Bengkel Spesialis', to: '/bengkel?kategori=spesialis' },
      { label: 'Bengkel 24 Jam', to: '/bengkel?jam=24' },
    ],
  },
  {
    title: 'Kontak',
    links: [
      { label: 'info@bengkelgis.com', to: 'mailto:info@bengkelgis.com', icon: Mail },
      { label: '(022) 1234-5678', to: 'tel:+622212345678', icon: Phone },
      { label: 'Bandung, Jawa Barat', to: '#', icon: MapPinned },
    ],
  },
]

const socialLinks = [
  { icon: Instagram, href: '#', label: 'Instagram' },
  { icon: Facebook, href: '#', label: 'Facebook' },
  { icon: Youtube, href: '#', label: 'Youtube' },
]

function FooterInner() {
  return (
    <footer className="relative bg-gradient-to-b from-slate-900 to-slate-950 dark:from-slate-950 dark:to-black text-white">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-500/5 via-transparent to-transparent" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
          {/* Brand Column */}
          <div className="lg:col-span-1">
            <Link to="/" className="inline-flex items-center gap-2.5 mb-4 group">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/25">
                <MapPin className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold font-heading">BengkelGIS</span>
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed mb-6">
              Platform pencarian bengkel terpercaya di Indonesia. Temukan bengkel resmi, umum, dan spesialis terbaik di sekitar Anda dengan mudah.
            </p>
            <div className="flex items-center gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-blue-600 flex items-center justify-center transition-all duration-200 group"
                  aria-label={social.label}
                >
                  <social.icon className="h-4 w-4 text-slate-400 group-hover:text-white transition-colors" />
                </a>
              ))}
            </div>
          </div>

          {/* Link Columns */}
          {footerLinks.map((group) => (
            <div key={group.title}>
              <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
                {group.title}
              </h3>
              <ul className="space-y-3">
                {group.links.map((link) => (
                  <li key={link.label}>
                    {link.to.startsWith('http') || link.to.startsWith('mailto') || link.to.startsWith('tel') ? (
                      <a
                        href={link.to}
                        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors duration-200"
                      >
                        {link.icon && <link.icon className="h-3.5 w-3.5" />}
                        {link.label}
                      </a>
                    ) : (
                      <Link
                        to={link.to}
                        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors duration-200"
                      >
                        {link.icon && <link.icon className="h-3.5 w-3.5" />}
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Divider */}
        <div className="border-t border-slate-800 mt-12 pt-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-slate-500">
              &copy; {new Date().getFullYear()} BengkelGIS. All rights reserved.
            </p>
            <p className="text-xs text-slate-600">
              Dibuat dengan <span className="text-blue-400">&hearts;</span> untuk otomotif Indonesia
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}

const Footer = memo(FooterInner)
export default Footer
