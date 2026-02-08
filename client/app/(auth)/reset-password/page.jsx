import { ResetPasswordForm } from "@/components/auth/reset-password-form"
import Link from "next/link"
import { ChevronLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { redirect } from "next/navigation"

export const metadata = {
    title: "Reset Password | Apps",
    description: "Reset your password",
}

export default async function ResetPasswordPage(props) {
    const searchParams = await props.searchParams;
    const params = await props.params;
    const token = params?.token || searchParams?.token?.toString();
    if (!token) {
        redirect("/login");
    }

    return (
        <div className="flex flex-col space-y-6">
            <div className="flex flex-col space-y-2 text-center">
                <h1 className="text-2xl font-semibold tracking-tight">Reset Password</h1>
                <p className="text-sm text-muted-foreground">
                    Enter your new password to reset your password
                </p>
            </div>
            <ResetPasswordForm token={token || ""} />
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
