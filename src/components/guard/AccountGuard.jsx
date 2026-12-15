import { Navigate, Outlet } from "react-router-dom";
import useUserProfile from "../hooks/useUserProfile";

const AccountGuard = () => {
  const { user, account, isLoading } = useUserProfile();

  const token = localStorage.getItem("accessToken");

  // Allow guests to access public pages and preview courses
  if (!token) {
    return <Outlet />;
  }

  // Wait for the account information
  if (isLoading) {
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

  const accountExpires = account?.consentExpiresAt
    ? new Date(account.consentExpiresAt).getTime()
    : null;

  const hasConsentExpired =
    accountExpires !== null && Date.now() >= accountExpires;

  const isAccountDeactivated =
    user?.isMinor &&
    (account?.status === "INACTIVE" ||
      (account?.status === "PENDING_CONSENT" && hasConsentExpired));

  if (isAccountDeactivated) {
    return <Navigate to="/account-deactivated" replace />;
  }

  return <Outlet />;
};

export default AccountGuard;
