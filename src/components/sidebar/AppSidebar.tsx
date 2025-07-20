"use client";

import useAuthStore from "@/lib/authStore";
import * as React from "react";
import { usePathname } from "next/navigation";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarGroup,
  SidebarGroupContent,
} from "@/components/ui/sidebar";
import {
  Sparkles,
  Star,
  User,
  ChevronRight,
  Replace,
  Megaphone,
  Film,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

const navigationItems = [
  {
    title: "My Influencers",
    icon: Star,
    url: "/",
    badge: "3",
    gradient: "from-yellow-400/20 to-orange-500/20",
    hoverGradient: "from-yellow-400/30 to-orange-500/30",
  },
  {
    title: "Fluencer Studio",
    icon: Sparkles,
    url: "/studio",
    gradient: "from-blue-400/20 to-purple-500/20",
    hoverGradient: "from-blue-400/30 to-purple-500/30",
  },
  {
    title: "My Ads",
    icon: Megaphone,
    url: "/myads",
    badge: "12",
    gradient: "from-green-400/20 to-teal-500/20",
    hoverGradient: "from-green-400/30 to-teal-500/30",
  },
  {
    title: "Face Swap",
    icon: Replace,
    url: "/faceswap",
    gradient: "from-pink-400/20 to-rose-500/20",
    hoverGradient: "from-pink-400/30 to-rose-500/30",
  },
  {
    title: "My Characters",
    icon: User,
    url: "/mycharacter",
    badge: "5",
    gradient: "from-indigo-400/20 to-blue-500/20",
    hoverGradient: "from-indigo-400/30 to-blue-500/30",
  },
  {
    title: "Video Generator",
    icon: Film,
    url: "/generate-video",
    gradient: "from-red-400/20 to-pink-500/20",
    hoverGradient: "from-red-400/30 to-pink-500/30",
  },
];

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const [hoveredItem, setHoveredItem] = React.useState<string | null>(null);
  const userName = useAuthStore((state) => state.userName) ?? "";
  const userEmail = useAuthStore((state) => state.userEmail) ?? "";
  const userAvatar = useAuthStore((state) => state.userAvatar) ?? "";
  const pathname = usePathname();
  const navItems = navigationItems.map((item) => ({
    ...item,
    isActive: pathname === item.url,
  }));

  return (
    <Sidebar
      className="border-r-0 bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900"
      {...props}
    >
      <SidebarHeader className="border-b border-slate-700/50 bg-gradient-to-r from-slate-800/50 to-slate-700/30 backdrop-blur-sm">
        <div className="flex items-center gap-3 px-4 py-6">
          <div className="relative">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-gradient-to-r from-green-400 to-emerald-500 animate-pulse" />
          </div>
          <div>
            <h1 className="text-lg font-bold bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
              AI Generation
            </h1>
            <p className="text-xs text-slate-400">Creative Studio</p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent className="px-3 py-4">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-2">
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={item.isActive}
                    className={cn(
                      "group relative h-12 rounded-xl border border-transparent transition-all duration-300 ease-out hover:scale-[1.02]",
                      "hover:border-slate-600/50 hover:shadow-lg hover:shadow-slate-900/20",
                      item.isActive &&
                        "border-slate-600/50 shadow-lg shadow-slate-900/20 scale-[1.02]"
                    )}
                    onMouseEnter={() => setHoveredItem(item.title)}
                    onMouseLeave={() => setHoveredItem(null)}
                  >
                    <a href={item.url} className="flex w-full items-center">
                      <div
                        className={cn(
                          "absolute inset-0 rounded-xl bg-gradient-to-r opacity-0 transition-opacity duration-300",
                          hoveredItem === item.title || item.isActive
                            ? "opacity-100"
                            : "opacity-0",
                          hoveredItem === item.title
                            ? item.hoverGradient
                            : item.gradient
                        )}
                      />
                      <div className="relative flex w-full items-center gap-3 px-3">
                        <div
                          className={cn(
                            "flex h-8 w-8 items-center justify-center rounded-lg transition-all duration-300",
                            "bg-slate-700/50 group-hover:bg-slate-600/50",
                            item.isActive && "bg-slate-600/50"
                          )}
                        >
                          <item.icon
                            className={cn(
                              "h-4 w-4 transition-all duration-300",
                              "text-slate-300 group-hover:text-white group-hover:scale-110",
                              item.isActive && "text-white scale-110"
                            )}
                          />
                        </div>
                        <span
                          className={cn(
                            "flex-1 text-sm font-medium transition-colors duration-300",
                            "text-slate-300 group-hover:text-white",
                            item.isActive && "text-white"
                          )}
                        >
                          {item.title}
                        </span>
                        {item.badge && (
                          <Badge
                            variant="secondary"
                            className={cn(
                              "h-5 min-w-5 px-1.5 text-xs transition-all duration-300",
                              "bg-slate-700/80 text-slate-300 group-hover:bg-slate-600/80 group-hover:text-white",
                              item.isActive && "bg-slate-600/80 text-white"
                            )}
                          >
                            {item.badge}
                          </Badge>
                        )}
                        <ChevronRight
                          className={cn(
                            "h-4 w-4 text-slate-400 transition-all duration-300 opacity-0 -translate-x-2",
                            "group-hover:opacity-100 group-hover:translate-x-0",
                            item.isActive && "opacity-100 translate-x-0"
                          )}
                        />
                      </div>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t border-slate-700/50 bg-gradient-to-r from-slate-800/30 to-slate-700/20 backdrop-blur-sm">
        <div className="p-4">
          <div
            className={cn(
              "group flex items-center gap-3 rounded-xl p-3 transition-all duration-300 cursor-pointer",
              "hover:bg-gradient-to-r hover:from-slate-700/30 hover:to-slate-600/20 hover:scale-[1.02]",
              "border border-transparent hover:border-slate-600/30"
            )}
          >
            <div className="relative">
              <Avatar className="h-10 w-10 ring-2 ring-slate-600/50 transition-all duration-300 group-hover:ring-slate-500/70">
                <AvatarImage src={userAvatar} alt={userName} />
                <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white font-semibold">
                  {userName ? userName.charAt(0).toUpperCase() : "U"}
                </AvatarFallback>
              </Avatar>
              <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-green-500 ring-2 ring-slate-800" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white group-hover:text-slate-100 transition-colors duration-300">
                {userName}
              </p>
              <p className="text-xs text-slate-400 group-hover:text-slate-300 transition-colors duration-300 truncate">
                {userEmail}
              </p>
            </div>
            <ChevronRight className="h-4 w-4 text-slate-400 transition-all duration-300 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0" />
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
