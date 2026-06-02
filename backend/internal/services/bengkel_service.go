package services

import (
	"github.com/indim/bengkel-gis/internal/dto"
	"github.com/indim/bengkel-gis/internal/models"
	"github.com/indim/bengkel-gis/internal/repositories"
	"github.com/indim/bengkel-gis/internal/utils"
)

type BengkelService struct {
	bengkelRepo  *repositories.BengkelRepository
	reviewRepo   *repositories.ReviewRepository
	categoryRepo *repositories.CategoryRepository
}

func NewBengkelService(bengkelRepo *repositories.BengkelRepository, reviewRepo *repositories.ReviewRepository, categoryRepo *repositories.CategoryRepository) *BengkelService {
	return &BengkelService{
		bengkelRepo:  bengkelRepo,
		reviewRepo:   reviewRepo,
		categoryRepo: categoryRepo,
	}
}

func (s *BengkelService) Create(req *dto.CreateBengkelRequest, userID uint) (*models.Bengkel, error) {
	bengkel := &models.Bengkel{
		UserID:      userID,
		Name:        req.Name,
		Description: req.Description,
		Address:     req.Address,
		Kecamatan:   req.Kecamatan,
		RegionID:    req.RegionID,
		Latitude:    req.Latitude,
		Longitude:   req.Longitude,
		Phone:       req.Phone,
		JamBuka:     req.JamBuka,
		JamTutup:    req.JamTutup,
		CategoryID:  req.CategoryID,
	}

		if err := s.bengkelRepo.Create(bengkel); err != nil {
		return nil, err
	}

	return s.bengkelRepo.FindByID(bengkel.ID)
}

func (s *BengkelService) GetByID(id uint) (*models.Bengkel, error) {
	return s.bengkelRepo.FindByID(id)
}

func (s *BengkelService) Update(id uint, req *dto.UpdateBengkelRequest, userID uint, role models.UserRole) (*models.Bengkel, error) {
	bengkel, err := s.bengkelRepo.FindByID(id)
	if err != nil {
		return nil, err
	}

	if role != models.RoleAdmin && bengkel.UserID != userID {
		return nil, err
	}

	if req.Name != "" {
		bengkel.Name = req.Name
	}
	if req.Description != "" {
		bengkel.Description = req.Description
	}
	if req.Address != "" {
		bengkel.Address = req.Address
	}
	if req.Kecamatan != "" {
		bengkel.Kecamatan = req.Kecamatan
	}
	if req.Latitude != 0 {
		bengkel.Latitude = req.Latitude
	}
	if req.Longitude != 0 {
		bengkel.Longitude = req.Longitude
	}
	if req.Phone != "" {
		bengkel.Phone = req.Phone
	}
	if req.JamBuka != "" {
		bengkel.JamBuka = req.JamBuka
	}
	if req.JamTutup != "" {
		bengkel.JamTutup = req.JamTutup
	}
	if req.CategoryID != 0 {
		bengkel.CategoryID = req.CategoryID
	}
	if req.RegionID != nil {
		bengkel.RegionID = req.RegionID
	}

	if err := s.bengkelRepo.Update(bengkel); err != nil {
		return nil, err
	}

	return s.bengkelRepo.FindByID(bengkel.ID)
}

func (s *BengkelService) Delete(id uint, role models.UserRole, userID uint) error {
	if role != models.RoleAdmin {
		bengkel, err := s.bengkelRepo.FindByID(id)
		if err != nil || bengkel.UserID != userID {
			return err
		}
	}
	return s.bengkelRepo.Delete(id)
}

func (s *BengkelService) List(page, limit int, search, categoryID, kecamatan string, regionID, provinceID, cityID uint, sortBy, sortDir string, userID uint) (*dto.PaginatedResponse, error) {
	bengkels, total, err := s.bengkelRepo.FindAll(page, limit, search, categoryID, kecamatan, regionID, provinceID, cityID, sortBy, sortDir, userID)
	if err != nil {
		return nil, err
	}

	if len(bengkels) > 0 {
		ids := make([]uint, len(bengkels))
		for i, b := range bengkels {
			ids[i] = b.ID
		}
		counts, err := s.bengkelRepo.GetReviewCounts(ids)
		if err == nil {
			for i := range bengkels {
				bengkels[i].TotalReviews = counts[bengkels[i].ID]
			}
		}
	}

	return utils.NewPaginatedResponse(bengkels, total, page, limit), nil
}

func (s *BengkelService) FindNearby(lat, lng, radius float64, limit int) ([]models.Bengkel, error) {
	if limit <= 0 {
		limit = 20
	}
	return s.bengkelRepo.FindNearby(lat, lng, radius, limit)
}

func (s *BengkelService) GetByUserID(userID uint) ([]models.Bengkel, error) {
	return s.bengkelRepo.FindByUserID(userID)
}

func (s *BengkelService) UpdateRating(bengkelID uint) error {
	avg, err := s.reviewRepo.GetAverageRating(bengkelID)
	if err != nil {
		return err
	}

	bengkel, err := s.bengkelRepo.FindByID(bengkelID)
	if err != nil {
		return err
	}

	bengkel.Rating = avg
	return s.bengkelRepo.Update(bengkel)
}

func (s *BengkelService) UpdateFoto(id uint, fotoURL string) error {
	return s.bengkelRepo.UpdateFoto(id, fotoURL)
}

func (s *BengkelService) DeleteFoto(id uint) error {
	return s.bengkelRepo.UpdateFoto(id, "")
}

func (s *BengkelService) GetPublicStats() (*dto.PublicStatsResponse, error) {
	total, highRated, categoryCounts, err := s.bengkelRepo.GetStats()
	if err != nil {
		return nil, err
	}

	var categories []dto.CategoryStatItem
	for _, c := range categoryCounts {
		categories = append(categories, dto.CategoryStatItem{
			Name:  c.ParentName,
			Total: c.Total,
		})
	}

	return &dto.PublicStatsResponse{
		TotalBengkel: total,
		RatingTinggi: highRated,
		Categories:   categories,
	}, nil
}
