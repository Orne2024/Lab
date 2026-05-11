import { useAuthContext } from "@/contexts/auth-context";

export function useAuth(options?: { autoFetch?: boolean }) {
  // The context now handles the global state. 
  // options.autoFetch is handled by the AuthProvider.
  return useAuthContext();
}
