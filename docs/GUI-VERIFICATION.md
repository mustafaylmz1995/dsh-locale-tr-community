# Gerçek Web arayüzü doğrulaması — izole smoke test

Test tarihi: **30 Aralık 2026**. Bu kayıt, yayımlanan `dsh-locale-tr-community@0.1.0` paketinin bu tarihte gerçek bir DSH Web arayüzünde denendiği gözlemleri içerir. [`VERIFICATION.md`](VERIFICATION.md) paket ve API doğrulamasının kaydıdır; bu belge onun yerine geçmez, sonradan yapılan arayüz denemesini ekler.

Bu belge ve `docs/assets/` altındaki ekran görüntüleri kaynak deposuna aittir, paket veya GitHub sürüm varlığı değildir. Test için yeni sürüm yayımlanmadı; yayımlanan arşiv değiştirilmedi.

## Kısa sonuç

- **Paket gerçek arayüzde çalıştı.** Boş bir deneme profilinde gerçek DSH Web uygulaması Türkçe açıldı. Ayarlardaki dil seçicisinde `Türkçe` seçiliydi; `English` seçilince o sırada görünen ekranlar gerçekten İngilizceye döndü, yeniden `Türkçe` seçilince Türkçeye döndü. Sayfa yenilendikten sonra ana ekran yine Türkçe geldi. Eklenti yöneticisi paketi `v0.1.0`, `Çalışıyor` olarak gösterdi.
- **Arayüz eksiksiz Türkçe değil.** Eklenti yöneticisinde bazı yerleşik ve deneysel eklentilerin görünen adları İngilizce kaldı. Sağlayıcı, model, ortam değişkeni ve ajan kimlikleri gibi teknik adlar da İngilizce göründü. Dil seçicisi diğer dilleri kendi yerel adlarıyla listeler. Bu sonuçlar yalnız aşağıda gözlenen ekranlar içindir; bütün yüzeylerin denetimi değildir.

## 1. Kurulum ve test düzeneği

1. Benzersiz, boş bir geçici `DSH_HOME` oluşturuldu. Kullanıcının günlük DSH Desktop profili, canlı uygulaması ve yerel v0.11.0 yaması bu testte kullanılmadı.
2. Paket, GitHub’daki herkese açık `v0.1.0` sürümünden indirildi. İndirme HTTP **200** döndü. `dsh-locale-tr-community-0.1.0.tgz` boyutu **104.512 bayt**, SHA-256 özeti **`5a8c0cb39bf74a3f7258eaaf8f692724b6faf84690f4e10acdc8375588cfe9e8`**; yayımlanan özetle aynı.
3. Paket, DSH Desktop paketlemesindeki DSH CLI’ın kendi `plugin --profile web add` komutuyla **yalnız geçici ortama** kuruldu; çıkış kodu **0**. Deneme profilinin demetleri `@deepseek-ai/dsh-base, @deepseek-ai/dsh-web-app, dsh-locale-tr-community` oldu. Yapılandırma dökümünde `locale-tr-community` girdisi göründü. Kurulan istemcinin SHA-256’sı yayımlanan gömülü istemciden farklı değildi: `b5da66fc8705c3ae433d96b7074f3038aaea1542d7eaba572fa6ced162a87c03`.
4. Aynı geçici ortamla `web --no-open --host 127.0.0.1 --port 0` başlatıldı. Yalnız bu makinedeki geri döngü arayüzü dinlendi. Uygulamaya gerçek Opera (Chromium) penceresinde, bu test için açılan ayrı sekmeden erişildi. Ekran metinleri gerçek görüntülerden ve erişilebilirlik ağacındaki işlenmiş React arayüz metinlerinden okundu.
5. Arayüzde **Geçerli sürüm: 0.4.0-alpha.1** görüldü. Kullanıcı hesabına giriş yapılmadı, API anahtarı girilmedi, model çağrısı yapılmadı. İsteğe bağlı ilk kullanım pencereleri kapatıldı; sohbet gönderilmedi. Yerel oturum bağlantısı yalnız izole tarayıcı sekmesinde kullanıldı; belgeye veya depoya yazılmadı.
6. Test sunucusu durduruldu; geçici deneme profili ve geçici dosyalar silindi. Bu, kalıcı bir kurulum değildi ve canlı DSH süreçleri durdurulmadı.

## 2. Gözlenen ekranlar ve davranış

### Ana ekran ve ilk açılış

İlk işlenen ana ekranda `Bilinmeyene Doğru`, `Önizleme`, `Çalışma alanı seç`, `Dosya ekleyin veya komut çalıştırın`, `Mesaj gönder` gibi etiketler Türkçeydi. Sonraki gözlemlerde kenar çubuğunda `Yeni oturum`, `Eklentiler`, `Otomasyon görevleri`, `Oturumlarda ara`, `Daha fazla`; çalışma alanında `Sağ kenar çubuğunu aç`, `Standart mod`, `Çalışma alanına yazma`, `Model seç` görüldü. İlk kullanım katmanı da `Önizleme bildirimi`, `Devam et`, `Başlayın`, `Kapat`, `API anahtarı ekle`, `Oturum aç` ve hesap gerekmeden çalışmanın yerel olduğunu anlatan Türkçe açıklamayla geldi.

![İzole kurulumun Türkçe ana ekranı](assets/gui-tr-home.png)

### Ayarlar → Genel ve gerçek dil değişimi

`Hesap menüsü` → `Ayarlar` → `Genel` ekranında `Tercihler`, `Dil`, `Görünüm`, `Açık`, `Koyu`, `Sistem`, `Yazı tipi boyutu`, `Yalnızca konuşma içeriğini etkiler`, `Sohbet deneyimi`, `Varsayılan oturum izni`, `Çalışma ayrıntıları ne zaman daraltılsın`, `Tamamlandığında`, `Tüm yanıtlar`, `Kişiselleştirilmiş öneriler`, `Kodlama görünümünü göster`, `Performans ve kullanım`, `Etkileşim ve kısayollar`, `Kısayolları düzenle`, `Veri yönetimi` ve `Geçerli sürüm: 0.4.0-alpha.1` okundu. `Dil` denetiminde `Türkçe` seçiliydi. `px`, `DSH`, `API` gibi teknik kısaltmalar Latin harfleriyle kaldı.

![Türkçe seçili Gerçek DSH Genel Ayarlar ekranı](assets/gui-tr-settings.png)

Dil kutusu açıldığında seçenekler kendi yerel adlarıyla görüldü: `中文`, `English`, `日本語`, `Español`, `Français`, `Deutsch`, `Русский`, `Português`, `Türkçe`. `English` seçildiğinde o sırada görünen ana ekran ve Genel Ayarlar gerçekten İngilizceye döndü: `Into the Unknown`, `Choose workspace`, `Settings`, `General`, `Models`, `Agent presets`, `Remote connection`, `Language`, `Appearance`, `Current version`. Ardından `Türkçe` seçildi ve aynı yüzeyler Türkçeye döndü. Sayfa **F5** ile yenilendi; yeniden görünen ilk kullanım katmanının arkasındaki ana ekran Türkçeydi. Bu, paket verisinin yüklenmiş olmasının ötesinde gerçek dil değişiminin çalıştığını gösterir; bütün olası rotaların değil, gözlenen ekranların sonucudur.

### Ayarlar → Modeller

`Modeller` ekranında `Aşağıdaki sağlayıcıların modellerini kullanmak için API anahtarlarınızı girin.`, `API anahtarı`, `Ortam değişkeni algılanmadı. Bir API anahtarı girin veya ortamınızda DEEPSEEK_API_KEY öğesini yapılandırın.`, `Modeller`, `Model ekle`, `Gelişmiş ayarlar`, `İptal`, `Uygula`, `Model sağlayıcısı ekle`, `Yardımcı modeller`, `Varsayılan yardımcı model`, `Otomatik`, `Varsayılan`, `Kimlik doğrulama ayrıntıları` gibi metinler Türkçeydi. API anahtarı alanı boştu. Ürün/sağlayıcı/model adları `DeepSeek API`, `deepseek-official`, `deepseek-flash`, `DeepSeek-V4.1-Flash`, `deepseek-v4-pro`, `DeepSeek-V4-Pro` olarak göründü. Bunlar teknik veya tescilli adlardır; arayüz cümlelerinin çevrilmemiş olduğunu tek başına göstermez.

![Türkçe açıklamalı Modeller ayarları](assets/gui-tr-models.png)

### Ayarlar → Ajan ön ayarları

`Ajan ön ayarları` ekranında `Ajanın araçlarını ve nasıl çalışacağını seçin. Günlük görevler için Standart modu, DSH’ye yetenekler eklemek için Oluşturucu modunu kullanın.`, `Yerleşik`, `Yeni görev varsayılanı`, `Sohbet modu`, `PTC modu`, `Minimal mod`, `Oluşturucu mod`, `Mod ayrıntıları`, `Nasıl kullanılır`, `Yapılandırmayı görüntüle` ve kart açıklamaları Türkçe göründü. Teknik ön ayar kimlikleri `standard`, `chat`, `ptc`, `minimal`, `cordis` olarak kaldı.

![Beş yerleşik ajan ön ayarı ve Türkçe açıklamaları](assets/gui-tr-agent-presets.png)

Görüntüde bir de yerleşim gözlenmiştir: ilk kartın başlığı `Standart mod` yerine dar alanda `Stan…` görünmekte, uzun bazı açıklamalar da üç noktayla kesilmektedir. Bu bir çeviri eksiği kanıtı değildir; kart genişliği, taşma veya kısaltma davranışının ayrıca incelenmesi gerekir. Bu testte kapsamlı metin taşması denetimi yapılmadı.

`Özel` altındaki `Ön ayar oluşturmam için ajan bana yardım etsin` seçeneğine tıklandığında yalnız geçici profilin seçili modu `Oluşturucu mod` oldu. Girdi kutusu boştu, `Mesaj gönder` etkisizdi; mesaj gönderilmedi ve model çağrısı yapılmadı.

### Eklentiler yöneticisi ve paketin ayrıntıları

`Eklentiler` düzenek metinleri `Eklentiler`, `Yenile`, `Eklenti ekle`, `Eklenti adlarında ara`, `Yüklü`, `Yerleşik`, `Deneysel`, `9 eklenti daha göster` Türkçe açıldı. `Yüklü` altında paket, simgesiyle **`Türkçe topluluk dil paketi`** olarak göründü. Aynı liste bazı yerleşik ve deneysel eklenti adlarının İngilizce kaldığını da gösterdi; bunlar §3’te kayıtlıdır. `9 eklenti daha göster` açılmadı; bu nedenle listenin geri kalanı için sonuç bildirilmiyor.

![Eklenti yöneticisinde yüklenen Türkçe paket ve İngilizce kalan bazı eklenti adları](assets/gui-tr-plugins.png)

Paketin ayrıntısına girildiğinde başlık `Türkçe topluluk dil paketi`, sürüm `v0.1.0`, durum `Çalışıyor` göründü. Paket etkindi; egemen düğme `Devre dışı bırak` idi. Açıklama paketteki şu metinle aynıydı: “Resmî DeepSeek Harness çekirdek arayüzü için resmî olmayan Türkçe sözlük taslağı. tr dilini genel API ile kaydeder; eksik bir çeviri İngilizceye döner. Masaüstü kabuğunu değiştirmez.” Ayrıntıda `Ayarlar`, `Genel bakış`, `Sürüm bilgileri`, `Bileşenler`, `Toplam 1`, `locale-tr-community`, `dsh-locale-tr-community` ve `Çalışıyor` görüldü. Bu paket yöneticisi etkinleştirmesi yalnız silinmiş deneme profiline aitti; paketi devre dışı bırakma veya kaldırma etkileşimi bu GUI testinde denenmedi (CLI kaldırma önceki paket doğrulamasındadır).

![Türkçe topluluk dil paketi v0.1.0 ayrıntıları; Çalışıyor](assets/gui-tr-pack-detail.png)

## 3. Ekranda İngilizce kalan gözlemler

Aşağıdakiler bu izole gerçek arayüzde okunan metinlerdir. Sözlükte bir kelimenin karşılığının bulunması, eklenti yöneticisinin görünen adını tek başına Türkçeleştirmeye yetmemiştir; bunun kaynak düzeyindeki nedeni bu smoke testte ayrıca kanıtlanmadı.

| Yer | Gözlenen İngilizce metin | Değerlendirme |
| --- | --- | --- |
| Eklentiler → Yerleşik | `Shell` | Teknik ödünç sözcük olarak bilinçli korunmuş olabilir; insan ürün kararı gerekir. Sözlükte de `settings.shell/title` hedefi `Shell`’dir. |
| Eklentiler → Yerleşik | `Session titles` | Türkçe bir ad beklenebilecek, ekranda İngilizce kalan görünen ad. |
| Eklentiler → Deneysel | `Voice input`, `Read aloud`, `Custom plugin indexes`, `Auto authorization review`, `Change requests & worktrees`, `Connectors` | Türkçe bir ad beklenebilecek, ekranda İngilizce kalan görünen adlar. Dar sütunda `Change requests & worktrees` görsel olarak `Change requests & worktr…` biçiminde kesildi; tam ad erişilebilirlik metninden okundu. |

Bu listedeki `Read aloud` ve `Connectors` için sözlükte sırasıyla `read-aloud/read` → `Sesli oku` ve `connectors/title` → `Bağlayıcılar` kayıtları vardır. Paket verisinde genel bir eklenti başlığı çevirisi bulunması ile eklenti yöneticisinin gösterdiği adın aynı anahtarı kullanması farklı şeylerdir. `Session titles` ise sözlükteki `settings.models/sessionTitleModel` → `Oturum başlıkları` kaydından farklı bir görünen ad olarak kaldı. Bu gözlemler, düz `en-tr.jsonl` satırlarının dolu olmasının tam Türkçe arayüz için yeterli olmadığını gösteriyor.

Ayrıca doğal olarak değişmeyen veya teknik kullanımı olan şu adlar görüldü:

- Sağlayıcı, model ve ortam değişkeni: `DeepSeek API`, `deepseek-official`, `deepseek-flash`, `DeepSeek-V4.1-Flash`, `deepseek-v4-pro`, `DeepSeek-V4-Pro`, `DEEPSEEK_API_KEY`.
- Ajan ön ayar kimlikleri: `standard`, `chat`, `ptc`, `minimal`, `cordis`; kart adlarında teknik kısaltma `PTC modu`.
- Genel Ayarlar’da teknik birim ve kısaltmalar: `px`, `DSH`, `API`.
- Dil seçicide diğer dillerin yerel adları: `中文`, `English`, `日本語`, `Español`, `Français`, `Deutsch`, `Русский`, `Português`.

Bu ikinci küme “çevrilmemiş cümle” diye sunulmamalıdır; ancak ekranda Latin harfli teknik adlar bulunduğu için “hiç İngilizce yok” iddiası da doğru olmaz. İlk tablodaki görünen adlar ise eksiksiz Türkçe hedefi için gerçek bir kapsam açığıdır.

## 4. Sınırlar ve sonraki adımlar

- Bu, paketlenmiş DSH’nin **Node tabanlı `web` profiliyle gerçek Chromium/Opera arayüzünde** yapılmış bir smoke testtir. Electron native Desktop penceresi, uygulama menüsü, sistem tepsisi, native ileti kutuları, gömülü terminal veya duyarlı masaüstü kabuğu bu izole başlatmada yoktu ve denenmedi. Bu paket zaten yalnız resmî çekirdek locale API’sini kullanır; native yüzeyler için yama içermez.
- Oturum açılmadığı ve API anahtarı girilmediği için gerçek model yanıtları, sohbet içi üretilen metinler, araç çağrıları, akış (streaming), uzun oturumlar, uzak bağlantı ve üçüncü taraf eklenti ekranları denenmedi. “Her yüzey ve her kullanıcı akışı Türkçe” sonucu çıkarılamaz.
- Yalnız bu belgede gözlenen ekranlar incelendi. Bu test bağımsız bir çeviri kalite ölçümü, tam klavye kullanılabilirliği veya bütün ekranlarda taşma denetimi değildir. Kartlardaki bir başlık kırpılması görüldü; diğer ekranların taşma durumu sistematik olarak taranmadı.
- Bu test, kullanıcının günlük olarak kullandığı yerel v0.11.0 yamalı kurulumu veya onun native/üçüncü taraf kapsamını doğrulamaz. Buradaki temiz kurulum yalnız topluluk `0.1.0` topluluğunun 91 çekirdek Web sözlüğünü yükler. Kullanıcının kendi kurulumunda bulunan tüm yerel çevirilerin bu pakete taşındığı anlamına gelmez.
- Bir sonraki paket çalışmasında öncelikle eklenti yöneticisindeki İngilizce kalan görünen adların hangi katalog/API kaynağından geldiği incelenmeli, çeviri kaydıyla çözülebilenler düzeltilmelidir. API kapsamı dışındaki native metinler için ise resmî ürün desteği ya da ayrı ve kırılgan yerel yamalar gerekir. Bir düzeltme yeni sürüm ve ayrı bir paket doğrulaması gerektirir; bu belge onu yapmaz.
- `build-info.json` ve paketteki diğer dosyalar bu testte değiştirilmedi. Paket meta verisinin ilk doğrulama sırasındaki “çalışan DSH GUI’sinde test edilmedi” kaydı yayımlanan arşiv için tarihseldir; bu belge sonradan yapılan gerçek GUI denemesinin kaydıdır. Yeni sürüm etiketi, yeni GitHub sürümü veya değiştirilmiş sürüm varlığı yoktur.

## 5. Ekran görüntüsü bütünlüğü

Görüntüler bu testte açılan izole Opera penceresinden alındı ve yalnız uygulama alanını içerecek şekilde kırpıldı; tarayıcı chrome’u, sekmeler, adres çubuğu ve kullanıcı hesap başlıkları dışarıda bırakıldı. Görünen ürün adları DSH arayüzünün parçasıdır. Giriş belirteci, parola, API anahtarı veya gerçek kullanıcı verisi görüntülerde/depoda yoktur.

Kanıt kopyaları `docs/assets/` altındadır. Bu kırpılmış kopyalar 900 × 880 pikseldir.

| Görüntü | Bayt | SHA-256 |
| --- | --- | --- |
| [`gui-tr-home.png`](assets/gui-tr-home.png) | 19.096 | `f357e85ff370e13556f69875fe56aa4ff771eb4ac6d03ed4f911da60950c384f` |
| [`gui-tr-settings.png`](assets/gui-tr-settings.png) | 43.809 | `70817f732efcd39c7c30ec20789cecf3dfb15fd098dc90721643f693c74aaaf7` |
| [`gui-tr-models.png`](assets/gui-tr-models.png) | 51.099 | `8bda5941e5ca4bcfd11346830883d297e74850b78cd985ee53b81bd1ced72e11` |
| [`gui-tr-agent-presets.png`](assets/gui-tr-agent-presets.png) | 68.840 | `f1f765e377c918ac43685f7ad2a0886f6a1a16ab46d3140e45b4ec51378cf93e` |
| [`gui-tr-plugins.png`](assets/gui-tr-plugins.png) | 36.690 | `63edd44bdfe459cf34cc90ba87035231e4f4b41b6d5c11646e80cb32a9515076` |
| [`gui-tr-pack-detail.png`](assets/gui-tr-pack-detail.png) | 51.242 | `342f31f953f98073903164cbf3b81950ad12353d5a883687be376ed947cafe19` |

Bu belge kaynak deposunun parçasıdır; yayımlanan `.tgz` içinde yer almaz. Arşivin değişmediği, doğrulama paketleme betiği ve testleriyle değil bu ayrı GUI denemesinin kapsamıyla sınırlı olarak kontrol edildi.
