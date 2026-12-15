// import { useState } from "react";
// import { FaPlay } from "react-icons/fa6";
// import { MdOutlineFileDownload } from "react-icons/md";
// import { IoMdClose } from "react-icons/io";
// import LessonModal from "../../../../modals/LessonModal";
// import VideoViewer from "./VideoViewer";
// import thumbnail from "../../../../../assets/images/SCA-Badge-hero.png";

// const LessonCard = ({
//   lesson,
//   selectedLesson,
//   setSelectedLesson,
//   onPreviewProgress,
// }) => {
//   const [showLesson, setShowLesson] = useState(false);

//   const handleCloseModal = () => {
//     setShowLesson(false);
//   };

//   const handleOpenModal = () => {
//     setShowLesson(true);
//     setSelectedLesson(lesson);
//   };

//   // viewers

//   return (
//     <>
//       <section className="mt-4 w-full border border-[#E5E7EB] shadow-[0_1px_2px_-1px_rgba(0,0,0,0.1),0_1px_3px_0px_rgba(0,0,0,0.1)] p-5 md:p-[26px] rounded-[14px] ">
//         <div
//           className={`w-full ${lesson.locked ? "opacity-50 grayscale" : "opacity-100 grayscale-0 "}`}
//         >
//           <div
//             className={`w-full flex md:mt-0 mt-3 flex-col-reverse md:flex-row md:items-center  gap-5 `}
//           >
//             <p className="text-[#6A7282] text-md  md:hidden">
//               ⏱️{lesson.durationMinutes} minutes
//             </p>
//             <figure className="relative w-full md:max-w-[173px] h-[150px] md:h-[114px] overflow-hidden rounded-[10px]">
//               <img
//                 src={thumbnail}
//                 alt="poster"
//                 className="w-full h-full object-cover"
//                 loading="lazy"
//               />

//               <button
//                 className="absolute w-9 h-9 rounded-full top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 flex items-center justify-center bg-primaryPink disabled:cursor-not-allowed"
//                 disabled={lesson.locked}
//                 onClick={handleOpenModal}
//               >
//                 <FaPlay className="text-white text-[15px]" />
//               </button>
//             </figure>

//             <div className="w-full flex justify-between">
//               <article className="w-auto">
//                 <h4
//                   className={`font-figtree text-lg md:text-xl font-bold  text-darkBlue`}
//                 >
//                   {lesson.title}
//                 </h4>

//                 <p className="text-[#6A7282] text-md mt-3 md:block hidden">
//                   ⏱️{lesson.durationMinutes} minutes
//                 </p>
//               </article>
//             </div>
//           </div>

//           {/* practice task */}

//           {lesson.practiceTask && lesson.practiceTask !== "nil" && (
//             <article
//               className={`w-full mt-4 rounded-[10px] bg-[#FDF2F8] py-4 px-[15px]`}
//             >
//               <h4 className="text-sm font-semibold font-inter text-darkBlue">
//                 📝 Practice Task:
//               </h4>

//               <p className="font-inter text-[#364153] text-sm mt-2">
//                 {lesson.practiceTask}
//               </p>
//             </article>
//           )}

//           {lesson.resources &&
//           lesson.resources.length > 0 &&
//           lesson.resources[0].title !== "nil" ? (
//             <div className="mt-4 w-full">
//               <p className="font-inter text-sm text-darkBlue flex items-center gap-2 font-semibold">
//                 <MdOutlineFileDownload />
//                 Resources:
//               </p>

//               <ul className="mt-1 flex w-full gap-5 items-center">
//                 {lesson.resources.map((resource, i) => (
//                   <li className="w-auto " key={i}>
//                     <a
//                       rel="noreferrer"
//                       href={resource.url}
//                       target="_blank"
//                       download={resource.title}
//                       className={`py-2.5 px-5 rounded-[100px] overflow-hidden border border-[#E9E1E6] flex items-center capitalize justify-center font-inter text-sm ${lesson.locked && "cursor-not-allowed"}`}
//                       onClick={(e) => {
//                         if (lesson.locked) {
//                           e.preventDefault();
//                         }
//                       }}
//                     >
//                       {resource.title}
//                     </a>
//                   </li>
//                 ))}
//               </ul>
//             </div>
//           ) : (
//             ""
//           )}
//         </div>
//       </section>

//       {showLesson && (
//         <LessonModal onClose={handleCloseModal}>
//           <div className="w-full">
//             <div className="w-full flex justify-end items-center ">
//               <button
//                 className="text-primaryPink text-2xl h-8 w-8 rounded-full bg-white/80 flex items-center justify-center"
//                 title="Close modal"
//                 onClick={handleCloseModal}
//               >
//                 <IoMdClose />
//               </button>
//             </div>

//             <VideoViewer
//               lesson={selectedLesson}
//               onProgress={(progress) => {
//                 onPreviewProgress?.(lesson, progress);
//               }}
//             />
//             {/* onComplete={markCompleted} */}
//           </div>
//         </LessonModal>
//       )}
//     </>
//   );
// };

// export default LessonCard;

import { useRef } from "react";
import { FaPlay } from "react-icons/fa6";
import { MdOutlineFileDownload } from "react-icons/md";
import { IoMdClose } from "react-icons/io";
import LessonModal from "../../../../modals/LessonModal";
import VideoViewer from "./VideoViewer";
import thumbnail from "../../../../../assets/images/SCA-Badge-hero.png";

import { getGuestProgress } from "../../../../../utils/guesProgress";

const LessonCard = ({
  lesson,
  slug,
  isEnrolled,
  selectedLesson,
  setSelectedLesson,
  onLessonProgress,
}) => {
  const latestProgressRef = useRef(null);

  const showLesson = selectedLesson === lesson._id && !lesson.locked;

  const isCompleted = isEnrolled && lesson.completed === true;

  const isPartiallyWatched =
    isEnrolled && !isCompleted && !lesson.locked && lesson.watchedSeconds > 0;

  const handleCloseModal = () => {
    setSelectedLesson(null);
  };

  const handleOpenModal = () => {
    if (lesson.locked) return;

    setSelectedLesson(lesson._id);
  };

  // Get progress saved before enrollment

  const guestProgress = !isEnrolled ? getGuestProgress(slug) : null;

  const savedGuestProgress =
    guestProgress?.lessonId === lesson._id ? guestProgress : null;

  // Get saved progress

  const savedProgress = isEnrolled
    ? {
        watchedSeconds: Number(lesson.watchedSeconds) || 0,
        completed: lesson.completed === true,
      }
    : {
        watchedSeconds: savedGuestProgress?.watchedSeconds ?? 0,
        completed: savedGuestProgress?.completed === true,
      };

  const initialProgress = {
    watchedSeconds: Math.max(
      savedProgress.watchedSeconds,
      latestProgressRef.current?.watchedSeconds ?? 0,
    ),

    completed:
      savedProgress.completed || latestProgressRef.current?.completed === true,
  };

  const handleVideoProgress = (progress) => {
    latestProgressRef.current = {
      watchedSeconds: Math.max(
        latestProgressRef.current?.watchedSeconds ?? 0,
        progress.watchedSeconds,
      ),

      completed:
        latestProgressRef.current?.completed === true ||
        progress.completed === true,
    };

    onLessonProgress?.(lesson, {
      ...latestProgressRef.current,
      reason: progress.reason,
    });
  };

  return (
    <>
      <section className="mt-4 w-full border border-[#E5E7EB] shadow-[0_1px_2px_-1px_rgba(0,0,0,0.1),0_1px_3px_0px_rgba(0,0,0,0.1)] p-5 md:p-[26px] rounded-[14px]">
        <div
          className={`w-full ${
            lesson.locked ? "opacity-50 grayscale" : "opacity-100 grayscale-0"
          }`}
        >
          <div className="w-full flex md:mt-0 mt-3 flex-col-reverse md:flex-row md:items-center gap-5">
            <p className="text-[#6A7282] text-md md:hidden">
              ⏱️ {lesson.durationMinutes} minutes
            </p>

            <figure className="relative w-full md:max-w-[173px] h-[150px] md:h-[114px] overflow-hidden rounded-[10px] shrink-0">
              <img
                src={thumbnail}
                alt="poster"
                className="w-full h-full object-cover"
                loading="lazy"
              />

              <button
                type="button"
                className="absolute w-9 h-9 rounded-full top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 flex items-center justify-center bg-primaryPink disabled:cursor-not-allowed"
                disabled={lesson.locked}
                onClick={handleOpenModal}
                aria-label={`Play ${lesson.title}`}
              >
                <FaPlay className="text-white text-[15px]" />
              </button>
            </figure>

            <div className="w-full flex justify-between items-center gap-3">
              <article className="w-auto">
                <h4 className="font-figtree text-lg md:text-xl font-bold text-darkBlue">
                  {lesson.title}
                </h4>

                <p className="text-[#6A7282] text-md mt-3 md:block hidden">
                  ⏱️ {lesson.durationMinutes} minutes
                </p>

                {/* Continue watching */}

                {isPartiallyWatched && (
                  <button
                    type="button"
                    onClick={handleOpenModal}
                    className="mt-3 font-figtree text-sm text-primaryPink font-medium hover:underline"
                  >
                    Continue watching
                  </button>
                )}
              </article>

              {/* Watched badge */}

              {isCompleted && (
                <span className="shrink-0 inline-flex items-center justify-center rounded-full bg-[#E5E7EB] text-[#4B5563] text-xs font-semibold font-figtree px-3 py-1.5">
                  Watched
                </span>
              )}
            </div>
          </div>

          {/* Practice task */}

          {!lesson.locked &&
            lesson.practiceTask &&
            lesson.practiceTask !== "nil" && (
              <article className="w-full mt-4 rounded-[10px] bg-[#FDF2F8] py-4 px-[15px]">
                <h4 className="text-sm font-semibold font-inter text-darkBlue">
                  📝 Practice Task:
                </h4>

                <p className="font-inter text-[#364153] text-sm mt-2">
                  {lesson.practiceTask}
                </p>
              </article>
            )}

          {/* Resources */}

          {!lesson.locked &&
            lesson.resources?.length > 0 &&
            lesson.resources[0].title !== "nil" && (
              <div className="mt-4 w-full">
                <p className="font-inter text-sm text-darkBlue flex items-center gap-2 font-semibold">
                  <MdOutlineFileDownload />
                  Resources:
                </p>

                <ul className="mt-1 flex flex-wrap w-full gap-5 items-center">
                  {lesson.resources.map((resource, i) => (
                    <li className="w-auto" key={i}>
                      <a
                        rel="noreferrer"
                        href={resource.url}
                        target="_blank"
                        download={resource.title}
                        className="py-2.5 px-5 rounded-[100px] overflow-hidden border border-[#E9E1E6] flex items-center capitalize justify-center font-inter text-sm"
                      >
                        {resource.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

          {/* Watch again button */}

          {isCompleted && !lesson.locked && (
            <div className="w-full mt-4">
              <button
                type="button"
                onClick={handleOpenModal}
                className="w-full max-w-[153px] h-[55px] rounded-lg bg-primaryPink hover:bg-primaryBtnHover text-white font-figtree font-medium text-base flex items-center justify-center transition-colors duration-300"
              >
                Watch again
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Video modal */}

      {showLesson && (
        <LessonModal onClose={handleCloseModal}>
          <div className="w-full">
            <div className="w-full flex justify-end items-center">
              <button
                type="button"
                className="text-primaryPink text-2xl h-8 w-8 rounded-full bg-white/80 flex items-center justify-center"
                title="Close modal"
                onClick={handleCloseModal}
              >
                <IoMdClose />
              </button>
            </div>

            <VideoViewer
              key={lesson._id}
              lesson={lesson}
              initialProgress={initialProgress}
              onProgress={handleVideoProgress}
              saveInterval={isEnrolled ? 15 : 1}
            />
          </div>
        </LessonModal>
      )}
    </>
  );
};

export default LessonCard;
