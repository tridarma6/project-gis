package repositories

import (
	"gorm.io/gorm"

	"github.com/indim/bengkel-gis/internal/models"
)

type BookingRepository struct {
	db *gorm.DB
}

func NewBookingRepository(db *gorm.DB) *BookingRepository {
	return &BookingRepository{db: db}
}

func (r *BookingRepository) Create(booking *models.Booking) error {
	return r.db.Create(booking).Error
}

func (r *BookingRepository) FindByID(id uint) (*models.Booking, error) {
	var booking models.Booking
	err := r.db.Preload("User").Preload("Bengkel.Category").
		First(&booking, id).Error
	if err != nil {
		return nil, err
	}
	return &booking, nil
}

func (r *BookingRepository) FindByUserID(userID uint, page, limit int) ([]models.Booking, int64, error) {
	var bookings []models.Booking
	var total int64

	query := r.db.Model(&models.Booking{}).Where("user_id = ?", userID)
	query.Count(&total)

	err := query.Preload("Bengkel.Category").
		Order("created_at DESC").
		Offset((page - 1) * limit).
		Limit(limit).
		Find(&bookings).Error

	return bookings, total, err
}

func (r *BookingRepository) FindByOwnerID(ownerID uint, page, limit int, status string) ([]models.Booking, int64, error) {
	var bookings []models.Booking
	var total int64

	query := r.db.Model(&models.Booking{}).
		Joins("JOIN bengkels ON bengkels.id = bookings.bengkel_id").
		Where("bengkels.user_id = ?", ownerID)

	if status != "" {
		query = query.Where("bookings.status = ?", status)
	}

	query.Count(&total)

	err := query.Preload("User").
		Preload("Bengkel.Category").
		Order("bookings.created_at DESC").
		Offset((page - 1) * limit).
		Limit(limit).
		Find(&bookings).Error

	return bookings, total, err
}

func (r *BookingRepository) UpdateStatus(id uint, status models.BookingStatus, notes string) error {
	updates := map[string]interface{}{
		"status": status,
		"notes":  notes,
	}
	return r.db.Model(&models.Booking{}).Where("id = ?", id).Updates(updates).Error
}

func (r *BookingRepository) GetTotalCount() (int64, error) {
	var count int64
	err := r.db.Model(&models.Booking{}).Count(&count).Error
	return count, err
}

func (r *BookingRepository) GetCountByStatus(status models.BookingStatus) (int64, error) {
	var count int64
	err := r.db.Model(&models.Booking{}).
		Where("status = ?", status).Count(&count).Error
	return count, err
}
