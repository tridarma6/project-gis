# Dokumentasi Frontend - BengkelGIS

> **Project**: Platform pencarian dan booking bengkel berbasis GIS  
> **Teknologi**: React 19 + Vite + TailwindCSS + Leaflet  
> **Tujuan**: Memudahkan pengguna menemukan bengkel terdekat, melihat detail, dan melakukan booking  

---

## Daftar Isi

1. [Gambaran Umum Frontend](#1-gambaran-umum-frontend)
2. [Struktur Folder Frontend](#2-struktur-folder-frontend)
3. [Routing](#3-routing)
4. [State Management](#4-state-management)
5. [API Integration](#5-api-integration)
6. [Penjelasan Komponen Penting](#6-penjelasan-komponen-penting)
7. [Alur Login](#7-alur-login)
8. [Alur Booking](#8-alur-booking)
9. [Alur Dashboard](#9-alur-dashboard)
10. [Animasi](#10-animasi)
11. [Temuan dan Saran Perbaikan](#11-temuan-dan-saran-perbaikan)
12. [Kemungkinan Pertanyaan Dosen](#12-kemungkinan-pertanyaan-dosen)

---

## 1. Gambaran Umum Frontend

### 1.1 Tujuan Frontend

Frontend BengkelGIS bertujuan menyediakan antarmuka pengguna untuk:

- **Menampilkan peta interaktif** dengan marker bengkel menggunakan Leaflet yang mendukung clustering marker untuk performa optimal saat banyak data.
- **Pencarian bengkel** berdasarkan nama, kategori (Honda, Toyota, Yamaha, Bengkel Umum, dll), dan wilayah administratif Indonesia (provinsi → kota → kecamatan) secara cascading.
- **Pencarian bengkel terdekat** menggunakan geolokasi browser untuk menemukan bengkel dalam radius tertentu dari posisi user.
- **Detail bengkel** lengkap dengan informasi kontak, jam buka/tutup, rating bintang, dan review dari customer lain.
- **Booking bengkel** oleh customer dengan status tracking (pending → confirmed → completed/cancelled).
- **Manajemen booking** oleh customer (melihat & membatalkan booking) dan oleh owner (mengkonfirmasi, menyelesaikan, membatalkan booking).
- **Dashboard admin** dengan statistik real-time (total bengkel, user, booking), grafik distribusi kategori, dan manajemen data (CRUD bengkel, kategori, user).
- **Dark mode** yang dapat di-toggle dan terintegrasi dengan preferensi sistem operasi.

### 1.2 Teknologi yang Digunakan

| Teknologi | Versi | Kegunaan |
|-----------|-------|----------|
| React | 19.2.6 | Library utama untuk membangun UI berbasis komponen |
| Vite | 8.0.12 | Build tool dengan Hot Module Replacement (HMR) cepat |
| TailwindCSS | 3.4.17 | Utility-first CSS framework untuk styling cepat dan konsisten |
| React Router | 7.15.0 | Routing client-side dengan dukungan nested routes |
| Leaflet | 1.9.4 | Library peta interaktif open-source (alternatif Google Maps) |
| react-leaflet | 5.0.0 | React binding resmi untuk Leaflet |
| leaflet.markercluster | 1.5.3 | Plugin clustering marker untuk performa banyak titik |
| Axios | 1.16.0 | HTTP client untuk komunikasi dengan backend API |
| Framer Motion | 12.7.4 | Library animasi deklaratif untuk React |
| Chart.js | 4.5.1 | Library grafik ringan untuk dashboard |
| react-chartjs-2 | 5.3.1 | React wrapper untuk Chart.js |
| Lucide React | 0.487.0 | Icon library berbasis SVG |
| clsx + tailwind-merge | - | Utility untuk menggabungkan class CSS |
| class-variance-authority | 0.7.1 | Membuat komponen dengan varian visual (variant-based components) |

### 1.3 Alasan Penggunaan Teknologi

1. **React 19**: Versi terbaru dengan peningkatan performa signifikan, dukungan concurrent features, dan API hooks yang matang.
2. **Vite**: Build time sangat cepat (10x lebih cepat dari webpack) berbasis ESBuild, HMR instan tanpa perlu bundle ulang.
3. **TailwindCSS + class-variance-authority**: Memungkinkan pembuatan UI yang konsisten dengan utility classes. CVA memudahkan pembuatan komponen dengan varian (primary/secondary/outline, sm/md/lg).
4. **Leaflet + MarkerCluster**: Library GIS yang ringan (~40KB gzipped), tanpa API key atau biaya lisensi, mendukung clustering untuk performa ribuan marker.
5. **Axios**: Lebih powerful dari fetch bawaan dengan dukungan interceptor (untuk token JWT dan caching), timeout configuration, dan error handling yang lebih baik.
6. **Framer Motion**: API deklaratif berbasis values/springs, performa baik dengan hardware acceleration via DOM dan SVG.

---

## 2. Struktur Folder Frontend

### 2.1 Diagram Folder

```
frontend/
├── index.html                 # Entry point HTML (Vite)
├── package.json               # Manifes project + dependencies
├── vite.config.js             # Konfigurasi Vite (port 3000, proxy API ke :8080)
├── tailwind.config.js         # Konfigurasi Tailwind (custom colors, dark mode)
├── postcss.config.js          # PostCSS plugins (Tailwind + Autoprefixer)
├── eslint.config.js           # ESLint flat config (React hooks + refresh)
├── components.json            # Konfigurasi shadcn/ui (tidak digunakan penuh)
├── public/                    # Static assets (favicon.svg, icons.svg)
├── dist/                      # Build output (production)
└── src/
    ├── main.jsx               # Entry point React: render App ke DOM
    ├── App.jsx                # Root component: routing + providers
    ├── index.css              # Global styles: Tailwind directives + custom CSS
    │
    ├── assets/                # Gambar/multimedia statis
    │   ├── hero.png
    │   ├── react.svg
    │   └── vite.svg
    │
    ├── constants/             # Re-export constants dari utils/
    │   └── index.js
    │
    ├── contexts/              # React Context API (global state)
    │   ├── AuthContext.jsx    #   - State autentikasi (user, token)
    │   └── ThemeContext.jsx   #   - Dark/light mode
    │
    ├── hooks/                 # Custom React hooks (business logic)
    │   ├── useAsync.js        #   - Generic async operation handler
    │   ├── useBengkelForm.js  #   - Form state untuk CRUD bengkel
    │   ├── useBengkelSearch.js#   - Search + filter bengkel + map interaksi
    │   ├── useCategories.js   #   - Fetch dan flatten kategori
    │   ├── useDebounce.js     #   - Debounce utility (default 300ms)
    │   ├── useGeolocation.js  #   - Browser geolocation API
    │   ├── useMap.js          #   - Leaflet map lifecycle (init, flyTo, fitBounds)
    │   ├── usePagination.js   #   - State pagination + page numbers
    │   ├── useRegions.js      #   - Fetch wilayah (prov/kota/kec) + cache
    │   └── useScrollPosition.js#  - Scroll detection untuk Navbar effect
    │
    ├── lib/                   # Utility functions
    │   └── utils.js           #   - cn() function (clsx + tailwind-merge)
    │
    ├── services/              # API service layer (Axios)
    │   ├── api.js             #   - Re-export semua service
    │   ├── http.js            #   - Axios instance + interceptors
    │   ├── cache.js           #   - In-memory cache dengan TTL
    │   ├── network.js         #   - Network status detection
    │   ├── auth.service.js    #   - Auth endpoints
    │   ├── bengkel.service.js #   - Bengkel endpoints
    │   ├── booking.service.js #   - Booking endpoints
    │   ├── category.service.js#   - Category endpoints
    │   ├── region.service.js  #   - Region endpoints
    │   ├── review.service.js  #   - Review endpoints
    │   ├── admin.service.js   #   - Admin endpoints
    │   └── stats.service.js   #   - Public stats endpoint
    │
    ├── utils/                 # Constants, formatters, helpers
    │   ├── constants.js       #   - Map config, kategori, status booking
    │   ├── formatters.js      #   - formatDate, formatRating, truncateText
    │   ├── helpers.js         #   - isCurrentlyOpen, canCancelBooking
    │   └── map.js             #   - Custom icons, tile URLs (light/dark)
    │
    ├── components/            # React components
    │   ├── ui/                #   - Komponen UI umum (Button, Modal, Card, dll)
    │   ├── layout/            #   - Layout (Navbar, Footer, AdminLayout)
    │   ├── home/              #   - Landing page (Hero, Stats, BengkelGrid)
    │   ├── map/               #   - Map (MapView, SearchPanel, Popup)
    │   ├── bengkel/           #   - Bengkel (FilterBar, BookingModal, ReviewSection)
    │   ├── booking/           #   - Booking (BookingCard)
    │   ├── admin/             #   - Admin (BengkelFormModal, ConfirmDelete)
    │   └── animations/        #   - Framer Motion (AnimatedCounter, FadeInView)
    │
    └── pages/                 # Halaman (target routing)
        ├── auth/              #   - Login.jsx, Register.jsx
        ├── user/              #   - LandingPage, BengkelList, BengkelDetail, MyBookings
        ├── map/               #   - MapPage
        ├── admin/             #   - Dashboard, BengkelManagement, CategoryManagement, UserManagement
        ├── owner/             #   - OwnerDashboard, BookingManagement
        └── NotFound.jsx       #   - 404 page
```

### 2.2 Hubungan Antar Folder

```
User Interaction
       │
       ▼
┌───────────┐    ┌─────────────┐
│   pages/  │───▶│ components/ │
│ (routing) │    │    (UI)     │
└───────────┘    └──────┬──────┘
       │                 │
       │                 ▼
       │          ┌──────────────┐    ┌────────────┐
       │          │   hooks/     │───▶│ services/  │───▶ Backend API
       │          │ (business    │    │  (Axios)   │
       │          │   logic)     │    └────────────┘
       │          └──────────────┘
       │                 │
       ▼                 ▼
┌───────────┐    ┌──────────────┐
│ contexts/ │    │   utils/     │
│ (global   │    │ (helpers,    │
│  state)   │    │  constants)  │
└───────────┘    └──────────────┘
```

**Alur Data**:
1. `pages/` merender komponen dari `components/` dan mengatur layout
2. Komponen menggunakan `hooks/` untuk state management dan business logic
3. Hooks memanggil `services/` (via Axios) untuk komunikasi HTTP ke backend
4. `contexts/` menyediakan global state (auth, theme) ke seluruh komponen via Provider
5. `utils/constants.js` dan `utils/formatters.js` digunakan oleh hooks dan komponen

---

## 3. Routing

### 3.1 Definisi Route

Routing menggunakan **React Router v7** dengan komponen `BrowserRouter`, `Routes`, `Route`, dan `lazy` loading. Semua route didefinisikan di `App.jsx`.

### 3.2 Tabel Route

| URL | Halaman | Layout | Auth | Role | Deskripsi |
|-----|---------|--------|------|------|-----------|
| `/` | LandingPage | PublicLayout | - | Semua | Halaman utama dengan hero, stats, grid bengkel, peta |
| `/bengkel` | BengkelList | PublicLayout | - | Semua | List bengkel dengan filter dan pencarian |
| `/bengkel/:id` | BengkelDetail | PublicLayout | - | Semua | Detail bengkel, info, review, booking |
| `/map` | MapPage | Fullscreen layout | - | Semua | Peta interaktif fullscreen dengan panel pencarian |
| `/login` | Login | PublicLayout | - | Guest | Form login |
| `/register` | Register | PublicLayout | - | Guest | Form registrasi |
| `/bookings` | MyBookings | PublicLayout | ✅ | customer, owner, admin | Daftar booking user |
| `/admin/dashboard` | AdminDashboard | AdminLayout | ✅ | admin | Dashboard admin dengan statistik |
| `/admin/bengkel` | BengkelManagement | AdminLayout | ✅ | admin | CRUD bengkel |
| `/admin/categories` | CategoryManagement | AdminLayout | ✅ | admin | CRUD kategori |
| `/admin/users` | UserManagement | AdminLayout | ✅ | admin | Manajemen user |
| `/owner/bengkel` | OwnerDashboard | OwnerLayout | ✅ | owner | Daftar bengkel milik owner |
| `/owner/bookings` | BookingManagement | OwnerLayout | ✅ | owner | Manajemen booking masuk |
| `*` | NotFound | Tanpa layout | - | Semua | Halaman 404 |

### 3.3 Protected Route

**Implementasi** (`src/components/layout/ProtectedRoute.jsx`):

```jsx
export default function ProtectedRoute({ children, roles }) {
  const { user } = useAuth()

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />
  }

  return children
}
```

**Cara kerja**:
1. Mengecek apakah user terautentikasi (dari AuthContext)
2. Jika tidak → redirect ke `/login` dengan menyimpan lokasi asal di `state.from`
3. Jika user tidak memiliki role yang sesuai → redirect ke `/`
4. Jika lolos semua pengecekan → render children component

### 3.4 Layout Wrapper

Ada 3 layout utama:

- **PublicLayout**: Navbar (fixed top) → main content (dengan padding top) → Footer → MobileBottomNav. Untuk halaman publik.
- **AdminLayout**: Sidebar navigasi (kiri) → content area (kanan) dengan nested `<Outlet>`. Untuk admin panel.
- **MapPage Layout**: Layout khusus dengan `h-screen`, Navbar → full-height map content → Footer. Untuk halaman peta interaktif.

### 3.5 Lazy Loading

Semua halaman menggunakan **code splitting** via `React.lazy()`:

```jsx
const LandingPage = lazy(() => import('./pages/user/LandingPage'))
const BengkelList = lazy(() => import('./pages/user/BengkelList'))
// ... semua halaman lainnya
```

Setiap halaman dibungkus dengan `<Suspense fallback={<PageLoading />}>` sehingga saat navigasi ke halaman baru, React akan menampilkan loading spinner sementara menunggu chunk JavaScript di-download.

---

## 4. State Management

Project ini menggunakan **React Context API** sebagai mekanisme state management utama. Tidak menggunakan Redux, Zustand, atau library state management lain.

### 4.1 AuthContext

**File**: `src/contexts/AuthContext.jsx`

**Tujuan**: Mengelola state autentikasi pengguna (login, register, logout, session persistence ke localStorage)

**State yang disimpan**:

| Variable | Type | Default | Deskripsi |
|----------|------|---------|-----------|
| `user` | Object/null | `null` | Data user: `{ id, name, email, phone, role }` |
| `loading` | Boolean | `true` | Status loading saat inisialisasi auth dari localStorage |

**Fungsi yang tersedia**:

| Fungsi | Parameter | Return | Deskripsi |
|--------|-----------|--------|-----------|
| `login(email, password)` | string, string | Promise\<user\> | Login via API, simpan token + user ke localStorage, set user state |
| `register(userData)` | Object | Promise\<user\> | Register via API, simpan token + user ke localStorage, set user state |
| `logout()` | - | void | Hapus token & user dari localStorage, set user ke null |

**Alur inisialisasi** (pada mount AuthProvider):

```jsx
useEffect(() => {
  const { user: saved } = getSavedUser()
  setUser(saved)
  setLoading(false)
}, [])
```

Fungsi `getSavedUser()` membaca `localStorage.getItem('token')` dan `localStorage.getItem('user')`, memvalidasi bahwa data yang tersimpan memiliki `id` dan `role`. Jika tidak valid (corrupt), data dihapus.

**Komponen yang menggunakan AuthContext**:
- `ProtectedRoute` - mengecek autentikasi dan role
- `Navbar` - menampilkan dropdown profil atau tombol login
- `AdminLayout` / `OwnerLayout` - menampilkan sidebar sesuai role
- Semua halaman admin/owner/user yang butuh data user

### 4.2 ThemeContext

**File**: `src/contexts/ThemeContext.jsx`

**Tujuan**: Mengelola dark/light mode dengan persistensi localStorage dan deteksi preferensi sistem

**State**:

| Variable | Type | Default | Deskripsi |
|----------|------|---------|-----------|
| `dark` | Boolean | dari localStorage atau `prefers-color-scheme` | Status dark mode |
| `mounted` | Boolean | `false` | Menandai komponen sudah mount (untuk transisi CSS) |

**Fungsi**:

| Fungsi | Deskripsi |
|--------|-----------|
| `toggleDark()` | Toggle status dark/light mode |

**Cara kerja**:
1. **Inisialisasi**: Cek localStorage key `darkMode`. Jika tidak ada, baca preferensi sistem via `window.matchMedia('(prefers-color-scheme: dark)').matches`
2. **Saat dark berubah**: Update localStorage + tambah/hapus class `dark` di `<html>` + set `colorScheme` meta tag
3. **Listener sistem**: Mendengarkan perubahan `prefers-color-scheme` dan otomatis mengikuti jika belum ada preferensi manual

**Komponen yang menggunakan**: Semua komponen (via TailwindCSS `dark:` prefix classes)

### 4.3 Toast Context (ToastProvider)

**File**: `src/components/ui/Toast.jsx`

**Tujuan**: Menyediakan notifikasi sementara (toast) di seluruh aplikasi

**State**: Array of toast objects `[{ id, type, message, duration }]`

**Fungsi**: `useToast()` hook mengembalikan:
- `toast({ type, message, duration })` - menampilkan toast baru
- `dismiss(id)` - menutup toast tertentu

**Fitur**:
- 4 tipe: success (hijau), error (merah), info (biru), warning (kuning)
- Auto-dismiss setelah durasi tertentu (default 4000ms)
- Animasi slide-in dari kanan
- Multiple toast bisa tampil bersamaan

### 4.4 In-Memory Cache

**File**: `src/services/cache.js`

Bukan React state management, tapi mekanisme caching in-memory menggunakan `Map()`:

```js
const cache = new Map()

export function getCache(key) {
  const entry = cache.get(key)
  if (!entry) return null
  if (Date.now() > entry.expiry) {
    cache.delete(key)
    return null
  }
  return entry.data
}

export function clearCache(pattern) {
  if (!pattern) { cache.clear(); return }
  for (const key of cache.keys()) {
    if (key.includes(pattern)) cache.delete(key)
  }
}
```

Cache key dibentuk dari `method:url:JSON.stringify(params)`. Setiap entry memiliki TTL (default 5 menit untuk bengkel, 10 menit untuk kategori, 30 menit untuk region).

---

## 5. API Integration

### 5.1 HTTP Client Configuration

**File**: `src/services/http.js`

```jsx
const http = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})
```

**Request Interceptor**:
```jsx
http.interceptors.request.use((config) => {
  // 1. Tambah Authorization header dari localStorage
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  // 2. Cek cache untuk GET requests dengan flag useCache
  if (config.useCache && config.method === 'get') {
    const cacheKey = `${config.method}:${config.url}:${JSON.stringify(config.params || {})}`
    const cached = getCache(cacheKey)
    if (cached) {
      return Promise.reject({ __fromCache: true, data: cached, config })
    }
  }

  return config
})
```

**Response Interceptor**:
```jsx
http.interceptors.response.use(
  (response) => {
    // 1. Simpan ke cache jika pakai useCache
    if (response.config.useCache && response.config.method === 'get') {
      const cacheKey = `...`
      setCache(cacheKey, response.data, response.config.cacheTTL || 5 * 60 * 1000)
    }
    return response
  },
  (error) => {
    // 2. Kembalikan response dari cache jika ada
    if (error.__fromCache) {
      return Promise.resolve({ data: error.data, __fromCache: true })
    }
    // 3. Handle 401 (token expired/invalid)
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    // 4. Handle offline
    if (!error.response && !isOnline()) {
      return Promise.reject(new Error('Tidak ada koneksi internet.'))
    }
    return Promise.reject(error)
  }
)
```

### 5.2 Vite Proxy Configuration

Di `vite.config.js`:

```js
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
      '/uploads': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
})
```

Semua request ke `/api/*` dari frontend dev-server diproxy ke backend Go di port 8080. Ini menghindari CORS issues di development.

### 5.3 Daftar Endpoint API

#### Public Endpoints (tanpa auth)

| Endpoint | Method | Service | Tujuan | Param/Body | Cache |
|----------|--------|---------|--------|------------|-------|
| `/api/auth/login` | POST | `authAPI.login()` | Login user | `{ email, password }` | Tidak |
| `/api/auth/register` | POST | `authAPI.register()` | Register user | `{ name, email, password, phone, role }` | Tidak |
| `/api/categories` | GET | `categoryAPI.getAll()` | List kategori hierarkis | - | 10 menit |
| `/api/categories/:id` | GET | `categoryAPI.getById()` | Detail kategori | - | 10 menit |
| `/api/stats` | GET | `statsAPI.get()` | Statistik publik | - | 5 menit |
| `/api/regions/provinces` | GET | `regionAPI.getProvinces()` | List provinsi | - | 30 menit |
| `/api/regions/:id` | GET | `regionAPI.getById()` | Detail region | - | 30 menit |
| `/api/regions/:id/cities` | GET | `regionAPI.getCities()` | List kota per provinsi | - | 30 menit |
| `/api/regions/:id/districts` | GET | `regionAPI.getDistricts()` | List kecamatan per kota | - | 30 menit |
| `/api/regions/:id/chain` | GET | `regionAPI.getParentChain()` | Hierarki region [kec→kota→prov] | - | 30 menit |
| `/api/bengkel` | GET | `bengkelAPI.list()` | List bengkel dengan filter | `search, category_id, region_id, province_id, city_id, page, limit` | 2 menit |
| `/api/bengkel/nearby` | GET | `bengkelAPI.nearby()` | Cari bengkel terdekat | `lat, lng, radius, limit` | Tidak |
| `/api/bengkel/:id` | GET | `bengkelAPI.getById()` | Detail bengkel | - | 2 menit |
| `/api/bengkel/:id/reviews` | GET | `reviewAPI.getByBengkel()` | List review bengkel | - | 2 menit |

#### Auth-Required Endpoints

| Endpoint | Method | Service | Auth | Tujuan | Body/Params |
|----------|--------|---------|------|--------|-------------|
| `/api/auth/me` | GET | `authAPI.getProfile()` | Semua | Get profile user | - |
| `/api/auth/me` | PUT | `authAPI.updateProfile()` | Semua | Update profile | `{ name, phone }` |
| `/api/bengkel` | POST | `bengkelAPI.create()` | admin, owner | Buat bengkel baru | `{ name, address, latitude, longitude, category_id, ... }` |
| `/api/bengkel/:id` | PUT | `bengkelAPI.update()` | admin, owner | Update bengkel | Partial fields |
| `/api/bengkel/:id` | DELETE | `bengkelAPI.delete()` | admin, owner | Hapus bengkel | - |
| `/api/bengkel/:id/foto` | POST | `bengkelAPI.uploadFoto()` | admin, owner | Upload foto bengkel | FormData: `foto` (file) |
| `/api/bengkel/:id/reviews` | POST | `reviewAPI.create()` | customer | Buat review | `{ rating, comment }` |
| `/api/bengkel/:id/bookings` | POST | `bookingAPI.create()` | customer | Buat booking | `{ booking_date, booking_time, service_description, phone }` |
| `/api/bookings` | GET | `bookingAPI.getMy()` | Semua | List booking saya | `page, limit` |
| `/api/bookings/:id` | GET | `bookingAPI.getById()` | Semua | Detail booking | - |
| `/api/bookings/:id/cancel` | PUT | `bookingAPI.cancel()` | customer | Batalkan booking | - |
| `/api/owner/bengkel` | GET | `bengkelAPI.getMy()` | owner | List bengkel saya | - |
| `/api/owner/bookings` | GET | `bookingAPI.getOwnerList()` | owner | List booking masuk | `page, limit, status` |
| `/api/owner/bookings/:id/status` | PUT | `bookingAPI.updateStatus()` | owner | Update status booking | `{ status, notes }` |

#### Admin-Only Endpoints

| Endpoint | Method | Service | Tujuan | Body/Params |
|----------|--------|---------|--------|-------------|
| `/api/admin/dashboard` | GET | `adminAPI.getDashboard()` | Dashboard stats | - |
| `/api/admin/bengkel` | GET | `adminAPI.getBengkel()` | List all bengkel | `page, limit, search` |
| `/api/admin/users` | GET | `adminAPI.getUsers()` | List all users | `page, limit, search` |
| `/api/admin/users/:id` | DELETE | `adminAPI.deleteUser()` | Hapus user | - |
| `/api/admin/users/:id/role` | PUT | - | Update role user | `{ role }` |
| `/api/admin/categories` | POST | `categoryAPI.create()` | Buat kategori | `{ name, slug, icon, parent_id }` |
| `/api/admin/categories/:id` | PUT | `categoryAPI.update()` | Update kategori | `{ name, slug, icon }` |
| `/api/admin/categories/:id` | DELETE | `categoryAPI.delete()` | Hapus kategori | - |

### 5.4 Service Layer Pattern

Setiap service file membungkus panggilan HTTP dengan fungsi yang terstruktur. Contoh `bengkel.service.js`:

```jsx
export const bengkelAPI = {
  list: (params) => http.get('/bengkel', { params, ...withCache({}, 2 * 60 * 1000) }),
  getById: (id) => http.get(`/bengkel/${id}`, withCache({}, 2 * 60 * 1000)),
  create: (data) => http.post('/bengkel', data),
  update: (id, data) => http.put(`/bengkel/${id}`, data),
  delete: (id) => http.delete(`/bengkel/${id}`),
  nearby: (params) => http.get('/bengkel/nearby', { params }),
  uploadFoto: (id, formData) =>
    http.post(`/bengkel/${id}/foto`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getMy: () => http.get('/owner/bengkel'),
}
```

`withCache()` adalah helper untuk menambahkan flag caching ke config request:

```jsx
export function withCache(config, ttl) {
  return { ...config, useCache: true, cacheTTL: ttl }
}
```

---

## 6. Penjelasan Komponen Penting

### 6.1 App.jsx (Root Component)

**File**: `src/App.jsx` (150+ baris)

**Tujuan**: Entry point aplikasi yang mengatur semua routing dan providers

**State/Props**: Tidak ada (root component, tidak menerima props)

**Lifecycle/Struktur**:

```
BrowserRouter
  └── ThemeProvider
      └── AuthProvider
          └── ToastProvider
              └── ErrorBoundary
                  └── Routes
                      ├── Route path="/" → PublicLayout → LandingPage
                      ├── Route path="/bengkel" → PublicLayout → BengkelList
                      ├── Route path="/bengkel/:id" → PublicLayout → BengkelDetail
                      ├── Route path="/map" → MapLayout → MapPage
                      ├── Route path="/login" → PublicLayout → Login
                      ├── Route path="/register" → PublicLayout → Register
                      ├── Route path="/bookings" → ProtectedRoute → PublicLayout → MyBookings
                      ├── Route path="/admin" → ProtectedRoute → AdminLayout
                      │   ├── Route "dashboard" → AdminDashboard
                      │   ├── Route "bengkel" → BengkelManagement
                      │   ├── Route "categories" → CategoryManagement
                      │   └── Route "users" → UserManagement
                      ├── Route path="/owner" → ProtectedRoute → OwnerLayout
                      │   ├── Route "bengkel" → OwnerDashboard
                      │   └── Route "bookings" → BookingManagement
                      └── Route path="*" → NotFound
```

**Hubungan**: Parent dari semua komponen. Mengatur layout mana yang dipakai untuk setiap route.

### 6.2 Navbar

**File**: `src/components/layout/Navbar.jsx` (298 baris)

**Tujuan**: Navigasi utama aplikasi dengan responsive mobile menu, dark mode toggle, dan user dropdown

**Internal State**:
- `menuOpen` (boolean): toggle menu mobile (hamburger)
- `profileOpen` (boolean): toggle dropdown profil
- `scrolled` (boolean): dari `useScrollPosition()` hook, untuk efek glass navbar saat scroll

**Fitur**:
- Brand "BengkelGIS" dengan icon
- Link: Beranda, Cari Bengkel, Peta
- Dark mode toggle button (icon sun/moon)
- **Jika user login**: dropdown profil dengan nama, email, link ke dashboard sesuai role, tombol logout
- **Jika tidak login**: tombol "Masuk" dan "Daftar"
- **Mobile (< lg)**: hamburger menu + MobileBottomNav
- Efek glass (`backdrop-blur`) saat scroll > 20px

**Hubungan dengan komponen lain**:
- `useAuth()`: untuk user state dan logout
- `useTheme()`: untuk toggle dark mode
- `useScrollPosition()`: untuk scroll detection

### 6.3 ProtectedRoute

**File**: `src/components/layout/ProtectedRoute.jsx` (17 baris)

**Tujuan**: Guard untuk route yang memerlukan autentikasi dan role checking

**Props**: `{ children, roles: string[] }`

**Alur**:
1. Dapatkan `user` dari `useAuth()`
2. Jika `!user` → Navigate ke `/login` dengan `state.from = location`
3. Jika `roles` didefinisikan dan user.role tidak termasuk → Navigate ke `/`
4. Lolos → render `children`

### 6.4 MapView

**File**: `src/components/map/MapView.jsx` (148 baris)

**Tujuan**: Komponen peta interaktif menggunakan Leaflet dengan MarkerCluster

**Props**: `bengkels, selectedId, onSelectBengkel, setMapInstance, isLoading`

**Internal State**: `popupContent` (HTML string untuk Leaflet popup)

**Alur Kerja**:
1. Render `MapContainer` dari react-leaflet dengan center default (-6.9175, 107.6191 / Bandung) zoom 12
2. Saat `bengkels` berubah:
   - Hapus semua marker lama
   - Buat marker baru dengan custom icon per kategori (`CATEGORY_COLORS`)
   - Tambahkan event click pada setiap marker (pilih bengkel + tampilkan popup)
   - Group markers dengan `MarkerClusterGroup`
3. Saat `selectedId` berubah: zoom marker terpilih
4. Saat theme dark/light: ganti tile layer

**Custom Marker Icon**:
```js
function createCategoryIcon(categoryName) {
  const color = CATEGORY_COLORS[categoryName] || '#3b82f6'
  return L.divIcon({
    className: 'custom-marker',
    html: `<div style="background:${color}; width:32px; height:32px; border-radius:50%; border:3px solid white; box-shadow:0 2px 8px rgba(0,0,0,0.3);"></div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  })
}
```

**Dua mode tile**: OpenStreetMap standar untuk light mode, CartoDB dark untuk dark mode.

### 6.5 Login Page

**File**: `src/pages/auth/Login.jsx` (193 baris)

**Tujuan**: Halaman login user

**State**: `form` (email, password), `loading`, `error`

**Alur lengkap**:
1. User mengisi form email & password
2. Validasi: email format (`/\S+@\S+\.\S+/`), password required
3. Submit → panggil `authAPI.login({ email, password })`
4. Jika sukses: `token` disimpan via AuthContext (`login()` function), redirect ke halaman sebelumnya atau `/`
5. Jika error: tampilkan pesan error (warna merah) di atas form

**Fitur tambahan**:
- Link ke halaman register jika belum punya akun
- Link ke landing page
- Loading spinner di tombol saat submit
- Redirect setelah login menggunakan `location.state.from`

### 6.6 BengkelCard

**File**: `src/components/home/BengkelCard.jsx` (112 baris)

**Tujuan**: Card untuk menampilkan ringkasan bengkel di grid (landing page & list)

**Props**: `{ bengkel: { id, name, category, address, rating, jam_buka, jam_tutup } }`

**Fitur**:
- Nama bengkel (bold, truncate jika panjang)
- Badge kategori (warna berbeda per kategori)
- Rating bintang (component RatingStars)
- Alamat (singkat, truncate)
- Status buka/tutup berdasarkan jam sekarang (`isCurrentlyOpen()` helper)
- Hover effect: translateY + shadow
- Link ke `/bengkel/:id`

### 6.7 BookingModal

**File**: `src/components/bengkel/BookingModal.jsx` (64 baris)

**Tujuan**: Modal untuk membuat booking baru

**Props**: `{ isOpen, onClose, bengkel, onSuccess }`

**Alur**:
1. Modal muncul dengan form: tanggal (input date), jam (input time), deskripsi servis (textarea), no telepon (input text, default dari user profile)
2. Validasi: tanggal dan jam required
3. Submit → `bookingAPI.create(bengkelId, { booking_date, booking_time, service_description, phone })`
4. Jika sukses: toast success, close modal, panggil `onSuccess()`
5. Jika error: toast error

### 6.8 ReviewSection

**File**: `src/components/bengkel/ReviewSection.jsx` (177 baris)

**Tujuan**: Menampilkan dan menambah review bengkel

**State**: `reviews, rating, comment, loading`

**Fitur**:
- List review: tiap item menampilkan nama user, rating stars, komentar, waktu
- Jika ada review: form tambah review (hanya untuk user login, role customer)
- Jika tidak ada review: empty state "Belum ada review"
- Rating selector: 1-5 bintang (clickable)
- Submit: `reviewAPI.create(bengkelId, { rating, comment })`
- Setelah submit: refresh daftar review

### 6.9 AdminDashboard

**File**: `src/pages/admin/Dashboard.jsx` (98 baris)

**Tujuan**: Dashboard admin dengan statistik dan grafik

**Alur data**:
1. Mount → `adminAPI.getDashboard()` → GET `/api/admin/dashboard`
2. Response: `{ stats, category_stats, recent_reviews }`
3. Render:
   - Stat cards dengan AnimatedCounter: Total Bengkel, Total User, Total Owner, Total Customer, Total Reviews, Total Bookings, Pending Bookings
   - Bar chart (Chart.js): distribusi bengkel per kategori
   - Recent reviews table

### 6.10 SearchPanel

**File**: `src/components/map/SearchPanel.jsx` (124 baris)

**Tujuan**: Panel pencarian di halaman peta interaktif

**Fitur**:
- Input search text
- Dropdown kategori (dari `useCategories`)
- Cascading region select: Provinsi → Kota → Kecamatan (dari `useRegions`)
- Tombol "Cari Lokasi Saya": trigger `useGeolocation.getLocation()`
- Tombol "Cari": panggil `handleSearch()`
- Tombol "Hapus Filter": reset semua filter
- Summary toast hasil pencarian
- Panel bisa di-toggle (show/hide) dengan tombol di mobile

### 6.11 BengkelFormModal (Admin)

**File**: `src/components/admin/BengkelFormModal.jsx` (73 baris)

**Tujuan**: Modal untuk create/edit bengkel oleh admin atau owner

**Props**: `{ isOpen, onClose, bengkel (untuk edit), onSuccess }`

**State**: menggunakan `useBengkelForm()` hook

**Fitur**:
- Form lengkap: nama, deskripsi, alamat, kecamatan, region (cascading), latitude/longitude (LocationPicker), telepon, jam buka/tutup, kategori
- Jika `bengkel` prop ada → mode edit (pre-fill form)
- Jika tidak → mode create (form kosong)
- Validasi koordinat latitude/longitude
- Submit: `bengkelAPI.create()` atau `bengkelAPI.update()`

### 6.12 LocationPicker (Map)

**File**: `src/components/map/LocationPicker.jsx` (74 baris)

**Tujuan**: Picker lokasi di peta untuk menentukan koordinat bengkel

**Props**: `{ latitude, longitude, onChange }`

**Alur**:
1. Render Leaflet map kecil dengan marker di posisi awal
2. User dapat drag marker atau klik di peta untuk memindahkan lokasi
3. Setiap perubahan posisi → panggil `onChange(lat, lng)`
4. Menampilkan koordinat (lat, lng) di bawah peta

---

## 7. Alur Login

```
                  ALUR LOGIN
┌────────────────────────────────────────────────────────┐

  [User] membuka /login
       │
       ▼
  ┌─────────────────┐
  │ Login.jsx        │
  │ Form:            │
  │ - Email: ____    │
  │ - Password: ____ │
  │ [Masuk]          │
  │                   │
  │ Link: Daftar      │
  └────────┬────────┘
           │ User klik "Masuk"
           ▼
  ┌─────────────────┐
  │ Validasi Form    │
  │                   │
  │ Email valid?      │
  │   Tidak → error   │
  │ Password diisi?   │
  │   Tidak → error   │
  └────────┬────────┘
           │ Valid
           ▼
  ┌─────────────────────────────────────┐
  │ authAPI.login({ email, password })  │
  │                                     │
  │  1. http.post('/api/auth/login')    │
  │  2. Axios interceptor: tambah       │
  │     header (tanpa token)            │
  │  3. Vite proxy → localhost:8080     │
  └──────────┬──────────────────────────┘
             │ Response
             ▼
    ┌────────────────┐
    │ Status 200?     │
    │ Ya              │
    │  {              │
    │   success: true,│
    │   data: {       │
    │    token,       │
    │    user: {      │
    │     id, name,   │
    │     email, role │
    │    }            │
    │   }             │
    │  }              │
    └────────┬───────┘
             │
             ▼
    ┌──────────────────────────────────┐
    │ AuthContext.login() dipanggil     │
    │                                   │
    │ 1. localStorage.setItem(         │
    │    'token', data.data.token)      │
    │ 2. localStorage.setItem(         │
    │    'user', JSON.stringify(user)) │
    │ 3. setUser(data.data.user)       │
    └──────────┬───────────────────────┘
               │
               ▼
    ┌──────────────────────────────────┐
    │ Redirect                          │
    │                                   │
    │ from = location.state?.from || '/'│
    │ navigate(from, { replace: true })│
    │                                   │
    │ Toast: "Login berhasil!"          │
    └──────────┬───────────────────────┘
               │
               ▼
    ┌──────────────────────────────────┐
    │ Navbar re-render:                │
    │ - Tampilkan nama user            │
    │ - Dropdown profil                │
    │ - Link dashboard sesuai role     │
    └──────────────────────────────────┘

└────────────────────────────────────────────────────────┘
```

### Kode Kunci (Login.jsx):

```jsx
const handleSubmit = async (e) => {
  e.preventDefault()
  setLoading(true)
  setError('')

  try {
    await login(form.email, form.password)
    navigate(from, { replace: true })
    toast({ type: 'success', message: 'Login berhasil!' })
  } catch (err) {
    const message = err.response?.data?.error || 'Login gagal'
    setError(message)
  } finally {
    setLoading(false)
  }
}
```

---

## 8. Alur Booking

### 8.1 Customer Booking Flow

```
    FLOW BOOKING (Customer)

[Customer] login (role: customer)
       │
       ▼
  ┌─────────────────────────────────────┐
  │ Menemukan bengkel                   │
  │ - Landing page (BengkelGrid)        │
  │ - Halaman Cari Bengkel (BengkelList)│
  │ - Peta interaktif (MapPage)         │
  │ - List hasil pencarian              │
  └──────────┬──────────────────────────┘
             │ Klik nama/ card bengkel
             ▼
  ┌─────────────────────────────────────┐
  │ Halaman Detail Bengkel              │
  │ /bengkel/:id                        │
  │                                     │
  │ Komponen:                           │
  │ - BengkelHero: nama, kategori,      │
  │   rating, alamat                    │
  │ - InfoGrid: kontak, jam buka/tutup, │
  │   koordinat                         │
  │ - SidebarInfo: info tambahan        │
  │ - Map kecil dengan marker           │
  │ - ReviewSection: list review + form │
  │ - Tombol: "Booking Sekarang"        │
  └──────────┬──────────────────────────┘
             │ Klik "Booking Sekarang"
             ▼
  ┌─────────────────────────────────────┐
  │ Cek autentikasi:                    │
  │ user = useAuth()                    │
  │                                     │
  │ Jika tidak login:                   │
  │   Navigate /login dengan state.from │
  │                                     │
  │ Jika login (role customer):         │
  │   → Tampilkan BookingModal          │
  └──────────┬──────────────────────────┘
             │
             ▼
  ┌─────────────────────────────────────┐
  │ BookingModal muncul                 │
  │                                     │
  │ Form:                               │
  │ 📅 Tanggal booking: [____]         │
  │ ⏰ Jam:          [____]            │
  │ 📝 Deskripsi:                       │
  │    "Ganti oli dan tune up"          │
  │ 📞 No. Telepon: [08xxxxxxxx]       │
  │                                     │
  │ [Booking Sekarang] [Batal]         │
  └──────────┬──────────────────────────┘
             │ Submit form
             ▼
  ┌─────────────────────────────────────┐
  │ Validasi:                           │
  │ - Tanggal required?                 │
  │ - Jam required?                     │
  └──────────┬──────────────────────────┘
             │ Valid
             ▼
  ┌─────────────────────────────────────┐
  │ bookingAPI.create(bengkelId, {      │
  │   booking_date: "2024-01-20",       │
  │   booking_time: "10:00",           │
  │   service_description: "Ganti oli", │
  │   phone: "08123456789"             │
  │ })                                  │
  │                                     │
  │ → POST /api/bengkel/:id/bookings    │
  │   (Auth: customer)                  │
  └──────────┬──────────────────────────┘
             │ Response sukses
             ▼
  ┌─────────────────────────────────────┐
  │ 1. Toast: ✅ "Booking berhasil!"    │
  │ 2. Modal tertutup (onClose)         │
  │ 3. Status booking: "pending"        │
  │ 4. Data tersimpan di database       │
  │    (table: bookings)                │
  └──────────┬──────────────────────────┘
             │
             ▼
  ┌─────────────────────────────────────┐
  │ Customer bisa lihat booking di:     │
  │ /bookings (MyBookings)              │
  │                                     │
  │ Menampilkan:                        │
  │ - Nama bengkel                      │
  │ - Tanggal & jam                     │
  │ - Status (pending ⏳)               │
  │ - Tombol "Batalkan" jika pending    │
  └─────────────────────────────────────┘
```

### 8.2 Owner Booking Management Flow

```
    FLOW MANAJEMEN BOOKING (Owner)

[Owner] login (role: owner)
       │
       ▼
  ┌─────────────────────────────────────┐
  │ Owner Dashboard → Booking           │
  │ /owner/bookings                     │
  │                                     │
  │ Komponen: BookingManagement         │
  │                                     │
  │ StatusTabs:                         │
  │ [Semua] [Pending] [Confirmed]       │
  │ [Completed] [Cancelled]             │
  │                                     │
  │ List booking masuk untuk bengkel    │
  │ milik owner tersebut                │
  └──────────┬──────────────────────────┘
             │ Pilih salah satu booking
             ▼
  ┌─────────────────────────────────────┐
  │ Detail Booking:                     │
  │ - Nama customer                     │
  │ - No. Telepon                       │
  │ - Tanggal & Jam                     │
  │ - Deskripsi servis                  │
  │ - Status saat ini                   │
  │                                     │
  │ Tombol Aksi (berdasarkan status):   │
  │ Pending  → [Konfirmasi] [Tolak]    │
  │ Confirmed → [Selesai]  [Batalkan]  │
  │ Completed/Cancelled → (tidak ada)  │
  └──────────┬──────────────────────────┘
             │ Pilih aksi (misal: Konfirmasi)
             ▼
  ┌─────────────────────────────────────┐
  │ ConfirmDialog:                      │
  │ "Konfirmasi booking ini?"           │
  │ [Ya, Konfirmasi] [Batal]           │
  └──────────┬──────────────────────────┘
             │ Ya
             ▼
  ┌─────────────────────────────────────┐
  │ bookingAPI.updateStatus(id, {       │
  │   status: "confirmed"               │
  │ })                                   │
  │                                     │
  │ → PUT /api/owner/bookings/:id/status│
  │   (Auth: owner)                     │
  └──────────┬──────────────────────────┘
             │ Sukses
             ▼
  ┌─────────────────────────────────────┐
  │ 1. Toast: ✅ "Booking dikonfirmasi" │
  │ 2. List refresh                     │
  │ 3. Status berubah: pending → confirmed
  │ 4. Customer lihat update di         │
  │    /bookings                        │
  └─────────────────────────────────────┘
```

### 8.3 State Machine Booking

```
Transisi status yang valid (backend validation di booking_service.go):

    ┌──────────┐
    │ Pending   │
    └────┬─────┘
         │
    ┌────┴────┐
    │         │
    ▼         ▼
┌────────┐ ┌──────────┐
│Confirmed│ │Cancelled │
└────┬───┘ └──────────┘
     │
     │
     ▼
┌────────┐
│Completed│
└─────────┘
```

**Aturan transisi**:
- Pending → Confirmed (owner konfirmasi)
- Pending → Cancelled (owner tolak / customer batalkan)
- Confirmed → Completed (owner selesaikan)
- Confirmed → Cancelled (owner batalkan / customer batalkan)
- Completed → (tidak ada transisi, status final)
- Cancelled → (tidak ada transisi, status final)

---

## 9. Alur Dashboard

### 9.1 Admin Dashboard

```
      ADMIN DASHBOARD (/admin/dashboard)

[Halaman mount]
       │
       ▼
  ┌──────────────────────────────┐
  │ adminAPI.getDashboard()      │
  │                              │
  │ → GET /api/admin/dashboard   │
  │   (Auth: admin)              │
  └──────────┬───────────────────┘
             │ Response:
             ▼
  ┌───────────────────────────────────────────────────┐
  │ Data diterima:                                    │
  │                                                    │
  │ stats: {                                           │
  │   total_bengkel: 15,                               │
  │   total_users: 5,                                  │
  │   total_owners: 2,                                 │
  │   total_customers: 2,                              │
  │   total_reviews: 3,                                │
  │   total_bookings: 8,                               │
  │   total_pending_bookings: 2                        │
  │ }                                                  │
  │                                                    │
  │ category_stats: [                                  │
  │   { category_name: "Honda", total: 4 },            │
  │   { category_name: "Toyota", total: 2 },           │
  │   { category_name: "Bengkel Umum", total: 3 },     │
  │   ...                                              │
  │ ]                                                  │
  │                                                    │
  │ recent_reviews: [                                  │
  │   { user: {...}, bengkel: {...}, rating: 5,        │
  │     comment: "Pelayanan baik" },                   │
  │   ...                                              │
  │ ]                                                  │
  └──────────┬────────────────────────────────────────┘
             │
             ▼
  ┌───────────────────────────────────────────────────┐
  │ Render komponen:                                  │
  │                                                    │
  │ ┌─ PageHeader ─────────────────────────────────┐   │
  │ │ Dashboard Admin                               │   │
  │ └───────────────────────────────────────────────┘   │
  │                                                    │
  │ ┌─ Stat Cards Grid ─────────────────────────┐      │
  │ │ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐     │      │
  │ │ │ 🏪   │ │ 👥   │ │ 👤   │ │ 👤   │     │      │
  │ │ │ 15   │ │ 5    │ │ 2    │ │ 2    │     │      │
  │ │ │Total │ │Total │ │Owner │ │Cust. │     │      │
  │ │ │Bengke│ │Users │ │      │ │      │     │      │
  │ │ └──────┘ └──────┘ └──────┘ └──────┘     │      │
  │ │ ┌──────┐ ┌──────┐ ┌──────┐              │      │
  │ │ │ ⭐   │ │ 📋   │ │ ⏳   │              │      │
  │ │ │ 3    │ │ 8    │ │ 2    │              │      │
  │ │ │Review│ │Bookng│ │Pendi │              │      │
  │ │ └──────┘ └──────┘ └──────┘              │      │
  │ └─────────────────────────────────────────┘      │
  │                                                    │
  │ ┌─ Chart (Bar) ───────────────────────────┐       │
  │ │ Distribusi Bengkel per Kategori          │       │
  │ │  ██                                       │       │
  │ │  ██ ██                                    │       │
  │ │  ██ ██ ██                                 │       │
  │ │  ██ ██ ██ ██                              │       │
  │ │ Honda Toyota Umum ...                     │       │
  │ └──────────────────────────────────────────┘       │
  │                                                    │
  │ ┌─ Recent Reviews ─────────────────────────┐      │
  │ │ ⭐⭐⭐⭐⭐ "Pelayanan baik" - Ahmad        │      │
  │ │ ⭐⭐⭐⭐ "Harga sesuai" - Dewi            │      │
  │ │ ...                                      │      │
  │ └──────────────────────────────────────────┘      │
  └───────────────────────────────────────────────────┘
```

### 9.2 Owner Dashboard

```
     OWNER DASHBOARD (/owner/bengkel)

[Halaman mount]
       │
       ▼
  ┌──────────────────────────────┐
  │ bengkelAPI.getMy()           │
  │                              │
  │ → GET /api/owner/bengkel     │
  │   (Auth: owner)              │
  └──────────┬───────────────────┘
             │
             ▼
  ┌──────────────────────────────────────────┐
  │ Data: Array of bengkel milik owner       │
  │                                          │
  │ Tampilkan per bengkel:                   │
  │ - Nama, Kategori, Alamat                 │
  │ - Rating, Total Review                   │
  │ - Tombol Edit / Hapus                    │
  │ - Tombol "Tambah Bengkel Baru"           │
  └──────────────────────────────────────────┘
```

### 9.3 Public Stats (Landing Page)

```
      STATS PADA LANDING PAGE (/)

[Halaman mount]
       │
       ▼
  ┌──────────────────────────────┐
  │ statsAPI.get()               │
  │                              │
  │ → GET /api/stats             │
  │   (Public, no auth)          │
  │   Cache: 5 menit             │
  └──────────┬───────────────────┘
             │
             ▼
  ┌──────────────────────────────────────┐
  │ Response:                            │
  │ {                                    │
  │   total_bengkel: 15,                 │
  │   rating_tinggi: 12,                 │
  │   categories: [                      │
  │     { name: "Honda", total: 4 },     │
  │     { name: "Toyota", total: 2 },    │
  │   ]                                  │
  │ }                                    │
  └──────────┬───────────────────────────┘
             │
             ▼
  ┌─────────────────────────────────────────────┐
  │ StatsSection component:                     │
  │                                              │
  │ ┌───────────────────┐                        │
  │ │ 🏪 15+ Bengkel    │ ← AnimatedCounter     │
  │ │ Tersedia          │   (animasi dari 0→15) │
  │ ├───────────────────┤                        │
  │ │ ⭐ 12+ Rating     │                        │
  │ │ Tinggi            │                        │
  │ ├───────────────────┤                        │
  │ │ 🏷️ Honda, Toyota, │                        │
  │ │ Bengkel Umum, ... │                        │
  │ └───────────────────┘                        │
  └─────────────────────────────────────────────┘
```

---

## 10. Animasi

### 10.1 Framer Motion Components

Semua komponen animasi ada di `src/components/animations/`:

| Komponen | File | Fungsi |
|----------|------|--------|
| `AnimatedCounter` | `AnimatedCounter.jsx` | Animasi angka increment dari 0 ke target value menggunakan `useMotionValue` + `useTransform` |
| `FadeInView` | `FadeInView.jsx` | Fade in + slide up saat elemen masuk viewport (menggunakan `react-intersection-observer`) |
| `ScrollReveal` | `ScrollReveal.jsx` | Wrapper untuk reveal animation trigger by scroll |
| `StaggerContainer` | `StaggerContainer.jsx` | Stagger animation untuk children elements (muncul bergantian) |

### 10.2 AnimatedCounter Detail

```jsx
export function AnimatedCounter({ value, duration = 2, decimals = 0, suffix = '' }) {
  const [displayValue, setDisplayValue] = useState(0)
  const counterRef = useRef(null)
  const controls = useAnimation()
  const [inView, setInView] = useState(false)

  // Framer Motion spring animation
  useEffect(() => {
    if (inView) {
      const controls = animate(0, value, {
        duration,
        ease: 'easeOut',
        onUpdate: (latest) => setDisplayValue(Math.round(latest)),
      })
      return controls.stop
    }
  }, [inView, value, duration])

  return <span ref={counterRef}>{displayValue}{suffix}</span>
}
```

### 10.3 CSS Animations

Defined in `index.css`:

```css
@keyframes float { 
  0%, 100% { transform: translateY(0px); } 
  50% { transform: translateY(-20px); } 
}

@keyframes gradient-shift { 
  0% { background-position: 0% 50%; } 
  50% { background-position: 100% 50%; } 
  100% { background-position: 0% 50%; } 
}

@keyframes shimmer { 
  0% { transform: translateX(-100%); } 
  100% { transform: translateX(100%); } 
}

@keyframes slideIn { 
  0% { transform: translateX(100%); opacity: 0; } 
  100% { transform: translateX(0); opacity: 1; } 
}
```

**Digunakan di**:
- Hero section: background gradient animasi + floating icons
- Toast: slide-in animation
- Loading skeleton: shimmer effect
- Cards: hover effect (translateY + shadow)

---

## 11. Temuan dan Saran Perbaikan

### 11.1 Bug / Masalah

| No | Masalah | Lokasi | Deskripsi | Saran |
|----|---------|--------|-----------|-------|
| 1 | **Tidak ada TypeScript** | Seluruh project | Meskipun ada `@types/react` di devDependencies, semua file menggunakan JSX. Tidak ada type safety untuk props, API responses, atau state. | Migrasi ke TypeScript bertahap untuk komponen kritis |
| 2 | **Cache invalidation tidak ada** | `services/cache.js` | Cache hanya expired berdasarkan TTL, tidak di-invalidate saat operasi write (create/update/delete). Data bisa stale. | Panggil `clearCache(pattern)` setelah operasi write |
| 3 | **useBengkelSearch terlalu kompleks** | `hooks/useBengkelSearch.js` | Hook ini menangani search, filter, geolokasi, region chain fetch, map flyTo/fitBounds, dan state management search summary. Melanggar Single Responsibility. | Pisahkan: `useSearchFilter`, `useRegionNavigation`, `useMapNavigation` |
| 4 | **Error Boundary hanya 1 global** | `App.jsx` | Satu ErrorBoundary membungkus semua konten. Error di satu section bisa merusak seluruh halaman. | Tambah ErrorBoundary per komponen/section besar |
| 5 | **Tidak ada unit test** | Seluruh project | Tidak ada file test (*.test.js, *.spec.js) atau konfigurasi testing framework. | Tambah Jest/Vitest + React Testing Library |
| 6 | **Floating promises tanpa catch** | Beberapa hooks | `.then()` tanpa `.catch()` di beberapa tempat bisa menyebabkan unhandled promise rejection. | Tambah error handling dengan `.catch()` atau async/await try-catch |
| 7 | **OwnerLayout = AdminLayout alias** | `AdminLayout.jsx` | OwnerLayout hanya re-export dari AdminLayout dengan nama berbeda, tanpa perbedaan implementasi. | Buat layout terpisah atau gunakan konfigurasi props |
| 8 | **Auth token tidak divalidasi** | `AuthContext.jsx` | `getSavedUser()` hanya validasi struktur object, tidak validasi token expiry atau verify signature ke backend. | Tambah validasi token atau auto-refresh mechanism |
| 9 | **Magic numbers** | Tersebar | Angka hardcoded seperti `threshold=20`, `delay=300`, `radius=5`, `limit=100` tidak diextract ke constants. | Pindahkan ke `constants.js` |
| 10 | **Tidak ada retry mechanism** | `services/http.js` | Request gagal karena network issue tidak akan di-retry. | Tambah Axios retry interceptor |
| 11 | **Popup Leaflet menggunakan innerHTML** | `BengkelPopup.jsx` | Popup content dibuat dengan template literal HTML string, riskan XSS jika data user tidak di-sanitize. | Gunakan React portal untuk render Leaflet popup |
| 12 | **Transfer data besar tanpa loading** | Admin pages | Fetch seluruh data bengkel/user tanpa pagination loading indicator granular. | Tambah skeleton loading per row/table |

### 11.2 Area Peningkatan

| No | Area | Saran |
|----|------|-------|
| 1 | **State Management** | Pertimbangkan React Query (TanStack Query) untuk caching API, auto-refetch, dan optimistic updates yang lebih mature |
| 2 | **Form Validation** | Gunakan react-hook-form + Zod untuk validasi form yang lebih terstruktur |
| 3 | **Accessibility** | Tambah aria-labels, keyboard navigation, dan screen reader support |
| 4 | **Performance** | Implement virtualization (react-window) untuk list panjang, code splitting per component |
| 5 | **PWA** | Tambah service worker, manifest, offline support, dan push notification |
| 6 | **Internationalization** | Project saat ini hanya mendukung Bahasa Indonesia. Tambah i18n (react-i18next) untuk multi-language |
| 7 | **Error Monitoring** | Integrasi Sentry atau error tracking service |

---

## 12. Kemungkinan Pertanyaan Dosen

**Q1: Jelaskan arsitektur frontend secara keseluruhan!**

**Jawaban**: Frontend menggunakan arsitektur komponen React dengan Vite sebagai build tool. Struktur mengikuti pola: `pages/` sebagai entry point routing, `components/` untuk reusable UI, `hooks/` untuk business logic, `services/` untuk API communication, `contexts/` untuk global state. State management menggunakan Context API. Routing menggunakan React Router v7 dengan lazy loading. Komunikasi dengan backend via Axios dengan request/response interceptor untuk autentikasi token dan caching. Mapping menggunakan Leaflet dengan MarkerCluster untuk performa.

**Q2: Mengapa menggunakan Leaflet dan bukan Google Maps?**

**Jawaban**: Leaflet dipilih karena: (1) Open source dan gratis tanpa API key, tidak perlu billing, (2) Ringan (sekitar 40KB gzipped) dibanding Google Maps yang >100KB, (3) Plugin MarkerCluster untuk performa dengan banyak marker, (4) Tile layer OpenStreetMap bisa diganti dengan provider lain, (5) Integrasi dengan React via react-leaflet yang mature. Google Maps memerlukan API key (berbayar setelah kuota gratis), lebih berat, dan licensing lebih kompleks.

**Q3: Bagaimana cara kerja autentikasi di frontend?**

**Jawaban**: Autentikasi menggunakan JWT token. Saat login, frontend mengirim email+password ke `/api/auth/login`, backend mengembalikan token dan data user. Token disimpan di localStorage, user data juga di-persist. Axios interceptor menambahkan header `Authorization: Bearer <token>` ke setiap request. Jika response 401, interceptor otomatis menghapus token dan redirect ke /login. AuthContext menyediakan state user ke seluruh komponen. ProtectedRoute mengecek auth dan role sebelum mengizinkan akses.

**Q4: Jelaskan implementasi dark mode!**

**Jawaban**: Dark mode diimplementasikan dengan ThemeContext yang menyimpan boolean `dark`. State di-persist di localStorage key `darkMode`. Saat inisialisasi, jika belum ada preferensi, deteksi dari `prefers-color-scheme` media query browser. Saat dark berubah: (1) update localStorage, (2) tambah/hapus class `dark` di `<html>`, (3) ubah `color-scheme` meta. TailwindCSS menggunakan class-based dark mode (`dark:` prefix). Ada listener untuk perubahan sistem, tapi hanya aktif jika belum ada preferensi manual.

**Q5: Bagaimana cara kerja caching di frontend?**

**Jawaban**: Caching menggunakan Map() in-memory di `cache.js`. Key = `method:url:JSON.stringify(params)`. Setiap entry memiliki TTL (default 5-30 menit tergantung tipe data). Digunakan di Axios request interceptor: sebelum request GET, cek cache. Jika ada dan belum expired, langsung return cached data tanpa request. Response interceptor menyimpan response ke cache. Hanya untuk GET requests yang ditandai `useCache: true`.

**Q6: Jelaskan alur pencarian bengkel step-by-step!**

**Jawaban**: (1) User mengisi filter (search text, kategori, provinsi/kota/kecamatan) di FilterBar atau SearchPanel. (2) Klik tombol "Cari". (3) `useBengkelSearch.handleSearch()` dipanggil. (4) Hook mengumpulkan parameter: `search`, `category_id`, `region_id`/`city_id`/`province_id`. (5) `bengkelAPI.list(params)` → GET `/api/bengkel` dengan query params. (6) Jika ada filter region, hook juga fetch koordinat region tersebut via `regionAPI.getById()` untuk flyTo map. (7) Response diterima → update state `bengkels`. (8) MapView re-render dengan marker baru. (9) Map flyTo/fitBounds ke lokasi hasil. (10) Search summary toast ditampilkan "Menemukan X bengkel".

**Q7: Bagaimana cara menangani error dan loading state?**

**Jawaban**: Loading: komponen Loading.jsx dengan 3 varian - Spinner (circular), PageLoading (full page untuk lazy loading), Skeleton (placeholder untuk card/table). Error: ErrorBoundary (React componentDidCatch) untuk error render, ErrorFallback (UI dengan tombol reload). Error async: try-catch di hooks. Network error: Axios interceptor untuk 401 (logout otomatis) dan offline detection. Setiap halaman juga punya EmptyState untuk data kosong.

**Q8: Jelaskan routing guard / protected route!**

**Jawaban**: ProtectedRoute component mengecek dua hal: (1) Autentikasi - jika `!user`, redirect ke `/login` dengan menyimpan lokasi asal di `location.state.from`, sehingga setelah login user bisa kembali ke halaman yang diminta. (2) Role - jika `roles` prop didefinisikan dan `user.role` tidak termasuk, redirect ke `/`. Menggunakan `<Navigate>` dari react-router untuk redirect.

**Q9: Bagaimana lazy loading bekerja di project ini?**

**Jawaban**: Menggunakan `React.lazy()` dengan dynamic import: `const LandingPage = lazy(() => import('./pages/user/LandingPage'))`. Saat build, Vite memisahkan setiap lazy component menjadi JavaScript chunk terpisah (code splitting). Saat user navigasi ke route tertentu, React akan mendownload chunk tersebut. Selama download, `<Suspense fallback={<PageLoading />}>` menampilkan loading spinner.

**Q10: Bagaimana cara mengelola form bengkel?**

**Jawaban**: Menggunakan `useBengkelForm` custom hook yang mengelola: (1) State form (name, description, address, latitude, longitude, phone, jam_buka, jam_tutup, category_id, region_id). (2) Region cascading state (provinceId, cityId, districtId). (3) Fungsi `handleChange`, `handleLocationChange`, `handleRegionChange` untuk update field. (4) `buildPayload()` untuk mapping data sebelum dikirim. (5) `resetForm()` dan `openEdit()` untuk reset/pre-fill form. Hook ini digunakan oleh `BengkelFormModal` component.

**Q11: Jelaskan bagaimana komponen map bekerja!**

**Jawaban**: Map menggunakan `useMap` hook yang mengelola lifecycle Leaflet. `initialize(container)` membuat instance L.map dengan center default Bandung. Tile layer menggunakan OpenStreetMap (light) atau CartoDB Dark (dark), berganti sesuai theme. Marker dibuat dengan `L.divIcon` custom, warna berbeda per kategori. Marker dikelompokkan dengan `Leaflet.markercluster` untuk performa. Fungsi `flyTo()` dan `fitBounds()` untuk navigasi. `cleanup()` untuk destroy map saat component unmount.

**Q12: Bagaimana interaksi antara Navbar dan AuthContext?**

**Jawaban**: Navbar memanggil `useAuth()` untuk mendapatkan `user` state. Jika `user` ada: Navbar menampilkan avatar/nama user, dropdown dengan link ke dashboard (routing berbeda per role), dan tombol logout. Jika `user` null: Navbar menampilkan tombol "Masuk" dan "Daftar". Saat logout dipanggil, AuthContext menghapus user dari state dan localStorage, Navbar otomatis re-render.

**Q13: Bagaimana cara handle network offline?**

**Jawaban**: Network status dideteksi melalui event listener `window.addEventListener('online'/'offline')`. `useNetworkStatus()` hook mengembalikan boolean `online`. Di Axios response interceptor: jika request gagal dan `isOnline()` mengembalikan false, error message "Tidak ada koneksi internet" ditampilkan. Ada juga `onNetworkChange()` untuk callback pattern.

**Q14: Bagaimana mekanisme refresh token?**

**Jawaban**: Project ini tidak mengimplementasikan refresh token mechanism. JWT token memiliki expiry 24 jam (dari .env backend `JWT_EXPIRY=24h`). Jika token expired, backend mengembalikan status 401, Axios interceptor langsung hapus token dari localStorage dan redirect ke /login. User harus login ulang.

**Q15: Jelaskan perbedaan AdminLayout dan OwnerLayout!**

**Jawaban**: AdminLayout memiliki sidebar dengan menu: Dashboard, Manajemen Bengkel, Kategori, User. OwnerLayout secara teknis adalah komponen yang sama (diekspor dengan alias `export { AdminLayout as OwnerLayout }`). Perbedaannya ada di routing: admin routes di `/admin/*` dan owner routes di `/owner/*`. Sidebar menu yang ditampilkan bisa berbeda karena dikontrol oleh komponen AdminSidebar yang mengecek user role.

**Q16: Bagaimana cara komponen mendapatkan data region?**

**Jawaban**: Menggunakan `useRegions` hook. Provinsi di-fetch sekali dari `/api/regions/provinces` dengan cache 30 menit, disimpan di `cache.provinces`. Saat `provinceId` berubah, fetch cities dari `/api/regions/:id/cities`, simpan di `cache.cities[provinceId]`. Saat `cityId` berubah, fetch districts. Ini pattern cascading select yang efisien karena data di-cache per parent ID, mengurangi request berulang.

**Q17: Mengapa menggunakan axios interceptor?**

**Jawaban**: Axios interceptor digunakan untuk memisahkan cross-cutting concerns dari business logic: (1) Autentikasi - tambah header Authorization otomatis, (2) Caching - intercept request/response untuk cache GET, (3) Error handling global - 401 redirect, offline detection, (4) Logging - bisa tambah request/response logging. Tanpa interceptor, setiap komponen harus manual menambahkan token, mengecek error, dan mengelola cache.

**Q18: Apakah ada sistem permission granular?**

**Jawaban**: Tidak. Sistem permission hanya berdasarkan 3 role: admin, owner, customer. ProtectedRoute menerima array roles dan mengecek apakah user.role termasuk. Tidak ada permission per fitur (misal: "can edit bengkel", "can delete review"). Backend juga melakukan pengecekan role di middleware `RoleMiddleware`.

**Q19: Bagaimana cara kerja query parameter di pencarian bengkel?**

**Jawaban**: Filter dari user dikumpulkan di `useBengkelSearch.handleSearch()` menjadi object params: `{ search, category_id, region_id, province_id, city_id, page, limit }`. Object ini dikirim sebagai query parameters di GET request. Axios mengkonversi object params menjadi query string. Backend (Go/Gin) membaca query parameters dan menerapkannya di repository layer dengan dynamic WHERE clauses.

**Q20: Jelaskan komponen Toast!**

**Jawaban**: ToastProvider menggunakan React Context. Fungsi `toast({ id, type, message, duration })` menambahkan toast ke state array. Tipe toast: success (hijau), error (merah), info (biru), warning (kuning). Setiap toast muncul dengan animasi slide-in dari kanan, dan auto-dismiss setelah duration (default 4000ms). User bisa klik close untuk dismiss manual. Multiple toast bisa tampil bersamaan.

**Q21: Bagaimana cara kerja fitur "Cari Lokasi Saya"?**

**Jawaban**: Menggunakan `useGeolocation` hook yang memanggil `navigator.geolocation.getCurrentPosition()`. Jika user mengizinkan, callback `onSuccess` mengembalikan `{ lat, lng }`. Lokasi ini digunakan di `useBengkelSearch` untuk: (1) Set `userLocation` state, (2) Panggil `bengkelAPI.nearby({ lat, lng, radius })` → GET `/api/bengkel/nearby`. Hasilnya bengkel dalam radius tertentu dari posisi user.

**Q22: Bagaimana mobile responsiveness?**

**Jawaban**: Menggunakan TailwindCSS responsive breakpoints. Navbar berubah menjadi hamburger menu di `lg`. MobileBottomNav muncul hanya di `md:hidden`. Peta map panel berubah dari side panel (desktop) menjadi bottom sheet (mobile). Grid bengkel: 3 kolom → 2 kolom → 1 kolom. Padding/margin menyesuaikan viewport. Admin sidebar menjadi off-canvas di mobile.

**Q23: Jelaskan tentang chart di admin dashboard!**

**Jawaban**: Bar chart menggunakan Chart.js melalui react-chartjs-2. Data dari `adminAPI.getDashboard().category_stats`. Sumbu X: nama kategori (Honda, Toyota, Yamaha, dll). Sumbu Y: jumlah bengkel. Warna bar menggunakan gradien biru (`createLinearGradient`). Opsi: responsive, maintainAspectRatio=false, plugins legend/tooltip. Ada juga chart dataset dengan border radius di bar.

**Q24: Bagaimana cara update rating bengkel setelah review?**

**Jawaban**: Saat user submit review, `reviewAPI.create()` → POST `/api/bengkel/:id/reviews`. Backend (service layer) menyimpan review, lalu memanggil `UpdateRating(bengkelID)` yang menghitung `AVG(rating)` dari tabel reviews. Nilai rata-rata di-update di field `rating` tabel bengkels. Frontend bisa memanggil ulang detail bengkel untuk menampilkan rating terbaru.

**Q25: Apa perbedaan pages dan components?**

**Jawaban**: `pages/` adalah target routing yang mengatur layout dan mengkomposisikan komponen. Contoh `LandingPage.jsx` mengatur urutan: HeroSection → StatsSection → BengkelGrid → MapSection → CTASection. `components/` adalah reusable UI units yang bisa dipakai di berbagai pages. Contoh `BengkelCard.jsx` dipakai di LandingPage, BengkelList, dan MapPage.

**Q26: Bagaimana caranya menambah bengkel baru?**

**Jawaban**: Admin/owner buka halaman manajemen bengkel, klik "Tambah Bengkel". `BengkelFormModal` muncul. User mengisi: nama, deskripsi, alamat, pilih wilayah (province→city→district via cascading select), pilih lokasi di peta (drag marker di LocationPicker), pilih kategori, nomor telepon, jam buka/tutup. Submit → `bengkelAPI.create(payload)` → POST `/api/bengkel` dengan auth. Jika sukses, toast sukses, modal tutup, list refresh.

**Q27: Bagaimana jika user register sebagai owner?**

**Jawaban**: Di form register ada opsi role (default customer, bisa pilih owner). Request body menyertakan `role: "owner"`. Backend membuat user dengan role owner. Setelah register/login, owner bisa mengakses `/owner/bengkel` untuk mengelola bengkelnya dan `/owner/bookings` untuk melihat booking masuk.

**Q28: Bagaimana data user persist saat refresh?**

**Jawaban**: Data user (JSON: id, name, email, role) disimpan di localStorage key `user`. Token JWT di `token`. Saat aplikasi di-refresh, `AuthProvider` di mount, memanggil `getSavedUser()`: baca localStorage, parse JSON, validasi properti (ada id dan role), jika valid set user state. Jika tidak valid (corrupt/expired), hapus data.

**Q29: Jelaskan interaksi MapView dan SearchPanel!**

**Jawaban**: Kedua komponen berbagi state melalui `useBengkelSearch` hook di parent (MapPage). SearchPanel mengirim filter → hook update params → panggil API → update `bengkels` state → MapView re-render dengan marker baru. Saat user klik marker di MapView, `onSelectBengkel` callback dipanggil → update `selectedId` → SearchPanel/BengkelDetailPanel menampilkan detail bengkel yang dipilih.

**Q30: Bagaimana cara deploy aplikasi ini?**

**Jawaban**: Frontend: `npm run build` menghasilkan folder `dist/` berisi file statis. Backend Go bisa di-build menjadi binary. Deployment bisa: (1) Serve frontend static files langsung dari Go server dengan menambahkan static file serving, (2) Deploy frontend ke Vercel/Netlify dan backend ke Railway/Render, (3) Docker container dengan Nginx untuk frontend + Go backend. Untuk development: `npm run dev` (port 3000) dan `go run cmd/server/main.go` (port 8080) berjalan bersamaan, Vite proxy menghubungkan keduanya.

---
