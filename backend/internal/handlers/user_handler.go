package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"github.com/indim/bengkel-gis/internal/dto"
	"github.com/indim/bengkel-gis/internal/models"
	"github.com/indim/bengkel-gis/internal/repositories"
	"github.com/indim/bengkel-gis/internal/utils"
)

type UserHandler struct {
	repo *repositories.UserRepository
}

func NewUserHandler(repo *repositories.UserRepository) *UserHandler {
	return &UserHandler{repo: repo}
}

func (h *UserHandler) GetProfile(c *gin.Context) {
	userID := c.GetUint("user_id")

	user, err := h.repo.FindByID(userID)
	if err != nil {
		utils.ErrorResponse(c, http.StatusNotFound, "User tidak ditemukan")
		return
	}

	utils.SuccessResponse(c, http.StatusOK, "", dto.UserResponse{
		ID:     user.ID,
		Name:   user.Name,
		Email:  user.Email,
		Phone:  user.Phone,
		Role:   string(user.Role),
		Avatar: user.Avatar,
	})
}

func (h *UserHandler) UpdateProfile(c *gin.Context) {
	var req dto.UpdateProfileRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, err.Error())
		return
	}

	userID := c.GetUint("user_id")
	user, err := h.repo.FindByID(userID)
	if err != nil {
		utils.ErrorResponse(c, http.StatusNotFound, "User tidak ditemukan")
		return
	}

	user.Name = req.Name
	if req.Phone != "" {
		user.Phone = req.Phone
	}

	if err := h.repo.Update(user); err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Gagal memperbarui profil")
		return
	}

	utils.SuccessResponse(c, http.StatusOK, "Profil berhasil diperbarui", dto.UserResponse{
		ID:     user.ID,
		Name:   user.Name,
		Email:  user.Email,
		Phone:  user.Phone,
		Role:   string(user.Role),
		Avatar: user.Avatar,
	})
}

func (h *UserHandler) ListAllUsers(c *gin.Context) {
	page := utils.ParseInt(c.Query("page"), 1)
	limit := utils.ParseInt(c.Query("limit"), 10)
	search := c.Query("search")

	if limit > 100 {
		limit = 100
	}

	users, total, err := h.repo.FindAll(page, limit, search)
	if err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Gagal memuat data user")
		return
	}

	var userResponses []dto.UserResponse
	for _, u := range users {
		userResponses = append(userResponses, dto.UserResponse{
			ID:     u.ID,
			Name:   u.Name,
			Email:  u.Email,
			Phone:  u.Phone,
			Role:   string(u.Role),
			Avatar: u.Avatar,
		})
	}

	utils.SuccessResponse(c, http.StatusOK, "", utils.NewPaginatedResponse(userResponses, total, page, limit))
}

func (h *UserHandler) UpdateUserRole(c *gin.Context) {
	id := utils.ParseInt(c.Param("id"), 0)
	if id == 0 {
		utils.ErrorResponse(c, http.StatusBadRequest, "ID user tidak valid")
		return
	}

	var req dto.UpdateUserRoleRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, err.Error())
		return
	}

	user, err := h.repo.FindByID(uint(id))
	if err != nil {
		utils.ErrorResponse(c, http.StatusNotFound, "User tidak ditemukan")
		return
	}

	user.Role = models.UserRole(req.Role)

	if err := h.repo.Update(user); err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Gagal memperbarui role user")
		return
	}

	utils.SuccessResponse(c, http.StatusOK, "Role user berhasil diperbarui", dto.UserResponse{
		ID:     user.ID,
		Name:   user.Name,
		Email:  user.Email,
		Phone:  user.Phone,
		Role:   string(user.Role),
		Avatar: user.Avatar,
	})
}

func (h *UserHandler) DeleteUser(c *gin.Context) {
	id := utils.ParseInt(c.Param("id"), 0)
	if id == 0 {
		utils.ErrorResponse(c, http.StatusBadRequest, "ID user tidak valid")
		return
	}

	if err := h.repo.Delete(uint(id)); err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Gagal menghapus user")
		return
	}

	utils.SuccessResponse(c, http.StatusOK, "User berhasil dihapus", nil)
}
