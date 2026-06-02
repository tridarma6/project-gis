package handlers

import (
	"fmt"
	"net/http"
	"os"
	"path/filepath"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"

	"github.com/indim/bengkel-gis/internal/config"
	"github.com/indim/bengkel-gis/internal/dto"
	"github.com/indim/bengkel-gis/internal/models"
	"github.com/indim/bengkel-gis/internal/services"
	"github.com/indim/bengkel-gis/internal/utils"
)

type BengkelHandler struct {
	svc *services.BengkelService
	cfg *config.Config
}

func NewBengkelHandler(svc *services.BengkelService, cfg *config.Config) *BengkelHandler {
	return &BengkelHandler{svc: svc, cfg: cfg}
}

func validateLatLng(lat, lng float64) string {
	if lat < -90 || lat > 90 {
		return "Latitude harus antara -90 dan 90"
	}
	if lng < -180 || lng > 180 {
		return "Longitude harus antara -180 dan 180"
	}
	return ""
}

func (h *BengkelHandler) Create(c *gin.Context) {
	var req dto.CreateBengkelRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, err.Error())
		return
	}

	if msg := validateLatLng(req.Latitude, req.Longitude); msg != "" {
		utils.ErrorResponse(c, http.StatusBadRequest, msg)
		return
	}

	userID := c.GetUint("user_id")

	bengkel, err := h.svc.Create(&req, userID)
	if err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Gagal membuat bengkel")
		return
	}

	utils.SuccessResponse(c, http.StatusCreated, "Bengkel berhasil dibuat", bengkel)
}

func (h *BengkelHandler) GetByID(c *gin.Context) {
	id := utils.ParseInt(c.Param("id"), 0)
	if id == 0 {
		utils.ErrorResponse(c, http.StatusBadRequest, "ID bengkel tidak valid")
		return
	}

	bengkel, err := h.svc.GetByID(uint(id))
	if err != nil {
		utils.ErrorResponse(c, http.StatusNotFound, "Bengkel tidak ditemukan")
		return
	}

	utils.SuccessResponse(c, http.StatusOK, "", bengkel)
}

func (h *BengkelHandler) Update(c *gin.Context) {
	id := utils.ParseInt(c.Param("id"), 0)
	if id == 0 {
		utils.ErrorResponse(c, http.StatusBadRequest, "ID bengkel tidak valid")
		return
	}

	var req dto.UpdateBengkelRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, err.Error())
		return
	}

	if req.Latitude != 0 || req.Longitude != 0 {
		if msg := validateLatLng(req.Latitude, req.Longitude); msg != "" {
			utils.ErrorResponse(c, http.StatusBadRequest, msg)
			return
		}
	}

	userID := c.GetUint("user_id")
	role := c.GetString("role")

	bengkel, err := h.svc.Update(uint(id), &req, userID, models.UserRole(role))
	if err != nil {
		utils.ErrorResponse(c, http.StatusForbidden, "Anda tidak memiliki izin untuk mengupdate bengkel ini")
		return
	}

	utils.SuccessResponse(c, http.StatusOK, "Bengkel berhasil diperbarui", bengkel)
}

func (h *BengkelHandler) Delete(c *gin.Context) {
	id := utils.ParseInt(c.Param("id"), 0)
	if id == 0 {
		utils.ErrorResponse(c, http.StatusBadRequest, "ID bengkel tidak valid")
		return
	}

	userID := c.GetUint("user_id")
	role := models.UserRole(c.GetString("role"))

	if err := h.svc.Delete(uint(id), role, userID); err != nil {
		utils.ErrorResponse(c, http.StatusForbidden, "Gagal menghapus bengkel")
		return
	}

	utils.SuccessResponse(c, http.StatusOK, "Bengkel berhasil dihapus", nil)
}

func (h *BengkelHandler) List(c *gin.Context) {
	page := utils.ParseInt(c.Query("page"), 1)
	limit := utils.ParseInt(c.Query("limit"), 10)
	search := c.Query("search")
	categoryID := c.Query("category_id")
	kecamatan := c.Query("kecamatan")
	regionID := uint(utils.ParseInt(c.Query("region_id"), 0))
	provinceID := uint(utils.ParseInt(c.Query("province_id"), 0))
	cityID := uint(utils.ParseInt(c.Query("city_id"), 0))
	sortBy := c.Query("sort_by")
	sortDir := c.Query("sort_dir")

	userID := uint(0)
	roleVal, exists := c.Get("role")
	if exists {
		if userRole, ok := roleVal.(models.UserRole); ok && userRole == models.RoleOwner {
			userID = c.GetUint("user_id")
		}
	}

	fmt.Printf("[BengkelHandler.List] params: page=%d limit=%d search=%q categoryID=%q regionID=%d provinceID=%d cityID=%d kecamatan=%q userID=%d\n", page, limit, search, categoryID, regionID, provinceID, cityID, kecamatan, userID)

	if limit > 50 {
		limit = 50
	}

	result, err := h.svc.List(page, limit, search, categoryID, kecamatan, regionID, provinceID, cityID, sortBy, sortDir, userID)
	if err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Gagal memuat data bengkel")
		return
	}

	utils.SuccessResponse(c, http.StatusOK, "", result)
}

func (h *BengkelHandler) FindNearby(c *gin.Context) {
	lat := utils.ParseFloat(c.Query("lat"), 0)
	lng := utils.ParseFloat(c.Query("lng"), 0)
	radius := utils.ParseFloat(c.Query("radius"), 5)
	limit := utils.ParseInt(c.Query("limit"), 20)

	if lat == 0 || lng == 0 {
		utils.ErrorResponse(c, http.StatusBadRequest, "Parameter lat dan lng wajib diisi")
		return
	}

	if msg := validateLatLng(lat, lng); msg != "" {
		utils.ErrorResponse(c, http.StatusBadRequest, msg)
		return
	}

	bengkels, err := h.svc.FindNearby(lat, lng, radius, limit)
	if err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Gagal mencari bengkel terdekat")
		return
	}

	utils.SuccessResponse(c, http.StatusOK, "", bengkels)
}

func (h *BengkelHandler) GetMyBengkel(c *gin.Context) {
	userID := c.GetUint("user_id")

	bengkels, err := h.svc.GetByUserID(userID)
	if err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Gagal memuat data bengkel anda")
		return
	}

	utils.SuccessResponse(c, http.StatusOK, "", bengkels)
}

func (h *BengkelHandler) UploadFoto(c *gin.Context) {
	id := utils.ParseInt(c.Param("id"), 0)
	if id == 0 {
		utils.ErrorResponse(c, http.StatusBadRequest, "ID bengkel tidak valid")
		return
	}

	bengkel, err := h.svc.GetByID(uint(id))
	if err != nil {
		utils.ErrorResponse(c, http.StatusNotFound, "Bengkel tidak ditemukan")
		return
	}

	file, err := c.FormFile("foto")
	if err != nil {
		if bengkel.FotoURL != "" {
			oldPath := filepath.Join(h.cfg.UploadDir, bengkel.FotoURL)
			os.Remove(oldPath)
		}
		if err := h.svc.DeleteFoto(uint(id)); err != nil {
			utils.ErrorResponse(c, http.StatusInternalServerError, "Gagal menghapus foto")
			return
		}
		utils.SuccessResponse(c, http.StatusOK, "Foto berhasil dihapus", nil)
		return
	}

	ext := filepath.Ext(file.Filename)
	filename := fmt.Sprintf("bengkel_%d_%s%s", id, uuid.New().String()[:8], ext)
	uploadDir := h.cfg.UploadDir
	os.MkdirAll(uploadDir, 0755)

	filePath := filepath.Join(uploadDir, filename)
	if err := c.SaveUploadedFile(file, filePath); err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Gagal mengupload foto")
		return
	}

	if bengkel.FotoURL != "" {
		oldPath := filepath.Join(uploadDir, bengkel.FotoURL)
		os.Remove(oldPath)
	}

	if err := h.svc.UpdateFoto(uint(id), filename); err != nil {
		os.Remove(filePath)
		utils.ErrorResponse(c, http.StatusInternalServerError, "Gagal memperbarui foto")
		return
	}

	utils.SuccessResponse(c, http.StatusOK, "Foto berhasil diupload", gin.H{
		"foto_url": filename,
	})
}

func (h *BengkelHandler) GetStats(c *gin.Context) {
	stats, err := h.svc.GetPublicStats()
	if err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Gagal memuat statistik")
		return
	}

	utils.SuccessResponse(c, http.StatusOK, "", stats)
}
