"use client";

import { useEffect, useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import api from "@/lib/api";
import { AxiosError } from "axios";
import { useRouter, useParams } from "next/navigation";

const FormSchema = z
  .object({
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
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

const ResetPasswordPage = () => {
  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
    mode: "onChange",
  });

  const router = useRouter();
  const params = useParams();
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    if (params?.token) {
      if (Array.isArray(params.token)) {
        setToken(params.token[0]);
      } else {
        setToken(params.token); 
      }
    } else {
      setToken(null);
    }
  }, [params]);

  const onSubmit = async (values: z.infer<typeof FormSchema>) => {
    if (!token) {
      toast.error("Invalid reset link.");
      return;
    }

    try {
      const response = await api.post(
        `/api/auth/password-reset/confirm/${token}/`,
        { new_password: values.password }
      );

      if (response.status === 200) {
        toast.success(response.data.message || "Password reset successful!");
        router.push("/login");
      } else {
        toast.error(
          response.data.error || "Failed to reset password. Please try again."
        );
      }
    } catch (error) {
      if (error instanceof AxiosError) {
        toast.error(
          error.response?.data?.error ||
            "Failed to reset password. Please try again."
        );
      } else if (error instanceof Error) {
        toast.error("An unexpected error occurred: " + error.message);
      } else {
        toast.error("An unexpected error occurred. Please try again later.");
      }
    }
  };

  return (
    <div className="w-full h-screen min-h-fit flex flex-col items-center justify-center bg-gradient-to-tr from-blue-950/60 via-brand-background to-blue-950/60 text-white">
      <div className="mx-auto w-full max-w-sm">
        <Image
          width={200}
          height={150}
          alt="Fluencer Logo"
          src="/images/logo.webp"
          className="mx-auto w-auto"
        />
      </div>
      <div className="max-w-md w-full p-6 bg-transparent rounded-md shadow-md border border-brand-border">
        <h2 className="text-2xl font-semibold mb-4 text-center">
          Reset Your Password
        </h2>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>New Password</FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      placeholder="New password"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Confirm Password</FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      placeholder="Confirm new password"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button
              type="submit"
              className="font-bold text-xl bg-gradient-to-tr from-brand-accent-blue via-brand-button-start to-brand-button-end py-7 w-full hover:scale-105 transition-all ease-in-out"
            >
              Reset Password
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
};

export default ResetPasswordPage;