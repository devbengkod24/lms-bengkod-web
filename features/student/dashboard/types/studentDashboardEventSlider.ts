export interface StudentEvent {
  id: number;
  title: string;
  description: string;
  date_event?: string;
  images?: { image: string }[];
}
