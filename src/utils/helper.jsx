import { useQuery } from "@tanstack/react-query";
import { getUnauthenticatedPublishedCourses } from "../services/queries";

import NavCodeTagIcon from "../components/shared-components/icons/NavCodeTagIcon";
import NavGameControlIcon from "../components/shared-components/icons/NavGameControlIcon";
import NavRobotIcon from "../components/shared-components/icons/NavRobotIcon";

export const useDynamicCourseNav = () => {
  const allowedCourses = ["coding", "robotics", "game development"];
  const order = ["coding", "game", "robot"];

  const { data: courses, isLoading } = useQuery({
    queryKey: ["courses"],
    queryFn: getUnauthenticatedPublishedCourses,
  });

  const getIcon = (title) => {
    if (title.toLowerCase().includes("coding")) return NavCodeTagIcon;
    if (title.toLowerCase().includes("game")) return NavGameControlIcon;
    if (title.toLowerCase().includes("robot")) return NavRobotIcon;
    return NavCodeTagIcon;
  };

  const courseDropdown =
    courses
      ?.filter((course) =>
        allowedCourses.some((name) =>
          course.title.toLowerCase().includes(name),
        ),
      )
      .map((course) => ({
        title: course.title,
        url: `/course/${course.slug}`,
        icon: getIcon(course.title),
      }))
      .sort((a, b) => {
        const aIndex = order.findIndex((keyword) =>
          a.title.toLowerCase().includes(keyword),
        );
        const bIndex = order.findIndex((keyword) =>
          b.title.toLowerCase().includes(keyword),
        );
        return aIndex - bIndex;
      }) || [];

  const coursesLinks = courseDropdown.map((course) => ({
    url: course.url,
    title: course.title,
  }));

  return { courseDropdown, isLoading, coursesLinks };
};

export const monthToNumber = (month) => {
  switch (month.toLowerCase()) {
    case "january":
      return 0;
    case "february":
      return 1;
    case "march":
      return 2;
    case "april":
      return 3;
    case "may":
      return 4;
    case "june":
      return 5;
    case "july":
      return 6;
    case "august":
      return 7;
    case "september":
      return 8;
    case "october":
      return 9;
    case "november":
      return 10;
    case "december":
      return 11;
    default:
      return -1;
  }
};
