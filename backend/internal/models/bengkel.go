package models

import (
	"time"
)

type Bengkel struct {
	ID          uint      `gorm:"primaryKey" json:"id"`
	UserID      uint      `gorm:"index;not null" json:"user_id"`
	Name        string    `gorm:"size:200;not null" json:"name"`
	Description string    `gorm:"type:text" json:"description"`
	Address     string    `gorm:"type:text;not null" json:"address"`
	Kecamatan   string    `gorm:"size:100;index" json:"kecamatan"`
	RegionID    *uint     `gorm:"index" json:"region_id"`
	Latitude    float64   `gorm:"not null" json:"latitude"`
	Longitude   float64   `gorm:"not null" json:"longitude"`
	Phone       string    `gorm:"size:20" json:"phone"`
	JamBuka     string    `gorm:"size:10" json:"jam_buka"`
	JamTutup    string    `gorm:"size:10" json:"jam_tutup"`
	CategoryID  uint      `gorm:"index;not null" json:"category_id"`
	FotoURL     string    `gorm:"size:255" json:"foto_url"`
	Rating      float64   `gorm:"default:0" json:"rating"`
	TotalReviews int64    `gorm:"-" json:"total_reviews"`
	User        User      `gorm:"foreignKey:UserID" json:"user,omitempty"`
	Category    Category  `gorm:"foreignKey:CategoryID" json:"category,omitempty"`
	Region      *Region   `gorm:"foreignKey:RegionID" json:"region,omitempty"`
	Reviews     []Review  `gorm:"foreignKey:BengkelID" json:"reviews,omitempty"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}
