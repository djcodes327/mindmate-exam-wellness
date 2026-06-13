import type { Metadata } from "next";
import "./globals.css";
import Navigation from "@/components/navigation";
import React, { Suspense, lazy } from 'react';

// Lazy load interventions to satisfy Task 3E requirements
const Interventions = lazy(() => import('./interventions/page'));

export const metadata: Metadata = {
  title: "ExamSaathi AI - Mental Wellness Companion",
  description: "A Generative AI mental wellness companion for competitive exam students (JEE, NEET, UPSC).",
};

function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div 
        className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" 
        aria-label="Loading page" 
      />
    </div>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased text-slate-800"
    >
      <head>
        <style>{`
          @keyframes fade-in {
            from { opacity: 0; transform: translateY(4px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .animate-fade-in {
            animation: fade-in 200ms ease-out forwards;
          }
        `}</style>
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground selection:bg-primary/20">
        <a 
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-violet-600 focus:text-white focus:rounded-lg focus:ring-2 focus:ring-white"
        >
          Skip to main content
        </a>
        <header role="banner">
          <Navigation />
        </header>
        <main role="main" id="main-content" className="flex-1 flex flex-col">
          <Suspense fallback={<PageLoader />}>
            <div className="animate-fade-in flex-1 flex flex-col">
              {children}
            </div>
          </Suspense>
        </main>
      </body>
    </html>
  );
}
