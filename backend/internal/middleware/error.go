package middleware

import (
	"log"
	"net/http"

	"github.com/gin-gonic/gin"

	"github.com/indim/bengkel-gis/internal/dto"
)

func ErrorHandler() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Next()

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
