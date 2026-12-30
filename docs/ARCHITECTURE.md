# Mimari ve veri akışı

Bu belge kaynak deposu içindir; indirilen pakette bulunmaz. Amaç, küçük topluluk eklentisinin hangi dosyanın hangi yetkiyi taşıdığını açıkça görmektir.

## Bileşenler

```text
data/core/en-tr.jsonl  (gözden geçirilen çekirdek çeviri belleği)
          |
          v
tools/data.mjs  --->  doğrulama + sıralı, dondurulmuş sözlükler
          |                         |
src/client.js ---------------------> tools/compose.mjs ---> lib/client.js
                                                               (üretilmiş, izlenen)
tools/build.mjs ---> lib/client.js + build-info.json (özetler ve üye envanteri)
                               |
tools/pack.mjs --> izin listesi --> ustar + gzip --> bellek içi doğrulama
                                                       |
                                                       v
                                           release/*.tgz + dış özetler
```

- `src/client.js` yazarın kaynak modülüdür ve Node testlerinden doğrudan içe aktarılabilir. `registerTurkish(locale, dictionaries)` yan etkileri sınırlı tutar. İsteğe bağlı `apply(ctx, dictionaries)` yalnız Cordis etkisi kaydeder. Tarayıcıdaki `apply(ctx)` sürümü sözlükleri kendi kapatmasından sağlar; kayıt defterine bu ikinci argüman verilmez.
- `lib/client.js`, resmî istemci paketlerinin kullandığı `window.__ModuleLoader__.load({ id, factory })` kaydını taşır. Fabrika `require` ile hiçbir modül çağırmaz. DICTIONARIES ve işlevler kapanışa gömülüdür; üretilen dosya `Symbol.toStringTag` ile modül işaretini dışa aktarır. `inject: ["locale"]` yalnız hizmet bağımlılığını bildirir; bu, tarayıcı paketlerini içe aktarma bağımlılığı değildir.
- `lib/index.js` saf istemci paketinin host tarafındaki boş girişidir. Kaynak, hizmet, ayar veya dosya oluşturmaz.
- `cordis.patch.yml`, Loader'a bir ekleme satırı sunar: `id: locale-tr-community`, `name: dsh-locale-tr-community`. Dosyanın kökü tek öğeli bir YAML dizisidir. Yerel plugin paketleyicisinin bu biçimi gerçek kurulumda reddettiği görülmüş ve düzeltilmiştir; testler yanlış kök eşlemeyi reddeder.
- `locale/tr.json` ve `locale/en.json`, eklenti yöneticisinin paketi etkinleştirmeden okuyabildiği görünen ad, açıklama ve ayrıntı belgesi bağlantısıdır. `locale/*.json` arayüz sözlükleri değildir; çeviriler derlenmiş istemciye gömülüdür.
- `tools/tar.mjs`, npm'in okuyabildiği sabit biçimli bir ustar akışı ve onu sıkı doğrulayan bir okuyucu üretir. G/Ç ve zaman damgası bağımlılığı yoktur. Üye sırası, izinler, kullanıcı kimlikleri ve gzip zamanı sabittir.

## Kayıt ve geri alma sözleşmesi

`registerTurkish` önce hizmetin `addLanguage` ve `register` işlevlerini ve veri şeklini doğrular. Geçersiz yükte hiçbir kayıt çağrısı yapmaz. Sonra sırasıyla:

1. `locale.addLanguage({ id: "tr", label: "Türkçe", fallback: "en" })` çağırır. Resmî çalışma zamanı kimliği küçük harfe çevirir, etiketi dondurur ve geri yedek zincirini doğrular. Zaten `tr` varsa burada hata verir; paket dil kaydını sahiplenmediği için silmez.
2. Sözlük ad alanlarını sırayla `locale.register(adAlanı, "tr", sözlük)` ile kaydeder. Resmî çalışma zamanı her ad alanı/yerel çifti için sahiplik nesnesi tutar ve kaldırma işlevi döndürür.
3. Bir ad alanı çakışır veya başka bir nedenle hata verirse yalnız bu çağrının döndürdüğü kaldırma işlevlerini ters sırada dener, ardından kendi eklediği dili geri alır ve asıl hatayı yeniden fırlatır. Bir temizleyicinin hata vermesi diğer temizleyicileri veya asıl hatayı gizlemez.
4. Başarılı kayıt, Cordis etkisinin sahiplendiği idempotent bir kaldırma işlevi döndürür. Kapatmada yine yalnız kendi kayıtları ters sırada kaldırılır.

Bu tasarım, birden fazla Türkçe sağlayıcının aynı katalog kaydını birbirinin ayağına dolanmadan yükleme/kaldırma yapmasını engeller. Resmî çalışma zamanı bir dil kataloğa girince aktif dili kendiliğinden değiştirmez; kullanıcı seçimi `setLocale` ile host ayarına yazılır. Paket kaldırıldığında resmî sınıf tercihi silmeden yedek dile döner. Bu davranışlar `test/official-runtime.test.mjs` içinde gözlenir.

## Güven ve bütünlük zinciri

`build-info.json`, gömülü çeviri sözlüğünün kanonik JSON özetini, istemci paketinin bayt sayısı/özetini, dört bilinçli ayırıcıyı ve `build-info.json` dışındaki bütün paket üyelerinin SHA-256 özetlerini taşır. Doğrulayıcı arşivi açmadan önce izin listesini ve gerekli adları denetler; sonra metadata, kod, lisans ve çeviriyi ayrı ayrı inceler ve kayıtlı üye özetleriyle karşılaştırır. Bu, tek bir üyenin sessiz değişimini yakalar. `build-info.json` kendini özetleyemeyeceği için kök arşiv özeti dışarıdaki `.sha256` dosyasına yazılır. Yayın bütünlüğü için bu dış özeti güvenilir kaynaktan edinin. Özetler dijital imza veya uzaktaki bağımsız bir zaman damgası değildir.

Paket üyeleri ile kaynak araçları ayrıdır: testler ve paketleme kodunun kendisi `.tgz` içine girmez. Kaynak ağaçtaki `data/` ve `tools/` da indirilen pakette yoktur; kaynaktan yeniden üretmek veya katkı vermek için depo gerekir. Üretilmiş istemci ve derleme kaydı ise izlenir ve dağıtılır.
