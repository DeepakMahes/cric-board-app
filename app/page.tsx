'use client';

import { useState } from 'react';
import LoginPage from '@/components/auth/LoginPage';
import Dashboard from '@/components/dashboard/Dashboard';

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<any>(null);

  if (!isAuthenticated) {
    return <LoginPage onLogin={setIsAuthenticated} onUserSet={setUser} />;
  }

  return <Dashboard user={user} onLogout={() => setIsAuthenticated(false)} />;
}