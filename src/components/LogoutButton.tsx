import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import api from "@/lib/api";
import useAuthStore from "@/lib/authStore";
import Cookies from "js-cookie";
import { toast } from "sonner";

export default function LogoutButton() {
  const router = useRouter();
  const clearAccessToken = useAuthStore((state) => state.clearAccessToken);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      const refreshToken = Cookies.get("refresh_token");
      if (!refreshToken) {
        console.error("Refresh token not found");
        return;
      }

      await api.post("/api/auth/logout/", {
        refresh: refreshToken,
      });
      toast.success("Logout successful");

      clearAccessToken();
      Cookies.remove("access_token");
      Cookies.remove("refresh_token");
      router.push("/login");
      setIsLoggingOut(false);
    } catch (error) {
      console.error("Logout failed", error);
      toast.error("Logout failed");
      setIsLoggingOut(false);
    }
  };

  return (
    <Button
      type="button"
      disabled={isLoggingOut}
      className="bg-[rgb(108,108,245)] hover:bg-[rgb(77,77,237)] px-10 py-6 md:w-1/4 rounded-xl"
      onClick={handleLogout}
    >
      {isLoggingOut ? "Logging out" : "Logout"}
    </Button>
  );
}
