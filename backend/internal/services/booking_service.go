package services

import (
	"errors"

	"github.com/indim/bengkel-gis/internal/dto"
	"github.com/indim/bengkel-gis/internal/models"
	"github.com/indim/bengkel-gis/internal/repositories"
)

type BookingService struct {
	bookingRepo *repositories.BookingRepository
	bengkelRepo *repositories.BengkelRepository
}

func NewBookingService(bookingRepo *repositories.BookingRepository, bengkelRepo *repositories.BengkelRepository) *BookingService {
	return &BookingService{
		bookingRepo: bookingRepo,
		bengkelRepo: bengkelRepo,
	}
}

func (s *BookingService) Create(req *dto.CreateBookingRequest, userID, bengkelID uint) (*models.Booking, error) {
	bengkel, err := s.bengkelRepo.FindByID(bengkelID)
	if err != nil {
		return nil, errors.New("bengkel tidak ditemukan")
	}

	booking := &models.Booking{
		UserID:             userID,
		BengkelID:          bengkel.ID,
		BookingDate:        req.BookingDate,
		BookingTime:        req.BookingTime,
		ServiceDescription: req.ServiceDescription,
		Phone:              req.Phone,
		Status:             models.BookingPending,
	}

	if err := s.bookingRepo.Create(booking); err != nil {
		return nil, err
	}

	booking.Bengkel = *bengkel
	return booking, nil
}

func (s *BookingService) GetMyBookings(userID uint, page, limit int) ([]models.Booking, int64, error) {
	if page < 1 {
		page = 1
	}
	if limit < 1 || limit > 50 {
		limit = 10
	}
	return s.bookingRepo.FindByUserID(userID, page, limit)
}

func (s *BookingService) GetByID(id, userID uint, role models.UserRole) (*models.Booking, error) {
	booking, err := s.bookingRepo.FindByID(id)
	if err != nil {
		return nil, errors.New("booking tidak ditemukan")
	}

	if role == models.RoleAdmin {
		return booking, nil
	}

	if booking.UserID == userID {
		return booking, nil
	}

	bengkel, err := s.bengkelRepo.FindByID(booking.BengkelID)
	if err == nil && bengkel.UserID == userID {
		return booking, nil
	}

	return nil, errors.New("anda tidak memiliki akses ke booking ini")
}

func (s *BookingService) CancelBooking(id, userID uint) error {
	booking, err := s.bookingRepo.FindByID(id)
	if err != nil {
		return errors.New("booking tidak ditemukan")
	}

	if booking.UserID != userID {
		return errors.New("anda tidak dapat membatalkan booking ini")
	}

	if booking.Status != models.BookingPending && booking.Status != models.BookingConfirmed {
		return errors.New("booking sudah tidak dapat dibatalkan")
	}

	return s.bookingRepo.UpdateStatus(id, models.BookingCancelled, "Dibatalkan oleh customer")
}

func (s *BookingService) GetOwnerBookings(ownerID uint, page, limit int, status string) ([]models.Booking, int64, error) {
	if page < 1 {
		page = 1
	}
	if limit < 1 || limit > 50 {
		limit = 10
	}
	return s.bookingRepo.FindByOwnerID(ownerID, page, limit, status)
}

func (s *BookingService) UpdateStatus(id, ownerID uint, req *dto.UpdateBookingStatusRequest) (*models.Booking, error) {
	booking, err := s.bookingRepo.FindByID(id)
	if err != nil {
		return nil, errors.New("booking tidak ditemukan")
	}

	bengkel, err := s.bengkelRepo.FindByID(booking.BengkelID)
	if err != nil {
		return nil, errors.New("bengkel tidak ditemukan")
	}

	if bengkel.UserID != ownerID {
		return nil, errors.New("anda tidak memiliki akses ke booking ini")
	}

	newStatus := models.BookingStatus(req.Status)

	if !isValidTransition(booking.Status, newStatus) {
		return nil, errors.New("transisi status tidak valid")
	}

	if err := s.bookingRepo.UpdateStatus(id, newStatus, req.Notes); err != nil {
		return nil, err
	}

	booking.Status = newStatus
	booking.Notes = req.Notes
	return booking, nil
}

func isValidTransition(current, next models.BookingStatus) bool {
	transitions := map[models.BookingStatus][]models.BookingStatus{
		models.BookingPending:   {models.BookingConfirmed, models.BookingCancelled},
		models.BookingConfirmed: {models.BookingCompleted, models.BookingCancelled},
		models.BookingCompleted: {},
		models.BookingCancelled: {},
	}
	allowed, ok := transitions[current]
	if !ok {
		return false
	}
	for _, s := range allowed {
		if s == next {
			return true
		}
	}
	return false
}
