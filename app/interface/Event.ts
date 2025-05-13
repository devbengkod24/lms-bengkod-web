export interface EventResponse {
  id: number;
  title: string;
  description: string;
  date_event: string;
  images: Array<{
    id: number;
    image: string;
  }>;
}

export interface EventForm {
  title: string;
  description: string;
  date_event: string;
  image: string[];
}
