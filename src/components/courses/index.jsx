import HeadingThree from "../shared-components/typography/HeadingThree";
import CourseCard from "../shared-components/courses/cards/CourseCard";
import { coursesData, howItWorks } from "../../utils/staticData";
import { useQuery } from "@tanstack/react-query";
import {
  getUnauthenticatedPublishedCourses,
  getMyLearning,
} from "../../services/queries";
import ApiLoading from "../loaders/ApiLoading";
import CodeTag from "../shared-components/icons/CodeTag";
import useUserProfile from "../hooks/useUserProfile";

const CoursesPage = () => {
  const { user, isLoading: loadingUserData } = useUserProfile();

  const userId = user?.id ?? user?._id;

  // Get all available courses
  const { data, isLoading, isError } = useQuery({
    queryKey: ["courses"],
    queryFn: getUnauthenticatedPublishedCourses,
  });

  // Get the learner's enrolled courses
  const {
    data: enrollments,
    isLoading: loadingEnrollments,
    isError: enrollmentError,
  } = useQuery({
    queryKey: ["learning", userId],
    queryFn: getMyLearning,
    enabled: !!userId,
  });

  // Find the learner's ongoing course
  const activeCourse = enrollments?.find(
    (course) =>
      course.progress?.status === "IN_PROGRESS" ||
      course.progress?.status === "NOT_STARTED",
  );

  // Check whether the learner has completed any course
  const hasCompletedCourse = enrollments?.some(
    (course) => course.progress?.status === "COMPLETED",
  );

  const isCheckingEnrollments =
    loadingUserData || (!!userId && loadingEnrollments);

  const handleFindCourseBg = (course) => {
    return coursesData.find(
      (item) => item.title.toLowerCase() === course.title.toLowerCase(),
    );
  };

  return (
    <>
      <section className="w-full bg-primaryPink font-figtree">
        <div className="flex max-w-[1040px] mx-auto w-[90%] min-h-[398px] justify-center items-center">
          <article className="w-full text-center">
            <h1 className="text-white text-[64px] lg:text-9xl lg:leading-[130px] md:text-8xl leading-normal font-semibold text-center">
              Online Courses
            </h1>

            <p className="font-figtree text-center text-white font-medium lg:text-2xl text-lg md:text-xl">
              Choose your learning journey. Each course is a complete,
              structured path with video lessons, hands-on projects, and
              assessments to track your progress.
            </p>
          </article>
        </div>
      </section>

      <section className="w-full py-[100px]">
        <div className="w-[90%] mx-auto max-w-[1256px]">
          <HeadingThree
            title="Choose Your Course"
            textColor="text-primaryPink text-center"
          />

          {/* Message after completing a course */}
          {userId && !activeCourse && hasCompletedCourse && (
            <p className="w-full max-w-[950px] mx-auto mt-5 text-center font-figtree text-lg sm:text-xl md:text-2xl text-black">
              You can only access one course at a time. Complete your current
              course before you can access or enroll in another course.
            </p>
          )}

          <section className="mt-[50px] flex flex-wrap items-stretch justify-center gap-8 w-full">
            {isLoading || isCheckingEnrollments ? (
              <ApiLoading />
            ) : isError ? (
              <p className="w-full text-center text-lg">
                Unable to retrieve courses. Please try again.
              </p>
            ) : data?.length > 0 ? (
              data.map((course) => {
                const courseStyle = handleFindCourseBg(course);

                const icon = courseStyle?.icon || <CodeTag />;

                const gradient = courseStyle?.cardGradient || "bg-pinkGradient";

                // Find this course in the learner's enrollments
                const enrolledCourse = enrollments?.find(
                  (item) => item.slug === course.slug,
                );

                // Get the learner's status for this course
                const status = enrolledCourse?.progress?.status;

                const isCompleted = status === "COMPLETED";

                // Disable courses that are not the ongoing course
                // unless the learner has already completed them
                const isDisabled =
                  (!!userId && enrollmentError) ||
                  (!!activeCourse &&
                    activeCourse.slug !== course.slug &&
                    !isCompleted);

                return (
                  <div
                    className="w-full md:w-[calc((100%-2rem)/2)] lg:w-[calc((100%-4rem)/3)]"
                    key={course._id}
                  >
                    <CourseCard
                      icon={icon}
                      customClass={gradient}
                      title={course.title}
                      description={course.description}
                      level={course.totalWeeks ?? course.modules?.length ?? 0}
                      duration={course.estimatedHours}
                      proficiency={course.difficulty}
                      url={`/course/${course.slug}`}
                      status={status}
                      disabled={isDisabled}
                    />
                  </div>
                );
              })
            ) : (
              <p className="w-full text-center text-[32px]">
                No courses found.
              </p>
            )}
          </section>

          {/* Message when a course is ongoing */}
          {userId && activeCourse && !enrollmentError && (
            <p className="w-full mt-[50px] italic text-center text-2xl font-figtree text-[#B70569]">
              Complete your current course before you can access or enroll in
              another course.
            </p>
          )}

          {/* Enrollment request error */}
          {userId && enrollmentError && (
            <p className="w-full mt-[50px] text-center text-2xl font-figtree text-[#B70569]">
              Unable to retrieve your learning progress. Please refresh the page
              and try again.
            </p>
          )}
        </div>
      </section>

      <section className="bg-[#F9FAFB] w-full py-[100px]">
        <div className="w-[90%] mx-auto max-w-[1256px]">
          <HeadingThree
            title="How It Works"
            textColor="text-primaryPink text-center"
          />

          <section className="mt-[50px] gap-10 md:gap-[50px] flex flex-col items-center md:flex-row md:items-start md:justify-center w-full max-w-[763px] mx-auto">
            {howItWorks.map(({ id, title, description }) => (
              <div
                className="w-full flex flex-col justify-center items-center"
                key={id}
              >
                <div className="bg-[#FCE7F3] w-16 h-16 rounded-full overflow-hidden text-primaryPink flex items-center justify-center mx-auto">
                  <h5 className="font-bold text-2xl font-inter">{id}</h5>
                </div>

                <article className="w-full text-center mt-3">
                  <h5 className="text-[#101828] font-figtree text-lg font-bold">
                    {title}
                  </h5>

                  <p className="mt-3 font-roboto text-base text-[rgba(0,0,0,0.6)]">
                    {description}
                  </p>
                </article>
              </div>
            ))}
          </section>
        </div>
      </section>
    </>
  );
};

export default CoursesPage;

// import HeadingThree from "../shared-components/typography/HeadingThree";
// import CourseCard from "../shared-components/courses/cards/CourseCard";
// import { coursesData, howItWorks } from "../../utils/staticData";
// import { useQuery } from "@tanstack/react-query";
// import { getUnauthenticatedPublishedCourses, getMyLearning } from "../../services/queries";
// import ApiLoading from "../loaders/ApiLoading";
// import CodeTag from "../shared-components/icons/CodeTag";

// const CoursesPage = () => {
//   const { data, isLoading } = useQuery({
//     queryKey: ["courses"],
//     queryFn: getUnauthenticatedPublishedCourses,
//   });

//   const handleFindCourseBg = (course) => {
//     return coursesData.find(
//       (item) => item.title.toLowerCase() === course.title.toLowerCase(),
//     );
//   };

//   return (
//     <>
//       <section className="w-full bg-primaryPink  font-figtree">
//         <div className="flex max-w-[1040px] mx-auto w-[90%] min-h-[398px] justify-center items-center">
//           <article className="w-full text-center">
//             <h1 className="text-white text-[64px] lg:text-9xl lg:leading-[130px] md:text-8xl leading-normal  font-semibold text-center">
//               Online Courses
//             </h1>

//             <p className="font-figtree text-center text-white font-medium lg:text-2xl text-lg md:text-xl">
//               Choose your learning journey. Each course is a complete,
//               structured path with video lessons, hands-on projects, and
//               assessments to track your progress.
//             </p>
//           </article>
//         </div>
//       </section>

//       <section className="w-full py-[100px]">
//         <div className="w-[90%] mx-auto max-w-[1256px]">
//           <HeadingThree
//             title="Choose Your Course"
//             textColor="text-primaryPink text-center"
//           />

//           <section className="mt-[50px] flex flex-wrap items-stretch justify-center gap-8 w-full">
//             {isLoading ? (
//               <ApiLoading />
//             ) : data.length > 0 ? (
//               data.map((course) => {
//                 const icon = handleFindCourseBg(course)?.icon ? (
//                   handleFindCourseBg(course)?.icon
//                 ) : (
//                   <CodeTag />
//                 );

//                 const gradient = handleFindCourseBg(course)?.cardGradient
//                   ? handleFindCourseBg(course)?.cardGradient
//                   : "bg-pinkGradient";
//                 return (
//                   <div
//                     className="w-full md:w-[calc((100%-2rem)/2)] lg:w-[calc((100%-4rem)/3)]"
//                     key={course._id}
//                   >
//                     <CourseCard
//                       icon={icon}
//                       customClass={gradient}
//                       title={course.title}
//                       description={course.description}
//                       level={course?.modules?.length || 0}
//                       duration={course.estimatedHours}
//                       proficiency={course.difficulty}
//                       url={`/course/${course.slug}`}
//                     />
//                   </div>
//                 );
//               })
//             ) : (
//               <p className="w-full text-center text-[32px]">
//                 No courses found.
//               </p>
//             )}
//           </section>
//         </div>
//       </section>

//       <section className="bg-[#F9FAFB] w-full py-[100px]">
//         <div className="w-[90%] mx-auto max-w-[1256px]">
//           <HeadingThree
//             title="How It Works"
//             textColor="text-primaryPink text-center"
//           />

//           <section className="mt-[50px] gap-10 md:gap-[50px] flex flex-col items-center md:flex-row md:items-start md:justify-center w-full max-w-[763px] mx-auto">
//             {howItWorks.map(({ id, title, description }) => (
//               <div
//                 className="w-full flex flex-col justify-center items-center"
//                 key={id}
//               >
//                 <div className="bg-[#FCE7F3] w-16 h-16 rounded-full overflow-hidden text-primaryPink flex items-center justify-center mx-auto">
//                   <h5 className="font-bold text-2xl font-inter">{id}</h5>
//                 </div>

//                 <article className="w-full text-center mt-3">
//                   <h5 className="text-[#101828] font-figtree text-lg font-bold">
//                     {title}
//                   </h5>

//                   <p className="mt-3 font-roboto text-base text-[rgba(0,0,0,0.6)]">
//                     {description}
//                   </p>
//                 </article>
//               </div>
//             ))}
//           </section>
//         </div>
//       </section>
//     </>
//   );
// };

// export default CoursesPage;
