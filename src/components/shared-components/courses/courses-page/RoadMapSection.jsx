import HeadingThree from "../../typography/HeadingThree";
import WeekCards from "../cards/roadmap-section/WeekCards";
import { ApiLoading, EmptyResponse } from "../../..";
import { Link, useNavigate } from "react-router-dom";
import Exclamation from "../../icons/Exclamation";
import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { resendConsentMail } from "../../../../services/mutations";
import { getCourseLesson } from "../../../../services/queries";
import {
  getRegistrationEnrollment,
  clearRegistrationEnrollment,
  completeRegistrationEnrollment,
  enrollmentErrorMessage,
} from "../../../../utils/registrationEnrollment";

const RESEND_COOLDOWN = 5 * 60;

const RoadMapSection = ({
  courseData,
  courseName,
  courseProgress,
  user,
  isLoading,
  account,
  slug,
  isEnrolled,
  isEnrolling,
  onEnroll,
  onLessonProgress,
}) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [selectedLesson, setSelectedLesson] = useState(null);
  const deferredAttemptRef = useRef(null);
  const [isFinishingEnrollment, setIsFinishingEnrollment] = useState(false);

  const [resendAvailableAt, setResendAvailableAt] = useState(0);
  const [countdown, setCountdown] = useState(0);

  // Account permissions

  const isPendingConsent =
    user?.isMinor === true && account?.status === "PENDING_CONSENT";

  const requiresEmailVerification =
    user?.isMinor === false && user?.emailVerified === false;

  const canAccessLearning =
    !!user &&
    !isLoading &&
    account?.status === "ACTIVE" &&
    (user?.isMinor === true || user?.emailVerified === true);

  // Ignore enrollment data if the learner does not have full access
  const hasEnrollment = canAccessLearning && !!isEnrolled;

  // Only active and verified learners can enroll
  const canEnroll =
    canAccessLearning && !hasEnrollment && typeof onEnroll === "function";

  // Guests, pending-consent minors and active learners
  // can access the preview lesson
  const canViewPreview =
    !isLoading && (!user || isPendingConsent || canAccessLearning);

  const isCourseCompleted =
    hasEnrollment && courseProgress?.status === "COMPLETED";

  // Finish a deferred or interrupted registration enrollment once the
  // account is active and the selected course is opened.
  // A successful signup enrollment is never repeated here.
  useEffect(() => {
    if (!canAccessLearning || isLoading || isEnrolling) return;
    const intent = getRegistrationEnrollment(user);
    if (!intent || intent.slug !== slug) return;
    if (hasEnrollment) {
      clearRegistrationEnrollment(user);
      return;
    }
    if (!canEnroll) return;
    const key = `${user.id ?? user._id}:${slug}`;
    if (deferredAttemptRef.current === key) return;
    deferredAttemptRef.current = key;
    setIsFinishingEnrollment(true);
    completeRegistrationEnrollment({ user, account, queryClient })
      .then((result) => {
        if (result.status === "enrolled")
          toast.success("Enrollment successful!");
        if (result.status === "failed")
          toast.error(enrollmentErrorMessage(result.error));
      })
      .finally(() => setIsFinishingEnrollment(false));
  }, [
    canAccessLearning,
    canEnroll,
    hasEnrollment,
    isLoading,
    isEnrolling,
    slug,
    user,
    account,
    queryClient,
  ]);

  // Countdown timer

  useEffect(() => {
    const updateCountdown = () => {
      const remaining = Math.max(
        0,
        Math.ceil((resendAvailableAt - Date.now()) / 1000),
      );

      setCountdown(remaining);
    };

    updateCountdown();

    if (resendAvailableAt <= Date.now()) return;

    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, [resendAvailableAt]);

  // Resend parental consent email

  const { mutate: resendMail, isPending: isResendingMail } = useMutation({
    mutationFn: resendConsentMail,

    retry: false,

    onSuccess: (data) => {
      toast.success(
        data?.guardianEmail
          ? `Consent email sent to ${data.guardianEmail}.`
          : "Consent email sent successfully.",
        {
          position: "top-right",
        },
      );

      setResendAvailableAt(Date.now() + RESEND_COOLDOWN * 1000);
    },

    onError: (error) => {
      const status = error?.statusCode || error?.response?.status;

      const message =
        error?.responseText ||
        error?.response?.data?.message ||
        error?.message ||
        "Failed to resend consent email.";

      toast.error(message, {
        position: "top-right",
      });

      if (status === 429) {
        setResendAvailableAt(Date.now() + RESEND_COOLDOWN * 1000);
      }

      // Refresh account information if consent has
      // already been approved or the deadline has expired
      if ([400, 403, 409, 410].includes(status)) {
        queryClient.invalidateQueries({
          queryKey: ["me"],
        });
      }
    },
  });

  const handleResendConsentMail = () => {
    if (isLoading || !isPendingConsent || isResendingMail || countdown > 0) {
      return;
    }

    resendMail();
  };

  const formatCountdown = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
  };

  // Fetch the configured introductory lesson using the learner's token.
  // Do not call this authenticated endpoint for guests.
  const userId = user?.id ?? user?._id;
  const roadmapModules = Array.isArray(courseData) ? courseData : [];
  const previewLesson = roadmapModules
    .flatMap((module) => module.lessons ?? [])
    .find((lesson) => lesson.isPreview === true);
  const previewLessonId = previewLesson?._id;

  const previewQuery = useQuery({
    queryKey: ["consent-preview", userId, slug, previewLessonId],
    queryFn: async () => {
      const data = await getCourseLesson(slug, previewLessonId);
      // Axios already unwraps the response; allow a nested lesson object.
      const lesson = data?.lesson ?? data;

      if (
        !lesson ||
        (lesson._id && lesson._id !== previewLessonId) ||
        typeof lesson.videoUrl !== "string" ||
        !lesson.videoUrl.trim()
      ) {
        throw new Error("The introductory video is unavailable.");
      }

      return lesson;
    },
    enabled: !!(
      !isLoading &&
      isPendingConsent &&
      userId &&
      slug &&
      previewLessonId
    ),
    retry: false,
  });

  // Only the authenticated preview result can unlock a lesson for a
  // pending-consent learner. Other lessons stay locked.
  const modules = roadmapModules.map((module) => ({
    ...module,
    lessons: (module.lessons ?? []).map((lesson) => {
      if (isPendingConsent) {
        const isAllowedPreview =
          !isLoading &&
          !!previewLessonId &&
          lesson._id === previewLessonId &&
          previewQuery.isSuccess &&
          !previewQuery.isError;

        return isAllowedPreview
          ? {
              ...lesson,
              ...previewQuery.data,
              _id: lesson._id,
              isPreview: true,
              locked: false,
            }
          : { ...lesson, locked: true };
      }

      return {
        ...lesson,
        locked: hasEnrollment
          ? lesson.locked !== false
          : canViewPreview
            ? lesson.isPreview !== true
            : true,
      };
    }),
  }));

  // Clear the selected lesson when the course or access mode changes

  useEffect(() => {
    setSelectedLesson(null);
  }, [slug, canAccessLearning, hasEnrollment, isPendingConsent]);

  // Save the selected course before registration or sign-in

  const saveCourseName = () => {
    try {
      sessionStorage.setItem("selectedCourseName", courseName || "");

      sessionStorage.setItem("selectedCourseSlug", slug || "");
    } catch {
      // Router state can still be used.
    }
  };

  // Prevent unauthorized enrollment

  const handleEnroll = () => {
    if (!canEnroll || isEnrolling || isFinishingEnrollment) return;

    return onEnroll?.();
  };

  // Prevent unauthorized progress requests

  const handleLessonProgress = (...args) => {
    if (isLoading) return;

    // Retain existing guest preview progress tracking
    if (!user) {
      return onLessonProgress?.(...args);
    }

    // A logged-in learner must have full access
    // and must be enrolled before submitting progress
    if (!canAccessLearning || !hasEnrollment) {
      return;
    }

    return onLessonProgress?.(...args);
  };

  return (
    <section className="w-full bg-[#FEFEFE]">
      <div className="w-full py-[100px]">
        <div className="w-[90%] mx-auto max-w-[832px]">
          <HeadingThree
            title="Learning Roadmap"
            textColor="text-primaryPink text-center"
          />

          {/* Learning roadmap */}

          <section className="py-7 sm:px-8 w-full relative">
            {isLoading ? (
              <ApiLoading />
            ) : modules.length > 0 ? (
              modules.map((roadmap) => (
                <WeekCards
                  key={roadmap._id}
                  roadmap={roadmap}
                  slug={slug}
                  isEnrolled={hasEnrollment}
                  selectedLesson={selectedLesson}
                  setSelectedLesson={setSelectedLesson}
                  onLessonProgress={handleLessonProgress}
                />
              ))
            ) : (
              <EmptyResponse text="lesson" backTo="/courses" />
            )}

            {!isLoading && isPendingConsent && (
              <div className="mt-5 text-center font-figtree text-sm">
                {!previewLessonId ? (
                  <p className="text-primaryPink">
                    The introductory lesson is not configured for this course.
                  </p>
                ) : previewQuery.isLoading ? (
                  <p role="status">Loading introductory lesson...</p>
                ) : previewQuery.isError ? (
                  <div role="alert" className="space-y-2">
                    <p className="text-primaryPink">
                      {previewQuery.error?.responseText ||
                        previewQuery.error?.response?.data?.message ||
                        previewQuery.error?.message ||
                        "Unable to retrieve the introductory lesson."}
                    </p>
                    <button
                      type="button"
                      onClick={() => previewQuery.refetch()}
                      disabled={previewQuery.isFetching}
                      className="text-primaryPink underline disabled:opacity-50"
                    >
                      {previewQuery.isFetching ? "Retrying..." : "Try again"}
                    </button>
                  </div>
                ) : null}
              </div>
            )}

            {/* Parental consent reminder */}

            {!isLoading && isPendingConsent && (
              <section className="w-[90%] sm:w-full max-w-[430.73px] rounded-[8.16px] drop-shadow-md shadow-md shadow-black/25 bg-[#FEFEFE] fixed bottom-[15%] right-[4%] z-10">
                <div className="w-full py-[18.83px] px-5 sm:px-[38.83px] flex flex-col gap-[18.83px] sm:items-center sm:flex-row relative">
                  <article className="w-full space-y-[6.28px]">
                    <p className="text-primaryPink font-bold text-base sm:text-lg md:text-xl font-figtree">
                      {account?.daysUntilDeactivation != null
                        ? `${account.daysUntilDeactivation} days to deactivation`
                        : "Awaiting parental consent"}
                    </p>

                    <p className="font-medium text-xs sm:text-[12.55px]">
                      Contact your parent/guardian to give their consent for
                      your account.
                    </p>
                  </article>

                  <button
                    type="button"
                    onClick={handleResendConsentMail}
                    disabled={isResendingMail || countdown > 0}
                    className="w-full shrink-0 h-[34.59px] flex items-center justify-center gap-1.5 max-w-[111.17px] rounded-[5.02px] bg-primaryPink hover:bg-primaryBtnHover text-white duration-300 transition-colors font-figtree text-[10.04px] disabled:bg-[#FDC0E3] disabled:text-[#434343] disabled:cursor-not-allowed"
                  >
                    {isResendingMail ? (
                      <>
                        <span className="w-3 h-3 rounded-full border-2 border-current border-t-transparent animate-spin" />
                        Sending...
                      </>
                    ) : countdown > 0 ? (
                      `Resend in ${formatCountdown(countdown)}`
                    ) : (
                      "Send mail again"
                    )}
                  </button>

                  <div className="absolute -right-5 -top-5 w-10 flex items-center justify-center h-10 rounded-full shadow-black/25 shadow-md bg-[#FEFEFE]">
                    <Exclamation />
                  </div>
                </div>
              </section>
            )}
          </section>

          {/* Course CTA */}

          <section className="w-full mt-[45px]">
            {isLoading ? (
              <ApiLoading />
            ) : !user ? (
              /* Guest */

              <article className="w-full max-w-[448px] mx-auto">
                <h4 className="w-full text-center text-scaGrape text-[36px] sm:text-[40px] font-semibold">
                  Having fun learning already?
                </h4>

                <p className="text-center text-lg font-figtree sm:text-xl md:text-2xl text-scaGrape font-medium">
                  Create an account to access all content
                </p>

                <Link
                  to="/register"
                  state={{ courseName, slug }}
                  onClick={saveCourseName}
                  className="w-full mt-[18px] flex items-center font-figtree text-base justify-center rounded-[30px] h-[55px] bg-primaryPink text-white duration-300 transition-colors hover:bg-primaryBtnHover"
                >
                  Create Account
                </Link>

                <Link
                  to="/sign-in"
                  state={{ courseName, slug }}
                  onClick={saveCourseName}
                  className="w-full mt-[18px] flex items-center font-figtree text-base justify-center rounded-[30px] border h-[55px] bg-white border-primaryPink text-primaryPink duration-300 transition-colors hover:text-white hover:bg-primaryBtnHover"
                >
                  Sign In
                </Link>
              </article>
            ) : isPendingConsent ? (
              /* Underage learner awaiting consent */

              <article className="w-full max-w-[650px] mx-auto">
                <h4 className="w-full text-center text-scaGrape text-[28px] sm:text-[36px] font-semibold">
                  Awaiting parental consent
                </h4>

                <p className="mt-3 text-center text-lg font-figtree sm:text-xl text-scaGrape font-medium">
                  You can watch the introductory lesson while waiting for your
                  parent or guardian to approve your account.
                </p>

                <p className="mt-3 text-center text-base font-figtree text-[#666666]">
                  Once your account is approved, you can continue learning.
                </p>

                <button
                  type="button"
                  onClick={() => navigate("/courses")}
                  className="w-full max-w-[448px] mx-auto mt-[18px] flex items-center font-figtree text-base justify-center rounded-[30px] border h-[55px] bg-white border-primaryPink text-primaryPink duration-300 transition-colors hover:text-white hover:bg-primaryBtnHover"
                >
                  Back
                </button>
              </article>
            ) : requiresEmailVerification ? (
              /* Adult learner awaiting email verification */

              <article className="w-full max-w-[448px] mx-auto">
                <h4 className="w-full text-center text-scaGrape text-[28px] sm:text-[36px] font-semibold">
                  Verify your email address
                </h4>

                <p className="mt-3 text-center text-lg font-figtree sm:text-xl text-scaGrape font-medium">
                  Verify your email address to enroll in this course and start
                  learning.
                </p>

                <Link
                  to="/verify-email"
                  state={{
                    courseName,
                    slug,
                    email: user.email,
                  }}
                  onClick={saveCourseName}
                  className="w-full mt-[18px] flex items-center font-figtree text-base justify-center rounded-[30px] h-[55px] bg-primaryPink text-white duration-300 transition-colors hover:bg-primaryBtnHover"
                >
                  Verify Email
                </Link>
              </article>
            ) : isCourseCompleted ? (
              /* Completed course */

              <article className="w-full max-w-[448px] mx-auto">
                <h4 className="w-full text-center leading-[100%] text-scaGrape text-[36px] sm:text-[40px] font-semibold">
                  Congratulations on completing
                  <span className="block">{courseName}!</span>
                </h4>

                <Link
                  to="/certificates"
                  state={{ courseName, slug }}
                  onClick={saveCourseName}
                  className="w-full mt-[25px] flex items-center font-figtree text-base justify-center rounded-[30px] h-[55px] bg-primaryPink text-white duration-300 transition-colors hover:bg-primaryBtnHover"
                >
                  View your certificate
                </Link>
              </article>
            ) : canEnroll ? (
              /* Active learner who has not enrolled */

              <article className="w-full max-w-[448px] mx-auto">
                <h4 className="w-full text-center text-scaGrape text-[36px] sm:text-[40px] font-semibold">
                  Having fun learning already?
                </h4>

                <p className="text-center text-lg font-figtree sm:text-xl md:text-2xl text-scaGrape font-medium">
                  Let's get you started
                </p>

                <button
                  type="button"
                  onClick={handleEnroll}
                  disabled={isEnrolling || isFinishingEnrollment}
                  className="w-full mt-[18px] flex items-center font-figtree text-base justify-center rounded-[30px] h-[55px] bg-primaryPink text-white duration-300 transition-colors hover:bg-primaryBtnHover disabled:bg-[#E6DBE1] disabled:cursor-not-allowed"
                >
                  {isEnrolling || isFinishingEnrollment
                    ? "Enrolling..."
                    : "Enroll in this course"}
                </button>

                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  className="w-full mt-[18px] flex items-center font-figtree text-base justify-center rounded-[30px] border h-[55px] bg-white border-primaryPink text-primaryPink duration-300 transition-colors hover:text-white hover:bg-primaryBtnHover"
                >
                  Back
                </button>
              </article>
            ) : null}
          </section>
        </div>
      </div>
    </section>
  );
};

export default RoadMapSection;

// import HeadingThree from "../../typography/HeadingThree";
// import WeekCards from "../cards/roadmap-section/WeekCards";
// import { ApiLoading, EmptyResponse } from "../../..";
// import { Link, useNavigate } from "react-router-dom";
// import Exclamation from "../../icons/Exclamation";
// import { useEffect, useState } from "react";
// import { useMutation, useQueryClient } from "@tanstack/react-query";
// import { toast } from "react-toastify";
// import { resendConsentMail } from "../../../../services/mutations";

// const RoadMapSection = ({
//   courseData,
//   courseName,
//   courseProgress,
//   user,
//   isLoading,
//   account,
//   slug,
//   isEnrolled,
//   isEnrolling,
//   onEnroll,
//   onLessonProgress,
// }) => {
//   const navigate = useNavigate();

//   const [selectedLesson, setSelectedLesson] = useState(null);

//   const queryClient = useQueryClient();

//   const [resendAvailableAt, setResendAvailableAt] = useState(0);
//   const [countdown, setCountdown] = useState(0);

//   const RESEND_COOLDOWN = 5 * 60;

//   // Countdown timer
//   useEffect(() => {
//     const updateCountdown = () => {
//       const remaining = Math.max(
//         0,
//         Math.ceil((resendAvailableAt - Date.now()) / 1000),
//       );

//       setCountdown(remaining);
//     };

//     updateCountdown();

//     if (resendAvailableAt <= Date.now()) return;

//     const interval = setInterval(updateCountdown, 1000);

//     return () => clearInterval(interval);
//   }, [resendAvailableAt]);

//   const { mutate: resendMail, isPending: isResendingMail } = useMutation({
//     mutationFn: resendConsentMail,

//     retry: false,

//     onSuccess: (data) => {
//       toast.success(
//         data?.guardianEmail
//           ? `Consent email sent to ${data.guardianEmail}.`
//           : "Consent email sent successfully.",
//         {
//           position: "top-right",
//         },
//       );

//       setResendAvailableAt(Date.now() + RESEND_COOLDOWN * 1000);
//     },

//     onError: (error) => {
//       const status = error?.statusCode || error?.response?.status;

//       const message =
//         error?.responseText ||
//         error?.response?.data?.message ||
//         error?.message ||
//         "Failed to resend consent email.";

//       toast.error(message, {
//         position: "top-right",
//       });

//       if (status === 429) {
//         setResendAvailableAt(Date.now() + RESEND_COOLDOWN * 1000);
//       }

//       // Refresh account information if consent has
//       // already been approved or the deadline has expired.
//       if ([400, 403, 409, 410].includes(status)) {
//         queryClient.invalidateQueries({
//           queryKey: ["me"],
//         });
//       }
//     },
//   });

//   const handleResendConsentMail = () => {
//     if (
//       !user?.isMinor ||
//       account?.status !== "PENDING_CONSENT" ||
//       isResendingMail ||
//       countdown > 0
//     ) {
//       return;
//     }

//     resendMail();
//   };

//   const formatCountdown = (seconds) => {
//     const minutes = Math.floor(seconds / 60);
//     const remainingSeconds = seconds % 60;

//     return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
//   };

//   const isCourseCompleted = courseProgress?.status === "COMPLETED";

//   // Before enrollment, only allow access to the preview

//   const modules = courseData.map((module) => ({
//     ...module,

//     lessons: (module.lessons ?? []).map((lesson) => ({
//       ...lesson,

//       locked: isEnrolled
//         ? lesson.locked !== false
//         : !lesson.isPreview || lesson.locked === true,
//     })),
//   }));

//   const saveCourseName = () => {
//     try {
//       sessionStorage.setItem("selectedCourseName", courseName || "");

//       sessionStorage.setItem("selectedCourseSlug", slug || "");
//     } catch {
//       // Router state can still be used.
//     }
//   };

//   const canEnroll =
//     !!user &&
//     !isEnrolled &&
//     (account?.status === "ACTIVE" || account?.status === "PENDING_CONSENT");

//   return (
//     <section className="w-full bg-[#FEFEFE]">
//       <div className="w-full py-[100px]">
//         <div className="w-[90%] mx-auto max-w-[832px]">
//           <HeadingThree
//             title="Learning Roadmap"
//             textColor="text-primaryPink text-center"
//           />

//           {/* Learning roadmap */}

//           <section className="py-7 sm:px-8 w-full relative">
//             {modules.length > 0 ? (
//               modules.map((roadmap) => (
//                 <WeekCards
//                   key={roadmap._id}
//                   roadmap={roadmap}
//                   slug={slug}
//                   isEnrolled={isEnrolled}
//                   selectedLesson={selectedLesson}
//                   setSelectedLesson={setSelectedLesson}
//                   onLessonProgress={onLessonProgress}
//                 />
//               ))
//             ) : (
//               <EmptyResponse text="lesson" />
//             )}

//             {/* Parental consent reminder */}

//             {isLoading ? (
//               <ApiLoading />
//             ) : (
//               user?.isMinor &&
//               account?.status === "PENDING_CONSENT" && (
//                 <section className="w-[90%] sm:w-full max-w-[430.73px] rounded-[8.16px] drop-shadow-md shadow-md shadow-black/25 bg-[#FEFEFE] fixed bottom-[15%] right-[4%] z-10">
//                   <div className="w-full py-[18.83px] px-5 sm:px-[38.83px] flex flex-col gap-[18.83px] sm:items-center sm:flex-row relative">
//                     <article className="w-full space-y-[6.28px]">
//                       <p className="text-primaryPink font-bold text-base sm:text-lg md:text-xl font-figtree">
//                         {account.daysUntilDeactivation ?? 7} days to
//                         deactivation
//                       </p>

//                       <p className="font-medium text-xs sm:text-[12.55px]">
//                         Contact your parent/guardian to give their consent for
//                         your account.
//                       </p>
//                     </article>

//                     <button
//                       type="button"
//                       onClick={handleResendConsentMail}
//                       disabled={isResendingMail || countdown > 0}
//                       className="w-full shrink-0 h-[34.59px] flex items-center justify-center gap-1.5 max-w-[111.17px] rounded-[5.02px] bg-primaryPink hover:bg-primaryBtnHover text-white duration-300 transition-colors font-figtree text-[10.04px] disabled:bg-[#FDC0E3] disabled:text-[#434343] disabled:cursor-not-allowed"
//                     >
//                       {isResendingMail ? (
//                         <>
//                           <span className="w-3 h-3 rounded-full border-2 border-current border-t-transparent animate-spin" />
//                           Sending...
//                         </>
//                       ) : countdown > 0 ? (
//                         `Resend in ${formatCountdown(countdown)}`
//                       ) : (
//                         "Send mail again"
//                       )}
//                     </button>

//                     <div className="absolute -right-5 -top-5 w-10 flex items-center justify-center h-10 rounded-full shadow-black/25 shadow-md bg-[#FEFEFE]">
//                       <Exclamation />
//                     </div>
//                   </div>
//                 </section>
//               )
//             )}
//           </section>

//           {/* Course CTA */}

//           <section className="w-full mt-[45px]">
//             {isLoading ? (
//               <ApiLoading />
//             ) : !user ? (
//               /* Guest */

//               <article className="w-full max-w-[448px] mx-auto">
//                 <h4 className="w-full text-center text-scaGrape text-[36px] sm:text-[40px] font-semibold">
//                   Having fun learning already?
//                 </h4>

//                 <p className="text-center text-lg font-figtree sm:text-xl md:text-2xl text-scaGrape font-medium">
//                   Create an account to access all content
//                 </p>

//                 <Link
//                   to="/register"
//                   state={{ courseName, slug }}
//                   onClick={saveCourseName}
//                   className="w-full mt-[18px] flex items-center font-figtree text-base justify-center rounded-[30px] h-[55px] bg-primaryPink text-white duration-300 transition-colors hover:bg-primaryBtnHover"
//                 >
//                   Create Account
//                 </Link>

//                 <Link
//                   to="/sign-in"
//                   state={{ courseName, slug }}
//                   onClick={saveCourseName}
//                   className="w-full mt-[18px] flex items-center font-figtree text-base justify-center rounded-[30px] border h-[55px] bg-white border-primaryPink text-primaryPink duration-300 transition-colors hover:text-white hover:bg-primaryBtnHover"
//                 >
//                   Sign In
//                 </Link>
//               </article>
//             ) : isEnrolled && isCourseCompleted ? (
//               /* Completed course */

//               <article className="w-full max-w-[448px] mx-auto">
//                 <h4 className="w-full text-center leading-[100%] text-scaGrape text-[36px] sm:text-[40px] font-semibold">
//                   Congratulations on completing
//                   <span className="block">{courseName}!</span>
//                 </h4>

//                 <Link
//                   to="/certificates"
//                   state={{ courseName, slug }}
//                   onClick={saveCourseName}
//                   className="w-full mt-[25px] flex items-center font-figtree text-base justify-center rounded-[30px] h-[55px] bg-primaryPink text-white duration-300 transition-colors hover:bg-primaryBtnHover"
//                 >
//                   View your certificate
//                 </Link>
//               </article>
//             ) : canEnroll ? (
//               /* Logged in but not enrolled */

//               <article className="w-full max-w-[448px] mx-auto">
//                 <h4 className="w-full text-center text-scaGrape text-[36px] sm:text-[40px] font-semibold">
//                   Having fun learning already?
//                 </h4>

//                 <p className="text-center text-lg font-figtree sm:text-xl md:text-2xl text-scaGrape font-medium">
//                   Let's get you started
//                 </p>

//                 <button
//                   type="button"
//                   onClick={onEnroll}
//                   disabled={isEnrolling}
//                   className="w-full mt-[18px] flex items-center font-figtree text-base justify-center rounded-[30px] h-[55px] bg-primaryPink text-white duration-300 transition-colors hover:bg-primaryBtnHover disabled:bg-[#E6DBE1] disabled:cursor-not-allowed"
//                 >
//                   {isEnrolling ? "Enrolling..." : "Enroll in this course"}
//                 </button>

//                 <button
//                   type="button"
//                   onClick={() => navigate(-1)}
//                   className="w-full mt-[18px] flex items-center font-figtree text-base justify-center rounded-[30px] border h-[55px] bg-white border-primaryPink text-primaryPink duration-300 transition-colors hover:text-white hover:bg-primaryBtnHover"
//                 >
//                   Back
//                 </button>
//               </article>
//             ) : null}
//           </section>
//         </div>
//       </div>
//     </section>
//   );
// };

// export default RoadMapSection;
