package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"github.com/indim/bengkel-gis/internal/dto"
	"github.com/indim/bengkel-gis/internal/services"
	"github.com/indim/bengkel-gis/internal/utils"
)

type CategoryHandler struct {
	svc *services.CategoryService
}

func NewCategoryHandler(svc *services.CategoryService) *CategoryHandler {
	return &CategoryHandler{svc: svc}
}

func (h *CategoryHandler) Create(c *gin.Context) {
	var req dto.CreateCategoryRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, err.Error())
		return
	}

	category, err := h.svc.Create(req.Name, req.Slug, req.Icon, req.ParentID)
	if err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Gagal membuat kategori")
		return
	}

	utils.SuccessResponse(c, http.StatusCreated, "Kategori berhasil dibuat", category)
}

func (h *CategoryHandler) GetAll(c *gin.Context) {
	categories, err := h.svc.GetAll()
	if err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Gagal memuat kategori")
		return
	}

	utils.SuccessResponse(c, http.StatusOK, "", categories)
}

func (h *CategoryHandler) GetByID(c *gin.Context) {
	id := utils.ParseInt(c.Param("id"), 0)
	if id == 0 {
		utils.ErrorResponse(c, http.StatusBadRequest, "ID kategori tidak valid")
		return
	}

	category, err := h.svc.GetByID(uint(id))
	if err != nil {
		utils.ErrorResponse(c, http.StatusNotFound, "Kategori tidak ditemukan")
		return
	}

	utils.SuccessResponse(c, http.StatusOK, "", category)
}

func (h *CategoryHandler) Update(c *gin.Context) {
	id := utils.ParseInt(c.Param("id"), 0)
	if id == 0 {
		utils.ErrorResponse(c, http.StatusBadRequest, "ID kategori tidak valid")
		return
	}

	var req dto.UpdateCategoryRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, err.Error())
		return
	}

	category, err := h.svc.Update(uint(id), req.Name, req.Slug, req.Icon)
	if err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Gagal memperbarui kategori")
		return
	}

	utils.SuccessResponse(c, http.StatusOK, "Kategori berhasil diperbarui", category)
}

func (h *CategoryHandler) Delete(c *gin.Context) {
	id := utils.ParseInt(c.Param("id"), 0)
	if id == 0 {
		utils.ErrorResponse(c, http.StatusBadRequest, "ID kategori tidak valid")
		return
	}

	if err := h.svc.Delete(uint(id)); err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Gagal menghapus kategori")
		return
	}

	utils.SuccessResponse(c, http.StatusOK, "Kategori berhasil dihapus", nil)
}
