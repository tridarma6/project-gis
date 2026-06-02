# Dokumentasi Backend - BengkelGIS

> **Project**: Platform pencarian dan booking bengkel berbasis GIS  
> **Teknologi**: Go (Gin Framework) + PostgreSQL/PostGIS + GORM  
> **Arsitektur**: Layered Architecture (Handler → Service → Repository → Database)

---

## Daftar Isi

1. [Gambaran Umum Backend](#1-gambaran-umum-backend)
2. [Struktur Folder Backend](#2-struktur-folder-backend)
3. [Database](#3-database)
4. [Authentication & Authorization](#4-authentication--authorization)
5. [Endpoint API](#5-endpoint-api)
6. [Middleware](#6-middleware)
7. [Service Layer](#7-service-layer)
8. [Repository Layer](#8-repository-layer)
9. [Upload File](#9-upload-file)
10. [Flow Sistem Lengkap](#10-flow-sistem-lengkap)
11. [Analisis Mendalam Per File Penting](#11-analisis-mendalam-per-file-penting)
12. [Ringkasan Arsitektur](#12-ringkasan-arsitektur)
13. [Temuan dan Saran Perbaikan](#13-temuan-dan-saran-perbaikan)
14. [Kemungkinan Pertanyaan Dosen](#14-kemungkinan-pertanyaan-dosen)

---

## 1. Gambaran Umum Backend

### 1.1 Tujuan Backend

Backend BengkelGIS berfungsi sebagai API server yang melayani:

- **Autentikasi & otorisasi** dengan JWT token untuk 3 role (admin, owner, customer)
- **CRUD bengkel** dengan filter berdasarkan nama, kategori, wilayah (provinsi/kota/kecamatan), dan koordinat geografis
- **Spatial query** untuk mencari bengkel terdekat menggunakan formula Haversine (jarak lingkaran besar)
- **Manajemen booking** dengan state machine (pending → confirmed → completed/cancelled)
- **Review & rating** bengkel dengan perhitungan rata-rata otomatis
- **Dashboard statistik** untuk admin
- **Upload foto** bengkel

### 1.2 Arsitektur yang Digunakan

**Layered Architecture (N-Tier)**:

```
┌───────────────────────────────────────────────────┐
│                   Routes                           │
│         (Definisi endpoint + middleware)           │
├───────────────────────────────────────────────────┤
│                   Handlers                         │
│         (Validasi request + response format)       │
├───────────────────────────────────────────────────┤
│                   Services                         │
│         (Business logic, transisi status, dll)     │
├───────────────────────────────────────────────────┤
│                   Repositories                      │
│         (Query database, filtering, sorting)       │
├───────────────────────────────────────────────────┤
│                   Database (PostgreSQL + PostGIS)   │
│         (Data persistence + spatial query)         │
└───────────────────────────────────────────────────┘
```

**Aliran Request**:

```
HTTP Request
    │
    ▼
┌─────────────┐
│  Middleware  │ ← CORS, Logger, ErrorHandler, Auth, RateLimit
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   Handler   │ ← Parse request, validasi, format response
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   Service   │ ← Business logic, orchestrasi
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Repository │ ← Query database via GORM
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  PostgreSQL │ ← Execute query, return hasil
└─────────────┘
       │
       ▼ (kembali ke atas)
```

### 1.3 Bahasa dan Framework

| Komponen | Teknologi | Keterangan |
|----------|-----------|------------|
| Bahasa | Go 1.25.4 | Compile cepat, goroutine untuk konkurensi |
| HTTP Framework | Gin v1.12.0 | High performance, middleware support, routing |
| ORM | GORM v1.31.1 | Full-featured ORM untuk Go dengan AutoMigrate |
| Database Driver | PostgreSQL via pgx v5.6.0 + gorm.io/driver/postgres | Koneksi database |
| Database | PostgreSQL + PostGIS | Spatial extension untuk query geografis |
| Auth | golang-jwt v5 | JWT token generation & validation |
| Password Hashing | bcrypt (golang.org/x/crypto) | Hash password dengan salt |
| Config | godotenv v1.5.1 | Load .env file |
| Validation | go-playground/validator v10 | Struct tag validation |
| CORS | gin-contrib/cors | Cross-origin resource sharing |
| UUID | google/uuid v1.6.0 | Generate unique filename untuk upload |
| File Upload | Gin built-in | c.FormFile, c.SaveUploadedFile |

---

## 2. Struktur Folder Backend

### 2.1 Diagram Folder

```
backend/
├── .env                          # Environment variables (DB, JWT, Port)
├── go.mod                        # Go module dependencies
├── go.sum                        # Dependency lock file
├── uploads/                      # Directory penyimpanan file upload
│
├── migrations/
│   └── 001_initial.sql           # SQL migration manual (schema DDL)
│
├── cmd/                          # Entry points (executables)
│   ├── server/
│   │   └── main.go              # Main server entry point
│   ├── create-db/
│   │   └── main.go              # Utility untuk create database
│   ├── seed-db/
│   │   └── main.go              # Seeder data awal
│   └── seed-denpasar/
│       └── main.go              # Seeder untuk data Denpasar
│
└── internal/                     # Internal packages
    ├── config/
    │   └── config.go             # Load konfigurasi dari environment
    │
    ├── database/
    │   ├── database.go           # Koneksi DB + migrasi
    │   ├── seed_data.go          # Seed data (users, categories, bengkel)
    │   └── seed_regions.go       # Seed data wilayah Indonesia (716 baris)
    │
    ├── models/                   # GORM models (struktur tabel)
    │   ├── user.go              # User model
    │   ├── bengkel.go           # Bengkel model
    │   ├── booking.go           # Booking model
    │   ├── category.go          # Category model
    │   ├── region.go            # Region model
    │   └── review.go            # Review model
    │
    ├── dto/                      # Data Transfer Objects
    │   ├── auth.go              # Request/response auth
    │   ├── bengkel.go           # Request/response bengkel
    │   ├── booking.go           # Request/response booking
    │   ├── category.go          # Request/response kategori
    │   ├── common.go            # Generic response (APIResponse, PaginatedResponse)
    │   ├── region.go            # Response region
    │   └── review.go            # Request/response review
    │
    ├── repositories/            # Layer akses data (GORM queries)
    │   ├── bengkel_repository.go
    │   ├── booking_repository.go
    │   ├── category_repository.go
    │   ├── region_repository.go
    │   ├── review_repository.go
    │   └── user_repository.go
    │
    ├── services/                # Business logic layer
    │   ├── admin_service.go     # Dashboard stats, category stats
    │   ├── auth_service.go      # Register, login, JWT generation
    │   ├── bengkel_service.go   # CRUD bengkel, nearby, public stats
    │   ├── booking_service.go   # CRUD booking, status transitions
    │   ├── category_service.go  # CRUD kategori
    │   ├── region_service.go    # Query wilayah (prov/kota/kec)
    │   └── review_service.go    # CRUD review, update rating
    │
    ├── handlers/                # HTTP handlers (controllers)
    │   ├── auth_handler.go      # POST /login, /register
    │   ├── bengkel_handler.go   # CRUD bengkel + nearby + upload foto
    │   ├── booking_handler.go   # Booking CRUD + status update
    │   ├── category_handler.go  # CRUD kategori
    │   ├── region_handler.go    # Region queries
    │   ├── review_handler.go    # Review CRUD
    │   ├── admin_handler.go     # Dashboard + all bengkel
    │   └── user_handler.go      # Profile, user management
    │
    ├── middleware/              # Middleware components
    │   ├── auth.go             # JWT Auth + Role middleware
    │   ├── error.go            # Global error handler
    │   ├── logger.go           # Request logging
    │   └── ratelimit.go        # Rate limiting (per IP)
    │
    ├── routes/
    │   └── routes.go           # Setup semua routes + middleware
    │
    └── utils/                  # Utility functions
        ├── jwt.go              # Generate JWT token
        ├── pagination.go       # Pagination helper
        ├── parser.go           # Parse string ke int/float
        └── response.go         # Standard JSON response format
```

### 2.2 Fungsi Setiap Folder

| Folder | Fungsi |
|--------|--------|
| `cmd/` | Entry point aplikasi. Ada 4 executable: server utama, create database, seed data, seed Denpasar |
| `internal/config/` | Baca file `.env` dan mapping ke struct `Config`. Semua konfigurasi terkonsentrasi di sini |
| `internal/database/` | Inisialisasi koneksi PostgreSQL via GORM, AutoMigrate model, seed data wilayah & data uji |
| `internal/models/` | Definisi struct Go yang direfleksikan ke tabel database via GORM. Ada relasi: User→Bengkel, Category→Bengkel, Region→Bengkel, Bengkel→Review, Bengkel→Booking |
| `internal/dto/` | Struct untuk request/response API. Memisahkan data yang masuk/keluar dari internal model |
| `internal/repositories/` | Query database menggunakan GORM. Setiap repository punya method spesifik untuk kebutuhan bisnis |
| `internal/services/` | Business logic. Memanggil repository, melakukan validasi, orchestrasi multi-repository |
| `internal/handlers/` | HTTP layer. Parse request, panggil service, format response JSON |
| `internal/middleware/` | Cross-cutting concerns: auth JWT, role check, logging, error handling, rate limiting |
| `internal/routes/` | Definisi semua endpoint API dengan middleware dan handler |
| `internal/utils/` | Fungsi helper: generate JWT, pagination, parser, standard response |
| `migrations/` | SQL DDL untuk setup manual (opsional, karena GORM AutoMigrate sudah handle) |
| `uploads/` | Direktori penyimpanan file upload foto bengkel |

---

## 3. Database

### 3.1 Analisis Seluruh Schema Database

#### Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    USERS ||--o{ BENGKELS : "memiliki"
    USERS ||--o{ REVIEWS : "menulis"
    USERS ||--o{ BOOKINGS : "membuat"
    
    CATEGORIES ||--o{ CATEGORIES : "parent-child"
    CATEGORIES ||--o{ BENGKELS : "dikategorikan"
    
    REGIONS ||--o{ REGIONS : "parent-child (prov→kota→kec)"
    REGIONS ||--o{ BENGKELS : "berada di"
    
    BENGKELS ||--o{ REVIEWS : "memiliki"
    BENGKELS ||--o{ BOOKINGS : "menerima"
```

### 3.2 Tabel: `users`

**Tujuan**: Menyimpan data pengguna (admin, owner, customer)

| Kolom | Tipe | Constraint | Deskripsi |
|-------|------|------------|-----------|
| id | SERIAL | PRIMARY KEY | ID unik user |
| name | VARCHAR(100) | NOT NULL | Nama lengkap |
| email | VARCHAR(100) | UNIQUE, NOT NULL | Email untuk login |
| password_hash | VARCHAR(255) | NOT NULL | Hash bcrypt dari password |
| phone | VARCHAR(20) | - | Nomor telepon |
| role | VARCHAR(20) | DEFAULT 'customer' | Role: admin / owner / customer |
| avatar | VARCHAR(255) | - | URL avatar |
| created_at | TIMESTAMP | DEFAULT NOW() | Waktu dibuat |
| updated_at | TIMESTAMP | DEFAULT NOW() | Waktu diupdate |

**Relasi**:
- One-to-Many dengan `bengkels` (user_id)
- One-to-Many dengan `reviews` (user_id)
- One-to-Many dengan `bookings` (user_id)

### 3.3 Tabel: `categories`

**Tujuan**: Menyimpan kategori bengkel (hierarkis: parent → child)

**Contoh data**: 
- Parent: "Bengkel Resmi" → Children: "Honda", "Toyota", "Yamaha", "Suzuki", "Daihatsu", "Mitsubishi", "Nissan", "BMW", "Mercedes-Benz", "Lainnya"
- Parent: "Bengkel Umum" (tanpa child)

| Kolom | Tipe | Constraint | Deskripsi |
|-------|------|------------|-----------|
| id | SERIAL | PRIMARY KEY | ID unik kategori |
| name | VARCHAR(100) | NOT NULL | Nama kategori (e.g., "Honda") |
| slug | VARCHAR(100) | UNIQUE, NOT NULL | Slug unik (e.g., "honda") |
| icon | VARCHAR(255) | - | Nama icon |
| parent_id | INTEGER | REFERENCES categories(id), NULLABLE | Parent kategori (self-referencing) |
| created_at | TIMESTAMP | DEFAULT NOW() | Waktu dibuat |
| updated_at | TIMESTAMP | DEFAULT NOW() | Waktu diupdate |

**Relasi**:
- Self-referencing: parent_id → id (hierarki kategori)
- One-to-Many dengan `bengkels` (category_id)

### 3.4 Tabel: `regions`

**Tujuan**: Menyimpan data wilayah administratif Indonesia (provinsi → kota → kecamatan)

**Contoh data**:
- Type "province": "Jawa Barat", "Bali", "DKI Jakarta"
- Type "city": "Kota Bandung", "Kota Denpasar", "Kabupaten Badung"
- Type "district": "Cicadas", "Denpasar Barat", "Coblong"

| Kolom | Tipe | Constraint | Deskripsi |
|-------|------|------------|-----------|
| id | SERIAL | PRIMARY KEY | ID unik region |
| name | VARCHAR(200) | NOT NULL, INDEX | Nama wilayah |
| type | VARCHAR(20) | NOT NULL, INDEX | Tipe: province / city / district |
| parent_id | INTEGER | REFERENCES regions(id), NULLABLE, INDEX | Parent wilayah (self-referencing) |
| latitude | DOUBLE PRECISION | - | Koordinat latitude (untuk flyTo map) |
| longitude | DOUBLE PRECISION | - | Koordinat longitude |
| created_at | TIMESTAMP | DEFAULT NOW() | Waktu dibuat |
| updated_at | TIMESTAMP | DEFAULT NOW() | Waktu diupdate |

**Relasi**:
- Self-referencing: parent_id → id (province → city → district)
- One-to-Many dengan `bengkels` (region_id)

### 3.5 Tabel: `bengkels`

**Tujuan**: Menyimpan data bengkel dengan informasi lokasi geografis

| Kolom | Tipe | Constraint | Deskripsi |
|-------|------|------------|-----------|
| id | SERIAL | PRIMARY KEY | ID unik bengkel |
| user_id | INTEGER | NOT NULL, FK → users(id) | Pemilik bengkel (owner) |
| name | VARCHAR(200) | NOT NULL | Nama bengkel |
| description | TEXT | - | Deskripsi bengkel |
| address | TEXT | NOT NULL | Alamat lengkap |
| kecamatan | VARCHAR(100) | INDEX | Nama kecamatan |
| region_id | INTEGER | FK → regions(id), INDEX | ID kecamatan (district) |
| latitude | DOUBLE PRECISION | NOT NULL | Koordinat latitude |
| longitude | DOUBLE PRECISION | NOT NULL | Koordinat longitude |
| geom | GEOMETRY(Point, 4326) | GENERATED ALWAYS AS ST_SetSRID(ST_MakePoint(longitude, latitude), 4326) STORED | PostGIS geometry column (auto-generated) |
| phone | VARCHAR(20) | - | Nomor telepon bengkel |
| jam_buka | VARCHAR(10) | - | Jam buka (format "08:00") |
| jam_tutup | VARCHAR(10) | - | Jam tutup (format "17:00") |
| category_id | INTEGER | NOT NULL, FK → categories(id) | Kategori bengkel |
| foto_url | VARCHAR(255) | - | Nama file foto |
| rating | DOUBLE PRECISION | DEFAULT 0 | Rata-rata rating (dihitung otomatis dari review) |
| is_active | BOOLEAN | DEFAULT true | Status aktif bengkel |
| created_at | TIMESTAMP | DEFAULT NOW() | Waktu dibuat |
| updated_at | TIMESTAMP | DEFAULT NOW() | Waktu diupdate |

**Kolom Khusus**:
- `geom`: Kolom PostGIS yang auto-generated dari latitude/longitude. Digunakan untuk spatial query (meski di project ini query jarak menggunakan Haversine formula manual, bukan PostGIS spatial function)

**Index**:
- GIST index pada `geom` untuk spatial query
- Index pada `user_id`, `category_id`, `kecamatan`, `region_id`

**Relasi**:
- Many-to-One dengan `users` (user_id → pemilik)
- Many-to-One dengan `categories` (category_id)
- Many-to-One dengan `regions` (region_id)
- One-to-Many dengan `reviews` (bengkel_id)
- One-to-Many dengan `bookings` (bengkel_id)

### 3.6 Tabel: `reviews`

**Tujuan**: Menyimpan review dan rating dari customer untuk bengkel

| Kolom | Tipe | Constraint | Deskripsi |
|-------|------|------------|-----------|
| id | SERIAL | PRIMARY KEY | ID unik review |
| user_id | INTEGER | NOT NULL, FK → users(id) | Penulis review |
| bengkel_id | INTEGER | NOT NULL, FK → bengkels(id) | Bengkel yang direview |
| rating | DOUBLE PRECISION | NOT NULL, CHECK (1-5) | Rating 1-5 |
| comment | TEXT | - | Komentar review |
| created_at | TIMESTAMP | DEFAULT NOW() | Waktu dibuat |
| updated_at | TIMESTAMP | DEFAULT NOW() | Waktu diupdate |

**Relasi**:
- Many-to-One dengan `users` (user_id)
- Many-to-One dengan `bengkels` (bengkel_id)

### 3.7 Tabel: `bookings`

**Tujuan**: Menyimpan data booking/janji servis

| Kolom | Tipe | Constraint | Deskripsi |
|-------|------|------------|-----------|
| id | SERIAL | PRIMARY KEY | ID unik booking |
| user_id | INTEGER | NOT NULL, FK → users(id) | Customer yang booking |
| bengkel_id | INTEGER | NOT NULL, FK → bengkels(id) | Bengkel tujuan |
| booking_date | DATE | NOT NULL | Tanggal booking |
| booking_time | TIME | NOT NULL | Jam booking |
| service_description | TEXT | - | Deskripsi servis yang diminta |
| phone | VARCHAR(20) | - | No telepon customer |
| status | VARCHAR(20) | DEFAULT 'pending', INDEX | Status: pending/confirmed/completed/cancelled |
| notes | TEXT | - | Catatan (alasan cancel, dll) |
| created_at | TIMESTAMP | DEFAULT NOW() | Waktu dibuat |
| updated_at | TIMESTAMP | DEFAULT NOW() | Waktu diupdate |

**Status values**: `pending`, `confirmed`, `completed`, `cancelled`

**Relasi**:
- Many-to-One dengan `users` (user_id → customer)
- Many-to-One dengan `bengkels` (bengkel_id)

### 3.8 Summary Diagram

```
┌──────────────┐       ┌─────────────────┐       ┌──────────────┐
│    users     │       │    bengkels     │       │  categories  │
├──────────────┤       ├─────────────────┤       ├──────────────┤
│ id (PK)      │──┐    │ id (PK)         │──┐    │ id (PK)      │
│ name         │  │    │ user_id (FK)────┼──┤    │ name         │
│ email        │  │    │ name            │  │    │ slug (UNIQUE)│
│ password_hash│  │    │ description     │  │    │ icon         │
│ phone        │  │    │ address         │  │    │ parent_id (FK)│
│ role         │  │    │ kecamatan       │  │    │ ...          │
│ avatar       │  │    │ region_id (FK)──┼──┤──────> id (self) │
│ ...          │  │    │ latitude        │  │    └──────────────┘
└──────┬───────┘  │    │ longitude       │  │
       │          │    │ category_id (FK)┼──┘
       │          │    │ foto_url        │
       │          │    │ rating          │
       │          │    │ ...             │
       │          │    └────────┬────────┘
       │          │             │
       ▼          │             ▼
┌──────────────┐  │  ┌─────────────────┐
│   reviews    │  │  │    bookings     │
├──────────────┤  │  ├─────────────────┤
│ id (PK)      │  │  │ id (PK)         │
│ user_id (FK)─┼──┘  │ user_id (FK)────┼──┐
│ bengkel_id(FK)─────│ bengkel_id (FK)─┼──┤
│ rating       │     │ booking_date    │  │
│ comment      │     │ booking_time    │  │
│ ...          │     │ status          │  │
└──────────────┘     │ ...             │  │
                     └─────────────────┘  │
                                           │
┌──────────────┐                           │
│   regions    │                           │
├──────────────┤                           │
│ id (PK)      │                           │
│ name         │                           │
│ type         │                           │
│ parent_id (FK)────> id (self)            │
│ latitude     │                           │
│ longitude    │                           │
│ ...          │                           │
└──────────────┘                           │
       │                                   │
       └───────────────────────────────────┘
```

---

## 4. Authentication & Authorization

### 4.1 JWT (JSON Web Token)

**Library**: `github.com/golang-jwt/jwt/v5`

**Token Generation** (`internal/utils/jwt.go`):

```go
func GenerateToken(cfg *config.Config, userID uint, role models.UserRole) (string, error) {
    expiry := 24 * time.Hour
    if d, err := time.ParseDuration(cfg.JWTExpiry); err == nil && d > 0 {
        expiry = d
    }

    claims := middleware.Claims{
        UserID: userID,
        Role:   role,
        RegisteredClaims: jwt.RegisteredClaims{
            ExpiresAt: jwt.NewNumericDate(time.Now().Add(expiry)),
            IssuedAt:  jwt.NewNumericDate(time.Now()),
        },
    }

    token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
    return token.SignedString([]byte(cfg.JWTSecret))
}
```

**Claims structure** (di `internal/middleware/auth.go`):

```go
type Claims struct {
    UserID uint            `json:"user_id"`
    Role   models.UserRole `json:"role"`
    jwt.RegisteredClaims
}
```

**Detail**:
- Algorithm: HS256 (HMAC with SHA-256)
- Secret: dari `.env` `JWT_SECRET` (default: "bengkel-gis-secret-key-2024")
- Expiry: dari `.env` `JWT_EXPIRY` (default: "24h")
- Claims: user_id (uint) + role (string: admin/owner/customer)

### 4.2 Middleware Authentication

**File**: `internal/middleware/auth.go`

**AuthMiddleware**:

```go
func AuthMiddleware(cfg *config.Config) gin.HandlerFunc {
    return func(c *gin.Context) {
        // 1. Ambil Authorization header
        authHeader := c.GetHeader("Authorization")
        if authHeader == "" {
            c.JSON(401, gin.H{"error": "Authorization header required"})
            c.Abort()
            return
        }

        // 2. Parse Bearer token
        tokenString := strings.TrimPrefix(authHeader, "Bearer ")
        if tokenString == authHeader {
            c.JSON(401, gin.H{"error": "Bearer token required"})
            c.Abort()
            return
        }

        // 3. Verify token
        claims := &Claims{}
        token, err := jwt.ParseWithClaims(tokenString, claims, func(t *jwt.Token) (interface{}, error) {
            return []byte(cfg.JWTSecret), nil
        })

        // 4. Jika tidak valid → 401
        if err != nil || !token.Valid {
            c.JSON(401, gin.H{"error": "Invalid or expired token"})
            c.Abort()
            return
        }

        // 5. Set user_id dan role ke context
        c.Set("user_id", claims.UserID)
        c.Set("role", claims.Role)
        c.Next()
    }
}
```

**RoleMiddleware**:

```go
func RoleMiddleware(roles ...models.UserRole) gin.HandlerFunc {
    return func(c *gin.Context) {
        role, exists := c.Get("role")
        if !exists {
            c.JSON(403, gin.H{"error": "Access denied"})
            c.Abort()
            return
        }

        userRole := role.(models.UserRole)
        for _, r := range roles {
            if userRole == r {
                c.Next()
                return
            }
        }

        c.JSON(403, gin.H{"error": "Insufficient permissions"})
        c.Abort()
    }
}
```

### 4.3 Role User

| Role | Enum | Deskripsi |
|------|------|-----------|
| admin | `models.RoleAdmin = "admin"` | Akses penuh ke semua fitur, dashboard, manajemen user |
| owner | `models.RoleOwner = "owner"` | Mengelola bengkel miliknya, melihat & mengelola booking |
| customer | `models.RoleCustomer = "customer"` | Melihat bengkel, membuat review, membuat & membatalkan booking |

### 4.4 Step-by-Step Login Process

```
[User] → POST /api/auth/login { email, password }
    │
    ▼
┌─────────────────────────────────────────────┐
│ 1. Handler: AuthHandler.Login()              │
│    - Bind JSON request ke dto.LoginRequest   │
│    - Validasi: email format, password required│
│    - Panggil AuthService.Login(email, pass)  │
└──────────────────┬──────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────┐
│ 2. Service: AuthService.Login()              │
│    a. UserRepository.FindByEmail(email)       │
│       → SELECT * FROM users WHERE email=?    │
│    b. Jika user tidak ditemukan              │
│       → return error "invalid email or pass" │
│    c. bcrypt.CompareHashAndPassword(          │
│         user.PasswordHash, password)          │
│    d. Jika password salah                    │
│       → return error "invalid email or pass" │
│    e. utils.GenerateToken(cfg, user.ID, role)│
│       → Buat JWT dengan HS256, expiry 24h    │
│    f. Return (user, token, nil)              │
└──────────────────┬──────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────┐
│ 3. Handler: format response                  │
│    utils.SuccessResponse(200, "Login berhasil",│
│      dto.AuthResponse{                       │
│        Token: token,                          │
│        User: { id, name, email, phone, role } │
│      })                                       │
│                                              │
│    Response JSON:                             │
│    {                                          │
│      "success": true,                         │
│      "message": "Login berhasil",             │
│      "data": {                                │
│        "token": "eyJhbGciOiJIUzI1NiIs...",    │
│        "user": {                              │
│          "id": 1,                             │
│          "name": "Admin",                     │
│          "email": "admin@bengkel.com",        │
│          "phone": "08123456789",              │
│          "role": "admin"                      │
│        }                                      │
│      }                                        │
│    }                                          │
└──────────────────┬──────────────────────────┘
                   │
                   ▼
[Frontend] menerima response
    │
    ├── Simpan token ke localStorage('token')
    ├── Simpan user ke localStorage('user') 
    └── Set user state di AuthContext
```

### 4.5 Akses Berdasarkan Role

```
                  ┌────────────────────┐
                  │    Endpoint        │  Admin  │  Owner  │  Customer │  Public
                  ├────────────────────┼────────┼────────┼───────────┼───────
Public            │ GET /api/bengkel   │   ✅   │   ✅   │    ✅    │   ✅
                  │ GET /api/categories│   ✅   │   ✅   │    ✅    │   ✅
                  │ GET /api/stats     │   ✅   │   ✅   │    ✅    │   ✅
                  │ POST /auth/login   │   ✅   │   ✅   │    ✅    │   ✅
                  ├────────────────────┼────────┼────────┼───────────┼───────
Auth (any role)   │ GET /auth/me       │   ✅   │   ✅   │    ✅    │   -
                  │ PUT /auth/me       │   ✅   │   ✅   │    ✅    │   -
                  │ GET /bookings      │   ✅   │   ✅   │    ✅    │   -
                  ├────────────────────┼────────┼────────┼───────────┼───────
Auth (role-based) │ POST /bengkel      │   ✅   │   ✅   │    -     │   -
                  │ POST /bengkel/:id/ │   -    │   -    │    ✅    │   -
                  │   reviews          │        │        │           │
                  │ POST /bengkel/:id/ │   -    │   -    │    ✅    │   -
                  │   bookings         │        │        │           │
                  │ GET /owner/bengkel │   -    │   ✅   │    -     │   -
                  │ GET /owner/bookings│   -    │   ✅   │    -     │   -
                  ├────────────────────┼────────┼────────┼───────────┼───────
Admin only        │ GET /admin/*       │   ✅   │   -    │    -     │   -
                  │ POST/PUT/DELETE    │   ✅   │   -    │    -     │   -
                  │   /admin/*         │        │        │           │
```

---

## 5. Endpoint API

### 5.1 Tabel Lengkap Endpoint

#### Auth Endpoints

| URL | Method | Handler | Middleware | Request | Response |
|-----|--------|---------|-----------|---------|----------|
| `/api/auth/register` | POST | `authHandler.Register` | - | `{ name, email, password, phone, role? }` | `{ success, message, data: { token, user } }` |
| `/api/auth/login` | POST | `authHandler.Login` | - | `{ email, password }` | `{ success, message, data: { token, user } }` |
| `/api/auth/me` | GET | `userHandler.GetProfile` | Auth | - | `{ success, data: { id, name, email, phone, role, avatar } }` |
| `/api/auth/me` | PUT | `userHandler.UpdateProfile` | Auth | `{ name, phone }` | `{ success, data: user }` |

#### Public Endpoints

| URL | Method | Handler | Middleware | Request | Response |
|-----|--------|---------|-----------|---------|----------|
| `/api/categories` | GET | `categoryHandler.GetAll` | - | - | `{ success, data: [{ id, name, slug, children }] }` |
| `/api/categories/:id` | GET | `categoryHandler.GetByID` | - | - | `{ success, data: category }` |
| `/api/stats` | GET | `bengkelHandler.GetStats` | - | - | `{ success, data: { total_bengkel, rating_tinggi, categories[] } }` |
| `/api/regions/provinces` | GET | `regionHandler.GetProvinces` | - | - | `{ success, data: [{ id, name, type }] }` |
| `/api/regions/:id` | GET | `regionHandler.GetByID` | - | - | `{ success, data: { id, name, type, parent_id, latitude, longitude } }` |
| `/api/regions/:id/cities` | GET | `regionHandler.GetCities` | - | - | `{ success, data: [{ id, name, type }] }` |
| `/api/regions/:id/districts` | GET | `regionHandler.GetDistricts` | - | - | `{ success, data: [{ id, name, type }] }` |
| `/api/regions/:id/chain` | GET | `regionHandler.GetParentChain` | - | - | `{ success, data: [kec, kota, prov] }` |
| `/api/bengkel` | GET | `bengkelHandler.List` | - | Query: `page, limit, search, category_id, region_id, province_id, city_id, kecamatan, sort_by, sort_dir` | `{ success, data: { data[], total, page, limit, total_pages } }` |
| `/api/bengkel/nearby` | GET | `bengkelHandler.FindNearby` | - | Query: `lat, lng, radius, limit` | `{ success, data: [{ bengkel + distance }] }` |
| `/api/bengkel/:id` | GET | `bengkelHandler.GetByID` | - | - | `{ success, data: bengkel_detail }` |
| `/api/bengkel/:id/reviews` | GET | `reviewHandler.GetByBengkelID` | - | - | `{ success, data: [review] }` |

#### Authenticated Endpoints (Auth Middleware)

| URL | Method | Handler | Role | Request | Response |
|-----|--------|---------|------|---------|----------|
| `/api/bengkel` | POST | `bengkelHandler.Create` | admin, owner | `{ name, description, address, latitude, longitude, category_id, region_id?, phone?, jam_buka?, jam_tutup?, kecamatan? }` | `{ success, data: bengkel }` |
| `/api/bengkel/:id` | PUT | `bengkelHandler.Update` | admin, owner | Partial fields | `{ success, data: bengkel }` |
| `/api/bengkel/:id` | DELETE | `bengkelHandler.Delete` | admin, owner | - | `{ success, message }` |
| `/api/bengkel/:id/foto` | POST | `bengkelHandler.UploadFoto` | admin, owner | FormData: `foto` (file) | `{ success, data: { foto_url } }` |
| `/api/bengkel/:id/reviews` | POST | `reviewHandler.Create` | customer | `{ rating, comment }` | `{ success, data: review }` |
| `/api/bengkel/:id/bookings` | POST | `bookingHandler.Create` | customer | `{ booking_date, booking_time, service_description, phone }` | `{ success, data: booking }` |
| `/api/bookings` | GET | `bookingHandler.ListMyBookings` | all | Query: `page, limit` | `{ success, data: paginated }` |
| `/api/bookings/:id` | GET | `bookingHandler.GetByID` | all (ownership check) | - | `{ success, data: booking }` |
| `/api/bookings/:id/cancel` | PUT | `bookingHandler.Cancel` | customer | - | `{ success, message }` |
| `/api/owner/bengkel` | GET | `bengkelHandler.GetMyBengkel` | owner | - | `{ success, data: [bengkel] }` |
| `/api/owner/bookings` | GET | `bookingHandler.ListOwnerBookings` | owner | Query: `page, limit, status` | `{ success, data: paginated }` |
| `/api/owner/bookings/:id/status` | PUT | `bookingHandler.UpdateStatus` | owner | `{ status, notes? }` | `{ success, data: booking }` |

#### Admin Only Endpoints

| URL | Method | Handler | Role | Request | Response |
|-----|--------|---------|------|---------|----------|
| `/api/admin/dashboard` | GET | `adminHandler.GetDashboardStats` | admin | - | `{ success, data: { stats, category_stats, recent_reviews } }` |
| `/api/admin/bengkel` | GET | `adminHandler.GetAllBengkel` | admin | Query: `page, limit, search` | `{ success, data: paginated }` |
| `/api/admin/users` | GET | `userHandler.ListAllUsers` | admin | Query: `page, limit, search` | `{ success, data: paginated }` |
| `/api/admin/users/:id` | DELETE | `userHandler.DeleteUser` | admin | - | `{ success, message }` |
| `/api/admin/users/:id/role` | PUT | `userHandler.UpdateUserRole` | admin | `{ role }` | `{ success, data: user }` |
| `/api/admin/categories` | POST | `categoryHandler.Create` | admin | `{ name, slug, icon?, parent_id? }` | `{ success, data: category }` |
| `/api/admin/categories/:id` | PUT | `categoryHandler.Update` | admin | `{ name?, slug?, icon? }` | `{ success, data: category }` |
| `/api/admin/categories/:id` | DELETE | `categoryHandler.Delete` | admin | - | `{ success, message }` |

### 5.2 Contoh Response Format

**Success Response**:
```json
{
    "success": true,
    "message": "Login berhasil",
    "data": { ... }
}
```

**Error Response**:
```json
{
    "success": false,
    "error": "Invalid email or password"
}
```

**Paginated Response**:
```json
{
    "success": true,
    "data": {
        "data": [ ... ],
        "total": 50,
        "page": 1,
        "limit": 10,
        "total_pages": 5
    }
}
```

---

## 6. Middleware

### 6.1 Daftar Middleware

| Middleware | File | Fungsi | Diaktifkan di |
|-----------|------|--------|---------------|
| CORS | `routes.go` (gin-contrib/cors) | Mengizinkan cross-origin request dari origin manapun (AllowOrigins: "*") | Global (semua route) |
| ErrorHandler | `middleware/error.go` | Menangkap error yang terjadi selama request, log error, return 500 JSON | Global |
| LoggerMiddleware | `middleware/logger.go` | Log request method, path, status, duration untuk endpoint tertentu (/api/bengkel, /api/bengkel/nearby, /api/stats) | Global |
| AuthMiddleware | `middleware/auth.go` | Verifikasi JWT token dari Authorization header, set user_id dan role ke context | Route group /api (auth) |
| RoleMiddleware | `middleware/auth.go` | Memeriksa apakah role user termasuk dalam daftar role yang diizinkan | Per-endpoint |

### 6.2 ErrorHandler Middleware

```go
func ErrorHandler() gin.HandlerFunc {
    return func(c *gin.Context) {
        c.Next() // Proses request dulu

        if len(c.Errors) > 0 {
            err := c.Errors.Last()
            log.Printf("[ERROR] %s %s: %v", c.Request.Method, c.Request.URL.Path, err.Err)

            if !c.Writer.Written() {
                c.JSON(http.StatusInternalServerError, dto.APIResponse{
                    Success: false,
                    Error:   "Terjadi kesalahan internal server",
                })
            }
        }
    }
}
```

**Kapan dijalankan**: Setiap akhir request (setelah handler selesai). Mengecek apakah ada error yang ditambahkan ke `c.Errors` selama proses request.

### 6.3 LoggerMiddleware

```go
func LoggerMiddleware() gin.HandlerFunc {
    return func(c *gin.Context) {
        start := time.Now()
        path := c.Request.URL.Path
        c.Next()
        duration := time.Since(start)
        status := c.Writer.Status()

        if path == "/api/bengkel" || path == "/api/bengkel/nearby" || path == "/api/stats" {
            log.Printf("[BENGKEL] method=%s path=%s status=%d duration=%s params=%s",
                c.Request.Method, path, status, duration, c.Request.URL.RawQuery)
        }
    }
}
```

**Kapan dijalankan**: Global, tapi hanya log untuk endpoint tertentu (bengkel list, nearby, stats).

### 6.4 RateLimiter Middleware

```go
type RateLimiter struct {
    mu       sync.Mutex
    visitors map[string]*visitor
    limit    int          // max requests per window
    window   time.Duration // time window
}

func (rl *RateLimiter) RateLimit() gin.HandlerFunc {
    return func(c *gin.Context) {
        ip := c.ClientIP()
        rl.mu.Lock()
        // Check & increment visitor count
        // Jika melebihi limit → return 429 Too Many Requests
        rl.mu.Unlock()
        c.Next()
    }
}
```

**Kapan dijalankan**: Belum diaktifkan di routes.go. Tapi sudah siap pakai.

**Mekanisme**:
- Map `visitors[IP] → { count, lastSeen }`
- Per-IP, dalam window tertentu
- Cleanup goroutine berjalan setiap 1 menit untuk membersihkan visitor expired
- Jika count > limit → return 429

### 6.5 Urutan Eksekusi Middleware

```
Request
  │
  ▼
[CORS Middleware] → Set header Access-Control-*
  │
  ▼
[ErrorHandler Middleware] → Deferred error check
  │
  ▼
[Logger Middleware] → Logging
  │
  ▼
[AuthMiddleware] → Parse JWT, set user_id & role di context
  │
  ▼
[RoleMiddleware] → Cek role (hanya untuk endpoint tertentu)
  │
  ▼
[Handler] → Business logic
  │
  ▼
[Response] → JSON response
```

**Catatan**: ErrorHandler dan RoleMiddleware menggunakan `c.Abort()` jika kondisi tidak terpenuhi, sehingga request tidak dilanjutkan ke handler.

---

## 7. Service Layer

### 7.1 AuthService

**File**: `internal/services/auth_service.go`

**Tujuan**: Menangani registrasi dan login user

| Method | Parameter | Return | Deskripsi |
|--------|-----------|--------|-----------|
| `Register` | name, email, password, phone, role | `(*User, string, error)` | Cek email unik, hash password dengan bcrypt, buat user, generate token |
| `Login` | email, password | `(*User, string, error)` | Cari user by email, verifikasi password dengan bcrypt, generate token |

**Business Logic**:
- Register: Jika role tidak diisi, default customer. Jika role owner, validasi.
- Login: Error message "invalid email or password" untuk keamanan (tidak memberitahu mana yang salah).
- Password: Hash dengan bcrypt dengan default cost.

### 7.2 BengkelService

**File**: `internal/services/bengkel_service.go`

**Tujuan**: CRUD bengkel, pencarian, nearby, statistik publik

| Method | Parameter | Return | Deskripsi |
|--------|-----------|--------|-----------|
| `Create` | req, userID | `(*Bengkel, error)` | Mapping DTO ke model, simpan, return dengan relasi |
| `GetByID` | id | `(*Bengkel, error)` | Cari bengkel dengan Preload User, Category, Region, Reviews.User |
| `Update` | id, req, userID, role | `(*Bengkel, error)` | Validasi kepemilikan (owner) atau admin, update field |
| `Delete` | id, role, userID | `error` | Validasi kepemilikan, hapus review terkait, hapus bengkel |
| `List` | page, limit, search, dll | `(*PaginatedResponse, error)` | Query dengan filter + pagination + total_reviews count |
| `FindNearby` | lat, lng, radius, limit | `([]Bengkel, error)` | Haversine formula untuk jarak |
| `GetByUserID` | userID | `([]Bengkel, error)` | Semua bengkel milik owner tertentu |
| `UpdateRating` | bengkelID | `error` | Hitung AVG rating dari reviews, update field rating |
| `UpdateFoto` | id, fotoURL | `error` | Update field foto_url |
| `GetPublicStats` | - | `(*PublicStatsResponse, error)` | Total bengkel, rating tinggi, hitung per kategori |

### 7.3 BookingService

**File**: `internal/services/booking_service.go`

**Tujuan**: CRUD booking dengan state machine

| Method | Parameter | Return | Deskripsi |
|--------|-----------|--------|-----------|
| `Create` | req, userID, bengkelID | `(*Booking, error)` | Validasi bengkel exists, buat booking status pending |
| `GetMyBookings` | userID, page, limit | `([]Booking, total, error)` | Booking milik customer tertentu |
| `GetByID` | id, userID, role | `(*Booking, error)` | Validasi akses: admin bisa lihat semua, customer lihat miliknya, owner lihat yang ke bengkelnya |
| `CancelBooking` | id, userID | `error` | Validasi kepemilikan, hanya bisa cancel jika pending/confirmed |
| `GetOwnerBookings` | ownerID, page, limit, status | `([]Booking, total, error)` | Booking untuk semua bengkel milik owner |
| `UpdateStatus` | id, ownerID, req | `(*Booking, error)` | Validasi kepemilikan, validasi transisi status |

**Status Transition Validation**:

```go
func isValidTransition(current, next models.BookingStatus) bool {
    transitions := map[models.BookingStatus][]models.BookingStatus{
        models.BookingPending:   {models.BookingConfirmed, models.BookingCancelled},
        models.BookingConfirmed: {models.BookingCompleted, models.BookingCancelled},
        models.BookingCompleted: {},
        models.BookingCancelled: {},
    }
    allowed, ok := transitions[current]
    if !ok { return false }
    for _, s := range allowed {
        if s == next { return true }
    }
    return false
}
```

### 7.4 CategoryService

**File**: `internal/services/category_service.go`

**Tujuan**: CRUD kategori

| Method | Parameter | Return |
|--------|-----------|--------|
| `Create` | name, slug, icon, parentID | `(*Category, error)` |
| `GetByID` | id | `(*Category, error)` |
| `Update` | id, name, slug, icon | `(*Category, error)` |
| `Delete` | id | `error` |
| `GetAll` | - | `([]Category, error)` | - Dengan preload Children |
| `GetAllFlat` | - | `([]Category, error)` | - Tanpa hierarki |

### 7.5 ReviewService

**File**: `internal/services/review_service.go`

**Tujuan**: CRUD review + auto-update rating bengkel

| Method | Parameter | Return | Deskripsi |
|--------|-----------|--------|-----------|
| `Create` | req, userID, bengkelID | `(*Review, error)` | Simpan review, panggil UpdateRating untuk update rating bengkel |
| `GetByBengkelID` | bengkelID | `([]Review, error)` | Semua review untuk bengkel tertentu, dengan Preload User |

### 7.6 RegionService

**File**: `internal/services/region_service.go`

**Tujuan**: Query wilayah (provinsi/kota/kecamatan)

| Method | Parameter | Return | Deskripsi |
|--------|-----------|--------|-----------|
| `GetProvinces` | - | `([]Region, error)` | Semua region dengan type "province" |
| `GetCities` | provinceID | `([]Region, error)` | Region dengan parent_id = provinceID (type "city") |
| `GetDistricts` | cityID | `([]Region, error)` | Region dengan parent_id = cityID (type "district") |
| `GetRegionByID` | id | `(*Region, error)` | Detail region |
| `GetParentChain` | id | `([]RegionResponse, error)` | Hierarki: district → city → province |

### 7.7 AdminService

**File**: `internal/services/admin_service.go`

**Tujuan**: Data dashboard untuk admin

| Method | Parameter | Return | Deskripsi |
|--------|-----------|--------|-----------|
| `GetDashboardStats` | - | `(*DashboardStats, error)` | Hitung total bengkel, user, owner, customer, review, booking, pending booking |
| `GetCategoryStats` | - | `([]CategoryStat, error)` | Hitung jumlah bengkel per kategori |
| `GetRecentReviews` | limit | `([]Review, error)` | Review terbaru dengan Preload User dan Bengkel |
| `GetAllBengkel` | page, limit, search | `(*PaginatedResponse, error)` | Semua bengkel dengan pagination |

---

## 8. Repository Layer

### 8.1 BengkelRepository

**File**: `internal/repositories/bengkel_repository.go`

**Method Utama**:

| Method | Query | Deskripsi |
|--------|-------|-----------|
| `Create` | `db.Create(bengkel)` | INSERT bengkel |
| `FindByID` | `db.Preload("User").Preload("Category").Preload("Region").Preload("Reviews.User").First(&bengkel, id)` | SELECT dengan JOIN ke 4 tabel |
| `Update` | `db.Save(bengkel)` | UPDATE semua field |
| `Delete` | `db.Delete(&Review{}, "bengkel_id = ?")` lalu `db.Delete(&Bengkel{}, id)` | DELETE review terkait lalu bengkel |
| `FindAll` | Dynamic query dengan filter + pagination | SELECT dengan filter, JOIN Category/User/Region, ORDER, LIMIT/OFFSET |
| `FindNearby` | Raw SQL dengan Haversine formula | SELECT dengan perhitungan jarak |
| `FindByUserID` | `db.Where("user_id = ?", userID).Preload("Category")` | SELECT untuk owner |
| `GetStats` | Multiple queries: COUNT total, COUNT rating>=4, GROUP BY kategori | Query agregasi |
| `GetReviewCounts` | `SELECT bengkel_id, COUNT(*) FROM reviews GROUP BY bengkel_id` | Hitung jumlah review per bengkel |
| `UpdateFoto` | `db.Model(&Bengkel{}).Where("id = ?", id).Update("foto_url", fotoURL)` | UPDATE single field |

**Filter Query (FindAll)**:

```go
func (r *BengkelRepository) applyFilters(tx *gorm.DB, params...) *gorm.DB {
    if search != "" {
        tx = tx.Where("bengkels.name ILIKE ?", "%"+search+"%")
    }
    if categoryID != "" {
        tx = tx.Where("bengkels.category_id = ?", categoryID)
    }
    if regionID != 0 {
        tx = tx.Where("bengkels.region_id = ?", regionID)
    }
    if cityID != 0 {
        // Subquery: district yang parent_id = cityID
        tx = tx.Where("bengkels.region_id IN (SELECT id FROM regions WHERE type='district' AND parent_id=?)", cityID)
    }
    if provinceID != 0 {
        // Subquery 2 level: district → city → province
        tx = tx.Where("bengkels.region_id IN (SELECT id FROM regions WHERE type='district' AND parent_id IN (SELECT id FROM regions WHERE type='city' AND parent_id=?))", provinceID)
    }
    return tx
}
```

**Haversine Formula (FindNearby)**:

```go
err := r.db.Raw(`
    SELECT b.*, (
        6371 * ACOS(
            COS(RADIANS(?)) * COS(RADIANS(b.latitude)) *
            COS(RADIANS(b.longitude) - RADIANS(?)) +
            COS(RADIANS(?)) * SIN(RADIANS(b.latitude))
        )
    ) AS distance
    FROM bengkels b
    WHERE (
        6371 * ACOS(
            COS(RADIANS(?)) * COS(RADIANS(b.latitude)) *
            COS(RADIANS(b.longitude) - RADIANS(?)) +
            COS(RADIANS(?)) * SIN(RADIANS(b.latitude))
        )
    ) <= ?
    ORDER BY distance
    LIMIT ?
`, lat, lng, lat, lat, lng, lat, radius, limit).Scan(&results)
```

### 8.2 BookingRepository

**File**: `internal/repositories/booking_repository.go`

| Method | Query | Deskripsi |
|--------|-------|-----------|
| `Create` | `db.Create(booking)` | INSERT booking |
| `FindByID` | `db.Preload("User").Preload("Bengkel.Category").First(&booking, id)` | SELECT dengan 2 level JOIN |
| `FindByUserID` | `db.Where("user_id = ?").Preload("Bengkel.Category").Order("created_at DESC").Offset().Limit()` | Booking milik customer |
| `FindByOwnerID` | `db.Joins("JOIN bengkels ON bengkels.id = bookings.bengkel_id").Where("bengkels.user_id = ?")` | Booking untuk bengkel owner (JOIN) |
| `UpdateStatus` | `db.Model(&Booking{}).Where("id = ?").Updates(map)` | UPDATE status + notes |

### 8.3 UserRepository

**File**: `internal/repositories/user_repository.go`

| Method | Query | Deskripsi |
|--------|-------|-----------|
| `FindByEmail` | `db.Where("email = ?").First(&user)` | SELECT untuk login |
| `FindByID` | `db.First(&user, id)` | SELECT by PK |
| `Create` | `db.Create(user)` | INSERT user |
| `Update` | `db.Save(user)` | UPDATE |
| `Delete` | `db.Delete(&User{}, id)` | DELETE |
| `FindAll` | Dynamic query dengan search ILIKE + pagination | SELECT dengan filter name/email |
| `GetCountByRole` | `db.Model(&User{}).Where("role = ?").Count(&count)` | COUNT agregasi untuk dashboard |

### 8.4 CategoryRepository

**File**: `internal/repositories/category_repository.go`

| Method | Query | Deskripsi |
|--------|-------|-----------|
| `FindAll` | `db.Where("parent_id IS NULL").Preload("Children").Order("name ASC")` | Hierarkis: parent + children |
| `FindAllFlat` | `db.Order("name ASC")` | Semua kategori tanpa hierarki |

### 8.5 RegionRepository

**File**: `internal/repositories/region_repository.go`

| Method | Query | Deskripsi |
|--------|-------|-----------|
| `FindByType` | `db.Where("type = ?", regionType).Order("name ASC")` | Filter by province/city/district |
| `FindByParentID` | `db.Where("parent_id = ?", parentID).Order("name ASC")` | Child regions |
| `FindByID` | `db.First(&region, id)` | By PK |
| `FindParentChain` | Loop: cari parent sampai NULL | Build hierarki dari district ke province |

### 8.6 ReviewRepository

**File**: `internal/repositories/review_repository.go`

| Method | Query | Deskripsi |
|--------|-------|-----------|
| `FindByBengkelID` | `db.Where("bengkel_id = ?").Preload("User").Order("created_at DESC")` | Review untuk bengkel |
| `GetAverageRating` | `SELECT COALESCE(AVG(rating), 0) FROM reviews WHERE bengkel_id = ?` | Rata-rata rating |
| `GetRecentReviews` | `db.Preload("User").Preload("Bengkel").Order("created_at DESC").Limit(limit)` | Untuk admin dashboard |

---

## 9. Upload File

### 9.1 Flow Upload Foto

```
Owner/Admin → POST /api/bengkel/:id/foto
                 Content-Type: multipart/form-data
                 Body: foto (file)
    │
    ▼
┌─────────────────────────────────────────────┐
│ 1. BengkelHandler.UploadFoto()               │
│    a. ParseInt(id) dari URL param            │
│    b. c.FormFile("foto") - ambil file        │
│    c. Validasi: file required                │
└──────────────────┬──────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────┐
│ 2. Generate nama file unik                   │
│    ext = filepath.Ext(file.Filename)         │
│    filename = "bengkel_{id}_{uuid[:8]}{ext}" │
│    Contoh: "bengkel_1_a1b2c3d4.jpg"          │
└──────────────────┬──────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────┐
│ 3. Simpan file ke disk                       │
│    uploadDir = cfg.UploadDir (default: ./uploads)
│    os.MkdirAll(uploadDir, 0755)             │
│    filePath = filepath.Join(uploadDir, file) │
│    c.SaveUploadedFile(file, filePath)        │
└──────────────────┬──────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────┐
│ 4. Update database                           │
│    a. Hapus file lama jika ada              │
│       (bengkel.FotoURL)                     │
│    b. Update bengkel.foto_url = filename    │
└──────────────────┬──────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────┐
│ 5. Response                                  │
│    { success: true, data: { foto_url } }    │
└─────────────────────────────────────────────┘

[Frontend] bisa mengakses file via:
  /uploads/{filename}
  → diproxy Vite ke localhost:8080/uploads/
  → r.Static("/uploads", cfg.UploadDir) di routes.go
```

### 9.2 Lokasi Penyimpanan

- **Direktori**: `./uploads/` (konfigurasi via .env `UPLOAD_DIR`)
- **Akses HTTP**: `r.Static("/uploads", cfg.UploadDir)` di routes.go
- **URL**: `/uploads/bengkel_1_a1b2c3d4.jpg`

### 9.3 Validasi

- File wajib ada (required)
- Tidak ada validasi tipe file (extensi, MIME type)
- Tidak ada validasi ukuran file
- Tidak ada validasi dimensi gambar

### 9.4 Keamanan Catatan

- File disimpan dengan nama random (UUID) untuk mencegah path traversal
- Namun, tidak ada validasi MIME type dan ukuran file, yang bisa menjadi risiko keamanan

---

## 10. Flow Sistem Lengkap

### 10.1 Full Request Lifecycle

```
                    FLOW LENGKAP REQUEST

┌────────────────────────────────────────────────────────────────────────────┐
│                          HTTP REQUEST                                      │
│  Contoh: GET /api/bengkel?search=honda&province_id=1                       │
│          Authorization: Bearer eyJhbGciOiJIUzI1NiIs...                    │
└────────────────────────────────────────────────────────────────────────────┘
                                   │
                                   ▼
┌────────────────────────────────────────────────────────────────────────────┐
│  1. GIN ROUTER (routes.go)                                                │
│     - Cocokkan URL pattern: GET /api/bengkel → bengkelHandler.List       │
│     - Apply middleware: CORS → ErrorHandler → Logger → AuthMiddleware      │
│     (karena endpoint ini public, AuthMiddleware tidak dijalankan)          │
└────────────────────────────────────────────────────────────────────────────┘
                                   │
                                   ▼
┌────────────────────────────────────────────────────────────────────────────┐
│  2. CORS MIDDLEWARE                                                        │
│     - Set header: Access-Control-Allow-Origin: *                          │
│     - Set header: Access-Control-Allow-Methods: GET,POST,PUT,DELETE...    │
│     - Set header: Access-Control-Allow-Headers: Origin,Content-Type,Auth  │
└────────────────────────────────────────────────────────────────────────────┘
                                   │
                                   ▼
┌────────────────────────────────────────────────────────────────────────────┐
│  3. ERROR HANDLER MIDDLEWARE                                               │
│     - Defer check: jika ada error di c.Errors, return 500 JSON            │
│     - (Saat ini: c.Next() dulu)                                           │
└────────────────────────────────────────────────────────────────────────────┘
                                   │
                                   ▼
┌────────────────────────────────────────────────────────────────────────────┐
│  4. LOGGER MIDDLEWARE                                                      │
│     - Catat start time                                                    │
│     - Path /api/bengkel masuk daftar logging                             │
└────────────────────────────────────────────────────────────────────────────┘
                                   │
                                   ▼
┌────────────────────────────────────────────────────────────────────────────┐
│  5. BENGGEL HANDLER - List()                                              │
│                                                                           │
│     a. Parse query parameters:                                            │
│        page = ParseInt(c.Query("page"), 1)                                 │
│        limit = ParseInt(c.Query("limit"), 10)                              │
│        search = c.Query("search") → "honda"                               │
│        categoryID = c.Query("category_id") → ""                           │
│        provinceID = uint(ParseInt(c.Query("province_id"), 0)) → 1        │
│        ...                                                                │
│                                                                           │
│     b. Validate: limit > 50 → limit = 50                                 │
│                                                                           │
│     c. Panggil BengkelService.List(params...)                             │
└──────────────────────────────────┬────────────────────────────────────────┘
                                   │
                                   ▼
┌────────────────────────────────────────────────────────────────────────────┐
│  6. BENGKEL SERVICE - List()                                              │
│                                                                           │
│     a. Panggil BengkelRepository.FindAll(page, limit, search, filter...)  │
│                                                                           │
│     b. Jika ada hasil (len(bengkels) > 0):                                │
│        - Kumpulkan semua ID: ids = [b1.ID, b2.ID, ...]                   │
│        - Panggil GetReviewCounts(ids)                                     │
│        - Set TotalReviews per bengkel                                     │
│                                                                           │
│     c. Return PaginatedResponse(data=bengkels, total, page, limit)       │
└──────────────────────────────────┬────────────────────────────────────────┘
                                   │
                                   ▼
┌────────────────────────────────────────────────────────────────────────────┐
│  7. BENGKEL REPOSITORY - FindAll()                                        │
│                                                                           │
│     a. Base query: db.Model(&Bengkel{})                                   │
│                                                                           │
│     b. Apply filters:                                                     │
│        - search="honda" → WHERE name ILIKE '%honda%'                     │
│        - provinceID=1 → WHERE region_id IN (                              │
│            SELECT id FROM regions WHERE type='district'                   │
│            AND parent_id IN (                                             │
│              SELECT id FROM regions WHERE type='city'                     │
│              AND parent_id=1))                                            │
│                                                                           │
│     c. Count total: db.Count(&total)                                     │
│                                                                           │
│     d. Query data:                                                        │
│        .Preload("Category")                                              │
│        .Preload("User")                                                  │
│        .Preload("Region")                                                │
│        .Offset((page-1)*limit)                                           │
│        .Limit(limit)                                                     │
│        .Order("bengkels.created_at DESC")                                │
│        .Find(&bengkels)                                                  │
│                                                                           │
│     e. Return (bengkels, total, nil)                                     │
└──────────────────────────────────┬────────────────────────────────────────┘
                                   │
                                   ▼
┌────────────────────────────────────────────────────────────────────────────┐
│  8. DATABASE (PostgreSQL)                                                 │
│                                                                           │
│     Query yang dieksekusi (kira-kira):                                    │
│                                                                           │
│     SELECT b.*, c.name, c.slug, u.name, u.email, r.name, r.type          │
│     FROM bengkels b                                                       │
│     LEFT JOIN categories c ON c.id = b.category_id                       │
│     LEFT JOIN users u ON u.id = b.user_id                                │
│     LEFT JOIN regions r ON r.id = b.region_id                            │
│     WHERE b.name ILIKE '%honda%'                                         │
│     AND b.region_id IN (                                                  │
│       SELECT id FROM regions WHERE type='district'                       │
│       AND parent_id IN (SELECT id FROM regions WHERE type='city' AND parent_id=1)
│     )                                                                     │
│     ORDER BY b.created_at DESC                                           │
│     LIMIT 10 OFFSET 0                                                     │
│                                                                           │
│     Hasil: Array of rows → GORM mapping ke struct Bengkel                │
└──────────────────────────────────┬────────────────────────────────────────┘
                                   │
                                   ▼
┌────────────────────────────────────────────────────────────────────────────┐
│  KEMBALI KE ATAS (Response)                                               │
│                                                                           │
│  9. BengkelRepository return (bengkels, total, nil)                       │
│  10. BengkelService: tambah TotalReviews, wrap di PaginatedResponse       │
│  11. BengkelHandler: utils.SuccessResponse(200, "", result)              │
│  12. Logger Middleware: log "[BENGKEL] method=GET path=/api/bengkel ..." │
│  13. ErrorHandler: cek c.Errors (kosong) → tidak ada response tambahan   │
│  14. GIN Response Writer: JSON response                                  │
└────────────────────────────────────────────────────────────────────────────┘
                                   │
                                   ▼
┌────────────────────────────────────────────────────────────────────────────┐
│  RESPONSE KE FRONTEND                                                      │
│                                                                           │
│  {                                                                        │
│    "success": true,                                                       │
│    "data": {                                                              │
│      "data": [                                                            │
│        {                                                                  │
│          "id": 1,                                                         │
│          "name": "AHASS Honda Jaya Abadi",                               │
│          "category": { "id": 3, "name": "Honda" },                       │
│          "user": { "id": 2, "name": "Budi Santoso" },                    │
│          "region": { "id": 101, "name": "Cicadas", "type": "district" },│
│          "latitude": -6.9175,                                            │
│          "longitude": 107.6191,                                          │
│          "rating": 4.5,                                                  │
│          "total_reviews": 2,                                             │
│          ...                                                             │
│        }                                                                 │
│      ],                                                                  │
│      "total": 5,                                                         │
│      "page": 1,                                                          │
│      "limit": 10,                                                        │
│      "total_pages": 1                                                    │
│    }                                                                     │
│  }                                                                       │
└────────────────────────────────────────────────────────────────────────────┘
```

---

## 11. Analisis Mendalam Per File Penting

### 11.1 `cmd/server/main.go` (Entry Point)

**Tujuan**: Starting point aplikasi server

**Alur**:
1. `config.Load()` - Baca file `.env`
2. `database.Connect(cfg)` - Koneksi ke PostgreSQL via GORM
3. `database.Migrate(db)` - AutoMigrate model + seed data
4. `routes.Setup(db, cfg)` - Setup semua route, middleware, handler
5. `r.Run(":" + cfg.Port)` - Start HTTP server

### 11.2 `internal/config/config.go`

**Tujuan**: Singleton untuk konfigurasi aplikasi

**Fungsi utama**: `Load()` membaca environment variable dengan default value

**Relasi**: Digunakan oleh semua package yang butuh konfigurasi (database, auth, handler)

### 11.3 `internal/database/database.go`

**Tujuan**: Inisialisasi database dan migrasi

**Fungsi penting**:
- `Connect()`: Buat DSN dari config, buka koneksi GORM dengan driver PostgreSQL (PreferSimpleProtocol), buat extension PostGIS
- `Migrate()`: Session silent untuk AutoMigrate, tambah kolom latitude/longitude ke regions (jika belum ada), AutoMigrate semua model, seed data

**Catatan**: PostGIS extension dibuat dengan `CREATE EXTENSION IF NOT EXISTS postgis`. Jika gagal (PostGIS tidak tersedia), hanya warning.

### 11.4 `internal/database/seed_regions.go` (716 baris)

**Tujuan**: Seed data wilayah Indonesia (38 provinsi, ~120 kota, ~500 kecamatan)

**Data**: Hardcoded dalam bentuk maps:
- `provinceCoords`: 38 provinsi dengan koordinat
- `cityCoords`: Kota/kabupaten dengan koordinat + parent province
- `districtCoords`: Kecamatan dengan parent city (menggunakan compound key: `"cityID:districtName"`)

**Fungsi**:
- Meratakan data ke dalam array `regions[]`
- Menggunakan `db.CreateInBatches(regions, 100)` untuk batch insert

### 11.5 `internal/routes/routes.go`

**Tujuan**: Definisi semua route dan dependency injection

**Struktur**:
1. Buat instance Gin dengan default middleware
2. Tambah middleware global: CORS, ErrorHandler, Logger
3. Inisialisasi semua repository (6 repositori)
4. Inisialisasi semua service (7 service)
5. Inisialisasi semua handler (8 handler)
6. Setup route groups:
   - Public: `/api/auth`, `/api/categories`, `/api/stats`, `/api/regions`, `/api/bengkel` (GET)
   - Authenticated: `/api/auth/me`, `/api/bengkel` (POST/PUT/DELETE), `/api/owner/*`, `/api/booking*`
   - Admin: `/api/admin/*`
   - Static: `/uploads`

### 11.6 `internal/utils/response.go`

**Tujuan**: Standardisasi format response JSON

```go
type APIResponse struct {
    Success bool        `json:"success"`
    Message string      `json:"message,omitempty"`
    Data    interface{} `json:"data,omitempty"`
    Error   string      `json:"error,omitempty"`
}
```

- `SuccessResponse(c, status, message, data)` → `{ success: true, message, data }`
- `ErrorResponse(c, status, error)` → `{ success: false, error }`

### 11.7 `internal/utils/jwt.go`

**Tujuan**: Generate JWT token

**Flow**:
1. Parse durasi expiry dari config (default 24h)
2. Buat Claims: UserID + Role + IssuedAt + ExpiresAt
3. Sign dengan HS256 dan secret key

### 11.8 `internal/models/` (Semua Model)

**Tujuan**: Definisi struktur data yang langsung mapping ke tabel database via GORM

**Key Points**:
- `gorm:"primaryKey"` untuk auto-increment ID
- `gorm:"foreignKey:UserID"` untuk relasi
- `gorm:"-"` untuk field yang tidak disimpan di database (TotalReviews)
- `json:"-"` untuk field yang tidak dikirim ke response (PasswordHash)

---

## 12. Ringkasan Arsitektur

### 12.1 Diagram Arsitektur

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         BENGKELGIS ARCHITECTURE                          │
└─────────────────────────────────────────────────────────────────────────┘

┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Frontend    │────▶│   Backend    │────▶│  PostgreSQL  │
│   React 19    │◀────│   Go + Gin   │◀────│   + PostGIS  │
│   Vite        │ HTTP│   :8080      │ SQL │              │
│   :3000       │     │              │     │              │
├──────────────┤     ├──────────────┤     ├──────────────┤
│ SPA Client   │     │ REST API     │     │ Relational   │
│ Axios HTTP   │     │ JSON Response│     │ + Spatial    │
│ Leaflet Map  │     │ JWT Auth     │     │ GORM ORM     │
└──────────────┘     └──────────────┘     └──────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                       BACKEND LAYERS                                     │
│                                                                          │
│  ┌──────────────────────────────────────────────────────┐                │
│  │                     ROUTES                            │                │
│  │            routes.go - endpoint definitions            │                │
│  └────────────────────────┬─────────────────────────────┘                │
│                           │                                              │
│  ┌────────────────────────▼─────────────────────────────┐                │
│  │                   MIDDLEWARE                           │                │
│  │  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────────┐   │                │
│  │  │CORS  │ │Logger│ │Error │ │Auth  │ │RateLimit │   │                │
│  │  └──────┘ └──────┘ └──────┘ └──────┘ └──────────┘   │                │
│  └────────────────────────┬─────────────────────────────┘                │
│                           │                                              │
│  ┌────────────────────────▼─────────────────────────────┐                │
│  │                    HANDLERS                            │                │
│  │  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌───┐│                │
│  │  │Auth  │ │Bengke│ │Bookng│ │Categ │ │Region│ │Adm││                │
│  │  └──────┘ └──────┘ └──────┘ └──────┘ └──────┘ └───┘│                │
│  └────────────────────────┬─────────────────────────────┘                │
│                           │                                              │
│  ┌────────────────────────▼─────────────────────────────┐                │
│  │                    SERVICES                            │                │
│  │  Business Logic: validasi, transisi status, stats     │                │
│  └────────────────────────┬─────────────────────────────┘                │
│                           │                                              │
│  ┌────────────────────────▼─────────────────────────────┐                │
│  │                  REPOSITORIES                         │                │
│  │  GORM Queries: CRUD, filter, pagination, Haversine   │                │
│  └────────────────────────┬─────────────────────────────┘                │
│                           │                                              │
│  ┌────────────────────────▼─────────────────────────────┐                │
│  │              DATABASE (PostgreSQL + PostGIS)           │                │
│  │  6 tables: users, categories, regions, bengkels,      │                │
│  │  reviews, bookings                                    │                │
│  └───────────────────────────────────────────────────────┘                │
└─────────────────────────────────────────────────────────────────────────┘
```

### 12.2 Prinsip Arsitektur

1. **Separation of Concerns**: Setiap layer punya tanggung jawab spesifik:
   - Handler: HTTP concern (parse request, format response)
   - Service: Business logic
   - Repository: Data access (GORM queries)

2. **Dependency Injection**: Repository di-inject ke Service, Service di-inject ke Handler, semua di wiring di routes.go

3. **Stateless**: Server tidak menyimpan state session. Semua state di database. Autentikasi via JWT yang di-verify setiap request.

4. **Layered Request Flow**: Request mengalir dari atas ke bawah (Handler → Service → Repository → DB) dan kembali ke atas.

5. **Standard Response Format**: Semua endpoint mengembalikan format JSON yang konsisten `{ success, message, data/error }`.

---

## 13. Temuan dan Saran Perbaikan

### 13.1 Masalah Keamanan

| No | Masalah | Lokasi | Deskripsi | Saran |
|----|---------|--------|-----------|-------|
| 1 | **Tidak ada validasi file upload** | `bengkel_handler.go` | Upload foto tidak memvalidasi MIME type, ekstensi, atau ukuran file. Attacker bisa upload file berbahaya. | Validasi MIME type, batasi ukuran (max 5MB), cek ekstensi file |
| 2 | **CORS AllowOrigins: "*"** | `routes.go` | Mengizinkan semua origin. Di production sebaiknya dibatasi ke domain frontend. | Set ke domain spesifik di production |
| 3 | **Password tidak ada minimum complexity** | `dto/auth.go` | Hanya min 6 karakter, tanpa validasi kompleksitas | Tambah validasi: huruf besar, angka, simbol |
| 4 | **Tidak ada rate limiting aktif** | `middleware/ratelimit.go` | Middleware rate limiter sudah dibuat tapi tidak dipasang di routes.go | Pasang rate limiter untuk endpoint login/register |

### 13.2 Masalah Arsitektur

| No | Masalah | Lokasi | Deskripsi | Saran |
|----|---------|--------|-----------|-------|
| 5 | **PostGIS tidak digunakan optimal** | `bengkel_repository.go` | Kolom `geom` (GEOMETRY) auto-generated tapi query nearby menggunakan Haversine manual. Padahal PostGIS punya `ST_Distance` yang lebih efisien. | Gunakan `ST_DWithin` dan `ST_Distance` dengan spatial index |
| 6 | **Haversine formula repetitive** | `bengkel_repository.go` | Rumus yang sama ditulis 2x dalam satu query (SELECT dan WHERE). Bisa diextract ke subquery. | Gunakan subquery: `SELECT * FROM (SELECT b.*, haversine(...) as distance FROM bengkels b) sub WHERE distance <= radius` |
| 7 | **LoadRelations manual di FindNearby** | `bengkel_repository.go` | Setelah query raw SQL, melakukan manual loading relasi (category, user, region). Repot dan rawan bug. | Gunakan GORM raw query dengan JOIN atau Preload setelah Scan |
| 8 | **SeedRegions hardcoded 716 baris** | `seed_regions.go` | Data wilayah hardcoded sebagai Go maps. Sulit diupdate dan membuat binary besar. | Pisahkan ke file JSON/CSV dan load saat seed |
| 9 | **Tidak ada transaction untuk operasi multi-table** | `bengkel_repository.go` | Delete bengkel: hapus review dulu, lalu hapus bengkel. Jika gagal di tengah, data inconsistent. | Gunakan `db.Transaction()` |
| 10 | **Tidak ada soft delete** | Semua repository | Data dihapus permanen (hard delete). Tidak ada kolom `deleted_at`. | Implement soft delete (GORM `gorm.DeletedAt`) |
| 11 | **No caching layer** | Backend | Tidak ada cache (Redis atau in-memory). Setiap request query ke database. | Tambah Redis cache untuk data yang jarang berubah (region, categories) |
| 12 | **Error handling minimal** | `bengkel_handler.go` | Error dari service hanya dibungkus "Gagal memuat data" tanpa detail. Debugging sulit. | Log error detail, return error message yang lebih informatif |

### 13.3 Masalah Kode

| No | Masalah | Lokasi | Deskripsi | Saran |
|----|---------|--------|-----------|-------|
| 13 | **Duplicate admin handlers** | `admin_handler.go` vs `user_handler.go` | `ListAllUsers` ada di user_handler tapi juga hanya admin yang akses. Inconsistent. | Pindahkan admin-specific handlers ke admin_handler |
| 14 | **Ownership check logic ganda** | `bengkel_service.go` dan `booking_service.go` | Logika pengecekan kepemilikan diulang di beberapa tempat. | Extract ke helper function |
| 15 | **Tidak ada unit test** | Seluruh project | Tidak ada file `*_test.go` | Tambah unit test untuk service dan repository |
| 16 | **Magic string "pending"** | `booking_service.go` | Status booking menggunakan string literal. Rawan typo. | Sudah ada constants `BookingStatus`, gunakan secara konsisten |
| 17 | **fmt.Printf untuk logging** | `bengkel_handler.go:137` | Debug print dengan `fmt.Printf` yang tidak seharusnya ada di production | Hapus atau ganti dengan log.Printf |
| 18 | **Tidak ada API versioning** | `routes.go` | Semua endpoint di `/api/`. Jika ada perubahan breaking, client harus update. | Gunakan `/api/v1/` |
| 19 | **Mixed case JSON response** | `response.go` | Field `success` lowercase, `message` lowercase. Inconsistent dengan beberapa response manual. | Konsisten dengan semua response |
| 20 | **GORM AutoMigrate vs Manual Migration** | `database.go` | GORM AutoMigrate otomatis buat/ubah tabel. Berbahaya di production karena bisa hapus data. | Gunakan migration file terpisah untuk production |

---

## 14. Kemungkinan Pertanyaan Dosen

### A. Arsitektur & Desain

**Q1: Jelaskan arsitektur backend secara keseluruhan!**

**Jawaban**: Backend menggunakan layered architecture (N-Tier) dengan 4 layer: Handler, Service, Repository, Database. Aliran request: HTTP Request masuk → middleware (CORS, Logger, ErrorHandler, Auth) → Handler (parse request, validasi, format response) → Service (business logic) → Repository (GORM queries) → Database (PostgreSQL + PostGIS). Response kembali ke atas. Tujuannya separation of concerns: setiap layer punya tanggung jawab spesifik dan bisa diuji secara independen.

**Q2: Mengapa memilih Go (Golang) untuk backend?**

**Jawaban**: Go dipilih karena: (1) Performa tinggi, cocok untuk API server yang handling banyak concurrent request dengan goroutine, (2) Compile time cepat, (3) Binary size kecil, mudah di-deploy, (4) Type system yang kuat mencegah banyak bug di compile-time, (5) Standard library lengkap untuk HTTP server, (6) GORM sebagai ORM yang mature, (7) Ekosistem Go untuk web development (Gin framework) cukup matang.

**Q3: Kenapa menggunakan Gin framework?**

**Jawaban**: Gin adalah salah satu HTTP framework paling populer untuk Go dengan performa tinggi (berbasis httprouter). Alasan: (1) Routing yang cepat dengan Radix tree, (2) Middleware support yang baik (chain pattern), (3) Built-in request validation (ShouldBindJSON dengan struct tags), (4) JSON rendering yang optimized, (5) Error management yang terstruktur, (6) Community yang besar dan dokumentasi lengkap.

**Q4: Jelaskan perbedaan Handler, Service, dan Repository!**

**Jawaban**: Handler (controller) bertanggung jawab untuk HTTP concerns: menerima request, parse parameters, validasi input dasar, panggil service, format response JSON. Service berisi business logic: validasi bisnis (misal: transisi status booking), orchestrasi multi-repository, kalkulasi data (misal: rating rata-rata). Repository bertanggung jawab untuk akses data: query database via GORM, filter, pagination, sorting. Handler tidak langsung memanggil repository, selalu melalui service.

**Q5: Bagaimana dependency injection dilakukan?**

**Jawaban**: Dependency injection dilakukan secara manual di `routes.go`. Pattern: `Repo := NewRepository(db)` → `Service := NewService(repo, ...)` → `Handler := NewHandler(service)`. Semua wiring dilakukan sekali di awal aplikasi. Tidak menggunakan framework DI seperti Wire atau Uber Fx. Keuntungan: explicit dependencies, mudah di-track. Kekurangan: manual dan bisa jadi banyak kode untuk project besar.

### B. Database

**Q6: Jelaskan schema database dan relasi antar tabel!**

**Jawaban**: Ada 6 tabel: users, categories, regions, bengkels, reviews, bookings. Relasi: User 1-to-M Bengkel (pemilik), User 1-to-M Review (penulis), User 1-to-M Booking (pembuat). Category 1-to-M Bengkel. Region (self-referencing, parent-child) 1-to-M Bengkel. Bengkel 1-to-M Review, Bengkel 1-to-M Booking. Category self-referencing untuk hierarki (Bengkel Resmi → Honda/Toyota/dll). Region self-referencing untuk hierarki wilayah (provinsi → kota → kecamatan).

**Q7: Bagaimana cara query bengkel berdasarkan wilayah?**

**Jawaban**: Bengkel memiliki `region_id` yang merujuk ke tabel regions dengan tipe "district" (kecamatan). Untuk filter berdasarkan kecamatan: `WHERE region_id = ?`. Untuk kota: subquery `WHERE region_id IN (SELECT id FROM regions WHERE type='district' AND parent_id = ?)`. Untuk provinsi: subquery 2 level: `WHERE region_id IN (SELECT id FROM regions WHERE type='district' AND parent_id IN (SELECT id FROM regions WHERE type='city' AND parent_id = ?))`. Ini memungkinkan filter di level manapun.

**Q8: Jelaskan mekanisme PostGIS di project ini!**

**Jawaban**: PostGIS digunakan untuk: (1) Kolom `geom GEOMETRY(Point, 4326)` di tabel bengkels yang auto-generated dari latitude dan longitude menggunakan `ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)`, (2) GIST index pada kolom geom untuk spatial query. Namun, query nearby tidak menggunakan PostGIS spatial function (`ST_Distance`, `ST_DWithin`) melainkan Haversine formula manual. Kolom geom dan index sudah ready jika ingin migrasi ke PostGIS spatial query di masa depan.

**Q9: Bagaimana cara menghitung rating rata-rata bengkel?**

**Jawaban**: Saat user membuat review baru, ReviewService.Create() menyimpan review, lalu memanggil `BengkelService.UpdateRating(bengkelID)`. UpdateRating akan menghitung `SELECT COALESCE(AVG(rating), 0) FROM reviews WHERE bengkel_id = ?` dan meng-update field `rating` di tabel bengkels. Jadi rating bengkel selalu sinkron dengan data review terkini.

**Q10: Bagaimana cara kerja self-referencing di tabel categories dan regions?**

**Jawaban**: Kedua tabel memiliki kolom `parent_id` yang merupakan foreign key ke `id` di tabel yang sama. Untuk categories: parent Bengkel Resmi (id=1) → children Honda, Toyota (parent_id=1). Untuk regions: province (Jawa Barat, parent_id=NULL) → cities (Kota Bandung, parent_id=id_province) → districts (Cicadas, parent_id=id_city). GORM Preload("Children") bisa mengambil semua child secara rekursif.

### C. Autentikasi & Otorisasi

**Q11: Bagaimana cara kerja JWT di project ini?**

**Jawaban**: JWT menggunakan algoritma HS256 (HMAC-SHA256). Claims: user_id (uint) dan role (string: admin/owner/customer). Token di-sign dengan secret key dari .env. Expiry default 24 jam. Token dikirim via header `Authorization: Bearer <token>`. Middleware AuthMiddleware mem-parse dan mem-verify token setiap request, lalu set `user_id` dan `role` ke Gin context untuk digunakan handler.

**Q12: Bagaimana cara handling jika token expired?**

**Jawaban**: Saat token expired, `jwt.ParseWithClaims()` akan return error. AuthMiddleware akan return 401 "Invalid or expired token". Frontend Axios interceptor menangkap response 401, menghapus token dari localStorage, dan redirect ke halaman login. Tidak ada refresh token mechanism, user harus login ulang.

**Q13: Bagaimana cara mengecek kepemilikan (ownership)?**

**Jawaban**: Ownership check dilakukan di service layer dengan membandingkan `c.GetUint("user_id")` dengan `bengkel.UserID` (atau `booking.UserID`). Untuk admin, pengecekan dilewati. Contoh di BengkelService.Update: jika role != admin dan bengkel.UserID != userID, return error. Pattern ini memastikan owner hanya bisa mengedit bengkel miliknya sendiri.

**Q14: Jelaskan cara kerja RoleMiddleware!**

**Jawaban**: RoleMiddleware menerima variadic parameter `roles...models.UserRole`. Setelah AuthMiddleware menjalankan dan set `role` di context, RoleMiddleware mengambil role user dari context. Jika role user termasuk dalam daftar roles yang diizinkan, request dilanjutkan (`c.Next()`). Jika tidak, return 403 Forbidden.

**Q15: Bagaimana cara registrasi user dengan role owner?**

**Jawaban**: Endpoint POST `/api/auth/register` menerima field `role` (opsional, default customer). Di DTO ada validasi `oneof=customer owner` untuk field role (admin tidak bisa register langsung). Di AuthService.Register, jika role = "owner", set `user.Role = RoleOwner`. Di seeder, admin dibuat langsung dengan role admin.

### D. Endpoint & Business Logic

**Q16: Jelaskan endpoint pencarian bengkel dan filter yang tersedia!**

**Jawaban**: GET `/api/bengkel` dengan query parameters: search (ILIRE name), category_id, region_id (district), province_id, city_id, kecamatan, sort_by, sort_dir, page, limit. Filter wilayah menggunakan subquery bertingkat untuk menangani 3 level (province/city/district). Default sort by created_at DESC. Limit maksimal 50. Response paginated.

**Q17: Jelaskan endpoint nearby bengkel!**

**Jawaban**: GET `/api/bengkel/nearby?lat=-6.9&lng=107.6&radius=5&limit=20`. Menggunakan Haversine formula untuk menghitung jarak antara koordinat user dan setiap bengkel dalam kilometer. Radius default 5 km. Hasil diurutkan berdasarkan jarak terdekat. Response tidak paginated, langsung array bengkel dengan field distance.

**Q18: Bagaimana validasi transisi status booking?**

**Jawaban**: Validasi ada di `BookingService.isValidTransition()`. Status machine: Pending → Confirmed, Cancelled. Confirmed → Completed, Cancelled. Completed dan Cancelled adalah status final (tidak ada transisi). Jika transisi tidak valid, return error "transisi status tidak valid". Validasi ini mencegah perubahan status yang tidak sesuai business process.

**Q19: Siapa yang bisa membatalkan booking?**

**Jawaban**: Customer bisa membatalkan booking miliknya sendiri (via PUT `/api/bookings/:id/cancel`) jika status masih pending atau confirmed. Owner bisa membatalkan booking yang masuk ke bengkelnya (via PUT `/api/owner/bookings/:id/status` dengan status "cancelled") dengan syarat yang sama. Admin bisa membatalkan booking apapun (via akses langsung ke repository).

**Q20: Bagaimana cara owner melihat booking yang masuk?**

**Jawaban**: Owner memanggil GET `/api/owner/bookings` dengan AuthMiddleware + RoleMiddleware(owner). BookingRepository.FindByOwnerID melakukan JOIN: `JOIN bengkels ON bengkels.id = bookings.bengkel_id WHERE bengkels.user_id = ?`. Jadi owner hanya melihat booking untuk bengkel yang dimilikinya. Bisa filter berdasarkan status booking.

### E. Middleware

**Q21: Sebutkan dan jelaskan semua middleware yang ada!**

**Jawaban**: Ada 4 middleware: (1) CORS - mengizinkan cross-origin request, (2) ErrorHandler - menangkap error dari Gin context dan return 500 JSON, (3) LoggerMiddleware - log request method, path, status, duration untuk endpoint tertentu, (4) AuthMiddleware + RoleMiddleware - JWT verification dan role checking. Ada juga RateLimiter yang sudah dibuat tapi belum diaktifkan.

**Q22: Bagaimana cara middleware auth dipasang di route group?**

**Jawaban**: Di routes.go: `authAPI := r.Group("/api"); authAPI.Use(middleware.AuthMiddleware(cfg))`. Semua route di group ini akan menjalankan AuthMiddleware terlebih dahulu. RoleMiddleware dipasang per-endpoint: `authAPI.POST("/bengkel", middleware.RoleMiddleware(admin, owner), handler.Create)`. Urutan: AuthMiddleware dulu (set user_id & role), baru RoleMiddleware (cek role).

**Q23: Jelaskan mekanisme rate limiter!**

**Jawaban**: RateLimiter menggunakan map `visitors[IP] → { count, lastSeen }`. Setiap request: increment count untuk IP tersebut. Jika dalam window waktu (default 1 menit) count melebihi limit (default 100), return 429 Too Many Requests. Ada cleanup goroutine berjalan setiap 1 menit untuk membersihkan data expired.

### F. Query & Performance

**Q24: Apa itu Haversine formula dan bagaimana implementasinya?**

**Jawaban**: Haversine formula menghitung jarak lingkaran besar (great-circle distance) antara dua titik di permukaan bumi. Rumus: `a = sin²(Δlat/2) + cos(lat1)·cos(lat2)·sin²(Δlon/2); c = 2·atan2(√a, √(1-a)); d = R·c` dimana R = 6371 km (radius bumi). Implementasi di repository menggunakan query SQL raw.

**Q25: Bagaimana cara mengoptimasi query pencarian bengkel?**

**Jawaban**: Saat ini: (1) Index pada kolom yang sering di-filter (category_id, region_id, kecamatan), (2) Pagination (LIMIT/OFFSET) untuk membatasi data, (3) Preload hanya relasi yang diperlukan. Saran optimasi: (1) Gunakan PostGIS spatial index untuk query nearby, (2) Composite index pada (name, category_id), (3) Caching untuk data yang jarang berubah.

**Q26: Apa perbedaan GORM AutoMigrate dengan migration manual?**

**Jawaban**: AutoMigrate (GORM): otomatis membuat/mengubah tabel berdasarkan model struct. Cepat untuk development tapi berbahaya di production (bisa hapus kolom). Migration manual (SQL di migrations/001_initial.sql): terkontrol, bisa versioning, aman di production. Project ini menggunakan AutoMigrate untuk development, dan menyediakan SQL migration sebagai referensi.

### G. Data & Seeder

**Q27: Bagaimana data wilayah Indonesia di-seed?**

**Jawaban**: Data wilayah di-hardcode di `seed_regions.go` (716 baris) dalam bentuk map: `provinceCoords` (38 provinsi), `cityCoords` (~120 kota), `districtCoords` (~500 kecamatan). Saat aplikasi pertama dijalankan (di database.Migrate()), jika tabel regions kosong, data di-insert dalam batch. Hierarki dibangun dengan parent_id: province → city (parent_id = province_id) → district (parent_id = city_id).

**Q28: Data testing apa saja yang tersedia?**

**Jawaban**: 5 users: admin (admin@bengkel.com), 2 owners (budi@bengkel.com, siti@bengkel.com), 2 customers (ahmad@email.com, dewi@email.com). Semua password: "password123". 15 bengkel (5 di Bandung, 10 di Denpasar) dengan berbagai kategori. 3 sample reviews. Kategori: Bengkel Resmi dengan 10 sub-kategori (Honda, Toyota, Yamaha, dll) dan Bengkel Umum.

### H. Error Handling & Testing

**Q29: Bagaimana standarisasi format response?**

**Jawaban**: Semua response menggunakan struct `dto.APIResponse` dengan format: `{ success: bool, message: string (opsional), data: any (opsional), error: string (opsional) }.` Untuk sukses: `{ success: true, message: "...", data: ... }`. Untuk error: `{ success: false, error: "..." }`. Untuk paginated: `{ success: true, data: { data: [], total, page, limit, total_pages } }`. Konsisten di semua endpoint.

**Q30: Bagaimana penanganan error di backend?**

**Jawaban**: Ada 3 level: (1) Handler: menangkap error dari service dan return response error yang sesuai (400/401/403/404/500), (2) ErrorHandler middleware: menangkap error dari Gin context dan return 500 jika belum ada response, (3) Service: return error dengan pesan deskriptif. Tidak ada panic recovery (Gin sudah handle panic secara default).

### I. Upload & File

**Q31: Bagaimana mekanisme upload foto bengkel?**

**Jawaban**: Endpoint POST `/api/bengkel/:id/foto` dengan Content-Type multipart/form-data. Handler mengambil file dari `c.FormFile("foto")`, generate nama unik dengan UUID (`bengkel_{id}_{uuid[:8]}{ext}`), simpan ke direktori `uploads/`, update `foto_url` di database. Jika sebelumnya sudah ada foto, file lama dihapus. File bisa diakses via `/uploads/{filename}`.

**Q32: Apa kekurangan implementasi upload saat ini?**

**Jawaban**: Kekurangan: (1) Tidak ada validasi tipe file (MIME check), (2) Tidak ada batasan ukuran file, (3) Tidak ada kompresi/resize gambar, (4) Tidak ada validasi dimensi, (5) File disimpan di local disk (tidak menggunakan cloud storage seperti S3/Cloudinary), (6) Tidak ada virus scan.

### J. Konfigurasi & Deployment

**Q33: Bagaimana cara konfigurasi aplikasi?**

**Jawaban**: Konfigurasi via file `.env` di root backend. Config.Load() membaca environment variable dengan `os.Getenv()` dan fallback default value. Variabel yang dikonfigurasi: DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME, DB_SCHEMA, DB_SSLMODE, DB_LOG_LEVEL, JWT_SECRET, JWT_EXPIRY, PORT, UPLOAD_DIR.

**Q34: Bagaimana cara menjalankan aplikasi?**

**Jawaban**: Prasyarat: PostgreSQL dengan PostGIS extension. Langkah: (1) `cd backend`, (2) Copy `.env.example` ke `.env` (jika ada), (3) `go mod download`, (4) `go run cmd/create-db/main.go` untuk buat database (opsional), (5) `go run cmd/server/main.go` untuk start server di port 8080. Database dan migrasi otomatis di-handle saat server start.

**Q35: Bagaimana cara deploy aplikasi ini?**

**Jawaban**: Backend: `go build -o server cmd/server/main.go` menghasilkan binary executable. Tinggal jalankan di server. Environment variable di-set di production. Untuk Supabase (seperti di .env): konek ke Supabase PostgreSQL, nonaktifkan AutoMigrate, jalankan migration manual. Frontend di-build dengan `npm run build` dan di-serve oleh Nginx atau backend static file serving.

### K. Pertanyaan Analisis

**Q36: Apa kelebihan dan kekurangan arsitektur backend ini?**

**Jawaban**: Kelebihan: Separation of concerns jelas, mudah di-test per layer, kode terstruktur, dependency injection membuat kode modular. Kekurangan: Boilerplate cukup banyak, untuk fitur sederhana harus melalui 4 layer, tidak ada caching layer, transaction tidak digunakan secara konsisten, tidak ada event bus untuk komunikasi antar service.

**Q37: Bagaimana jika ingin menambah role baru (misal: mekanik)?**

**Jawaban**: (1) Tambah constant di `models/user.go`: `RoleMechanic UserRole = "mechanic"`, (2) Tambah role di validasi DTO auth jika perlu register, (3) Tambah middleware RoleMiddleware di endpoint yang perlu diakses mekanik, (4) Buat fitur baru sesuai kebutuhan (misal: mekanik bisa update status booking), (5) Update seeder jika perlu.

**Q38: Bagaimana cara skala aplikasi ini?**

**Jawaban**: (1) Database: tambah indexing, implement query optimization, read replicas, (2) Caching: Redis untuk data statis (region, categories), (3) Horizontal scaling: Go stateless, bisa multiple instance dengan load balancer, (4) Connection pooling: GORM sudah handle pool via pgx, (5) File storage: pindah ke cloud storage (S3, Cloudinary), (6) API Gateway untuk rate limiting, auth, logging terpusat.

**Q39: Bagaimana cara testing backend?**

**Jawaban**: Saat ini belum ada test. Testing bisa dilakukan dengan: (1) Unit test: test service dan repository dengan mock database (go-sqlmock), (2) Integration test: test handler dengan test HTTP server (httptest), (3) Database test: test repository dengan test container PostgreSQL. Pattern: `xxx_test.go` di package yang sama, fungsi `TestXxx(t *testing.T)`.

**Q40: Apakah ada idempotency untuk endpoint booking?**

**Jawaban**: Tidak ada. Jika user mengirim request booking 2x, akan terbuat 2 booking dengan data yang sama. Untuk mencegah duplikasi, bisa: (1) Unique constraint pada (user_id, bengkel_id, booking_date, booking_time), (2) Idempotency key di header, (3) Check di service sebelum create.

**Q41: Bagaimana cara handle jika PostGIS tidak tersedia?**

**Jawaban**: Di `database.go`, `db.Exec("CREATE EXTENSION IF NOT EXISTS postgis")` jika gagal hanya log warning. Kolom `geom` di migrate SQL menggunakan `GENERATED ALWAYS AS` tapi GORM tidak membuat kolom ini secara otomatis. Jadi jika PostGIS tidak ada, kolom geom tidak akan dibuat, tapi latitude/longitude tetap berfungsi untuk query Haversine manual.

**Q42: Jelaskan perbedaan antara dto dan models!**

**Jawaban**: Models adalah representasi tabel database (ORM mapping). DTO (Data Transfer Object) adalah representasi data yang masuk/keluar dari API. Perbedaan: (1) Models punya GORM tags, DTO punya JSON binding tags, (2) Models bisa berisi field yang tidak diexpose (PasswordHash), DTO hanya field yang perlu, (3) DTO bisa punya validasi (binding:"required"), (4) DTO memisahkan internal representation dari API contract.

**Q43: Bagaimana cara kerja pagination?**

**Jawaban**: Parameter: page (default 1), limit (default 10). Backend menghitung offset = (page - 1) * limit. Query `LIMIT limit OFFSET offset`. Total data dihitung dengan `COUNT(*)` tanpa limit/offset. Total pages = ceil(total / limit). Response: `{ data[], total, page, limit, total_pages }`. Limit maksimal 50 untuk mencegah overload.

**Q44: Jelaskan validasi request di Go menggunakan Gin!**

**Jawaban**: Gin menggunakan `c.ShouldBindJSON(&req)` yang mapping JSON body ke struct DTO berdasarkan JSON tags. Validasi menggunakan struct tags: `binding:"required"`, `binding:"email"`, `binding:"min=6"`, `binding:"oneof=customer owner"`. Jika validasi gagal, return error 400 dengan detail field yang salah. Backend menggunakan library `go-playground/validator/v10` di belakang layar.

**Q45: Bagaimana cara mengupdate sebagian field bengkel (partial update)?**

**Jawaban**: UpdateBengkelRequest memiliki semua field opsional (tanpa required). Di BengkelService.Update, hanya field yang tidak kosong yang di-update: `if req.Name != "" { bengkel.Name = req.Name }`. Untuk field boolean (is_active), menggunakan pointer atau field terpisah. Kemudian `repo.Update(bengkel)` dengan `db.Save()` yang akan mengupdate semua field.

**Q46: Apa yang terjadi jika admin menghapus user yang memiliki bengkel?**

**Jawaban**: Tabel bengkels memiliki `user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE`. Jadi jika user dihapus, semua bengkel milik user tersebut juga akan terhapus (CASCADE). Ini bisa berbahaya. Sebaiknya gunakan `ON DELETE SET NULL` atau soft delete. Reviews dan bookings juga memiliki ON DELETE CASCADE.

**Q47: Bagaimana cara menambah endpoint baru?**

**Jawaban**: Langkah: (1) Buat DTO request/response di `dto/`, (2) Tambah method query di repository, (3) Tambah method business logic di service, (4) Tambah handler function, (5) Daftarkan route di `routes.go` dengan middleware yang sesuai, (6) Tambah service call di frontend.

**Q48: Jelaskan proses dari request hingga response di endpoint booking!**

**Jawaban**: (1) POST `/api/bengkel/:id/bookings` dengan body JSON, (2) AuthMiddleware verify JWT, set user_id, (3) BookingHandler.Create: parse param id dan body, validasi, (4) BookingService.Create: cek bengkel exists via BengkelRepository, buat booking status pending via BookingRepository, (5) Return booking dengan preload bengkel, (6) Response 201 Created.

**Q49: Mengapa menggunakan GORM dan bukan SQL murni?**

**Jawaban**: GORM dipilih karena: (1) Mengurangi boilerplate query SQL, (2) AutoMigrate untuk development cepat, (3) Preload untuk eager loading relasi, (4) Transaction support, (5) Mapping struct ke tabel otomatis, (6) Hooks (BeforeCreate, AfterUpdate). Tapi untuk query kompleks (Haversine, subquery bertingkat), tetap menggunakan Raw SQL.

**Q50: Apakah ada rencana untuk menambah WebSocket atau real-time fitur?**

**Jawaban**: Saat ini belum ada. Fitur real-time berguna untuk: notifikasi booking baru ke owner, update status booking real-time ke customer. Implementasi bisa menggunakan: (1) Server-Sent Events (SSE) untuk notifikasi satu arah, (2) WebSocket dengan Gorilla WebSocket untuk komunikasi dua arah, (3) Firebase Cloud Messaging untuk push notification mobile.

### L. Pertanyaan Lanjutan

**Q51: Bagaimana mekanisme error handling untuk database connection loss?**

**Jawaban**: GORM/pgx memiliki connection pool dengan auto-reconnect. Jika koneksi terputus, query berikutnya akan membuat koneksi baru. Tapi jika database down, query akan return error. Error ini akan ditangkap oleh handler dan return 500. Tidak ada retry mechanism di aplikasi.

**Q52: Bagaimana cara meng-handle concurrent request (race condition)?**

**Jawaban**: Potensi race condition: (1) Double booking - tidak ada pencegahan, (2) Update rating - operasi atomik di database level (AVG + UPDATE). Saat ini tidak ada locking mechanism. Untuk mencegah race condition: (1) Optimistic locking dengan version column, (2) Pessimistic locking dengan `SELECT ... FOR UPDATE`, (3) Database transaction untuk operasi atomik.

**Q53: Bagaimana cara logging dan monitoring?**

**Jawaban**: Logging menggunakan package `log` bawaan Go. LoggerMiddleware mencatat request method, path, status, duration untuk endpoint tertentu. Tidak ada structured logging (JSON), log level, atau external logging service. Saran: gunakan zerolog atau zap untuk structured logging, integrasi dengan Sentry/Datadog untuk monitoring.

**Q54: Jelaskan cara handle CORS di backend!**

**Jawaban**: CORS di-handle oleh `gin-contrib/cors` middleware. Konfigurasi: AllowOrigins "*" (semua origin), AllowMethods GET/POST/PUT/DELETE/OPTIONS, AllowHeaders Origin/Content-Type/Authorization, AllowCredentials true. Untuk production, AllowOrigins harus dibatasi ke domain frontend tertentu.

**Q55: Bagaimana jika ada lebih dari 1000 bengkel di database?**

**Jawaban**: Saat ini kueri FindAll sudah menggunakan pagination (limit max 50) jadi tidak masalah. Yang perlu dioptimasi: (1) FindNearby - Haversine formula menghitung semua baris, untuk 1000+ bengkel bisa lambat. Gunakan PostGIS `ST_DWithin` dengan spatial index untuk pre-filter, (2) Filter wilayah menggunakan subquery - pastikan ada index di region_id, (3) GetReviewCounts - bisa di-cache atau menggunakan COUNT langsung di query utama dengan join.

---
