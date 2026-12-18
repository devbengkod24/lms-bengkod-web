export type NotificationCategory = "absence" | "feedback" | "announcement" | "schedule" | "token";

export interface NotificationItem {
  id: number;
  title: string;
  body: string;
  time: string;
  read: boolean;
  category: NotificationCategory;
  targetPath: string;
}
