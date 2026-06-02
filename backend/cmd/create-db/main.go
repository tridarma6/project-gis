package main

import (
	"database/sql"
	"fmt"
	"log"

	_ "github.com/lib/pq"

	"github.com/indim/bengkel-gis/internal/config"
)

func main() {
	cfg := config.Load()

	dsn := fmt.Sprintf(
		"host=%s port=5432 user=%s password=%s dbname=postgres sslmode=%s",
		cfg.DBHost, cfg.DBUser, cfg.DBPassword, cfg.DBSSLMode,
	)

	db, err := sql.Open("postgres", dsn)
	if err != nil {
		log.Fatalf("Failed to open connection: %v", err)
	}
	defer db.Close()

	if err := db.Ping(); err != nil {
		log.Printf("Direct port 5432 failed: %v", err)
		log.Println("Trying via pooler port 6543 (may fail if CREATE DATABASE not supported)...")

		dsn2 := fmt.Sprintf(
			"host=%s port=%s user=%s password=%s dbname=postgres sslmode=%s",
			cfg.DBHost, cfg.DBPort, cfg.DBUser, cfg.DBPassword, cfg.DBSSLMode,
		)
		db2, err2 := sql.Open("postgres", dsn2)
		if err2 != nil {
			log.Fatalf("Failed: %v", err2)
		}
		db = db2
	}

	if err := db.Ping(); err != nil {
		log.Fatalf("Failed to ping: %v", err)
	}

	var exists bool
	db.QueryRow("SELECT EXISTS(SELECT 1 FROM pg_database WHERE datname = $1)", "bengkel-gis").Scan(&exists)

	if exists {
		fmt.Println("Database bengkel-gis already exists")
	} else {
		_, err := db.Exec(`CREATE DATABASE "bengkel-gis"`)
		if err != nil {
			log.Printf("Cannot create database via pooler: %v", err)
			log.Println("Please create the database manually in Supabase SQL Editor:")
			log.Println("  CREATE DATABASE \"bengkel-gis\";")
			log.Println("Then run: CREATE EXTENSION postgis;")
		} else {
			fmt.Println("Database bengkel-gis created successfully")
		}
	}
}
