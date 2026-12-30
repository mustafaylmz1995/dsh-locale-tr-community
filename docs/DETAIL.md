# Türkçe topluluk dil paketi

Bu, DeepSeek Harness çekirdek Web arayüzü için **resmî olmayan** bir Türkçe sözlük paketidir. `@deepseek-ai/dsh` 0.4.0-alpha.1 sürümünün genel locale API'siyle `tr` dilini kaydeder. Resmî ürün, onaylı çeviri veya upstream'in yerleşik dili değildir.

## Kapsam

- 91 resmî çekirdek ad alanında 5.542 kayıt; kaynak dili İngilizce, hedef dili Türkçe.
- Dil kimliği `tr`, görünen ad `Türkçe`, yedek `en`.
- Çeviriler yapay zekâ desteğiyle hazırlanmış öneri metinlerdir ve kapsamlı yerel konuşmacı editörlüğünden geçmemiştir. Teknik terimler veya biçimlendirme parçaları bilinçli olarak İngilizce kalabilir.
- Eksik bir anahtar önce aynı ad alanında, sonra `common` ad alanında İngilizceye döner. Dört boş/boşluk hedefi biçimlendirme ayırıcısıdır, eksik değildir.
- Electron menüleri, sistem tepsisi, yerel pencereler, Uzantı Rıhtımı, sürüm rehberi, üçüncü taraf eklentiler ve bu makinedeki mevcut yerel yamalar kapsam dışıdır.

## Güvenlik ve uyumluluk

Yalnız istemcinin `locale` hizmetini kullanır; DOM, stil, depolama, ağ veya native dosya erişimi yoktur. Çalışma zamanı bağımlılığı ve kurulum betiği yoktur. Paket `engines.dsh` ile `>=0.4.0-alpha.1 <0.4.1-0` aralığını bildirir. Kayıt ve kaldırma davranışı kurulu resmî `LocaleRuntime` sınıfıyla API düzeyinde test edilmiştir; gerçek GUI görsel testi yapılmamıştır. Başka bir sağlayıcının `tr` kaydını ezmez; kaldırıldığında yalnız kendi kayıtlarını geri alır.

Lisans önerisi MIT'tir. Upstream İngilizce kaynak metinlere ait MIT bildirimi `licenses/DeepSeek-DSH-MIT.txt` dosyasında korunur. Kurulum ve geri alma adımları için depodaki `docs/INSTALL.md` dosyasına bakın.

---

**English summary:** Unofficial community preview of Turkish (`tr`) dictionaries for the DSH 0.4.0-alpha.1 core Web interface. AI-assisted draft translations cover 91 namespaces and 5,542 entries, with English fallback. Native desktop chrome, third-party plugin dictionaries and local native patches are not included. It uses only the public locale service, has no runtime dependencies or install hooks, and does not overwrite another Turkish provider. Verified at package and API level, not in a rendered GUI. License proposed: MIT, with the upstream notice preserved.
