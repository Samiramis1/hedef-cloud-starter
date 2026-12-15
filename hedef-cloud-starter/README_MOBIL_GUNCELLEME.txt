HEDEF - TAM PROJE (MOBİL MENÜ GÜNCELLEMESİ DAHİL)

Bu paket, mevcut HEDEF Cloud Starter projesinin tamamını içerir.
Mobil navigasyon güncellemesi app/page.tsx ve app/globals.css dosyalarına uygulanmıştır.

MEVCUT PROJEYİ GÜNCELLEME (ÖNERİLEN)
1. Önce mevcut hedef-cloud-starter klasörünün bir yedeğini alın.
2. ZIP içindeki hedef-cloud-starter klasörünü çıkarın.
3. Mevcut proje klasörünün içeriğini bu paketteki içerikle değiştirin.
   .env.local dosyasındaki Supabase bağlantı bilgileri bu pakette korunmuştur.
4. Proje klasöründe terminal açıp npm run dev komutuyla yerel kontrol yapın.
5. GitHub Desktop'ta yalnızca hedef-cloud-starter deposunu açın.
6. Değişiklikleri commit edin ve Push origin yapın.
7. Vercel bağlı GitHub deposundan yeni Production deployment oluşturacaktır.

NOTLAR
- node_modules ve .next klasörleri pakete dahil değildir; bunlar npm install / npm run dev ile yeniden oluşturulur.
- .env.local GitHub'a gönderilmemelidir. .gitignore içinde hariç tutulur.
- Bu güncelleme mobil alt navigasyonu ekler; Topluluk akışı, ödeme ve native mobil uygulama özelliklerini tamamlamaz.
