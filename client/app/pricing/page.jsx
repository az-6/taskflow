'use client'

import { useCreatePayment } from '@/lib/use-payment'
import { usePaymentStatus } from '@/lib/use-payment'
import { Button } from '@/components/ui/button'
import { Check, Crown, Zap } from 'lucide-react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

const FREE_FEATURES = [
    'Up to 3 projects',
    'Up to 10 tasks per project',
    'Kanban & List view',
    'Due dates & priorities',
    'Team collaboration',
    'Email due date reminders',
]

const PRO_FEATURES = [
    'Unlimited projects',
    'Unlimited tasks',
    'Kanban & List view',
    'Due dates & priorities',
    'Team collaboration',
    'Email due date reminders',
    'Drag & drop reordering',
    'Priority support',
]

export default function PricingPage() {
    const router = useRouter()
    const createPayment = useCreatePayment()
    const { data: paymentData } = usePaymentStatus()
    const isPro = paymentData?.subscription?.subscriptionTier === 'pro'

    const handleUpgrade = () => {
        createPayment.mutate(undefined, {
            onSuccess: ({ snapToken }) => {
                if (typeof window !== 'undefined' && window.snap) {
                    window.snap.pay(snapToken, {
                        onSuccess: () => router.push('/payment/success'),
                        onPending: () => router.push('/payment/success'),
                        onError: () => router.push('/payment/failed'),
                        onClose: () => {},
                    })
                }
            },
        })
    }

    return (
        <div className="min-h-screen bg-background px-4 py-16">
            <div className="mx-auto max-w-4xl">
                {/* Header */}
                <div className="mb-12 text-center">
                    <h1 className="text-4xl font-bold tracking-tight">Simple, Transparent Pricing</h1>
                    <p className="mt-3 text-lg text-muted-foreground">
                        Start for free. Upgrade when you&apos;re ready.
                    </p>
                </div>

                {/* Pricing cards */}
                <div className="grid gap-6 md:grid-cols-2">
                    {/* Free */}
                    <div className="flex flex-col rounded-2xl border bg-card p-8 shadow-sm">
                        <div className="mb-6">
                            <div className="mb-2 flex items-center gap-2">
                                <Zap className="h-5 w-5 text-muted-foreground" />
                                <h2 className="text-xl font-bold">Free</h2>
                            </div>
                            <div className="flex items-end gap-1">
                                <span className="text-4xl font-extrabold">Rp 0</span>
                                <span className="mb-1 text-muted-foreground">/forever</span>
                            </div>
                            <p className="mt-2 text-sm text-muted-foreground">
                                Perfect for personal projects and small teams.
                            </p>
                        </div>

                        <ul className="mb-8 flex-1 space-y-2.5">
                            {FREE_FEATURES.map((f) => (
                                <li key={f} className="flex items-center gap-2.5 text-sm text-muted-foreground">
                                    <Check className="h-4 w-4 shrink-0 text-emerald-500" />
                                    {f}
                                </li>
                            ))}
                        </ul>

                        {!isPro ? (
                            <Link href="/dashboard" className="flex w-full items-center justify-center rounded-lg border py-2.5 text-sm font-medium transition hover:bg-accent">
                                Current Plan
                            </Link>
                        ) : (
                            <div className="rounded-lg border py-2.5 text-center text-sm text-muted-foreground">
                                Downgraded on expiry
                            </div>
                        )}
                    </div>

                    {/* Pro */}
                    <div className="relative flex flex-col rounded-2xl border-2 border-violet-500 bg-gradient-to-br from-violet-50 to-purple-50 p-8 shadow-lg dark:from-violet-950/40 dark:to-purple-950/40">
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                            <span className="rounded-full bg-gradient-to-r from-violet-600 to-purple-600 px-4 py-1 text-xs font-bold text-white shadow">
                                MOST POPULAR
                            </span>
                        </div>

                        <div className="mb-6">
                            <div className="mb-2 flex items-center gap-2">
                                <Crown className="h-5 w-5 text-violet-500" />
                                <h2 className="text-xl font-bold">Pro</h2>
                            </div>
                            <div className="flex items-end gap-1">
                                <span className="text-4xl font-extrabold">Rp 99.000</span>
                                <span className="mb-1 text-muted-foreground">/lifetime</span>
                            </div>
                            <p className="mt-2 text-sm text-muted-foreground">
                                One-time payment. Full access forever.
                            </p>
                        </div>

                        <ul className="mb-8 flex-1 space-y-2.5">
                            {PRO_FEATURES.map((f) => (
                                <li key={f} className="flex items-center gap-2.5 text-sm">
                                    <Check className="h-4 w-4 shrink-0 text-violet-500" />
                                    {f}
                                </li>
                            ))}
                        </ul>

                        {isPro ? (
                            <div className="flex items-center justify-center gap-2 rounded-lg bg-emerald-500 py-2.5 text-sm font-semibold text-white">
                                <Check className="h-4 w-4" /> Current Plan
                            </div>
                        ) : (
                            <Button
                                onClick={handleUpgrade}
                                disabled={createPayment.isPending}
                                className="w-full bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white border-0 text-base py-6 shadow-lg"
                            >
                                {createPayment.isPending ? 'Loading...' : '✦ Upgrade to Pro'}
                            </Button>
                        )}
                    </div>
                </div>

                <p className="mt-8 text-center text-sm text-muted-foreground">
                    Secure payment powered by{' '}
                    <span className="font-semibold text-foreground">Midtrans</span>. No subscription, no hidden fees.
                </p>
            </div>
        </div>
    )
}
