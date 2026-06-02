package dto

type CreateCategoryRequest struct {
	Name     string `json:"name" binding:"required,min=2,max=100"`
	Slug     string `json:"slug" binding:"required"`
	Icon     string `json:"icon"`
	ParentID *uint  `json:"parent_id"`
}

type UpdateCategoryRequest struct {
	Name string `json:"name" binding:"min=2,max=100"`
	Slug string `json:"slug"`
	Icon string `json:"icon"`
}
