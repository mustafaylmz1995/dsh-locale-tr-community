# dsh-locale-tr-community

DeepSeek Harness (DSH) çekirdek arayüzü için **resmî olmayan, topluluk yapımı Türkçe dil paketi**. `tr` dilini DSH'nin genel locale API'siyle kaydeder; kapsadığı 91 ad alanındaki 5.542 metnin Türkçesini sunar, bulunmayan bir çeviride İngilizceye döner.

> **Durum: 0.1.0 topluluk önizlemesi.** Bu proje DeepSeek, DSH veya DeepSeek Harness Desktop geliştiricilerinin resmî ürünü, eklentisi ya da onaylı çevirisi değildir. Türkçeyi upstream ürünün yerleşik dili yapmaz. Proje deposu: [mustafaylmz1995/dsh-locale-tr-community](https://github.com/mustafaylmz1995/dsh-locale-tr-community).

## Bu sürüm ne sağlar?

| Konu | 0.1.0 |
| --- | --- |
| Paket | `dsh-locale-tr-community`, sürüm `0.1.0` |
| Dil | `tr`, görünen ad `Türkçe`, yedek dil `en` |
| Kapsam | Resmî DSH çekirdeğinin Web istemcisi sözlükleri: 91 ad alanı, 5.542 kayıt |
| Kaynak tabanı | Kurulu `@deepseek-ai/dsh` **0.4.0-alpha.1** ve aynı sürümün `@deepseek-ai/dsh-client-locale` paketi |
| Sürüm aralığı | `engines.dsh`: `>=0.4.0-alpha.1 <0.4.1-0` |
| Çeviri niteliği | İngilizce kaynaklardan yapay zekâ desteğiyle hazırlanmış öneri metinler; henüz kapsamlı yerel konuşmacı editörlüğünden geçmedi |
| Çalışma zamanı | Saf istemci dil eklentisi; React veya başka bir çalışma zamanı bağımlılığı yok, kurulum betiği yok |
| Haklar | Proje kodu ve özgün simge için MIT önerisi; upstream MIT bildirimi `licenses/` altında korunur. Ayrıntı: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) |
| npm yayını | `private: true`; bu adayın npm'ye yüklenmesi amaçlanmıyor, dağıtım `.tgz` sürüm ekiyle yapılır |

Bu paket yalnız şunları yapar:

1. `ctx.locale.addLanguage({ id: "tr", label: "Türkçe", fallback: "en" })` ile dili kataloğa ekler.
2. `ctx.locale.register(adAlanı, "tr", sözlük)` ile çekirdek sözlüklerini kaydeder.
3. Cordis etkisi kapandığında **kendi açtığı** kayıtları geri alır.

DOM düzenlemez, CSS eklemez, `localStorage`/`sessionStorage` okumaz, ağ isteği göndermez, native dosyalara dokunmaz. Host tarafındaki giriş noktası boş bir `apply` işlevidir.

## Kapsam içi ve dışı

**İçinde:** Paketle gelen çekirdek Web arayüzü metinleri; düğmeler, ayarlar, sohbet, zamanlama, eklenti yöneticisi gibi resmî ad alanlarındaki çevrilebilir kayıtlar. `common` ad alanındaki ortak metinler diğer ad alanlarına da yedek olarak hizmet eder.

**Dışında:** Electron ana menüsü, sistem tepsisi, yerel onay/uyarı kutuları, başlık çubuğu, gömülü terminal, açılış perdeleri gibi native kabuk metinleri; Uzantı Rıhtımı veya başka bir yerel katman; sürüm rehberi ve daha önceki özel yamalar; üçüncü taraf eklentilerin kendi sözlükleri; sözlükte bulunmayan sabit kodlu ürün metinleri. Bunlar başka bir paketin, örneğin bu makinede kurulu olan yerel Türkçe yamanın konusudur ve bu proje onlardan bağımsızdır.

## Kurulum ve kaldırma

Paket, DSH'nin normal eklenti paketi biçimindedir: `dsh.bundle.patch`, `./client` girişi ve gösterim meta verisi içerir. Kurulu DSH CLI ile **izole bir deneme profilinde** kurulum ve kaldırma sınanmıştır. Native Desktop uygulamasının canlı profiline kurulmamış, gerçek bir GUI açılışında görsel olarak doğrulanmamıştır.

Yayın dosyaları ve SHA-256 özeti: [v0.1.0 sürümü](https://github.com/mustafaylmz1995/dsh-locale-tr-community/releases/tag/v0.1.0).

İndirilen arşivi kurmak için kısa biçim:

```powershell
# Örnek: dsh komutu PATH'te olmalıdır. <profil> yerine deneme profilinizi yazın.
dsh plugin --profile <profil> add "C:\İndirilenler\dsh-locale-tr-community-0.1.0.tgz"
```

Kurulumdan sonra resmî dil seçicisini kullanarak Türkçeyi seçin. Dilin kataloğa eklenmesi tek başına kullanıcı tercihini değiştirmez. Geri alma, doğrulama, birden fazla Türkçe sağlayıcı ve Desktop sınırı için [kurulum rehberine](docs/INSTALL.md) bakın.

## Doğrulama ve sınırları

Projenin kendi testleri bağımlılıksız çalışır. Ek olarak, resmî paketteki `LocaleRuntime` sınıfı **salt okunarak belleğe yüklendi** ve bu paketin derlenmiş istemcisi onun üzerinde sınandı: kayıt, Türkçeye geçiş, `{parametre}` yerleştirme, eksik anahtarda İngilizceye dönüş, başka bir Türkçe kaydın korunması, yarım kurulumun geri alınması, kaldırma ve yeniden yükleme. Bu, dağıtılmış DSH API'siyle uyumluluk kanıtıdır; gerçek DSH GUI'sinde uçtan uca test değildir.

- Geçerli kurulu sürüm dışındaki DSH sürümleri için uyumluluk iddia edilmiyor. Dilin kapsamı upstream sürümleri arttıkça değişir.
- Çevirilerin dil bilgisi, tutarlılığı ve bağlamı henüz kapsamlı bir insan incelemesinden geçmedi. Teknik adlar, kısa etiketler ve bazı biçimlendirme parçaları bilinçli olarak İngilizce kalmış olabilir.
- Boş dize veya tek boşluk hedefi olan dört kayıt eksik çeviri değildir; biçimlendirme ayırıcılarıdır ve aynen korunur.
- Bu depo resmî DSH kaynak ağacına, paketine veya bir fikir talebine otomatik katkı göndermez.

## Katkı

Çeviri düzeltmeleri, kaynak-çeviri çiftleriyle ve tercihen kısa bağlam notuyla gelmelidir. Kişisel veri, kullanıcı hesabından alınmış ekran görüntüsü, erişim anahtarı veya lisansı belirsiz üçüncü taraf metni göndermeyin. Katkı kuralları kaynak depodaki `CONTRIBUTING.md`, güvenlik bildirimi `SECURITY.md`, değişiklikler `CHANGELOG.md` dosyasındadır. Ayrıntılı teknik bakış kaynak depodaki `docs/ARCHITECTURE.md` ve `docs/VERIFICATION.md` dosyalarındadır; indirilen pakette kısa açıklamalar ve `build-info.json` bulunur.

## Lisans

Proje kodu ve özgün simge için aday lisans [MIT](LICENSE)'tir. Bu, katkı sağlayanların ortak telif satırıyla önerilen lisans kararıdır ve henüz dışarıya açık bir proje kurulmadan önce proje sahibinin onayına sunulmuştur. DSH'den gelen İngilizce kaynak metinler ve anahtarlar upstream'in MIT lisansına tabidir; asıl bildirim [licenses/DeepSeek-DSH-MIT.txt](licenses/DeepSeek-DSH-MIT.txt) altında korunur. Bu proje kendi çevirileri için upstream onayı veya resmî statü iddia etmez.

---

**In short (English):** An unofficial community preview of Turkish (`tr`) dictionaries for the DSH core Web UI, built for the installed `@deepseek-ai/dsh` 0.4.0-alpha.1 locale API. It is a plain client plugin with no runtime dependencies, network/storage access, DOM edits or native patches. English is the fallback; the desktop shell, third-party plugin dictionaries and the existing local native patch are outside scope. The candidate is not published, not officially endorsed, and has been verified at package/API level rather than in a running GUI. See [installation](docs/INSTALL.md) and [third-party notices](THIRD_PARTY_NOTICES.md).
