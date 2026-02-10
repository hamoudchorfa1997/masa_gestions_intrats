export type User = {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
};

/**
 * API User - Extended type for authenticated API requests
 * Contains all user data available in the session
 */
export type ApiUser = {
  id: string;
  userName: string;
  fullName: string;
  email: string;
  roleId: string;
  institutionId: string;
  permissions: string[];
};
