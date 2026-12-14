import { useState } from "react";
import GlobalLayout from "../layouts/GlobalLayout";
import { Link, useNavigate, useLocation } from "react-router-dom";
import singinImg from "../../assets/images/signInBg.png";
import ArrowLeft from "../shared-components/icons/ArrowLeft";
import CustomInput from "../shared-components/inputs/CustomInput";
import CustomPasswordInput from "../shared-components/inputs/CustomPassword";
import { loginUser } from "../../services/mutations";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast, ToastContainer } from "react-toastify";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

const schema = yup
  .object({
    username: yup.string().required("Please enter your username."),
    password: yup.string().required("Please enter your password."),
  })
  .required();

const DEFAULT_VALUES = {
  username: "",
  password: "",
};

const SignIn = () => {
  const location = useLocation();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: DEFAULT_VALUES,
  });

  const [username, password] = watch(["username", "password"]);

  const [error, setError] = useState("");

  const courseSlug =
    location.state?.slug ||
    (() => {
      try {
        return sessionStorage.getItem("selectedCourseSlug");
      } catch {
        return null;
      }
    })();

  const { mutate: loginUserMutation, isPending } = useMutation({
    mutationFn: loginUser,
    onSuccess: async (data) => {
      localStorage.setItem("accessToken", data.token);
      await queryClient.invalidateQueries({ queryKey: ["me"] });
      toast.success("Login successful.", {
        position: "top-right",
      });
      navigate(courseSlug ? `/course/${courseSlug}` : "/courses");
    },
    onError: (error) => {
      setError(error?.response?.data?.message || "Failed to log in user.");
    },
  });

  const isDisabled = !username?.trim() || !password || isPending;

  const onSubmit = (data) => {
    const payload = {
      username: data.username,
      password: data.password,
    };

    loginUserMutation(payload);
  };

  return (
    <>
      <ToastContainer />
      <GlobalLayout>
        <section className="w-full bg-[#FDF2F8]">
          <div className="min-h-screen w-full flex">
            <section className="w-full bg-white min-h-screen flex items-center justify-center ">
              <div className="w-[90%] sm:w-full max-w-[448px] mx-auto">
                <button
                  type="button"
                  className="flex font-medium font-figtree text-primaryPink w-full max-w-[86px] gap-1 items-center justify-center cursor-pointer"
                  onClick={() => navigate(-1)}
                >
                  <ArrowLeft />
                  Go back
                </button>

                <h3 className="mt-[30px] font-figtree text-black font-extrabold text-2xl sm:text-[32px] md:text-[36px]">
                  Welcome back 😉
                </h3>

                <p className="text-[#333333] mt-[10px] text-lg font-medium font-figtree">
                  Log in to continue learning
                </p>

                <form
                  className="mt-12 w-full"
                  onSubmit={handleSubmit(onSubmit)}
                >
                  <div className="w-full space-y-3">
                    <CustomInput
                      name="username"
                      label="Username"
                      type="text"
                      placeholder="Choose a username"
                      register={register}
                      errors={errors.username}
                    />

                    <div className="w-full">
                      <CustomPasswordInput
                        name="password"
                        label="Password"
                        placeholder="Enter your password"
                        register={register}
                        errors={errors.password}
                      />

                      <div className="mt-2 w-full flex justify-end">
                        <Link
                          to="/forgot-password"
                          className="font-figtree text-base font-medium text-primaryPink"
                        >
                          Forgot password?
                        </Link>
                      </div>
                    </div>
                  </div>

                  {error && (
                    <p className="mt-4 text-center text-primaryPink text-sm font-figtree">
                      {error}
                    </p>
                  )}

                  <button
                    className="cursor-pointer mt-10 w-full bg-primaryPink hover:bg-primaryBtnHover duration-300 transition-colors rounded-[30px] h-[55px] disabled:bg-[#FDC0E3] disabled:text-[#434343] disabled:cursor-not-allowed text-base text-white font-figtree flex items-center justify-center"
                    type="submit"
                    disabled={isDisabled}
                  >
                    {isPending ? "Logging in..." : "Log in"}
                  </button>
                </form>

                <p className="mt-4 w-full text-center font-semibold text-base font-figtree text-[#333333]">
                  Age <span className="text-primaryPink">10-21</span> and you
                  don’t have an account?{" "}
                  <a href="/register" className="text-primaryPink">
                    Create an account
                  </a>
                </p>
              </div>
            </section>
            <section className="w-full h-full hidden xl:block">
              <img
                src={singinImg}
                className="w-full h-full object-cover"
                alt="Login"
              />
            </section>
          </div>
        </section>
      </GlobalLayout>
    </>
  );
};

export default SignIn;
