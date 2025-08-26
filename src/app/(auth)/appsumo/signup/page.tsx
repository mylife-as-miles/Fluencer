"use client";

import Image from "next/image";
import RegisterForm from "@/components/RegisterForm";

// AppSumo-specific signup page at /appsumo/signup
const AppSumoSignupPage = () => {
  return (
    <div>
      <div className="flex min-h-fit flex-1 flex-col justify-center px-6 py-12 lg:px-8 bg-gradient-to-tr from-blue-950/60 via-brand-background to-blue-950/60 h-screen overflow-hidden">
        <div className="mx-auto w-full max-w-sm">
          <Image
            width={200}
            height={150}
            alt="Fluencer Logo"
            src="/images/logo.webp"
            className="mx-auto w-auto"
          />
          <h2 className="text-center text-3xl/9 font-bold tracking-tight text-gray-200">
            Create your account
          </h2>
          <p className="text-center text-sm text-gray-400 mt-1">
            AppSumo exclusive signup page
          </p>
        </div>

        <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-sm text-white">
          <RegisterForm showAppsumoCode submitUrl="/api/subscriptions/appsumo/signup/" />

          <p className="mt-10 text-center text-sm/6 text-gray-500">
            Already have an account?{" "}
            <a
              href="/login"
              className="font-semibold text-indigo-600 hover:text-indigo-500"
            >
              Login
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default AppSumoSignupPage;
