import { AuthenticatedLayout } from "@/components/layouts/AuthenticatedLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { User, Building, MapPin, CreditCard, Settings } from "lucide-react";
import { SubscriptionManagement } from "@/components/subscription-management";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

const Profile = () => {
  const { user } = useAuth();
  const { profile, loading, updateProfile } = useUserProfile();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);

  const handlePersonalInfoUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!profile) return;

    setSaving(true);
    const formData = new FormData(e.currentTarget);
    const fullName = formData.get('name') as string;

    const success = await updateProfile({ full_name: fullName });
    
    if (success) {
      toast({
        title: "Success",
        description: "Personal information updated successfully",
      });
    } else {
      toast({
        title: "Error",
        description: "Failed to update personal information",
        variant: "destructive",
      });
    }
    setSaving(false);
  };

  const handleBusinessInfoUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!profile) return;

    setSaving(true);
    const formData = new FormData(e.currentTarget);
    const businessName = formData.get('business-name') as string;
    const businessType = formData.get('business-type') as string;

    const success = await updateProfile({ 
      business_name: businessName,
      business_type: businessType 
    });
    
    if (success) {
      toast({
        title: "Success",
        description: "Business information updated successfully",
      });
    } else {
      toast({
        title: "Error",
        description: "Failed to update business information",
        variant: "destructive",
      });
    }
    setSaving(false);
  };

  const handleLocationUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!profile) return;

    setSaving(true);
    const formData = new FormData(e.currentTarget);
    const city = formData.get('city') as string;
    const locality = formData.get('locality') as string;

    const success = await updateProfile({ 
      city: city,
      locality: locality 
    });
    
    if (success) {
      toast({
        title: "Success",
        description: "Location settings updated successfully",
      });
    } else {
      toast({
        title: "Error",
        description: "Failed to update location settings",
        variant: "destructive",
      });
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <AuthenticatedLayout>
        <div className="container mx-auto px-6 py-8 max-w-4xl">
          <div className="text-center">Loading profile...</div>
        </div>
      </AuthenticatedLayout>
    );
  }

  return (
    <AuthenticatedLayout>
      <div className="container mx-auto px-6 py-8 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Profile Settings</h1>
          <p className="text-muted-foreground">Manage your account and business information</p>
        </div>

        <div className="grid gap-6">
          {/* Personal Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5 text-primary" />
                Personal Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={handlePersonalInfoUpdate} className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input 
                      id="name" 
                      name="name"
                      defaultValue={profile?.full_name || ""} 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input 
                      id="email" 
                      type="email" 
                      value={user?.email || ""} 
                      disabled
                      className="bg-muted"
                    />
                  </div>
                </div>
                <Button type="submit" disabled={saving}>
                  {saving ? "Updating..." : "Update Personal Info"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Business Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="w-5 h-5 text-primary" />
                Business Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={handleBusinessInfoUpdate} className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="business-name">Business Name</Label>
                    <Input 
                      id="business-name" 
                      name="business-name"
                      defaultValue={profile?.business_name || ""} 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="business-type">Business Type</Label>
                    <Select 
                      name="business-type"
                      defaultValue={profile?.business_type || ""}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select business type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="restaurant">Restaurant</SelectItem>
                        <SelectItem value="retail">Retail Store</SelectItem>
                        <SelectItem value="service">Service Business</SelectItem>
                        <SelectItem value="healthcare">Healthcare</SelectItem>
                        <SelectItem value="education">Education</SelectItem>
                        <SelectItem value="real-estate">Real Estate</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button type="submit" disabled={saving}>
                  {saving ? "Updating..." : "Update Business Info"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Location Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary" />
                Location Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={handleLocationUpdate} className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="city">City</Label>
                    <Input 
                      id="city" 
                      name="city"
                      defaultValue={profile?.city || ""} 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="locality">Locality</Label>
                    <Input 
                      id="locality" 
                      name="locality"
                      defaultValue={profile?.locality || ""} 
                    />
                  </div>
                </div>
                <Button type="submit" disabled={saving}>
                  {saving ? "Updating..." : "Update Location"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Subscription & Credits */}
          <SubscriptionManagement />

          {/* Account Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-primary" />
                Account Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <h4 className="font-medium">Email Notifications</h4>
                  <p className="text-sm text-muted-foreground">Receive updates about your account</p>
                </div>
                <Button variant="outline" size="sm">Configure</Button>
              </div>
              
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <h4 className="font-medium">Data Export</h4>
                  <p className="text-sm text-muted-foreground">Download your data</p>
                </div>
                <Button variant="outline" size="sm">Export</Button>
              </div>
              
              <div className="pt-4 border-t">
                <Button variant="destructive" className="w-full">
                  Delete Account
                </Button>
                <p className="text-xs text-muted-foreground text-center mt-2">
                  This action cannot be undone
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AuthenticatedLayout>
  );
};

export default Profile;