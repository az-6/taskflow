"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { authClient } from "@/lib/auth-client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

const forgotPasswordSchema = z.object({
    email: z.string().email({ message: "Invalid email address" }),
})

export function ForgotPasswordForm() {
    const [isLoading, setIsLoading] = useState(false)
    const [isSuccess, setIsSuccess] = useState(false)

    const form = useForm({
        resolver: zodResolver(forgotPasswordSchema),
        defaultValues: {
            email: "",
        },
    })

    async function onSubmit(values) {
        setIsLoading(true)
        await authClient.requestPasswordReset({
            email: values.email,
            redirectTo: "/reset-password", // Page to handle reset
        }, {
            onSuccess: () => {
                setIsLoading(false)
                setIsSuccess(true)
                toast.success("Reset link sent to your email")
            },
            onError: (ctx) => {
                setIsLoading(false)
                toast.error(ctx.error.message || "Something went wrong")
            },
        })
    }

    if (isSuccess) {
        return (
            <div className="text-center text-sm">
                <p>Check your email for a reset link.</p>
                <Button variant="link" onClick={() => setIsSuccess(false)}>
                    Try another email
                </Button>
            </div>
        )
    }

    return (
        <div className="grid gap-6">
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Email</FormLabel>
                                <FormControl>
                                    <Input placeholder="name@example.com" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <Button type="submit" className="w-full" disabled={isLoading}>
                        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Send Reset Link
                    </Button>
                </form>
            </Form>
        </div>
    )
}
