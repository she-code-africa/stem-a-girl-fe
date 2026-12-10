import GlobalLayout from "../layouts/GlobalLayout";
import ArrowLeft from "../shared-components/icons/ArrowLeft";
import { Link } from "react-router-dom";
import CustomInput from "../shared-components/inputs/CustomInput";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { forgotPassword } from "../../services/mutations";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

const schema = yup
  .object({
    email: yup
      .string()
      .trim()
      .email("Please enter a valid email address.")
      .required("Please enter your email address."),
  })
  .required();

const DEFAULT_VALUES = {
  email: "",
};

const ForgotPassword = () => {
  const [linkSent, setLinkSent] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState("");
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: DEFAULT_VALUES,
    mode: "onChange",
  });

  const { mutate, isPending } = useMutation({
    mutationFn: forgotPassword,

    onSuccess: (_, payload) => {
      setSubmittedEmail(payload.email);
      setLinkSent(true);
      setError("");
    },

    onError: (err) => {
      setError(
        err?.responseText ||
          err?.response?.data?.message ||
          err?.message ||
          "Something went wrong. Please try again.",
      );
    },
  });

  const isDisabled = !isValid || isPending;

  const onSubmit = (data) => {
    setError("");

    mutate({
      email: data.email.trim(),
    });
  };

  const handleResendLink = () => {
    if (!submittedEmail || isPending) return;

    setError("");

    mutate({
      email: submittedEmail,
    });
  };

  return (
    <GlobalLayout>
      <div className="w-full min-h-screen bg-[#FDF2F8] py-20 flex items-center justify-center">
        <div className="w-[90%] xl:w-full max-w-[650px] mx-auto bg-white rounded-[23.94px] px-6">
          <div className="w-full mx-auto max-w-[536.2px] py-6 sm:py-9 md:py-[67.02px]">
            <h4 className="font-extrabold font-figtree text-2xl sm:text-[32px] md:text-[40px] text-black text-center">
              {linkSent ? "Check your email" : "Forgot Password?"}
            </h4>

            <p
              className={`text-center mt-3 w-full ${
                !linkSent ? "max-w-[385px]" : ""
              } mx-auto text-lg sm:text-xl font-medium font-figtree`}
            >
              {linkSent
                ? `If an account exists for ${submittedEmail}, you will receive a password reset link.`
                : "No worries! Enter your email and we’ll send you a link to reset your password."}
            </p>

            <div className="w-full mt-[38.3px]">
              {linkSent ? (
                <>
                  <p className="mt-4 w-full text-center font-semibold text-base font-figtree text-[#333333]">
                    Didn’t receive the link?{" "}
                    <button
                      onClick={handleResendLink}
                      type="button"
                      className="text-primaryPink disabled:opacity-50 disabled:cursor-not-allowed"
                      disabled={isPending}
                    >
                      {isPending ? "Sending..." : "Resend link"}
                    </button>
                  </p>

                  {error && (
                    <p
                      role="alert"
                      className="mt-3 text-center text-primaryPink text-sm font-figtree"
                    >
                      {error}
                    </p>
                  )}

                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => {
                      setLinkSent(false);
                      setError("");
                    }}
                    className="mt-4 w-full text-center font-medium text-primaryPink font-figtree disabled:opacity-50"
                  >
                    Use a different email address
                  </button>
                </>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)}>
                  <CustomInput
                    name="email"
                    label="Email"
                    type="email"
                    placeholder="Enter your email address"
                    register={register}
                    errors={errors.email}
                    autoComplete="email"
                  />

                  {error && (
                    <p
                      role="alert"
                      className="mt-3 text-center text-primaryPink text-sm font-figtree"
                    >
                      {error}
                    </p>
                  )}

                  <button
                    className="cursor-pointer mt-10 w-full mx-auto max-w-[448px] bg-primaryPink hover:bg-primaryBtnHover duration-300 transition-colors rounded-[30px] h-[55px] disabled:bg-[#FDC0E3] disabled:text-[#434343] disabled:cursor-not-allowed text-base text-white font-figtree flex items-center justify-center"
                    type="submit"
                    disabled={isDisabled}
                  >
                    {isPending ? "Sending..." : "Send reset link"}
                  </button>
                </form>
              )}

              <Link
                to="/sign-in"
                className={`mt-6 w-full font-medium text-lg ${
                  linkSent ? "text-[#81717A]" : "text-primaryPink"
                } mx-auto max-w-[202.46px] flex items-center justify-center gap-1`}
              >
                <ArrowLeft
                  className={linkSent ? "text-[#81717A]" : "text-primaryPink"}
                />
                Back to log in
              </Link>
            </div>
          </div>
        </div>
      </div>
    </GlobalLayout>
  );
};

export default ForgotPassword;
