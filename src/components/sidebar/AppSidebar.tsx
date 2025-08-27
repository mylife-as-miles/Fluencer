"use client";

import * as React from "react";
import {
  Star,
  Sparkles,
  Megaphone,
  Replace,
  User,
  Film,
  ChevronRight,
  Palette,
  Zap,
  ChevronLeft,
  ChevronRightIcon,
} from "lucide-react";
import { usePathname } from "next/navigation";
import useAuthStore from "@/lib/authStore";
import { cn } from "@/lib/utils";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  useSidebar,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import Link from "next/link";

const navigationCategories = [
  {
    title: "AI Generation",
    icon: Zap,
    items: [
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
    ],
  },
  {
    title: "AI Templates",
    icon: Palette,
    items: [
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
    ],
  },
];

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const [hoveredItem, setHoveredItem] = React.useState<string | null>(null);
  const { state, toggleSidebar } = useSidebar();
  const userName = useAuthStore((state) => state.userName) ?? "";
  const userEmail = useAuthStore((state) => state.userEmail) ?? "";
  const userAvatar = useAuthStore((state) => state.userAvatar) ?? "";
  const pathname = usePathname();

  const navItems = navigationCategories.map((category) => ({
    ...category,
    items: category.items.map((item) => ({
      ...item,
      isActive: pathname === item.url,
    })),
  }));

  return (
    <Sidebar
      className="border-r-0 bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 fixed"
      collapsible="icon"
      {...props}
    >
      <div className="absolute -right-4 top-1/2 -translate-y-1/2 z-50">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              onClick={toggleSidebar}
              variant="ghost"
              size="sm"
              className={cn(
                "h-8 w-8 p-0 rounded-full transition-all duration-300 hover:scale-110",
                "bg-slate-800/90 hover:bg-slate-700/90 border-2 border-slate-600/50 hover:border-slate-500/70",
                "shadow-lg hover:shadow-xl hover:shadow-slate-900/40 backdrop-blur-sm",
                "group relative overflow-hidden"
              )}
            >
              <div className="relative z-10">
                {state === "expanded" ? (
                  <ChevronLeft className="h-4 w-4 text-slate-300 group-hover:text-white transition-colors duration-300" />
                ) : (
                  <ChevronRightIcon className="h-4 w-4 text-slate-300 group-hover:text-white transition-colors duration-300" />
                )}
              </div>

              <div className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-500/20 to-purple-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

              <div className="absolute inset-0 rounded-full border border-blue-400/30 opacity-0 group-hover:opacity-100 group-hover:animate-ping transition-opacity duration-300" />
            </Button>
          </TooltipTrigger>
          <TooltipContent
            side="left"
            className="bg-slate-800 border-slate-600 text-slate-200"
          >
            <p className="text-sm font-medium">
              {state === "expanded" ? "Close sidebar" : "Open sidebar"}
            </p>
          </TooltipContent>
        </Tooltip>
      </div>
      <SidebarContent className="px-3 py-4">
        {navItems.map((category) => (
          <SidebarGroup key={category.title}>
            <SidebarGroupLabel className="group/label flex items-center gap-2 px-2 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
              <category.icon className="h-4 w-4 text-slate-500 group-data-[collapsible=icon]:mx-auto" />
              <span className="group-data-[collapsible=icon]:hidden">
                {category.title}
              </span>
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="space-y-1">
                {category.items.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={item.isActive}
                      tooltip={item.title}
                      className={cn(
                        "group relative h-11 rounded-xl border border-transparent transition-all duration-300 ease-out hover:scale-[1.02]",
                        "hover:border-slate-600/50 hover:shadow-lg hover:shadow-slate-900/20",
                        item.isActive &&
                          "border-slate-600/50 shadow-lg shadow-slate-900/20 scale-[1.02]"
                      )}
                      onMouseEnter={() => setHoveredItem(item.title)}
                      onMouseLeave={() => setHoveredItem(null)}
                    >
                      <a
                        href={item.url}
                        className="flex w-full items-center group-data-[collapsible=icon]:justify-center"
                      >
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

                        <div className="relative flex w-full items-center gap-3 px-3 group-data-[collapsible=icon]:w-auto group-data-[collapsible=icon]:px-0">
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
                              "flex-1 text-sm font-medium transition-colors duration-300 group-data-[collapsible=icon]:hidden",
                              "text-slate-300 group-hover:text-white whitespace-nowrap overflow-hidden text-ellipsis",
                              item.isActive && "text-white"
                            )}
                          >
                            {item.title}
                          </span>

                          {item.badge && (
                            <Badge
                              variant="secondary"
                              className={cn(
                                "h-5 min-w-5 px-1.5 text-xs transition-all duration-300 group-data-[collapsible=icon]:hidden",
                                "bg-slate-700/80 text-slate-300 group-hover:bg-slate-600/80 group-hover:text-white",
                                item.isActive && "bg-slate-600/80 text-white"
                              )}
                            >
                              {item.badge}
                            </Badge>
                          )}

                          <ChevronRight
                            className={cn(
                              "h-4 w-4 transition-all duration-300 opacity-0 -translate-x-2 group-data-[collapsible=icon]:hidden",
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
        ))}
      </SidebarContent>
      <SidebarFooter className="border-t border-slate-700/50 bg-gradient-to-r from-slate-800/30 to-slate-700/20 backdrop-blur-sm">
        <div className="p-4 group-data-[collapsible=icon]:p-2">
          <Link href="/profile">
            <div
              className={cn(
                "group flex items-center gap-3 rounded-xl p-3 transition-all duration-300 cursor-pointer group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:w-10 group-data-[collapsible=icon]:h-10 group-data-[collapsible=icon]:justify-center",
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
              <div className="flex-1 min-w-0 group-data-[collapsible=icon]:hidden">
                <p className="text-sm font-medium text-white group-hover:text-slate-100 transition-colors duration-300">
                  {userName}
                </p>
                <p className="text-xs text-slate-400 group-hover:text-slate-300 transition-colors duration-300 truncate">
                  {userEmail}
                </p>
              </div>
              <ChevronRight className="h-4 w-4 text-slate-400 transition-all duration-300 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 group-data-[collapsible=icon]:hidden" />
            </div>
          </Link>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
