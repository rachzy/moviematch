export type LoginInput = { email: string; password: string };
export type RegisterInput = LoginInput & { username: string };
export type User = { id: string; email: string; username: string };
// O que o menu do topo mostra (vem de GET /users/me).
export type Account = User & {
  nickname: string | null;
  avatarUrl: string | null;
};
export type LoginResponse = { message: string; accessToken?: string };
