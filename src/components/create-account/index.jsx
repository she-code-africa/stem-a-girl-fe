import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { toast, ToastContainer } from "react-toastify";
import * as yup from "yup";

import GlobalLayout from "../layouts/GlobalLayout";
import ArrowLeft from "../shared-components/icons/ArrowLeft";
import RegisterStepOne from "./steps/RegisterStepOne";
import { registerAUser } from "../../services/mutations";
import { monthToNumber } from "../../utils/helper";
import {
  rememberRegistrationEnrollment,
  completeRegistrationEnrollment,
  clearCourseSelection,
  enrollmentErrorMessage,
} from "../../utils/registrationEnrollment";

const schema = yup
  .object({
    name: yup.string().trim().required("Please enter your name."),
    email: yup
      .string()
      .trim()
      .email("Please enter a valid email address.")
      .required("Please enter your email address."),
    username: yup
      .string()
      .required("Please enter your username.")
      .matches(
        /^[a-zA-Z0-9]+$/,
        "Username must contain only letters and numbers.",
      ),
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
    month: yup.string().required("Please select your birth month."),
    year: yup.string().required("Please select your birth year."),
    country: yup.string().required("Please select your country."),
  })
  .required();

const DEFAULT_VALUES = {
  name: "",
  username: "",
  email: "",
  password: "",
  confirmPassword: "",
  country: "",
  month: "",
  year: "",
};

const getSelection = (key) => {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
};

const CreateAccountPage = () => {
  const queryClient = useQueryClient();
  const location = useLocation();
  const navigate = useNavigate();
  const [steps, setSteps] = useState(0);
  const [isAdult, setIsAdult] = useState(false);

  const form = useForm({
    resolver: yupResolver(schema),
    mode: "onChange",
    shouldUnregister: false,
    defaultValues: DEFAULT_VALUES,
  });
  const { getValues, trigger } = form;
  const courseName =
    location.state?.courseName || getSelection("selectedCourseName");
  const courseSlug = location.state?.slug || getSelection("selectedCourseSlug");

  const handleShowNextScreen = async () => {
    const isValid = await trigger(["country", "month", "year"]);
    if (!isValid) return;
    const { month, year } = getValues();
    const today = new Date();
    const birthMonth = monthToNumber(month);
    const birthYear = Number(year);
    if (
      !Number.isInteger(birthMonth) ||
      birthMonth < 1 ||
      birthMonth > 12 ||
      !Number.isInteger(birthYear)
    ) {
      toast.error("Please select a valid birth month and year.");
      return;
    }
    let age = today.getFullYear() - birthYear;
    if (birthMonth > today.getMonth() + 1) age -= 1;
    setIsAdult(age >= 18);
    setSteps(2);
  };

  const { mutate: registerUser, isPending } = useMutation({
    mutationFn: registerAUser,
    retry: false,
    onSuccess: async (data) => {
      const { token, user, account } = data;
      localStorage.setItem("accessToken", token);
      await queryClient.cancelQueries({ queryKey: ["me"] });
      // Save the enrollment intent BEFORE publishing the new profile.
      rememberRegistrationEnrollment(user, courseSlug, courseName);
      clearCourseSelection();
      queryClient.setQueryData(["me"], { user, account });
      toast.success("Registration successful.", { position: "top-right" });

      const destination = courseSlug ? `/course/${courseSlug}` : "/courses";
      // Adults must verify their email before enrollment.
      if (user?.isMinor === false && user?.emailVerified !== true) {
        navigate("/verify-email", {
          replace: true,
          state: {
            email: user.email,
            slug: courseSlug,
            courseName,
            resendAvailableAt: Date.now() + 60_000,
          },
        });
        return;
      }

      // Minors: request enrollment immediately, even while consent is pending.
      // Also supports adults who are already verified at signup.
      const result = await completeRegistrationEnrollment({
        user,
        account,
        queryClient,
      });
      if (result.status === "enrolled") {
        toast.success(
          user?.isMinor && account?.status === "PENDING_CONSENT"
            ? "Enrollment successful. Full access will be available after guardian consent."
            : "Enrollment successful.",
        );
      } else if (result.status === "deferred") {
        toast.info(
          "Account created. Enrollment could not be completed yet. It will be retried on the selected course page after guardian approval.",
        );
      } else if (result.status === "failed") {
        toast.error(
          `Account created, but enrollment failed: ${enrollmentErrorMessage(result.error)}`,
        );
      }
      navigate(destination, { replace: true });
    },
    onError: (error) => {
      toast.error(
        error?.responseText ||
          error?.response?.data?.message ||
          error?.message ||
          "Failed to register user.",
        { position: "top-right" },
      );
    },
  });

  const handleRegisterUser = (data) => {
    if (isPending) return;
    const payload = {
      name: data.name,
      email: data.email,
      username: data.username,
      password: data.password,
      // Retains your current minor registration field mapping. If your
      // form has a separate guardianEmail, use it instead of data.email.
      ...(!isAdult ? { guardianEmail: data.guardianEmail || data.email } : {}),
      grade: isAdult ? "undergraduate" : "junior_high",
      birthMonth: monthToNumber(data.month),
      birthYear: parseInt(data.year, 10),
      country: data.country,
    };
    if (
      !Number.isInteger(payload.birthMonth) ||
      payload.birthMonth < 1 ||
      payload.birthMonth > 12
    ) {
      toast.error("Please select a valid birth month.");
      return;
    }
    registerUser(payload);
  };

  return (
    <>
      <ToastContainer />
      <GlobalLayout>
        {steps > 0 ? (
          <RegisterStepOne
            steps={steps}
            setSteps={setSteps}
            next={handleShowNextScreen}
            isAdult={isAdult}
            isPending={isPending}
            handleRegisterUser={handleRegisterUser}
            form={form}
          />
        ) : (
          <div className="w-full min-h-screen bg-[#FDF2F8] py-20 flex items-center justify-center">
            <div className="w-[90%] xl:w-full max-w-[650px] mx-auto bg-white rounded-[23.94px] px-6 py-[27px] sm:py-[54px] lg:py-[108px] sm:px-[35px]">
              <h4 className="font-semibold font-figtree text-2xl sm:text-[32px] text-black text-center">
                {courseName
                  ? "You're about to enroll in"
                  : "You're about to register"}
              </h4>
              <h3 className="my-2 font-figtree uppercase text-[28px] sm:text-[32px] text-center font-semibold text-primaryPink">
                {courseName}
              </h3>
              <p className="font-medium font-figtree text-center text-lg sm:text-xl sm:px-[37px]">
                {courseName
                  ? "Once you create your account and complete the required verification, you can start learning. You can only enroll in one active course at a time."
                  : "Once you create your account and complete the required verification, you'll be able to enroll in a course. You can only enroll in one active course at a time."}
              </p>
              <div className="mt-[25px] w-full max-w-[448px] mx-auto space-y-4">
                <button
                  type="button"
                  className="cursor-pointer w-full bg-primaryPink hover:bg-primaryBtnHover duration-300 transition-colors rounded-[30px] h-[55px] text-base text-white font-figtree flex items-center justify-center"
                  onClick={() => setSteps(1)}
                >
                  Continue
                </button>
                <Link
                  to="/courses"
                  className="w-full font-medium text-lg text-primaryPink mx-auto max-w-[202.46px] flex items-center justify-center gap-1"
                >
                  <ArrowLeft /> Select Another Course
                </Link>
              </div>
            </div>
          </div>
        )}
      </GlobalLayout>
    </>
  );
};

export default CreateAccountPage;

// import { useState } from "react";
// import { Link, useLocation, useNavigate } from "react-router-dom";
// import { useMutation, useQueryClient } from "@tanstack/react-query";
// import { useForm } from "react-hook-form";
// import { yupResolver } from "@hookform/resolvers/yup";
// import { toast, ToastContainer } from "react-toastify";
// import * as yup from "yup";

// import GlobalLayout from "../layouts/GlobalLayout";
// import ArrowLeft from "../shared-components/icons/ArrowLeft";
// import RegisterStepOne from "./steps/RegisterStepOne";
// import { registerAUser } from "../../services/mutations";
// import { monthToNumber } from "../../utils/helper";

// const schema = yup
//   .object({
//     name: yup.string().trim().required("Please enter your name."),

//     email: yup
//       .string()
//       .trim()
//       .email("Please enter a valid email address.")
//       .required("Please enter your email address."),

//     username: yup
//       .string()
//       .required("Please enter your username.")
//       .matches(
//         /^[a-zA-Z0-9]+$/,
//         "Username must contain only letters and numbers.",
//       ),

//     password: yup
//       .string()
//       .required("Please enter your password.")
//       .min(8, "Password must be at least 8 characters.")
//       .matches(/[A-Z]/, "Password must contain at least one uppercase letter.")
//       .matches(/[a-z]/, "Password must contain at least one lowercase letter.")
//       .matches(
//         /[^a-zA-Z0-9\s]/,
//         "Password must contain at least one special character.",
//       ),

//     confirmPassword: yup
//       .string()
//       .required("Please confirm your password.")
//       .oneOf([yup.ref("password")], "Passwords do not match."),

//     month: yup.string().required("Please select your birth month."),

//     year: yup.string().required("Please select your birth year."),

//     country: yup.string().required("Please select your country."),
//   })
//   .required();

// const DEFAULT_VALUES = {
//   name: "",
//   username: "",
//   email: "",
//   password: "",
//   confirmPassword: "",
//   country: "",
//   month: "",
//   year: "",
// };

// const CreateAccountPage = () => {
//   const queryClient = useQueryClient();
//   const location = useLocation();
//   const navigate = useNavigate();

//   const [steps, setSteps] = useState(0);
//   const [isAdult, setIsAdult] = useState(false);

//   const form = useForm({
//     resolver: yupResolver(schema),
//     mode: "onChange",
//     shouldUnregister: false,
//     defaultValues: DEFAULT_VALUES,
//   });

//   const { getValues, trigger } = form;

//   const courseName =
//     location.state?.courseName ||
//     (() => {
//       try {
//         return sessionStorage.getItem("selectedCourseName");
//       } catch {
//         return null;
//       }
//     })();

//   const courseSlug =
//     location.state?.slug ||
//     (() => {
//       try {
//         return sessionStorage.getItem("selectedCourseSlug");
//       } catch {
//         return null;
//       }
//     })();

//   const handleShowNextScreen = async () => {
//     const isValid = await trigger(["country", "month", "year"]);

//     if (!isValid) return;

//     const { month, year } = getValues();

//     const today = new Date();
//     const birthMonth = monthToNumber(month);
//     const birthYear = Number(year);

//     let age = today.getFullYear() - birthYear;

//     if (birthMonth > today.getMonth() + 1) {
//       age -= 1;
//     }

//     setIsAdult(age >= 18);
//     setSteps(2);
//   };

//   const { mutate: registerUser, isPending } = useMutation({
//     mutationFn: registerAUser,

//     onSuccess: async (data) => {
//       localStorage.setItem("accessToken", data.token);

//       // Update the logged-in user's information
//       await queryClient.cancelQueries({
//         queryKey: ["me"],
//       });

//       queryClient.setQueryData(["me"], {
//         user: data.user,
//         account: data.account,
//       });

//       if (courseSlug) {
//         sessionStorage.setItem("selectedCourseSlug", courseSlug);
//       }

//       if (courseName) {
//         sessionStorage.setItem("selectedCourseName", courseName);
//       }

//       toast.success("Registration successful.", {
//         position: "top-right",
//       });

//       const requiresVerification =
//         data.user?.isMinor === false && data.user?.emailVerified === false;

//       if (requiresVerification) {
//         navigate("/verify-email", {
//           replace: true,
//           state: {
//             email: data.user.email,
//             slug: courseSlug,
//             courseName,
//             resendAvailableAt: Date.now() + 60_000,
//           },
//         });

//         return;
//       }

//       navigate(courseSlug ? `/course/${courseSlug}` : "/courses", {
//         replace: true,
//       });
//     },

//     onError: (error) => {
//       toast.error(
//         error?.responseText ||
//           error?.response?.data?.message ||
//           error?.message ||
//           "Failed to register user.",
//         {
//           position: "top-right",
//         },
//       );
//     },
//   });

//   const handleRegisterUser = (data) => {
//     const payload = {
//       name: data.name,
//       email: data.email,
//       username: data.username,
//       password: data.password,
//       guardianEmail: data.email,
//       grade: isAdult ? "undergraduate" : "junior_high",
//       birthMonth: monthToNumber(data.month),
//       birthYear: parseInt(data.year, 10),
//       country: data.country,
//     };

//     registerUser(payload);
//   };

//   return (
//     <>
//       <ToastContainer />

//       <GlobalLayout>
//         {steps > 0 ? (
//           <RegisterStepOne
//             steps={steps}
//             setSteps={setSteps}
//             next={handleShowNextScreen}
//             isAdult={isAdult}
//             isPending={isPending}
//             handleRegisterUser={handleRegisterUser}
//             form={form}
//           />
//         ) : (
//           <div className="w-full min-h-screen bg-[#FDF2F8] py-20 flex items-center justify-center">
//             <div className="w-[90%] xl:w-full max-w-[650px] mx-auto bg-white rounded-[23.94px] px-6 py-[27px] sm:py-[54px] lg:py-[108px] sm:px-[35px]">
//               <h4 className="font-semibold font-figtree text-2xl sm:text-[32px] text-black text-center">
//                 {courseName
//                   ? "You're about to enroll in"
//                   : "You're about to register"}
//               </h4>

//               <h3 className="my-2 font-figtree uppercase text-[28px] sm:text-[32px] text-center font-semibold text-primaryPink">
//                 {courseName}
//               </h3>

//               <p className="font-medium font-figtree text-center text-lg sm:text-xl sm:px-[37px]">
//                 {courseName
//                   ? "Once you create your account, you’ll be enrolled in  this course and won’t be able to enroll in another course while your enrollment is active."
//                   : "Once you create your account, you'll be able to enroll into a course and have full access. You won't be able to enroll in another course while your enrollment is active."}
//               </p>

//               <div className="mt-[25px] w-full max-w-[448px] mx-auto space-y-4">
//                 <button
//                   type="button"
//                   className="cursor-pointer w-full bg-primaryPink hover:bg-primaryBtnHover duration-300 transition-colors rounded-[30px] h-[55px] text-base text-white font-figtree flex items-center justify-center"
//                   onClick={() => setSteps(1)}
//                 >
//                   Continue
//                 </button>

//                 <Link
//                   to="/courses"
//                   className="w-full font-medium text-lg text-primaryPink mx-auto max-w-[202.46px] flex items-center justify-center gap-1"
//                 >
//                   <ArrowLeft />
//                   Select Another Course
//                 </Link>
//               </div>
//             </div>
//           </div>
//         )}
//       </GlobalLayout>
//     </>
//   );
// };

// export default CreateAccountPage;
