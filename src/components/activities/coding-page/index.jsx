import React from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ApiLoading, EmptyResponse } from "../../index";
import CoursePageHero from "../../shared-components/courses/courses-page/CoursePageHero";
import RoadMapSection from "../../shared-components/courses/courses-page/RoadMapSection";
import { getCourseRoadmap } from "../../../services/queries";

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
  const params = useParams();
  const slug = params.slug ?? params.id ?? courseData?.slug;
  const userId = user?.id ?? user?._id;

  const canAccessLearning =
    !!userId &&
    !loadingUserData &&
    account?.status === "ACTIVE" &&
    (user?.isMinor === true || user?.emailVerified === true);

  const hasEnrollment = canAccessLearning && !!isEnrolled;

  // Public course roadmap: guests and learners who are not allowed
  // to access personalized learning data can still view the roadmap.
  const roadmapQuery = useQuery({
    queryKey: ["course-roadmap", slug],
    queryFn: () => getCourseRoadmap(slug),
    enabled: !!slug && !hasEnrollment,
    retry: false,
  });

  // Only eligible enrolled learners use the personalized course.
  const course = hasEnrollment ? courseData : roadmapQuery.data;

  const loadingCourse = hasEnrollment
    ? isLoadingCourse
    : roadmapQuery.isLoading;

  const courseError = hasEnrollment ? isError : roadmapQuery.isError;

  // Wait for enrollment checks only for accounts allowed to learn.
  const checkingAccess =
    loadingUserData || (canAccessLearning && isLoadingCourse);

  if (!slug || courseError || (!loadingCourse && !course)) {
    return (
      <div className="w-full py-20">
        {roadmapQuery.isError || (hasEnrollment && isError) ? (
          <p className="w-[90%] mx-auto text-center text-primaryPink font-semibold text-[32px] sm:text-[40px]">
            Unable to retrieve the course. Please try again.
          </p>
        ) : (
          <EmptyResponse text="course" showBack={false} />
        )}

        <Link
          to="/courses"
          className="mt-8 w-[90%] max-w-[448px] mx-auto h-[55px] flex items-center justify-center rounded-[30px] border border-primaryPink bg-white text-primaryPink hover:bg-primaryBtnHover hover:text-white transition-colors duration-300 font-figtree text-base"
        >
          Back
        </Link>
      </div>
    );
  }

  const modules = Array.isArray(course?.modules) ? course.modules : [];
  const lessons = modules.flatMap((module) => module.lessons ?? []);
  const totalWeeks = course?.totalWeeks ?? modules.length;
  const totalLessons = course?.totalLessons ?? lessons.length;
  const courseProgress = hasEnrollment ? course?.progress : undefined;

  return (
    <>
      <CoursePageHero
        user={user}
        loadingUserData={loadingUserData}
        title={loadingCourse ? "Loading..." : course?.title}
        paragraph={
          loadingCourse ? "Loading course details..." : course?.description
        }
        duration={loadingCourse ? "Loading..." : course?.estimatedHours}
        weeks={
          loadingCourse
            ? "Loading..."
            : course?.title?.toLowerCase().includes("robotics")
              ? totalWeeks + 2
              : totalWeeks
        }
        totalCompleted={loadingCourse ? "Loading..." : totalLessons}
        progress={courseProgress?.progressPercent ?? 0}
        slug={slug}
      />

      {loadingCourse ? (
        <ApiLoading />
      ) : modules.length > 0 ? (
        <RoadMapSection
          key={`${slug}:${userId ?? "guest"}:${hasEnrollment}`}
          courseData={modules}
          courseName={course.title}
          courseProgress={courseProgress}
          slug={slug}
          user={user}
          isLoading={checkingAccess}
          account={account}
          isEnrolled={hasEnrollment}
          isEnrolling={isEnrolling}
          onEnroll={canAccessLearning && !isError ? onEnroll : undefined}
          onLessonProgress={onLessonProgress}
        />
      ) : (
        <EmptyResponse text="lesson" backTo="/courses" />
      )}
    </>
  );
};

export default CodingPageComponent;

// import React from "react";
// import { ApiLoading, EmptyResponse } from "../../index";
// import CoursePageHero from "../../shared-components/courses/courses-page/CoursePageHero";
// import RoadMapSection from "../../shared-components/courses/courses-page/RoadMapSection";

// const CodingPageComponent = ({
//   isLoadingCourse,
//   isError,
//   courseData,
//   user,
//   account,
//   loadingUserData,
//   isEnrolled,
//   isEnrolling,
//   onEnroll,
//   onLessonProgress,
// }) => {
//   if (isError) {
//     return (
//       <div className="w-full py-20">
//         <EmptyResponse text="course" />
//       </div>
//     );
//   }

//   const modules = courseData?.modules ?? [];

//   const lessons = modules.flatMap((module) => module.lessons ?? []);

//   const totalWeeks = courseData?.totalWeeks ?? modules.length;

//   const totalLessons = courseData?.totalLessons ?? lessons.length;

//   const courseProgress = courseData?.progress;

//   return (
//     <>
//       <CoursePageHero
//         user={user}
//         loadingUserData={loadingUserData}
//         title={isLoadingCourse ? "Loading..." : courseData?.title}
//         paragraph={
//           isLoadingCourse
//             ? "Loading course details..."
//             : courseData?.description
//         }
//         duration={isLoadingCourse ? "Loading..." : courseData?.estimatedHours}
//         weeks={
//           isLoadingCourse
//             ? "Loading..."
//             : courseData?.title?.toLowerCase().includes("robotics")
//               ? totalWeeks + 2
//               : totalWeeks
//         }
//         totalCompleted={isLoadingCourse ? "Loading..." : totalLessons}
//         progress={courseProgress?.progressPercent ?? 0}
//         slug={courseData?.slug ?? ""}
//       />

//       {isLoadingCourse ? (
//         <ApiLoading />
//       ) : modules.length > 0 ? (
//         <RoadMapSection
//           key={`${courseData.slug}:${isEnrolled}`}
//           courseData={modules}
//           courseName={courseData.title}
//           courseProgress={courseProgress}
//           slug={courseData.slug}
//           user={user}
//           isLoading={loadingUserData}
//           account={account}
//           isEnrolled={isEnrolled}
//           isEnrolling={isEnrolling}
//           onEnroll={onEnroll}
//           onLessonProgress={onLessonProgress}
//         />
//       ) : (
//         <EmptyResponse text="lesson" />
//       )}
//     </>
//   );
// };

// export default CodingPageComponent;
