import { Link, useParams } from "react-router-dom";
import GlobalLayout from "../layouts/GlobalLayout";
import ArrowLeft from "../shared-components/icons/ArrowLeft";
import CustomPasswordInput from "../shared-components/inputs/CustomPassword";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

import { validateResetLink } from "../../services/queries";
import { resetPassword } from "../../services/mutations";

const schema = yup
  .object({
    password: yup
      .string()
      .required("Please enter your password.")
      .min(8, "Password must be at least 8 characters.")
      .matches(/[A-Z]/, "Password must contain at least one uppercase letter.")
      .matches(/[a-z]/, "Password must contain at least one lowercase letter.")
      .matches(
        /[^a-zA-Z0-9\s]/,
        "Password must contain at least one special character.",
      ),

    confirmPassword: yup
      .string()
      .required("Please confirm your password.")
      .oneOf([yup.ref("password")], "Passwords do not match."),
  })
  .required();

const DEFAULT_VALUES = {
  password: "",
  confirmPassword: "",
};

const CreateNewPassword = () => {
  const { id: token } = useParams();

  const {
    isPending: isValidatingLink,
    isFetching: isFetchingLink,
    isError: isValidationError,
    isSuccess: isLinkValid,
    error: validationError,
    refetch: retryValidation,
  } = useQuery({
    queryKey: ["reset-password", token],
    queryFn: () => validateResetLink(token),
    enabled: !!token,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    gcTime: 0,
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: DEFAULT_VALUES,
    mode: "onChange",
  });

  const {
    mutate: resetPasswordMutation,
    isPending: isSubmitting,
    isSuccess: isPasswordReset,
    error: resetError,
  } = useMutation({
    mutationFn: resetPassword,
  });

  const statusCode =
    validationError?.statusCode ?? validationError?.response?.status;

  const isInvalidLink =
    !token ||
    (isValidationError && [400, 401, 403, 404, 410, 422].includes(statusCode));

  const isDisabled = !isValid || !isLinkValid || isFetchingLink || isSubmitting;

  const onSubmit = (data) => {
    if (isDisabled) return;

    const payload = {
      token,
      newPassword: data.password,
    };

    resetPasswordMutation(payload);
  };

  return (
    <GlobalLayout>
      <div className="w-full min-h-screen bg-[#FDF2F8] py-20 flex items-center justify-center">
        <div className="w-[90%] xl:w-full max-w-[650px] mx-auto bg-white rounded-[23.94px] px-6 py-[27px] sm:py-[54px] lg:py-[67.03px]">
          {isPasswordReset ? (
            /* Password reset successful */
            <div className="w-full max-w-[536.2px] mx-auto">
              <h4 className="font-extrabold font-figtree text-2xl sm:text-[32px] md:text-[40px] text-black text-center">
                Password reset successful!
              </h4>

              <p className="text-center mt-2 w-full max-w-[385px] mx-auto text-lg sm:text-xl font-medium font-figtree text-[#333333]">
                You can now log in with your new password.
              </p>

              <div className="mt-[38.3px] mx-auto w-full max-w-[448px]">
                <Link
                  to="/sign-in"
                  className="cursor-pointer w-full bg-primaryPink hover:bg-primaryBtnHover duration-300 transition-colors rounded-[30px] h-[55px] text-base text-white font-figtree flex items-center justify-center"
                >
                  Proceed to log in
                </Link>
              </div>
            </div>
          ) : token && (isValidatingLink || isFetchingLink) ? (
            /* Validating password reset link */
            <div
              role="status"
              className="w-full max-w-[536.2px] mx-auto flex flex-col items-center"
            >
              <div className="w-12 h-12 border-4 border-[#FDC0E3] border-t-[#B70569] rounded-full animate-spin" />

              <h4 className="mt-6 font-extrabold font-figtree text-2xl sm:text-[32px] md:text-[40px] text-black text-center">
                Validating reset link
              </h4>

              <p className="text-center mt-3 w-full max-w-[385px] mx-auto text-lg sm:text-xl font-medium font-figtree text-[#333333]">
                Please wait while we validate your password reset link.
              </p>
            </div>
          ) : isInvalidLink ? (
            /* Invalid or expired password reset link */
            <div className="w-full max-w-[536.2px] mx-auto">
              <h4 className="font-extrabold font-figtree text-2xl sm:text-[32px] md:text-[40px] text-black text-center">
                Invalid or expired link
              </h4>

              <p className="text-center mt-3 w-full max-w-[420px] mx-auto text-lg sm:text-xl font-medium font-figtree text-[#333333]">
                Your password reset link is invalid or has expired. Please
                request a new link to reset your password.
              </p>

              <Link
                to="/forgot-password"
                className="cursor-pointer mt-10 w-full mx-auto max-w-[448px] bg-primaryPink hover:bg-primaryBtnHover duration-300 transition-colors rounded-[30px] h-[55px] text-base text-white font-figtree flex items-center justify-center"
              >
                Request a new reset link
              </Link>

              <Link
                to="/sign-in"
                className="mt-4 w-full font-medium text-lg text-primaryPink mx-auto max-w-[202.46px] flex items-center justify-center gap-1"
              >
                <ArrowLeft />
                Back to log in
              </Link>
            </div>
          ) : isValidationError ? (
            /* Network or server error */
            <div className="w-full max-w-[536.2px] mx-auto">
              <h4 className="font-extrabold font-figtree text-2xl sm:text-[32px] md:text-[40px] text-black text-center">
                Something went wrong
              </h4>

              <p className="text-center mt-3 w-full max-w-[420px] mx-auto text-lg sm:text-xl font-medium font-figtree text-[#333333]">
                We could not validate your password reset link. Please try
                again.
              </p>

              <button
                type="button"
                onClick={() => retryValidation()}
                className="cursor-pointer mt-10 w-full mx-auto max-w-[448px] bg-primaryPink hover:bg-primaryBtnHover duration-300 transition-colors rounded-[30px] h-[55px] text-base text-white font-figtree flex items-center justify-center"
              >
                Try again
              </button>

              <Link
                to="/sign-in"
                className="mt-4 w-full font-medium text-lg text-primaryPink mx-auto max-w-[202.46px] flex items-center justify-center gap-1"
              >
                <ArrowLeft />
                Back to log in
              </Link>
            </div>
          ) : (
            /* Create new password form */
            <div className="w-full max-w-[536.2px] mx-auto">
              <h4 className="font-extrabold font-figtree text-2xl sm:text-[32px] md:text-[40px] text-black text-center">
                Create new password
              </h4>

              <p className="text-center mt-2 w-full max-w-[385px] mx-auto text-lg sm:text-xl font-medium font-figtree text-[#333333]">
                Enter a new password for your account.
              </p>

              <form
                className="mt-[38.3px] mx-auto w-full"
                onSubmit={handleSubmit(onSubmit)}
              >
                <div className="w-full space-y-6">
                  <CustomPasswordInput
                    name="password"
                    label="New Password"
                    placeholder="Enter your password"
                    register={register}
                    errors={errors.password}
                    autoComplete="new-password"
                  />

                  <CustomPasswordInput
                    name="confirmPassword"
                    label="Confirm Password"
                    placeholder="Confirm your password"
                    register={register}
                    errors={errors.confirmPassword}
                    autoComplete="new-password"
                  />
                </div>

                {resetError && (
                  <p
                    role="alert"
                    className="mt-4 text-center text-primaryPink text-sm font-figtree"
                  >
                    {resetError?.responseText ||
                      resetError?.response?.data?.message ||
                      resetError?.message ||
                      "Something went wrong. Please try again."}
                  </p>
                )}

                <button
                  className="cursor-pointer mt-10 w-full mx-auto max-w-[448px] bg-primaryPink hover:bg-primaryBtnHover duration-300 transition-colors rounded-[30px] h-[55px] disabled:bg-[#FDC0E3] disabled:text-[#434343] disabled:cursor-not-allowed text-base text-white font-figtree flex items-center justify-center"
                  type="submit"
                  disabled={isDisabled}
                >
                  {isSubmitting ? "Resetting..." : "Reset password"}
                </button>

                <Link
                  to="/sign-in"
                  className="mt-4 w-full font-medium text-lg text-primaryPink mx-auto max-w-[202.46px] flex items-center justify-center gap-1"
                >
                  <ArrowLeft />
                  Back to log in
                </Link>
              </form>
            </div>
          )}
        </div>
      </div>
    </GlobalLayout>
  );
};

export default CreateNewPassword;
