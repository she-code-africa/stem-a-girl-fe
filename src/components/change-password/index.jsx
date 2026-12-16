import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import GlobalLayout from "../layouts/GlobalLayout";
import ArrowLeft from "../shared-components/icons/ArrowLeft";
import CustomPasswordInput from "../shared-components/inputs/CustomPassword";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { changePassword } from "../../services/mutations";
import useUserProfile from "../hooks/useUserProfile";

const schema = yup
  .object({
    oldPassword: yup.string().required("Please enter your current password."),

    newPassword: yup
      .string()
      .required("Please enter your new password.")
      .min(8, "Password must be at least 8 characters.")
      .matches(/[A-Z]/, "Password must contain at least one uppercase letter.")
      .matches(/[a-z]/, "Password must contain at least one lowercase letter.")
      .matches(
        /[^a-zA-Z0-9\s]/,
        "Password must contain at least one special character.",
      )
      .notOneOf(
        [yup.ref("oldPassword")],
        "New password must be different from your old password.",
      ),

    confirmPassword: yup
      .string()
      .required("Please confirm your password.")
      .oneOf([yup.ref("newPassword")], "Passwords do not match."),
  })
  .required();

const DEFAULT_VALUES = {
  oldPassword: "",
  newPassword: "",
  confirmPassword: "",
};

const ChangePassword = () => {
  const navigate = useNavigate();

  // Step 1 = old password
  // Step 2 = new password
  // Step 3 = success
  const [step, setStep] = useState(1);
  const [error, setError] = useState("");
  const { user } = useUserProfile();

  const {
    register,
    handleSubmit,
    trigger,
    watch,
    reset,
    formState: { errors, isValid },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: DEFAULT_VALUES,
    mode: "onChange",
    shouldUnregister: false,
  });

  const oldPassword = watch("oldPassword");

  // Change password API integration
  const {
    mutateAsync: changePasswordMutation,
    isPending: isSubmitting,
    reset: resetMutation,
  } = useMutation({
    mutationFn: changePassword,
    retry: false,
    gcTime: 0,
  });

  // STEP 1 checks
  const isOldDisabled = !oldPassword || isSubmitting;

  // STEP 2 checks
  const isNewDisabled = !isValid || isSubmitting;

  const clearError = () => {
    if (error) setError("");
  };

  // STEP 1: Validate the old password field
  const handleVerifyOld = async (e) => {
    e.preventDefault();

    if (isOldDisabled) return;

    const isOldPasswordValid = await trigger("oldPassword");

    if (!isOldPasswordValid) return;

    setError("");
    setStep(2);
  };

  // STEP 2: Change the user's password

  const onSubmit = async (data) => {
    if (step !== 2 || isSubmitting) return;

    setError("");

    const userId = user?.id || user?._id;

    if (!userId) {
      setError("Unable to retrieve your account information.");
      return;
    }

    const payload = {
      currentPassword: data.oldPassword,
      newPassword: data.newPassword,
    };

    try {
      await changePasswordMutation({
        userId,
        payload,
      });

      reset();
      setStep(3);
    } catch (err) {
      setError(
        err?.responseText ||
          err?.response?.data?.message ||
          err?.message ||
          "Something went wrong. Please try again.",
      );
    } finally {
      resetMutation();
    }
  };

  const backLinkClass =
    "mt-4 w-full font-medium text-lg text-primaryPink mx-auto max-w-[202.46px] flex items-center justify-center gap-1 cursor-pointer";

  const primaryBtnClass =
    "cursor-pointer w-full bg-primaryPink hover:bg-primaryBtnHover duration-300 transition-colors rounded-[30px] h-[55px] disabled:bg-[#FDC0E3] disabled:text-[#434343] disabled:cursor-not-allowed text-base text-white font-figtree flex items-center justify-center";

  return (
    <>
      <GlobalLayout>
        <div className="w-full min-h-screen bg-[#FDF2F8] py-20 flex items-center justify-center">
          <div className="w-[90%] xl:w-full max-w-[650px] mx-auto bg-white rounded-[23.94px] px-6 py-[27px] sm:py-[54px] lg:py-[67.03px] ">
            {/* STEP 1: OLD PASSWORD */}
            {step === 1 && (
              <div className="w-full max-w-[536.2px] mx-auto">
                <h4 className="font-extrabold font-figtree text-2xl sm:text-[32px] md:text-[40px] text-black text-center">
                  Change Your password
                </h4>

                <p className="text-center mt-3 w-full max-w-[385px] mx-auto text-lg sm:text-xl font-medium font-figtree text-[#333333]">
                  Enter your current password to continue
                </p>

                <form
                  className="mt-[38.3px] mx-auto w-full "
                  onSubmit={handleVerifyOld}
                  onChange={clearError}
                >
                  <CustomPasswordInput
                    name="oldPassword"
                    label="Old Password"
                    placeholder="Enter your password"
                    register={register}
                    errors={errors.oldPassword}
                    autoComplete="current-password"
                  />

                  {error && (
                    <p className="mt-4 text-center text-primaryPink text-sm font-figtree">
                      {error}
                    </p>
                  )}

                  <button
                    className={`${primaryBtnClass} mt-10 max-w-[448px] mx-auto`}
                    type="submit"
                    disabled={isOldDisabled}
                  >
                    {isSubmitting ? "Checking..." : "Next"}
                  </button>

                  <button
                    type="button"
                    className={backLinkClass}
                    onClick={() => navigate(-1)}
                  >
                    <ArrowLeft />
                    Back
                  </button>
                </form>
              </div>
            )}

            {/* STEP 2: NEW PASSWORD */}
            {step === 2 && (
              <div className="w-full max-w-[536.2px] mx-auto">
                <h4 className="font-extrabold font-figtree text-2xl sm:text-[32px] md:text-[40px] text-black text-center">
                  Change Your password
                </h4>

                <p className="text-center mt-2 w-full max-w-[385px] mx-auto text-lg sm:text-xl font-medium font-figtree text-[#333333]">
                  Your new password must be different from previous password
                </p>

                <form
                  className="mt-[38.3px] mx-auto w-full "
                  onSubmit={handleSubmit(onSubmit)}
                  onChange={clearError}
                >
                  <div className="w-full space-y-6">
                    <CustomPasswordInput
                      name="newPassword"
                      label="New Password"
                      placeholder="Enter your password"
                      register={register}
                      errors={errors.newPassword}
                      autoComplete="new-password"
                    />

                    <CustomPasswordInput
                      name="confirmPassword"
                      label="Confirm Password"
                      placeholder="Enter your password"
                      register={register}
                      errors={errors.confirmPassword}
                      autoComplete="new-password"
                    />
                  </div>

                  {error && (
                    <p
                      role="alert"
                      className="mt-4 text-center text-primaryPink text-sm font-figtree"
                    >
                      {error}
                    </p>
                  )}

                  <button
                    className={`${primaryBtnClass} mt-10 max-w-[448px] mx-auto`}
                    type="submit"
                    disabled={isNewDisabled}
                  >
                    {isSubmitting ? "Changing..." : "Change password"}
                  </button>

                  <button
                    type="button"
                    className={backLinkClass}
                    disabled={isSubmitting}
                    onClick={() => {
                      setStep(1);
                      setError("");
                    }}
                  >
                    <ArrowLeft />
                    Back
                  </button>
                </form>
              </div>
            )}

            {/* STEP 3: SUCCESS */}
            {step === 3 && (
              <div className="w-full max-w-[536.2px] mx-auto">
                <h4 className="font-extrabold font-figtree text-2xl sm:text-[32px] md:text-[40px] text-black text-center leading-[54px]">
                  Password changed successfully!
                </h4>

                <p className="text-center mt-2 w-full max-w-[385px] mx-auto text-lg sm:text-xl font-medium font-figtree text-[#333333]">
                  You can now log in with your new password
                </p>

                <div className="mt-[38.3px] mx-auto w-full max-w-[448px]">
                  <Link to="/sign-in" className={primaryBtnClass}>
                    Proceed to log in
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </GlobalLayout>
    </>
  );
};

export default ChangePassword;
