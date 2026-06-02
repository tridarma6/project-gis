package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"github.com/indim/bengkel-gis/internal/dto"
	"github.com/indim/bengkel-gis/internal/services"
	"github.com/indim/bengkel-gis/internal/utils"
)

type RegionHandler struct {
	svc *services.RegionService
}

func NewRegionHandler(svc *services.RegionService) *RegionHandler {
	return &RegionHandler{svc: svc}
}

func (h *RegionHandler) GetProvinces(c *gin.Context) {
	provinces, err := h.svc.GetProvinces()
	if err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Gagal memuat provinsi")
		return
	}
	utils.SuccessResponse(c, http.StatusOK, "", provinces)
}

func (h *RegionHandler) GetCities(c *gin.Context) {
	provinceID := utils.ParseInt(c.Param("id"), 0)
	if provinceID == 0 {
		utils.ErrorResponse(c, http.StatusBadRequest, "ID provinsi tidak valid")
		return
	}

	cities, err := h.svc.GetCities(uint(provinceID))
	if err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Gagal memuat kota")
		return
	}
	utils.SuccessResponse(c, http.StatusOK, "", cities)
}

func (h *RegionHandler) GetDistricts(c *gin.Context) {
	cityID := utils.ParseInt(c.Param("id"), 0)
	if cityID == 0 {
		utils.ErrorResponse(c, http.StatusBadRequest, "ID kota tidak valid")
		return
	}

	districts, err := h.svc.GetDistricts(uint(cityID))
	if err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Gagal memuat kecamatan")
		return
	}
	utils.SuccessResponse(c, http.StatusOK, "", districts)
}

func (h *RegionHandler) GetByID(c *gin.Context) {
	id := utils.ParseInt(c.Param("id"), 0)
	if id == 0 {
		utils.ErrorResponse(c, http.StatusBadRequest, "ID wilayah tidak valid")
		return
	}

	region, err := h.svc.GetRegionByID(uint(id))
	if err != nil {
		utils.ErrorResponse(c, http.StatusNotFound, "Wilayah tidak ditemukan")
		return
	}
	utils.SuccessResponse(c, http.StatusOK, "", dto.RegionResponse{
		ID:        region.ID,
		Name:      region.Name,
		Type:      string(region.Type),
		ParentID:  region.ParentID,
		Latitude:  region.Latitude,
		Longitude: region.Longitude,
	})
}

func (h *RegionHandler) GetParentChain(c *gin.Context) {
	id := utils.ParseInt(c.Param("id"), 0)
	if id == 0 {
		utils.ErrorResponse(c, http.StatusBadRequest, "ID wilayah tidak valid")
		return
	}

	chain, err := h.svc.GetParentChain(uint(id))
	if err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Gagal memuat hierarki wilayah")
		return
	}
	utils.SuccessResponse(c, http.StatusOK, "", chain)
}
