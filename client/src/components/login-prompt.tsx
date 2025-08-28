import { BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";

interface LoginPromptProps {
  onLogin: (credentials: { username: string; password: string }) => void;
  isLoading: boolean;
  error?: string;
}

export function LoginPrompt({ onLogin, isLoading, error }: LoginPromptProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim() && password.trim()) {
      onLogin({ username: username.trim(), password });
    }
  };
  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <Card className="max-w-md w-full">
        <CardContent className="pt-12 pb-12 text-center">
          <div className="w-16 h-16 mx-auto mb-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <BarChart3 className="w-8 h-8 text-primary" />
          </div>
          
          <h2 className="text-2xl font-semibold text-foreground mb-3" data-testid="text-login-title">
            Tableau Server Access
          </h2>
          <p className="text-muted-foreground mb-10 leading-relaxed" data-testid="text-login-description">
            Connect to Tableau Server to access your dashboards and analytics
          </p>
          
          {error && (
            <div className="mb-6 p-3 bg-destructive/10 border border-destructive/20 rounded-md text-destructive text-sm" data-testid="text-login-error">
              {error}
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username" className="text-base font-semibold text-foreground block text-left">Username</Label>
              <Input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your Tableau username"
                disabled={isLoading}
                data-testid="input-username"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password" className="text-base font-semibold text-foreground block text-left">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                disabled={isLoading}
                data-testid="input-password"
                required
              />
            </div>
            
            <Button
              type="submit"
              disabled={isLoading || !username.trim() || !password.trim()}
              className="w-full"
              data-testid="button-login"
            >
              {isLoading ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="loading-spinner w-4 h-4"></div>
                  <span>Connecting...</span>
                </div>
              ) : (
                'Connect to Tableau Server'
              )}
            </Button>
          </form>
          
          <p className="text-xs text-muted-foreground mt-4" data-testid="text-login-note">
            You will be redirected to Tableau Server for authentication
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
