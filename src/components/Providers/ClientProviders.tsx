'use client'

import { Session } from "next-auth";
import { SessionProvider } from "next-auth/react";
import { ReactNode } from "react"

export default function ClientProviders({ 
    children,
    initialSession
}:{ 
    children: ReactNode,
    initialSession?: Session | null;
}) {
  return (
    <SessionProvider session={initialSession} refetchInterval={120}>
        {children}
    </SessionProvider>
  )
}
