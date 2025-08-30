import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Star, Zap } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Link } from "react-router-dom";

export function PricingSection() {
  const { user } = useAuth();
  const plans = [
    {
      name: "Free",
      price: "₹0",
      period: "/month",
      credits: "20 credits",
      description: "Perfect for testing the waters",
      features: [
        "20 ad copy generations",
        "All festival modes",
        "5 platform options",
        "Basic templates",
        "Email support"
      ],
      popular: false,
      buttonText: "Start Free",
      buttonVariant: "outline" as const
    },
    {
      name: "Basic",
      price: "₹199",
      period: "/month",
      credits: "100 credits",
      description: "Great for small businesses",
      features: [
        "100 ad copy generations",
        "All festival modes", 
        "All platform options",
        "Premium templates",
        "Priority email support",
        "Export to CSV/PDF"
      ],
      popular: true,
      buttonText: "Choose Basic",
      buttonVariant: "default" as const
    },
    {
      name: "Premium",
      price: "₹499",
      period: "/month", 
      credits: "Unlimited",
      description: "For growing businesses",
      features: [
        "Unlimited generations",
        "All festival modes",
        "All platform options",
        "Premium templates",
        "Phone & email support",
        "Export to CSV/PDF",
        "API access",
        "Custom branding"
      ],
      popular: false,
      buttonText: "Choose Premium",
      buttonVariant: "outline" as const
    }
  ];

  return (
    <section id="pricing" className="py-16 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Simple, Transparent Pricing</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Choose the plan that fits your business needs. Start free and upgrade as you grow.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {plans.map((plan) => (
            <Card 
              key={plan.name} 
              className={`relative ${plan.popular ? 'border-primary shadow-accent' : 'shadow-soft'}`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <Badge className="bg-gradient-primary flex items-center gap-1 px-3 py-1">
                    <Star className="w-3 h-3" />
                    Most Popular
                  </Badge>
                </div>
              )}
              
              <CardHeader className="text-center pb-4">
                <CardTitle className="text-xl mb-2">{plan.name}</CardTitle>
                <div className="flex items-baseline justify-center gap-1 mb-2">
                  <span className="text-3xl font-bold">{plan.price}</span>
                  <span className="text-muted-foreground">{plan.period}</span>
                </div>
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Zap className="w-4 h-4 text-primary" />
                  <span className="font-medium text-primary">{plan.credits}</span>
                </div>
                <p className="text-sm text-muted-foreground">{plan.description}</p>
              </CardHeader>
              
              <CardContent>
                <ul className="space-y-3 mb-6">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-center gap-3">
                      <Check className="w-4 h-4 text-primary flex-shrink-0" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
                
                <Button 
                  variant={plan.buttonVariant}
                  className={`w-full ${plan.popular ? 'bg-gradient-primary shadow-soft' : ''}`}
                  size="lg"
                  asChild
                >
                  <Link to={user ? "/dashboard" : "/auth"}>
                    {plan.buttonText}
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}