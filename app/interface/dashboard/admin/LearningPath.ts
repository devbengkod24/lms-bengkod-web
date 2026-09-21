import { Meta } from "../../Meta";

export interface LearningPathData {
  id: number;
  name: string;
  description: string;
  short_description: string | null;
  image: string;
  background_image: string | null;
  author: string | null;
  url_trailer: string | null;
  category: string | null;
  type_path: string | null;
  path_category?: {
    id: number;
    name: string;
    description?: string | null;
  } | null;
  path_category_id?: number | null;
}

export interface LearningPathResponse {
  data: LearningPathData[];
  meta: Meta;
}
