package main

import (
	"fmt"

	"github.com/indim/bengkel-gis/internal/config"
	"github.com/indim/bengkel-gis/internal/database"
)

func main() {
	cfg := config.Load()
	db := database.Connect(cfg)
	database.Migrate(db)

	fmt.Println("Seed complete. Data is now available when running the server.")
}
