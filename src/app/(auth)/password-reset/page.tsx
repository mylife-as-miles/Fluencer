"use client";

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

const FormSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address." }),
});

const PasswordResetPage = () => {
  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      email: "",
    },
    mode: "onChange",
  });

  const onSubmit = async (values: z.infer<typeof FormSchema>) => {
    try {
      const response = await api.post("/api/auth/password-reset/request/", {
        email: values.email,
      });

      if (response.status === 200) {
        toast.success(
          response.data.message || "Password reset link sent to your email."
        );
        form.reset();
      } else {
        toast.error(
          response.data.error || "Failed to send reset link. Please try again."
        );
      }
    } catch (error) {
      if (error instanceof AxiosError) {
        toast.error(
          error.response?.data?.error ||
            "Failed to send reset link. Please try again."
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
          Forgot Your Password?
        </h2>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input placeholder="your@email.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button
              type="submit"
              className="font-bold text-xl bg-gradient-to-tr from-brand-accent-blue via-brand-button-start to-brand-button-end py-7 w-full hover:scale-105 transition-all ease-in-out"
            >
              Send Reset Link
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
};

export default PasswordResetPage;
