import { useEffect } from "react";
import { Link } from "react-router-dom";
import { GlobalLayout } from "../../components";

const NotFoundPage = () => {
  useEffect(() => {
    const previousTitle = document.title;

    document.title = "Page Not Found | STEM-A-Girl";

    return () => {
      document.title = previousTitle;
    };
  }, []);

  return (
    <GlobalLayout>
      <div className="w-full min-h-screen bg-[#FDF2F8] py-20 flex items-center justify-center">
        <div className="w-[90%] xl:w-full max-w-[650px] mx-auto bg-white rounded-[23.94px] px-6 py-[27px] sm:py-[54px] lg:py-[67.03px]">
          <div className="w-full max-w-[536.2px] mx-auto">
            {/* 404 illustration */}

            <div
              className="w-full max-w-[360px] mx-auto text-primaryPink"
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 340 148"
                xmlns="http://www.w3.org/2000/svg"
                className="w-full h-auto block"
              >
                <g
                  fill="currentColor"
                  fontSize="126"
                  fontWeight="800"
                  textAnchor="middle"
                  letterSpacing="-5"
                  className="font-figtree"
                >
                  {/* First 4 */}

                  <text x="77" y="132">
                    4
                  </text>

                  {/* Zero that has gone off course */}

                  <text x="170" y="111" transform="rotate(-16 170 72)">
                    0
                  </text>

                  {/* Last 4 */}

                  <text x="263" y="132">
                    4
                  </text>
                </g>
              </svg>
            </div>

            {/* Heading */}

            <h1 className="mt-5 font-extrabold font-figtree text-2xl sm:text-[32px] md:text-[40px] text-black text-center leading-tight">
              <span className="sr-only">404 — Page not found.</span>A little off
              course.
            </h1>

            {/* Description */}

            <p className="text-center mt-4 w-full max-w-[448px] mx-auto text-lg sm:text-xl font-medium font-figtree text-[#333333] leading-relaxed">
              We couldn’t find the page you were looking for. It may have moved,
              or the link may no longer work. Let’s get you back to learning.
            </p>

            {/* Redirect buttons */}

            <div className="mt-[38.3px] mx-auto w-full max-w-[448px] space-y-4">
              <Link
                to="/courses"
                replace
                className="cursor-pointer w-full bg-primaryPink hover:bg-primaryBtnHover duration-300 transition-colors rounded-[30px] h-[55px] text-base text-white font-figtree flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primaryPink focus-visible:ring-offset-4"
              >
                Explore courses
              </Link>

              <Link
                to="/"
                replace
                className="cursor-pointer w-full bg-white border border-primaryPink text-primaryPink hover:bg-primaryBtnHover hover:text-white duration-300 transition-colors rounded-[30px] h-[55px] text-base font-figtree flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primaryPink focus-visible:ring-offset-4"
              >
                Go to homepage
              </Link>
            </div>
          </div>
        </div>
      </div>
    </GlobalLayout>
  );
};

export default NotFoundPage;
