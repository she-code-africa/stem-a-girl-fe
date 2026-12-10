import { Country } from "country-state-city";
import registerImg from "../../../assets/images/registerBg.png";
import ArrowLeft from "../../shared-components/icons/ArrowLeft";
import CustomSelect from "../../shared-components/inputs/CustomSelect";
import AccountOnboarding from "./AccountOnboarding";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const START_YEAR = 1950;
const CURRENT_YEAR = new Date().getFullYear();

const YEARS = Array.from({ length: CURRENT_YEAR - START_YEAR + 1 }, (_, i) =>
  String(CURRENT_YEAR - i),
);

const COUNTRIES = Country.getAllCountries().map((country) => country.name);

const RegisterStepOne = ({
  steps,
  setSteps,
  next,
  isAdult,
  handleRegisterUser,
  isPending,
  form,
}) => {
  const {
    watch,
    setValue,
    formState: { errors },
  } = form;

  const [country, month, year] = watch(["country", "month", "year"]);

  const handleSelectChange = (field) => (value) => {
    setValue(field, value, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    });
  };

  const isDisabled = !country || !month || !year;

  const handleNext = async (e) => {
    e.preventDefault();
    await next();
  };

  return (
    <section className="w-full bg-[#FDF2F8]">
      <div className="min-h-screen w-full flex">
        <section className="w-full bg-white min-h-screen flex items-center justify-center">
          {steps === 1 && (
            <div className="w-[90%] sm:w-full max-w-[448px] mx-auto">
              <button
                type="button"
                className="flex font-medium font-figtree text-primaryPink w-full max-w-[86px] gap-1 items-center justify-center cursor-pointer"
                onClick={() => setSteps(0)}
              >
                <ArrowLeft />
                Go back
              </button>

              <h3 className="mt-[30px] font-figtree text-black font-extrabold text-2xl sm:text-[32px] md:text-[36px]">
                Ready to learn?
              </h3>

              <form className="mt-12 w-full" onSubmit={handleNext}>
                <div className="w-full space-y-3">
                  <div>
                    <CustomSelect
                      name="country"
                      label="Country"
                      placeholder="Select Country"
                      options={COUNTRIES}
                      isSearch={true}
                      searchPlaceholder="Search for country"
                      value={country}
                      onChange={handleSelectChange("country")}
                    />

                    {errors.country && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.country.message}
                      </p>
                    )}
                  </div>

                  <section className="w-full">
                    <p className="capitalize text-[#211F1F] text-base font-figtree">
                      Age
                    </p>

                    <div className="w-full grid sm:grid-cols-2 gap-3">
                      <div>
                        <CustomSelect
                          name="month"
                          label=""
                          placeholder="Month"
                          options={MONTHS}
                          value={month}
                          onChange={handleSelectChange("month")}
                        />

                        {errors.month && (
                          <p className="text-red-500 text-sm mt-1">
                            {errors.month.message}
                          </p>
                        )}
                      </div>

                      <div>
                        <CustomSelect
                          name="year"
                          label=""
                          placeholder="Year"
                          options={YEARS}
                          value={year}
                          onChange={handleSelectChange("year")}
                        />

                        {errors.year && (
                          <p className="text-red-500 text-sm mt-1">
                            {errors.year.message}
                          </p>
                        )}
                      </div>
                    </div>
                  </section>
                </div>

                <button
                  className="cursor-pointer mt-10 w-full bg-primaryPink hover:bg-primaryBtnHover duration-300 transition-colors rounded-[30px] h-[55px] disabled:bg-[#FDC0E3] disabled:text-[#434343] disabled:cursor-not-allowed text-base text-white font-figtree flex items-center justify-center"
                  type="submit"
                  disabled={isDisabled}
                >
                  Next
                </button>
              </form>

              <p className="mt-4 w-full text-center font-semibold text-base font-figtree text-[#333333]">
                Already have an account?{" "}
                <a href="/sign-in" className="text-primaryPink">
                  Sign in
                </a>
              </p>
            </div>
          )}

          {/* {steps === 2 && isAdult && (
            <div className="w-[90%] sm:w-full max-w-[448px] mx-auto">
              <AdultOnboarding
                goBack={() => setSteps(1)}
                isPending={isPending}
                handleRegisterAdult={handleRegisterAdult}
                handleSubmit={handleSubmit}
                register={register}
                errors={errors}
                watch={watch}
                trigger={trigger}
              />
            </div>
          )}

          {steps === 2 && !isAdult && (
            <div className="w-[90%] sm:w-full max-w-[455px] mx-auto">
              <UnderAgeOnboarding
                formValues={underAgeFormValues}
                setFormValues={setUnderAgeFormValues}
                goBack={() => setSteps(1)}
              />
            </div>
          )} */}

          {steps === 2 && (
            <div className="w-[90%] sm:w-full max-w-[448px] mx-auto">
              <AccountOnboarding
                isAdult={isAdult}
                goBack={() => setSteps(1)}
                isPending={isPending}
                handleRegisterUser={handleRegisterUser}
                form={form}
              />
            </div>
          )}
        </section>

        <section className="w-full h-full hidden xl:block">
          <img
            src={registerImg}
            className="w-full h-full object-cover"
            alt="Register"
          />
        </section>
      </div>
    </section>
  );
};

export default RegisterStepOne;
