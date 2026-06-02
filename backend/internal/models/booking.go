package models

import "time"

type BookingStatus string

const (
	BookingPending   BookingStatus = "pending"
	BookingConfirmed BookingStatus = "confirmed"
	BookingCompleted BookingStatus = "completed"
	BookingCancelled BookingStatus = "cancelled"
)

type Booking struct {
	ID                 uint          `gorm:"primaryKey" json:"id"`
	UserID             uint          `gorm:"index;not null" json:"user_id"`
	BengkelID          uint          `gorm:"index;not null" json:"bengkel_id"`
	BookingDate        string        `gorm:"type:date;not null" json:"booking_date"`
	BookingTime        string        `gorm:"type:time;not null" json:"booking_time"`
	ServiceDescription string        `gorm:"type:text" json:"service_description"`
	Phone              string        `gorm:"size:20" json:"phone"`
	Status             BookingStatus `gorm:"size:20;default:pending;index" json:"status"`
	Notes              string        `gorm:"type:text" json:"notes"`
	User               User          `gorm:"foreignKey:UserID" json:"user,omitempty"`
	Bengkel            Bengkel       `gorm:"foreignKey:BengkelID" json:"bengkel,omitempty"`
	CreatedAt          time.Time     `json:"created_at"`
	UpdatedAt          time.Time     `json:"updated_at"`
}
