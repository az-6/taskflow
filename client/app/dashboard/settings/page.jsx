'use client'

import { usePaymentStatus, useCreatePayment } from '@/lib/use-payment'
import { authClient } from '@/lib/auth-client'
import { ProBadge } from '@/components/shared/pro-badge'
import { Button } from '@/components/ui/button'
import { Crown, CheckCircle, Calendar, CreditCard, LogOut } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function SettingsPage() {
    const router = useRouter()
    const { data: paymentData, isLoading } = usePaymentStatus()
    const createPayment = useCreatePayment()
    const subscription = paymentData?.subscription
    const isPro = subscription?.subscriptionTier === 'pro'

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

    const handleLogout = async () => {
        await authClient.signOut()
        router.push('/login')
    }

    if (isLoading) {
        return <div className="flex h-64 items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>
    }

    return (
        <div className="mx-auto max-w-2xl space-y-8">
            <div>
                <h1 className="text-2xl font-bold">Settings</h1>
                <p className="text-sm text-muted-foreground">Manage your account and subscription</p>
            </div>

            {/* Subscription Card */}
            <div className={`rounded-2xl border p-6 ${isPro ? 'border-violet-200 bg-gradient-to-br from-violet-50 to-purple-50 dark:border-violet-800/30 dark:from-violet-950/30 dark:to-purple-950/30' : ''}`}>
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2">
                            <h2 className="text-lg font-bold">Subscription</h2>
                            {isPro ? (
                                <ProBadge />
                            ) : (
                                <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                                    FREE
                                </span>
                            )}
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {isPro ? 'You have full access to all Pro features.' : 'Upgrade to Pro for unlimited access.'}
                        </p>
                    </div>
                    {isPro && <Crown className="h-8 w-8 text-violet-500" />}
                </div>

                {isPro ? (
                    <div className="mt-4 space-y-2 text-sm">
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <Calendar className="h-4 w-4" />
                            <span>Active since: {subscription?.subscriptionStartDate ? new Date(subscription.subscriptionStartDate).toLocaleDateString() : '—'}</span>
                        </div>
                        {subscription?.subscriptionExpiryDate && (
                            <div className="flex items-center gap-2 text-muted-foreground">
                                <CheckCircle className="h-4 w-4 text-emerald-500" />
                                <span>Valid until: {new Date(subscription.subscriptionExpiryDate).toLocaleDateString()}</span>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="mt-4">
                        <div className="mb-4 grid grid-cols-2 gap-2 text-sm">
                            {['Unlimited projects', 'Unlimited tasks', 'Drag & drop kanban', 'Priority support'].map((f) => (
                                <div key={f} className="flex items-center gap-2 text-muted-foreground">
                                    <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
                                    {f}
                                </div>
                            ))}
                        </div>
                        <Button
                            onClick={handleUpgrade}
                            disabled={createPayment.isPending}
                            className="gap-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white border-0"
                        >
                            <CreditCard className="h-4 w-4" />
                            {createPayment.isPending ? 'Loading...' : 'Upgrade to Pro — Rp 99.000'}
                        </Button>
                    </div>
                )}
            </div>

            {/* Payment history */}
            {paymentData?.payments?.length > 0 && (
                <div>
                    <h2 className="mb-3 text-lg font-bold">Payment History</h2>
                    <div className="rounded-xl border overflow-hidden">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b bg-muted/50">
                                    <th className="px-4 py-2 text-left font-medium">Order ID</th>
                                    <th className="px-4 py-2 text-left font-medium">Amount</th>
                                    <th className="px-4 py-2 text-left font-medium">Status</th>
                                    <th className="px-4 py-2 text-left font-medium">Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {paymentData.payments.map((p) => (
                                    <tr key={p.id} className="border-b last:border-0">
                                        <td className="px-4 py-3 font-mono text-xs">{p.orderId}</td>
                                        <td className="px-4 py-3">Rp {p.amount.toLocaleString('id-ID')}</td>
                                        <td className="px-4 py-3">
                                            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${p.status === 'success' ? 'bg-emerald-100 text-emerald-700' : 'bg-muted text-muted-foreground'}`}>
                                                {p.status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-muted-foreground">
                                            {new Date(p.createdAt).toLocaleDateString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Danger zone */}
            <div className="rounded-xl border border-destructive/30 p-4">
                <h3 className="mb-1 font-semibold text-destructive">Danger Zone</h3>
                <p className="mb-3 text-sm text-muted-foreground">Sign out of your account.</p>
                <Button variant="destructive" size="sm" onClick={handleLogout} className="gap-2">
                    <LogOut className="h-4 w-4" />
                    Sign Out
                </Button>
            </div>
        </div>
    )
}
