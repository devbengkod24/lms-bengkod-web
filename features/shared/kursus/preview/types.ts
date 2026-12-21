export interface PreviewBlock {
  id: string;
  type: string;
  content?: string;
  file_url?: string;
  file_name?: string;
  uploadInstruction?: string;
  is_locked?: boolean;
  points?: number;
}
