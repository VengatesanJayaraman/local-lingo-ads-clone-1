import { Navigation } from "@/components/ui/navigation";
import { Footer } from "@/components/footer";

interface PublicLayoutProps {
  children: React.ReactNode;
}

export function PublicLayout({ children }: PublicLayoutProps) {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main>
        {children}
      </main>
      <Footer />
    </div>
  );
}