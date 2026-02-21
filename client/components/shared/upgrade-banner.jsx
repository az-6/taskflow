'use client'

import { Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useCreatePayment } from '@/lib/use-payment'

/**
 * Banner shown when a Free user hits a limit.
 * @param {{ message: string }} props
 */
export function UpgradeBanner({ message }) {
    const { mutate, isPending } = useCreatePayment()

    const handleUpgrade = () => {
        mutate(undefined, {
            onSuccess: ({ snapToken }) => {
                if (typeof window !== 'undefined' && window.snap) {
                    window.snap.pay(snapToken, {
                        onSuccess: () => (window.location.href = '/payment/success'),
                        onPending: () => (window.location.href = '/payment/success'),
                        onError: () => (window.location.href = '/payment/failed'),
                        onClose: () => {},
                    })
                }
            },
        })
    }

    return (
        <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 dark:border-amber-800/40 dark:bg-amber-950/30">
            <div className="flex items-center gap-3">
                <Zap className="h-4 w-4 shrink-0 text-amber-500" />
                <p className="text-sm text-amber-800 dark:text-amber-200">
                    {message || 'You have reached the Free plan limit.'}
                </p>
            </div>
            <Button
                size="sm"
                onClick={handleUpgrade}
                disabled={isPending}
                className="ml-4 shrink-0 bg-amber-500 text-white hover:bg-amber-600"
            >
                {isPending ? 'Loading...' : 'Upgrade to Pro'}
            </Button>
        </div>
    )
}
