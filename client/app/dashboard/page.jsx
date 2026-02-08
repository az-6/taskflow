"use client"

import { authClient } from "@/lib/auth-client"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"
import { useState } from "react"
import { ModeToggle } from "@/components/mode-toggle"

export default function DashboardPage() {
    const router = useRouter()
    const [isPending, setIsPending] = useState(false)
    const { data: session } = authClient.useSession()

    const handleLogout = async () => {
        setIsPending(true)
        await authClient.signOut({
            fetchOptions: {
                onSuccess: () => {
                    setIsPending(false)
                    router.push("/login")
                    router.refresh()
                },
            },
        })
    }

    return (
        <div className="flex min-h-screen flex-col items-center justify-center p-24">
            <div className="z-10 max-w-5xl w-full items-center justify-between font-mono text-sm lg:flex">
                <div className="flex flex-col gap-4 items-center w-full">
                    <h1 className="text-4xl font-bold">Dashboard</h1>
                    <p className="text-xl">Welcome, {session?.user.name}</p>
                    <div className="p-4 border rounded-lg bg-card text-card-foreground shadow-sm w-full max-w-md">
                        <pre className="whitespace-pre-wrap break-all">
                            {JSON.stringify(session?.user, null, 2)}
                        </pre>
                    </div>
                    <div className="flex gap-4 items-center">
                        <Button onClick={handleLogout} disabled={isPending}>
                            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Logout
                        </Button>
                        <ModeToggle />
                    </div>
                </div>
            </div>
        </div>
    )
}
