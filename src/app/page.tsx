"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    router.push('/prototypes/simplified-flow');
  }, [router]);

  return (
    <div className="min-h-screen bg-wise-background-screen flex items-center justify-center">
      <p className="text-wise-content-secondary">Redirecting to Simplified Flow...</p>
    </div>
  );
}