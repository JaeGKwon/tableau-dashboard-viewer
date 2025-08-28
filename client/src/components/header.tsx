import { useState } from "react";
import { Menu, LogOut, User } from "lucide-react";
import { TysonLogo } from "./tyson-logo";
import { Button } from "@/components/ui/button";

interface HeaderProps {
  isLoggedIn: boolean;
  userName?: string;
  userInitials?: string;
  onMenuToggle: () => void;
  isMobileMenuOpen: boolean;
  onLogout?: () => void;
}

export function Header({
  isLoggedIn,
  userName,
  userInitials = "U",
  onMenuToggle,
  isMobileMenuOpen,
  onLogout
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
          <>
            <div className="flex items-center space-x-3 text-sm text-muted-foreground">
              <div className="flex items-center space-x-2">
                <User className="w-4 h-4" />
                <span className="font-medium">{userName}</span>
              </div>
            </div>
            
            <Button
              variant="outline"
              size="sm"
              onClick={onLogout}
              className="flex items-center space-x-2 text-sm"
              data-testid="button-logout"
            >
              <LogOut className="w-4 h-4" />
              <span>Log Off</span>
            </Button>
          </>
        )}
      </div>
    </header>
  );
}
