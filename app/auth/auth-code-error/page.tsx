import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"

export default function AuthErrorPage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-background p-4">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle className="text-destructive">Kimlik Doğrulama Hatası</CardTitle>
                    <CardDescription>Giriş yapılırken bir sorun oluştu.</CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground">
                        Google ile giriş yaparken bir hata meydana geldi. Bu genellikle yapılandırma eksikliğinden kaynaklanır.
                    </p>
                    <ul className="list-disc list-inside text-xs text-muted-foreground mt-4 space-y-1">
                        <li>Supabase'de Google Provider'ın etkin olduğundan emin olun.</li>
                        <li>Client ID ve Client Secret değerlerinin doğru olduğundan emin olun.</li>
                        <li>Callback URL'in Google Cloud Console'a eklendiğinden emin olun.</li>
                    </ul>
                </CardContent>
                <CardFooter>
                    <Button asChild className="w-full">
                        <Link href="/">Ana Sayfaya Dön</Link>
                    </Button>
                </CardFooter>
            </Card>
        </div>
    )
}
