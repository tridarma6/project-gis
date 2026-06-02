package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"github.com/indim/bengkel-gis/internal/services"
	"github.com/indim/bengkel-gis/internal/utils"
)

type AdminHandler struct {
	svc *services.AdminService
}

func NewAdminHandler(svc *services.AdminService) *AdminHandler {
	return &AdminHandler{svc: svc}
}

func (h *AdminHandler) GetDashboardStats(c *gin.Context) {
	stats, err := h.svc.GetDashboardStats()
	if err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Gagal memuat statistik dashboard")
		return
	}

	categoryStats, err := h.svc.GetCategoryStats()
	if err != nil {
		categoryStats = []services.CategoryStat{}
	}

	recentReviews, err := h.svc.GetRecentReviews(5)
	if err != nil {
		recentReviews = nil
	}

	utils.SuccessResponse(c, http.StatusOK, "", gin.H{
		"stats":           stats,
		"category_stats":  categoryStats,
		"recent_reviews":  recentReviews,
	})
}

func (h *AdminHandler) GetAllBengkel(c *gin.Context) {
	page := utils.ParseInt(c.Query("page"), 1)
	limit := utils.ParseInt(c.Query("limit"), 10)
	search := c.Query("search")

	if limit > 100 {
		limit = 100
	}

	result, err := h.svc.GetAllBengkel(page, limit, search)
	if err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Gagal memuat data bengkel")
		return
	}

	utils.SuccessResponse(c, http.StatusOK, "", result)
}
