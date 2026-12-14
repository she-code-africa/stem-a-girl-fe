import React from "react";
import { ApiLoading, EmptyResponse } from "../../index";
import CoursePageHero from "../../shared-components/courses/courses-page/CoursePageHero";
import RoadMapSection from "../../shared-components/courses/courses-page/RoadMapSection";
import useUserProfile from "../../hooks/useUserProfile";

const CodingPageComponent = ({ isLoadingCourse, courseData }) => {
  const { user, isLoading, account } = useUserProfile();

  console.log(courseData)

  return (
    <>
      <CoursePageHero
        user={user}
        loadingUserData={isLoading}
        title={isLoadingCourse ? "Loading..." : courseData.title}
        paragraph={
          isLoadingCourse ? "Loading course details..." : courseData.description
        }
        duration={isLoadingCourse ? "Loading..." : courseData.estimatedHours}
        weeks={
          isLoadingCourse
            ? "Loading..."
            : courseData.title.toLowerCase().includes("robotics")
              ? courseData.totalWeeks + 2
              : courseData.totalWeeks
        }
        totalCompleted={
          isLoadingCourse ? "Loading..." : courseData.totalLessons
        }
        progress={0}
        slug={isLoadingCourse ? "" : courseData?.slug}
      />

      {isLoadingCourse ? (
        <ApiLoading />
      ) : Object.keys(courseData)?.length > 0 ? (
        <RoadMapSection
          courseData={courseData.modules}
          courseName={courseData.title}
          slug={courseData.slug}
          user={user}
          isLoading={isLoading}
          account={account}
        />
      ) : (
        <EmptyResponse text="lesson" />
      )}
    </>
  );
};

export default CodingPageComponent;
