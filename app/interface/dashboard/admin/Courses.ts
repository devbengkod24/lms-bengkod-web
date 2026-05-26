import { Meta } from "../../Meta";

// ==================== COURSE TYPES ====================

export interface CourseData {
  id: number;
  first_article_id: number;
  title: string;
  image: string;
  background_image: string;
  tools: string;
  rating: number;
  level: string;
  student_count: number;
}

export interface CourseResponse {
  data: CourseData[];
  meta: Meta;
}

// ==================== SECTION TYPES ====================

// Untuk level Section (top level)
export type SectionLevelType = "SECTION" | "ARTICLE" | "QUIZ" | "ASSIGNMENT";

// Untuk level Sub Section
export type SubSectionLevelType = "ARTICLE" | "QUIZ" | "ASSIGNMENT";

// Untuk level Sub Sub Section
export type ContentType = "ARTICLE" | "QUIZ" | "ASSIGNMENT";

// ==================== INTERFACES ====================

export interface SubSubSection {
  id: number;
  title: string;
  type: ContentType;
  sort_order: number;
}

export interface SubSection {
  id: number;
  section_id: number;
  title: string;
  type: SubSectionLevelType;
  sort_order: number;
  sub_sub_sections: SubSubSection[];
}

export interface SectionData {
  id: number;
  course_id?: number;
  title: string;
  type: SectionLevelType;
  sort_order?: number;
  is_published: boolean;
  created_at?: string;
  updated_at?: string;
  sub_sections: SubSection[];
}

// ==================== RESPONSES ====================

export interface SectionResponse {
  data: SectionData[];
  meta: Meta;
}

export interface SubSectionResponse {
  data: SubSection[];
  meta: Meta;
}

export interface SubSubSectionResponse {
  data: SubSubSection[];
  meta: Meta;
}