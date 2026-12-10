import { useQuery } from "@tanstack/react-query";
import { getMe } from "../../services/queries";

const useUserProfile = () => {
  const token = localStorage.getItem("accessToken");

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["me"],
    queryFn: getMe,
    enabled: !!token,
    retry: false,
    staleTime: 1000 * 60 * 5,
  });

  return {
    user: token ? data?.user : undefined,
    account: token ? data?.account : undefined,
    isLoading,
    isError,
    error,
  };
};

export default useUserProfile;
