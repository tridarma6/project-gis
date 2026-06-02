package utils

import "github.com/indim/bengkel-gis/internal/dto"

func CalculateTotalPages(total int64, limit int) int {
	if limit <= 0 {
		return 0
	}
	pages := int(total) / limit
	if int(total)%limit > 0 {
		pages++
	}
	return pages
}

func NewPaginatedResponse(data interface{}, total int64, page, limit int) *dto.PaginatedResponse {
	return &dto.PaginatedResponse{
		Data:       data,
		Total:      total,
		Page:       page,
		Limit:      limit,
		TotalPages: CalculateTotalPages(total, limit),
	}
}
