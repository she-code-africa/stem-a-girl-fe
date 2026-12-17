import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import SignOut from "../../icons/SignOut";
import ArrowLeft from "../../icons/ArrowLeft";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  logoutUser,
  changeAvatar as updateUserAvatar,
} from "../../../../services/mutations";
import { FaAngleDown } from "react-icons/fa6";

const menuItems = [
  {
    title: "courses",
    path: "/courses",
  },
  {
    title: "view certificates",
    path: "/certificates",
  },
  {
    title: "change password",
    path: "/change-password",
  },
];

const AvatarLoader = () => {
  return (
    <span className="absolute inset-0 bg-white/70 rounded-full flex items-center justify-center">
      <span className="w-5 h-5 border-[3px] border-[#FDC0E3] border-t-primaryPink rounded-full animate-spin" />
    </span>
  );
};

const ProfileDropdown = ({ avatar, avatars, user, slug }) => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const [openDropdown, setOpendropdown] = useState(false);
  const [changeAvatar, setChangeAvatar] = useState(false);

  const wrapperRef = useRef(null);

  // Use the user's saved avatar or the default avatar
  // const currentAvatar = user?.avatar || avatar;
  const currentAvatar = user?.avatar
    ? `${user.avatar}?v=${Date.now()}`
    : avatar;

  // LOGOUT MUTATION
  const { mutate: logOut, isPending } = useMutation({
    mutationFn: logoutUser,

    onSuccess: async () => {
      localStorage.removeItem("accessToken");

      await queryClient.cancelQueries({
        queryKey: ["me"],
      });

      queryClient.setQueryData(["me"], null);

      navigate("/sign-in", {
        replace: true,
        state: {
          slug,
        },
      });
    },
  });

  // CHANGE AVATAR MUTATION
  const {
    mutate: changeUserAvatar,
    isPending: loading,
    variables,
    error: avatarError,
    reset: resetAvatarMutation,
  } = useMutation({
    mutationFn: async ({ item, userId }) => {
      // Retrieve the selected image
      const response = await fetch(item);

      if (!response.ok) {
        throw new Error("Unable to load the selected avatar.");
      }

      // Convert the image into binary data
      const blob = await response.blob();

      // Get the image extension
      const extension = blob.type.split("/")[1] || "png";

      // Create an image file
      const file = new File([blob], `avatar.${extension}`, {
        type: blob.type,
      });

      // Create the multipart form data
      const payload = new FormData();

      payload.append("avatar", file);

      // Send the avatar file and user ID
      return updateUserAvatar(payload, userId);
    },

    onSuccess: async (updatedUser, variables) => {
      // Cancel any ongoing user profile requests
      await queryClient.cancelQueries({
        queryKey: ["me"],
      });

      // Update the cached user profile
      if (updatedUser?.avatar) {
        queryClient.setQueryData(["me"], (oldData) => {
          if (!oldData?.user) return oldData;

          const cachedUserId = oldData.user.id || oldData.user._id;

          if (cachedUserId !== variables.userId) {
            return oldData;
          }

          return {
            ...oldData,
            user: {
              ...oldData.user,
              avatar: updatedUser.avatar,
            },
          };
        });
      }

      // Retrieve the latest user profile from the backend
      await queryClient.invalidateQueries({
        queryKey: ["me"],
      });
    },

    retry: false,
  });

  const handleChangeUserAvatar = (item) => {
    const userId = user?.id || user?._id;

    if (!userId || loading || isPending) return;

    changeUserAvatar({
      item,
      userId,
    });
  };

  const closeDropdown = () => {
    setChangeAvatar(false);
    setOpendropdown(false);
  };

  const handleToggleDropdown = () => {
    setChangeAvatar(false);
    setOpendropdown((prev) => !prev);
  };

  // Close on outside click or Escape
  useEffect(() => {
    if (!openDropdown) return;

    const handlePointerDown = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setChangeAvatar(false);
        setOpendropdown(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setChangeAvatar(false);
        setOpendropdown(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);

      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openDropdown]);

  if (!user) return null;

  return (
    <section className="w-full ">
      <div
        ref={wrapperRef}
        className="relative w-full flex items-center justify-end"
      >
        <article className="w-full font-figtree flex justify-end items-center gap-[10px]">
          <p className="text-lg sm:text-xl md:text-2xl text-[#FEFEFE] font-medium">
            Hello, {user.username}
          </p>

          <button
            type="button"
            className="relative flex items-center gap-2 shrink-0  cursor-pointer"
            onClick={handleToggleDropdown}
            aria-label="Open profile menu"
            aria-expanded={openDropdown}
            aria-busy={loading}
          >
            <span className="block h-[50px] w-[50px] ">
              <img
                src={currentAvatar}
                alt="User Avatar"
                className="w-full h-full object-cover"
              />
            </span>

            <FaAngleDown
              className={`text-white text-2xl transition-all duration-300 ${openDropdown ? "-rotate-180" : "rotate-0"}`}
            />

            {loading && <AvatarLoader />}
          </button>
        </article>

        {/* DROPDOWN */}

        {openDropdown && (
          <section className="w-full max-w-[301.25px] absolute right-0 top-full mt-3 font-figtree">
            <div className="w-full bg-white rounded-[15px] py-[15px] overflow-hidden px-4 sm:px-[18px]">
              <article className="w-full flex items-center justify-between gap-[45px] ">
                <div className="w-full max-w-[168px] min-w-0 flex flex-col gap-y-[0.5px] ">
                  <p
                    title={user.name}
                    className="truncate text-base sm:text-lg text-black font-medium capitalize"
                  >
                    {user.name}
                  </p>

                  <p
                    title={user.email}
                    className="truncate text-[#898A8D] text-base sm:text-lg font-light"
                  >
                    {user.email}
                  </p>
                </div>

                <figure
                  className="relative h-12 w-12 shrink-0 sm:h-[50px] sm:w-[50px] rounded-full overflow-hidden"
                  aria-busy={loading}
                >
                  <img
                    src={currentAvatar}
                    alt="User Avatar"
                    className="w-full h-full object-cover"
                  />

                  {loading && <AvatarLoader />}
                </figure>
              </article>

              <span
                className={`block h-px w-full max-w-[225px] bg-[#F3F3F3] mt-[14.25px] ${
                  changeAvatar ? "mx-auto" : ""
                }`}
              ></span>

              {changeAvatar ? (
                <>
                  <p className="w-full mt-[14.25px] text-center text-base sm:text-lg font-medium text-black">
                    Choose your avatar
                  </p>

                  <div className="w-fit mx-auto mt-[11.64px] grid grid-cols-5 gap-y-[6.85px] gap-x-[16.53px]">
                    {avatars.map((item, i) => {
                      const isAvatarLoading =
                        loading && variables?.item === item;

                      const isSelected = item === currentAvatar;

                      return (
                        <button
                          type="button"
                          className={`relative w-[34.9px] h-[34.9px] overflow-hidden rounded-full cursor-pointer disabled:cursor-not-allowed ${
                            isSelected ? "ring-2 ring-primaryPink" : ""
                          } ${loading && !isAvatarLoading ? "opacity-50" : ""}`}
                          key={i}
                          onClick={() => handleChangeUserAvatar(item)}
                          disabled={loading || isPending}
                          aria-pressed={isSelected}
                          aria-busy={isAvatarLoading}
                          aria-label={`Select avatar ${i + 1}`}
                        >
                          <img
                            src={item}
                            alt={`Avatar ${i + 1}`}
                            className="w-full h-full object-cover"
                          />

                          {isAvatarLoading && <AvatarLoader />}
                        </button>
                      );
                    })}
                  </div>

                  {/* AVATAR UPDATE ERROR */}
                  {avatarError && (
                    <p
                      role="alert"
                      className="mt-3 text-center text-primaryPink text-sm font-figtree"
                    >
                      {avatarError?.responseText ||
                        avatarError?.response?.data?.message ||
                        avatarError?.message ||
                        "Unable to update your avatar. Please try again."}
                    </p>
                  )}

                  {loading && (
                    <p role="status" className="sr-only">
                      Updating your avatar...
                    </p>
                  )}

                  <div className="w-full flex justify-center items-center mt-[14.25px]">
                    <button
                      type="button"
                      className="w-full max-w-[85.46px] mx-auto flex items-center text-base sm:text-lg text-primaryPink font-medium justify-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                      disabled={loading}
                      onClick={() => {
                        resetAvatarMutation();
                        setChangeAvatar(false);
                      }}
                    >
                      <ArrowLeft />
                      Go back
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="mt-[14.25px] w-full text-left rounded-xl hover:bg-[#F3F3F3] py-[7.5px] px-[8.44px] text-base sm:text-lg font-medium text-black"
                    onClick={() => {
                      if (!loading) {
                        resetAvatarMutation();
                      }

                      setChangeAvatar(true);
                    }}
                  >
                    Change avatar
                  </button>

                  <ul className="w-full mt-[14.25px]">
                    {menuItems.map((items, i) => (
                      <li
                        className="w-full py-[7.5px] mb-[14.25px] px-[8.44px] rounded-xl hover:bg-[#F3F3F3]"
                        key={i}
                      >
                        <Link
                          to={items.path}
                          onClick={closeDropdown}
                          className="block text-base sm:text-lg font-medium text-black capitalize"
                        >
                          {items.title}
                        </Link>
                      </li>
                    ))}
                  </ul>

                  <span className="block h-px w-full max-w-[225px] bg-[#F3F3F3] mb-[14.25px]"></span>

                  <button
                    type="button"
                    onClick={() => logOut()}
                    disabled={isPending || loading}
                    className="mt-[14.25px] w-full flex items-center gap-[7.5px] rounded-xl hover:bg-[#F3F3F3] py-[7.5px] px-[8.44px] text-base sm:text-lg font-medium text-black disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <SignOut />
                    {isPending ? "Signing Out..." : "Sign Out"}
                  </button>
                </>
              )}
            </div>
          </section>
        )}
      </div>
    </section>
  );
};

export default ProfileDropdown;
