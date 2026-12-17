export interface DiscussionReply {
  id: number;
  user: { name: string; image?: string };
  comment_reply: string;
  images?: string[];
  created_ago: string;
}
