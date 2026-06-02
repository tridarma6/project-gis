package services

import (
	"github.com/indim/bengkel-gis/internal/dto"
	"github.com/indim/bengkel-gis/internal/models"
	"github.com/indim/bengkel-gis/internal/repositories"
)

type ReviewService struct {
	reviewRepo *repositories.ReviewRepository
	bengkelSvc *BengkelService
}

func NewReviewService(reviewRepo *repositories.ReviewRepository, bengkelSvc *BengkelService) *ReviewService {
	return &ReviewService{
		reviewRepo: reviewRepo,
		bengkelSvc: bengkelSvc,
	}
}

func (s *ReviewService) Create(req *dto.CreateReviewRequest, userID, bengkelID uint) (*models.Review, error) {
	review := &models.Review{
		UserID:    userID,
		BengkelID: bengkelID,
		Rating:    req.Rating,
		Comment:   req.Comment,
	}

	if err := s.reviewRepo.Create(review); err != nil {
		return nil, err
	}

	if err := s.bengkelSvc.UpdateRating(bengkelID); err != nil {
		return nil, err
	}

	return review, nil
}

func (s *ReviewService) GetByBengkelID(bengkelID uint) ([]models.Review, error) {
	return s.reviewRepo.FindByBengkelID(bengkelID)
}
