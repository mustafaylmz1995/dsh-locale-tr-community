# DeepSeek Harness için Türkçe

DSH Web arayüzü için resmî olmayan, topluluk yapımı Türkçe dil paketi. Uygulama dosyalarını değiştirmeden **Ayarlar → Genel → Dil** listesine **Türkçe** seçeneğini ekler.

**v0.1.1** · [Paketi indir](https://github.com/mustafaylmz1995/dsh-locale-tr-community/releases/download/v0.1.1/dsh-locale-tr-community-0.1.1.tgz) · [SHA-256](https://github.com/mustafaylmz1995/dsh-locale-tr-community/releases/download/v0.1.1/dsh-locale-tr-community-0.1.1.tgz.sha256) · [Sürüm bilgileri](https://github.com/mustafaylmz1995/dsh-locale-tr-community/releases/download/v0.1.1/release-info.json)

![Türkçe dil seçimi ve sohbet ayarları](https://raw.githubusercontent.com/mustafaylmz1995/dsh-locale-tr-community/main/docs/assets/web-rc2-tr.png)

## Kurulum

DSH CLI ile **web** profilini kullanıyorsanız paketi indirin. Aynı profilde başka bir Türkçe dil paketi varsa önce onu devre dışı bırakın. [Dosyanın özetini doğruladıktan](docs/INSTALL.md) sonra:

```powershell
# Windows / PowerShell
dsh plugin --profile web add "$env:USERPROFILE\Downloads\dsh-locale-tr-community-0.1.1.tgz"
```

```sh
# Linux / macOS — indirdiğiniz klasörde çalıştırın
dsh plugin --profile web add "$PWD/dsh-locale-tr-community-0.1.1.tgz"
```

Web arayüzünü yeniden açın. **Settings → General → Language → Türkçe** yolunu izleyin. Paket dil tercihinizi zorla değiştirmez.

Kaldırmak için isterseniz önce **English** seçin, ardından `dsh plugin --profile web remove dsh-locale-tr-community` çalıştırın ve sayfayı yenileyin.

## Hangi sürümde çalışır?

| DSH | Bu pakette sınananlar |
| --- | --- |
| `0.4.0-rc.2` | Web profilinde kurulum, dil değiştirme, sayfa yenileme, kaldırma ve LocaleRuntime testleri |
| `0.4.0-alpha.1` | LocaleRuntime testleri; [önceki paketin Web ekranları](https://github.com/mustafaylmz1995/dsh-locale-tr-community/blob/main/docs/GUI-VERIFICATION.md) |

Sözlükte **91 ad alanı, 5.552 kayıt** var. Bunlar farklı sürümlerde kullanılan anahtarları da içerir. Her profilde tümü yüklenmez. Eksik çeviriler İngilizce gösterilir. Electron menüleri, sistem tepsisi, üçüncü taraf eklentiler ve sabit kodlanmış metinler kapsam dışındadır. Native Desktop profilinde sınanmadı.

## Nasıl çalışır?

Yalnızca DSH’nin `locale.addLanguage` ve `locale.register` API’lerini kullanır. Başka bir `tr` kaydının üzerine yazmaz. Kaldırıldığında yalnızca kendi kayıtlarını temizler. Çalışma zamanı bağımlılığı, kurulum betiği, ağ isteği, DOM veya depolama erişimi yoktur.

[Kurulum ve sorun giderme](docs/INSTALL.md) · [Test sonuçları](https://github.com/mustafaylmz1995/dsh-locale-tr-community/blob/main/docs/VERIFICATION.md) · [Mimari](https://github.com/mustafaylmz1995/dsh-locale-tr-community/blob/main/docs/ARCHITECTURE.md)

## Çeviri önerin

Çeviriler yapay zekâ desteğiyle hazırlandı; tüm ekranlar dil editörlüğünden geçmedi. [Düzeltme önerirken](https://github.com/mustafaylmz1995/dsh-locale-tr-community/issues/new/choose) ekranı, mevcut ifadeyi ve önerinizi yazın. Kişisel bilgileri paylaşmayın.

[Katkı ve terim rehberi](https://github.com/mustafaylmz1995/dsh-locale-tr-community/blob/main/CONTRIBUTING.md) · [Güvenlik](https://github.com/mustafaylmz1995/dsh-locale-tr-community/blob/main/SECURITY.md) · [Değişiklikler](https://github.com/mustafaylmz1995/dsh-locale-tr-community/blob/main/CHANGELOG.md)

[MIT](LICENSE). DeepSeek tarafından yayımlanmamış veya onaylanmamıştır. [Kaynak metinler ve lisans bildirimleri](THIRD_PARTY_NOTICES.md).

**English:** Unofficial Turkish language pack for the DeepSeek Harness Web UI. Install the release archive with the DSH CLI, then select Turkish in Settings → General → Language. No native patches. Distributed through GitHub Releases, not npm.
