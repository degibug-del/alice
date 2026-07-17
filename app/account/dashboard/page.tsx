'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface User {
  id: string;
  email: string;
  tier: string;
  subscription_status: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await fetch('/api/auth/me');
        if (!response.ok) {
          router.push('/auth/login');
          return;
        }
        const data = await response.json();
        setUser(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load user');
        router.push('/auth/login');
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [router]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
  };

  if (loading) return <div style={{ padding: '2rem' }}>Loading...</div>;
  if (error) return <div style={{ padding: '2rem', color: 'red' }}>{error}</div>;
  if (!user) return <div style={{ padding: '2rem' }}>Not authenticated</div>;

  return (
    <div style={{ maxWidth: '800px', margin: '2rem auto', padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Account Dashboard</h1>
        <button
          onClick={handleLogout}
          style={{
            padding: '0.5rem 1rem',
            backgroundColor: '#ccc',
            border: 'none',
            borderRadius: '0.25rem',
            cursor: 'pointer',
          }}
        >
          Log Out
        </button>
      </div>

      <div style={{ marginTop: '2rem', padding: '1.5rem', border: '1px solid #eee', borderRadius: '0.5rem' }}>
        <h2>Profile</h2>
        <p><strong>Email:</strong> {user.email}</p>
        <p><strong>Tier:</strong> {user.tier || 'free'}</p>
        <p><strong>Status:</strong> {user.subscription_status || 'active'}</p>
      </div>

      <div style={{ marginTop: '2rem', padding: '1.5rem', border: '1px solid #eee', borderRadius: '0.5rem' }}>
        <h2>Subscription</h2>
        {user.tier === 'free' ? (
          <div>
            <p>You're on the free plan. Upgrade to unlock premium features.</p>
            <Link href="/pricing" style={{ color: 'blue', textDecoration: 'underline' }}>
              View pricing
            </Link>
          </div>
        ) : (
          <p>You have an active {user.tier} subscription.</p>
        )}
      </div>

      <div style={{ marginTop: '2rem' }}>
        <Link href="/" style={{ color: 'blue', textDecoration: 'underline' }}>
          Back to home
        </Link>
      </div>
    </div>
  );
}
