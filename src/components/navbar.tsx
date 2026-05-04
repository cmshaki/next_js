"use client";
import { MenuIcon, SearchIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import Logo from "@/components/logo";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "./providers/authProvider";

type NavigationItem = {
  title: string;
  href: string;
}[];

const navigationData: NavigationItem = [
  {
    title: "Home",
    href: "/",
  },
  {
    title: "Waitlists",
    href: "/waitlists",
  },
  {
    title: "Login",
    href: "/login",
  },
  {
    title: "Logout",
    href: "/logout",
  },
];

const Navbar = () => {
  const [hydrated, setHydrated] = useState(0);
  const [showNavbar, setShowNavbar] = useState(0);
  const pathname = usePathname();
  const router = useRouter();
  const auth = useAuth();

  useEffect(() => {
    setHydrated(1);
  }, []);

  useEffect(() => {
    if (hydrated == 1 && !pathname.includes("dashboard")) {
      setHydrated(2);
      setShowNavbar(1);
    }
  }, [hydrated]);

  const handleClick = (e: MouseEvent, href) => {
    e.preventDefault();
    router.replace(href);
  };
  if (!showNavbar) return null;
  return (
    <header className="bg-background sticky top-0 z-50">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-7 sm:px-6">
        <div className="text-muted-foreground flex flex-1 items-center gap-8 font-medium md:justify-center lg:gap-16">
          <a href="#">
            <Logo className="text-foreground gap-3" />
          </a>
          {navigationData.map(({ href, title }, index) => (
            <a
              key={`nav-${index}`}
              onClick={(e) => handleClick(e, href)}
              className="hover:text-primary hover:cursor-pointer max-md:hidden"
            >
              {title}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-6">
          <Button variant="ghost" size="icon">
            <SearchIcon />
            <span className="sr-only">Search</span>
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger className="md:hidden" asChild>
              <Button variant="outline" size="icon">
                <MenuIcon />
                <span className="sr-only">Menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end">
              <DropdownMenuGroup>
                {navigationData.map(({ href, title }, index) => (
                  <DropdownMenuItem key={`nav-mobile-${index}`}>
                    <a onClick={(e) => handleClick(e, href)}>{title}</a>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
