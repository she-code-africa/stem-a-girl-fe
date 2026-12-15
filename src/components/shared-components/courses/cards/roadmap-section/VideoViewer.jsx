import { useCallback, useEffect, useRef, useState } from "react";
import ReactPlayer from "react-player";

const VideoViewer = ({
  lesson,
  initialProgress,
  onProgress,
  saveInterval = 15,
}) => {
  const playerRef = useRef(null);

  const [playbackError, setPlaybackError] = useState(false);

  const initialSeconds = Math.max(
    0,
    Number(initialProgress?.watchedSeconds) || 0,
  );

  const watchedSecondsRef = useRef(initialSeconds);

  const completedRef = useRef(initialProgress?.completed === true);

  const lastSampleRef = useRef(null);
  const lastReportedRef = useRef(null);
  const playingRef = useRef(false);
  const hasStartedRef = useRef(false);
  const restoredRef = useRef(false);
  const onProgressRef = useRef(onProgress);

  useEffect(() => {
    onProgressRef.current = onProgress;
  }, [onProgress]);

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

        // For normal playback, respect the save interval.

        if (
          reason === "timeupdate" &&
          watchedSeconds - previous.watchedSeconds < saveInterval &&
          previous.completed === completed
        ) {
          return;
        }
      }

      lastReportedRef.current = {
        watchedSeconds,
        completed,
      };

      onProgressRef.current?.({
        watchedSeconds,
        completed,
        reason,
      });
    },
    [saveInterval],
  );

  // Restore the previously saved video position.

  const restorePosition = () => {
    const player = playerRef.current;

    if (!player || restoredRef.current) return;

    const duration = Number(player.duration);

    if (!Number.isFinite(duration) || duration <= 0) {
      return;
    }

    restoredRef.current = true;

    watchedSecondsRef.current = Math.min(watchedSecondsRef.current, duration);

    // Completed lessons should start from the beginning
    // so the learner can rewatch them.

    if (completedRef.current) return;

    const savedPosition = Math.min(
      watchedSecondsRef.current,
      Math.max(duration - 0.5, 0),
    );

    if (savedPosition > 0) {
      try {
        player.currentTime = savedPosition;
      } catch (error) {
        console.error("Unable to restore video position:", error);
      }
    }
  };

  // Record the current playback position.

  const resetSample = () => {
    const player = playerRef.current;

    if (!player || !playingRef.current || player.seeking) {
      lastSampleRef.current = null;
      return;
    }

    const currentTime = Number(player.currentTime);

    if (!Number.isFinite(currentTime)) {
      lastSampleRef.current = null;
      return;
    }

    lastSampleRef.current = {
      position: currentTime,
      time: performance.now(),
    };
  };

  // Track continuous video playback.

  const sampleProgress = () => {
    const player = playerRef.current;

    if (!player || !playingRef.current || player.seeking) {
      return;
    }

    const currentTime = Number(player.currentTime);

    if (!Number.isFinite(currentTime)) return;

    const now = performance.now();

    const previous = lastSampleRef.current;

    if (previous) {
      const elapsedSeconds = (now - previous.time) / 1000;

      const videoChange = currentTime - previous.position;

      const playbackRate = Number(player.playbackRate) || 1;

      // Check whether the change is consistent
      // with normal playback instead of skipping.

      const normalPlayback =
        videoChange > 0 && videoChange <= elapsedSeconds * playbackRate + 0.5;

      // Do not count an unwatched section simply
      // because the learner skipped ahead.

      const continuousPlayback =
        previous.position <= watchedSecondsRef.current + 0.5;

      if (normalPlayback && continuousPlayback) {
        watchedSecondsRef.current = Math.max(
          watchedSecondsRef.current,
          currentTime,
        );
      }
    }

    lastSampleRef.current = {
      position: currentTime,
      time: now,
    };
  };

  // Video starts or resumes playing.

  const handlePlaying = () => {
    setPlaybackError(false);

    restorePosition();

    const firstPlayback = !hasStartedRef.current;

    hasStartedRef.current = true;
    playingRef.current = true;

    resetSample();

    // Record the lesson as being accessed.

    if (firstPlayback) {
      reportProgress("play", true);
    }
  };

  // Video position changes during playback.

  const handleTimeUpdate = () => {
    sampleProgress();

    reportProgress("timeupdate");
  };

  // Video is paused.

  const handlePause = () => {
    sampleProgress();

    playingRef.current = false;
    lastSampleRef.current = null;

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
    playingRef.current = false;
    lastSampleRef.current = null;
  };

  // Video playback has reached the end.

  const handleEnded = () => {
    sampleProgress();

    const duration = Number(playerRef.current?.duration);

    // Allow a small margin for differences in
    // playback event timing.

    const watchedTillEnd =
      Number.isFinite(duration) &&
      duration > 0 &&
      watchedSecondsRef.current > 0 &&
      watchedSecondsRef.current >= duration - 1;

    if (watchedTillEnd) {
      watchedSecondsRef.current = duration;
      completedRef.current = true;
    }

    playingRef.current = false;
    lastSampleRef.current = null;

    // Send the final progress immediately.

    reportProgress("ended", true);
  };

  // Save the latest sampled progress when
  // the video modal closes.

  useEffect(() => {
    return () => {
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
