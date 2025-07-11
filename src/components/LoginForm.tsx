import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import api from "@/lib/api";
import useAuthStore from "@/lib/authStore";
import Cookies from "js-cookie";
import { toast } from "sonner";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import useCreditStore from "@/lib/creditStore";

const loginSchema = z.object({
  email: z.string().email(),
  password: z
    .string()
    .min(8, { message: "Password must be at least 8 characters long" }),
});

interface ApiErrorResponse {
  response?: {
    data?: {
      error?: string;
    };
  };
}

type LoginInput = z.infer<typeof loginSchema>;

export default function LoginForm() {
  const router = useRouter();
  const setAccessToken = useAuthStore((state) => state.setAccessToken);
  const fetchCredits = useCreditStore((state) => state.fetchCredits);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    mode: "onChange",
  });

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const onSubmit: SubmitHandler<LoginInput> = async (data) => {
    setIsLoading(true);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      const response = await api.post("/api/auth/login/", data);
      // Updated to use new response structure
      const { access, refresh, expires_in } = response.data.tokens;
      const csrf_token = response.data.csrf_token;
      setAccessToken(access);
      const successMsg = "Login successful! Redirecting...";
      setSuccessMessage(successMsg);
      toast.success(successMsg);

      console.log("expires_in from server (seconds):", expires_in);
      const now = Date.now();
      console.log("Date.now() (milliseconds):", now);
      const expiryTimestamp = now + expires_in * 1000;
      console.log(
        "Calculated expiry timestamp (milliseconds):",
        expiryTimestamp
      );
      const cookieExpiryDate = new Date(expiryTimestamp);
      console.log("Cookie expiry date object:", cookieExpiryDate);
      console.log(
        "Value for access_token_expiry cookie:",
        expiryTimestamp.toString()
      );

      Cookies.set("access_token", access, { expires: cookieExpiryDate });
      Cookies.set("access_token_expiry", expiryTimestamp.toString(), {
        expires: cookieExpiryDate,
      });

      Cookies.set("refresh_token", refresh, { expires: 7 }); // adjust as needed
      Cookies.set("csrf_token", csrf_token, { expires: 7 });

      await fetchCredits();
      router.push("/");
    } catch (error: unknown) {
      const apiError = error as ApiErrorResponse;
      if (apiError?.response?.data?.error) {
        const msg = apiError.response.data.error;
        setErrorMessage(msg);
        toast.error(msg);
      } else {
        setErrorMessage("An unexpected error occurred.");
        toast.error("An unexpected error occurred.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-4 text-white"
      method="POST"
    >
      <div>
        <Label htmlFor="email">Email</Label>
        <Input
          type="email"
          id="email"
          autoComplete="email"
          {...register("email")}
        />
        {errors.email && (
          <p className="text-red-500 mt-1">{errors.email.message}</p>
        )}
      </div>
      <div>
        <Label htmlFor="password">Password</Label>
        <div className="relative">
          <Input
            type={showPassword ? "text" : "password"}
            id="password"
            autoComplete="current-password"
            {...register("password")}
          />
          <button
            type="button"
            className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer text-gray-400 hover:text-gray-300"
            onClick={togglePasswordVisibility}
          >
            {showPassword ? <FaEyeSlash size={20} /> : <FaEye size={20} />}
          </button>
        </div>
        {errors.password && (
          <p className="text-red-500 mt-1">{errors.password.message}</p>
        )}
      </div>
      <div className="w-full flex flex-col">
        {errorMessage && <p className="text-red-500">{errorMessage}</p>}
        {successMessage && <p className="text-green-500">{successMessage}</p>}

        <a
          href="/password-reset"
          className="text-indigo-600 hover:text-indigo-500 self-end"
        >
          Forgot Password?
        </a>
      </div>

      <Button
        type="submit"
        disabled={isLoading}
        className="text-white font-bold text-xl bg-gradient-to-r from-brand-accent-blue via-brand-button-start to-brand-button-end py-7 w-full hover:scale-105 transition-all ease-in-out"
      >
        {isLoading ? "Logging in..." : "Login"}
      </Button>
    </form>
  );
}
