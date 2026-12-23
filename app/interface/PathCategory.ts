export interface PathCategoryItem {
  id: number;
  name: string;
  description: string | null;
  image_url?: string | null;
  created_at?: string;
  updated_at?: string;
  paths?: Array<{
    id: number;
    name: string;
    short_description?: string;
    image?: string;
    type_path?: string;
  }>;
}

export interface PathCategoryRequest {
  name: string;
  description?: string;
  remove_image?: true;
}

export interface PathCategoryDropdownItem {
  id: number;
  name: string;
}

export interface PathCategoryResponse {
  data: PathCategoryItem[];
  meta: {
    status_code: number;
    success: boolean;
    message: string;
    pagination?: {
      total: number;
      per_page: number;
      current_page: number;
      total_pages: number;
    };
  };
}
