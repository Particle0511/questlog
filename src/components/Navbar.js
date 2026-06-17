"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";

export default function Navbar() {
  
  const { data: session, status } = useSession();

  return (
    <nav>
      <div className="logo">Questlog</div>
      
      <div className="links">
        
        {!session ? (
          <Link href="/auth">Login</Link>
        ) : (
          <Link href="/dashboard">Dashboard</Link>
        )}
      </div>
    </nav>
  );
}