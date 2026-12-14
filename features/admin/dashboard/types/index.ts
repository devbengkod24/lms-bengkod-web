export interface DashboardData {
  cards: {
    total_students: number;
    active_classes: number;
    total_courses: number;
    total_learning_paths: number;
  };
  recent_contents: Array<{
    id: number; type: string; title: string; author: string;
    image?: string | null; updated_at: string; created_at: string;
  }>;
  top_5_popular_courses: Array<{
    id: number; title: string; author: string; image: string; student_count: number;
  }>;
  popularitas: Array<{ id: number; name: string; image: string | null; class_count: number }>;
  tren: Array<{ id: number; name: string; image: string | null; student_count: number }>;
  sertifikasi: Array<{ id: number; name: string; image: string | null; student_count: number }>;
  submission_activity: Array<{ week: string; submission_count: number }>;
}

export interface VBarDatum { nama: string; namaFull: string; value: number; color: string; }

export interface TrendSeries {
  rows: Array<Record<string, number | string>>;
  top5Lps: string[];
}
