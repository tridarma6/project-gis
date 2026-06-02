# BengkelGIS - Sistem Informasi Geografis Bengkel

Aplikasi web SIG untuk menemukan dan mengelola lokasi bengkel. Dibangun dengan **Go** (backend) + **React** (frontend) + **PostgreSQL/PostGIS**.

## Fitur

- Peta interaktif dengan Leaflet.js & OpenStreetMap
- Pencarian bengkel berdasarkan nama, kategori, kecamatan, radius terdekat
- Geolocation untuk mencari bengkel di sekitar pengguna
- Navigasi menuju bengkel via Google Maps
- Rating & review bengkel
- Role Based Access Control (Admin, Pemilik Bengkel, Pelanggan)
- Dashboard admin dengan statistik & grafik
- CRUD bengkel, kategori, pengguna
- Dark mode
- Responsive design

## Tech Stack

| Layer | Teknologi |
|-------|-----------|
| Frontend | React 19, Vite, Tailwind CSS 4, Leaflet.js, Chart.js |
| Backend | Go 1.25, Gin Framework, GORM |
| Database | PostgreSQL 16 + PostGIS |
| Auth | JWT (golang-jwt) |
| Map | OpenStreetMap + Leaflet.js |

## Struktur Project

```
bengkel-gis/
├── backend/           # Go backend
│   ├── cmd/server/    # Entry point
│   ├── internal/      # App logic
│   │   ├── config/
│   │   ├── database/
│   │   ├── dto/
│   │   ├── handlers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── repositories/
│   │   ├── routes/
│   │   ├── services/
│   │   └── utils/
│   ├── migrations/    # SQL migrations
│   ├── seeders/       # Dummy data
│   └── uploads/       # Foto uploads
├── frontend/          # React frontend
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   │   ├── ui/
│   │   │   ├── layout/
│   │   │   └── map/
│   │   ├── pages/       # Route pages
│   │   ├── contexts/    # Auth & Theme context
│   │   ├── services/    # API calls
│   │   └── constants/
│   └── public/
└── docs/
```

## Instalasi

### Prerequisites

- Go 1.21+
- Node.js 18+
- PostgreSQL 14+ dengan PostGIS extension
- npm atau yarn

### 1. Clone & Setup Database

```bash
createdb bengkel_gis
psql -d bengkel_gis -c "CREATE EXTENSION postgis;"
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env sesuai konfigurasi database Anda

go mod tidy
go run ./seeders/   # Isi dummy data
go run ./cmd/server/ # Jalankan server (port 8080)
```

### 3. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev         # Jalankan dev server (port 3000)
```

## Akun Demo

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@bengkel.com | password123 |
| Pemilik Bengkel | budi@bengkel.com | password123 |
| Pemilik Bengkel | siti@bengkel.com | password123 |
| Pelanggan | ahmad@email.com | password123 |
| Pelanggan | dewi@email.com | password123 |

## API Documentation

### Authentication
- `POST /api/auth/register` - Register pelanggan
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Profile (JWT)
- `PUT /api/auth/me` - Update profile (JWT)

### Bengkel
- `GET /api/bengkel` - List bengkel (search, filter, pagination)
- `GET /api/bengkel/nearby?lat=&lng=&radius=` - Bengkel terdekat
- `GET /api/bengkel/:id` - Detail bengkel
- `POST /api/bengkel` - Create (JWT Admin/Owner)
- `PUT /api/bengkel/:id` - Update (JWT Admin/Owner)
- `DELETE /api/bengkel/:id` - Delete (JWT Admin)
- `POST /api/bengkel/:id/foto` - Upload foto (JWT Admin/Owner)

### Kategori
- `GET /api/categories` - List kategori
- `POST /api/admin/categories` - Create (JWT Admin)
- `PUT /api/admin/categories/:id` - Update (JWT Admin)
- `DELETE /api/admin/categories/:id` - Delete (JWT Admin)

### Review
- `GET /api/bengkel/:id/reviews` - List review
- `POST /api/bengkel/:id/reviews` - Create review (JWT Customer)

### Admin
- `GET /api/admin/dashboard` - Statistik dashboard
- `GET /api/admin/bengkel` - Semua bengkel
- `GET /api/admin/users` - Semua pengguna
- `DELETE /api/admin/users/:id` - Hapus pengguna

## Deployment

### Docker (recommended)

```bash
# Build & run with Docker Compose
docker compose up -d
```

### Manual

**Backend:**
```bash
cd backend
go build -o server ./cmd/server/
./server
```

**Frontend:**
```bash
cd frontend
npm run build
# Serve dist/ folder with nginx or use: npx serve dist
```

## Environment Variables

Backend `.env`:
```
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=bengkel_gis
DB_SSLMODE=disable
JWT_SECRET=ganti-dengan-secret-anda
JWT_EXPIRY=24h
PORT=8080
UPLOAD_DIR=./uploads
```

Frontend `.env`:
```
VITE_API_URL=http://localhost:8080/api
```
