// import React from "react";

// const CourseProgress = ({ progress }) => {
//   return (
//     <>
//       <div className="max-w-[448px] h-3 rounded-full bg-white/20 overflow-hidden">
//         <div
//           className={`bg-white h-full rounded-full`}
//           style={{
//             width: `${progress}%`,
//           }}
//         ></div>
//       </div>

//       <p className="font-inter mt-2 text-sm text-white font-normal">
//         {progress}% Complete
//       </p>
//     </>
//   );
// };

// export default CourseProgress;
import React from "react";

const CourseProgress = ({ progress = 0 }) => {
  const percentage = Math.min(100, Math.max(0, Number(progress) || 0));

  return (
    <>
      <div
        className="max-w-[448px] h-3 rounded-full bg-white/20 overflow-hidden"
        role="progressbar"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Course progress"
      >
        <div
          className="bg-white h-full rounded-full transition-all duration-500"
          style={{
            width: `${percentage}%`,
          }}
        />
      </div>

      <p className="font-inter mt-2 text-sm text-white font-normal">
        {percentage}% Complete
      </p>
    </>
  );
};

export default CourseProgress;