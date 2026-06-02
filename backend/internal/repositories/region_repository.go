package repositories

import (
	"gorm.io/gorm"

	"github.com/indim/bengkel-gis/internal/models"
)

type RegionRepository struct {
	db *gorm.DB
}

func NewRegionRepository(db *gorm.DB) *RegionRepository {
	return &RegionRepository{db: db}
}

func (r *RegionRepository) FindByType(regionType models.RegionType) ([]models.Region, error) {
	var regions []models.Region
	err := r.db.Where("type = ?", regionType).Order("name ASC").Find(&regions).Error
	return regions, err
}

func (r *RegionRepository) FindByParentID(parentID uint) ([]models.Region, error) {
	var regions []models.Region
	err := r.db.Where("parent_id = ?", parentID).Order("name ASC").Find(&regions).Error
	return regions, err
}

func (r *RegionRepository) FindByID(id uint) (*models.Region, error) {
	var region models.Region
	err := r.db.First(&region, id).Error
	return &region, err
}

func (r *RegionRepository) FindParentChain(id uint) ([]models.Region, error) {
	var chain []models.Region
	var region models.Region
	err := r.db.First(&region, id).Error
	if err != nil {
		return nil, err
	}
	chain = append(chain, region)

	currentID := region.ParentID
	for currentID != nil {
		var parent models.Region
		err := r.db.First(&parent, *currentID).Error
		if err != nil {
			break
		}
		chain = append([]models.Region{parent}, chain...)
		currentID = parent.ParentID
	}
	return chain, nil
}

func (r *RegionRepository) Create(region *models.Region) error {
	return r.db.Create(region).Error
}
