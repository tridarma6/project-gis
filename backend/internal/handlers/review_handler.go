package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"github.com/indim/bengkel-gis/internal/dto"
	"github.com/indim/bengkel-gis/internal/services"
	"github.com/indim/bengkel-gis/internal/utils"
)

type ReviewHandler struct {
	svc *services.ReviewService
}

func NewReviewHandler(svc *services.ReviewService) *ReviewHandler {
	return &ReviewHandler{svc: svc}
}

func (h *ReviewHandler) Create(c *gin.Context) {
	bengkelID := utils.ParseInt(c.Param("id"), 0)
	if bengkelID == 0 {
		utils.ErrorResponse(c, http.StatusBadRequest, "ID bengkel tidak valid")
		return
	}

	var req dto.CreateReviewRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, err.Error())
		return
	}

	userID := c.GetUint("user_id")

	review, err := h.svc.Create(&req, userID, uint(bengkelID))
	if err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Gagal membuat review")
		return
	}

	utils.SuccessResponse(c, http.StatusCreated, "Review berhasil dibuat", review)
}

func (h *ReviewHandler) GetByBengkelID(c *gin.Context) {
	bengkelID := utils.ParseInt(c.Param("id"), 0)
	if bengkelID == 0 {
		utils.ErrorResponse(c, http.StatusBadRequest, "ID bengkel tidak valid")
		return
	}

	reviews, err := h.svc.GetByBengkelID(uint(bengkelID))
	if err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Gagal memuat review")
		return
	}

	utils.SuccessResponse(c, http.StatusOK, "", reviews)
}
