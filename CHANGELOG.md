# Değişiklikler

Bu dosya insan tarafından okunabilir sürüm notlarını tutar. Biçim [Keep a Changelog](https://keepachangelog.com/tr/1.1.0/) ilkelerinden esinlenir; proje anlam sürümü kullanır. Her kayıt bir yayının gerçekleştiği anlamına gelmez; 0.1.0 ilk topluluk önizlemesidir.

## [0.1.0] - 2026-12-30 — topluluk önizlemesi, yayın adayı

Bu ilk kullanılabilir aday, daha önce toplanan katkı belleğinin seçilmiş çekirdek kısmından bağımsız bir topluluk dil eklentisi üretir. Resmî DSH ürünü değildir.

### Eklenen

- Genel `ctx.locale.addLanguage` ve `ctx.locale.register` API'lerini kullanan saf istemci dil eklentisi. `tr` dili `Türkçe` etiketi ve `en` yedeğiyle kaydedilir; eksik anahtar aynı ad alanında ve `common` içinde İngilizceye döner.
- Kurulu DSH `0.4.0-alpha.1` çekirdek sözlüklerinden 91 ad alanında 5.542 İngilizce kaynak/Türkçe hedef kaydı. Hedefler yapay zekâ destekli öneri çevirilerdir; kapsamlı yerel konuşmacı editörlüğünden geçmemiştir.
- Dört bilinçli boş/boşluk biçimlendirme hedefinin ayrı envanteri ve kayıt sırasında korunması.
- Yalnız kendi açtığı kayıtları geri alan, tekrarlanan kapatmaya dayanıklı yaşam döngüsü. Başka bir Türkçe sağlayıcının kaydı ezilmez; kısmi çakışmada yapılan kayıtlar geri alınır.
- Bağımlılıksız derleme, veri doğrulama, deterministik ustar/gzip paketleme, izin listesi ve arşiv içerik doğrulama araçları.
- `build-info.json` içinde paket sürümü, derleme özetleri, kapsam raporu ve dağıtılan diğer üyelerin SHA-256 içerik özetleri.
- Kaynak depoda MIT lisans önerisi, upstream MIT bildirimi, Türkçe README, kurulum rehberi, katkı ve güvenlik belgeleri, eklenti içi açıklama ve özgün SVG simge.

### Güvenlik ve gizlilik

- DOM, stil, depolama, ağ, zamanlayıcı, dinamik `eval` veya native erişim yoktur. Çalışma zamanı bağımlılığı ve yaşam döngüsü kurulum betiği yoktur. Paket `private: true` kalır.
- Çeviri verisi yalnız arındırılmış çekirdek bellekten gelir. Üçüncü taraf sözlükleri, kişisel profiller, ekran görüntüleri, toplanmış ham çalışma verileri, eski yamalar ve eski Git geçmişi yeni depoya taşınmaz.
- Arşiv okuyucusu sabit ustar biçimini, başlık sağlamasını, izinleri, tekrar eden adları, yol güvenliğini ve sonlandırma bloklarını denetler. Doğrulama eksik/fazla üyeyi, değiştirilmiş çeviriyi, lisansı, belgeyi veya metadata alanını reddeder.

### Doğrulanan

- Ayrıntılar `docs/VERIFICATION.md` dosyasındadır: otomatik testler, kurulu resmî `LocaleRuntime` ile bellek içi API uyumluluğu, izole npm tüketicisine kurulum, paketlenmiş DSH CLI ile geçici profilde kurulum, oluşturulan yapılandırmada eklenti satırının görülmesi ve kaldırma.
- Native Desktop'un canlı profiline kurulum veya gerçek GUI görsel testi yapılmamıştır. Başka DSH sürümleri için uyumluluk iddia edilmez.

### Bilinen sınırlar

- Yalnız çekirdek Web arayüzü sözlükleri kapsanır; Electron menüleri, yerel pencereler, sistem tepsisi, Uzantı Rıhtımı, sürüm rehberi, üçüncü taraf eklentiler ve yerel native yamalar kapsam dışıdır.
- Çeviriler öneri niteliğindedir; bağlam, tutarlılık ve doğal ifade için insan incelemesi gerekir. Bazı teknik ya da kasıtlı olarak kısa metinler İngilizce kalabilir.
- Bu erken topluluk önizlemesi geri bildirimle değişebilir. Sürümün dağıtım dosyaları ve doğrulanmış özetleri GitHub sürüm sayfasında yayımlanır.
