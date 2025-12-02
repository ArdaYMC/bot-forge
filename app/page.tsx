"use client";

import { Button } from "@/components/ui/button"
import { Bot, Plus, Save, Menu, Maximize2, Minimize2, LogOut, Sun, Moon } from "lucide-react"
import { useState, useEffect } from "react"
import { useTheme } from "next-themes"
import { ChatHistorySidebar } from "@/components/chat-history-sidebar"
import { Bot as BotType, Session } from "@/lib/types"
import { BotSidebar } from "@/components/bot-sidebar"
import { BotConfiguration } from "@/components/bot-configuration"
import { ChatInterface } from "@/components/chat-interface"
import { BOT_TEMPLATES } from "@/lib/constants"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { supabase } from "@/lib/supabase"
import { AuthScreen } from "@/components/auth-screen"
import { Session as SupabaseSession } from "@supabase/supabase-js"
import { toast } from "sonner"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"

export default function Home() {
  const [session, setSession] = useState<SupabaseSession | null>(null)
  const [loadingSession, setLoadingSession] = useState(true)

  // State for bots list and current selection
  const [bots, setBots] = useState<BotType[]>([])
  const [selectedBotId, setSelectedBotId] = useState<string | null>(null)

  // State for UI modes
  const [isChatMode, setIsChatMode] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  // State for bot configuration form
  const [botName, setBotName] = useState("")
  const [botRole, setBotRole] = useState("")
  const [botModel, setBotModel] = useState("gemini-2.5-flash")
  const [botTone, setBotTone] = useState("")
  const [knowledgeBase, setKnowledgeBase] = useState("")
  const [temperature, setTemperature] = useState(0.7)
  const [botColor, setBotColor] = useState("bg-primary")
  const [useWebSearch, setUseWebSearch] = useState(false)
  const { theme, setTheme } = useTheme()

  // API Key State
  const [userApiKey, setUserApiKey] = useState("")
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)

  // Local state for input and messages
  const [inputValue, setInputValue] = useState("")
  const [messages, setMessages] = useState<Array<{ id: string, role: string, content: string, experimental_attachments?: any[] }>>([])
  const [isLoading, setIsLoading] = useState(false)
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [attachedFileContent, setAttachedFileContent] = useState<string | null>(null)
  const [attachedFileName, setAttachedFileName] = useState<string | null>(null)

  // Session State
  const [sessions, setSessions] = useState<Session[]>([])
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null)

  // Load API Key from local storage
  useEffect(() => {
    const storedKey = localStorage.getItem("user_google_api_key")
    if (storedKey) {
      setUserApiKey(storedKey)
    }
  }, [])

  const handleSaveSettings = () => {
    localStorage.setItem("user_google_api_key", userApiKey)
    setIsSettingsOpen(false)
    toast.success("Ayarlar kaydedildi!")
  }

  const handleLocalInputChange = (e: React.ChangeEvent<HTMLInputElement> | React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputValue(e.target.value)
  }

  // Check auth session
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setLoadingSession(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => subscription.unsubscribe()
  }, [])

  // Load bots from Supabase when session exists
  useEffect(() => {
    if (!session) return

    const fetchBots = async () => {
      const { data, error } = await supabase
        .from('bots')
        .select('*')
        .order('created_at', { ascending: true })

      if (error) {
        console.error('Error fetching bots:', error)
      } else if (data) {
        setBots(data.map(b => ({
          ...b,
          createdAt: new Date(b.created_at).getTime(),
          useWebSearch: b.use_web_search
        })))
      }
    }

    fetchBots()
  }, [session])

  // Handle creating a new bot
  const handleCreateBot = async () => {
    if (!session) return

    const newBot = {
      user_id: session.user.id,
      name: "Yeni Bot",
      role: "Sen yardımsever bir asistansın.",
      model: "gemini-2.5-flash",
      color: "bg-blue-500",
      use_web_search: false
    }

    const { data, error } = await supabase
      .from('bots')
      .insert(newBot)
      .select()
      .single()

    if (error) {
      console.error('Error creating bot:', error)
      toast.error('Bot oluşturulurken bir hata oluştu.')
      return
    }

    if (data) {
      const formattedBot: BotType = {
        ...data,
        createdAt: new Date(data.created_at).getTime(),
        useWebSearch: data.use_web_search,
        avatar: "default"
      }
      setBots([...bots, formattedBot])
      setSelectedBotId(formattedBot.id)

      // Reset form
      setBotName(formattedBot.name)
      setBotRole(formattedBot.role)
      setBotModel(formattedBot.model)
      setBotTone("")
      setKnowledgeBase("")
      setBotColor(formattedBot.color || "bg-blue-500")
      setUseWebSearch(false)
      setIsMobileMenuOpen(false)
      setIsChatMode(true)
      toast.success('Bot başarıyla oluşturuldu!')
    }
  }

  const handleCreateFromTemplate = async (template: Partial<BotType>) => {
    if (!session) return

    const newBot = {
      user_id: session.user.id,
      name: template.name || "Yeni Bot",
      role: template.role || "",
      model: template.model || "gemini-2.5-flash",
      color: template.color || "bg-primary",
      tone: template.tone || "",
      knowledge_base: "",
      use_web_search: false
    }

    const { data, error } = await supabase
      .from('bots')
      .insert(newBot)
      .select()
      .single()

    if (error) {
      console.error('Error creating bot from template:', error)
      toast.error('Şablon kullanılırken bir hata oluştu.')
      return
    }

    if (data) {
      const formattedBot: BotType = {
        ...data,
        createdAt: new Date(data.created_at).getTime(),
        useWebSearch: data.use_web_search,
        avatar: "default"
      }
      setBots([...bots, formattedBot])
      setSelectedBotId(formattedBot.id)

      setBotName(formattedBot.name)
      setBotRole(formattedBot.role)
      setBotModel(formattedBot.model)
      setBotTone(formattedBot.tone || "")
      setKnowledgeBase("")
      setBotColor(formattedBot.color || "bg-primary")
      setUseWebSearch(false)
      setIsMobileMenuOpen(false)
      setIsChatMode(true)
      toast.success('Şablon başarıyla uygulandı!')
    }
  }

  // Handle selecting a bot
  const handleSelectBot = (botId: string) => {
    setSelectedBotId(botId)
    const bot = bots.find(b => b.id === botId)
    if (bot) {
      setBotName(bot.name)
      setBotRole(bot.role)
      setBotModel(bot.model || "gemini-2.5-flash")
      setBotTone(bot.tone || "")
      setKnowledgeBase(bot.knowledgeBase || "")
      setBotColor(bot.color || "bg-blue-500")
      setUseWebSearch(bot.useWebSearch || false)

      // Reset sessions and messages when switching bots
      setSessions([])
      setMessages([])
      setSelectedSessionId(null)

      setIsMobileMenuOpen(false)
      setIsChatMode(false)
    }
  }

  // Handle saving bot changes
  const handleSaveBot = async () => {
    if (!selectedBotId || !session) return

    const updates = {
      name: botName,
      role: botRole,
      model: botModel,
      tone: botTone,
      knowledge_base: knowledgeBase,
      color: botColor,
      use_web_search: useWebSearch
    }

    const { error } = await supabase
      .from('bots')
      .update(updates)
      .eq('id', selectedBotId)

    if (error) {
      console.error('Error updating bot:', error)
      toast.error('Bot güncellenirken bir hata oluştu.')
      return
    }

    const updatedBots = bots.map(bot => {
      if (bot.id === selectedBotId) {
        return {
          ...bot,
          ...updates,
          knowledgeBase: knowledgeBase, // map back to camelCase for local state
          useWebSearch: useWebSearch
        }
      }
      return bot
    })
    setBots(updatedBots)
    toast.success("Bot güncellendi!")
  }

  // Handle deleting a bot
  const handleDeleteBot = async (e: React.MouseEvent, botId: string) => {
    e.stopPropagation()
    if (!session) return

    if (confirm("Bu botu silmek istediğinize emin misiniz?")) {
      const { error } = await supabase
        .from('bots')
        .delete()
        .eq('id', botId)

      if (error) {
        console.error('Error deleting bot:', error)
        toast.error('Bot silinirken bir hata oluştu.')
        return
      }

      const newBots = bots.filter(b => b.id !== botId)
      setBots(newBots)
      if (selectedBotId === botId) {
        setSelectedBotId(null)
        setBotName("")
        setBotRole("")
      }
      toast.success('Bot silindi.')
    }
  }

  const handleCreateSession = async () => {
    if (!selectedBotId || !session) return

    const { data, error } = await supabase
      .from('sessions')
      .insert({
        user_id: session.user.id,
        bot_id: selectedBotId,
        title: 'Yeni Sohbet'
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating session:', error)
      toast.error('Yeni sohbet oluşturulamadı.')
      return
    }

    if (data) {
      setSessions([data, ...sessions])
      handleSelectSession(data.id)
    }
  }

  const handleDeleteSession = async (e: React.MouseEvent, sessionId: string) => {
    e.stopPropagation()
    if (!confirm("Bu sohbeti silmek istediğinize emin misiniz?")) return

    const { error } = await supabase
      .from('sessions')
      .delete()
      .eq('id', sessionId)

    if (error) {
      console.error('Error deleting session:', error)
      toast.error('Sohbet silinemedi.')
      return
    }

    const newSessions = sessions.filter(s => s.id !== sessionId)
    setSessions(newSessions)

    if (selectedSessionId === sessionId) {
      if (newSessions.length > 0) {
        handleSelectSession(newSessions[0].id)
      } else {
        setSelectedSessionId(null)
        setMessages([])
      }
    }
    toast.success('Sohbet silindi.')
  }

  const handleSelectSession = async (sessionId: string) => {
    setSelectedSessionId(sessionId)
    setIsLoading(true)

    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true })

    if (error) {
      console.error('Error fetching messages:', error)
      toast.error('Mesajlar yüklenemedi.')
    } else if (data) {
      setMessages(data.map(m => ({
        id: m.id,
        role: m.role,
        content: m.content
      })))
    }
    setIsLoading(false)
  }

  // Update handleFormSubmit to use sessions
  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if ((!inputValue?.trim() && !selectedImage && !attachedFileContent) || isLoading) return;

    let currentSessionId = selectedSessionId

    // Create session if doesn't exist
    if (!currentSessionId && selectedBotId && session) {
      const { data, error } = await supabase
        .from('sessions')
        .insert({
          user_id: session.user.id,
          bot_id: selectedBotId,
          title: inputValue.slice(0, 30) + (inputValue.length > 30 ? '...' : '')
        })
        .select()
        .single()

      if (error) {
        console.error('Error creating auto session:', error)
        toast.error('Oturum hatası.')
        return
      }
      if (data) {
        setSessions([data, ...sessions])
        currentSessionId = data.id
        setSelectedSessionId(data.id)
      }
    }

    let finalContent = inputValue;
    if (attachedFileContent) {
      finalContent += `\n\n--- Attached File: ${attachedFileName} ---\n${attachedFileContent}`;
    }

    const userMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: finalContent,
      experimental_attachments: selectedImage ? [{
        name: 'image',
        contentType: selectedImage.split(';')[0].split(':')[1],
        url: selectedImage
      }] : undefined
    }

    // Add user message immediately
    setMessages(prev => [...prev, userMessage])
    setInputValue("")
    setSelectedImage(null)
    setAttachedFileContent(null)
    setAttachedFileName(null)
    setIsLoading(true)

    // Create assistant message placeholder
    const assistantMessageId = crypto.randomUUID()

    setMessages(prev => [...prev, {
      id: assistantMessageId,
      role: 'assistant',
      content: ''
    }])

    // Save user message to Supabase
    if (selectedBotId && session && currentSessionId) {
      await supabase.from('messages').insert({
        bot_id: selectedBotId,
        user_id: session.user.id,
        session_id: currentSessionId,
        role: 'user',
        content: finalContent
      })
    }

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messages: [...messages, userMessage],
          system_prompt: `${botRole}\n\nTONE/STYLE: ${botTone}`,
          model: botModel,
          knowledgeBase: knowledgeBase,
          useWebSearch: useWebSearch,
          apiKey: userApiKey // Pass the user's API key
        })
      })

      if (!response.ok) {
        throw new Error('Failed to fetch response')
      }

      // Handle streaming with buffer
      const reader = response.body?.getReader()
      if (!reader) throw new Error('No response body')

      const decoder = new TextDecoder()
      let fullText = ''
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value, { stream: true })
        buffer += chunk

        const lines = buffer.split('\n')
        // Keep the last line in buffer if it's incomplete
        buffer = lines.pop() || ''

        for (const line of lines) {
          if (line.trim() === '') continue

          if (line.startsWith('0:')) {
            try {
              // Format: 0:"text" -> Parse the JSON string part
              const jsonStr = line.substring(2)
              // Handle potential double quotes wrapping if needed, but standard is 0:"text"
              const text = JSON.parse(jsonStr)
              fullText += text
            } catch (e) {
              console.error('Error parsing stream line:', line, e)
            }
          } else {
            // Fallback for raw text or other formats
            if (line.trim()) {
              fullText += line
              fullText += '\n'
            }
          }
        }

        // Update UI with whatever we have so far
        setMessages(prev => prev.map(m =>
          m.id === assistantMessageId
            ? { ...m, content: fullText }
            : m
        ))
      }

      // Save assistant message to Supabase
      if (selectedBotId && session && currentSessionId) {
        await supabase.from('messages').insert({
          bot_id: selectedBotId,
          user_id: session.user.id,
          session_id: currentSessionId,
          role: 'assistant',
          content: fullText
        })
      }

    } catch (error) {
      console.error('Chat error:', error)
      // Remove failed assistant message
      setMessages(prev => prev.filter(m => m.id !== assistantMessageId))
      toast.error('Mesaj gönderilirken bir hata oluştu. Lütfen tekrar deneyin.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    setBots([])
    setSelectedBotId(null)
  }

  if (loadingSession) {
    return <div className="h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>
  }

  if (!session) {
    return <AuthScreen />
  }

  return (
    <div className="flex h-screen bg-background text-foreground">
      {/* Settings Dialog */}
      <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ayarlar</DialogTitle>
            <DialogDescription>
              Uygulama genel ayarlarını buradan yapılandırabilirsiniz.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Google API Anahtarı</label>
              <Input
                type="password"
                value={userApiKey}
                onChange={(e) => setUserApiKey(e.target.value)}
                placeholder="AI Studio'dan aldığınız API anahtarını girin"
              />
              <p className="text-xs text-muted-foreground">
                Kendi API anahtarınızı kullanmak için buraya girin. Boş bırakırsanız sistem varsayılanını kullanmaya çalışır (varsa).
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleSaveSettings}>Kaydet</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Desktop Sidebar */}
      <div className="hidden md:flex h-full">
        <BotSidebar
          bots={bots}
          selectedBotId={selectedBotId}
          onSelectBot={handleSelectBot}
          onCreateBot={handleCreateBot}
          onDeleteBot={handleDeleteBot}
          onNewChat={() => {
            setMessages([])
            setSelectedSessionId(null)
          }}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {selectedBotId ? (
          <>
            <header className="h-16 border-b flex items-center px-4 md:px-6 justify-between bg-background/50 backdrop-blur-sm shrink-0">
              <div className="flex items-center gap-3">
                {/* Mobile Menu Trigger */}
                <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
                  <SheetTrigger asChild>
                    <Button variant="ghost" size="icon" className="md:hidden -ml-2">
                      <Menu className="h-5 w-5" />
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="p-0 w-72">
                    <BotSidebar
                      bots={bots}
                      selectedBotId={selectedBotId}
                      onSelectBot={handleSelectBot}
                      onCreateBot={handleCreateBot}
                      onDeleteBot={handleDeleteBot}
                      onNewChat={() => {
                        setMessages([]);
                        setSelectedSessionId(null);
                        setIsMobileMenuOpen(false);
                      }}
                      onOpenSettings={() => {
                        setIsSettingsOpen(true);
                        setIsMobileMenuOpen(false);
                      }}
                    />
                  </SheetContent>
                </Sheet>

                <div className={`p-2 rounded-lg ${botColor} bg-opacity-20`}>
                  <Bot className={`h-5 w-5 ${botColor.replace('bg-', 'text-')}`} />
                </div>
                <div className="flex flex-col">
                  <h2 className="font-semibold text-lg leading-none">{botName || "İsimsiz Bot"}</h2>
                  <span className="text-[10px] px-1.5 py-0.5 bg-primary/10 text-primary rounded-full font-medium w-fit mt-1">
                    {isChatMode ? "Sohbet Modu" : "Düzenleme Modu"}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2 hidden sm:flex"
                  onClick={() => setIsChatMode(!isChatMode)}
                >
                  {isChatMode ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                  {isChatMode ? "Düzenle" : "Sohbet Et"}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="sm:hidden"
                  onClick={() => setIsChatMode(!isChatMode)}
                >
                  {isChatMode ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                </Button>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                  className="mr-2"
                >
                  <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                  <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                  <span className="sr-only">Toggle theme</span>
                </Button>

                <Button onClick={handleSaveBot} size="sm" className="gap-2">
                  <Save className="h-4 w-4" />
                  <span className="hidden sm:inline">Kaydet</span>
                </Button>
              </div>
            </header>

            <main className="flex-1 p-4 md:p-6 overflow-hidden">
              <div className={`grid gap-6 h-full ${isChatMode ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'}`}>
                {/* Configuration Panel */}
                <div className={`h-full overflow-hidden flex flex-col gap-4 ${isChatMode ? 'hidden' : ''}`}>
                  <BotConfiguration
                    botName={botName}
                    setBotName={setBotName}
                    botRole={botRole}
                    setBotRole={setBotRole}
                    botModel={botModel}
                    setBotModel={setBotModel}
                    botTone={botTone}
                    setBotTone={setBotTone}
                    knowledgeBase={knowledgeBase}
                    setKnowledgeBase={setKnowledgeBase}
                    temperature={temperature}
                    setTemperature={setTemperature}
                    botColor={botColor}
                    setBotColor={setBotColor}
                    useWebSearch={useWebSearch}
                    setUseWebSearch={setUseWebSearch}
                    botId={selectedBotId}
                  />
                </div>

                {/* Chat Panel */}
                <div className={`h-full flex ${isChatMode ? 'w-full' : 'h-[500px] lg:h-full'}`}>
                  {/* Chat History Sidebar - Only visible in Chat Mode */}
                  {isChatMode && (
                    <div className="hidden md:block h-full mr-4">
                      <ChatHistorySidebar
                        sessions={sessions}
                        selectedSessionId={selectedSessionId}
                        onSelectSession={handleSelectSession}
                        onCreateSession={handleCreateSession}
                        onDeleteSession={handleDeleteSession}
                      />
                    </div>
                  )}

                  <div className="flex-1 h-full">
                    <ChatInterface
                      messages={messages}
                      input={inputValue}
                      handleInputChange={handleLocalInputChange}
                      handleFormSubmit={handleFormSubmit}
                      isLoading={isLoading}
                      selectedImage={selectedImage}
                      setSelectedImage={setSelectedImage}
                      attachedFileContent={attachedFileContent}
                      setAttachedFileContent={setAttachedFileContent}
                      attachedFileName={attachedFileName}
                      setAttachedFileName={setAttachedFileName}
                    />
                  </div>
                </div>
              </div>
            </main>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground p-8 relative overflow-y-auto">
            <div className="absolute top-4 right-4">
              <Button variant="ghost" size="sm" onClick={handleSignOut} className="gap-2 text-muted-foreground hover:text-destructive">
                <LogOut className="h-4 w-4" />
                Çıkış Yap
              </Button>
            </div>
            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden absolute top-4 left-4">
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0 w-72">
                <BotSidebar
                  bots={bots}
                  selectedBotId={selectedBotId}
                  onSelectBot={handleSelectBot}
                  onCreateBot={handleCreateBot}
                  onDeleteBot={handleDeleteBot}
                  onNewChat={() => {
                    setMessages([]);
                    setSelectedSessionId(null);
                    setIsMobileMenuOpen(false);
                  }}
                  onOpenSettings={() => {
                    setIsSettingsOpen(true);
                    setIsMobileMenuOpen(false);
                  }}
                />
              </SheetContent>
            </Sheet>

            <div className="max-w-4xl w-full flex flex-col items-center gap-8">
              <div className="text-center space-y-4">
                <div className="bg-muted/30 p-6 rounded-full inline-block mb-2">
                  <Bot className="h-12 w-12 text-muted-foreground/50" />
                </div>
                <h2 className="text-3xl font-bold text-foreground">BotForge'a Hoş Geldiniz</h2>
                <p className="max-w-md mx-auto text-muted-foreground">
                  Kendi yapay zeka asistanınızı oluşturmak için sıfırdan başlayın veya hazır şablonlardan birini seçin.
                </p>
                <Button onClick={handleCreateBot} size="lg" className="gap-2 shadow-lg hover:shadow-xl transition-all mt-4">
                  <Plus className="h-5 w-5" />
                  Sıfırdan Bot Oluştur
                </Button>
              </div>

              <div className="w-full space-y-4">
                <div className="flex items-center gap-4">
                  <div className="h-px flex-1 bg-border" />
                  <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Veya bir şablon seçin</span>
                  <div className="h-px flex-1 bg-border" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                  {BOT_TEMPLATES.map((template, index) => (
                    <Card
                      key={index}
                      className="cursor-pointer hover:border-primary/50 hover:shadow-md transition-all group"
                      onClick={() => handleCreateFromTemplate(template)}
                    >
                      <CardHeader className="flex flex-row items-center gap-4 space-y-0 pb-2">
                        <div className={`p-2 rounded-lg ${template.color} bg-opacity-10 group-hover:bg-opacity-20 transition-colors`}>
                          <Bot className={`h-5 w-5 ${template.color?.replace('bg-', 'text-')}`} />
                        </div>
                        <div className="flex-1">
                          <CardTitle className="text-base">{template.name}</CardTitle>
                          <CardDescription className="text-xs">{template.tone}</CardDescription>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {template.role}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
