import Link from 'next/link';
import { ScanSearch, Shield, Target, Zap, ArrowRight, Camera } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-primary-50/30 dark:from-slate-950 dark:via-slate-900 dark:to-slate-900">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-40 border-b border-slate-200/80 bg-white/80 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/80">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2 font-bold text-primary-600 dark:text-primary-400">
            <ScanSearch className="h-8 w-8" />
            FoodScope
          </Link>
          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
            >
              Log in
            </Link>
            <Link href="/signup" className="btn-primary">
              Get started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-28 pb-20 md:pt-36 md:pb-28">
        <div className="mx-auto max-w-6xl px-4 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white md:text-5xl lg:text-6xl">
            Scan ingredients.
            <br />
            <span className="text-primary-600 dark:text-primary-400">Eat smarter.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600 dark:text-slate-300">
            Get instant allergen alerts, health scores, and personalized recommendations. 
            Use your camera or type ingredients—works offline too.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-6 py-3.5 text-base font-semibold text-white shadow-lg transition hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
            >
              Start for free
              <ArrowRight className="h-5 w-5" />
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl border-2 border-slate-300 bg-white px-6 py-3.5 text-base font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Camera className="h-5 w-5" />
              Try scanner
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-t border-slate-200 bg-slate-50/50 py-20 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center text-3xl font-bold text-slate-900 dark:text-white md:text-4xl">
            Everything you need to choose better food
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-center text-slate-600 dark:text-slate-300">
            From quick scans to personalized goals, FoodScope helps you stay informed.
          </p>
          <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Camera,
                title: 'Scan or type',
                description: 'Use your camera to capture ingredients or type them manually. Works offline for recent scans.',
              },
              {
                icon: Shield,
                title: 'Allergen & harmful alerts',
                description: 'Instant detection of common allergens and ingredients to avoid based on your profile.',
              },
              {
                icon: Target,
                title: 'Goal-based tips',
                description: 'Set weight loss, gain, or maintenance and get tailored alternatives and recommendations.',
              },
              {
                icon: Zap,
                title: 'Health score',
                description: 'ML-powered health label and score so you can compare products at a glance.',
              },
            ].map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="card animate-fade-in rounded-2xl border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100 text-primary-600 dark:bg-primary-900/50 dark:text-primary-400">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">{title}</h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <div className="card rounded-2xl border-2 border-primary-200 bg-primary-50/50 dark:border-primary-800 dark:bg-primary-950/30">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white md:text-3xl">
              Ready to eat with confidence?
            </h2>
            <p className="mt-4 text-slate-600 dark:text-slate-300">
              Create a free account to save scans, set your goals, and get personalized recommendations.
            </p>
            <Link
              href="/signup"
              className="btn-primary mt-6 inline-flex"
            >
              Create free account
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 py-8 dark:border-slate-800">
        <div className="mx-auto max-w-6xl px-4 text-center text-sm text-slate-500 dark:text-slate-400">
          © {new Date().getFullYear()} FoodScope. Built for healthier choices.
        </div>
      </footer>
    </div>
  );
}
