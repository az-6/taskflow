import { Crown } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * Badge shown next to Pro user's name.
 * @param {{ className?: string }} props
 */
export function ProBadge({ className }) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-violet-500 to-purple-600 px-2 py-0.5 text-[10px] font-semibold text-white shadow-sm',
                className
            )}
        >
            <Crown className="h-2.5 w-2.5" />
            PRO
        </span>
    )
}
