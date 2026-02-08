import { LoginForm } from "@/components/auth/login-form"

export const metadata = {
    title: "Login | Apps",
    description: "Login to your account",
}

export default function LoginPage() {
    return (
        <div className="flex flex-col space-y-6">
            <div className="flex flex-col space-y-2 text-center">
                <h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1>
                <p className="text-sm text-muted-foreground">
                    Enter your email to sign in to your account
                </p>
            </div>
            <LoginForm />
        </div>
    )
}
