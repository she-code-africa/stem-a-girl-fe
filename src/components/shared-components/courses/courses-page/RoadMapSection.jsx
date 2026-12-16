import HeadingThree from "../../typography/HeadingThree";
import WeekCards from "../cards/roadmap-section/WeekCards";
import { ApiLoading, EmptyResponse } from "../../..";
import { Link, useNavigate } from "react-router-dom";
import Exclamation from "../../icons/Exclamation";
import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { resendConsentMail } from "../../../../services/mutations";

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

  const [selectedLesson, setSelectedLesson] = useState(null);

  const queryClient = useQueryClient();

  const [resendAvailableAt, setResendAvailableAt] = useState(0);
  const [countdown, setCountdown] = useState(0);

  const RESEND_COOLDOWN = 5 * 60;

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
      // already been approved or the deadline has expired.
      if ([400, 403, 409, 410].includes(status)) {
        queryClient.invalidateQueries({
          queryKey: ["me"],
        });
      }
    },
  });

  const handleResendConsentMail = () => {
    if (
      !user?.isMinor ||
      account?.status !== "PENDING_CONSENT" ||
      isResendingMail ||
      countdown > 0
    ) {
      return;
    }

    resendMail();
  };

  const formatCountdown = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
  };

  const isCourseCompleted = courseProgress?.status === "COMPLETED";

  // Before enrollment, only allow access to the preview

  const modules = courseData.map((module) => ({
    ...module,

    lessons: (module.lessons ?? []).map((lesson) => ({
      ...lesson,

      locked: isEnrolled
        ? lesson.locked !== false
        : !lesson.isPreview || lesson.locked === true,
    })),
  }));

  const saveCourseName = () => {
    try {
      sessionStorage.setItem("selectedCourseName", courseName || "");

      sessionStorage.setItem("selectedCourseSlug", slug || "");
    } catch {
      // Router state can still be used.
    }
  };

  const canEnroll =
    !!user &&
    !isEnrolled &&
    (account?.status === "ACTIVE" || account?.status === "PENDING_CONSENT");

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
            {modules.length > 0 ? (
              modules.map((roadmap) => (
                <WeekCards
                  key={roadmap._id}
                  roadmap={roadmap}
                  slug={slug}
                  isEnrolled={isEnrolled}
                  selectedLesson={selectedLesson}
                  setSelectedLesson={setSelectedLesson}
                  onLessonProgress={onLessonProgress}
                />
              ))
            ) : (
              <EmptyResponse text="lesson" />
            )}

            {/* Parental consent reminder */}

            {isLoading ? (
              <ApiLoading />
            ) : (
              user?.isMinor &&
              account?.status === "PENDING_CONSENT" && (
                <section className="w-[90%] sm:w-full max-w-[430.73px] rounded-[8.16px] drop-shadow-md shadow-md shadow-black/25 bg-[#FEFEFE] fixed bottom-[15%] right-[4%] z-10">
                  <div className="w-full py-[18.83px] px-5 sm:px-[38.83px] flex flex-col gap-[18.83px] sm:items-center sm:flex-row relative">
                    <article className="w-full space-y-[6.28px]">
                      <p className="text-primaryPink font-bold text-base sm:text-lg md:text-xl font-figtree">
                        {account.daysUntilDeactivation ?? 7} days to
                        deactivation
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
              )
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
            ) : isEnrolled && isCourseCompleted ? (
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
              /* Logged in but not enrolled */

              <article className="w-full max-w-[448px] mx-auto">
                <h4 className="w-full text-center text-scaGrape text-[36px] sm:text-[40px] font-semibold">
                  Having fun learning already?
                </h4>

                <p className="text-center text-lg font-figtree sm:text-xl md:text-2xl text-scaGrape font-medium">
                  Let's get you started
                </p>

                <button
                  type="button"
                  onClick={onEnroll}
                  disabled={isEnrolling}
                  className="w-full mt-[18px] flex items-center font-figtree text-base justify-center rounded-[30px] h-[55px] bg-primaryPink text-white duration-300 transition-colors hover:bg-primaryBtnHover disabled:bg-[#E6DBE1] disabled:cursor-not-allowed"
                >
                  {isEnrolling ? "Enrolling..." : "Enroll in this course"}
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
