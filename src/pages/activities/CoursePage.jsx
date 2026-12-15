import { useEffect, useRef, useState } from "react";
import { CodingPageComponent, GlobalLayout } from "../../components";
import { Link, useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";

import { getACourse, getMyCourse, getMyLearning } from "../../services/queries";

import { enrollInCourse, updateLessonProgress } from "../../services/mutations";

import useUserProfile from "../../components/hooks/useUserProfile";

import {
  getGuestProgress,
  saveGuestProgress,
  clearGuestProgress,
} from "../../utils/guesProgress";

const CoursePage = () => {
  const { id: slug } = useParams();
  const queryClient = useQueryClient();

  const pendingSaves = useRef(new Map());

  const [hasFailedSaves, setHasFailedSaves] = useState(false);

  const { user, account, isLoading: loadingUserData } = useUserProfile();

  const userId = user?.id ?? user?._id;
  const token = localStorage.getItem("accessToken");

  // Retrieve the learner's enrollments

  const learningQuery = useQuery({
    queryKey: ["learning", userId],
    queryFn: getMyLearning,
    enabled: !!userId && !loadingUserData,
  });

  const enrollments = userId ? (learningQuery.data ?? []) : [];

  // Check if the learner has enrolled in this course

  const enrolledCourse = enrollments.find((course) => course.slug === slug);

  const isEnrolled = !!enrolledCourse?.progress?.enrollmentId;

  // Check whether another course is ongoing

  const activeCourse = enrollments.find(
    (course) =>
      course.progress?.status === "IN_PROGRESS" ||
      course.progress?.status === "NOT_STARTED",
  );

  const isCourseLocked =
    !!activeCourse &&
    activeCourse.slug !== slug &&
    enrolledCourse?.progress?.status !== "COMPLETED";

  const enrollmentCheckComplete =
    !loadingUserData && (!token || (!!userId && learningQuery.isSuccess));

  // General course information

  const publicCourseQuery = useQuery({
    queryKey: ["courses", slug],
    queryFn: () => getACourse(slug),
    enabled:
      !!slug && enrollmentCheckComplete && !isEnrolled && !isCourseLocked,
  });

  // Personalized course information

  const myCourseQuery = useQuery({
    queryKey: ["my-course", userId, slug],
    queryFn: () => getMyCourse(slug),
    enabled:
      !!userId &&
      !!slug &&
      enrollmentCheckComplete &&
      isEnrolled &&
      !isCourseLocked,
  });

  const activeQuery = isEnrolled ? myCourseQuery : publicCourseQuery;

  const courseData = activeQuery.data;

  const isLoadingCourse =
    loadingUserData ||
    (!!userId && learningQuery.isPending) ||
    (!isCourseLocked && enrollmentCheckComplete && activeQuery.isPending);

  const isError =
    (!!token && !loadingUserData && !userId) ||
    (!!userId && learningQuery.isError) ||
    activeQuery.isError;

  // Enrollment mutation

  const { mutate: enrollUser, isPending: isEnrolling } = useMutation({
    mutationFn: ({ slug, guestProgress }) =>
      enrollInCourse(slug, guestProgress),

    networkMode: "always",

    onSuccess: async (_, variables) => {
      clearGuestProgress(variables.slug);

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["learning", userId],
        }),

        queryClient.invalidateQueries({
          queryKey: ["my-course", userId, variables.slug],
        }),
      ]);

      toast.success("Successfully enrolled in course!");
    },

    onError: (error) => {
      toast.error(error?.message || "Unable to enroll in this course.");
    },
  });

  const handleEnrollInCourse = () => {
    if (
      !userId ||
      !slug ||
      !enrollmentCheckComplete ||
      isEnrolled ||
      isEnrolling ||
      isCourseLocked
    ) {
      return;
    }

    const savedProgress = getGuestProgress(slug);

    // Ensure we only transfer the public preview lesson

    const previewLesson = courseData?.modules
      ?.flatMap((module) => module.lessons ?? [])
      .find(
        (lesson) => lesson.isPreview && lesson._id === savedProgress?.lessonId,
      );

    enrollUser({
      slug,
      guestProgress: previewLesson ? savedProgress : undefined,
    });
  };

  // Authenticated lesson progress mutation

  const { mutate: saveLessonProgress } = useMutation({
    mutationKey: ["lesson-progress", userId, slug],

    // Process progress requests in order instead of
    // allowing older requests to overwrite newer ones.

    scope: {
      id: `lesson-progress:${userId}:${slug}`,
    },

    mutationFn: ({ slug, lessonId, payload, userId }) => {
      const cachedUser = queryClient.getQueryData(["me"])?.user;
      const cachedUserId = cachedUser?.id ?? cachedUser?._id;

      if (!localStorage.getItem("accessToken") || cachedUserId !== userId) {
        throw Object.assign(new Error("Your login session has changed."), {
          statusCode: 401,
        });
      }

      return updateLessonProgress(slug, lessonId, payload);
    },

    retry: (failureCount, error) => {
      const status = error?.statusCode ?? error?.response?.status;

      return failureCount < 2 && (!status || status === 429 || status >= 500);
    },

    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 5000),

    onSuccess: async (_, variables) => {
      const saved = pendingSaves.current.get(variables.saveKey);

      if (saved?.variables === variables) {
        pendingSaves.current.delete(variables.saveKey);
      }

      setHasFailedSaves(
        [...pendingSaves.current.values()].some((item) => item.failed),
      );

      // Refresh lessons, locks and overall progress

      await queryClient.invalidateQueries({
        queryKey: ["my-course", variables.userId, variables.slug],
      });

      // Refresh course cards after lesson completion,
      // pause or closing the video.

      if (
        variables.payload.completed ||
        variables.reason === "pause" ||
        variables.reason === "close"
      ) {
        await queryClient.invalidateQueries({
          queryKey: ["learning", variables.userId],
        });
      }
    },

    onError: (error, variables) => {
      const saved = pendingSaves.current.get(variables.saveKey);

      if (saved?.variables !== variables) return;

      saved.failed = true;
      setHasFailedSaves(true);

      toast.error(
        error?.message || "Your progress couldn't be saved. Please try again.",
        {
          toastId: `progress-error:${variables.lessonId}`,
        },
      );
    },
  });

  // Retry failed saves when the connection returns

  useEffect(() => {
    const handleReconnect = () => {
      pendingSaves.current.forEach((item) => {
        if (
          item.failed &&
          item.variables.userId === userId &&
          item.variables.slug === slug
        ) {
          item.failed = false;
          saveLessonProgress(item.variables);
        }
      });
    };

    window.addEventListener("online", handleReconnect);

    return () => {
      window.removeEventListener("online", handleReconnect);
    };
  }, [saveLessonProgress, userId, slug]);

  const retryFailedProgress = () => {
    pendingSaves.current.forEach((item) => {
      if (
        item.failed &&
        item.variables.userId === userId &&
        item.variables.slug === slug
      ) {
        item.failed = false;
        saveLessonProgress(item.variables);
      }
    });
  };

  // This function receives progress from VideoViewer

  const handleLessonProgress = (lesson, progress) => {
    if (
      !slug ||
      !lesson?._id ||
      lesson.locked ||
      !Number.isFinite(progress.watchedSeconds) ||
      progress.watchedSeconds < 0
    ) {
      return;
    }

    const payload = {
      watchedSeconds: progress.watchedSeconds,
      completed: progress.completed === true,
    };

    // Before enrollment, save only preview progress locally.

    if (!isEnrolled) {
      if (!lesson.isPreview || isCourseLocked) return;

      saveGuestProgress(slug, {
        lessonId: lesson._id,
        ...payload,
      });

      return;
    }

    // After enrollment, save progress to the backend.

    if (!userId || isCourseLocked) return;

    const saveKey = `${userId}:${slug}:${lesson._id}`;

    const previous = pendingSaves.current.get(saveKey)?.variables?.payload;

    const variables = {
      slug,
      userId,
      lessonId: lesson._id,
      saveKey,
      reason: progress.reason,

      payload: {
        watchedSeconds: Math.max(
          Number(lesson.watchedSeconds) || 0,
          previous?.watchedSeconds || 0,
          payload.watchedSeconds,
        ),

        completed:
          lesson.completed === true ||
          previous?.completed === true ||
          payload.completed,
      },
    };

    pendingSaves.current.set(saveKey, {
      variables,
      failed: false,
    });

    saveLessonProgress(variables);
  };

  return (
    <div>
      <GlobalLayout>
        {isCourseLocked && enrollmentCheckComplete ? (
          <section className="w-[90%] max-w-[832px] mx-auto py-[100px] text-center">
            <h2 className="text-primaryPink text-3xl font-bold">
              This course is currently locked
            </h2>

            <p className="mt-5 text-lg font-figtree">
              Complete your current course before you can access or enroll in
              another course.
            </p>

            <Link
              to={`/course/${activeCourse.slug}`}
              className="mt-8 mx-auto w-full max-w-[300px] h-[55px] rounded-full bg-primaryPink text-white flex items-center justify-center"
            >
              Continue {activeCourse.title}
            </Link>
          </section>
        ) : (
          <>
            <CodingPageComponent
              key={`${userId ?? "guest"}:${slug}`}
              isLoadingCourse={isLoadingCourse}
              isError={isError}
              courseData={courseData}
              user={user}
              account={account}
              loadingUserData={loadingUserData}
              isEnrolled={isEnrolled}
              isEnrolling={isEnrolling}
              onEnroll={handleEnrollInCourse}
              onLessonProgress={handleLessonProgress}
            />

            {hasFailedSaves && isEnrolled && (
              <section className="w-[90%] mx-auto max-w-[832px] pb-10 text-center">
                <p className="text-primaryPink font-medium">
                  Some of your learning progress could not be saved.
                </p>

                <button
                  type="button"
                  onClick={retryFailedProgress}
                  className="mt-4 px-8 py-3 rounded-full bg-primaryPink text-white"
                >
                  Retry saving progress
                </button>
              </section>
            )}
          </>
        )}
      </GlobalLayout>
    </div>
  );
};

export default CoursePage;

// import React from "react";
// import { CodingPageComponent, GlobalLayout } from "../../components";
// import { useParams } from "react-router-dom";
// import { useQuery } from "@tanstack/react-query";
// import { getACourse } from "../../services/queries";

// const CoursePage = () => {
//   const { id } = useParams();
//   const { isLoading, data } = useQuery({
//     queryKey: ["courses", id],
//     queryFn: () => getACourse(id),
//   });

//   return (
//     <div>
//       <GlobalLayout>
//         <CodingPageComponent isLoadingCourse={isLoading} courseData={data} />
//       </GlobalLayout>
//     </div>
//   );
// };

// export default CoursePage;
