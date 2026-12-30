# Doğrulama — 0.1.1

30 Aralık 2026 · Linux · Node.js 26.7.0. `npm run build`, `npm run pack` ve `npm run verify` ile üretilen arşivde 14 dosya, 91 ad alanı ve 5.552 kayıt denetlendi. SHA-256 değerleri her sürümün `release-info.json` dosyasındadır.

- Resmî `@deepseek-ai/dsh-client-locale` sürümleri `0.4.0-alpha.1` ve `0.4.0-rc.2` ile ayrı ayrı 27 test. Çalışma zamanı verilmezse üç entegrasyon testi atlanır.
- DSH `0.4.0-rc.2` CLI ve temiz `DSH_HOME`: yerel arşiv kurulumu, Chromium tabanlı tarayıcıda Ayarlar, Türkçe → English → Türkçe, yenileme ve CLI ile kaldırma. [Ekran görüntüsü](assets/web-rc2-tr.png).
- Ayrı, eklentisiz bir profilde gözlenen 69 ad alanında 3.356 İngilizce kayıt karşılaştırıldı. 10 ekleme ve 4 metin değişikliği işlendi. Önceki sürüm için tutulan 7 anahtar ayrı raporlanıyor. Gözlenmeyen 22 ad alanı hakkında güncellik iddiası yok.
- [Tekrarlama adımları](../CONTRIBUTING.md). Native Desktop, kullanıcı hesabı, model çağrısı ve tüm görünümlerin dil denetimi kapsam dışıdır.

## 0.1.0 — tarihsel paketleme kaydı

Aşağıdaki notlar yayından önceki durumu anlatır. Sonrasında [v0.1.0 yayımlandı](https://github.com/mustafaylmz1995/dsh-locale-tr-community/releases/tag/v0.1.0) ve [gerçek Web arayüzü sınandı](GUI-VERIFICATION.md).

Kayıt tarihi: 30 Aralık 2026. Ortam: Windows, Node.js v26.12.1, npm 11.20.0. Sınanan DSH: DeepSeek Harness Desktop'ın paketlediği `@deepseek-ai/dsh` ve `@deepseek-ai/dsh-client-locale`, ikisi de **0.4.0-alpha.1**. pnpm işlemleri DSH'nin kendi çalıştırıcısıyla `v11.22.0` olarak raporlandı.

Bu belge gözlenen sonuçları ve **gözlenmeyenleri** ayırır. Kaynak depodadır, dağıtılan `.tgz` içinde yoktur. Buradaki tarih doğrulama kaydının tarihidir; sürümün dağıtımı ve olası sonraki düzeltmeler bu kayıttan ayrı işlerdir.

> **Sonraki kayıt — 30 Aralık 2026:** Bu belge, yayımlanan `0.1.0` adayı ve arşivi için ilk paket/API doğrulamasının tarihsel kaydıdır. Yayımdan sonra aynı arşivle yeni ve boş bir profilde gerçek DSH Web arayüzü de denendi. Bu deneme, aşağıdaki “bu paketle başlatılıp gerçek tarayıcıda incelenmedi” sınırını **sonraki smoke test kapsamında** aşar; native Desktop, oturum açma ve model akışları yine kapsam dışıdır. Kurulum, dil değişimi ve ekranda İngilizce kalan gerçek gözlemler için bkz. [İzole Web GUI doğrulaması](GUI-VERIFICATION.md).

## 1. Son arşiv ve özetler

| Alan | Son değer |
| --- | --- |
| Dosya | `dsh-locale-tr-community-0.1.0.tgz` |
| Boyut | 104.512 bayt |
| Arşiv SHA-256 | `5a8c0cb39bf74a3f7258eaaf8f692724b6faf84690f4e10acdc8375588cfe9e8` |
| Doğrulanan üye | 14 |
| Ad alanı / kayıt | 91 / 5.542 |
| Gömülü Türkçe veri sözlüğünün SHA-256'sı | `a0ebe31df5d1d3c020d55e595f847a7b532916c3f5fdaae2affc37f3eb15821d` |
| Derlenmiş istemci | 334.746 bayt, SHA-256 `b5da66fc8705c3ae433d96b7074f3038aaea1542d7eaba572fa6ced162a87c03` |

`.tgz.sha256` dışarıda aynı arşiv özetini taşır. `release-info.json` doğrulama çıktısını ve üye listesini içerir. Bu iki yan dosya arşiv üyesi değildir. SHA-256 bir bütünlük özetidir; yayın kaynağının kimliğini tek başına kanıtlamaz.

## 2. Kaynak ağaçta çalıştırılanlar

Son sıra: `npm run build`, resmî runtime açıkken `npm test`, runtime değişkeni kaldırılmış halde `npm test`, `npm run pack`, `npm run verify`. Dördü de sıfır çıkış koduyla tamamlandı. `pack` kendi çıktısını yazmadan önce doğruladı; bağımsız `verify` aynı sonucu tekrar üretti.

### Testler

| Çalıştırma | Sonuç |
| --- | --- |
| `DSH_LOCALE_RUNTIME=<kurulu resmî client.js>` ile `npm test` | 24 test, 24 geçti, 0 başarısız, 0 atlandı |
| Değişken olmadan `npm test` | 24 test, 21 geçti, 0 başarısız, 3 isteğe bağlı runtime testi atlandı |

Bağımlılıksız birim ve paket testlerinin kapsadığı davranışlar:

- Çeviri belleği: 91/5542 bütünlüğü, üretilen sözlük özeti, sıralama, dondurulmuş çıktı, dört kasıtlı boş/boşluk değerinin korunması, örnek metinler ve yinelenen/bozuk satır reddi. CRLF, BOM, eksik son satır, yanlış alan sırası, yinelenen anahtar, güvensiz anahtar, hedefte Han, görünmez yön karakteri ve isimli yer tutucu uyumsuzluğu ayrı ayrı reddedildi.
- İstemci kaydı: yalnız `addLanguage` + `register` çağrıları, doğru etiket/yedek, boş dize ve tek boşluğun silinmemesi, mevcut yabancı `tr` kaydını ezmeme, yarım kalkışta yalnız kendi kayıtlarını geri alma, temizleyici hatasının asıl hatayı gizlememesi, idempotent kapatma, geçersiz yüklerde hiçbir hizmet çağrısı yapmama ve Cordis etkisinin kullanımı. Bu dosyadaki küçük çift, DSH değildir; gerçek sınıfın davranışı aşağıda ayrıca sınanır.
- Üretilmiş paket: `src/client.js` ve veriden deterministik yeniden üretim, izlenen çıktıyla bayt eşitliği, `window.__ModuleLoader__.load` kaydı, çalışma zamanı `require` çağrısı yapılmaması, dışa aktarılan kimlik, 91 sözlüğün ve bütün 5.542 hedefin gömülü kopyada kaynakla eşleşmesi.
- Tar: ustar/gzip yazma-okuma turu, sıralama ve bayt determinizmi, sembolik bağlantı/özel tür, izin, sihirli alan, bozuk sağlama, hedef dışı yol, yinelenen üye, kesik başlık/sonlandırma, artık veri reddi.
- Sürüm: iki ayrı paket çağrısının baytça aynı çıktıyı vermesi, 14 üyeyi içeren izin listesi, dış özetlerin tutarlılığı. Her bir üyenin eksik veya boş olması denendi ve reddedildi. Fazla üye; değiştirilmiş paket betiği, bağımlılık, motor aralığı, `private`, istemci enjeksiyonu, çeviri hedefi, eklenmiş `fetch`, upstream bildirimi, kök lisans, README, kurulum belgesi, simge, Cordis yaması, görünen meta veri, derleme kaydı ve host girişi ayrı ayrı denendi ve reddedildi. Ham arşiv yükünde bir bayt değiştirildiğinde doğrulayıcı sunucu ayrıştırma hatasıyla durdu; kabul etmedi.

### Kurulu resmî LocaleRuntime ile API uyumluluğu

Üç isteğe bağlı test, kurulu `@deepseek-ai/dsh-client-locale/lib/client.js` dosyasını salt okudu. Tarayıcı kayıt sarmalayıcısını yakalamak için yalnız bellek içi bir `window.__ModuleLoader__` nesnesi verildi. Resmî fabrika, ayarlar arayüzünü oluşturan inert React/UI vekilleriyle değerlendirildi ve gerçek `LocaleRuntime` sınıfı alındı. Sahte ayar host'u, bir `locale.preference` alanı ve dinleyici akışı sundu. DOM, Electron, gerçek profil veya ağ kullanılmadı. **Bu, resmî API sınıfının davranış testidir; tarayıcıda çalışan DSH uygulamasının testi değildir.**

Gözlenenler:

- Yalnız `tr` kataloğa eklenince dil listesi `zh, en, tr` oldu; etkin dil kullanıcı seçimi olmadan değişmedi. `setLocale("tr")` etkin dili `tr` yaptı, host'a `preference = "tr"` iletildi.
- Kurallı özgün kayıtlarla `Cancel → İptal`, `Save → Kaydet`, `Copy → Kopyala`, `{value}K → {value} B` parametreli üretimi, `{total}` ve `{count}` yerleştirmeleri, ayarlar başlığı `Güncelleme kanalı` doğru geldi. `bind("common")` aynı işlev kimliğini korudu ve etkin dil değişince yeni dili izledi.
- Test harness'inin kayıtlı İngilizce sözlüğünde bulunan ama Türkçe sözlükte olmayan anahtar İngilizceye döndü; `chat` içinde olmayan ortak anahtar `common` Türkçesinden geldi; hiçbir yerde olmayan anahtarın kendisi görüntülendi; İngilizceye özgü ad alanı İngilizce yedeğine düştü. Bu harness sözlüğü paketin verisi değildir; paketle gelen gerçek İngilizce resmî sözlüklerin yerine yalnız yedek davranışını gözlemek için kullanıldı.
- Paket etkisi kapatıldığında `tr` katalogdan çıktı, etkin dil `en` oldu, bu paketin sözlükleri ve ayarlar dâhil onun yazdığı kayıtlar dışındaki her şey kaldı. Tercih host'ta silinmedi; paket tekrar etkinleştirildiğinde resmî sınıf saklı `tr` tercihini yeniden etkinleştirdi. Kullanıcı açıkça `en` seçtikten sonra aynı sıra `en` olarak kaldı. İkinci kapatma zararsızdı.
- Önceden başka sağlayıcının kaydettiği `tr` dili varken kayıt reddedildi; yabancı etiket ve sözlükler korundu, yabancı kaldırılabildi.
- `tr` dili yokken başka sağlayıcının kaydettiği `chat/tr` sözlüğüyle kısmi çakışma oluşturuldu: girişim `already has locale "tr"` ile reddedildi; bu paketin önce eklediği `alpha` ve `common` kayıtları ve eklediği dil geri alındı. Yabancı `chat` sözlüğü kaldı; geçici olarak başka bir dil kaydıyla etkinleştirilince yabancı çeviri okunabildi, bu paketin çevirileri gelmedi.

Bu testlerde kullanılan resmî çalışma zamanı kopyası depoya eklenmemiştir. Yol makineye özeldir ve yalnız komut satırında ortam değişkeniyle verilir; çalışma zamanı bu testler için yeniden dağıtılmaz.

## 3. İzole kurulum kanıtı

### npm tüketicisi

Son `.tgz`, benzersiz bir geçici klasörde `npm install --ignore-scripts --no-audit --no-fund --no-package-lock --prefix <geçici-tüketici> <tgz>` ile kuruldu: çıkış kodu 0, “added 1 package”. Kurulu paket `dsh-locale-tr-community@0.1.0`, `private: true`, MIT olarak okundu. Node modül çözümlemesi `lib/index.js`, `./client`, simge, yama ve yerel ayar dosyalarını buldu. Host modülünü içe aktarmak yalnız `apply` dışa aktardı; çağrısı `undefined` döndürdü. Kurulu `lib/client.js`, modül kayıt defterine bir kez kaydoldu; fabrikasını `require` çağırmadan çalıştırmak `PACKAGE_ID`, `LANGUAGE`, `registerTurkish`, `apply`, `inject: ["locale"]` dışa aktardı. Kurulu istemcinin SHA-256'sı `build-info.json` ile eşleşti. Bu, paketin standart bir npm tüketicisince kurulabildiğini gösterir; DSH yükleme testinin yerine geçmez.

### DSH CLI ve gerçek Loader doğrulaması

Kurulu DSH'nin kendi başlatıcısı, **her çalıştırmada yeni oluşturulan boş bir geçici `DSH_HOME`** ile çalıştırıldı. `DSH_PROFILE=web` yalnız o alt süreç için ayarlandı. Canlı `desktop` profiline, çalışan uygulamaya veya kullanıcı ayarlarına dokunulmadı. Komutun genel biçimi:

```powershell
node "<DSH kurulumu>\lib\bin.js" plugin --profile web add "<tam-yol>\dsh-locale-tr-community-0.1.0.tgz"
```

Son arşivle gözlenenler:

1. `plugin add` çıkış kodu **0**. DSH boş `web` profilini başlattı, paket kendi çalıştırıcısıyla kuruldu. Geçici profilin `package.json` dosyasına bağımlılık eklendi ve `dsh.profile.bundles` listesi `@deepseek-ai/dsh-base, @deepseek-ai/dsh-web-app, dsh-locale-tr-community` oldu. Paket dosyaları geçici profilin `node_modules` ağacında bulundu.
2. Aynı geçici home ile `--profile web --dump-config` çıkış kodu **0**. Üretilen 50.915 baytlık yapılandırmada paket başlığı ve şu Loader satırı görüldü:

   ```yaml
   # == dsh-locale-tr-community
   - id: locale-tr-community
     name: dsh-locale-tr-community
   ```

3. Aynı profilde `plugin remove dsh-locale-tr-community` çıkış kodu **0**. Geçici profilin paket dosyasından bağımlılık ve demet listesindeki paket kaldırıldı; kurulu paket klasörü artık yoktu.

Bu, paketin gerçek DSH komut satırı kurulum doğrulaması, sürüm denetimi ve yapılandırma birleştirmesinden geçtiğini gösterir. **Tarayıcı istemcisini çalıştırıp Türkçe ekranı görsel olarak inceleme değildir.**

### Geliştirme sırasında bulunan gerçek kusur

İlk arşiv, izole DSH kurulumunda `cordis.patch.yml must be a top-level YAML array of loader patch entries` hatasıyla reddedildi. Dosya kökü eşleme olarak yazılmıştı. Kök tek öğeli listeye (`- insert:`) çevrildi; doğrulayıcı egemen biçimi ve yanlış kökü reddeden test eklendi. Düzeltilmiş paket yeni ve boş profilde yeniden kuruldu ve yukarıdaki sonuçların tamamı alındı. Bu kayıt, başarısız ilk denemenin önemini ve son kanıtın hangi arşive ait olduğunu ayırt eder.

## 4. Bu doğrulamada bilinçli olarak kapsam dışı bırakılanlar

Aşağıdaki maddeler, bu aday ve nihai arşivi için yapılan paket/API doğrulamasının sınırlarını tanımlar. Bunlar GitHub üzerinden topluluk deposunun ve `v0.1.0` önizlemesinin yayımlanmasını değil, doğrulamanın hangi mühendislik iddialarını kanıtladığını sınırlar.

- Resmî DSH/Desktop çalışma zamanına, canlı kullanıcı profillerine veya yerel yamalı uygulamaya kurulum yapılmadı. DSH'ye ait çalışan bir sürece müdahale edilmedi. Bu makinedeki mevcut yerel Türkçe yama 0.11.0 bu projenin parçası değildir ve değiştirilmedi.
- Bu ilk paket/API doğrulamasında DSH Web arayüzü bu paketle başlatılıp gerçek bir tarayıcıda işlenmiş ekran, dil seçici etkileşimi, native Desktop penceresi veya güncelleme dayanıklılığı doğrulanmadı. `build-info.json` bu nedenle yayımlanan arşivde “not tested inside a running DSH GUI” der. API testi gerçek sınıfı kullanır ama React ağacı, Cordis istemci kabı, ayar deposu veya CSS çalıştırmaz. **Yayım sonrası ayrı kayıt:** izole Web GUI smoke testinin gerçek işlenmiş ekranları ve sınırları [GUI-VERIFICATION.md](GUI-VERIFICATION.md) belgesindedir; native Desktop yüzeyi bu denemede de yoktur.
- Native konuşmacı editoryal incelemesi, çeviri kalitesi ölçümü, bütün ekranlarda metin taşması/kesilmesi veya biçim denetimi yapılmadı. Otomatik kontroller yalnız bütünlük ve mekanik tutarlılığı gösterir.
- 0.4.0-alpha.1 dışında DSH sürümü denenmedi. Üst sürüm uyumluluğu, upstream dil anahtarlarının gelecekteki değişimi veya yerel kabuk kapsamı garanti edilmez.
- npm registryye yayın, npm paketi üretimi yerine bağımlılıksız özel paketleme, GitHub deposu oluşturma, push, sürüm yayımlama, imzalama, dış yorum veya duyuru yapılmadı. `private: true` yanlışlıkla npm yayınına karşı korur; ad kullanılabilirliği yalnız npm için ön sorguda görüldü, GitHub hesabında müsaitlik doğrulanmadı.

## 5. Yeniden üretme

Temiz bir klonda Node.js 22+ ile `npm run build`, `npm test`, `npm run pack`, `npm run verify` komutları çalıştırılabilir. Paketleme girdileri aynıysa `.tgz` baytları ve özetler aynı olur. Node veya zlib sürümü değişirse gzip sıkıştırılmış baytlar değişebilir; bu durumda `release-info.json` ve dış özet yeni çıktıdan üretilmelidir. Resmî runtime testi için `docs/INSTALL.md` ve `CONTRIBUTING.md` içindeki ortam değişkeni açıklamasına bakın.
