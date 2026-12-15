# HEDEF Cloud Starter

Bu paket, HEDEF'in gerçek backend'e bağlanmaya hazır Next.js + Supabase başlangıç projesidir.

## Neler var?
- E-posta/şifre ile kayıt ve giriş
- Kayıtta YKS/LGS profili
- Supabase PostgreSQL tabloları ve Row Level Security (RLS)
- Hedef CRUD ve ilerleme güncelleme
- Soru arşivi, özel/herkese açık kayıt alanı, fotoğrafı private Storage'a yükleme
- Deneme kayıtları
- Çalışma görevleri ve tamamlama
- Responsive web arayüzü

## Kurulum
1. Node.js 20+ yükleyin.
2. Supabase'de yeni bir proje oluşturun.
3. Supabase SQL Editor'de `supabase/schema.sql` dosyasının tamamını çalıştırın.
4. `.env.example` dosyasını `.env.local` olarak kopyalayın.
5. Supabase Project URL ve publishable/anon key değerlerini `.env.local` içine girin.
6. Terminalde:
   ```bash
   npm install
   npm run dev
   ```
7. `http://localhost:3000` adresini açın.

Supabase değerleri: Project Settings → API. Yalnızca publishable/anon key'i kullanın. `service_role` anahtarını asla tarayıcıya veya `.env.local` içindeki `NEXT_PUBLIC_` değişkenlerine koymayın.

## Güvenlik / ürünleştirme notları
- Bu sürüm gerçek Supabase bağlantısı kurulduğunda kullanıcı verilerini bulutta saklar.
- Topluluk akışı, yorumlar, bildirimler ve moderasyon henüz tamamlanmadı. `public` soru görünürlüğü veritabanında tanımlı; genel akış UI'si henüz yapılmadı.
- Premium alanı profilde mevcut; ödeme sağlayıcısı ve sunucu tarafı abonelik doğrulaması henüz eklenmedi. Kullanıcının kendi `plan` değerini değiştirmesine izin veren bir politika yok.
- LGS kitlesinde reşit olmayan kullanıcılar olabileceğinden yayına çıkmadan önce veli/onay akışı, yaşa uygun gizlilik, iletişim kısıtları, raporlama, moderasyon, KVKK ve çocuk güvenliği hukuki değerlendirmesi gerekir.
- Şu an fotoğraf yükleme private bucket kullanır; görsel sadece sahibi tarafından görüntülenebilir. Herkese açık görsel gösterimi güvenli imzalı URL endpoint'i ile ayrıca eklenmelidir.
- E-posta doğrulaması Supabase Auth ayarlarından yapılandırılmalıdır.
- Üretime almadan önce rate limit, parola sıfırlama, hesap silme/veri dışa aktarma, loglama, yedekleme ve testler eklenmelidir.

## Mobil uygulama
Bu web projesi responsive'dir. Native iOS/Android uygulaması değildir. İleride aynı Supabase backend'i kullanan Expo/React Native uygulaması eklenebilir.
