'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

interface LoginPageProps {
  onLogin: (authenticated: boolean) => void;
  onUserSet: (user: any) => void;
}

export default function LoginPage({ onLogin, onUserSet }: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Mock authentication - replace with Auth0 integration
    if (email === 'admin@gcc.com' && password === 'admin123') {
      const user = {
        id: '1',
        email: 'admin@gcc.com',
        name: 'Admin User',
        role: 'admin'
      };
      onUserSet(user);
      onLogin(true);
      toast.success('Welcome to GCC Circ Board!');
    } else {
      toast.error('Invalid credentials. Use admin@gcc.com / admin123');
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen cricket-gradient flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold text-green-700">
            GCC Circ Board
          </CardTitle>
          <CardDescription>
            Cricket Management System
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@gcc.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <Button 
              type="submit" 
              className="w-full bg-green-600 hover:bg-green-700"
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
            <p className="text-sm text-muted-foreground text-center">
              Demo: admin@gcc.com / admin123
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}