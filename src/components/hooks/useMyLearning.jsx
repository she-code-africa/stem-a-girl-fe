import { useQuery } from "@tanstack/react-query";
import { getMyLearning } from "../../services/queries";
import useUserProfile from "./useUserProfile";

const useMyLearning = () => {
  const { user } = useUserProfile();

  const userId = user?.id ?? user?._id;

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["learning", userId],
    queryFn: getMyLearning,
    enabled: !!userId,
  });

  return {
    enrollments: userId ? data : undefined,
    isLoading,
    isError,
    refetch,
  };
};

export default useMyLearning;
