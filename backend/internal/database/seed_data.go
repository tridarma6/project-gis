package database

import (
	"log"

	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"

	"github.com/indim/bengkel-gis/internal/models"
)

func SeedAllData(db *gorm.DB) {
	var count int64
	db.Model(&models.User{}).Count(&count)
	if count > 6 {
		log.Println("Data already seeded, skipping")
		return
	}
	log.Println("Seeding users, categories, bengkels, and reviews...")

	hash, _ := bcrypt.GenerateFromPassword([]byte("password123"), bcrypt.DefaultCost)
	hashStr := string(hash)

	users := []models.User{
		{Name: "Admin", Email: "admin@bengkel.com", PasswordHash: hashStr, Role: models.RoleAdmin, Phone: "08123456789"},
		{Name: "Budi Santoso", Email: "budi@bengkel.com", PasswordHash: hashStr, Role: models.RoleOwner, Phone: "08123456790"},
		{Name: "Siti Rahayu", Email: "siti@bengkel.com", PasswordHash: hashStr, Role: models.RoleOwner, Phone: "08123456791"},
		{Name: "Ahmad Rizal", Email: "ahmad@email.com", PasswordHash: hashStr, Role: models.RoleCustomer, Phone: "08123456792"},
		{Name: "Dewi Lestari", Email: "dewi@email.com", PasswordHash: hashStr, Role: models.RoleCustomer, Phone: "08123456793"},
	}
	for i := range users {
		db.Where("email = ?", users[i].Email).FirstOrCreate(&users[i])
	}

	var admin, owner1, owner2, customer1, customer2 models.User
	db.Where("email = ?", "admin@bengkel.com").First(&admin)
	db.Where("email = ?", "budi@bengkel.com").First(&owner1)
	db.Where("email = ?", "siti@bengkel.com").First(&owner2)
	db.Where("email = ?", "ahmad@email.com").First(&customer1)
	db.Where("email = ?", "dewi@email.com").First(&customer2)

	bengkelResmi := models.Category{Name: "Bengkel Resmi", Slug: "bengkel-resmi"}
	db.Where("slug = ?", "bengkel-resmi").FirstOrCreate(&bengkelResmi)

	subCategories := []models.Category{
		{Name: "Honda", Slug: "honda", ParentID: &bengkelResmi.ID},
		{Name: "Yamaha", Slug: "yamaha", ParentID: &bengkelResmi.ID},
		{Name: "Toyota", Slug: "toyota", ParentID: &bengkelResmi.ID},
		{Name: "Suzuki", Slug: "suzuki", ParentID: &bengkelResmi.ID},
		{Name: "Daihatsu", Slug: "daihatsu", ParentID: &bengkelResmi.ID},
		{Name: "Mitsubishi", Slug: "mitsubishi", ParentID: &bengkelResmi.ID},
		{Name: "Nissan", Slug: "nissan", ParentID: &bengkelResmi.ID},
		{Name: "BMW", Slug: "bmw", ParentID: &bengkelResmi.ID},
		{Name: "Mercedes-Benz", Slug: "mercedes-benz", ParentID: &bengkelResmi.ID},
		{Name: "Lainnya", Slug: "resmi-lainnya", ParentID: &bengkelResmi.ID},
	}
	for _, sc := range subCategories {
		cat := sc
		db.Where("slug = ?", sc.Slug).FirstOrCreate(&cat)
	}

	bengkelUmum := models.Category{Name: "Bengkel Umum", Slug: "bengkel-umum"}
	db.Where("slug = ?", "bengkel-umum").FirstOrCreate(&bengkelUmum)

	var honda, toyota, yamaha, suzuki, daihatsu, mitsubishi, nissan, umum models.Category
	db.Where("slug = ?", "honda").First(&honda)
	db.Where("slug = ?", "toyota").First(&toyota)
	db.Where("slug = ?", "yamaha").First(&yamaha)
	db.Where("slug = ?", "suzuki").First(&suzuki)
	db.Where("slug = ?", "daihatsu").First(&daihatsu)
	db.Where("slug = ?", "mitsubishi").First(&mitsubishi)
	db.Where("slug = ?", "nissan").First(&nissan)
	db.Where("slug = ?", "bengkel-umum").First(&umum)

	var cicadas, cimahi, coblong, kiaracondong, antapani models.Region
	db.Where("name = ? AND type = ?", "Cicadas", models.RegionDistrict).First(&cicadas)
	db.Where("name = ? AND type = ?", "Cimahi Selatan", models.RegionDistrict).First(&cimahi)
	db.Where("name = ? AND type = ?", "Coblong", models.RegionDistrict).First(&coblong)
	db.Where("name = ? AND type = ?", "Kiaracondong", models.RegionDistrict).First(&kiaracondong)
	db.Where("name = ? AND type = ?", "Antapani", models.RegionDistrict).First(&antapani)

	var denbar, densel, dentim, denut models.Region
	db.Where("name = ? AND type = ?", "Denpasar Barat", models.RegionDistrict).First(&denbar)
	db.Where("name = ? AND type = ?", "Denpasar Selatan", models.RegionDistrict).First(&densel)
	db.Where("name = ? AND type = ?", "Denpasar Timur", models.RegionDistrict).First(&dentim)
	db.Where("name = ? AND type = ?", "Denpasar Utara", models.RegionDistrict).First(&denut)

	bengkels := []models.Bengkel{
		{UserID: owner1.ID, Name: "AHASS Honda Jaya Abadi", Description: "Servis resmi Honda. Melayani servis rutin, ganti oli, dan perbaikan mesin.", Address: "Jl. Merdeka No. 123", Kecamatan: "Cicadas", RegionID: &cicadas.ID, Latitude: -6.9175, Longitude: 107.6191, Phone: "022-1234567", JamBuka: "08:00", JamTutup: "17:00", CategoryID: honda.ID},
		{UserID: owner1.ID, Name: "Auto2000 Toyota Cimahi", Description: "Bengkel resmi Toyota dengan teknisi berpengalaman.", Address: "Jl. Raya Cimahi No. 45", Kecamatan: "Cimahi Selatan", RegionID: &cimahi.ID, Latitude: -6.8847, Longitude: 107.5413, Phone: "022-7654321", JamBuka: "08:00", JamTutup: "18:00", CategoryID: toyota.ID},
		{UserID: owner2.ID, Name: "Yamaha Service Center", Description: "Servis resmi Yamaha. Ganti oli, tune up, dan spare part original.", Address: "Jl. Dipatiukur No. 78", Kecamatan: "Coblong", RegionID: &coblong.ID, Latitude: -6.8948, Longitude: 107.6142, Phone: "022-2345678", JamBuka: "08:00", JamTutup: "17:00", CategoryID: yamaha.ID},
		{UserID: owner2.ID, Name: "Bengkel Umum Berkah Motor", Description: "Bengkel umum semua merek. Harga terjangkau, pengerjaan cepat.", Address: "Jl. Peta No. 56", Kecamatan: "Kiaracondong", RegionID: &kiaracondong.ID, Latitude: -6.9281, Longitude: 107.6415, Phone: "022-3456789", JamBuka: "07:00", JamTutup: "20:00", CategoryID: umum.ID},
		{UserID: owner1.ID, Name: "Bengkel Umum Sumber Jaya", Description: "Spesialis perbaikan mesin dan kelistrikan mobil. Semua merek.", Address: "Jl. Ahmad Yani No. 200", Kecamatan: "Antapani", RegionID: &antapani.ID, Latitude: -6.9102, Longitude: 107.6501, Phone: "022-4567890", JamBuka: "08:00", JamTutup: "19:00", CategoryID: umum.ID},

		// --- Denpasar ---
		{UserID: owner1.ID, Name: "Honda Prospect Denpasar", Description: "Pusat layanan resmi Honda di kawasan Denpasar Barat. Melayani servis rutin, ganti oli, tune-up, dan perbaikan mesin dengan teknisi bersertifikat Honda.", Address: "Jl. Imam Bonjol No. 88, Denpasar Barat", Kecamatan: "Denpasar Barat", RegionID: &denbar.ID, Latitude: -8.6530, Longitude: 115.1900, Phone: "0361-224488", JamBuka: "08:00", JamTutup: "17:00", CategoryID: honda.ID},
		{UserID: owner1.ID, Name: "Yamaha Mataram Sakti", Description: "Dealer dan bengkel resmi Yamaha. Menyediakan suku cadang original Yamaha, servis berkala, dan modifikasi motor.", Address: "Jl. Gatot Subroto No. 12, Denpasar Utara", Kecamatan: "Denpasar Utara", RegionID: &denut.ID, Latitude: -8.6200, Longitude: 115.2100, Phone: "0361-234567", JamBuka: "08:00", JamTutup: "17:00", CategoryID: yamaha.ID},
		{UserID: owner2.ID, Name: "Auto2000 Denpasar", Description: "Bengkel resmi Toyota dengan layanan lengkap: servis rutin, body repair, dan penjualan suku cadang original Toyota.", Address: "Jl. Bypass Ngurah Rai No. 200, Denpasar Selatan", Kecamatan: "Denpasar Selatan", RegionID: &densel.ID, Latitude: -8.7000, Longitude: 115.2100, Phone: "0361-288888", JamBuka: "08:00", JamTutup: "18:00", CategoryID: toyota.ID},
		{UserID: owner1.ID, Name: "Suzuki Mobil Denpasar", Description: "Bengkel resmi Suzuki yang melayani perawatan dan perbaikan mobil Suzuki. Tersedia suku cadang asli Suzuki.", Address: "Jl. Teuku Umar No. 55, Denpasar Timur", Kecamatan: "Denpasar Timur", RegionID: &dentim.ID, Latitude: -8.6400, Longitude: 115.2400, Phone: "0361-261234", JamBuka: "08:00", JamTutup: "17:00", CategoryID: suzuki.ID},
		{UserID: owner2.ID, Name: "Daihatsu Denpasar", Description: "Bengkel resmi Daihatsu. Layanan servis berkala, perbaikan mesin, transmisi, dan kelistrikan.", Address: "Jl. Raya Puputan No. 150, Denpasar Selatan", Kecamatan: "Denpasar Selatan", RegionID: &densel.ID, Latitude: -8.6950, Longitude: 115.2050, Phone: "0361-225577", JamBuka: "08:00", JamTutup: "17:00", CategoryID: daihatsu.ID},
		{UserID: owner1.ID, Name: "Bengkel Umum Bali Motor", Description: "Bengkel umum semua merek. Spesialis perbaikan mesin dan kelistrikan. Harga ramah, pengerjaan cepat dan terpercaya.", Address: "Jl. Hasanuddin No. 30, Denpasar Barat", Kecamatan: "Denpasar Barat", RegionID: &denbar.ID, Latitude: -8.6580, Longitude: 115.1850, Phone: "0361-236789", JamBuka: "07:00", JamTutup: "20:00", CategoryID: umum.ID},
		{UserID: owner2.ID, Name: "Mitsubishi Krama Yudha", Description: "Bengkel resmi Mitsubishi. Layanan perawatan rutin, perbaikan mesin diesel dan bensin, serta bodi.", Address: "Jl. Cokroaminoto No. 78, Denpasar Utara", Kecamatan: "Denpasar Utara", RegionID: &denut.ID, Latitude: -8.6250, Longitude: 115.2150, Phone: "0361-245678", JamBuka: "08:00", JamTutup: "17:00", CategoryID: mitsubishi.ID},
		{UserID: owner2.ID, Name: "Bengkel Umum Terus Jaya", Description: "Bengkel umum yang melayani semua merek motor dan mobil. Spesialisasi AC mobil dan tune-up mesin.", Address: "Jl. Ahmad Yani No. 99, Denpasar Timur", Kecamatan: "Denpasar Timur", RegionID: &dentim.ID, Latitude: -8.6450, Longitude: 115.2450, Phone: "0361-259876", JamBuka: "08:00", JamTutup: "19:00", CategoryID: umum.ID},
		{UserID: owner1.ID, Name: "Nissan Denpasar", Description: "Bengkel resmi Nissan. Melayani perawatan berkala, perbaikan mesin, dan suku cadang original Nissan.", Address: "Jl. Diponegoro No. 45, Denpasar Utara", Kecamatan: "Denpasar Utara", RegionID: &denut.ID, Latitude: -8.6180, Longitude: 115.2080, Phone: "0361-234990", JamBuka: "08:00", JamTutup: "17:00", CategoryID: nissan.ID},
		{UserID: owner2.ID, Name: "AHASS Honda Dewata", Description: "Bengkel resmi AHASS Honda. Melayani servis ringan dan berat, ganti oli, serta perbaikan mesin motor Honda.", Address: "Jl. Raya Kuta No. 1, Denpasar Selatan", Kecamatan: "Denpasar Selatan", RegionID: &densel.ID, Latitude: -8.7020, Longitude: 115.2150, Phone: "0361-277788", JamBuka: "08:00", JamTutup: "17:00", CategoryID: honda.ID},
	}
	for i := range bengkels {
		db.Where("name = ? AND user_id = ?", bengkels[i].Name, bengkels[i].UserID).FirstOrCreate(&bengkels[i])
	}

	var bengkel1, bengkel2, bengkel3, bengkel4, bengkel5 models.Bengkel
	db.Where("name = ?", "AHASS Honda Jaya Abadi").First(&bengkel1)
	db.Where("name = ?", "Auto2000 Toyota Cimahi").First(&bengkel2)
	db.Where("name = ?", "Yamaha Service Center").First(&bengkel3)
	db.Where("name = ?", "Bengkel Umum Berkah Motor").First(&bengkel4)
	db.Where("name = ?", "Bengkel Umum Sumber Jaya").First(&bengkel5)

	reviews := []models.Review{
		{UserID: customer1.ID, BengkelID: bengkel1.ID, Rating: 5, Comment: "Pelayanan sangat baik, teknisi ramah dan profesional!"},
		{UserID: customer2.ID, BengkelID: bengkel1.ID, Rating: 4, Comment: "Harga sesuai, pengerjaan cepat. Recommended!"},
		{UserID: customer1.ID, BengkelID: bengkel2.ID, Rating: 4, Comment: "Bengkel bersih, pelayanan memuaskan."},
	}
	for _, r := range reviews {
		db.Where("user_id = ? AND bengkel_id = ?", r.UserID, r.BengkelID).FirstOrCreate(&r)
	}

	for _, b := range bengkels {
		var avg float64
		db.Model(&models.Review{}).Select("COALESCE(AVG(rating), 0)").Where("bengkel_id = ?", b.ID).Scan(&avg)
		db.Model(&models.Bengkel{}).Where("id = ?", b.ID).Update("rating", avg)
	}

	log.Println("Seeder completed!")
	log.Println("  Admin:    admin@bengkel.com / password123")
	log.Println("  Owner:    budi@bengkel.com / password123")
	log.Println("  Owner:    siti@bengkel.com / password123")
	log.Println("  Customer: ahmad@email.com / password123")
	log.Println("  Customer: dewi@email.com / password123")
}
