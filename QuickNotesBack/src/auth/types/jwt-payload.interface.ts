export interface JwtPayload {
  sub: number;
  email: string;
  iat?: number;
  exp?: number;
}

export interface UserPayload {
  id: number;
  email: string;
  createdAt: Date;
}
