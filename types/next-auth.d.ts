import "next-auth";

declare module "next-auth" {
  interface User {
    id: string;
    userName: string;
    email: string;
    fullName: string;
    roleId: string;
    institutionId: string;
    permissions?: string[];
  }

  interface Session {
    user: User;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    userName: string;
    fullName: string;
    roleId: string;
    institutionId: string;
    permissions?: string[];
  }
}
