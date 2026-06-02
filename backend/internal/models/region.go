package models

import "time"

type RegionType string

const (
	RegionProvince RegionType = "province"
	RegionCity     RegionType = "city"
	RegionDistrict RegionType = "district"
)

type Region struct {
	ID        uint        `gorm:"primaryKey" json:"id"`
	Name      string      `gorm:"size:200;not null;index" json:"name"`
	Type      RegionType  `gorm:"size:20;not null;index" json:"type"`
	ParentID  *uint       `gorm:"index" json:"parent_id"`
	Parent    *Region     `gorm:"foreignKey:ParentID" json:"parent,omitempty"`
	Children  []Region    `gorm:"foreignKey:ParentID" json:"children,omitempty"`
	Latitude  *float64    `gorm:"type:double precision" json:"latitude,omitempty"`
	Longitude *float64    `gorm:"type:double precision" json:"longitude,omitempty"`
	CreatedAt time.Time   `json:"created_at"`
	UpdatedAt time.Time   `json:"updated_at"`
}
