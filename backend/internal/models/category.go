package models

import "time"

type Category struct {
	ID        uint        `gorm:"primaryKey" json:"id"`
	Name      string      `gorm:"size:100;not null" json:"name"`
	Slug      string      `gorm:"size:100;uniqueIndex;not null" json:"slug"`
	Icon      string      `gorm:"size:255" json:"icon"`
	ParentID  *uint       `gorm:"index" json:"parent_id"`
	Parent    *Category   `gorm:"foreignKey:ParentID" json:"parent,omitempty"`
	Children  []Category  `gorm:"foreignKey:ParentID" json:"children,omitempty"`
	CreatedAt time.Time   `json:"created_at"`
	UpdatedAt time.Time   `json:"updated_at"`
}
