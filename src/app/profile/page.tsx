"use client";

import { useState, useEffect, useRef } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { TbMailFilled } from "react-icons/tb";
import { FaUserCircle } from "react-icons/fa";
import UserAvatar from "@/components/UserAvatar";
import LogoutButton from "@/components/LogoutButton";
import DeleteAccountButton from "@/components/DeleteAccountButton";
import useAuthStore from "@/lib/authStore";
import api from "@/lib/api";
import { BiImageAdd } from "react-icons/bi";
import { usePathname, useRouter } from "next/navigation";
import useLoadingStore from "@/lib/loadingStore";

const FormSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.string().email().optional(),
  avatar: z.string().optional(),
});

const Profile = () => {
  const userName = useAuthStore((state) => state.userName);
  const userEmail = useAuthStore((state) => state.userEmail);
  const userAvatar = useAuthStore((state) => state.userAvatar);
  const setUserAvatar = useAuthStore((state) => state.setUserAvatar);
  const setUserName = useAuthStore((state) => state.setUserName);
  const setUserEmail = useAuthStore((state) => state.setUserEmail);
  const { startLoading, stopLoading } = useLoadingStore();

  const [avatarUrl, setAvatarUrl] = useState(userAvatar || "");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const pathname = usePathname();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const initialValues = useRef({
    name: userName ?? "",
    email: userEmail ?? "",
    avatar: userAvatar ?? "",
  });

  useEffect(() => {
    const fetchProfile = async () => {
      startLoading();
      try {
        const response = await api.get("/api/auth/profile/");
        const userData = response.data;
        setUserEmail(userData.email);
        setUserName(userData.name);
        setUserAvatar(userData.avatar);
        setAvatarUrl(userData.avatar);
        initialValues.current = {
          name: userData.name,
          email: userData.email,
          avatar: userData.avatar,
        };
        stopLoading();
        // toast.success("Profile data loaded successfully!");
      } catch (error) {
        stopLoading();
        toast.error("Failed to load profile data.");
        console.info(error);
      }
    };
    fetchProfile();
  }, [
    setUserAvatar,
    setUserEmail,
    setUserName,
    userAvatar,
    stopLoading,
    startLoading,
  ]);

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      name: userName ?? "",
      email: userEmail ?? "",
      avatar: userAvatar ?? "",
    },
  });

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  async function onSubmit(data: z.infer<typeof FormSchema>) {
    startLoading();
    try {
      const changedValues: { name?: string; email?: string; avatar?: File } =
        {};
      if (data.name !== initialValues.current.name) {
        changedValues.name = data.name;
      }
      if (data.email !== initialValues.current.email) {
        changedValues.email = data.email;
      }
      const formData = new FormData();
      formData.append("name", changedValues.name || initialValues.current.name);
      formData.append(
        "email",
        changedValues.email || initialValues.current.email
      );

      if (fileInputRef.current?.files?.length) {
        const file = fileInputRef.current.files[0];
        const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
        const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

        const cloudinaryFormData = new FormData();
        cloudinaryFormData.append("file", file);
        cloudinaryFormData.append("upload_preset", uploadPreset!);

        const cloudinaryResponse = await fetch(
          `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
          {
            method: "POST",
            body: cloudinaryFormData,
          }
        );

        const cloudinaryData = await cloudinaryResponse.json();
        const cloudinaryUrl = cloudinaryData.secure_url;

        formData.append("avatar", cloudinaryUrl);
        setUserAvatar(cloudinaryUrl);
        setAvatarUrl(cloudinaryUrl);
      } else {
        formData.append("avatar", avatarUrl);
      }

      await api.patch("/api/auth/update-profile/", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      stopLoading();
      if (changedValues.name) {
        setUserName(changedValues.name);
        initialValues.current.name = changedValues.name;
      }
      if (changedValues.email) {
        setUserEmail(changedValues.email);
        initialValues.current.email = changedValues.email;
      }
      toast.success("Profile updated successfully!");
      setErrorMessage(null);
    } catch (error: unknown) {
      stopLoading();

      let errorMessage = "An unexpected error occurred.";

      if (error instanceof Error) {
        errorMessage = error.message;
      } else if (typeof error === "object" && error !== null) {
        const errorObject = error as {
          response?: { data?: { message?: string } };
        };
        stopLoading();

        if (
          errorObject.response &&
          errorObject.response.data &&
          errorObject.response.data.message
        ) {
          errorMessage = errorObject.response.data.message;
        }
      }

      stopLoading();
      toast.error(errorMessage);
      setErrorMessage(errorMessage);
    }
  }

  return (
    <div className="w-full md:h-[90vh] min-h-fit h-screen">
      <div className="w-full m-auto h-full p-6 md:p-0 flex items-center justify-center flex-col bg-gradient-to-l to-blue-950/60 from-transparent relative before:absolute before:inset-y-0 before:left-0 before:w-full before:bg-gradient-to-b before:from-black/15 before:via-transparent before:to-black/15 before:z-[-1] text-white">
        <div className="sm:w-4/6 overflow-x-hidden justify-self-center self-center sm:mb-10 sm:ml-10 m-4 flex flex-col items-center relative">
          <UserAvatar src={avatarUrl} />
          {pathname === "/profile" && (
            <div
              className={`w-fit p-3 rounded-full bottom-0 right-0 absolute inset-0 bg-black/20 flex items-center justify-center cursor-pointer ${
                pathname === "/profile" ? "flex" : "hidden"
              }`}
            >
              <label htmlFor="avatar-upload" className="cursor-pointer">
                <BiImageAdd className="w-5 h-5 text-white" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                  id="avatar-upload"
                  ref={fileInputRef}
                />
              </label>
            </div>
          )}
        </div>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="w-full md:w-2/3 gap-6"
          >
            <div className="md:flex items-center justify-between gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem className="md:w-1/2 w-full mx-2">
                    <FormLabel className="font-bold">
                      <FaUserCircle className="inline mb-1 self-center mr-2 text-lg" />
                      Name
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder={userName ?? undefined}
                        {...field}
                        className="bg-[#2b2b35]/50 focus:outline-none border-0 focus:ring-0"
                      />
                    </FormControl>
                    <FormDescription>
                      This is your display name.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem className="md:w-1/2 w-full mx-2">
                    <FormLabel className="font-bold">
                      <TbMailFilled className="inline mb-1 self-center mr-2 text-lg" />
                      Email
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder={userEmail ?? undefined}
                        {...field}
                        className="bg-[#2b2b35]/50 focus:outline-none border-0 focus:ring-0 focus:border-transparent text-white"
                      />
                    </FormControl>
                    <FormDescription>
                      This is your email address.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex md:flex-row flex-col justify-evenly text-white gap-3 mt-6">
              <Button
                type="submit"
                variant={"default"}
                className="bg-[rgb(108,108,245)] hover:bg-[rgb(77,77,237)] px-10 py-6 md:w-1/4 rounded-xl"
              >
                Save
              </Button>
              <Button
                variant={"ghost"}
                className="bg-[rgb(43,43,53)] hover:bg-gray-400/20 hover:text-white px-6 py-6 md:w-1/4 min-w-fit rounded-xl"
                onClick={() => (router.push("/password-reset"))}
              >
                Change Password
              </Button>
              <DeleteAccountButton />
              <LogoutButton />
            </div>
            {errorMessage && (
              <p className="text-red-500 mt-2">{errorMessage}</p>
            )}
          </form>
        </Form>
      </div>
    </div>
  );
};

export default Profile;
