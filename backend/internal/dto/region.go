package dto

type RegionResponse struct {
	ID        uint             `json:"id"`
	Name      string           `json:"name"`
	Type      string           `json:"type"`
	ParentID  *uint            `json:"parent_id"`
	Latitude  *float64         `json:"latitude,omitempty"`
	Longitude *float64         `json:"longitude,omitempty"`
	Children  []RegionResponse `json:"children,omitempty"`
}
