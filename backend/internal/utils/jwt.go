package utils

import (
	"time"

	"github.com/golang-jwt/jwt/v5"

	"github.com/indim/bengkel-gis/internal/config"
	"github.com/indim/bengkel-gis/internal/middleware"
	"github.com/indim/bengkel-gis/internal/models"
)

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
