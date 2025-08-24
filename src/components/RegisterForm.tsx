import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import api from "@/lib/api";
import { toast } from "sonner";
import { FaEye, FaEyeSlash } from "react-icons/fa";

const registerSchema = z
  .object({
    email: z.string().email(),
    password: z
      .string()
      .min(8, { message: "Password must be at least 8 characters long" })
      .refine((value) => /[A-Z]/.test(value), {
        message: "Password must contain at least one uppercase letter",
      })
      .refine((value) => /[^\w\s]/.test(value), {
        message: "Password must contain at least one special character",
      }),
    confirmPassword: z.string().min(8, {
      message: "Confirm password must be at least 8 characters long",
    }),
    // Optional AppSumo code when used on /appsumo/signup
    appsumoCode: z.string().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type RegisterInput = z.infer<typeof registerSchema>;

interface RegisterFormProps {
  showAppsumoCode?: boolean;
  submitUrl?: string;
}

export default function RegisterForm({
  showAppsumoCode = false,
  submitUrl = "/api/auth/register/",
}: RegisterFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    mode: "onChange",
  });

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const router = useRouter();

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };
  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  const onSubmit: SubmitHandler<RegisterInput> = async (data) => {
    setIsLoading(true);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      const payload: Record<string, unknown> = {
        email: data.email,
        password: data.password,
        confirmPassword: data.confirmPassword,
      };
      if (showAppsumoCode && data.appsumoCode) {
        payload["appsumo_code"] = data.appsumoCode;
        // Some APIs expect `code` as well — include if backend needs it
        payload["code"] = data.appsumoCode;
      }

      const response = await api.post(submitUrl, payload);

      // AppSumo endpoint returns 201 with tokens (access, refresh) — handle it
      if (response.status === 201) {
        const { access, refresh, message } = response.data || {};
        if (access) {
          // Persist tokens similarly to login flow
          // Set minimal cookies for client-side flows; server should set Secure HttpOnly cookies
          try {
            // eslint-disable-next-line @typescript-eslint/no-var-requires
            const Cookies = require("js-cookie");
            Cookies.set("access_token", access, { expires: 7 });
            if (refresh) Cookies.set("refresh_token", refresh, { expires: 7 });
          } catch {
            // ignore cookie set errors in server-side rendering contexts
          }
        }

        setSuccessMessage(message || "Registration successful!");
        toast.success(message || "Registration successful!");
        // Decide whether to auto-redirect to app or login; default to home
        router.push("/");
      } else {
        // Fallback for non-201 success (e.g., 200)
        setSuccessMessage(
          "Registration successful! Please check your email for verification."
        );
        toast.success(response.data?.message || "Registration successful!");
        router.push("/login");
      }
    } catch (error: unknown) {
      // Axios error handling
      if (typeof error === "object" && error !== null) {
        const err = error as { response?: { status?: number; data?: any } };
        const status = err.response?.status;
        if (status === 409) {
          setErrorMessage("Conflict: email or code already used.");
          toast.error("Conflict: email or code already used.");
        } else if (status === 400) {
          setErrorMessage(
            err.response?.data?.error || "Validation failed. Check your input."
          );
          toast.error(err.response?.data?.error || "Validation failed.");
        } else if (err.response?.data?.error) {
          setErrorMessage(err.response.data.error);
          toast.error(err.response.data.error);
        } else {
          setErrorMessage("An unexpected error occurred.");
          toast.error("An unexpected error occurred.");
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-4 text-white bg-transparent"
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
            autoComplete="new-password"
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
      <div>
        <Label htmlFor="confirmPassword">Confirm Password</Label>
        <div className="relative">
          <Input
            type={showConfirmPassword ? "text" : "password"}
            id="confirmPassword"
            autoComplete="new-password"
            {...register("confirmPassword")}
          />
          <button
            type="button"
            className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer text-gray-400 hover:text-gray-300"
            onClick={toggleConfirmPasswordVisibility}
          >
            {showConfirmPassword ? (
              <FaEyeSlash size={20} />
            ) : (
              <FaEye size={20} />
            )}
          </button>
        </div>
        {errors.confirmPassword && (
          <p className="text-red-500 mt-1">{errors.confirmPassword.message}</p>
        )}
      </div>
      {showAppsumoCode && (
        <div>
          <Label htmlFor="appsumoCode">AppSumo Code</Label>
          <Input type="text" id="appsumoCode" {...register("appsumoCode")} />
          {errors.appsumoCode && (
            <p className="text-red-500 mt-1">{errors.appsumoCode.message}</p>
          )}
        </div>
      )}
      {errorMessage && <p className="text-red-500">{errorMessage}</p>}
      {successMessage && <p className="text-green-500">{successMessage}</p>}
      <Button
        type="submit"
        disabled={isLoading}
        className="text-white font-bold text-xl bg-gradient-to-r from-brand-accent-blue via-brand-button-start to-brand-button-end py-7 w-full hover:scale-105 transition-all ease-in-out"
      >
        {isLoading ? "Signing up..." : "Sign Up"}
      </Button>
    </form>
  );
}
