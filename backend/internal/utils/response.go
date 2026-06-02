package utils

import (
	"github.com/gin-gonic/gin"
	"github.com/indim/bengkel-gis/internal/dto"
)

func SuccessResponse(c *gin.Context, status int, message string, data interface{}) {
	c.JSON(status, dto.APIResponse{
		Success: true,
		Message: message,
		Data:    data,
	})
}

func ErrorResponse(c *gin.Context, status int, err string) {
	c.JSON(status, dto.APIResponse{
		Success: false,
		Error:   err,
	})
}
