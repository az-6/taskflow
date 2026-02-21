import Link from 'next/link'
import { XCircle } from 'lucide-react'

export const metadata = { title: 'Payment Failed — TaskFlow' }

export default function PaymentFailedPage() {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background px-4">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-red-100 dark:bg-red-950/50">
                <XCircle className="h-10 w-10 text-red-500" />
            </div>
            <div className="text-center">
                <h1 className="text-2xl font-bold">Payment Failed</h1>
                <p className="mt-2 text-muted-foreground">
                    Something went wrong with your payment. Please try again.
                </p>
            </div>
            <div className="flex gap-3">
                <Link
                    href="/pricing"
                    className="rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                >
                    Try Again
                </Link>
                <Link
                    href="/dashboard"
                    className="rounded-lg border px-6 py-2.5 text-sm font-medium hover:bg-accent"
                >
                    Go to Dashboard
                </Link>
            </div>
        </div>
    )
}
