package main

import (
	"fmt"
	"log"

	"golang.org/x/crypto/bcrypt"

	"github.com/indim/bengkel-gis/internal/config"
	"github.com/indim/bengkel-gis/internal/database"
	"github.com/indim/bengkel-gis/internal/models"
)

func main() {
	cfg := config.Load()
	db := database.Connect(cfg)
	database.Migrate(db)

	hash, _ := bcrypt.GenerateFromPassword([]byte("password123"), bcrypt.DefaultCost)
	hashStr := string(hash)

	// --- Seed users if not exist ---
	owners := []models.User{
		{Name: "Budi Santoso", Email: "budi@bengkel.com", PasswordHash: hashStr, Role: models.RoleOwner, Phone: "08123456790"},
		{Name: "Siti Rahayu", Email: "siti@bengkel.com", PasswordHash: hashStr, Role: models.RoleOwner, Phone: "08123456791"},
	}
	for i := range owners {
		db.Where("email = ?", owners[i].Email).FirstOrCreate(&owners[i])
	}
	owner1 := owners[0]
	owner2 := owners[1]

	database.SeedRegionsIfEmpty(db)

	// --- Seed categories if not exist ---
	bengkelResmi := models.Category{Name: "Bengkel Resmi", Slug: "bengkel-resmi"}
	db.Where("slug = ?", "bengkel-resmi").FirstOrCreate(&bengkelResmi)

	type catSeed struct {
		Name string
		Slug string
	}
	subCats := []catSeed{
		{"Honda", "honda"},
		{"Yamaha", "yamaha"},
		{"Toyota", "toyota"},
		{"Suzuki", "suzuki"},
		{"Daihatsu", "daihatsu"},
		{"Mitsubishi", "mitsubishi"},
		{"Nissan", "nissan"},
		{"BMW", "bmw"},
		{"Mercedes-Benz", "mercedes-benz"},
		{"Lainnya", "resmi-lainnya"},
	}
	for _, sc := range subCats {
		cat := models.Category{Name: sc.Name, Slug: sc.Slug, ParentID: &bengkelResmi.ID}
		db.Where("slug = ?", sc.Slug).FirstOrCreate(&cat)
	}

	bengkelUmum := models.Category{Name: "Bengkel Umum", Slug: "bengkel-umum"}
	db.Where("slug = ?", "bengkel-umum").FirstOrCreate(&bengkelUmum)

	// --- Query categories ---
	var honda, yamaha, toyota, suzuki, daihatsu, mitsubishi, nissan, umum models.Category
	db.Where("slug = ?", "honda").First(&honda)
	db.Where("slug = ?", "yamaha").First(&yamaha)
	db.Where("slug = ?", "toyota").First(&toyota)
	db.Where("slug = ?", "suzuki").First(&suzuki)
	db.Where("slug = ?", "daihatsu").First(&daihatsu)
	db.Where("slug = ?", "mitsubishi").First(&mitsubishi)
	db.Where("slug = ?", "nissan").First(&nissan)
	db.Where("slug = ?", "bengkel-umum").First(&umum)

	// --- Query Denpasar districts ---
	var denbar, densel, dentim, denut models.Region
	db.Where("name = ? AND type = ?", "Denpasar Barat", models.RegionDistrict).First(&denbar)
	db.Where("name = ? AND type = ?", "Denpasar Selatan", models.RegionDistrict).First(&densel)
	db.Where("name = ? AND type = ?", "Denpasar Timur", models.RegionDistrict).First(&dentim)
	db.Where("name = ? AND type = ?", "Denpasar Utara", models.RegionDistrict).First(&denut)

	bengkels := []models.Bengkel{
		{
			UserID:      owner1.ID,
			Name:        "Honda Prospect Denpasar",
			Description: "Pusat layanan resmi Honda di kawasan Denpasar Barat. Melayani servis rutin, ganti oli, tune-up, dan perbaikan mesin dengan teknisi bersertifikat Honda.",
			Address:     "Jl. Imam Bonjol No. 88, Denpasar Barat",
			Kecamatan:   "Denpasar Barat",
			RegionID:    &denbar.ID,
			Latitude:    -8.6530,
			Longitude:   115.1900,
			Phone:       "0361-224488",
			JamBuka:     "08:00",
			JamTutup:    "17:00",
			CategoryID:  honda.ID,
			Rating:      0,
		},
		{
			UserID:      owner1.ID,
			Name:        "Yamaha Mataram Sakti",
			Description: "Dealer dan bengkel resmi Yamaha. Menyediakan suku cadang original Yamaha, servis berkala, dan modifikasi motor.",
			Address:     "Jl. Gatot Subroto No. 12, Denpasar Utara",
			Kecamatan:   "Denpasar Utara",
			RegionID:    &denut.ID,
			Latitude:    -8.6200,
			Longitude:   115.2100,
			Phone:       "0361-234567",
			JamBuka:     "08:00",
			JamTutup:    "17:00",
			CategoryID:  yamaha.ID,
			Rating:      0,
		},
		{
			UserID:      owner2.ID,
			Name:        "Auto2000 Denpasar",
			Description: "Bengkel resmi Toyota dengan layanan lengkap: servis rutin, body repair, dan penjualan suku cadang original Toyota.",
			Address:     "Jl. Bypass Ngurah Rai No. 200, Denpasar Selatan",
			Kecamatan:   "Denpasar Selatan",
			RegionID:    &densel.ID,
			Latitude:    -8.7000,
			Longitude:   115.2100,
			Phone:       "0361-288888",
			JamBuka:     "08:00",
			JamTutup:    "18:00",
			CategoryID:  toyota.ID,
			Rating:      0,
		},
		{
			UserID:      owner1.ID,
			Name:        "Suzuki Mobil Denpasar",
			Description: "Bengkel resmi Suzuki yang melayani perawatan dan perbaikan mobil Suzuki. Tersedia suku cadang asli Suzuki.",
			Address:     "Jl. Teuku Umar No. 55, Denpasar Timur",
			Kecamatan:   "Denpasar Timur",
			RegionID:    &dentim.ID,
			Latitude:    -8.6400,
			Longitude:   115.2400,
			Phone:       "0361-261234",
			JamBuka:     "08:00",
			JamTutup:    "17:00",
			CategoryID:  suzuki.ID,
			Rating:      0,
		},
		{
			UserID:      owner2.ID,
			Name:        "Daihatsu Denpasar",
			Description: "Bengkel resmi Daihatsu. Layanan servis berkala, perbaikan mesin, transmisi, dan kelistrikan.",
			Address:     "Jl. Raya Puputan No. 150, Denpasar Selatan",
			Kecamatan:   "Denpasar Selatan",
			RegionID:    &densel.ID,
			Latitude:    -8.6950,
			Longitude:   115.2050,
			Phone:       "0361-225577",
			JamBuka:     "08:00",
			JamTutup:    "17:00",
			CategoryID:  daihatsu.ID,
			Rating:      0,
		},
		{
			UserID:      owner1.ID,
			Name:        "Bengkel Umum Bali Motor",
			Description: "Bengkel umum semua merek. Spesialis perbaikan mesin dan kelistrikan. Harga ramah, pengerjaan cepat dan terpercaya.",
			Address:     "Jl. Hasanuddin No. 30, Denpasar Barat",
			Kecamatan:   "Denpasar Barat",
			RegionID:    &denbar.ID,
			Latitude:    -8.6580,
			Longitude:   115.1850,
			Phone:       "0361-236789",
			JamBuka:     "07:00",
			JamTutup:    "20:00",
			CategoryID:  umum.ID,
			Rating:      0,
		},
		{
			UserID:      owner2.ID,
			Name:        "Mitsubishi Krama Yudha",
			Description: "Bengkel resmi Mitsubishi. Layanan perawatan rutin, perbaikan mesin diesel dan bensin, serta bodi.",
			Address:     "Jl. Cokroaminoto No. 78, Denpasar Utara",
			Kecamatan:   "Denpasar Utara",
			RegionID:    &denut.ID,
			Latitude:    -8.6250,
			Longitude:   115.2150,
			Phone:       "0361-245678",
			JamBuka:     "08:00",
			JamTutup:    "17:00",
			CategoryID:  mitsubishi.ID,
			Rating:      0,
		},
		{
			UserID:      owner2.ID,
			Name:        "Bengkel Umum Terus Jaya",
			Description: "Bengkel umum yang melayani semua merek motor dan mobil. Spesialisasi AC mobil dan tune-up mesin.",
			Address:     "Jl. Ahmad Yani No. 99, Denpasar Timur",
			Kecamatan:   "Denpasar Timur",
			RegionID:    &dentim.ID,
			Latitude:    -8.6450,
			Longitude:   115.2450,
			Phone:       "0361-259876",
			JamBuka:     "08:00",
			JamTutup:    "19:00",
			CategoryID:  umum.ID,
			Rating:      0,
		},
		{
			UserID:      owner1.ID,
			Name:        "Nissan Denpasar",
			Description: "Bengkel resmi Nissan. Melayani perawatan berkala, perbaikan mesin, dan suku cadang original Nissan.",
			Address:     "Jl. Diponegoro No. 45, Denpasar Utara",
			Kecamatan:   "Denpasar Utara",
			RegionID:    &denut.ID,
			Latitude:    -8.6180,
			Longitude:   115.2080,
			Phone:       "0361-234990",
			JamBuka:     "08:00",
			JamTutup:    "17:00",
			CategoryID:  nissan.ID,
			Rating:      0,
		},
		{
			UserID:      owner2.ID,
			Name:        "AHASS Honda Dewata",
			Description: "Bengkel resmi AHASS Honda. Melayani servis ringan dan berat, ganti oli, serta perbaikan mesin motor Honda.",
			Address:     "Jl. Raya Kuta No. 1, Denpasar Selatan",
			Kecamatan:   "Denpasar Selatan",
			RegionID:    &densel.ID,
			Latitude:    -8.7020,
			Longitude:   115.2150,
			Phone:       "0361-277788",
			JamBuka:     "08:00",
			JamTutup:    "17:00",
			CategoryID:  honda.ID,
			Rating:      0,
		},
	}

	for i := range bengkels {
		db.Create(&bengkels[i])
	}

	fmt.Println("=============================================")
	fmt.Println("  Seeder Denpasar Selesai!")
	fmt.Println("=============================================")
	log.Printf("Menambahkan %d bengkel baru di Kota Denpasar:\n", len(bengkels))
	for _, b := range bengkels {
		log.Printf("  - ID %d: %s (Kec. %s)", b.ID, b.Name, b.Kecamatan)
	}
}
