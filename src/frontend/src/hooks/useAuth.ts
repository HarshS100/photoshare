import { useInternetIdentity } from "@caffeineai/core-infrastructure";

export function useAuth() {
  const {
    identity,
    login,
    clear,
    loginStatus,
    isAuthenticated,
    isInitializing,
    isLoggingIn,
  } = useInternetIdentity();

  return {
    identity,
    login,
    logout: clear,
    loginStatus,
    isAuthenticated,
    isInitializing,
    isLoggingIn,
  };
}
