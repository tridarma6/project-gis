package dto

type CreateBookingRequest struct {
	BookingDate        string `json:"booking_date" binding:"required"`
	BookingTime        string `json:"booking_time" binding:"required"`
	ServiceDescription string `json:"service_description"`
	Phone              string `json:"phone"`
}

type UpdateBookingStatusRequest struct {
	Status string `json:"status" binding:"required,oneof=confirmed completed cancelled"`
	Notes  string `json:"notes"`
}
