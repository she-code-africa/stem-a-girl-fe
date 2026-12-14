import { GlobalLayout } from "..";
import AnimatedCheck from "../shared-components/icons/AnimatedCheckmark";
import { useQuery } from "@tanstack/react-query";
import { declineConsent } from "../../services/queries";
import { useParams, useNavigate } from "react-router-dom";

const DeclineConsentPage = () => {
  const { id: token } = useParams();
  const navigate = useNavigate();

  const { isPending, isSuccess, isError, error, refetch, isFetching } =
    useQuery({
      queryKey: ["consent", "decline", token],
      queryFn: () => declineConsent(token),
      enabled: !!token,
      retry: false,
      retryOnMount: false,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      refetchOnMount: false,
      staleTime: Infinity,
      gcTime: 0,
    });

  const statusCode = error?.statusCode ?? error?.response?.status;

  const isInvalidLink =
    !token || (isError && [400, 404, 410].includes(statusCode));

  const buttonClass =
    "cursor-pointer w-full bg-primaryPink hover:bg-primaryBtnHover duration-300 transition-colors rounded-[30px] max-w-[510px] mx-auto h-[55px] text-base text-white font-figtree flex items-center justify-center";

  return (
    <GlobalLayout>
      <div className="w-full min-h-screen bg-[#FDF2F8] py-20 flex items-center justify-center">
        <div
          className={`w-[90%] mx-auto xl:w-full max-w-[650px] rounded-[23.94px] bg-white ${
            isSuccess
              ? "sm:py-9 md:py-[68.98px] px-[23px] py-6"
              : "px-[23px] sm:px-[35px] py-6 sm:py-9 md:py-[68.98px] lg:py-[138px]"
          }`}
        >
          {token && (isPending || isFetching) ? (
            /* LOADING STATE */
            <div
              role="status"
              className="w-full flex flex-col items-center justify-center"
            >
              <div className="w-12 h-12 border-4 border-[#FDC0E3] border-t-primaryPink rounded-full animate-spin" />

              <h4 className="mt-6 font-figtree font-extrabold text-2xl sm:text-[32px] text-black text-center">
                Processing consent
              </h4>

              <p className="w-full mt-[15px] text-center font-figtree text-black text-lg sm:text-xl font-medium">
                Please wait while we process your consent decision.
              </p>
            </div>
          ) : isSuccess ? (
            /* CONSENT SUCCESSFULLY DECLINED */
            <>
              <div className="w-full flex justify-center items-center">
                <AnimatedCheck />
              </div>

              <h4 className="mt-[15px] font-figtree font-extrabold text-2xl sm:text-[32px] text-black text-center">
                Consent declined
              </h4>

              <p className="w-full mt-[15px] text-center font-figtree text-black text-lg sm:text-xl font-medium">
                Your decision has been recorded successfully. Your ward’s
                account will not be activated through this consent request.
              </p>

              <button
                type="button"
                onClick={() => navigate("/", { replace: true })}
                className={`${buttonClass} mt-12`}
              >
                Okay
              </button>
            </>
          ) : isInvalidLink ? (
            /* INVALID OR EXPIRED LINK */
            <>
              <h4 className="font-figtree font-extrabold text-2xl sm:text-[32px] text-black text-center">
                Sorry, this consent link is invalid or has expired!
              </h4>

              <p className="w-full mt-[15px] text-center font-figtree text-black text-lg sm:text-xl font-medium">
                Consent links are valid for seven days, and no consent decision
                can be submitted through this link. To request a new consent
                link, please ask your ward to create another account and provide
                your details again.
              </p>

              <button
                type="button"
                onClick={() => navigate("/courses", { replace: true })}
                className={`${buttonClass} mt-[25px]`}
              >
                View Courses
              </button>
            </>
          ) : isError ? (
            /* NETWORK OR SERVER ERROR */
            <>
              <h4 className="font-figtree font-extrabold text-2xl sm:text-[32px] text-black text-center">
                Something went wrong!
              </h4>

              <p
                role="alert"
                className="w-full mt-[15px] text-center font-figtree text-black text-lg sm:text-xl font-medium"
              >
                We could not process your consent decision. Please try again.
              </p>

              <button
                type="button"
                onClick={() => refetch()}
                disabled={isFetching}
                className={`${buttonClass} mt-[25px] disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {isFetching ? "Processing..." : "Try again"}
              </button>

              <button
                type="button"
                onClick={() => navigate("/courses", { replace: true })}
                className="mt-4 w-full font-figtree text-primaryPink text-lg font-medium text-center cursor-pointer"
              >
                View Courses
              </button>
            </>
          ) : null}
        </div>
      </div>
    </GlobalLayout>
  );
};

export default DeclineConsentPage;
