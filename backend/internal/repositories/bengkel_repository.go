package repositories

import (
	"strconv"

	"gorm.io/gorm"

	"github.com/indim/bengkel-gis/internal/models"
)

type BengkelRepository struct {
	db *gorm.DB
}

func NewBengkelRepository(db *gorm.DB) *BengkelRepository {
	return &BengkelRepository{db: db}
}

func (r *BengkelRepository) Create(bengkel *models.Bengkel) error {
	return r.db.Create(bengkel).Error
}

func (r *BengkelRepository) FindByID(id uint) (*models.Bengkel, error) {
	var bengkel models.Bengkel
	err := r.db.Preload("User").Preload("Category.Parent").Preload("Region").Preload("Reviews.User").First(&bengkel, id).Error
	if err != nil {
		return nil, err
	}
	return &bengkel, nil
}

func (r *BengkelRepository) Update(bengkel *models.Bengkel) error {
	return r.db.Save(bengkel).Error
}

func (r *BengkelRepository) Delete(id uint) error {
	r.db.Where("bengkel_id = ?", id).Delete(&models.Review{})
	return r.db.Delete(&models.Bengkel{}, id).Error
}

func (r *BengkelRepository) applyFilters(tx *gorm.DB, search, categoryID, kecamatan string, regionID, provinceID, cityID uint, userID uint) *gorm.DB {
	if search != "" {
		tx = tx.Where("bengkels.name ILIKE ?", "%"+search+"%")
	}
	if categoryID != "" {
		cid, _ := strconv.ParseUint(categoryID, 10, 64)
		if cid > 0 {
			var childIDs []uint
			r.db.Model(&models.Category{}).Where("parent_id = ?", cid).Pluck("id", &childIDs)
			if len(childIDs) > 0 {
				ids := make([]uint, 0, len(childIDs)+1)
				ids = append(ids, uint(cid))
				ids = append(ids, childIDs...)
				tx = tx.Where("bengkels.category_id IN ?", ids)
			} else {
				tx = tx.Where("bengkels.category_id = ?", cid)
			}
		}
	}
	if kecamatan != "" {
		tx = tx.Where("bengkels.kecamatan ILIKE ?", "%"+kecamatan+"%")
	}
	if regionID != 0 {
		tx = tx.Where("bengkels.region_id = ?", regionID)
	}
	if cityID != 0 {
		tx = tx.Where("bengkels.region_id IN (SELECT r.id FROM regions r WHERE r.type = 'district' AND r.parent_id = ?)", cityID)
	}
	if provinceID != 0 {
		tx = tx.Where("bengkels.region_id IN (SELECT r.id FROM regions r WHERE r.type = 'district' AND r.parent_id IN (SELECT c.id FROM regions c WHERE c.type = 'city' AND c.parent_id = ?))", provinceID)
	}
	if userID != 0 {
		tx = tx.Where("bengkels.user_id = ?", userID)
	}
	return tx
}

func (r *BengkelRepository) FindAll(page, limit int, search, categoryID, kecamatan string, regionID, provinceID, cityID uint, sortBy, sortDir string, userID uint) ([]models.Bengkel, int64, error) {
	var bengkels []models.Bengkel
	var total int64

	baseQuery := r.db.Model(&models.Bengkel{})
	baseQuery = r.applyFilters(baseQuery, search, categoryID, kecamatan, regionID, provinceID, cityID, userID)
	baseQuery.Count(&total)

	if sortBy == "" {
		sortBy = "created_at"
	}
	if sortDir == "" {
		sortDir = "DESC"
	}
	orderClause := "bengkels." + sortBy + " " + sortDir

	offset := (page - 1) * limit
	err := r.applyFilters(r.db.Model(&models.Bengkel{}), search, categoryID, kecamatan, regionID, provinceID, cityID, userID).
		Preload("Category.Parent").Preload("User").Preload("Region").
		Offset(offset).Limit(limit).Order(orderClause).Find(&bengkels).Error

	return bengkels, total, err
}

func (r *BengkelRepository) FindNearby(lat, lng, radius float64, limit int) ([]models.Bengkel, error) {
	type NearbyResult struct {
		models.Bengkel
		Distance float64 `json:"distance"`
	}

	var results []NearbyResult

	err := r.db.Raw(`
		SELECT b.*, (
			6371 * ACOS(
				COS(RADIANS(?)) * COS(RADIANS(b.latitude)) *
				COS(RADIANS(b.longitude) - RADIANS(?)) +
				COS(RADIANS(?)) * SIN(RADIANS(b.latitude))
			)
		) AS distance
		FROM bengkels b
		WHERE (
			6371 * ACOS(
				COS(RADIANS(?)) * COS(RADIANS(b.latitude)) *
				COS(RADIANS(b.longitude) - RADIANS(?)) +
				COS(RADIANS(?)) * SIN(RADIANS(b.latitude))
			)
		) <= ?
		ORDER BY distance
		LIMIT ?
	`, lat, lng, lat, lat, lng, lat, radius, limit).Scan(&results).Error

	if err != nil {
		return nil, err
	}

	var bengkels []models.Bengkel
	var catIDs []uint
	var userIDs []uint
	var regionIDs []uint
	for _, r := range results {
		bengkels = append(bengkels, r.Bengkel)
		catIDs = append(catIDs, r.CategoryID)
		userIDs = append(userIDs, r.UserID)
		if r.RegionID != nil {
			regionIDs = append(regionIDs, *r.RegionID)
		}
	}

	loadRelations := func() {
		if len(catIDs) > 0 {
			var cats []models.Category
			r.db.Preload("Parent").Where("id IN ?", catIDs).Find(&cats)
			catMap := make(map[uint]models.Category)
			for _, c := range cats {
				catMap[c.ID] = c
			}
			for i := range bengkels {
				if cat, ok := catMap[bengkels[i].CategoryID]; ok {
					bengkels[i].Category = cat
				}
			}
		}

		if len(userIDs) > 0 {
			var users []models.User
			r.db.Where("id IN ?", userIDs).Find(&users)
			userMap := make(map[uint]models.User)
			for _, u := range users {
				userMap[u.ID] = u
			}
			for i := range bengkels {
				if user, ok := userMap[bengkels[i].UserID]; ok {
					bengkels[i].User = user
				}
			}
		}

		if len(regionIDs) > 0 {
			var regions []models.Region
			r.db.Where("id IN ?", regionIDs).Find(&regions)
			regionMap := make(map[uint]models.Region)
			for _, reg := range regions {
				regionMap[reg.ID] = reg
			}
			for i := range bengkels {
				if bengkels[i].RegionID != nil {
					if reg, ok := regionMap[*bengkels[i].RegionID]; ok {
						bengkels[i].Region = &reg
					}
				}
			}
		}
	}
	loadRelations()

	if bengkels == nil {
		return []models.Bengkel{}, nil
	}
	return bengkels, nil
}

func (r *BengkelRepository) FindByUserID(userID uint) ([]models.Bengkel, error) {
	var bengkels []models.Bengkel
	err := r.db.Where("user_id = ?", userID).Preload("Category.Parent").Find(&bengkels).Error
	return bengkels, err
}

func (r *BengkelRepository) GetTotalCount() (int64, error) {
	var count int64
	err := r.db.Model(&models.Bengkel{}).Count(&count).Error
	return count, err
}

func (r *BengkelRepository) GetStats() (total int64, highRated int64, categoryCounts []struct {
	ParentName string
	Total      int64
}, err error) {
	err = r.db.Model(&models.Bengkel{}).Count(&total).Error
	if err != nil {
		return
	}

	err = r.db.Model(&models.Bengkel{}).Where("rating >= 4").Count(&highRated).Error
	if err != nil {
		return
	}

	err = r.db.Raw(`
		SELECT COALESCE(p.name, c.name) AS parent_name, COUNT(*) AS total
		FROM bengkels b
		JOIN categories c ON c.id = b.category_id
		LEFT JOIN categories p ON p.id = c.parent_id
		GROUP BY COALESCE(p.name, c.name)
	`).Scan(&categoryCounts).Error
	return
}

func (r *BengkelRepository) GetReviewCounts(bengkelIDs []uint) (map[uint]int64, error) {
	if len(bengkelIDs) == 0 {
		return nil, nil
	}
	type reviewCount struct {
		BengkelID uint
		Count     int64
	}
	var results []reviewCount
	err := r.db.Model(&models.Review{}).
		Select("bengkel_id, COUNT(*) as count").
		Where("bengkel_id IN ?", bengkelIDs).
		Group("bengkel_id").
		Find(&results).Error
	if err != nil {
		return nil, err
	}
	countMap := make(map[uint]int64, len(results))
	for _, r := range results {
		countMap[r.BengkelID] = r.Count
	}
	return countMap, nil
}

func (r *BengkelRepository) UpdateFoto(id uint, fotoURL string) error {
	return r.db.Model(&models.Bengkel{}).Where("id = ?", id).Update("foto_url", fotoURL).Error
}

func (r *BengkelRepository) GetCountByCategory() ([]struct {
	CategoryID   uint
	CategoryName string
	Total        int64
}, error) {
	var results []struct {
		CategoryID   uint
		CategoryName string
		Total        int64
	}
	err := r.db.Model(&models.Bengkel{}).
		Select("bengkels.category_id, categories.name as category_name, COUNT(*) as total").
		Joins("JOIN categories ON categories.id = bengkels.category_id").
		Group("bengkels.category_id, categories.name").
		Find(&results).Error
	return results, err
}
