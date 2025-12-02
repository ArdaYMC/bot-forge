import { Bot, Plus, Settings, Trash2, MessageSquarePlus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { Bot as BotType } from "@/lib/types"

interface BotSidebarProps {
    bots: BotType[]
    selectedBotId: string | null
    onSelectBot: (botId: string) => void
    onCreateBot: () => void
    onDeleteBot: (e: React.MouseEvent, botId: string) => void
    onNewChat: () => void
    onOpenSettings: () => void
}

export function BotSidebar({
    bots,
    selectedBotId,
    onSelectBot,
    onCreateBot,
    onDeleteBot,
    onNewChat,
    onOpenSettings
}: BotSidebarProps) {
    return (
        <div className="w-64 border-r bg-muted/20 p-4 flex flex-col h-full">
            <div className="flex items-center gap-2 mb-8 px-2">
                <div className="bg-primary/10 p-2 rounded-lg">
                    <Bot className="h-6 w-6 text-primary" />
                </div>
                <h1 className="text-xl font-bold tracking-tight">BotForge</h1>
            </div>

            <div className="space-y-4 flex-1 overflow-hidden flex flex-col">
                <div className="space-y-2 shrink-0">
                    <Button onClick={onCreateBot} className="w-full justify-start gap-2 shadow-sm">
                        <Plus className="h-4 w-4" />
                        Yeni Bot Oluştur
                    </Button>
                    {selectedBotId && (
                        <Button onClick={onNewChat} variant="outline" className="w-full justify-start gap-2 shadow-sm bg-background">
                            <MessageSquarePlus className="h-4 w-4" />
                            Yeni Sohbet
                        </Button>
                    )}
                </div>

                <div className="pt-2 flex-1 flex flex-col overflow-hidden">
                    <h3 className="text-xs font-semibold text-muted-foreground px-2 mb-3 uppercase tracking-wider shrink-0">BOTLARIM</h3>
                    <div className="space-y-1 overflow-y-auto pr-2 flex-1">
                        {bots.length === 0 && (
                            <p className="text-sm text-muted-foreground px-2 italic">Henüz hiç botun yok.</p>
                        )}
                        {bots.map(bot => (
                            <div
                                key={bot.id}
                                onClick={() => onSelectBot(bot.id)}
                                className={cn(
                                    "group flex items-center justify-between w-full p-2 text-sm font-medium rounded-md cursor-pointer transition-colors",
                                    selectedBotId === bot.id ? "bg-primary/10 text-primary" : "hover:bg-muted text-muted-foreground hover:text-foreground"
                                )}
                            >
                                <div className="flex items-center gap-2 truncate">
                                    <Bot className={cn("h-4 w-4 shrink-0", bot.color ? bot.color.replace('bg-', 'text-') : "")} />
                                    <span className="truncate">{bot.name}</span>
                                </div>
                                <button
                                    onClick={(e) => onDeleteBot(e, bot.id)}
                                    className="opacity-0 group-hover:opacity-100 p-1 hover:bg-destructive/10 hover:text-destructive rounded transition-all"
                                >
                                    <Trash2 className="h-3 w-3" />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="mt-auto pt-4 border-t shrink-0">
                <Button variant="ghost" className="w-full justify-start gap-2 text-muted-foreground" onClick={onOpenSettings}>
                    <Settings className="h-4 w-4" />
                    Ayarlar
                </Button>
            </div>
        </div>
    )
}
