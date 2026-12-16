import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { toast } from "react-toastify";

import GlobalLayout from "../layouts/GlobalLayout";
import OTPInput from "../shared-components/inputs/OTPInput";
import useUserProfile from "../hooks/useUserProfile";

import { verifyOtp, resendVerificationOtp } from "../../services/mutations";

const CODE_LENGTH = 6;
const RESEND_COOLDOWN = 60;

const getErrorMessage = (error, fallback) => {
  const message =
    error?.responseText || error?.response?.data?.message || error?.message;

  return typeof message === "string" && message.trim() ? message : fallback;
};

const getRemainingSeconds = (deadline) => {
  return Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
};

const VerifyEmailPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const { user, isLoading: loadingUser } = useUserProfile();

  const token = localStorage.getItem("accessToken");

  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [otpInputKey, setOtpInputKey] = useState(0);

  const [resendAvailableAt, setResendAvailableAt] = useState(
    () => location.state?.resendAvailableAt ?? 0,
  );

  const [countdown, setCountdown] = useState(() =>
    getRemainingSeconds(resendAvailableAt),
  );

  const courseSlug =
    location.state?.slug ||
    (() => {
      try {
        return sessionStorage.getItem("selectedCourseSlug");
      } catch {
        return null;
      }
    })();

  const destination = courseSlug ? `/course/${courseSlug}` : "/courses";

  const email = user?.email || location.state?.email || "";

  const isComplete = /^\d{6}$/.test(code);

  useEffect(() => {
    const updateCountdown = () => {
      setCountdown(getRemainingSeconds(resendAvailableAt));
    };

    updateCountdown();

    if (resendAvailableAt <= Date.now()) {
      return;
    }

    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, [resendAvailableAt]);

  useEffect(() => {
    if (user && (user.emailVerified === true || user.isMinor === true)) {
      navigate(destination, {
        replace: true,
      });
    }
  }, [user, destination, navigate]);

  const { mutate: verifyEmail, isPending: isVerifying } = useMutation({
    mutationFn: verifyOtp,
    retry: false,

    onSuccess: async (data) => {
      setError("");

      await queryClient.cancelQueries({
        queryKey: ["me"],
      });

      queryClient.setQueryData(["me"], data);

      toast.success("Email verified successfully!");

      navigate(destination, {
        replace: true,
      });
    },

    onError: async (error) => {
      const status = error?.statusCode || error?.response?.status;

      if (status === 409) {
        await queryClient.invalidateQueries({
          queryKey: ["me"],
        });
      }

      setError(
        getErrorMessage(
          error,
          "Unable to verify your email. Please try again.",
        ),
      );
    },
  });

  const { mutate: resendCode, isPending: isResending } = useMutation({
    mutationFn: resendVerificationOtp,
    retry: false,

    onSuccess: () => {
      setError("");
      setCode("");

      setOtpInputKey((prev) => prev + 1);

      // Start a new 60-second countdown
      setResendAvailableAt(Date.now() + RESEND_COOLDOWN * 1000);

      toast.success("A new verification code has been sent to your email.");
    },

    onError: async (error) => {
      const status = error?.statusCode || error?.response?.status;

      if (status === 409) {
        await queryClient.invalidateQueries({
          queryKey: ["me"],
        });
      }

      if (status === 429) {
        setResendAvailableAt(Date.now() + RESEND_COOLDOWN * 1000);
      }

      setError(
        getErrorMessage(error, "Unable to resend code. Please try again."),
      );
    },
  });

  const handleCodeChange = (value) => {
    setCode(value);

    if (error) {
      setError("");
    }
  };

  const handleVerify = (e) => {
    e.preventDefault();

    if (!token || !isComplete || isVerifying || isResending) {
      return;
    }

    setError("");

    verifyEmail({
      otp: code,
    });
  };

  const handleResend = () => {
    if (!token || countdown > 0 || isResending || isVerifying) {
      return;
    }

    setError("");
    resendCode();
  };

  const isVerifyDisabled = !isComplete || isVerifying || isResending || !token;

  const isResendDisabled =
    countdown > 0 || isResending || isVerifying || !token;

  return (
    <GlobalLayout>
      <div className="w-full min-h-screen bg-[#FDF2F8] py-20 flex items-center justify-center">
        <div className="w-[90%] xl:w-full max-w-[650px] mx-auto bg-white rounded-[23.94px] px-6 py-[27px] sm:py-[54px] lg:py-[67.03px] sm:px-[57.45px]">
          <h4 className="font-extrabold font-figtree text-2xl sm:text-[32px] md:text-[36px] text-black text-center">
            Verify your email address
          </h4>

          {!token ? (
            <div className="mt-6 text-center">
              <p className="font-figtree text-lg">
                Kindly sign in to verify your email address.
              </p>

              <Link
                to="/sign-in"
                className="mt-8 mx-auto w-full max-w-[448px] bg-primaryPink hover:bg-primaryBtnHover transition-colors rounded-[30px] h-[55px] text-base text-white font-figtree flex items-center justify-center"
              >
                Sign in
              </Link>
            </div>
          ) : (
            <>
              <p className="font-medium font-figtree text-center mt-2 text-lg sm:text-xl sm:px-[75.6px]">
                Enter the 6 digit verification code sent to{" "}
                <span className="break-all">
                  {email ||
                    (loadingUser
                      ? "your email..."
                      : "your registered email address")}
                </span>
              </p>

              <form
                onSubmit={handleVerify}
                className="mt-[38.3px] mx-auto w-full max-w-[448px]"
              >
                <OTPInput
                  key={otpInputKey}
                  length={CODE_LENGTH}
                  onChange={handleCodeChange}
                />

                {/* API error message */}
                {error && (
                  <p
                    role="alert"
                    className="mt-4 text-center text-primaryPink text-sm font-figtree"
                  >
                    {error}
                  </p>
                )}

                {/* Verify button */}
                <button
                  className="cursor-pointer mt-10 mx-auto w-full bg-primaryPink hover:bg-primaryBtnHover duration-300 transition-colors rounded-[30px] h-[55px] disabled:bg-[#FDC0E3] disabled:text-[#434343] disabled:cursor-not-allowed text-base text-white font-figtree flex items-center justify-center gap-2"
                  type="submit"
                  disabled={isVerifyDisabled}
                >
                  {isVerifying ? (
                    <>
                      <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    "Continue"
                  )}
                </button>

                {/* Resend code */}
                <p className="mt-4 w-full text-center font-semibold text-base font-figtree text-[#333333]">
                  Didn’t get a code?{" "}
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={isResendDisabled}
                    className="text-primaryPink disabled:text-[#999999] disabled:cursor-not-allowed transition-colors"
                  >
                    {isResending
                      ? "Sending..."
                      : countdown > 0
                        ? `Resend code (${countdown}s)`
                        : "Resend code"}
                  </button>
                </p>

                <p className="mt-3 text-center text-xs sm:text-sm font-figtree text-[#666666]">
                  Your verification code expires after 10 minutes.
                </p>
              </form>
            </>
          )}
        </div>
      </div>
    </GlobalLayout>
  );
};

export default VerifyEmailPage;
