import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Upload } from "lucide-react"
import { cn } from "@/lib/utils"
import { extractTextFromFile } from "@/lib/file-processor"

interface BotConfigurationProps {
    botName: string
    setBotName: (value: string) => void
    botRole: string
    setBotRole: (value: string) => void
    botModel: string
    setBotModel: (value: string) => void
    botTone: string
    setBotTone: (value: string) => void
    knowledgeBase: string
    setKnowledgeBase: (value: string) => void
    temperature: number
    setTemperature: (value: number) => void
    botColor: string
    setBotColor: (value: string) => void
    useWebSearch: boolean
    setUseWebSearch: (value: boolean) => void
    botId: string | null
}

const PRESET_COLORS = [
    "bg-red-500", "bg-orange-500", "bg-amber-500", "bg-yellow-500", "bg-lime-500",
    "bg-green-500", "bg-emerald-500", "bg-teal-500", "bg-cyan-500", "bg-sky-500",
    "bg-blue-500", "bg-indigo-500", "bg-violet-500", "bg-purple-500", "bg-fuchsia-500",
    "bg-pink-500", "bg-rose-500", "bg-slate-500"
]

export function BotConfiguration({
    botName,
    setBotName,
    botRole,
    setBotRole,
    botModel,
    setBotModel,
    botTone,
    setBotTone,
    knowledgeBase,
    setKnowledgeBase,
    temperature,
    setTemperature,
    botColor,
    setBotColor,
    useWebSearch,
    setUseWebSearch,
    botId
}: BotConfigurationProps) {

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (!botId) {
            alert("Lütfen önce botu kaydedin.");
            return;
        }

        const formData = new FormData();
        formData.append('file', file);
        formData.append('botId', botId);

        try {
            const response = await fetch('/api/ingest', {
                method: 'POST',
                body: formData
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || 'Upload failed');
            }

            const data = await response.json();
            const marker = `\n[Dosya Yüklendi: ${file.name} - ${data.count} parça]`;
            setKnowledgeBase(knowledgeBase ? knowledgeBase + marker : marker);
            alert("Dosya başarıyla yüklendi ve işlendi!");
        } catch (error: any) {
            console.error("Upload error:", error);
            alert(error.message || "Dosya yüklenirken bir hata oluştu.");
        }
    };

    return (
        <div className="space-y-6 overflow-y-auto pr-2 h-full">
            <Card>
                <CardHeader>
                    <CardTitle>Bot Kimliği</CardTitle>
                    <CardDescription>Botunuzun temel bilgilerini ve davranışını belirleyin.</CardDescription>
                </CardHeader >
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Bot Adı</label>
                        <Input
                            value={botName}
                            onChange={(e) => setBotName(e.target.value)}
                            placeholder="Örn: Matematik Hocası"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium">Bot Rengi</label>
                        <div className="flex flex-wrap gap-2">
                            {PRESET_COLORS.map(color => (
                                <button
                                    key={color}
                                    onClick={() => setBotColor(color)}
                                    className={cn(
                                        "w-6 h-6 rounded-full transition-all hover:scale-110",
                                        color,
                                        botColor === color ? "ring-2 ring-offset-2 ring-primary scale-110" : ""
                                    )}
                                />
                            ))}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium">Yapay Zeka Modeli</label>
                        <select
                            value={botModel}
                            onChange={(e) => setBotModel(e.target.value)}
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        >
                            <option value="gemini-2.5-flash">Gemini 2.5 Flash (Hızlı & Güçlü - Önerilen)</option>
                            <option value="gemini-2.5-pro">Gemini 2.5 Pro (En Zeki - Profesyonel)</option>
                            <option value="gemini-2.0-flash">Gemini 2.0 Flash (Dengeli Standart)</option>
                            <option value="gemini-3-pro-preview">Gemini 3 Pro (Gelecek Nesil - Deneysel)</option>
                        </select>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium">Rol Tanımı (System Prompt)</label>
                        <textarea
                            value={botRole}
                            onChange={(e) => setBotRole(e.target.value)}
                            className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                            placeholder="Örn: Sen yardımsever bir matematik öğretmenisin."
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium">Konuşma Tarzı & Kişilik</label>
                        <Input
                            value={botTone}
                            onChange={(e) => setBotTone(e.target.value)}
                            placeholder="Örn: Esprili, Ciddi, Akademik, Samimi..."
                        />
                    </div>
                </CardContent>
            </Card >

            <Card>
                <CardHeader>
                    <CardTitle>Bilgi Tabanı (RAG)</CardTitle>
                    <CardDescription>Botun cevaplarken kullanacağı dökümanlar.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <div className="flex justify-between items-center">
                            <label className="text-sm font-medium">Döküman İçeriği (Metin)</label>
                            <div className="relative">
                                <input
                                    type="file"
                                    accept=".txt,.pdf,.docx"
                                    onChange={handleFileUpload}
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                />
                                <Button size="sm" variant="outline" className="gap-2">
                                    <Upload className="h-3 w-3" />
                                    Dosya Yükle (.pdf, .docx, .txt)
                                </Button>
                            </div>
                        </div>
                        <textarea
                            value={knowledgeBase}
                            onChange={(e) => setKnowledgeBase(e.target.value)}
                            className="flex min-h-[150px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                            placeholder="Buraya botun bilmesini istediğiniz metni yapıştırın veya dosya yükleyin..."
                        />
                        <p className="text-xs text-muted-foreground flex justify-between">
                            <span>Desteklenen formatlar: .pdf, .docx, .txt</span>
                            <span>{knowledgeBase.length > 0 ? `~${Math.ceil(knowledgeBase.length / 1000)} Parça (Chunk)` : '0 Parça'}</span>
                        </p>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Yetenekler</CardTitle>
                    <CardDescription>Botunuzun ekstra özelliklerini açıp kapatın.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between space-x-2 border p-3 rounded-lg bg-muted/20">
                        <div className="space-y-0.5">
                            <label className="text-sm font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                İnternet Araması (Google)
                            </label>
                            <p className="text-xs text-muted-foreground">
                                Botun güncel bilgilere erişmesi için Google aramayı kullanır.
                            </p>
                        </div>
                        <input
                            type="checkbox"
                            checked={useWebSearch}
                            onChange={(e) => setUseWebSearch(e.target.checked)}
                            className="h-5 w-5 rounded border-gray-300 text-primary focus:ring-primary"
                        />
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Model Ayarları</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-3">
                        <div className="flex justify-between">
                            <label className="text-sm font-medium">Yaratıcılık (Temperature): {temperature}</label>
                        </div>
                        <input
                            type="range"
                            min="0"
                            max="1"
                            step="0.1"
                            value={temperature}
                            onChange={(e) => setTemperature(parseFloat(e.target.value))}
                            className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
                        />
                        <div className="flex justify-between text-xs text-muted-foreground">
                            <span>Tutarlı (0.0)</span>
                            <span>Dengeli (0.5)</span>
                            <span>Yaratıcı (1.0)</span>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div >
    )
}
