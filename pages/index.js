import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useSession } from 'next-auth/react';

export default function Home() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    // Initialize database on first load
    const initDB = async () => {
      try {
        await fetch('/api/init-db');
      } catch (error) {
        console.error('Database initialization error:', error);
      } finally {
        setInitializing(false);
      }
    };

    initDB();
  }, []);

  useEffect(() => {
    if (status === 'loading' || initializing) return;
    
    if (session) {
      router.push('/dashboard');
    } else {
      router.push('/auth/signin');
    }
  }, [session, status, router, initializing]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-500 via-pink-500 to-red-500 dark:from-purple-900 dark:via-pink-900 dark:to-red-900">
      <div className="text-white text-xl">Initializing...</div>
    </div>
  );
}
