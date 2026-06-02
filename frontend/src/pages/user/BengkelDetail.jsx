import { useState, useMemo } from 'react'
import { useParams } from 'react-router-dom'
import { useAsyncData } from '../../hooks/useAsync'
import { bengkelAPI } from '../../services/bengkel.service'
import { PageLoading } from '../../components/ui/Loading'
import ErrorMessage from '../../components/ui/ErrorMessage'
import BengkelHero from '../../components/bengkel/BengkelHero'
import InfoGrid from '../../components/bengkel/InfoGrid'
import ReviewSection from '../../components/bengkel/ReviewSection'
import BookingModal from '../../components/bengkel/BookingModal'
import SidebarInfo from '../../components/bengkel/SidebarInfo'

export default function BengkelDetail() {
  const { id } = useParams()
  const [showBooking, setShowBooking] = useState(false)

  const { data: bengkel, loading, error, refetch } = useAsyncData(
    () => bengkelAPI.getById(id || '').then((res) => res.data.data),
    [id]
  )

  const reviewCount = useMemo(() => bengkel?.reviews?.length || 0, [bengkel])

  const regionChain = useMemo(() => {
    if (!bengkel?.region) return []
    const chain = [bengkel.region]
    let parent = bengkel.region.parent
    while (parent) {
      chain.unshift(parent)
      parent = parent.parent
    }
    return chain
  }, [bengkel])

  if (loading) return <PageLoading />
  if (error) return <ErrorMessage message={error.message} onRetry={refetch} />
  if (!bengkel) return <ErrorMessage message="Bengkel tidak ditemukan" />

  return (
    <>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <BengkelHero bengkel={bengkel} reviewCount={reviewCount} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
          <div className="lg:col-span-2 space-y-8">
            <InfoGrid bengkel={bengkel} regionChain={regionChain} />
            <ReviewSection bengkel={bengkel} reviews={bengkel.reviews || []} onUpdate={refetch} />
          </div>
          <div className="lg:col-span-1">
            <SidebarInfo bengkel={bengkel} regionChain={regionChain} onBooking={() => setShowBooking(true)} />
          </div>
        </div>
      </div>

      <BookingModal
        isOpen={showBooking}
        onClose={() => setShowBooking(false)}
        bengkelId={bengkel?.id}
        onSuccess={refetch}
      />
    </>
  )
}
