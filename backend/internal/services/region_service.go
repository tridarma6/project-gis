package services

import (
	"github.com/indim/bengkel-gis/internal/dto"
	"github.com/indim/bengkel-gis/internal/models"
	"github.com/indim/bengkel-gis/internal/repositories"
)

type RegionService struct {
	repo *repositories.RegionRepository
}

func NewRegionService(repo *repositories.RegionRepository) *RegionService {
	return &RegionService{repo: repo}
}

func (s *RegionService) GetProvinces() ([]models.Region, error) {
	return s.repo.FindByType(models.RegionProvince)
}

func (s *RegionService) GetCities(provinceID uint) ([]models.Region, error) {
	return s.repo.FindByParentID(provinceID)
}

func (s *RegionService) GetDistricts(cityID uint) ([]models.Region, error) {
	return s.repo.FindByParentID(cityID)
}

func (s *RegionService) GetRegionByID(id uint) (*models.Region, error) {
	return s.repo.FindByID(id)
}

func (s *RegionService) GetParentChain(id uint) ([]dto.RegionResponse, error) {
	regions, err := s.repo.FindParentChain(id)
	if err != nil {
		return nil, err
	}
	var result []dto.RegionResponse
	for _, r := range regions {
		result = append(result, dto.RegionResponse{
			ID:        r.ID,
			Name:      r.Name,
			Type:      string(r.Type),
			Latitude:  r.Latitude,
			Longitude: r.Longitude,
		})
	}
	return result, nil
}
