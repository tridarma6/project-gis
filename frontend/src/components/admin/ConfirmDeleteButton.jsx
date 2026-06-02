import { useState } from 'react'
import Button from '../ui/Button'
import ConfirmDialog from '../ui/ConfirmDialog'

export default function ConfirmDeleteButton({ onConfirm, label = 'Hapus', message = 'Yakin ingin menghapus data ini?', title = 'Konfirmasi Hapus' }) {
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleConfirm = async () => {
    setLoading(true)
    try {
      await onConfirm()
    } finally {
      setLoading(false)
      setShow(false)
    }
  }

  return (
    <>
      <Button variant="danger" size="sm" onClick={() => setShow(true)}>{label}</Button>
      <ConfirmDialog
        isOpen={show}
        onClose={() => setShow(false)}
        onConfirm={handleConfirm}
        title={title}
        message={message}
        confirmLabel="Ya, Hapus"
        loading={loading}
      />
    </>
  )
}
