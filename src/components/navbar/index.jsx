import { Link, useLocation, matchPath } from "react-router-dom";
import { FaBars } from "react-icons/fa6";
import { FaTimes } from "react-icons/fa";
import { useRef, useState, useEffect } from "react";

import sagLogo from "../../assets/images/new-logo/SAG-new-logo.png";
import MenuLinks from "./MenuLinks";
import { useDynamicCourseNav } from "../../utils/helper";

const whitelistedUrls = [
  "/",
  "/courses",
  "/course/*",
  "/outreach",
  "/contact-us",
];

const NavigationBar = ({ user, loadingUserInfo }) => {
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [showDropdown, setShowDropdown] = useState(null);

  const { pathname } = useLocation();

  const { courseDropdown, isLoading } = useDynamicCourseNav();

  const navRef = useRef(null);

  // Check if the current route is whitelisted
  const isWhitelistedRoute = whitelistedUrls.some((route) =>
    matchPath({ path: route, end: true }, pathname),
  );

  // Only guests on whitelisted routes can see the menu
  const showMenu = !loadingUserInfo && !user && isWhitelistedRoute;

  const navigationMenu = [
    {
      pathname: "Courses",
      path: "/courses",
      isDropdown: true,
      dropdownMenu: isLoading ? [] : courseDropdown,
    },
    {
      pathname: "STEM Club",
      path: "/stem-clubs",
      isDropdown: false,
      dropdownMenu: [],
    },
    {
      pathname: "Outreach",
      path: "/outreach",
      isDropdown: false,
      dropdownMenu: [],
    },
    {
      pathname: "Contact us",
      path: "/contact-us",
      isDropdown: false,
      dropdownMenu: [],
    },
  ];

  // Close dropdown when clicking outside the navigation
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setShowDropdown(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Close mobile navigation and dropdown when the route changes
  useEffect(() => {
    setIsNavOpen(false);
    setShowDropdown(null);
  }, [pathname, showMenu]);

  return (
    <nav
      ref={navRef}
      className="sticky top-0 bg-white py-5 text-sealBrown font-mulish z-[20] font-figtree"
    >
      <section className="w-[90%] max-w-[1280px] mx-auto flex gap-8 items-center">
        <div className="flex justify-between w-full lg:w-fit">
          <Link to="/" className="w-full max-w-[110px] h-[110px] block">
            <img
              src={sagLogo}
              alt="Stem-a-girl-logo"
              className="w-full h-full object-contain"
            />
          </Link>

          {/* Mobile navigation toggle */}
          {showMenu && (
            <div className="lg:hidden">
              <button
                type="button"
                aria-label={isNavOpen ? "Close navigation" : "Open navigation"}
                aria-expanded={isNavOpen}
                className="w-full h-full text-2xl transition-all"
                onClick={() => setIsNavOpen((prev) => !prev)}
              >
                {isNavOpen ? <FaTimes /> : <FaBars />}
              </button>
            </div>
          )}
        </div>

        {/* Navigation menu */}
        {showMenu && (
          <div
            className={`bg-white menu-items w-full min-h-[90vh] lg:min-h-[unset] lg:flex lg:items-center lg:justify-between ${
              isNavOpen ? "open-nav" : ""
            }`}
          >
            <ul className="w-[90%] max-w-[1280px] gap-6 mx-auto lg:mx-0 lg:max-w-full flex flex-col lg:flex-row lg:gap-10 lg:w-full justify-center lg:justify-end py-10 lg:py-0">
              {navigationMenu.map((menu, i) => (
                <MenuLinks
                  key={menu.path}
                  menuItem={menu}
                  isOpen={showDropdown === i}
                  onToggle={() =>
                    setShowDropdown((prev) => (prev === i ? null : i))
                  }
                  closeDropdown={() => setShowDropdown(null)}
                />
              ))}
            </ul>

            <div className="flex w-[90%] max-w-[1280px] mx-auto lg:ml-[98px] lg:max-w-[200px]">
              <Link
                to="/courses"
                className="text-white capitalize w-full max-w-[165px] h-[55px] rounded-lg flex items-center justify-center bg-primaryPink border-2 border-primaryPink hover:bg-[#5C0335] hover:border-[#5C0335] transition-all font-figtree text-base"
              >
                Start Learning
              </Link>
            </div>
          </div>
        )}
      </section>
    </nav>
  );
};

export default NavigationBar;
