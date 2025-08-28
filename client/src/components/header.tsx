import { useState } from "react";
import { Menu } from "lucide-react";
import { TysonLogo } from "./tyson-logo";
import { Button } from "@/components/ui/button";

interface HeaderProps {
  isLoggedIn: boolean;
  userName?: string;
  userInitials?: string;
  onMenuToggle: () => void;
  isMobileMenuOpen: boolean;
}

export function Header({
  isLoggedIn,
  userName,
  userInitials = "U",
  onMenuToggle,
  isMobileMenuOpen
}: HeaderProps) {
  return (
    <header className="bg-white border-b border-border h-16 flex items-center justify-between px-6 shadow-sm">
      <div className="flex items-center space-x-4">
        <Button
          variant="ghost"
          size="sm"
          className="md:hidden p-2"
          onClick={onMenuToggle}
          data-testid="button-menu-toggle"
        >
          <Menu className="w-6 h-6" />
        </Button>
        
        <div className="flex items-center space-x-6">
          <TysonLogo className="h-10 w-auto" />
          <div className="hidden sm:block w-px h-6 bg-border ml-6 mr-4"></div>
          <span className="hidden sm:block text-lg font-medium text-foreground">
            Motherboard Analytics
          </span>
        </div>
      </div>
      
      <div className="flex items-center space-x-4">
        {isLoggedIn && userName && (
          <div className="text-sm text-muted-foreground hidden sm:block" data-testid="text-welcome">
            Welcome, {userName}
          </div>
        )}
        <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-medium">
          <span data-testid="text-user-initials">{userInitials}</span>
        </div>
      </div>
    </header>
  );
}
