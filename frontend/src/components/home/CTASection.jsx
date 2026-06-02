export default function CTASection() {
  return (
    <section className="relative py-20 sm:py-24 lg:py-28">
      <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-violet-600 dark:from-blue-900/50 dark:to-violet-900/50" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-white/10 via-transparent to-transparent" />
      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 text-center">
        <h2 className="text-3xl sm:text-4xl font-extrabold font-heading text-white mb-4">
          Punya Bengkel? Daftarkan Sekarang!
        </h2>
        <p className="text-lg text-blue-100 mb-8 max-w-2xl mx-auto">
          Bergabunglah dengan ribuan bengkel lainnya dan jangkau lebih banyak pelanggan di sekitar Anda.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a
            href="/register"
            className="inline-flex items-center gap-2 px-8 py-4 bg-white text-blue-700 font-bold rounded-2xl hover:shadow-xl hover:shadow-blue-500/20 hover:-translate-y-0.5 transition-all duration-300"
          >
            Daftarkan Bengkel Anda
          </a>
          <a
            href="/bengkel"
            className="inline-flex items-center gap-2 px-8 py-4 bg-white/10 backdrop-blur-md border border-white/20 text-white font-semibold rounded-2xl hover:bg-white/20 transition-all duration-300"
          >
            Jelajahi Bengkel
          </a>
        </div>
      </div>
    </section>
  )
}
