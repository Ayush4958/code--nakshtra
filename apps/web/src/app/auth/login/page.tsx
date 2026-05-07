'use client';

import { useState } from 'react';
import Link from 'next/link';
import { login } from '@/app/auth/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setError(null);
    const result = await login(formData);
    if (result?.error) {
      setError(result.error);
      setLoading(false);
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-background p-4">
      <Card className="w-full max-w-md border-border bg-card">
        <CardHeader className="text-center space-y-2">
          <h1 className="text-3xl font-heading text-primary tracking-tight">
            FlowPilot AI
          </h1>
          <CardTitle className="text-2xl font-sans text-foreground">
            Welcome back
          </CardTitle>
          <CardDescription className="text-muted-foreground font-sans">
            Sign in to your account to continue
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive font-sans">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email" className="font-sans text-foreground">
                Email
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                required
                className="bg-secondary border-border text-foreground placeholder:text-muted-foreground font-sans"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="font-sans text-foreground">
                Password
              </Label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="••••••••"
                required
                minLength={6}
                className="bg-secondary border-border text-foreground placeholder:text-muted-foreground font-sans"
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-sans font-semibold text-base h-11 cursor-pointer"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          <Separator className="my-6 bg-border" />

          <p className="text-center text-sm text-muted-foreground font-sans">
            Don&apos;t have an account?{' '}
            <Link
              href="/auth/signup"
              className="text-primary hover:text-primary/80 font-semibold transition-colors"
            >
              Create one
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
