'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardNav } from '@/components/DashboardNav';
import { ScanInput } from '@/components/ScanInput';
import { CardSkeleton } from '@/components/Skeleton';
import { createClient } from '@/lib/supabase/client';
import { calculateBMI, getRecommendations, scanIngredients } from '@/lib/api';
import {
  saveScanOffline,
  getRecentScans,
  generateOfflineId,
  type CachedScan,
} from '@/lib/offline';
import toast from 'react-hot-toast';
import { Scale, Target, ChevronRight } from 'lucide-react';

const GOALS = [
  { id: 'weight_loss', label: 'Weight loss' },
  { id: 'weight_gain', label: 'Weight gain' },
  { id: 'maintenance', label: 'Maintenance' },
] as const;

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ id: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<{
    height_cm?: number;
    weight_kg?: number;
    goal?: string;
    bmi_category?: string;
  } | null>(null);
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [goal, setGoal] = useState<string>('maintenance');
  const [bmiResult, setBmiResult] = useState<{ bmi: number; category: string } | null>(null);
  const [recentScans, setRecentScans] = useState<CachedScan[]>([]);
  const [analyzing, setAnalyzing] = useState(false);

  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user: u } }) => {
      setUser(u ?? null);
      setLoading(false);
    });
  }, [supabase.auth]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await supabase.from('profiles').select('*').eq('user_id', user.id).single();
      if (data) {
        setProfile(data);
        if (data.height_cm) setHeight(String(data.height_cm));
        if (data.weight_kg) setWeight(String(data.weight_kg));
        if (data.goal) setGoal(data.goal);
        if (data.bmi_category) setBmiResult({ bmi: 0, category: data.bmi_category });
      }
    })();
  }, [user, supabase]);

  useEffect(() => {
    getRecentScans(5).then(setRecentScans);
  }, []);

  const handleImageSelect = async (file: File) => {
    toast('Image upload: paste ingredients from the label for now.', { icon: '📷' });
    // In production you would call an OCR endpoint here and then run analysis on extracted text.
  };

  const handleManualSubmit = async (ingredients: string[]) => {
    setAnalyzing(true);
    const productName = 'Manual entry';
    const token = (await supabase.auth.getSession()).data.session?.access_token;
    const isOnline = typeof navigator !== 'undefined' && navigator.onLine;

    try {
      if (isOnline) {
        const result = await scanIngredients(ingredients, productName, token ?? undefined);
        const id = generateOfflineId();
        const cached: CachedScan = {
          id,
          product_name: productName,
          ingredients,
          result: {
            health_label: result.health_label,
            confidence: result.confidence,
            health_score: result.health_score,
            allergens: result.allergens,
            harmful: result.harmful,
            alternatives: result.alternatives,
          },
          created_at: Date.now(),
          synced: true,
          user_id: user?.id,
        };
        await saveScanOffline(cached);
        setRecentScans((prev) => [cached, ...prev.slice(0, 4)]);
        router.push(`/results?id=${id}`);
        return;
      }

      // Offline: use local rule-based / cached logic and save to IndexedDB
      const offlineId = generateOfflineId();
      const offlineResult = {
        health_label: 'Neutral',
        confidence: 0.5,
        health_score: 50,
        allergens: [] as string[],
        harmful: [] as string[],
        alternatives: [] as string[],
      };
      const allergenKeywords = ['nuts', 'peanuts', 'milk', 'eggs', 'wheat', 'soy', 'shellfish', 'fish', 'sesame'];
      const harmfulKeywords = ['hydrogenated', 'high fructose', 'bha', 'bht', 'sodium benzoate'];
      const text = ingredients.join(' ').toLowerCase();
      offlineResult.allergens = allergenKeywords.filter((a) => text.includes(a));
      offlineResult.harmful = harmfulKeywords.filter((h) => text.includes(h));
      if (offlineResult.harmful.length > 0) offlineResult.health_score = Math.max(0, 50 - offlineResult.harmful.length * 15);
      if (offlineResult.allergens.length > 0) offlineResult.health_score = Math.max(0, offlineResult.health_score - 5);

      const cached: CachedScan = {
        id: offlineId,
        product_name: productName,
        ingredients,
        result: offlineResult,
        created_at: Date.now(),
        synced: false,
        user_id: user?.id,
      };
      await saveScanOffline(cached);
      setRecentScans((prev) => [cached, ...prev.slice(0, 4)]);
      router.push(`/results?id=${offlineId}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Analysis failed');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleBmi = async () => {
    const h = parseFloat(height);
    const w = parseFloat(weight);
    if (!h || !w || h <= 0 || w <= 0) {
      toast.error('Enter valid height (cm) and weight (kg)');
      return;
    }
    try {
      const res = await calculateBMI({ height_cm: h, weight_kg: w });
      setBmiResult({ bmi: res.bmi, category: res.category });
      if (user) {
        await supabase.from('profiles').upsert({
          user_id: user.id,
          height_cm: h,
          weight_kg: w,
          bmi_category: res.category,
          goal: goal,
          updated_at: new Date().toISOString(),
        });
      }
      toast.success(`BMI: ${res.bmi.toFixed(1)} — ${res.category}`);
    } catch {
      toast.error('BMI calculation failed');
    }
  };

  const saveGoal = async () => {
    if (!user) return;
    await supabase.from('profiles').upsert({
      user_id: user.id,
      goal,
      updated_at: new Date().toISOString(),
    });
    toast.success('Goal saved');
  };

  if (loading) {
    return (
      <>
        <DashboardNav />
        <main className="mx-auto max-w-6xl px-4 py-8">
          <CardSkeleton />
        </main>
      </>
    );
  }

  if (!user) {
    router.replace('/login');
    return null;
  }

  return (
    <>
      <DashboardNav />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white md:text-3xl">
          Dashboard
        </h1>
        <p className="mt-2 text-slate-600 dark:text-slate-300">
          Scan a product or enter ingredients to get health insights and recommendations.
        </p>

        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <ScanInput
              onImageSelect={handleImageSelect}
              onManualSubmit={handleManualSubmit}
              disabled={analyzing}
            />
          </div>

          <div className="space-y-6">
            {/* BMI */}
            <div className="card">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white">
                <Scale className="h-5 w-5" />
                <h3 className="font-semibold">BMI calculator</h3>
              </div>
              <div className="mt-4 space-y-3">
                <input
                  type="number"
                  placeholder="Height (cm)"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  className="input"
                />
                <input
                  type="number"
                  placeholder="Weight (kg)"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="input"
                />
                <button type="button" onClick={handleBmi} className="btn-primary w-full">
                  Calculate BMI
                </button>
                {bmiResult && (
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Category: <span className="font-medium">{bmiResult.category}</span>
                    {bmiResult.bmi > 0 && ` (${bmiResult.bmi.toFixed(1)})`}
                  </p>
                )}
              </div>
            </div>

            {/* Goal */}
            <div className="card">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white">
                <Target className="h-5 w-5" />
                <h3 className="font-semibold">Goal</h3>
              </div>
              <div className="mt-4 space-y-2">
                {GOALS.map((g) => (
                  <label key={g.id} className="flex cursor-pointer items-center gap-2">
                    <input
                      type="radio"
                      name="goal"
                      value={g.id}
                      checked={goal === g.id}
                      onChange={() => setGoal(g.id)}
                    />
                    <span className="text-sm text-slate-700 dark:text-slate-200">{g.label}</span>
                  </label>
                ))}
                <button type="button" onClick={saveGoal} className="btn-secondary mt-2 w-full text-sm">
                  Save goal
                </button>
              </div>
            </div>

            {/* Recent scans */}
            {recentScans.length > 0 && (
              <div className="card">
                <h3 className="font-semibold text-slate-900 dark:text-white">Recent scans</h3>
                <ul className="mt-3 space-y-2">
                  {recentScans.map((s) => (
                    <li key={s.id}>
                      <button
                        type="button"
                        onClick={() => router.push(`/results?id=${s.id}`)}
                        className="flex w-full items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-left text-sm hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-700"
                      >
                        <span className="truncate text-slate-700 dark:text-slate-200">
                          {s.product_name || s.ingredients.slice(0, 2).join(', ')}
                        </span>
                        <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
