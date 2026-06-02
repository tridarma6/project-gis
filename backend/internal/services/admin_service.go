package services

import (
	"github.com/indim/bengkel-gis/internal/dto"
	"github.com/indim/bengkel-gis/internal/models"
	"github.com/indim/bengkel-gis/internal/repositories"
	"github.com/indim/bengkel-gis/internal/utils"
)

type AdminService struct {
	userRepo     *repositories.UserRepository
	bengkelRepo  *repositories.BengkelRepository
	categoryRepo *repositories.CategoryRepository
	reviewRepo   *repositories.ReviewRepository
	bookingRepo  *repositories.BookingRepository
}

func NewAdminService(
	userRepo *repositories.UserRepository,
	bengkelRepo *repositories.BengkelRepository,
	categoryRepo *repositories.CategoryRepository,
	reviewRepo *repositories.ReviewRepository,
	bookingRepo *repositories.BookingRepository,
) *AdminService {
	return &AdminService{
		userRepo:     userRepo,
		bengkelRepo:  bengkelRepo,
		categoryRepo: categoryRepo,
		reviewRepo:   reviewRepo,
		bookingRepo:  bookingRepo,
	}
}

type DashboardStats struct {
	TotalBengkel       int64 `json:"total_bengkel"`
	TotalUsers         int64 `json:"total_users"`
	TotalOwners        int64 `json:"total_owners"`
	TotalCustomers     int64 `json:"total_customers"`
	TotalReviews       int64 `json:"total_reviews"`
	TotalBookings      int64 `json:"total_bookings"`
	TotalPendingBookings int64 `json:"total_pending_bookings"`
}

type CategoryStat struct {
	CategoryID   uint   `json:"category_id"`
	CategoryName string `json:"category_name"`
	Total        int64  `json:"total"`
}

func (s *AdminService) GetDashboardStats() (*DashboardStats, error) {
	totalBengkel, _ := s.bengkelRepo.GetTotalCount()
	totalUsers, _ := s.userRepo.GetTotalCount()
	totalOwners, _ := s.userRepo.GetCountByRole(models.RoleOwner)
	totalCustomers, _ := s.userRepo.GetCountByRole(models.RoleCustomer)
	totalReviews, _ := s.reviewRepo.GetTotalCount()
	totalBookings, _ := s.bookingRepo.GetTotalCount()
	totalPendingBookings, _ := s.bookingRepo.GetCountByStatus(models.BookingPending)

	return &DashboardStats{
		TotalBengkel:        totalBengkel,
		TotalUsers:          totalUsers,
		TotalOwners:         totalOwners,
		TotalCustomers:      totalCustomers,
		TotalReviews:        totalReviews,
		TotalBookings:       totalBookings,
		TotalPendingBookings: totalPendingBookings,
	}, nil
}

func (s *AdminService) GetCategoryStats() ([]CategoryStat, error) {
	results, err := s.bengkelRepo.GetCountByCategory()
	if err != nil {
		return nil, err
	}

	var stats []CategoryStat
	for _, r := range results {
		stats = append(stats, CategoryStat{
			CategoryID:   r.CategoryID,
			CategoryName: r.CategoryName,
			Total:        r.Total,
		})
	}
	return stats, nil
}

func (s *AdminService) GetRecentReviews(limit int) ([]models.Review, error) {
	return s.reviewRepo.GetRecentReviews(limit)
}

func (s *AdminService) GetAllBengkel(page, limit int, search string) (*dto.PaginatedResponse, error) {
	bengkels, total, err := s.bengkelRepo.FindAll(page, limit, search, "", "", 0, 0, 0, "created_at", "DESC", 0)
	if err != nil {
		return nil, err
	}

	return utils.NewPaginatedResponse(bengkels, total, page, limit), nil
}
