package dto

type PaginatedResponse struct {
	Data       interface{} `json:"data"`
	Total      int64       `json:"total"`
	Page       int         `json:"page"`
	Limit      int         `json:"limit"`
	TotalPages int         `json:"total_pages"`
}

type APIResponse struct {
	Success bool        `json:"success"`
	Message string      `json:"message,omitempty"`
	Data    interface{} `json:"data,omitempty"`
	Error   string      `json:"error,omitempty"`
}

type PublicStatsResponse struct {
	TotalBengkel int64              `json:"total_bengkel"`
	RatingTinggi int64              `json:"rating_tinggi"`
	Categories   []CategoryStatItem `json:"categories"`
}

type CategoryStatItem struct {
	Name  string `json:"name"`
	Total int64  `json:"total"`
}
