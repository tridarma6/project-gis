import { useState, useEffect } from 'react'
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from 'chart.js'
import { Bar } from 'react-chartjs-2'
import { adminAPI } from '../../services/api'
import Card from '../../components/ui/Card'
import { PageLoading } from '../../components/ui/Loading'

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title)

export default function AdminDashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    adminAPI.getDashboard().then((res) => {
      setData(res.data.data)
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return <PageLoading />

  const stats = data?.stats || {}
  const categoryStats = data?.category_stats || []
  const reviews = data?.recent_reviews || []

  const chartData = {
    labels: categoryStats.map((c) => c.category_name),
    datasets: [{
      label: 'Jumlah Bengkel',
      data: categoryStats.map((c) => c.total),
      backgroundColor: ['#2563eb', '#059669', '#d97706', '#dc2626', '#7c3aed', '#0891b2', '#db2777', '#65a30d'],
    }],
  }

  const chartOptions = {
    responsive: true,
    plugins: { legend: { display: false } },
  }

  const statCards = [
    { label: 'Total Bengkel', value: stats.total_bengkel || 0, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20' },
    { label: 'Total Pengguna', value: stats.total_users || 0, color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-900/20' },
    { label: 'Pemilik Bengkel', value: stats.total_owners || 0, color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-900/20' },
    { label: 'Total Review', value: stats.total_reviews || 0, color: 'text-yellow-600', bg: 'bg-yellow-50 dark:bg-yellow-900/20' },
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((card) => (
          <Card key={card.label}>
            <div className={`inline-flex p-3 rounded-lg ${card.bg} mb-3`}>
              <p className={`text-2xl font-bold ${card.color}`}>{card.value}</p>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">{card.label}</p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card>
          <h3 className="text-lg font-semibold mb-4">Grafik Kategori</h3>
          {categoryStats.length > 0 ? (
            <Bar data={chartData} options={chartOptions} />
          ) : (
            <p className="text-slate-500 text-center py-8">Belum ada data</p>
          )}
        </Card>

        <Card>
          <h3 className="text-lg font-semibold mb-4">Review Terbaru</h3>
          {reviews.length === 0 ? (
            <p className="text-slate-500 text-center py-8">Belum ada review</p>
          ) : (
            <div className="space-y-3">
              {reviews.slice(0, 5).map((review) => (
                <div key={review.id} className="border-b border-slate-100 dark:border-slate-700 pb-3 last:border-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium">{review.user?.name}</p>
                    <div className="flex items-center gap-1 text-yellow-500 text-sm">
                      {Array.from({ length: 5 }, (_, i) => (
                        <span key={i} className={i < Math.round(review.rating) ? '' : 'text-slate-300'}>{'★'}</span>
                      ))}
                    </div>
                  </div>
                  {review.comment && <p className="text-sm text-slate-500 mt-1">{review.comment}</p>}
                  <p className="text-xs text-slate-400 mt-1">{review.bengkel?.name}</p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
