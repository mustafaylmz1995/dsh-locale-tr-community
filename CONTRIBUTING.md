# Katkı rehberi

Katkılar memnuniyetle karşılanır: çeviri düzeltmeleri, yeni bir DSH sürümüne uyarlama, testler, paketleme ve belge iyileştirmeleri. Bu proje resmî DSH ürününün parçası değildir; katkılar da upstream bakımcılarına otomatik taahhüt veya onay anlamına gelmez.

## Önce kapsamı koruyun

0.1.x hattı bilinçli olarak küçüktür: yalnız resmî çekirdeğin Web istemcisi sözlüklerini genel `locale` API'siyle kaydeden saf istemci eklentisi. Native Electron yamaları, DOM/stil değiştirme, üçüncü taraf eklenti sözlükleri, ham toplantı verileri, kullanıcı profilleri veya başka bir projenin paketleri bu depoya eklenmemelidir. Kapsamı genişletmek istiyorsanız önce bir öneri açıp gerekçe, lisans ve bakım etkisini tartışın.

## Çeviri katkısı

1. Kaynak kaydı doğrulayın: hedef DSH sürümünün resmî paketindeki İngilizce metin, ad alanı ve anahtar. Kişisel yamalardan veya üçüncü taraf eklentilerden alınan metni resmî kaynak gibi eklemeyin.
2. Değişikliği `data/core/en-tr.jsonl` içinde yapın. Her satır yalnız `namespace`, `key`, `source`, `target` alanlarını bu sırayla içeren UTF-8 JSON olmalıdır. Dosya LF satır sonu kullanır, BOM ve `\r` içermez, son satır yeni satırla biter. Aynı ad alanı/anahtar çifti iki kez bulunamaz.
3. `source` kurulu resmî İngilizce metnin aynısı olmalıdır. Yalnız üslup veya anlam düzeltiyorsanız `target` alanına dokunun. Kaynak metin değiştiyse bunu ayrı ve açık bir uyarlama katkısı olarak, hangi upstream sürümünden geldiğini belirterek yapın.
4. `{value}`, `{count}`, `{total}` gibi isimli yer tutucuların adları ve adetleri korunmalıdır. Sıraları değişebilir. İngilizcede bulunmayan bir yer tutucu uydurmayın. Özel ad, teknik terim, komut veya kısa biçimlendirme parçasını çevirmeden bırakmak mümkündür; bunu kısa bir katkı notuyla açıklayın.
5. `data/core/intentional-separators.json` içindeki dört kayıt bilinçli olarak boş veya tek boşluktur. Bunları eksik sanıp kelimeyle doldurmayın. Boş hedef değerli bir çeviridir; `validateDictionary` bu değerleri silmez.
6. Hedefte Han karakteri, sıfır genişlikli yön kontrolü, BOM veya benzeri görünmez karakter bulunmamalıdır. Bu otomatik kontroller yazım ve dil kalitesini kanıtlamaz; bağlamı, Türkçe dil bilgisini ve tutarlılığı insan olarak gözden geçirin.
7. Yapay zekâ desteğiyle hazırlanmış metinler kabul edilir, ancak bunu açıkça belirtin. Anlamdan emin olmadığınız yerde tereddüdünüzü yazın; akıcı görünen ama yanlış bir çeviri sessiz kalmaktan daha zararlıdır.

Çeviri belleğini elle düzenlemek yerine yapılandırılmış alan dışında bir şey eklemeyin. Herhangi bir üçüncü taraf çeviriyi yalnız lisansı ve kaynağı açıkça uyumluysa ve bildirimleri korunabiliyorsa önerin; lisansı belirsiz metni göndermeyin.

## Kısa terim rehberi

| Kaynak | Türkçe | Bağlam |
| --- | --- | --- |
| agent / subagent | ajan / alt ajan | İş yapan bileşen |
| session / workspace / worktree | oturum / çalışma alanı / çalışma ağacı | Birbirinin yerine kullanmayın |
| plugin / connector | eklenti / bağlayıcı | Ürün adlarını çevirmeyin |
| chat / conversation | sohbet / konuşma | Ekran / mesaj dizisi |
| trajectory / work details | işlem geçmişi / işlem ayrıntıları | Ajan adımları |
| Installed | Yüklü / Yüklendi | Durum / tamamlanma bildirimi |
| Click | Tıkla / Tıklayın | Eylem etiketi / kullanıcıya yönerge |
| Nightly / commit / webhook | Nightly / commit / webhook | Kanal ve teknik terimler |

## Kaynak değişikliği yaptıysanız

- `src/client.js`: istemci yarısı. Yalnız `locale` hizmetini kullanın; DOM, stil, depolama, ağ, dinamik kod, zamanlayıcı, kullanıcı verisi toplayan telemetri eklemeyin. Dış modül çağırmayın.
- `lib/index.js`: host yarısı. Saf istemci eklentisinde boş `apply` olarak kalmalıdır.
- `cordis.patch.yml`: Loader'ın beklediği **üst düzey YAML listesi** biçimini koruyun. Kök bir eşleme (`insert:`) DSH tarafından reddedilir; doğru biçim `- insert:` listesidir.
- `package.json`: yeni çalışma zamanı bağımlılığı, kurulum öncesi/sonrası betiği, uzak kaynaktan kod indirme veya `private` bayrağını kaldırma eklemeyin. Sürüm aralığını yalnız gerçekten sınanmış DSH sürümüne göre genişletin.
- `lib/client.js` ve `build-info.json` üretilmiş çıktılardır; elle düzenlemeyin. `npm run build` bunları `src/client.js`, `package.json` ve çeviri belleğinden yeniden üretir. `build-info.json` ayrıca dağıtılan diğer dosyaların içerik özetlerini kaydeder. Paket içeren belgelerden birini değiştirdikten sonra yeniden derleyin.
- Simge özgün ve kendi kendine yeterlidir. Betik, olay işleyicisi, dış bağlantı, gömülü görüntü veya başka bir projenin sanat eserini eklemeyin. Değiştirirseniz açık ve koyu temada küçük ölçekte okunabilirliğini kontrol edin.

## Gizlilik ve bakım sınırı

Git geçmişine veya katkı olarak token, parola, `.env`, özel anahtar, çerez, kullanıcı profili, ham oturum kaydı, kişisel bilgi içeren ekran görüntüsü ya da yayın izni olmayan toplu uygulama verisi koymayın. Hata ayıklama çıktısını paylaşmadan önce kişisel yolları ve kimlik bilgilerini ayıklayın. Bu depo `release/` çıktısını izlemez; kullanıcıya ait yerel DSH profiline, çalışan uygulamaya veya başka bir projenin Git deposuna test sırasında yazmayın. Deneylerinizi geçici bir `DSH_HOME` ve ayrı profil altında yapın.

## Geliştirme ve doğrulama

Node.js 22 veya üstü ve npm yeterlidir; proje bağımlılığı yoktur.

```powershell
npm run build
npm test
npm run pack
npm run verify
```

`npm test`, makinede kurulu DSH olmadan da veri, kayıt, tar ve paket bütünlüğü testlerini çalıştırır. Kurulu Resmî `LocaleRuntime` ile isteğe bağlı sınama için o makinedeki salt okunur paket istemci dosyasının yolunu ortam değişkeniyle verin. Yolu koda veya depoya yazmayın; bu sınama dosyayı depoya kopyalamaz, canlı profil veya ağ kullanmaz.

```powershell
$env:DSH_LOCALE_RUNTIME = "<DSH kurulumu>\node_modules\@deepseek-ai\dsh-client-locale\lib\client.js"
npm test
```

Bu API testi gerçek GUI testi değildir. Yeni bir DSH taban sürümü iddia ediyorsanız sürümü, tarihi, hangi paket dosyasının salt okunduğunu ve neyin gözlenip neyin gözlenmediğini `docs/VERIFICATION.md` dosyasına ekleyin. Sürüm aralığını yalnız yeterli kanıt varsa güncelleyin.

`tools/pack.mjs` sabit bir izin listesi kullanır; yeni bir dağıtım dosyası eklemek `tools/package-files.mjs`, `tools/build.mjs` ve doğrulayıcı üzerinde bilinçli bir değişiklik ister. `npm run pack` kendi arşivini yazmadan önce bağımsız doğrulamadan geçirir. `release/` altındaki yan dosyaları elle imza sanmayın; bunlar bütünlük özetleridir.

Katkı gönderen, gönderdiği özgün kodu, belgeyi, sanat eserini ve çeviri metnini projenin MIT lisansı altında paylaşmaya hakkı olduğunu onaylar. Upstream'den gelen materyal kendi bildirimleriyle kalır. Bir katkının kabulü bu önizlemenin resmî ürün haline geldiği veya her DSH sürümünde çalışacağı anlamına gelmez.

## Web testi ve sürüm farkları

Linux’ta depo kökünden çalıştırın. Örnek, test araçlarını geçici klasöre kurar; pakete eklemez. DSH için pnpm ve Chrome gerekir. `CHROME_CHANNEL` tanımlanmazsa Playwright’ın Chromium kurulumu kullanılır.

```sh
npm run pack
root=$PWD
work=$(mktemp -d)
(
  set -e
  cd "$work"
  npm install --ignore-scripts --no-audit --no-fund @deepseek-ai/dsh@0.4.0-rc.2 playwright@1.66.1
  export CHROME_CHANNEL=chrome
  node "$root/tools/web-check.mjs" "$root/release/dsh-locale-tr-community-0.1.1.tgz"
  node "$root/tools/web-check.mjs" --capture
  node "$root/tools/drift.mjs" snapshot.json
)
```

İlk komut arşivi temiz profile kurar, arayüzü sınar ve paketi kaldırır. `--capture`, eklentisiz ayrı profilde yalnızca test tarayıcısına gelen betikte dil kaydını gözler. Kurulu DSH dosyaları değişmez. Yakalama imzası değişirse test başarısız olur. Geçici klasördeki profilleri ve ham veriyi yayımlamayın.

Haftalık ve elle tetiklenen iş akışı `@latest` ile karşılaştırır. `added`, `changed` ve `removed` varsa komut 1 döner. Yüklenmeyen sözlükler `unobserved`, eski sürümler için bilinçli tutulan anahtarlar `data/core/legacy-keys.json` ile `retainedForCompatibility` altında görünür. Bir anahtarın görünmemesi, üründen kesin olarak silindiğini kanıtlamaz. Yeni kayıtları bağlamında inceleyin; otomatik çeviri eklenmez. Bellek değişince `build-info.json` özetlerini ve sayıları inceledikten sonra testlerdeki sabit beklentileri güncelleyin.
