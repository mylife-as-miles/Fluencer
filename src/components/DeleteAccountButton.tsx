import { useState } from "react";
import api from "@/lib/api";
import { useRouter } from "next/navigation";
import useAuthStore from "@/lib/authStore";
import Cookies from "js-cookie";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import useLoadingStore from "@/lib/loadingStore";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export default function DeleteAccountButton() {
  const [errorMessage, setErrorMessage] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();
  const clearAccessToken = useAuthStore((state) => state.clearAccessToken);
  const { startLoading, stopLoading } = useLoadingStore();

  const handleDelete = async () => {
    startLoading();
    setIsDeleting(true);
    setErrorMessage("");
    try {
      await api.delete("/api/auth/delete-account/");
      clearAccessToken();
      Cookies.remove("access_token");
      Cookies.remove("refresh_token");
      router.push("/login");
      toast.success("Account deleted successfully");
    } catch (error: unknown) {
      if (typeof error === "object" && error !== null) {
        const errorObject = error as {
          response?: { data?: { error?: string } };
        };

        if (errorObject.response?.data?.error) {
          setErrorMessage(errorObject.response.data.error);
        }
      }
      toast.error("Account deletion failed. Please try again.");

      console.error("Failed to delete account:", errorMessage);
    } finally {
      setIsDeleting(false);
      stopLoading();
    }
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          variant="destructive"
          className="px-6 py-3 rounded-xl md:w-1/4 w-full h-fit"
        >
          {isDeleting ? "Deleting..." : "Delete Account"}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent className="bg-brand-background text-brand-text-primary">
        <AlertDialogHeader>
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete your
            account and remove your data from our servers.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="text-brand-input-background">Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleDelete}>Continue</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
