import { useState, useEffect } from 'react'
import { adminAPI } from '../../services/api'
import { useToast } from '../../components/ui/Toast'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Pagination from '../../components/ui/Pagination'
import DataTable from '../../components/ui/DataTable'
import SearchInput from '../../components/ui/SearchInput'
import ConfirmDeleteButton from '../../components/admin/ConfirmDeleteButton'

const roleBadge = {
  admin: { variant: 'danger', label: 'Admin' },
  owner: { variant: 'primary', label: 'Pemilik' },
  customer: { variant: 'default', label: 'Pelanggan' },
}

export default function UserManagement() {
  const { addToast } = useToast()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, total_pages: 0 })
  const [search, setSearch] = useState('')

  const fetchData = async (page = 1) => {
    setLoading(true)
    try {
      const res = await adminAPI.getUsers({ page, limit: 10, search })
      setUsers(res.data.data.data || [])
      setPagination(res.data.data)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [])

  const handleDelete = async (id) => {
    try {
      await adminAPI.deleteUser(id)
      addToast('Pengguna berhasil dihapus', 'success')
      fetchData(pagination.page)
    } catch (err) {
      addToast('Gagal menghapus pengguna', 'error')
    }
  }

  const columns = [
    { key: 'name', label: 'Nama', render: (u) => <span className="font-medium">{u.name}</span> },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Telepon', hideOnMobile: true, render: (u) => u.phone || '-' },
    { key: 'role', label: 'Role', align: 'center', render: (u) => <Badge variant={roleBadge[u.role]?.variant || 'default'}>{roleBadge[u.role]?.label || u.role}</Badge> },
    { key: 'actions', label: 'Aksi', align: 'right', render: (u) => (
      u.role !== 'admin' ? (
        <ConfirmDeleteButton onConfirm={() => handleDelete(u.id)} label="Hapus" message="Yakin ingin menghapus pengguna ini?" />
      ) : null
    )},
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Manajemen Pengguna</h1>
      </div>

      <Card className="mb-6">
        <SearchInput value={search} onChange={setSearch} placeholder="Cari nama atau email..." />
      </Card>

      <Card padding={false}>
        <DataTable columns={columns} data={users} loading={loading} emptyTitle="Tidak Ada Pengguna" />
        {pagination.total_pages > 1 && (
          <div className="p-4 border-t border-slate-200 dark:border-slate-700">
            <Pagination page={pagination.page} totalPages={pagination.total_pages} onPageChange={(p) => fetchData(p)} />
          </div>
        )}
      </Card>
    </div>
  )
}
