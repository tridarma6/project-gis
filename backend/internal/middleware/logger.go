package middleware

import (
	"log"
	"time"

	"github.com/gin-gonic/gin"
)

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
