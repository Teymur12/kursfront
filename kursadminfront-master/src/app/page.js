'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import Login from './login/login';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const token = Cookies.get('token');
    const role = Cookies.get('role');

    if (token && role) {
      if (role === 'admin') {
        router.replace('/admin');
      } else if (role === 'superadmin') {
        router.replace('/superadmin');
      } else {
        router.replace('/'); 
      }
    }
  }, [router]);

  return (
    <main>
      <Login />
    </main>
  );
}
