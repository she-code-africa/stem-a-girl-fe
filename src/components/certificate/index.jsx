import React, { useState } from "react";
import GlobalLayout from "../layouts/GlobalLayout";
import { Link } from "react-router-dom";
import ArrowLeft from "../shared-components/icons/ArrowLeft";
import preview from "../../assets/images/certificate.png";
import { useQuery, useMutation } from "@tanstack/react-query";
import { getMyLearning, getCertificates } from "../../services/queries";
import useUserProfile from "../hooks/useUserProfile";
import ApiLoading from "../loaders/ApiLoading";
import { toast } from "react-toastify";
import CertificatePreviewModal from "./CertificatePreviewModal";

const getCertificateId = (certificate) => {
  if (typeof certificate === "string") return certificate;
  return (
    certificate?._id ?? certificate?.id ?? certificate?.certificateId ?? null
  );
};

const CertificatesPage = () => {
  const { user, isLoading: loadingUserData } = useUserProfile();
  const userId = user?.id ?? user?._id;
  const token = localStorage.getItem("accessToken");
  const [selectedCertificateId, setSelectedCertificateId] = useState(null);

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

  const completedCourses = (
    Array.isArray(enrollments) ? enrollments : []
  ).filter((course) => course.progress?.status === "COMPLETED");

  const certificates = completedCourses
    .map((course) => ({
      courseId: course._id,
      courseName: course.title,
      certificateId: getCertificateId(course.certificate),
      issuedAt: course.certificate?.issuedAt ?? null,
      completedAt: course.progress?.completedAt ?? null,
    }))
    .filter((course) => !!course.certificateId);

  const selectedCertificate = certificates.find(
    (certificate) => certificate.certificateId === selectedCertificateId,
  );

  const hasPendingCertificates = completedCourses.some(
    (course) => !getCertificateId(course.certificate),
  );

  const loading = loadingUserData || (!!userId && isLoading);

  const {
    mutate: downloadCertificate,
    isPending: isDownloading,
    isError: downloadFailed,
    isSuccess: downloadSucceeded,
    variables: downloadingCertificate,
  } = useMutation({
    mutationFn: async ({ certificateId }) => {
      const data = await getCertificates(certificateId);
      const pdf = data instanceof Blob ? data : data?.data;
      if (!(pdf instanceof Blob) || pdf.size === 0) {
        throw new Error("Unable to retrieve your certificate.");
      }
      if (pdf.type.includes("json") || pdf.type.includes("text/html")) {
        throw new Error("The server did not return a PDF.");
      }
      return pdf;
    },

    onSuccess: (pdf, variables) => {
      const file = new Blob([pdf], { type: "application/pdf" });
      const downloadUrl = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = `${variables.courseName} Certificate.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
      toast.success("Certificate downloaded successfully!");
    },

    onError: (error) => {
      console.error("Certificate download error:", error);
      toast.error("Unable to download your certificate. Please try again.");
    },
  });

  const handleDownloadCertificate = (certificate) => {
    if (!userId || !certificate.certificateId || isDownloading) return;
    downloadCertificate({
      certificateId: certificate.certificateId,
      courseName: certificate.courseName,
    });
  };

  const selectedDownloadMatches =
    !!selectedCertificate &&
    downloadingCertificate?.certificateId === selectedCertificate.certificateId;

  const downloadFeedback = selectedDownloadMatches
    ? downloadFailed
      ? "Unable to download your certificate. Please try again."
      : downloadSucceeded
        ? "Certificate download started."
        : ""
    : "";

  return (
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
                        <button
                          type="button"
                          aria-haspopup="dialog"
                          aria-label={`Preview ${certificate.courseName} certificate`}
                          onClick={() =>
                            setSelectedCertificateId(certificate.certificateId)
                          }
                          className="relative group w-[112px] h-[74px] sm:w-[173px] sm:h-[114px] shrink-0 rounded-[10px] overflow-hidden border-[0.5px] border-primaryPink cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primaryPink"
                        >
                          <img
                            src={preview}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                            alt={`${certificate.courseName} Certificate Preview`}
                          />
                          <span className="absolute inset-0 flex items-center justify-center bg-black/45 text-white text-sm font-semibold opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity">
                            View preview
                          </span>
                        </button>
                        <h4 className="font-figtree text-lg sm:text-xl font-bold text-[#101828] min-w-0 break-words">
                          {certificate.courseName}
                        </h4>
                      </div>

                      <div className="w-full md:max-w-[214px] shrink-0">
                        <button
                          type="button"
                          disabled={isDownloading}
                          onClick={() => handleDownloadCertificate(certificate)}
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

            {!loading && userId && !isError && hasPendingCertificates && (
              <div className="w-full mt-[50px] text-center">
                <p className="text-lg sm:text-xl text-customGrey">
                  Your course is complete, but your certificate is not available
                  yet.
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

      {!loading && userId && !isError && selectedCertificate && (
        <CertificatePreviewModal
          key={selectedCertificate.certificateId}
          certificate={selectedCertificate}
          learnerName={user?.name}
          onClose={() => setSelectedCertificateId(null)}
          onDownload={handleDownloadCertificate}
          isDownloading={isDownloading}
          downloadingThisCertificate={isDownloading && selectedDownloadMatches}
          downloadFeedback={downloadFeedback}
        />
      )}
    </GlobalLayout>
  );
};

export default CertificatesPage;
