# Kurulum ve geri alma

Bu belge `dsh-locale-tr-community` 0.1.0 paketinin indirilen `.tgz` arşivi içinde gelir. Paket resmî olmayan bir topluluk dil eklentisidir. Kurmadan önce [durum ve kapsam](../README.md) bölümünü okuyun.

## Hedef sürüm ve bilinen sınır

- Hazırlandığı ve API düzeyinde sınandığı sürüm: `@deepseek-ai/dsh` **0.4.0-alpha.1**.
- Manifestteki destek aralığı: `>=0.4.0-alpha.1 <0.4.1-0`. Bu aralık yalnız doğrulanan taban sürümü ve aynı yamada yayımlanabilecek düzeltmeleri kapsar; başka bir DSH sürümünde çalışacağı kanıtlanmamıştır. Daha yeni bir sürümde `incompatible-version` hatası beklenmelidir; sürüm muafiyeti verilmemelidir.
- Kurulu DSH CLI'nin paketlediği `0.4.0-alpha.1` ile `web` profili üzerinde, **geçici ve boş bir `DSH_HOME` altında** kurulum ve kaldırma denendi.
- Native DeepSeek Harness Desktop'un canlı profiline kurulum yapılmadı. Yerleşik Desktop penceresinin yerel `.tgz` dosyasını hangi sürümde nasıl kabul ettiği bu sürümün doğrulanmış kapsamı değildir. Özellikle `desktop` profili CLI tarafından Electron'a ayrılmıştır; bu profil için aşağıdaki genel komutu çalıştırmayı denemeyin. Mevcut yerel Türkçe yamayı veya onun profilini değiştirmeyin.
- Bu paket resmî DSH, DeepSeek veya Desktop yapımcılarının onayını taşımaz.

## 1. Arşivi indirin ve doğrulayın

Sürümün `.tgz` dosyasını ve yanındaki `.tgz.sha256` dosyasını [v0.1.0 sürüm sayfasından](https://github.com/mustafaylmz1995/dsh-locale-tr-community/releases/tag/v0.1.0) aynı klasöre indirin. PowerShell'de:

```powershell
$tgz = "$env:USERPROFILE\Downloads\dsh-locale-tr-community-0.1.0.tgz"
(Get-FileHash -Algorithm SHA256 -LiteralPath $tgz).Hash
Get-Content -LiteralPath "$tgz.sha256"
```

İlk çıktıdaki onaltılık özet, `.sha256` dosyasının başındaki özetle büyük/küçük harf farkı gözetmeksizin aynı olmalıdır. `release-info.json` dosyası arşiv boyutunu, üye listesini ve veri özetlerini içerir; arşivin içine girmez. Yalnız güvendiğiniz kaynaktan gelen yayın dosyalarını kullanın. Özet eşleşmiyorsa kurmayın.

## 2. DSH CLI ile bir profile kurun

Aşağıdaki biçim, DSH CLI ve bir Web istemcisi sunan bir profil içindir. `<profil>` yerine kendi profil adınızı yazın; ilk deneme için ayrı bir profil veya ayrı bir `DSH_HOME` kullanın. Buradaki `dsh` komutunuzun PATH'te olduğunu varsayar; kurulumunuz CLI'yi farklı bir başlatıcıyla sunuyorsa onu kullanın.

```powershell
dsh plugin --profile <profil> add "C:\İndirilenler\dsh-locale-tr-community-0.1.0.tgz"
```

Paket yerel bir dosya yoluyla verildiğinde DSH'nin plugin komutu isteği kendi paket yöneticisine aktarır. Paketin çalışma zamanı bağımlılığı yoktur ve yaşam döngüsü kurulum betiği içermez. Komut başarısız olursa profilü değiştirmeye çalışmadan önce çıkan hatayı saklayın; özellikle sürüm uyumsuzluğu veya zaten kayıtlı `tr` dili bildirimi anlamlıdır.

## 3. Türkçeyi seçin

Profilinizi başlatın ve DSH dil ayarlarını açın. Resmî çekirdek dil hizmeti, kayıtlı dilleri genel Ayarlar üzerinden seçilebilir sunar. `tr` / `Türkçe` seçeneğini seçtiğinizde tercih, host ayarlarına `locale.preference = "tr"` olarak iletilir.

Yalnız paketi kurmak aktif dili değiştirmez. Gerçek arayüzde menü adları, yeniden başlatma davranışı ve her ekranın Türkçe görünümü bu sürümde görsel olarak doğrulanmamıştır. API testleri kayıt, seçim, parametre yerleştirme, geri dönüş ve kaldırma davranışını kapsar; ayrıntılar paketin `build-info.json` dosyasındadır. Tam doğrulama kaydı yalnız kaynak depoda bulunur.

## Kaldırma ve geri Alma

Önce İngilizceyi seçmek isterseniz dil ayarından `English` seçeneğini kullanın; zorunlu değildir. Ardından etkinleştirilmiş profilden paketi kaldırın:

```powershell
dsh plugin --profile <profil> remove dsh-locale-tr-community
```

Kaldırma yalnız bu paketi ve onun kayıtlarını hedefler. Çalışan bir sayfada değişikliğin görünmesi için sayfayı yenilemeniz veya profili yeniden başlatmanız gerekebilir. API testlerinde paket etkisi kapandığında `tr` dil kataloğundan ve bu paketin sözlükleri kayıtlardan çıkar, aktif dil İngilizceye döner. Saklanan `locale.preference` değerini bu paket silmez. Örneğin tercih `tr` kalmışsa paket yeniden etkinleştirildiğinde resmî çalışma zamanı Türkçeyi yeniden etkinleştirebilir; bu davranış API testiyle gözlenmiştir, Desktop arayüzünde ayrıca sınanmamıştır.

## Sorun giderme

- **Sürüm uyumsuz:** Bu önizleme yalnız belirtilen `0.4.0` ön sürüm hattı için hazırlandı. Version muafiyeti eklemek uyumluluk sağlamaz.
- **`tr` zaten kayıtlı:** Başka bir Türkçe paketi etkin olabilir. Bu paket onu ezmez, dil kaydını sahiplenmez ve geri alma sırasında silmez. Aynı profilde iki Türkçe sağlayıcıyı aynı anda zorlamayın.
- **Dil görünmüyor:** Paketin profil listesinde etkin ve istemci tarafının yüklendiğinden emin olun. Bu adayın gerçek GUI'deki davranışı henüz bakımcı tarafından görsel olarak doğrulanmadı; tahmin yerine açıklanabilir bir hata kaydı oluşturun.
- **Bazı metinler İngilizce:** Eksik anahtar güvenli biçimde İngilizceye düşer. Native masaüstü kabuğu, üçüncü taraf eklentiler ve kapsam dışı sabit metinler bu sözlüklerin parçası değildir.
- **Paketi kaldırdım ama ayar duruyor:** Kaldırma yalnız eklentiyi geri alır; tercih değerini kullanıcının seçimini korumak için bırakır. Yukarıdaki davranış açıklamasına bakın.

## Geliştirici olarak kaynaktan paket üretme

Projeyi klonladıysanız Node.js 22 veya üstü yeterlidir; ek paket kurmaya gerek yoktur.

```powershell
npm run build
npm test
npm run pack
npm run verify
```

`npm run pack`, derlemeyi yeniler, kendi içerik doğrulamasını geçmeyen bir arşivi yazmaz ve çıktıyı `release/` altına koyar. `lib/client.js` ve `build-info.json` normal dağıtımın parçasıdır; kaynak deposu aday sürümde derlenmiş çıktıyı da izler. Geliştirici testleri ve katkı kuralları yalnız kaynak depoda bulunur.
