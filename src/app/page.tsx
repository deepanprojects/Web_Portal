'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    // Rely on middleware for instantaneous server-side redirection.
    // This client-side redirect acts as a fallback.
    router.replace('/login');
  }, [router]);

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
      <div className="flex flex-col items-center gap-4 text-center">
        <Loader2 className="h-10 w-10 text-amber-500 animate-spin" />
        <h2 className="text-white text-lg font-semibold tracking-wider uppercase">
          Loading Portal...
        </h2>
        <p className="text-slate-500 text-xs uppercase tracking-widest">
          Government Polytechnic College, Gandharvakkottai
        </p>
      </div>
    </div>
  );
}
