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
        <CardContent className="pt-8 pb-8 text-center">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-primary/10 flex items-center justify-center">
            <BarChart3 className="w-10 h-10 text-primary" />
          </div>
          
          <h2 className="text-2xl font-bold text-foreground mb-2" data-testid="text-login-title">
            Tableau Server Access
          </h2>
          <p className="text-muted-foreground mb-8" data-testid="text-login-description">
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
