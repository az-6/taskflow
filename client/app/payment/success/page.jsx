import Link from 'next/link'
import { CheckCircle } from 'lucide-react'

export const metadata = { title: 'Payment Successful — TaskFlow' }

export default function PaymentSuccessPage() {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background px-4">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/50">
                <CheckCircle className="h-10 w-10 text-emerald-500" />
            </div>
            <div className="text-center">
                <h1 className="text-2xl font-bold">Payment Successful! 🎉</h1>
                <p className="mt-2 text-muted-foreground">
                    You are now a Pro member. Enjoy unlimited projects and tasks!
                </p>
            </div>
            <Link
                href="/dashboard"
                className="rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
                Go to Dashboard
            </Link>
        </div>
    )
}
