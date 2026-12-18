import { Navigate, Outlet } from "react-router-dom";
import useUserProfile from "../hooks/useUserProfile";

const AccountGuard = () => {
  const token = localStorage.getItem("accessToken");

  const {
    user,
    account,
    isLoading,
    isFetching,
    isFetchedAfterMount,
    isError,
    error,
    refetch,
  } = useUserProfile({
    retry: false,

    staleTime: 0,

    refetchOnMount: "always",

    refetchOnWindowFocus: "always",

    refetchOnReconnect: "always",

    // Check account status every 15 seconds
    // while awaiting parental consent.
    refetchInterval: (query) => {
      const status =
        query.state.data?.account?.status ??
        query.state.data?.user?.accountStatus;

      return token && status === "PENDING_CONSENT" ? 15000 : false;
    },

    refetchIntervalInBackground: false,
  });

  // Allow guests to access public pages
  if (!token) {
    return <Outlet />;
  }

  const statusCode = Number(error?.statusCode ?? error?.response?.status);

  const accountStatus = account?.status ?? user?.accountStatus;

  // The account endpoint returns 403
  // when an account has been deactivated.
  const isInactiveAccountError = isError && statusCode === 403;

  // Check whether parental consent has expired
  const accountExpires = account?.consentExpiresAt
    ? new Date(account.consentExpiresAt).getTime()
    : null;

  const hasConsentExpired =
    accountExpires !== null &&
    Number.isFinite(accountExpires) &&
    Date.now() >= accountExpires;

  // Detect declined or expired parental consent
  const isAccountDeactivated =
    isInactiveAccountError ||
    accountStatus === "INACTIVE" ||
    user?.accountStatus === "INACTIVE" ||
    (accountStatus === "PENDING_CONSENT" && hasConsentExpired);

  // Redirect before rendering the requested page
  if (isAccountDeactivated) {
    return <Navigate to="/account-deactivated" replace />;
  }

  // Wait for the account status to be checked
  if (isLoading || (!isFetchedAfterMount && isFetching)) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center bg-[#FDF2F8]">
        <div
          role="status"
          aria-label="Loading account information"
          className="w-10 h-10 rounded-full border-4 border-[#FDC0E3] border-t-primaryPink animate-spin"
        />
      </div>
    );
  }

  // Handle ordinary network and server errors
  if (isError || !user || !accountStatus) {
    return <Navigate to="/account-deactivated" replace />;
    // return (
    //   <div className="w-full min-h-screen bg-[#FDF2F8] py-20 flex items-center justify-center">
    //     <div className="w-[90%] max-w-[650px] mx-auto bg-white rounded-[23.94px] px-6 py-[54px]">
    //       <h4 className="font-extrabold font-figtree text-2xl sm:text-[32px] text-black text-center">
    //         Unable to retrieve your account
    //       </h4>

    //       <p className="mt-3 text-center text-lg font-figtree text-[#333333]">
    //         We could not retrieve your account information. Please try again.
    //       </p>

    //       <button
    //         type="button"
    //         onClick={() => refetch()}
    //         disabled={isFetching}
    //         className="cursor-pointer mt-8 w-full mx-auto max-w-[448px] bg-primaryPink hover:bg-primaryBtnHover duration-300 transition-colors rounded-[30px] h-[55px] text-base text-white font-figtree flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
    //       >
    //         {isFetching ? "Checking..." : "Try again"}
    //       </button>

    //       {statusCode === 401 && (
    //         <button
    //           type="button"
    //           onClick={() => {
    //             localStorage.removeItem("accessToken");
    //             window.location.replace("/sign-in");
    //           }}
    //           className="mt-4 w-full text-primaryPink font-figtree font-medium"
    //         >
    //           Sign in again
    //         </button>
    //       )}
    //     </div>
    //   </div>
    // );
  }

  // Active learners and learners awaiting
  // valid parental consent can continue
  return <Outlet />;
};

export default AccountGuard;
