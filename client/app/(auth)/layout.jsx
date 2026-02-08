export default function AuthLayout({
    children,
}) {
    return (
        <div className="flex min-h-screen items-center justify-center bg-muted/50 p-4">
            <div className="w-full max-w-sm rounded-lg bg-background p-6 shadow-lg border">
                {children}
            </div>
        </div>
    )
}
