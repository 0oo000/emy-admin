export class User {
  id!: number;
  username!: string;
  email!: string;
  password!: string;
  role!: string;
  roles?: string[];
  status!: string;
  created_at!: Date;
  updated_at!: Date;
  country?: string;
  city?: string;
}
