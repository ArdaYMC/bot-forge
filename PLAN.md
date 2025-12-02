# Chatbot Üretim Sistemi Geliştirme Planı

## 1. Mevcut Durum Analizi
- **Teknoloji**: Next.js 14+, Tailwind CSS, Vercel AI SDK, Hugging Face.
- **Veri Saklama**: LocalStorage (Tarayıcı tabanlı).
- **RAG (Bilgi Tabanı)**: Basit metin birleştirme (Prompt Injection).
- **UI/UX**: Tek sayfa, temel bileşenler.

## 2. Tespit Edilen Sorunlar
1.  **Veri Kalıcılığı**: Veriler tarayıcı önbelleğine bağımlı. Cihaz değişince veriler gider.
2.  **RAG Sınırı**: Uzun metinler modelin token limitini aşabilir.
3.  **Kod Karmaşası**: `page.tsx` çok şişmiş durumda, yönetimi zor.
4.  **Hata Yönetimi**: API hataları kullanıcıya yeterince açık bildirilmiyor.
5.  **Model Esnekliği**: Modeller hardcoded (sabit) tanımlanmış.

## 3. Geliştirme Adımları

### Faz 1: Refactoring ve Temizlik (Öncelikli)
- [ ] `page.tsx` dosyasını daha küçük bileşenlere bölme:
    - `components/sidebar.tsx`
    - `components/bot-config.tsx`
    - `components/chat-interface.tsx`
- [ ] Tip tanımlarını güçlendirme.

### Faz 2: UI/UX İyileştirmeleri
- [ ] Markdown desteği (Bot cevapları için).
- [ ] Otomatik kaydırma (Auto-scroll) düzeltmeleri.
- [ ] Yükleniyor (Loading) durumlarının iyileştirilmesi.
- [ ] Mobil uyumluluk kontrolü.

### Faz 3: Gelişmiş Özellikler
- [ ] **Akıllı RAG**: Metni parçalara bölüp sadece ilgili kısımları modele gönderme (Vektör veritabanı olmadan basit bir benzerlik araması eklenebilir).
- [ ] **Dosya Yükleme**: Metin yapıştırma yerine PDF/TXT yükleme (İleri aşama).
- [ ] **Veritabanı Entegrasyonu**: Supabase veya Firebase ile verileri bulutta saklama (Kullanıcı onayı gerekli).

## 4. Sonraki Adımlar
Şu an Faz 1 ile başlayıp kod tabanını temizleyeceğiz ve daha yönetilebilir hale getireceğiz.
