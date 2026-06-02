package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"github.com/indim/bengkel-gis/internal/dto"
	"github.com/indim/bengkel-gis/internal/models"
	"github.com/indim/bengkel-gis/internal/services"
	"github.com/indim/bengkel-gis/internal/utils"
)

type BookingHandler struct {
	svc *services.BookingService
}

func NewBookingHandler(svc *services.BookingService) *BookingHandler {
	return &BookingHandler{svc: svc}
}

func (h *BookingHandler) Create(c *gin.Context) {
	bengkelID := utils.ParseInt(c.Param("id"), 0)
	if bengkelID == 0 {
		utils.ErrorResponse(c, http.StatusBadRequest, "ID bengkel tidak valid")
		return
	}

	var req dto.CreateBookingRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, err.Error())
		return
	}

	userID := c.GetUint("user_id")

	booking, err := h.svc.Create(&req, userID, uint(bengkelID))
	if err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, err.Error())
		return
	}

	utils.SuccessResponse(c, http.StatusCreated, "Booking berhasil dibuat", booking)
}

func (h *BookingHandler) ListMyBookings(c *gin.Context) {
	page := utils.ParseInt(c.Query("page"), 1)
	limit := utils.ParseInt(c.Query("limit"), 10)
	userID := c.GetUint("user_id")

	bookings, total, err := h.svc.GetMyBookings(userID, page, limit)
	if err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Gagal mengambil data booking")
		return
	}

	utils.SuccessResponse(c, http.StatusOK, "", utils.NewPaginatedResponse(bookings, total, page, limit))
}

func (h *BookingHandler) GetByID(c *gin.Context) {
	id := utils.ParseInt(c.Param("id"), 0)
	if id == 0 {
		utils.ErrorResponse(c, http.StatusBadRequest, "ID booking tidak valid")
		return
	}

	userID := c.GetUint("user_id")
	role := models.UserRole(c.GetString("role"))

	booking, err := h.svc.GetByID(uint(id), userID, role)
	if err != nil {
		utils.ErrorResponse(c, http.StatusForbidden, err.Error())
		return
	}

	utils.SuccessResponse(c, http.StatusOK, "", booking)
}

func (h *BookingHandler) Cancel(c *gin.Context) {
	id := utils.ParseInt(c.Param("id"), 0)
	if id == 0 {
		utils.ErrorResponse(c, http.StatusBadRequest, "ID booking tidak valid")
		return
	}

	userID := c.GetUint("user_id")

	if err := h.svc.CancelBooking(uint(id), userID); err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, err.Error())
		return
	}

	utils.SuccessResponse(c, http.StatusOK, "Booking berhasil dibatalkan", nil)
}

func (h *BookingHandler) ListOwnerBookings(c *gin.Context) {
	page := utils.ParseInt(c.Query("page"), 1)
	limit := utils.ParseInt(c.Query("limit"), 10)
	status := c.Query("status")
	ownerID := c.GetUint("user_id")

	bookings, total, err := h.svc.GetOwnerBookings(ownerID, page, limit, status)
	if err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Gagal mengambil data booking")
		return
	}

	utils.SuccessResponse(c, http.StatusOK, "", utils.NewPaginatedResponse(bookings, total, page, limit))
}

func (h *BookingHandler) UpdateStatus(c *gin.Context) {
	id := utils.ParseInt(c.Param("id"), 0)
	if id == 0 {
		utils.ErrorResponse(c, http.StatusBadRequest, "ID booking tidak valid")
		return
	}

	var req dto.UpdateBookingStatusRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, err.Error())
		return
	}

	ownerID := c.GetUint("user_id")

	booking, err := h.svc.UpdateStatus(uint(id), ownerID, &req)
	if err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, err.Error())
		return
	}

	utils.SuccessResponse(c, http.StatusOK, "Status booking berhasil diperbarui", booking)
}
