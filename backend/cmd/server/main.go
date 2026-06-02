package main

import (
	"log"

	"github.com/indim/bengkel-gis/internal/config"
	"github.com/indim/bengkel-gis/internal/database"
	"github.com/indim/bengkel-gis/internal/routes"
)

func main() {
	cfg := config.Load()

	db := database.Connect(cfg)
	database.Migrate(db)

	r := routes.Setup(db, cfg)

	log.Printf("Server starting on port %s", cfg.Port)
	if err := r.Run(":" + cfg.Port); err != nil {
		log.Fatal("Failed to start server:", err)
	}
}
