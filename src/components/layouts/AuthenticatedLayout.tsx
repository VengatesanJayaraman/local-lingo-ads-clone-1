import { AuthenticatedNavigation } from "@/components/ui/authenticated-navigation";

interface AuthenticatedLayoutProps {
  children: React.ReactNode;
}

export function AuthenticatedLayout({ children }: AuthenticatedLayoutProps) {
  return (
    <div className="min-h-screen bg-background">
      <AuthenticatedNavigation />
      <main>
        {children}
      </main>
    </div>
  );
}