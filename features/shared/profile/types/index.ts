export interface UserProfile {
  id: number;
  identityCode: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  image: string;
}
