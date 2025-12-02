import { Bot, MessageSquare, Copy, Check, Image as ImageIcon, X, ArrowDown, Paperclip, FileText } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { useEffect, useRef, useState } from "react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { motion, AnimatePresence } from "framer-motion"
import { ThinkingIndicator } from "@/components/ui/thinking-indicator"
import { extractTextFromFile } from "@/lib/file-processor"
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { toast } from "sonner"

interface Message {
    id: string
    role: string
    content: string
    experimental_attachments?: Array<{
        name?: string
        contentType?: string
        url: string
    }>
}

interface ChatInterfaceProps {
    messages: Message[]
    input: string
    handleInputChange: (e: React.ChangeEvent<HTMLInputElement> | React.ChangeEvent<HTMLTextAreaElement>) => void
    handleFormSubmit: (e: React.FormEvent<HTMLFormElement>) => void
    isLoading: boolean
    selectedImage: string | null
    setSelectedImage: (image: string | null) => void
    attachedFileContent: string | null
    setAttachedFileContent: (content: string | null) => void
    attachedFileName: string | null
    setAttachedFileName: (name: string | null) => void
}

export function ChatInterface({
    messages,
    input,
    handleInputChange,
    handleFormSubmit,
    isLoading,
    selectedImage,
    setSelectedImage,
    attachedFileContent,
    setAttachedFileContent,
    attachedFileName,
    setAttachedFileName
}: ChatInterfaceProps) {
    const messagesEndRef = useRef<HTMLDivElement>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)
    const [showScrollButton, setShowScrollButton] = useState(false)
    const isAtBottomRef = useRef(true) // Use ref for immediate access without re-renders
    const scrollContainerRef = useRef<HTMLDivElement>(null)
    const [isProcessingFile, setIsProcessingFile] = useState(false)

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        if (file.type.startsWith('image/')) {
            const reader = new FileReader()
            reader.onloadend = () => {
                setSelectedImage(reader.result as string)
                setAttachedFileContent(null)
                setAttachedFileName(null)
            }
            reader.readAsDataURL(file)
        } else {
            // Document handling
            try {
                setIsProcessingFile(true)
                const text = await extractTextFromFile(file)
                setAttachedFileContent(text)
                setAttachedFileName(file.name)
                setSelectedImage(null)
            } catch (error) {
                console.error("File processing error:", error)
                toast.error("Dosya işlenirken bir hata oluştu.")
            } finally {
                setIsProcessingFile(false)
            }
        }
        // Reset input
        e.target.value = ''
    }

    // Auto-scroll to bottom only if already at bottom
    const scrollToBottom = (behavior: ScrollBehavior = "smooth") => {
        messagesEndRef.current?.scrollIntoView({ behavior })
    }

    useEffect(() => {
        if (isAtBottomRef.current) {
            // Use instant scroll for streaming updates to prevent "fighting" the user
            // Use smooth only for new user messages (which we can't easily distinguish here without more state, 
            // but instant is safer for streaming)
            scrollToBottom("instant")
        }
    }, [messages, isLoading])

    // Handle scroll visibility and position tracking
    const handleScroll = () => {
        if (scrollContainerRef.current) {
            const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current
            const isNearBottom = scrollHeight - scrollTop - clientHeight < 50
            isAtBottomRef.current = isNearBottom
            setShowScrollButton(!isNearBottom)
        }
    }

    return (
        <div className="flex flex-col h-full border rounded-xl bg-background overflow-hidden shadow-sm relative">
            <div className="bg-muted/30 p-4 border-b text-sm font-medium flex items-center gap-2 text-muted-foreground backdrop-blur-sm sticky top-0 z-10">
                <MessageSquare className="h-4 w-4" />
                Canlı Önizleme
            </div>

            <div
                ref={scrollContainerRef}
                onScroll={handleScroll}
                className="flex-1 p-4 md:p-6 space-y-8 overflow-y-auto"
            >
                {messages.length === 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="h-full flex flex-col items-center justify-center text-center text-muted-foreground p-8 opacity-50"
                    >
                        <div className="bg-primary/5 p-6 rounded-full mb-6">
                            <Bot className="h-16 w-16 text-primary/50" />
                        </div>
                        <p className="text-xl font-medium mb-2">Merhaba!</p>
                        <p className="text-base">Botunuzla konuşmaya başlamak için aşağıya bir mesaj yazın.</p>
                    </motion.div>
                )}

                <AnimatePresence mode="popLayout">
                    {messages.map((m, index) => (
                        <motion.div
                            key={m.id}
                            initial={{ opacity: 0, y: 20, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{ duration: 0.3, ease: "easeOut" }}
                            className={cn("flex gap-3 group", m.role === 'user' ? "justify-end" : "justify-start")}
                        >
                            {m.role === 'assistant' && (
                                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-1 border border-primary/20">
                                    <Bot className="h-4 w-4 text-primary" />
                                </div>
                            )}
                            <div className={cn(
                                "p-3.5 rounded-2xl text-sm max-w-[85%] shadow-sm overflow-hidden transition-all duration-200",
                                m.role === 'user'
                                    ? "bg-primary text-primary-foreground rounded-tr-none hover:shadow-md"
                                    : "bg-muted/80 backdrop-blur-sm rounded-tl-none border border-border/50 hover:bg-muted"
                            )}>
                                {m.role === 'user' ? (
                                    <div className="whitespace-pre-wrap">
                                        {m.experimental_attachments?.map((attachment, index) => (
                                            <img
                                                key={index}
                                                src={attachment.url}
                                                alt="User attachment"
                                                className="max-w-full rounded-lg mb-2 max-h-60 object-cover border border-primary-foreground/20"
                                            />
                                        ))}
                                        {m.content}
                                    </div>
                                ) : (
                                    <div className="prose prose-sm dark:prose-invert max-w-none break-words leading-relaxed">
                                        <ReactMarkdown
                                            remarkPlugins={[remarkGfm]}
                                            components={{
                                                code({ node, className, children, ...props }) {
                                                    const match = /language-(\w+)/.exec(className || '')
                                                    const isInline = !match
                                                    const codeString = String(children).replace(/\n$/, '')

                                                    if (!isInline) {
                                                        return (
                                                            <div className="relative my-4 rounded-lg overflow-hidden border border-border/50 bg-zinc-950 shadow-sm group/code">
                                                                <div className="flex items-center justify-between px-4 py-2 bg-zinc-900/50 border-b border-border/50 text-xs text-zinc-400">
                                                                    <span className="font-mono">{match?.[1] || 'code'}</span>
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="icon"
                                                                        className="h-6 w-6 hover:bg-zinc-800 hover:text-zinc-100 transition-colors"
                                                                        onClick={() => {
                                                                            navigator.clipboard.writeText(codeString)
                                                                            toast.success('Kod kopyalandı!')
                                                                        }}
                                                                    >
                                                                        <Copy className="h-3 w-3" />
                                                                    </Button>
                                                                </div>
                                                                <div className="p-4 overflow-x-auto">
                                                                    <SyntaxHighlighter
                                                                        style={vscDarkPlus as any}
                                                                        language={match?.[1]}
                                                                        PreTag="div"
                                                                        customStyle={{ margin: 0, padding: 0, background: 'transparent' }}
                                                                        {...(props as any)}
                                                                    >
                                                                        {codeString}
                                                                    </SyntaxHighlighter>
                                                                </div>
                                                            </div>
                                                        )
                                                    }

                                                    return (
                                                        <code className="bg-muted-foreground/20 rounded px-1.5 py-0.5 font-mono text-xs font-medium" {...props}>
                                                            {children}
                                                        </code>
                                                    )
                                                },
                                                a({ node, children, ...props }) {
                                                    return (
                                                        <a className="text-primary font-medium underline underline-offset-4 hover:text-primary/80 transition-colors" target="_blank" rel="noopener noreferrer" {...props}>
                                                            {children}
                                                        </a>
                                                    )
                                                }
                                            }}
                                        >
                                            {m.content}
                                        </ReactMarkdown>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>

                {isLoading && messages[messages.length - 1]?.role === 'user' && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex gap-3 justify-start"
                    >
                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 border border-primary/20">
                            <Bot className="h-4 w-4 text-primary" />
                        </div>
                        <div className="bg-muted/50 p-3 rounded-2xl rounded-tl-none text-sm flex items-center border border-border/50">
                            <ThinkingIndicator />
                        </div>
                    </motion.div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Scroll to bottom button */}
            <AnimatePresence>
                {showScrollButton && (
                    <motion.button
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        onClick={() => scrollToBottom()}
                        className="absolute bottom-20 right-6 p-2 bg-primary text-primary-foreground rounded-full shadow-lg hover:bg-primary/90 transition-colors z-20"
                    >
                        <ArrowDown className="h-4 w-4" />
                    </motion.button>
                )}
            </AnimatePresence>

            <div className="p-4 border-t bg-background/80 backdrop-blur-md">
                <form onSubmit={handleFormSubmit} className="flex gap-2 items-end">
                    <div className="relative flex-1 bg-muted/50 rounded-3xl border border-input focus-within:ring-2 focus-within:ring-ring focus-within:border-primary transition-all duration-200">
                        {/* Image Preview */}
                        {selectedImage && (
                            <div className="absolute bottom-full left-0 mb-2 p-2 bg-background border rounded-lg shadow-lg animate-in fade-in slide-in-from-bottom-2">
                                <div className="relative">
                                    <img src={selectedImage} alt="Preview" className="h-20 w-20 object-cover rounded-md" />
                                    <button
                                        type="button"
                                        onClick={() => setSelectedImage(null)}
                                        className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-0.5 shadow-sm hover:bg-destructive/90 transition-colors"
                                    >
                                        <X className="h-3 w-3" />
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Document Preview */}
                        {attachedFileName && (
                            <div className="absolute bottom-full left-0 mb-2 p-3 bg-background border rounded-lg shadow-lg animate-in fade-in slide-in-from-bottom-2 flex items-center gap-3">
                                <div className="h-10 w-10 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
                                    <FileText className="h-6 w-6" />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-sm font-medium max-w-[150px] truncate">{attachedFileName}</span>
                                    <span className="text-xs text-muted-foreground">Dosya eklendi</span>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setAttachedFileName(null)
                                        setAttachedFileContent(null)
                                    }}
                                    className="ml-2 bg-muted hover:bg-destructive hover:text-destructive-foreground text-muted-foreground rounded-full p-1 transition-colors"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>
                        )}

                        <Input
                            value={input}
                            onChange={handleInputChange}
                            placeholder={isProcessingFile ? "Dosya işleniyor..." : "Mesajınızı yazın..."}
                            disabled={isProcessingFile}
                            className="rounded-3xl pr-12 border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 py-6"
                        />
                        <input
                            type="file"
                            accept="image/*,.pdf,.docx,.txt"
                            className="hidden"
                            ref={fileInputRef}
                            onChange={handleFileSelect}
                        />
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 text-muted-foreground hover:text-primary rounded-full transition-colors"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isProcessingFile}
                        >
                            {isProcessingFile ? (
                                <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                            ) : (
                                <Paperclip className="h-4 w-4" />
                            )}
                        </Button>
                    </div>
                    <Button
                        type="submit"
                        size="icon"
                        className={cn(
                            "rounded-full h-12 w-12 shrink-0 shadow-sm transition-all duration-200",
                            (input.trim() || selectedImage || attachedFileContent) && !isProcessingFile ? "bg-primary hover:bg-primary/90 scale-100" : "bg-muted text-muted-foreground hover:bg-muted scale-95 opacity-80"
                        )}
                        disabled={isLoading || isProcessingFile || (!input.trim() && !selectedImage && !attachedFileContent)}
                    >
                        <MessageSquare className="h-5 w-5" />
                    </Button>
                </form>
            </div>
        </div>
    )
}
