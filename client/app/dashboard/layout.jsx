import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { DashboardSidebar } from '@/components/dashboard/sidebar'
import { ModeToggle } from '@/components/mode-toggle'

export default async function DashboardLayout({ children }) {
    // Forward cookies dari browser ke server untuk validasi sesi
    const cookieStore = await cookies()
    const cookieHeader = cookieStore.getAll()
        .map((c) => `${c.name}=${c.value}`)
        .join('; ')

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/get-session`, {
        headers: { cookie: cookieHeader },
        cache: 'no-store',
    })

    const session = await res.json()

    if (!session?.user) {
        redirect('/login')
    }

    const user = session.user

    return (
        <div className="flex h-screen overflow-hidden">
            <DashboardSidebar user={user} />
            <div className="flex flex-1 flex-col overflow-hidden">
                {/* Topbar */}
                <header className="flex h-14 shrink-0 items-center justify-end border-b px-4 lg:px-6">
                    <ModeToggle />
                </header>
                {/* Main content */}
                <main className="flex-1 overflow-y-auto p-4 lg:p-6">
                    {children}
                </main>
            </div>
        </div>
    )
}
