import { useState } from "react";
import { Link } from "react-router-dom";
import CustomInput from "../../shared-components/inputs/CustomInput";
import CustomPasswordInput from "../../shared-components/inputs/CustomPassword";
import ArrowLeft from "../../shared-components/icons/ArrowLeft";

const PRIMARY_BUTTON =
  "cursor-pointer w-full bg-primaryPink hover:bg-primaryBtnHover duration-300 transition-colors rounded-[30px] h-[55px] disabled:bg-[#FDC0E3] disabled:text-[#434343] disabled:cursor-not-allowed text-base text-white font-figtree flex items-center justify-center";

const SECONDARY_BUTTON =
  "cursor-pointer w-full border border-primaryPink hover:bg-primaryBtnHover duration-300 transition-colors rounded-[30px] h-[55px] text-base text-primaryPink hover:text-white font-figtree flex items-center justify-center";

const AccountOnboarding = ({
  isAdult,
  goBack,
  form,
  handleRegisterUser,
  isPending,
}) => {
  const [isPasswordStep, setIsPasswordStep] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    trigger,
    formState: { errors },
  } = form;

  const [name, username, email, password, confirmPassword] = watch([
    "name",
    "username",
    "email",
    "password",
    "confirmPassword",
  ]);

  const isDetailsDisabled =
    !name?.trim() || !username?.trim() || !email?.trim();

  const isPasswordDisabled = !password || !confirmPassword || isPending;

  const handleNext = async (e) => {
    e.preventDefault();

    const isValid = await trigger(["name", "username", "email"]);

    if (isValid) {
      setIsPasswordStep(true);
    }
  };

  const handleBack = () => {
    if (isPasswordStep) {
      setIsPasswordStep(false);
    } else {
      goBack();
    }
  };

  const heading = isPasswordStep
    ? "Create your password"
    : isAdult
      ? "Create an account"
      : "Get parental/guardian consent";

  const description = isPasswordStep
    ? "Create a password you’ll use to sign in to your account."
    : isAdult
      ? "Sign up to begin your journey."
      : "Enter your Parent/Guardian’s email and ask them to give their consent.";

  const emailInput = (
    <CustomInput
      name="email"
      label={isAdult ? "Email" : "Parent/Guardian Email"}
      type="email"
      placeholder={
        isAdult
          ? "Enter your email address"
          : "Enter your parent/guardian’s email address"
      }
      register={register}
      errors={errors.email}
    />
  );

  return (
    <div className="w-full">
      <button
        type="button"
        onClick={handleBack}
        disabled={isPending}
        className="flex font-medium font-figtree text-primaryPink w-full max-w-[86px] gap-1 items-center justify-center cursor-pointer"
      >
        <ArrowLeft />
        Go back
      </button>

      <h3 className="mt-[30px] font-figtree text-black font-extrabold text-2xl sm:text-[32px] md:text-[36px]">
        {heading}
      </h3>

      <p className="text-[#333333] mt-[10px] text-lg font-medium font-figtree">
        {description}
      </p>

      <form
        noValidate
        className="mt-12 w-full"
        onSubmit={
          isPasswordStep ? handleSubmit(handleRegisterUser) : handleNext
        }
      >
        {isPasswordStep ? (
          <>
            <div className="w-full space-y-3">
              <CustomPasswordInput
                name="password"
                label="Password"
                placeholder="Enter your password"
                register={register}
                errors={errors.password}
              />

              <CustomPasswordInput
                name="confirmPassword"
                label="Confirm password"
                placeholder="Re-enter your password"
                register={register}
                errors={errors.confirmPassword}
              />
            </div>

            <div className="mt-10 w-full space-y-4">
              <button
                className={PRIMARY_BUTTON}
                type="submit"
                disabled={isPasswordDisabled}
              >
                {isPending ? "Creating..." : "Create account"}
              </button>

              <button
                className={SECONDARY_BUTTON}
                type="button"
                disabled={isPending}
                onClick={handleBack}
              >
                Back
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="w-full space-y-3">
              {!isAdult && emailInput}

              <CustomInput
                name="name"
                label="Full name"
                type="text"
                placeholder="Enter your full name"
                register={register}
                errors={errors.name}
              />

              <CustomInput
                name="username"
                label="Username"
                type="text"
                placeholder="Choose a username"
                register={register}
                errors={errors.username}
              />

              {isAdult && emailInput}
            </div>

            <button
              className={`${PRIMARY_BUTTON} mt-10`}
              type="submit"
              disabled={isDetailsDisabled}
            >
              Next
            </button>
          </>
        )}
      </form>

      <p className="mt-4 w-full text-center font-semibold text-base font-figtree text-[#333333]">
        Already have an account?{" "}
        <Link to="/sign-in" className="text-primaryPink">
          Sign in
        </Link>
      </p>
    </div>
  );
};

export default AccountOnboarding;
