'use client'

import { useState } from 'react'
import { useProjectMembers, useInviteMember, useRemoveMember } from '@/lib/use-projects'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { UserPlus, X, Crown } from 'lucide-react'

export function MembersPanel({ projectId, project }) {
    const { data: members = [], isLoading } = useProjectMembers(projectId)
    const inviteMember = useInviteMember(projectId)
    const removeMember = useRemoveMember(projectId)
    const [email, setEmail] = useState('')

    const handleInvite = (e) => {
        e.preventDefault()
        if (!email.trim()) return
        inviteMember.mutate({ email: email.trim(), role: 'member' }, {
            onSuccess: () => setEmail(''),
        })
    }

    return (
        <div className="rounded-xl border bg-muted/30 p-4">
            <h3 className="mb-3 font-semibold">Project Members</h3>

            {/* Owner */}
            <div className="mb-2 flex items-center gap-2 rounded-lg bg-background px-3 py-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                    {project.owner?.name?.[0]?.toUpperCase() || 'O'}
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{project.owner?.name || 'Owner'}</p>
                    <p className="text-xs text-muted-foreground truncate">{project.owner?.email}</p>
                </div>
                <span className="flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700 dark:bg-amber-950/40 dark:text-amber-400">
                    <Crown className="h-3 w-3" /> Owner
                </span>
            </div>

            {/* Members */}
            {members.map((m) => (
                <div key={m.id} className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-background">
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-muted text-xs font-bold">
                        {m.user.name?.[0]?.toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{m.user.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{m.user.email}</p>
                    </div>
                    <span className="text-xs text-muted-foreground">{m.role}</span>
                    <button
                        onClick={() => removeMember.mutate(m.userId)}
                        className="rounded p-1 hover:bg-destructive/10 hover:text-destructive"
                    >
                        <X className="h-3.5 w-3.5" />
                    </button>
                </div>
            ))}

            {/* Invite form */}
            <form onSubmit={handleInvite} className="mt-3 flex gap-2">
                <Input
                    type="email"
                    placeholder="Invite by email..."
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-8 text-sm"
                />
                <Button type="submit" size="sm" disabled={inviteMember.isPending} className="gap-1.5">
                    <UserPlus className="h-3.5 w-3.5" />
                    Invite
                </Button>
            </form>
        </div>
    )
}
