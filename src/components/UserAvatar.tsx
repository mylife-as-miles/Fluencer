import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { FaUserCircle } from "react-icons/fa";
import { useRouter, usePathname } from "next/navigation";

interface UserAvatarProps {
  src?: string | null;
}

const UserAvatar: React.FC<UserAvatarProps> = ({ src }) => {
  const router = useRouter();
  const pathname = usePathname();

  const handleAvatarClick = () => {
    if (pathname !== "/profile") {
      router.push("/profile");
    }
  };
  return (
    <div
      onClick={handleAvatarClick}
      className={`cursor-pointer ${
        pathname === "/profile"
          ? "self-start"
          : "self-center justify-self-center"
      }`}
      title="Profile"
    >
      <Avatar>
        <AvatarImage src={src ?? undefined} />
        <AvatarFallback>
          <FaUserCircle className="w-full h-auto p-0 text-brand-border bg-white" />
        </AvatarFallback>
      </Avatar>
    </div>
  );
};

export default UserAvatar;
