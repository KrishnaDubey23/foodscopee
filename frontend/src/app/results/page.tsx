'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, AlertTriangle, ShieldAlert, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';
import { getScanById } from '@/lib/offline';
import { ResultSkeleton } from '@/components/Skeleton';
import { motion, AnimatePresence } from 'framer-motion';

export default function ResultsPage() {
  const searchParams = useSearchParams();
  const id = searchParams.get('id');
  const [scan, setScan] = useState<Awaited<ReturnType<typeof getScanById>>>(undefined);
  const [loading, setLoading] = useState(!!id);
  const [carouselIndex, setCarouselIndex] = useState(0);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }
    getScanById(id).then((s) => {
      setScan(s ?? undefined);
      setLoading(false);
    });
  }, [id]);

  if (loading) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-8">
        <ResultSkeleton />
      </main>
    );
  }

  if (!id || !scan) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-8">
        <div className="card text-center">
          <p className="text-slate-600 dark:text-slate-300">No scan result found.</p>
          <Link href="/dashboard" className="btn-primary mt-4 inline-flex">
            Back to Dashboard
          </Link>
        </div>
      </main>
    );
  }

  const { product_name, ingredients, result } = scan;
  const alternatives = result.alternatives ?? [];
  const hasAlerts = result.allergens.length > 0 || result.harmful.length > 0;

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <Link
        href="/dashboard"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="space-y-6"
      >
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white md:text-3xl">
            {product_name || 'Ingredient analysis'}
          </h1>
          <p className="mt-1 text-slate-600 dark:text-slate-300">
            Scanned on {new Date(scan.created_at).toLocaleString()}
          </p>
        </div>

        {/* Health score meter */}
        <div className="card">
          <h2 className="font-semibold text-slate-900 dark:text-white">Health score</h2>
          <div className="mt-4 flex items-center gap-4">
            <div className="relative h-24 w-24 shrink-0">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 36 36">
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  className="text-slate-200 dark:text-slate-600"
                />
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeDasharray={`${result.health_score}, 100`}
                  className="text-primary-500 transition-all duration-700"
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-xl font-bold text-slate-900 dark:text-white">
                {result.health_score}
              </span>
            </div>
            <div>
              <p className="font-medium text-slate-900 dark:text-white">
                {result.health_label}
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Confidence: {Math.round(result.confidence * 100)}%
              </p>
            </div>
          </div>
        </div>

        {/* Allergen & harmful alerts */}
        {hasAlerts && (
          <div className="card border-amber-200 bg-amber-50/50 dark:border-amber-800 dark:bg-amber-950/20">
            <h2 className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
              <ShieldAlert className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              Alerts
            </h2>
            {result.allergens.length > 0 && (
              <div className="mt-3">
                <p className="text-sm font-medium text-amber-800 dark:text-amber-200">Allergens detected</p>
                <ul className="mt-1 flex flex-wrap gap-2">
                  {result.allergens.map((a) => (
                    <li
                      key={a}
                      className="inline-flex items-center gap-1 rounded-full bg-amber-200 px-2.5 py-0.5 text-sm text-amber-900 dark:bg-amber-800 dark:text-amber-100"
                    >
                      <AlertTriangle className="h-3.5 w-3.5" />
                      {a}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {result.harmful.length > 0 && (
              <div className="mt-3">
                <p className="text-sm font-medium text-amber-800 dark:text-amber-200">Ingredients to consider reducing</p>
                <ul className="mt-1 flex flex-wrap gap-2">
                  {result.harmful.map((h) => (
                    <li
                      key={h}
                      className="inline-flex rounded-full bg-amber-200/80 px-2.5 py-0.5 text-sm text-amber-900 dark:bg-amber-800/80 dark:text-amber-100"
                    >
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Ingredient breakdown */}
        <div className="card">
          <h2 className="font-semibold text-slate-900 dark:text-white">Ingredient breakdown</h2>
          <ul className="mt-3 space-y-1.5">
            {(Array.isArray(ingredients) ? ingredients : [String(ingredients)]).map((ing, i) => (
              <li key={i} className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary-500" />
                {ing}
              </li>
            ))}
          </ul>
        </div>

        {/* Healthier alternatives carousel */}
        {alternatives.length > 0 && (
          <div className="card">
            <h2 className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
              <Sparkles className="h-5 w-5 text-primary-500" />
              Healthier alternatives
            </h2>
            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCarouselIndex((i) => (i === 0 ? alternatives.length - 1 : i - 1))}
                className="rounded-lg border border-slate-300 p-2 hover:bg-slate-50 dark:border-slate-600 dark:hover:bg-slate-700"
                aria-label="Previous"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <div className="min-h-[80px] flex-1 overflow-hidden rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={carouselIndex}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 12 }}
                    className="text-slate-700 dark:text-slate-200"
                  >
                    {alternatives[carouselIndex]}
                  </motion.p>
                </AnimatePresence>
              </div>
              <button
                type="button"
                onClick={() => setCarouselIndex((i) => (i === alternatives.length - 1 ? 0 : i + 1))}
                className="rounded-lg border border-slate-300 p-2 hover:bg-slate-50 dark:border-slate-600 dark:hover:bg-slate-700"
                aria-label="Next"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-2 text-center text-xs text-slate-500 dark:text-slate-400">
              {carouselIndex + 1} / {alternatives.length}
            </p>
          </div>
        )}
      </motion.div>
    </main>
  );
}
