import { useEffect, useId, useRef, useState } from "react";
import scaBadge from "../../assets/images/sca-badge.png";
import scaStamp from "../../assets/images/SCA-STAMP.png";
import "./certificate-preview.css";

function formatMonthYear(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function CertificatePreview({
  learnerName,
  courseName,
  issuedAt,
  completedAt,
}) {
  const issueDate = formatMonthYear(issuedAt);
  const completionDate = formatMonthYear(completedAt);

  return (
    <div className="sag-certificate">
      <div className="sag-certificate__logo-panel">
        <img src={scaBadge} alt="She Code Africa" />
      </div>

      <div className="sag-certificate__content">
        <h1 className="sag-certificate__heading">Certificate of Completion</h1>
        <p className="sag-certificate__certify">This is to certify that</p>

        <div className="sag-certificate__name">
          {learnerName?.trim() || "Name unavailable"}
        </div>
        <div className="sag-certificate__divider" />

        <div className="sag-certificate__programme">
          <p>
            Has successfully completed <span>{courseName}</span> under the{" "}
            <span>STEM-A-Girl Initiative</span> by She Code Africa.
          </p>
          <p>
            We celebrate your accomplishment and encourage you to continue
            pursuing your interests in STEM
          </p>
        </div>

        <div className="sag-certificate__issue">
          <p>
            {issueDate
              ? `Issued: ${issueDate}`
              : completionDate
                ? `Completed: ${completionDate}`
                : ""}
          </p>
          <img src={scaStamp} alt="She Code Africa stamp" />
        </div>
      </div>
    </div>
  );
}

export default function CertificatePreviewModal({
  certificate,
  learnerName,
  onClose,
  onDownload,
  isDownloading,
  downloadingThisCertificate,
  downloadFeedback,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const closeModal = () => dialogRef.current?.close();

  return (
    <dialog
      ref={dialogRef}
      className="sag-certificate-dialog"
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) closeModal();
      }}
    >
      <div className="sag-certificate-dialog__body">
        <header className="sag-certificate-dialog__header">
          <div>
            <h2
              id={titleId}
              className="font-figtree text-xl font-bold text-[#101828]"
            >
              Certificate preview
            </h2>
            <p className="mt-1 text-sm text-[#667085]">
              {certificate.courseName}
            </p>
          </div>
          <button
            type="button"
            autoFocus
            aria-label="Close certificate preview"
            onClick={closeModal}
            className="sag-certificate-dialog__close"
          >
            <svg
              aria-hidden="true"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </header>

        <div className="sag-certificate-dialog__scroll">
          <div
            className={`sag-certificate-stage${zoomed ? " sag-certificate-stage--zoomed" : ""}`}
          >
            <CertificatePreview
              learnerName={learnerName}
              courseName={certificate.courseName}
              issuedAt={certificate.issuedAt}
              completedAt={certificate.completedAt}
            />
          </div>
        </div>

        <footer className="sag-certificate-dialog__footer">
          <div className="text-sm text-[#667085]">
            <button
              type="button"
              aria-pressed={zoomed}
              className="font-medium text-primaryPink hover:underline"
              onClick={() => setZoomed((value) => !value)}
            >
              {zoomed ? "Fit to screen" : "View full size"}
            </button>
            <p className="mt-1">
              Preview only. Download the official PDF below.
            </p>
            {downloadFeedback && (
              <p role="status" className="mt-1">
                {downloadFeedback}
              </p>
            )}
          </div>
          <button
            type="button"
            disabled={isDownloading}
            onClick={() => onDownload(certificate)}
            className="w-full sm:w-auto px-6 h-[55px] flex items-center gap-2 justify-center rounded-lg hover:bg-primaryBtnHover bg-primaryPink text-white text-base transition-colors duration-300 disabled:bg-[#E6DBE1] disabled:cursor-not-allowed shrink-0"
          >
            {downloadingThisCertificate ? (
              <>
                <span
                  aria-hidden="true"
                  className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"
                />
                Downloading...
              </>
            ) : (
              "Download certificate"
            )}
          </button>
        </footer>
      </div>
    </dialog>
  );
}
