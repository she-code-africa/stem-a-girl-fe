import { useCallback, useEffect, useRef, useState } from "react";
import ReactPlayer from "react-player";

const VideoViewer = ({
  lesson,
  initialProgress,
  onProgress,
  saveInterval = 15,
}) => {
  const playerRef = useRef(null);
  const intervalRef = useRef(null);

  const [playbackError, setPlaybackError] = useState(false);

  const initialSeconds = Math.max(
    0,
    Number(initialProgress?.watchedSeconds) || 0,
  );

  const watchedSecondsRef = useRef(initialSeconds);

  const watchedRangesRef = useRef(
    initialSeconds > 0 ? [[0, initialSeconds]] : [],
  );

  const completedRef = useRef(initialProgress?.completed === true);

  const durationRef = useRef(0);
  const lastSampleRef = useRef(null);
  const lastReportedRef = useRef(null);
  const playingRef = useRef(false);
  const hasStartedRef = useRef(false);
  const restoredRef = useRef(false);
  const onProgressRef = useRef(onProgress);

  useEffect(() => {
    onProgressRef.current = onProgress;
  }, [onProgress]);

  // Get the actual video duration from the player.

  const getDuration = () => {
    const duration = Number(playerRef.current?.duration);

    if (Number.isFinite(duration) && duration > 0) {
      durationRef.current = duration;
    }

    return durationRef.current;
  };

  // Send progress to the parent component.

  const reportProgress = useCallback(
    (reason = "timeupdate", force = false) => {
      if (!hasStartedRef.current) return;

      const watchedSeconds = completedRef.current
        ? watchedSecondsRef.current
        : Math.floor(watchedSecondsRef.current);

      const completed = completedRef.current;
      const previous = lastReportedRef.current;

      if (!force && previous) {
        const sameProgress =
          previous.watchedSeconds === watchedSeconds &&
          previous.completed === completed;

        if (sameProgress) return;

        if (
          reason === "timeupdate" &&
          watchedSeconds - previous.watchedSeconds < saveInterval &&
          previous.completed === completed
        ) {
          return;
        }
      }

      const progress = {
        watchedSeconds,
        completed,
        reason,
      };

      lastReportedRef.current = {
        watchedSeconds,
        completed,
      };

      console.log("Reporting video progress:", progress);

      onProgressRef.current?.(progress);
    },
    [saveInterval],
  );

  // Record sections of the video that have been watched.

  const addWatchedRange = (start, end) => {
    if (end <= start) return;

    const ranges = [
      ...watchedRangesRef.current,
      [Math.max(0, start), end],
    ].sort((a, b) => a[0] - b[0]);

    const merged = [];

    ranges.forEach(([rangeStart, rangeEnd]) => {
      const last = merged[merged.length - 1];

      // Allow small gaps caused by playback event timing.

      if (last && rangeStart <= last[1] + 1.5) {
        last[1] = Math.max(last[1], rangeEnd);
      } else {
        merged.push([rangeStart, rangeEnd]);
      }
    });

    watchedRangesRef.current = merged;

    const firstRange = merged[0];

    // Only count continuous progress from the beginning.

    if (firstRange && firstRange[0] <= 1.5) {
      watchedSecondsRef.current = Math.max(
        watchedSecondsRef.current,
        firstRange[1],
      );
    }
  };

  // Restore saved video progress.

  const restorePosition = () => {
    const player = playerRef.current;
    const duration = getDuration();

    if (!player || restoredRef.current || duration <= 0) {
      return;
    }

    restoredRef.current = true;

    watchedSecondsRef.current = Math.min(watchedSecondsRef.current, duration);

    watchedRangesRef.current =
      watchedSecondsRef.current > 0 ? [[0, watchedSecondsRef.current]] : [];

    // Completed lessons start from the beginning
    // when the learner clicks Watch again.

    if (completedRef.current) return;

    const savedPosition = Math.min(
      watchedSecondsRef.current,
      Math.max(duration - 0.5, 0),
    );

    if (savedPosition > 0) {
      try {
        player.currentTime = savedPosition;
      } catch (error) {
        console.error("Unable to resume video:", error);
      }
    }
  };

  // Record the current position as a starting point.

  const resetSample = () => {
    const player = playerRef.current;

    if (!player || player.seeking) {
      lastSampleRef.current = null;
      return;
    }

    const position = Number(player.currentTime);

    if (!Number.isFinite(position)) return;

    lastSampleRef.current = {
      position,
      time: performance.now(),
    };
  };

  // Track actual playback.

  const sampleProgress = () => {
    const player = playerRef.current;

    if (!player || !playingRef.current || player.seeking) {
      return;
    }

    const position = Number(player.currentTime);

    if (!Number.isFinite(position)) return;

    const now = performance.now();
    const previous = lastSampleRef.current;

    getDuration();

    if (previous) {
      const elapsedSeconds = (now - previous.time) / 1000;

      const videoChange = position - previous.position;

      const playbackRate = Number(player.playbackRate) || 1;

      if (videoChange === 0) return;

      const normalPlayback =
        videoChange > 0 && videoChange <= elapsedSeconds * playbackRate + 1.5;

      if (normalPlayback) {
        addWatchedRange(previous.position, position);
      }
    }

    lastSampleRef.current = {
      position,
      time: now,
    };
  };

  const stopTracking = () => {
    clearInterval(intervalRef.current);
    intervalRef.current = null;
  };

  // Video starts or resumes.

  const handlePlaying = () => {
    setPlaybackError(false);

    restorePosition();

    const firstPlayback = !hasStartedRef.current;

    hasStartedRef.current = true;
    playingRef.current = true;

    resetSample();
    stopTracking();

    // Additional tracking in case onTimeUpdate
    // events are delayed.

    intervalRef.current = setInterval(() => {
      sampleProgress();
      reportProgress("timeupdate");
    }, 1000);

    if (firstPlayback) {
      reportProgress("play", true);
    }
  };

  const handleTimeUpdate = () => {
    sampleProgress();
    reportProgress("timeupdate");
  };

  // Video is paused.

  const handlePause = () => {
    sampleProgress();

    playingRef.current = false;
    lastSampleRef.current = null;

    stopTracking();

    reportProgress("pause");
  };

  // Learner moves the video timeline.

  const handleSeeking = () => {
    lastSampleRef.current = null;
  };

  const handleSeeked = () => {
    resetSample();
  };

  // Video is buffering.

  const handleWaiting = () => {
    sampleProgress();

    playingRef.current = false;
    lastSampleRef.current = null;

    stopTracking();
  };

  // Video has finished playing.

  const handleEnded = () => {
    sampleProgress();

    stopTracking();

    const duration = getDuration();

    const watchedSeconds = watchedSecondsRef.current;

    const watchedTillEnd =
      duration > 0 && watchedSeconds > 0 && watchedSeconds >= duration - 2;

    console.log("Video ended:", {
      duration,
      watchedSeconds,
      watchedTillEnd,
      watchedRanges: watchedRangesRef.current,
    });

    if (watchedTillEnd) {
      watchedSecondsRef.current = duration;
      completedRef.current = true;
    }

    hasStartedRef.current = true;
    playingRef.current = false;
    lastSampleRef.current = null;

    // Always send the final progress immediately.
    // Do not wait for the 15-second save interval.

    reportProgress("ended", true);
  };

  // Save progress when the modal closes.

  useEffect(() => {
    return () => {
      clearInterval(intervalRef.current);
      reportProgress("close");
    };
  }, [reportProgress]);

  if (!lesson?.videoUrl) {
    return (
      <p className="text-center text-customGrey py-5">
        No video available for this lesson.
      </p>
    );
  }

  return (
    <div className="w-full my-3 overflow-hidden rounded-[10px]">
      {playbackError && (
        <p className="text-center text-primaryPink py-4">
          This video couldn't be loaded. Please check your connection and try
          again.
        </p>
      )}

      <ReactPlayer
        ref={playerRef}
        src={lesson.videoUrl}
        width="100%"
        height="600px"
        controls
        playsInline
        loop={false}
        onReady={restorePosition}
        onDurationChange={restorePosition}
        onPlaying={handlePlaying}
        onTimeUpdate={handleTimeUpdate}
        onPause={handlePause}
        onSeeking={handleSeeking}
        onSeeked={handleSeeked}
        onWaiting={handleWaiting}
        onRateChange={resetSample}
        onEnded={handleEnded}
        onError={(error) => {
          console.error("Video playback error:", error);

          setPlaybackError(true);

          playingRef.current = false;
          lastSampleRef.current = null;

          stopTracking();

          reportProgress("error");
        }}
      />
    </div>
  );
};

export default VideoViewer;
// import React from "react";

// const VideoViewer = ({ lesson }) => {
//   // const formatDrivePreviewLink = (url) => {
//   //   if (!url) return "";

//   //   const match = url.match(/\/d\/([^/]+)/);

//   //   if (!match) return url; // fallback if not a drive link

//   //   const fileId = match[1];

//   //   return `https://drive.google.com/file/d/${fileId}/preview`;
//   // };

//   return (
//     <div className="w-full my-3">
//       <iframe
//         title={lesson.title}
//         src={lesson.videoUrl}
//         width="100%"
//         height="600px"
//         allow="autoplay"
//         allowFullScreen
//         style={{ border: "none" }}
//       ></iframe>
//     </div>
//   );
// };

// export default VideoViewer;
