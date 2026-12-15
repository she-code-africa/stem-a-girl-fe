import React from "react";
import { ApiLoading, EmptyResponse } from "../../index";
import CoursePageHero from "../../shared-components/courses/courses-page/CoursePageHero";
import RoadMapSection from "../../shared-components/courses/courses-page/RoadMapSection";

const CodingPageComponent = ({
  isLoadingCourse,
  isError,
  courseData,
  user,
  account,
  loadingUserData,
  isEnrolled,
  isEnrolling,
  onEnroll,
  onLessonProgress,
}) => {
  if (isError) {
    return (
      <div className="w-full py-20">
        <EmptyResponse text="course" />
      </div>
    );
  }

  const modules = courseData?.modules ?? [];

  const lessons = modules.flatMap((module) => module.lessons ?? []);

  const totalWeeks = courseData?.totalWeeks ?? modules.length;

  const totalLessons = courseData?.totalLessons ?? lessons.length;

  const courseProgress = courseData?.progress;

  return (
    <>
      <CoursePageHero
        user={user}
        loadingUserData={loadingUserData}
        title={isLoadingCourse ? "Loading..." : courseData?.title}
        paragraph={
          isLoadingCourse
            ? "Loading course details..."
            : courseData?.description
        }
        duration={isLoadingCourse ? "Loading..." : courseData?.estimatedHours}
        weeks={
          isLoadingCourse
            ? "Loading..."
            : courseData?.title?.toLowerCase().includes("robotics")
              ? totalWeeks + 2
              : totalWeeks
        }
        totalCompleted={isLoadingCourse ? "Loading..." : totalLessons}
        progress={courseProgress?.progressPercent ?? 0}
        slug={courseData?.slug ?? ""}
      />

      {isLoadingCourse ? (
        <ApiLoading />
      ) : modules.length > 0 ? (
        <RoadMapSection
          key={`${courseData.slug}:${isEnrolled}`}
          courseData={modules}
          courseName={courseData.title}
          courseProgress={courseProgress}
          slug={courseData.slug}
          user={user}
          isLoading={loadingUserData}
          account={account}
          isEnrolled={isEnrolled}
          isEnrolling={isEnrolling}
          onEnroll={onEnroll}
          onLessonProgress={onLessonProgress}
        />
      ) : (
        <EmptyResponse text="lesson" />
      )}
    </>
  );
};

export default CodingPageComponent;

// import React from "react";
// import { ApiLoading, EmptyResponse } from "../../index";
// import CoursePageHero from "../../shared-components/courses/courses-page/CoursePageHero";
// import RoadMapSection from "../../shared-components/courses/courses-page/RoadMapSection";
// import useUserProfile from "../../hooks/useUserProfile";

// const CodingPageComponent = ({ isLoadingCourse, courseData }) => {
//   const { user, isLoading, account } = useUserProfile();

//   return (
//     <>
//       <CoursePageHero
//         user={user}
//         loadingUserData={isLoading}
//         title={isLoadingCourse ? "Loading..." : courseData.title}
//         paragraph={
//           isLoadingCourse ? "Loading course details..." : courseData.description
//         }
//         duration={isLoadingCourse ? "Loading..." : courseData.estimatedHours}
//         weeks={
//           isLoadingCourse
//             ? "Loading..."
//             : courseData.title.toLowerCase().includes("robotics")
//               ? courseData.totalWeeks + 2
//               : courseData.totalWeeks
//         }
//         totalCompleted={
//           isLoadingCourse ? "Loading..." : courseData.totalLessons
//         }
//         progress={0}
//         slug={isLoadingCourse ? "" : courseData?.slug}
//       />

//       {isLoadingCourse ? (
//         <ApiLoading />
//       ) : Object.keys(courseData)?.length > 0 ? (
//         <RoadMapSection
//           courseData={courseData.modules}
//           courseName={courseData.title}
//           slug={courseData.slug}
//           user={user}
//           isLoading={isLoading}
//           account={account}
//         />
//       ) : (
//         <EmptyResponse text="lesson" />
//       )}
//     </>
//   );
// };

// export default CodingPageComponent;
