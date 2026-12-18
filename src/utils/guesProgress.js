const getStorageKey = (slug) => `guestProgress:${slug}`;

export const getGuestProgress = (slug) => {
  if (!slug) return null;

  try {
    const stored = sessionStorage.getItem(getStorageKey(slug));

    if (!stored) return null;

    const progress = JSON.parse(stored);

    if (
      !progress?.lessonId ||
      !Number.isFinite(progress.watchedSeconds) ||
      progress.watchedSeconds < 0
    ) {
      return null;
    }

    return {
      lessonId: progress.lessonId,
      watchedSeconds: progress.watchedSeconds,
      completed: progress.completed === true,
    };
  } catch {
    return null;
  }
};

export const saveGuestProgress = (slug, progress) => {
  if (
    !slug ||
    !progress?.lessonId ||
    !Number.isFinite(progress.watchedSeconds) ||
    progress.watchedSeconds < 0
  ) {
    return;
  }

  try {
    const previousProgress = getGuestProgress(slug);

    const sameLesson = previousProgress?.lessonId === progress.lessonId;

    const updatedProgress = {
      lessonId: progress.lessonId,

      watchedSeconds: Math.max(
        sameLesson ? previousProgress.watchedSeconds : 0,
        progress.watchedSeconds,
      ),

      completed:
        (sameLesson && previousProgress.completed === true) ||
        progress.completed === true,
    };

    sessionStorage.setItem(
      getStorageKey(slug),
      JSON.stringify(updatedProgress),
    );
  } catch (error) {
    console.error("Unable to save preview progress:", error);
  }
};

export const clearGuestProgress = (slug) => {
  try {
    sessionStorage.removeItem(getStorageKey(slug));
  } catch {
    // Storage may be unavailable.
  }
};
