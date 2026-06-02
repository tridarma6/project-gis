package services

import (
	"github.com/indim/bengkel-gis/internal/models"
	"github.com/indim/bengkel-gis/internal/repositories"
)

type CategoryService struct {
	repo *repositories.CategoryRepository
}

func NewCategoryService(repo *repositories.CategoryRepository) *CategoryService {
	return &CategoryService{repo: repo}
}

func (s *CategoryService) Create(name, slug, icon string, parentID *uint) (*models.Category, error) {
	category := &models.Category{
		Name:     name,
		Slug:     slug,
		Icon:     icon,
		ParentID: parentID,
	}
	if err := s.repo.Create(category); err != nil {
		return nil, err
	}
	return category, nil
}

func (s *CategoryService) GetByID(id uint) (*models.Category, error) {
	return s.repo.FindByID(id)
}

func (s *CategoryService) Update(id uint, name, slug, icon string) (*models.Category, error) {
	category, err := s.repo.FindByID(id)
	if err != nil {
		return nil, err
	}
	if name != "" {
		category.Name = name
	}
	if slug != "" {
		category.Slug = slug
	}
	if icon != "" {
		category.Icon = icon
	}
	if err := s.repo.Update(category); err != nil {
		return nil, err
	}
	return category, nil
}

func (s *CategoryService) Delete(id uint) error {
	return s.repo.Delete(id)
}

func (s *CategoryService) GetAll() ([]models.Category, error) {
	return s.repo.FindAll()
}

func (s *CategoryService) GetAllFlat() ([]models.Category, error) {
	return s.repo.FindAllFlat()
}
