# Kurulum ve geri alma

Bu rehber Web profili içindir. DSH CLI (`dsh`) PATH üzerinde olmalıdır. `desktop` profili Electron’a ayrılmıştır. Günlük profilinizden bağımsız bir deneme için ayrı bir `DSH_HOME` kullanın. Başka bir Türkçe sağlayıcıyla aynı profilde etkinleştirmeyin.

Destek aralığı `>=0.4.0-alpha.1 <0.4.1-0`. `0.4.0-alpha.1` ve `0.4.0-rc.2` ile dil API’si, `0.4.0-rc.2` ile Web arayüzü sınandı. Aralıktaki diğer sürümler ve native Desktop doğrulanmadı.

## 1. Arşivi indirin ve doğrulayın

Sürümün `.tgz` dosyasını ve yanındaki `.tgz.sha256` dosyasını [v0.1.1 sürüm sayfasından](https://github.com/mustafaylmz1995/dsh-locale-tr-community/releases/tag/v0.1.1) aynı klasöre indirin. PowerShell'de:

```powershell
$tgz = "$env:USERPROFILE\Downloads\dsh-locale-tr-community-0.1.1.tgz"
(Get-FileHash -Algorithm SHA256 -LiteralPath $tgz).Hash
Get-Content -LiteralPath "$tgz.sha256"
```

İlk çıktıdaki onaltılık özet, `.sha256` dosyasının başındaki özetle büyük/küçük harf farkı gözetmeksizin aynı olmalıdır. `release-info.json` dosyası arşiv boyutunu, üye listesini ve veri özetlerini içerir; arşivin içine girmez. Yalnız güvendiğiniz kaynaktan gelen yayın dosyalarını kullanın. Özet eşleşmiyorsa kurmayın.

## 2. Web profiline ekleyin

```powershell
dsh plugin --profile web add "$tgz"
```

Linux / macOS için indirilen dosyaların bulunduğu klasörde:

```sh
sha256sum -c dsh-locale-tr-community-0.1.1.tgz.sha256 && dsh plugin --profile web add "$PWD/dsh-locale-tr-community-0.1.1.tgz"
```

macOS’ta `sha256sum` yerine `shasum -a 256` kullanabilirsiniz.

## 3. Türkçeyi seçin

`dsh web` ile arayüzü açın. **Settings → General → Language** altında **Türkçe** seçin. Tercihi DSH saklar. Paket, kullanıcı ayarlarına doğrudan yazmaz.

## Kaldırma ve geri alma

Önce İngilizceyi seçmek isterseniz dil ayarından `English` seçeneğini kullanın; zorunlu değildir. Ardından etkinleştirilmiş profilden paketi kaldırın:

```powershell
dsh plugin --profile web remove dsh-locale-tr-community
```

Kaldırma yalnız bu paketi ve onun kayıtlarını hedefler. Çalışan bir sayfada değişikliğin görünmesi için sayfayı yenilemeniz veya profili yeniden başlatmanız gerekebilir. API testlerinde paket etkisi kapandığında `tr` dil kataloğundan ve bu paketin sözlükleri kayıtlardan çıkar, aktif dil İngilizceye döner. Saklanan `locale.preference` değerini bu paket silmez. Örneğin tercih `tr` kalmışsa paket yeniden etkinleştirildiğinde resmî çalışma zamanı Türkçeyi yeniden etkinleştirebilir; bu davranış API testiyle gözlenmiştir, Desktop arayüzünde ayrıca sınanmamıştır.

## Sorun giderme

- **Sürüm uyumsuz:** Bu önizleme yalnız belirtilen `0.4.0` ön sürüm hattı için hazırlandı. Sürüm muafiyeti eklemek uyumluluk sağlamaz.
- **`tr` zaten kayıtlı:** Başka bir Türkçe paketi etkin olabilir. Bu paket onu ezmez, dil kaydını sahiplenmez ve geri alma sırasında silmez. Aynı profilde iki Türkçe sağlayıcıyı aynı anda zorlamayın.
- **Dil görünmüyor:** Paketin profil listesinde etkin ve istemci tarafının yüklendiğinden emin olun. Sayfayı yenileyin ve sürüm uyumluluğunu kontrol edin.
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

`npm run pack`, derlemeyi yeniler, kendi içerik doğrulamasını geçmeyen bir arşivi yazmaz ve çıktıyı `release/` altına koyar. `lib/client.js` ve `build-info.json` normal dağıtımın parçasıdır; kaynak deposu derlenmiş çıktıyı da izler. Geliştirici testleri ve katkı kuralları yalnız kaynak depoda bulunur.
