// import { useState } from "react";
// import HeadingThree from "../../typography/HeadingThree";
// import WeekCards from "../cards/roadmap-section/WeekCards";
// import { ApiLoading, EmptyResponse } from "../../..";
// import { Link, useNavigate } from "react-router-dom";
// import Exclamation from "../../icons/Exclamation";

// import {
//   getGuestProgress,
//   saveGuestProgress,
//   clearGuestProgress,
// } from "../../../../utils/guesProgress";
// import { toast, ToastContainer } from "react-toastify";

// const RoadMapSection = ({
//   courseData,
//   courseName,
//   user,
//   isLoading,
//   account,
//   slug,
//   isEnrolled,
//   isEnrolling,
//   onEnroll,
// }) => {
//   const navigate = useNavigate();
//   const [selectedLesson, setSelectedLesson] = useState(null);

//   const saveCourseName = () => {
//     try {
//       sessionStorage.setItem("selectedCourseName", courseName || "");
//       sessionStorage.setItem("selectedCourseSlug", slug || "");
//     } catch (e) {
//       // storage can be blocked in some browsers; router state still works
//     }
//   };

//   const handlePreviewProgress = (lesson, progress) => {
//     if (isEnrolled) return;

//     if (!slug || !lesson?._id || !lesson.isPreview || lesson.locked) {
//       return;
//     }

//     if (
//       !Number.isFinite(progress.watchedSeconds) ||
//       progress.watchedSeconds < 0
//     ) {
//       return;
//     }

//     saveGuestProgress(slug, {
//       lessonId: lesson._id,
//       watchedSeconds: progress.watchedSeconds,
//       completed: progress.completed,
//     });
//   };

//   return (
//     <>
//       <ToastContainer />
//       <section className="w-full bg-[#FEFEFE]">
//         <div className="w-full py-[100px]">
//           <div className="w-[90%] mx-auto max-w-[832px]">
//             <HeadingThree
//               title="Learning Roadmap"
//               textColor="text-primaryPink text-center"
//             />

//             <section className="py-7 sm:px-8 w-full relative">
//               {courseData.length > 0 ? (
//                 courseData.map((roadmap, idx) => (
//                   <WeekCards
//                     key={idx}
//                     roadmap={roadmap}
//                     // markCompleted={markCompleted}
//                     selectedLesson={selectedLesson}
//                     setSelectedLesson={setSelectedLesson}
//                     onPreviewProgress={handlePreviewProgress}
//                   />
//                 ))
//               ) : (
//                 <EmptyResponse text="lesson" />
//               )}
//               {/* {} */}

//               {isLoading ? (
//                 <ApiLoading />
//               ) : (
//                 user &&
//                 user.isMinor &&
//                 account.status === "PENDING_CONSENT" && (
//                   <section className="w-[90%] sm:w-full max-w-[430.73px]  rounded-[8.16px] drop-shadow-md shadow-md shadow-black/25 bg-[#FEFEFE] fixed bottom-[15%] right-[4%]">
//                     <div className="w-full py-[18.83px] px-5 sm:px-[38.83px] flex flex-col gap-[18.83px] sm:items-center sm:flex-row relative">
//                       <article className="w-full space-y-[6.28px] ">
//                         <p className="text-primaryPink font-bold text-base sm:text-lg md:text-xl font-figtree">
//                           {account.daysUntilDeactivation || 7} days to
//                           deactivation
//                         </p>

//                         <p className="font-medium text-xs sm:text-[12.55px]">
//                           Contact your parent/guardian to give their consent for
//                           your account.
//                         </p>
//                       </article>

//                       <button className="w-full h-[34.59px] flex items-center justify-center max-w-[111.17px] rounded-[5.02px] bg-primaryPink hover:bg-primaryBtnHover text-white duration-300 transition-colors font-figtree text-[10.04px]">
//                         Send mail again
//                       </button>

//                       <div className="absolute -right-5 -top-5 w-10 flex items-center justify-center h-10 rounded-full shadow-black/25 shadow-md bg-[#FEFEFE]">
//                         <Exclamation />
//                       </div>
//                     </div>
//                   </section>
//                 )
//               )}
//             </section>

//             {/* CTA to create account */}

//             <section className="w-full mt-[45px]">
//               {isLoading ? (
//                 <ApiLoading />
//               ) : !user ? (
//                 <article className="w-full max-w-[448px] mx-auto">
//                   <h4
//                     className={`w-full text-center  text-scaGrape text-[36px] sm:text-[40px] font-semibold`}
//                   >
//                     Having fun learning already?
//                   </h4>

//                   <p className="text-center text-lg font-figtree sm:text-xl md:text-2xl text-scaGrape font-medium">
//                     Create an account to access all content
//                   </p>

//                   <Link
//                     to="/register"
//                     state={{ courseName, slug }}
//                     onClick={saveCourseName}
//                     className="w-full mt-[18px] flex items-center font-figtree text-base justify-center rounded-[30px] h-[55px] bg-primaryPink text-white duration-300 transition-colors hover:bg-primaryBtnHover"
//                   >
//                     Create Account
//                   </Link>
//                 </article>
//               ) : (
//                 user &&
//                 !isEnrolled &&
//                 (account?.status === "ACTIVE" ||
//                   account?.status === "PENDING_CONSENT") && (
//                   <article className="w-full max-w-[448px] mx-auto">
//                     <h4
//                       className={`w-full text-center  text-scaGrape text-[36px] sm:text-[40px] font-semibold`}
//                     >
//                       Having fun learning already?
//                     </h4>

//                     <p className="text-center text-lg font-figtree sm:text-xl md:text-2xl text-scaGrape font-medium">
//                       Lets get you started
//                     </p>

//                     <button
//                       type="button"
//                       onClick={onEnroll}
//                       disabled={isEnrolling}
//                       className="w-full mt-[18px] flex items-center font-figtree text-base justify-center rounded-[30px] h-[55px] bg-primaryPink text-white duration-300 transition-colors hover:bg-primaryBtnHover disabled:opacity-50 disabled:cursor-not-allowed"
//                     >
//                       {isEnrolling ? "Enrolling..." : "Enroll in this course"}
//                     </button>

//                     <button
//                       onClick={() => navigate(-1)}
//                       className="w-full mt-[18px] flex items-center font-figtree text-base justify-center rounded-[30px] border h-[55px] bg-white border-primaryPink text-primaryPink duration-300 transition-colors hover:text-white hover:bg-primaryBtnHover"
//                     >
//                       Back
//                     </button>
//                   </article>
//                 )
//               )}

//               {/* remove */}
//               <article className="w-full max-w-[448px] mx-auto hidden">
//                 <h4
//                   className={`w-full text-center ${user && "leading-[100%]"}  text-scaGrape text-[36px] sm:text-[40px] font-semibold`}
//                 >
//                   {user
//                     ? "Congratulations on completing Coding from Scratch!"
//                     : "Having fun learning already?"}
//                 </h4>

//                 {!user && (
//                   <p className="text-center text-lg font-figtree sm:text-xl md:text-2xl text-scaGrape font-medium">
//                     Create an account to access all content
//                   </p>
//                 )}

//                 {user ? (
//                   <Link
//                     to="/certificates"
//                     state={{ courseName, slug }}
//                     onClick={saveCourseName}
//                     className="w-full mt-[18px] flex items-center font-figtree text-base justify-center rounded-[30px] h-[55px] bg-primaryPink text-white duration-300 transition-colors hover:bg-primaryBtnHover"
//                   >
//                     View your certificate
//                   </Link>
//                 ) : (
//                   <Link
//                     to="/register"
//                     state={{ courseName, slug }}
//                     onClick={saveCourseName}
//                     className="w-full mt-[18px] flex items-center font-figtree text-base justify-center rounded-[30px] h-[55px] bg-primaryPink text-white duration-300 transition-colors hover:bg-primaryBtnHover"
//                   >
//                     Create Account
//                   </Link>
//                 )}
//               </article>
//             </section>
//           </div>
//         </div>
//       </section>
//     </>
//   );
// };

// export default RoadMapSection;
import { useState } from "react";
import HeadingThree from "../../typography/HeadingThree";
import WeekCards from "../cards/roadmap-section/WeekCards";
import { ApiLoading, EmptyResponse } from "../../..";
import { Link, useNavigate } from "react-router-dom";
import Exclamation from "../../icons/Exclamation";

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
                      className="w-full h-[34.59px] flex items-center justify-center max-w-[111.17px] rounded-[5.02px] bg-primaryPink hover:bg-primaryBtnHover text-white duration-300 transition-colors font-figtree text-[10.04px]"
                    >
                      Send mail again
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
