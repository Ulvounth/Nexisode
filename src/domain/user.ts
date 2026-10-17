export interface User {
  /** Supabase user ID (a UUID). The owner of every row the user writes. */
  id: string;
  email: string | null;
}
