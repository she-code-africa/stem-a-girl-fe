import { Routes, Route, useLocation } from "react-router-dom";
import "./App.css";

import {
  HomePage,
  OutreachPage,
  StemClubs,
  ContactUsPage,
  CodePlaygroundPage,
  Courses,
  CoursePage,
} from "./pages";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { useEffect, Suspense } from "react";

import PageLoader from "./components/loaders/PageLoader";
import CreateAccount from "./pages/create-account";
import VerifyEmail from "./pages/verify-email";
import ConsentPageComponent from "./pages/consent-page";
import SignInPage from "./pages/sign-in";
import ForgotPasswordPage from "./pages/forgot-password";
import NewPasswordPage from "./pages/create-new-password";
import ChangePasswordPage from "./pages/change-password";
import AccountDeactivatedPage from "./pages/account-deactivated";
import Certificates from "./pages/certificates";
import DeclineConsent from "./pages/consent-page/DeclineConsent";
import AccountGuard from "./components/guard/AccountGuard";
import NotFoundPage from "./pages/not-found";

const queryClient = new QueryClient();

function App() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    if (process.env.REACT_APP_NODE_ENV === "production") {
      if (window.location.protocol === "http:") {
        window.location.href =
          `https://${window.location.host}` +
          window.location.pathname +
          window.location.search +
          window.location.hash;
      }
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Account deactivation page */}

          <Route
            path="/account-deactivated"
            element={<AccountDeactivatedPage />}
          />

          {/* Guardian consent routes */}

          <Route path="/approve/:id" element={<ConsentPageComponent />} />

          <Route path="/decline/:id" element={<DeclineConsent />} />

          <Route path="/courses" element={<Courses />} />

          <Route path="/stem-clubs" element={<StemClubs />} />

          <Route path="/contact-us" element={<ContactUsPage />} />

          <Route path="/code-playground" element={<CodePlaygroundPage />} />

          <Route path="*" element={<NotFoundPage />} />

          <Route path="/" element={<HomePage />} />

          <Route path="/outreach" element={<OutreachPage />} />

          <Route path="/register" element={<CreateAccount />} />

          <Route path="/sign-in" element={<SignInPage />} />

          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          <Route path="/verify-email" element={<VerifyEmail />} />

          <Route path="/reset-password/:id" element={<NewPasswordPage />} />

          <Route element={<AccountGuard key={pathname} />}>
            <Route path="/certificates" element={<Certificates />} />

            <Route path="/course/:id" element={<CoursePage />} />

            <Route path="/change-password" element={<ChangePasswordPage />} />
          </Route>
        </Routes>
      </Suspense>

      <ToastContainer />
    </QueryClientProvider>
  );
}

export default App;
