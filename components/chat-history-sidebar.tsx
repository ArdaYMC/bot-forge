import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { MessageSquare, Plus, Trash2 } from "lucide-react"
import { Session } from "@/lib/types"
import { cn } from "@/lib/utils"
import { formatDistanceToNow } from "date-fns"
import { tr } from "date-fns/locale"

interface ChatHistorySidebarProps {
    sessions: Session[]
    selectedSessionId: string | null
    onSelectSession: (sessionId: string) => void
    onCreateSession: () => void
    onDeleteSession: (e: React.MouseEvent, sessionId: string) => void
}

export function ChatHistorySidebar({
    sessions,
    selectedSessionId,
    onSelectSession,
    onCreateSession,
    onDeleteSession
}: ChatHistorySidebarProps) {
    return (
        <div className="flex flex-col h-full border-r bg-muted/10 w-64 shrink-0">
            <div className="p-4 border-b">
                <Button onClick={onCreateSession} className="w-full justify-start gap-2" variant="default">
                    <Plus className="h-4 w-4" />
                    Yeni Sohbet
                </Button>
            </div>
            <ScrollArea className="flex-1">
                <div className="p-2 space-y-2">
                    {sessions.length === 0 ? (
                        <div className="text-center text-sm text-muted-foreground p-4">
                            Henüz sohbet geçmişi yok.
                        </div>
                    ) : (
                        sessions.map((session) => (
                            <div
                                key={session.id}
                                onClick={() => onSelectSession(session.id)}
                                className={cn(
                                    "group flex items-center justify-between w-full p-3 text-sm rounded-lg cursor-pointer transition-colors hover:bg-accent",
                                    selectedSessionId === session.id ? "bg-accent text-accent-foreground" : "text-muted-foreground"
                                )}
                            >
                                <div className="flex items-center gap-3 overflow-hidden">
                                    <MessageSquare className="h-4 w-4 shrink-0" />
                                    <div className="flex flex-col overflow-hidden">
                                        <span className="truncate font-medium">
                                            {session.title || "Yeni Sohbet"}
                                        </span>
                                        <span className="text-[10px] text-muted-foreground/70 truncate">
                                            {formatDistanceToNow(new Date(session.created_at), { addSuffix: true, locale: tr })}
                                        </span>
                                    </div>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                                    onClick={(e) => onDeleteSession(e, session.id)}
                                >
                                    <Trash2 className="h-3 w-3 text-muted-foreground hover:text-destructive" />
                                </Button>
                            </div>
                        ))
                    )}
                </div>
            </ScrollArea>
        </div>
    )
}
