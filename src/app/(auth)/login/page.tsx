"use client";

import Image from "next/image";
import LoginForm from "@/components/LoginForm";

const LoginPage = () => {
  return (
    <div>
      <div className="flex flex-1 flex-col justify-center px-6 py-12 lg:px-8 bg-gradient-to-tr from-blue-950/60 via-brand-background to-blue-950/60 h-screen min-h-fit">
        <div className="mx-auto w-full max-w-sm">
          <Image
            width={200}
            height={150}
            alt="Fluencer Logo"
            src="/images/logo.webp"
            className="mx-auto w-auto"
          />
          <h2 className="text-center text-3xl/9 font-bold tracking-tight text-gray-200">
            Login to your account
          </h2>
        </div>

        <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-sm text-white">
          <LoginForm />

          <p className="mt-10 text-center text-sm/6 text-gray-500">
            Not a member?{" "}
            <a
              href="/sign-up"
              className="font-semibold text-indigo-600 hover:text-indigo-500"
            >
              Sign up
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
