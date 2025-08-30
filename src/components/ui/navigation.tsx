import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { Link, useNavigate } from "react-router-dom";

export function Navigation() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="flex items-center justify-between px-6 py-4 bg-background border-b">
      <Link to="/" className="flex items-center space-x-2">
        <div className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
          LocalLingo
        </div>
        <Badge variant="secondary" className="text-xs">
          Beta
        </Badge>
      </Link>
      
      <div className="flex items-center space-x-4">
        <Button variant="ghost" asChild>
          <a href="#pricing">Pricing</a>
        </Button>
        {user ? (
          <Button 
            variant="default" 
            className="bg-gradient-primary shadow-soft"
            onClick={() => navigate('/dashboard')}
          >
            Dashboard
          </Button>
        ) : (
          <>
            <Button variant="outline" asChild>
              <Link to="/auth">Sign In</Link>
            </Button>
            <Button variant="default" className="bg-gradient-primary shadow-soft" asChild>
              <Link to="/auth">Get Started</Link>
            </Button>
          </>
        )}
      </div>
    </nav>
  );
}