import { enrollInCourse } from "../services/mutations";

const PREFIX = "registrationEnrollment:";

const inFlight = new Map();
const memory = new Map();

const getUserId = (user) => user?.id ?? user?._id;

// Check whether the learner has full learning access

export const canAccessLearning = (user, account) =>
  !!getUserId(user) &&
  account?.status === "ACTIVE" &&
  (user?.isMinor === true || user?.emailVerified === true);

// Retrieve the course selected during registration

export const getRegistrationEnrollment = (user) => {
  const id = getUserId(user);

  if (!id) return null;

  if (memory.has(id)) {
    return memory.get(id);
  }

  try {
    const data = JSON.parse(localStorage.getItem(`${PREFIX}${id}`) || "null");

    return typeof data?.slug === "string" && data.slug.trim() ? data : null;
  } catch {
    return null;
  }
};

// Save enrollment information

const writeIntent = (user, intent) => {
  const id = getUserId(user);

  if (!id) return;

  memory.set(id, intent);

  try {
    localStorage.setItem(`${PREFIX}${id}`, JSON.stringify(intent));
  } catch {
    // Keep the enrollment information in memory
    // if localStorage is unavailable.
  }
};

// Remove automatic enrollment information

export const clearRegistrationEnrollment = (user) => {
  const id = getUserId(user);

  if (!id) return;

  memory.set(id, null);

  try {
    localStorage.removeItem(`${PREFIX}${id}`);
  } catch {
    // In-memory fallback.
  }
};

// Remember the course selected during registration

export const rememberRegistrationEnrollment = (user, slug, courseName) => {
  if (!getUserId(user) || typeof slug !== "string" || !slug.trim()) {
    return;
  }

  writeIntent(user, {
    slug: slug.trim(),
    courseName: courseName || "",
    deferredUntilConsent: false,
  });
};

// Clear the temporary course selection

export const clearCourseSelection = () => {
  try {
    sessionStorage.removeItem("selectedCourseSlug");
    sessionStorage.removeItem("selectedCourseName");
  } catch {
    // Router state remains available.
  }
};

// Retrieve locally saved guest preview progress

const readGuestProgress = (slug) => {
  try {
    const progress = JSON.parse(
      sessionStorage.getItem(`guestProgress:${slug}`) || "null",
    );

    if (
      !/^[a-f0-9]{24}$/i.test(progress?.lessonId || "") ||
      typeof progress?.watchedSeconds !== "number" ||
      !Number.isFinite(progress.watchedSeconds) ||
      progress.watchedSeconds < 0
    ) {
      return undefined;
    }

    return {
      lessonId: progress.lessonId,
      watchedSeconds: progress.watchedSeconds,

      ...(typeof progress.completed === "boolean"
        ? { completed: progress.completed }
        : {}),
    };
  } catch {
    return undefined;
  }
};

// Retrieve a readable enrollment error message

export const enrollmentErrorMessage = (error) => {
  const message =
    error?.responseText || error?.response?.data?.message || error?.message;

  return typeof message === "string" && message.trim()
    ? message
    : "Unable to enroll in the selected course.";
};

// Automatically enroll the learner in the course
// selected during registration

export const completeRegistrationEnrollment = ({
  user,
  account,
  queryClient,
}) => {
  const intent = getRegistrationEnrollment(user);
  const id = getUserId(user);

  // No selected course
  if (!id || !intent) {
    return Promise.resolve({
      status: "skipped",
    });
  }

  const pendingConsent =
    user?.isMinor === true && account?.status === "PENDING_CONSENT";

  const active = canAccessLearning(user, account);

  // Prevent enrollment for accounts that are neither
  // active nor awaiting parental consent

  if (!pendingConsent && !active) {
    return Promise.resolve({
      status: "skipped",
    });
  }

  // If enrollment was previously rejected while
  // awaiting consent, wait until approval.

  if (pendingConsent && intent.deferredUntilConsent) {
    return Promise.resolve({
      status: "deferred",
      slug: intent.slug,
    });
  }

  // Prevent duplicate enrollment requests

  const key = `${id}:${intent.slug}`;

  if (inFlight.has(key)) {
    return inFlight.get(key);
  }

  const task = (async () => {
    try {
      // Reuse the existing enrollment endpoint

      await enrollInCourse(intent.slug, readGuestProgress(intent.slug));
    } catch (error) {
      if (pendingConsent) {
        // If the backend does not allow enrollment
        // before consent, retry after approval.

        writeIntent(user, {
          ...intent,
          deferredUntilConsent: true,
        });

        return {
          status: "deferred",
          slug: intent.slug,
          error,
        };
      }

      // Active learners can retry using the
      // existing manual enrollment button.

      clearRegistrationEnrollment(user);

      return {
        status: "failed",
        slug: intent.slug,
        error,
      };
    }

    // Enrollment was successful.
    // Remove the automatic enrollment information.

    clearRegistrationEnrollment(user);

    try {
      sessionStorage.removeItem(`guestProgress:${intent.slug}`);
    } catch {
      // Enrollment has already succeeded.
    }

    // Only refresh protected learning queries
    // if the learner has full learning access.

    if (active) {
      await Promise.allSettled([
        queryClient.invalidateQueries({
          queryKey: ["learning", id],
        }),

        queryClient.invalidateQueries({
          queryKey: ["my-course", id, intent.slug],
        }),
      ]);
    }

    return {
      status: "enrolled",
      slug: intent.slug,
    };
  })();

  inFlight.set(key, task);

  task.finally(() => {
    inFlight.delete(key);
  });

  return task;
};
