export interface User {
  id: string;

  userId: string;

  name: string;

  role: string;

  phone: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}