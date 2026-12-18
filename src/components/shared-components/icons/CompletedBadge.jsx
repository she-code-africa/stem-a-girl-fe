const CompletedBadge = () => {
  return (
    <div className="absolute top-0 left-0 z-[1] w-[117.41px] h-[43.59px] px-[10.93px] py-[9.8px] bg-white flex items-center justify-center gap-1">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        className="shrink-0"
        aria-hidden="true"
      >
        <path
          d="M9.426 3.063C10.684 2.354 11.312 2 12 2C12.688 2 13.316 2.354 14.574 3.063L16.324 4.049C17.629 4.784 18.282 5.152 18.641 5.767C19 6.382 19 7.132 19 8.632V10.368C19 11.868 19 12.618 18.64 13.233C18.282 13.848 17.63 14.216 16.324 14.951L14.574 15.937C13.316 16.646 12.688 17 12 17C11.312 17 10.684 16.646 9.426 15.937L7.676 14.951C6.371 14.216 5.718 13.848 5.359 13.233C5 12.618 5 11.868 5 10.368V8.632C5 7.132 5 6.382 5.36 5.767C5.718 5.152 6.37 4.784 7.676 4.049L9.426 3.063Z"
          strokeWidth="1.5"
          strokeLinejoin="round"
          stroke="#094A32"
        />

        <path
          d="M8.99959 10.167C8.99959 10.167 9.74959 10.167 10.4996 11.5C10.4996 11.5 12.8816 8.167 14.9996 7.5M16.8826 15L17.5526 18.21C17.9826 20.272 18.1986 21.303 17.7556 21.792C17.3136 22.281 16.5456 21.861 15.0096 21.02L12.7356 19.775C12.3726 19.577 12.1916 19.477 11.9996 19.477C11.8076 19.477 11.6266 19.577 11.2636 19.775L8.98959 21.02C7.45359 21.86 6.68559 22.281 6.24359 21.792C5.80159 21.303 6.01659 20.272 6.44659 18.21L7.11659 15"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#094A32"
        />
      </svg>

      <span className="font-figtree text-[12px] font-bold text-[#094A32] whitespace-nowrap">
        Completed
      </span>
    </div>
  );
};

export default CompletedBadge;
