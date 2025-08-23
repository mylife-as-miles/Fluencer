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
}

export default function RegisterForm({ showAppsumoCode = false }: RegisterFormProps) {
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
        // Send under a backend-friendly key (snake_case)
        payload["appsumo_code"] = data.appsumoCode;
      }
      const response = await api.post("/api/auth/register/", payload);
      setSuccessMessage(
        "Registration successful! Please check your email for a verification link. Check your spam folder if you do not see it."
      );
      toast.success(response.data.message);
      router.push("/login");
    } catch (error: unknown) {
      if (typeof error === "object" && error !== null) {
        const errorObject = error as {
          response?: { data?: { error?: string } };
        };

        if (errorObject.response?.data?.error) {
          setErrorMessage(errorObject.response.data.error);
        }
      }
      toast.error(errorMessage);

      if (errorMessage === "Email already exists") {
        router.push("/login");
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
          <Input
            type="text"
            id="appsumoCode"
            {...register("appsumoCode")}
          />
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
