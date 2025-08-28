import { BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface LoginPromptProps {
  onLogin: () => void;
  isLoading: boolean;
}

export function LoginPrompt({ onLogin, isLoading }: LoginPromptProps) {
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
          
          <Button
            onClick={onLogin}
            disabled={isLoading}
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
          
          <p className="text-xs text-muted-foreground mt-4" data-testid="text-login-note">
            You will be redirected to Tableau Server for authentication
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
