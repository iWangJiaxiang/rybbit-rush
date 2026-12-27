import { useQuery } from "@tanstack/react-query";
import { authedFetch } from "../api/utils";

interface Configs {
  disableSignup: boolean;
  totpEnrollmentEnabled?: boolean;
  mapboxToken: string;
  liteDashboard: boolean;
  gscEnabled: boolean;
  botsEnabled: boolean;
  pagesEnabled: boolean;
  webVitalsEnabled: boolean;
  /** Label of the OpenID Connect login button; null when the server has none configured. */
  oidcProviderName?: string | null;
  oidcIssuer?: string | null;
  heatmapsEnabled?: boolean;
}

export function useConfigs() {
  const { data, isLoading, error } = useQuery<Configs>({
    queryKey: ["configs"],
    queryFn: () => authedFetch<Configs>("/config"),
  });

  return {
    configs: data,
    isLoading,
    error,
  };
}
