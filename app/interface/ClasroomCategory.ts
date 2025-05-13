export interface ClassroomCategoryResponse {
  id: number;
  name: string;
  description: string;
  created_at: string;
  updated_at: string;
}

export interface ClassroomCategoryRequest {
  name: string;
  description: string;
}
