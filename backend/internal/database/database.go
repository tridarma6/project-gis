package database

import (
	"fmt"
	"log"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"

	"github.com/indim/bengkel-gis/internal/config"
	"github.com/indim/bengkel-gis/internal/models"
)

func logLevel(level string) logger.LogLevel {
	switch level {
	case "silent":
		return logger.Silent
	case "error":
		return logger.Error
	case "warn":
		return logger.Warn
	case "info":
		return logger.Info
	default:
		return logger.Warn
	}
}

func Connect(cfg *config.Config) *gorm.DB {
	dsn := fmt.Sprintf(
		"host=%s port=%s user=%s password=%s dbname=%s sslmode=%s search_path=%s",
		cfg.DBHost, cfg.DBPort, cfg.DBUser, cfg.DBPassword, cfg.DBName, cfg.DBSSLMode, cfg.DBSchema,
	)

	db, err := gorm.Open(postgres.New(postgres.Config{
		DSN:                  dsn,
		PreferSimpleProtocol: true,
	}), &gorm.Config{
		Logger:                 logger.Default.LogMode(logLevel(cfg.DBLogLevel)),
		SkipDefaultTransaction: true,
	})
	if err != nil {
		log.Fatal("Failed to connect to database:", err)
	}

	if err := db.Exec("CREATE EXTENSION IF NOT EXISTS postgis").Error; err != nil {
		log.Printf("Warning: PostGIS extension may not be available: %v", err)
	}

	log.Println("Database connected successfully")
	return db
}

func Migrate(db *gorm.DB) {
	silentDB := db.Session(&gorm.Session{Logger: logger.Default.LogMode(logger.Silent)})

	if err := silentDB.Exec("ALTER TABLE regions ADD COLUMN IF NOT EXISTS latitude DOUBLE PRECISION").Error; err != nil {
		log.Printf("Warning: skipping ALTER TABLE regions latitude: %v", err)
	}
	if err := silentDB.Exec("ALTER TABLE regions ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION").Error; err != nil {
		log.Printf("Warning: skipping ALTER TABLE regions longitude: %v", err)
	}
	if err := silentDB.Exec(`ALTER TABLE bookings ALTER COLUMN booking_time TYPE time USING booking_time::time`).Error; err != nil {
		log.Printf("Warning: skipping ALTER TABLE bookings booking_time: %v", err)
	}
	if err := silentDB.Exec(`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS service_description TEXT`).Error; err != nil {
		log.Printf("Warning: skipping ALTER TABLE bookings service_description: %v", err)
	}

	silentDB.AutoMigrate(
		&models.User{},
		&models.Category{},
		&models.Region{},
		&models.Bengkel{},
		&models.Review{},
		&models.Booking{},
	)

	SeedRegionsIfEmpty(silentDB)
	SeedAllData(silentDB)

	log.Println("Migration completed")
}
