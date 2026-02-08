import { ForgotPasswordForm } from "@/components/auth/forgot-password-form"
import Link from "next/link"
import { ChevronLeft } from "lucide-react"
import { Button } from "@/components/ui/button"

export const metadata = {
    title: "Forgot Password | Apps",
    description: "Reset your password",
}

export default function ForgotPasswordPage() {
    return (
        <div className="flex flex-col space-y-6">
            <div className="flex flex-col space-y-2 text-center">
                <h1 className="text-2xl font-semibold tracking-tight">Forgot Password</h1>
                <p className="text-sm text-muted-foreground">
                    Enter your email address and we will send you a link to reset your password
                </p>
            </div>
            <ForgotPasswordForm />
            <div className="text-center">
                <Button variant="ghost" asChild className="p-0">
                    <Link href="/login" className="flex items-center text-sm text-muted-foreground hover:text-primary">
                        <ChevronLeft className="mr-2 h-4 w-4" />
                        Back to login
                    </Link>
                </Button>
            </div>
        </div>
    )
}
