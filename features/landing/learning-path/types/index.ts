export interface PathItem {
  id: number;
  name: string;
  short_description?: string | null;
  image?: string | null;
  background_image?: string | null;
  category?: string | null;
  path_category?: { id: number; name: string } | null;
  level?: string | null;
  rating?: number | null;
  student_count?: number;
}

export interface PathCatalog {
  paths: PathItem[];
  categories: string[];
}
