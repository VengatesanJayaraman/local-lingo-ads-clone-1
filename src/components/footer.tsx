import { Badge } from "@/components/ui/badge";

export function Footer() {
  return (
    <footer className="border-t bg-secondary/30 py-12 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="text-xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                LocalLingo
              </div>
              <Badge variant="secondary" className="text-xs">
                Beta
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              AI-powered local ad copy generator for Indian businesses. 
              Create culturally-aware content that converts.
            </p>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Product</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Ad Copy Generator</li>
              <li>Templates</li>
              <li>Pricing</li>
              <li>API</li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Resources</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Blog</li>
              <li>Examples</li>
              <li>Documentation</li>
              <li>Support</li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Company</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>About Us</li>
              <li>Privacy Policy</li>
              <li>Terms of Service</li>
              <li>Contact</li>
            </ul>
          </div>
        </div>
        
        <div className="border-t mt-8 pt-8 text-center text-sm text-muted-foreground">
          <p>&copy; 2024 LocalLingo. All rights reserved. Made with ❤️ for Indian businesses.</p>
        </div>
      </div>
    </footer>
  );
}