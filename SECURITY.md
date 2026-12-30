# Güvenlik politikası

## Desteklenen sürümler

Bu depo yayın öncesi bir topluluk önizlemesidir. Güvenlik düzeltmeleri yalnız güncel aday hattına, başlangıçta `0.1.x` sürümüne uygulanır. Daha eski kopyalar, başka bir kaynaktan değiştirilmiş paketler veya üçüncü taraf çatal ve yamalar bu politikanın kapsamında değildir.

## Bildirim kanalı

Güvenlik açıklarını, depo herkese açıkken GitHub deposunun **Security → Report a vulnerability** özel bildirim akışıyla iletin. Depoya erişiminiz yoksa veya özel bildirim seçeneği görünmüyorsa kanal henüz kullanılamıyor olabilir; açık bir hata kaydına istismar ayrıntısı, token, çerez, parola, özel anahtar, kişisel oturum günlüğü veya kullanıcı verisi koymayın. Bu topluluk adayı için dışarıdan rapor toplama taahhüdü yoktur.

Bildirimde etkilenen paket sürümünü, DSH sürümünü, yeniden üretme adımlarını ve görülen etkiyi yeterli ayrıntıyla, ancak yalnız gerekli verileri paylaşarak açıklayın. Gizli bilgi gerekiyorsa önce redakte edilmiş bir açıklama gönderin. Bu topluluk projesi için yanıt süresi veya ödül taahhüdü yoktur.

## Kapsam ve tehdit modeli

Paket, güvenilir bir DSH profilinin içine kurulduğunda tarayıcı istemcisinin parçası olarak çalışan bir dil eklentisidir. Dolayısıyla DSH istemcisinin ve kurulu upstream sürümünün güvenlik sınırını genişletmez; onların açıkları bu deponun güvenlik bildirimi değildir, ancak uyumsuzluk belirtisi olarak ayrıca bildirilebilir. Uygun bulunan somut riskler şunlardır:

- `src/client.js`, derlenmiş `lib/client.js` veya kayıt yaşam döngüsünde kayıt dışı ağ, dosya, süreç, DOM, depolama ya da kimlik bilgisi erişimi.
- Başka bir Türkçe sağlayıcısının kayıtlarını ezmek veya kaldırma sırasında ona ait kayıtları silmek.
- `tools/pack.mjs`, arşiv okuyucu/yazıcısı ya da doğrulayıcıda yazma sırasında hedef dışına çıkma, sembolik bağlantı izleme, yol geçişi, arşiv üyesi enjeksiyonu veya bozuk içeriği kabul etme.
- Kurulum betiği, çalışma zamanı bağımlılığı ya da paketleme sırasında istenmeyen komut çalıştırma. Adayda bunların bulunmaması beklenir ve doğrulama reddeder.
- Yayınlanan sürümün bütünlük özetiyle uyuşmaması veya benzer adlı bir paketin bu paket gibi sunulması. Bu paket npm'ye yüklenmez; indirilen dosyaları yalnız güvenilir yayın kaynağından alın ve dışarıda yayımlanan SHA-256 özetiyle karşılaştırın.

Çeviri metinleri pasif kullanıcı arayüzü verisidir; komut, araç çağrısı, ajan talimatı veya kod değildir. Yine de bir metin kullanıcıyı yanıltıcı bir işlem yapmaya yönlendiriyorsa bunu sıradan bir çeviri hatası olarak değil, güvenlik açısından bildirin. Değerlendirme ve düzeltmeler en iyi çaba esasıyladır; hiçbir yazılım sürümü tamamen risksiz değildir.
