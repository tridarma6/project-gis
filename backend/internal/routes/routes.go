package routes

import (
	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"

	"github.com/indim/bengkel-gis/internal/config"
	"github.com/indim/bengkel-gis/internal/handlers"
	"github.com/indim/bengkel-gis/internal/middleware"
	"github.com/indim/bengkel-gis/internal/models"
	"github.com/indim/bengkel-gis/internal/repositories"
	"github.com/indim/bengkel-gis/internal/services"
)

func Setup(db *gorm.DB, cfg *config.Config) *gin.Engine {
	r := gin.Default()

	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"*"},
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
		AllowCredentials: true,
	}))
	r.Use(middleware.ErrorHandler())
	r.Use(middleware.LoggerMiddleware())

	// Repositories
	userRepo := repositories.NewUserRepository(db)
	bengkelRepo := repositories.NewBengkelRepository(db)
	categoryRepo := repositories.NewCategoryRepository(db)
	regionRepo := repositories.NewRegionRepository(db)
	reviewRepo := repositories.NewReviewRepository(db)
	bookingRepo := repositories.NewBookingRepository(db)

	// Services
	authService := services.NewAuthService(userRepo, cfg)
	bengkelService := services.NewBengkelService(bengkelRepo, reviewRepo, categoryRepo)
	categoryService := services.NewCategoryService(categoryRepo)
	regionService := services.NewRegionService(regionRepo)
	reviewService := services.NewReviewService(reviewRepo, bengkelService)
	bookingService := services.NewBookingService(bookingRepo, bengkelRepo)
	adminService := services.NewAdminService(userRepo, bengkelRepo, categoryRepo, reviewRepo, bookingRepo)

	// Handlers
	authHandler := handlers.NewAuthHandler(authService)
	userHandler := handlers.NewUserHandler(userRepo)
	bengkelHandler := handlers.NewBengkelHandler(bengkelService, cfg)
	categoryHandler := handlers.NewCategoryHandler(categoryService)
	regionHandler := handlers.NewRegionHandler(regionService)
	reviewHandler := handlers.NewReviewHandler(reviewService)
	bookingHandler := handlers.NewBookingHandler(bookingService)
	adminHandler := handlers.NewAdminHandler(adminService)

	auth := r.Group("/api/auth")
	{
		auth.POST("/register", authHandler.Register)
		auth.POST("/login", authHandler.Login)
	}

	api := r.Group("/api")
	{
		api.GET("/categories", categoryHandler.GetAll)
		api.GET("/categories/:id", categoryHandler.GetByID)
		api.GET("/stats", bengkelHandler.GetStats)
		api.GET("/regions/provinces", regionHandler.GetProvinces)
		api.GET("/regions/:id", regionHandler.GetByID)
		api.GET("/regions/:id/cities", regionHandler.GetCities)
		api.GET("/regions/:id/districts", regionHandler.GetDistricts)
		api.GET("/regions/:id/chain", regionHandler.GetParentChain)

		api.GET("/bengkel", middleware.OptionalAuthMiddleware(cfg), bengkelHandler.List)
		api.GET("/bengkel/nearby", bengkelHandler.FindNearby)
		api.GET("/bengkel/:id", bengkelHandler.GetByID)
		api.GET("/bengkel/:id/reviews", reviewHandler.GetByBengkelID)
	}

	authAPI := r.Group("/api")
	authAPI.Use(middleware.AuthMiddleware(cfg))
	{
		authAPI.GET("/auth/me", userHandler.GetProfile)
		authAPI.PUT("/auth/me", userHandler.UpdateProfile)

		authAPI.POST("/bengkel", middleware.RoleMiddleware(models.RoleAdmin, models.RoleOwner), bengkelHandler.Create)
		authAPI.POST("/bengkel/:id/foto", bengkelHandler.UploadFoto)
		authAPI.PUT("/bengkel/:id", bengkelHandler.Update)
		authAPI.DELETE("/bengkel/:id", bengkelHandler.Delete)
		authAPI.POST("/bengkel/:id/reviews", middleware.RoleMiddleware(models.RoleCustomer), reviewHandler.Create)

		authAPI.GET("/owner/bengkel", middleware.RoleMiddleware(models.RoleOwner), bengkelHandler.GetMyBengkel)

		authAPI.POST("/bengkel/:id/bookings", middleware.RoleMiddleware(models.RoleCustomer), bookingHandler.Create)
		authAPI.GET("/bookings", bookingHandler.ListMyBookings)
		authAPI.GET("/bookings/:id", bookingHandler.GetByID)
		authAPI.PUT("/bookings/:id/cancel", bookingHandler.Cancel)

		authAPI.GET("/owner/bookings", middleware.RoleMiddleware(models.RoleOwner), bookingHandler.ListOwnerBookings)
		authAPI.PUT("/owner/bookings/:id/status", middleware.RoleMiddleware(models.RoleOwner), bookingHandler.UpdateStatus)
	}

	adminAPI := r.Group("/api/admin")
	adminAPI.Use(middleware.AuthMiddleware(cfg))
	adminAPI.Use(middleware.RoleMiddleware(models.RoleAdmin))
	{
		adminAPI.GET("/dashboard", adminHandler.GetDashboardStats)
		adminAPI.GET("/bengkel", adminHandler.GetAllBengkel)
		adminAPI.GET("/users", userHandler.ListAllUsers)
		adminAPI.DELETE("/users/:id", userHandler.DeleteUser)

		adminAPI.POST("/categories", categoryHandler.Create)
		adminAPI.PUT("/categories/:id", categoryHandler.Update)
		adminAPI.DELETE("/categories/:id", categoryHandler.Delete)

		adminAPI.PUT("/users/:id/role", userHandler.UpdateUserRole)
	}

	r.Static("/uploads", cfg.UploadDir)

	return r
}
