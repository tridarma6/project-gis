package dto

type CreateBengkelRequest struct {
	Name        string  `json:"name" binding:"required,min=3,max=200"`
	Description string  `json:"description"`
	Address     string  `json:"address" binding:"required"`
	Kecamatan   string  `json:"kecamatan"`
	RegionID    *uint   `json:"region_id"`
	Latitude    float64 `json:"latitude" binding:"required"`
	Longitude   float64 `json:"longitude" binding:"required"`
	Phone       string  `json:"phone"`
	JamBuka     string  `json:"jam_buka"`
	JamTutup    string  `json:"jam_tutup"`
	CategoryID  uint    `json:"category_id" binding:"required"`
}

type UpdateBengkelRequest struct {
	Name        string  `json:"name" binding:"min=3,max=200"`
	Description string  `json:"description"`
	Address     string  `json:"address"`
	Kecamatan   string  `json:"kecamatan"`
	RegionID    *uint   `json:"region_id"`
	Latitude    float64 `json:"latitude"`
	Longitude   float64 `json:"longitude"`
	Phone       string  `json:"phone"`
	JamBuka     string  `json:"jam_buka"`
	JamTutup    string  `json:"jam_tutup"`
	CategoryID  uint    `json:"category_id"`
}
