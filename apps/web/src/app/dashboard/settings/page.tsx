import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { createClient } from '@/lib/supabase/server';

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <div className="space-y-8 max-w-2xl">
      {/* Page Header */}
      <div>
        <h2 className="text-3xl font-heading text-foreground tracking-tight">
          Settings
        </h2>
        <p className="text-muted-foreground font-sans mt-1">
          Manage your account and preferences.
        </p>
      </div>

      {/* Profile Section */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-lg font-heading text-foreground">
            Profile
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="font-sans text-foreground">Email</Label>
            <Input
              value={user?.email || ''}
              disabled
              className="bg-secondary border-border text-muted-foreground font-sans"
            />
            <p className="text-xs text-muted-foreground font-sans">
              Contact support to change your email.
            </p>
          </div>

          <div className="space-y-2">
            <Label className="font-sans text-foreground">Display Name</Label>
            <Input
              placeholder="Enter your name"
              className="bg-secondary border-border text-foreground placeholder:text-muted-foreground font-sans"
            />
          </div>

          <Button className="bg-primary text-primary-foreground hover:bg-primary/90 font-sans font-semibold cursor-pointer">
            Save Changes
          </Button>
        </CardContent>
      </Card>

      <Separator className="bg-border" />

      {/* Organization Section */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-lg font-heading text-foreground">
            Organization
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="font-sans text-foreground">Organization Name</Label>
            <Input
              placeholder="Your company name"
              className="bg-secondary border-border text-foreground placeholder:text-muted-foreground font-sans"
            />
          </div>

          <Button className="bg-primary text-primary-foreground hover:bg-primary/90 font-sans font-semibold cursor-pointer">
            Update Organization
          </Button>
        </CardContent>
      </Card>

      <Separator className="bg-border" />

      {/* API Keys Section */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-lg font-heading text-foreground">
            API Keys
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground font-sans">
            API keys will be available once agent orchestration is configured.
          </p>
          <Button variant="outline" disabled className="border-border text-muted-foreground font-sans cursor-not-allowed">
            Generate API Key
          </Button>
        </CardContent>
      </Card>

      <Separator className="bg-border" />

      {/* Danger Zone */}
      <Card className="bg-card border-destructive/30">
        <CardHeader>
          <CardTitle className="text-lg font-heading text-destructive">
            Danger Zone
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground font-sans">
            Permanently delete your account and all associated data. This action cannot be undone.
          </p>
          <Button variant="outline" className="border-destructive/50 text-destructive hover:bg-destructive/10 font-sans cursor-pointer">
            Delete Account
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
