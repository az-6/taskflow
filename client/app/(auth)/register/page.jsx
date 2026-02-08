import { RegisterForm } from "@/components/auth/register-form"

export const metadata = {
    title: "Create an Account | Apps",
    description: "Create an account to get started",
}

export default function RegisterPage() {
    return (
        <div className="flex flex-col space-y-6">
            <div className="flex flex-col space-y-2 text-center">
                <h1 className="text-2xl font-semibold tracking-tight">Create an account</h1>
                <p className="text-sm text-muted-foreground">
                    Enter your email below to create your account
                </p>
            </div>
            <RegisterForm />
        </div>
    )
}
