# BotForge - AI Asistan Oluşturucu

BotForge, kullanıcıların kendi özelleştirilmiş yapay zeka asistanlarını oluşturmasına, yapılandırmasına ve sohbet etmesine olanak tanıyan modern bir web uygulamasıdır. Google Gemini modellerini kullanır ve gelişmiş RAG (Retrieval-Augmented Generation) özellikleri sunar.

![BotForge Screenshot](/public/screenshot.png)

## Özellikler

-   **Özelleştirilebilir Botlar:** Botun ismini, rolünü, tonunu ve modelini (Gemini 2.5 Flash, Pro vb.) ayarlayın.
-   **Gelişmiş RAG (Bilgi Tabanı):** PDF, DOCX veya TXT dosyaları yükleyerek botunuzun kendi verileriniz üzerinden cevap vermesini sağlayın.
-   **Vektör Arama:** Supabase pgvector ile güçlendirilmiş semantik arama.
-   **Çoklu Sohbet Oturumları:** Farklı konular için ayrı sohbet geçmişleri oluşturun ve yönetin.
-   **Google Kimlik Doğrulama:** Güvenli giriş ve kullanıcı yönetimi.
-   **Modern Arayüz:** Shadcn/ui ve Tailwind CSS ile oluşturulmuş şık ve duyarlı tasarım.
-   **Koyu/Açık Mod:** Tercihinize göre tema seçimi.

## Teknolojiler

-   **Frontend:** Next.js 15 (App Router), React, Tailwind CSS, Shadcn/ui
-   **Backend:** Supabase (Auth, Database, Vector), Next.js API Routes
-   **AI:** Google Generative AI SDK (Gemini), Vercel AI SDK

## Kurulum

1.  **Projeyi Klonlayın:**
    ```bash
    git clone https://github.com/kullaniciadi/bot-forge.git
    cd bot-forge
    ```

2.  **Bağımlılıkları Yükleyin:**
    ```bash
    npm install
    ```

3.  **Çevresel Değişkenleri Ayarlayın:**
    `.env.local` dosyası oluşturun ve aşağıdaki değerleri ekleyin:
    ```env
    NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
    NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
    GOOGLE_GENERATIVE_AI_API_KEY=your_gemini_api_key
    ```

4.  **Supabase Kurulumu:**
    Supabase projenizde SQL Editor'ü açın ve `supabase/schema.sql`, `supabase/rag_setup.sql` ve `supabase/sessions_setup.sql` dosyalarındaki sorguları sırasıyla çalıştırın.

5.  **Uygulamayı Başlatın:**
    ```bash
    npm run dev
    ```

## Dağıtım (Vercel)

Bu proje Vercel üzerinde çalışmak üzere optimize edilmiştir.

1.  Projeyi GitHub'a yükleyin.
2.  Vercel'de yeni bir proje oluşturun ve GitHub reponuzu bağlayın.
3.  Çevresel değişkenleri (Environment Variables) Vercel paneline ekleyin.
4.  "Deploy" butonuna basın.

## Lisans

MIT
