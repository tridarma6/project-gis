package repositories

import (
	"gorm.io/gorm"

	"github.com/indim/bengkel-gis/internal/models"
)

type ReviewRepository struct {
	db *gorm.DB
}

func NewReviewRepository(db *gorm.DB) *ReviewRepository {
	return &ReviewRepository{db: db}
}

func (r *ReviewRepository) Create(review *models.Review) error {
	return r.db.Create(review).Error
}

func (r *ReviewRepository) FindByBengkelID(bengkelID uint) ([]models.Review, error) {
	var reviews []models.Review
	err := r.db.Where("bengkel_id = ?", bengkelID).Preload("User").Order("created_at DESC").Find(&reviews).Error
	return reviews, err
}

func (r *ReviewRepository) GetAverageRating(bengkelID uint) (float64, error) {
	var avg float64
	err := r.db.Model(&models.Review{}).
		Select("COALESCE(AVG(rating), 0)").
		Where("bengkel_id = ?", bengkelID).
		Scan(&avg).Error
	return avg, err
}

func (r *ReviewRepository) GetTotalCount() (int64, error) {
	var count int64
	err := r.db.Model(&models.Review{}).Count(&count).Error
	return count, err
}

func (r *ReviewRepository) GetRecentReviews(limit int) ([]models.Review, error) {
	var reviews []models.Review
	err := r.db.Preload("User").Preload("Bengkel").Order("created_at DESC").Limit(limit).Find(&reviews).Error
	return reviews, err
}
