import { useQuery } from "@tanstack/react-query";
import api from "../../services/api";

const useUserProfile = (options = {}) => {
  const token = localStorage.getItem("accessToken");

  const query = useQuery({
    queryKey: ["me"],
    queryFn: () => api.get("/api/auth/me"),
    retry: false,
    ...options,
    enabled: !!token && options.enabled !== false,
  });

  return {
    ...query,
    user: token ? query.data?.user : null,
    account: token ? query.data?.account : null,
  };
};

export default useUserProfile;
