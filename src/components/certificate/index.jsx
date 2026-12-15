// import React, { useState } from "react";
// import GlobalLayout from "../layouts/GlobalLayout";
// import { Link } from "react-router-dom";
// import ArrowLeft from "../shared-components/icons/ArrowLeft";
// import preview from "../../assets/images/certificate.png";

// const CertificatesPage = () => {
//   const [certificates, setCertificates] = useState([
//     { courseName: "Product Management" },
//   ]);
//   return (
//     <>
//       <GlobalLayout>
//         <div className="w-full min-h-screen bg-[#FDF2F8] py-20">
//           <div
//             className={`w-[90%] max-w-[1256px] xl:w-full mx-auto bg-white rounded-[23.94px] ${certificates.length > 0 ? "min-h-[682px]" : ""}`}
//           >
//             <div className="w-[90%] xl:w-full max-w-[1141.11px] mx-auto py-9 sm:py-[67.02px]">
//               <h3
//                 className={`font-figtree text-primaryPink font-extrabold text-center text-[32px] sm:text-[40px] `}
//               >
//                 My Certificates
//               </h3>

//               {certificates.length > 0 ? (
//                 <section className="rounded-[14px] mt-[30px] drop-shadow-sm p-[26px] flex md:flex-row flex-col md:justify-between gap-5 md:items-center border-[1.6px] border-[#E5E7EB]">
//                   <div className="flex items-center w-full gap-[20.5px]">
//                     <img
//                       src={preview}
//                       className="w-[173px] h-[114px] rounded-[10px] border-[0.5px] border-primaryPink overflow-hidden"
//                       alt="Certificate Preview"
//                     />

//                     <h4 className="font-figtree text-lg sm:text-xl font-bold text-[#101828]">
//                       Coding From Scratch
//                     </h4>
//                   </div>

//                   <div className="w-full max-w-[214px]">
//                     <a
//                       href="/"
//                       download="Coding From Scratch Certificate"
//                       className="w-full h-[55px] flex items-center justify-center rounded-lg hover:bg-primaryBtnHover bg-primaryPink text-white text-base"
//                     >
//                       Download certificate
//                     </a>
//                   </div>
//                 </section>
//               ) : (
//                 <>
//                   <p className="mt-[50px] w-full text-center text-lg sm:text-xl ">
//                     You currently have no certificates.
//                   </p>
//                   <p className=" w-full text-center text-lg sm:text-xl ">
//                     Kindly complete at least one course to get your certificate.
//                   </p>

//                   <Link
//                     className="flex mt-[30px] text-base sm:text-lg font-medium items-center justify-center text-primaryPink max-w-[147px] mx-auto gap-1"
//                     to="/courses"
//                   >
//                     <ArrowLeft /> Back to courses
//                   </Link>
//                 </>
//               )}
//             </div>
//           </div>
//         </div>
//       </GlobalLayout>
//     </>
//   );
// };

// export default CertificatesPage;

import React from "react";
import GlobalLayout from "../layouts/GlobalLayout";
import { Link } from "react-router-dom";
import ArrowLeft from "../shared-components/icons/ArrowLeft";
import preview from "../../assets/images/certificate.png";
import { useQuery, useMutation } from "@tanstack/react-query";
import { getMyLearning, getCertificates } from "../../services/queries";
import useUserProfile from "../hooks/useUserProfile";
import ApiLoading from "../loaders/ApiLoading";
import { toast } from "react-toastify";

// Retrieve the certificate ID from the response
const getCertificateId = (certificate) => {
  if (typeof certificate === "string") {
    return certificate;
  }

  return (
    certificate?._id ?? certificate?.id ?? certificate?.certificateId ?? null
  );
};

const CertificatesPage = () => {
  const { user, isLoading: loadingUserData } = useUserProfile();

  const userId = user?.id ?? user?._id;
  const token = localStorage.getItem("accessToken");

  // Retrieve the learner's courses and progress
  const {
    data: enrollments,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["learning", userId],
    queryFn: getMyLearning,
    enabled: !!userId,
  });

  // Only retrieve completed courses
  const completedCourses = (enrollments ?? []).filter(
    (course) => course.progress?.status === "COMPLETED",
  );

  // Retrieve completed courses with available certificates
  const certificates = completedCourses
    .map((course) => ({
      courseId: course._id,
      courseName: course.title,
      certificateId: getCertificateId(course.certificate),
    }))
    .filter((course) => !!course.certificateId);

  const hasPendingCertificates = completedCourses.some(
    (course) => !getCertificateId(course.certificate),
  );

  const loading = loadingUserData || (!!userId && isLoading);

  // Download certificate
  const {
    mutate: downloadCertificate,
    isPending: isDownloading,
    variables: downloadingCertificate,
  } = useMutation({
    mutationFn: ({ certificateId }) => getCertificates(certificateId),

    onSuccess: (data, variables) => {
      const pdf = data instanceof Blob ? data : data?.data;

      if (!(pdf instanceof Blob) || pdf.size === 0) {
        toast.error("Unable to retrieve your certificate.");
        return;
      }

      const file = new Blob([pdf], {
        type: "application/pdf",
      });

      const downloadUrl = URL.createObjectURL(file);

      const link = document.createElement("a");

      link.href = downloadUrl;
      link.download = `${variables.courseName} Certificate.pdf`;

      document.body.appendChild(link);

      link.click();
      link.remove();

      setTimeout(() => {
        URL.revokeObjectURL(downloadUrl);
      }, 1000);

      toast.success("Certificate downloaded successfully!");
    },

    onError: (error) => {
      console.error("Certificate download error:", error);

      toast.error("Unable to download your certificate. Please try again.");
    },
  });

  const handleDownloadCertificate = (certificate) => {
    if (!userId || !certificate.certificateId || isDownloading) {
      return;
    }

    downloadCertificate({
      certificateId: certificate.certificateId,
      courseName: certificate.courseName,
    });
  };

  return (
    <>
      <GlobalLayout>
        <div className="w-full min-h-screen bg-[#FDF2F8] py-20">
          <div
            className={`w-[90%] max-w-[1256px] xl:w-full mx-auto bg-white rounded-[23.94px] ${
              certificates.length > 0 ? "min-h-[682px]" : ""
            }`}
          >
            <div className="w-[90%] xl:w-full max-w-[1141.11px] mx-auto py-9 sm:py-[67.02px]">
              <h3 className="font-figtree text-primaryPink font-extrabold text-center text-[32px] sm:text-[40px]">
                My Certificates
              </h3>

              {loading ? (
                <div className="w-full mt-[50px]">
                  <ApiLoading />
                </div>
              ) : !userId ? (
                <>
                  <p className="mt-[50px] w-full text-center text-lg sm:text-xl">
                    {token
                      ? "Unable to retrieve your account information."
                      : "Kindly sign in to access your certificates."}
                  </p>

                  <Link
                    to="/sign-in"
                    className="mt-[30px] mx-auto w-full max-w-[214px] h-[55px] flex items-center justify-center rounded-lg hover:bg-primaryBtnHover bg-primaryPink text-white text-base"
                  >
                    Sign in
                  </Link>
                </>
              ) : isError ? (
                <>
                  <p className="mt-[50px] w-full text-center text-lg sm:text-xl">
                    Unable to retrieve your certificates. Please try again.
                  </p>

                  <button
                    type="button"
                    onClick={() => refetch()}
                    className="mt-[30px] mx-auto w-full max-w-[214px] h-[55px] flex items-center justify-center rounded-lg hover:bg-primaryBtnHover bg-primaryPink text-white text-base"
                  >
                    Try again
                  </button>
                </>
              ) : certificates.length > 0 ? (
                <>
                  <section className="w-full space-y-5 mt-[30px]">
                    {certificates.map((certificate) => {
                      const downloadingThisCertificate =
                        isDownloading &&
                        downloadingCertificate?.certificateId ===
                          certificate.certificateId;

                      return (
                        <article
                          key={certificate.certificateId}
                          className="rounded-[14px] drop-shadow-sm p-[26px] flex md:flex-row flex-col md:justify-between gap-5 md:items-center border-[1.6px] border-[#E5E7EB]"
                        >
                          <div className="flex items-center w-full gap-[20.5px]">
                            <img
                              src={preview}
                              className="w-[173px] h-[114px] shrink-0 object-cover rounded-[10px] border-[0.5px] border-primaryPink overflow-hidden"
                              alt={`${certificate.courseName} Certificate Preview`}
                            />

                            <h4 className="font-figtree text-lg sm:text-xl font-bold text-[#101828]">
                              {certificate.courseName}
                            </h4>
                          </div>

                          <div className="w-full md:max-w-[214px] shrink-0">
                            <button
                              type="button"
                              disabled={isDownloading}
                              onClick={() =>
                                handleDownloadCertificate(certificate)
                              }
                              className="w-full h-[55px] flex items-center gap-2 justify-center rounded-lg hover:bg-primaryBtnHover bg-primaryPink text-white text-base transition-colors duration-300 disabled:bg-[#E6DBE1] disabled:cursor-not-allowed"
                            >
                              {downloadingThisCertificate ? (
                                <>
                                  <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                                  Downloading...
                                </>
                              ) : (
                                "Download certificate"
                              )}
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </section>
                </>
              ) : !hasPendingCertificates ? (
                <>
                  <p className="mt-[50px] w-full text-center text-lg sm:text-xl">
                    You currently have no certificates.
                  </p>

                  <p className="w-full text-center text-lg sm:text-xl">
                    Kindly complete at least one course to get your certificate.
                  </p>

                  <Link
                    className="flex mt-[30px] text-base sm:text-lg font-medium items-center justify-center text-primaryPink max-w-[147px] mx-auto gap-1"
                    to="/courses"
                  >
                    <ArrowLeft /> Back to courses
                  </Link>
                </>
              ) : null}

              {/* Completed courses awaiting certificates */}

              {!loading && userId && !isError && hasPendingCertificates && (
                <div className="w-full mt-[50px] text-center">
                  <p className="text-lg sm:text-xl text-customGrey">
                    Your course is complete, but your certificate is not
                    available yet.
                  </p>

                  <button
                    type="button"
                    onClick={() => refetch()}
                    className="mt-5 text-primaryPink font-medium hover:underline"
                  >
                    Check again
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </GlobalLayout>
    </>
  );
};

export default CertificatesPage;
