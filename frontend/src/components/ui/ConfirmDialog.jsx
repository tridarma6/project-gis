import { AlertTriangle } from 'lucide-react'
import Button from './Button'
import Modal from './Modal'

export default function ConfirmDialog({ isOpen, onClose, onConfirm, title, message, confirmLabel = 'Ya', loading = false }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title || 'Konfirmasi'} size="sm">
      <div className="text-center py-2">
        <div className="w-14 h-14 rounded-full bg-red-100 dark:bg-red-500/10 flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-7 h-7 text-red-600 dark:text-red-400" />
        </div>
        <p className="text-slate-600 dark:text-slate-400 text-sm">{message}</p>
        <div className="flex gap-3 justify-center mt-6">
          <Button variant="secondary" type="button" onClick={onClose}>Batal</Button>
          <Button variant="danger" onClick={onConfirm} loading={loading}>{confirmLabel}</Button>
        </div>
      </div>
    </Modal>
  )
}
