# Çalışma günlüğü

Her oturumun sonunda bir kayıt eklenir. **En yeni kayıt en üstte.**

Kayıt şablonu:

```
## YYYY-AA-GG · Kim çalıştı
**Ne yapıldı**
- <kısa hash> Açıklama
**Kararlar**
- ...
**Yarım kalan işler**
- [ ] ...
```

---

## 2026-12-17 · Efe Erman ve Claude Code: kullanım analizi, misafir ilk deneyimi, iOS 1.6.3 incelemede

**Ne yapıldı**
- Yönetim panelinin Kullanım sayfasından son 30 gün okundu:
  - 22 cihaz uygulamayı açtı, 19'u yeni. Neredeyse hepsi iPhone.
  - 18 konuşma seansı başladı, 3'ü bitti. 11 nesne tanıma başladı, 1'i bitti.
  - Kayıt ekranına 6 kişi geldi, 2 hesap açıldı, 1 e-posta doğrulandı.
  - Bulgular: ilk seans kendiliğinden açılıp misafirin tek hakkını harcıyordu; misafir uygulamayı yeniden açınca profilini kaybediyordu; turdaki zorunlu nesne tanıma birkaç saniyede kapatılıyordu.
  - "Seanstan 0 cevaptan sonra çıktı" verisi yanlıştı: `turnCount` hiç artmıyordu.
- d7735f8: Misafir ilk deneyimi.
  - İlk seanstan önce "İlk pratik nasıl olur?" penceresi (`#firstPracticeModal`). "Başla" ilk konuyu açar, "Daha sonra" menüye götürür.
  - Misafir hakkı (konuşma ve nesne tanıma) seans başlarken değil ilk cevapta düşer (`guestCanStart` / `guestMarkUsed`).
  - Misafir oturumu cihazda saklanır (`lms_guest_session`). Veri ayrı bir misafir anahtarıyla şifrelenir (`lms_guest_key`), token yenilense de profil okunur. Giriş, kayıt ve çıkışta oturum unutulur.
  - Tanıtım turu konuşmadan sonra nesne tanımayı kendisi açmaz.
  - Kayıtta kullanıcı adı e-postadan önerilir. "Uygulamayı Keşfet" sekmelerin üstüne taşındı.
  - Ölçüm: çıkışta gerçek cevap sayısı (`sessionAnswerCount`), AAC kartına dokunma (`aac_use`, ziyaret başına bir kez), misafir devamı (`guest_start` `resume`).
  - Katalog, atlas ekran listesi ve misafir smoke testi güncellendi. 10 Playwright ve 33 node testi geçti.
- Yönetim paneli e110874: Kullanım sayfasına "AAC: karta dokunulan ziyaret / cihaz" satırı.
- 311d6f4: iOS `MARKETING_VERSION` 1.6.3. GitHub Actions'ta derleme 117 TestFlight'a yüklendi.
- App Store Connect:
  - 1.6.3 oluşturuldu, derleme 117 bağlandı.
  - Sürüm notu TR, ABD, İngiltere, Avustralya ve Kanada için girildi.
  - Dil menüsü kaydığı için yanlışlıkla Bangla eklendi, kaydedilmeden kaldırıldı.
  - İncelemeye gönderildi; durum "Waiting for Review". Onaylanınca otomatik yayınlanacak.
- 1.6.2 yayında.

**Kararlar**
- Ses tanıma çalışıyor (Efe doğruladı). İlk seanstaki kayıp ölçüm hatası ve akıştan kaynaklanıyordu.
- Misafir hakkı ilk cevapla kullanılmış sayılır; cevap vermeden çıkan hakkını kaybetmez.
- Misafir verisi kayıt olunca yeni hesaba taşınmıyor (değişmedi). Metinlerde "ilerlemeniz kaybolmaz" yazılmaz.

**Yarım kalan işler**
- [ ] 1.6.3 yayına çıkınca telefonda misafir olarak ilk açılışı dene. TestFlight'ta denenmeden gönderildi.
- [ ] 1-2 hafta sonra Kullanım sayfasına yeniden bak: gerçek cevap sayısı, AAC kullanımı, misafirin geri dönüşü.
- [ ] Yönetim panelini yeniden başlat ki AAC satırı görünsün.
- [ ] 1.6.2'den kalan: arama sıralamalarını yeniden ölç, Android mağaza derlemesi, Instagram sabitleme ve videolar.

---

## 2026-12-06 · Efe Erman ve Claude Code: sağlık verisi kaldırıldı, iOS 1.6.2 incelemede

**Ne yapıldı**
- 4a1f684, 97eb52d: Almanca hazır cevaplar ve dil seçici push edildi. Sonra Almanca işi bırakıldı.
- becc24d: Sağlık verisi artık toplanmıyor. Destek düzeyi ve tanı adımları sihirbazdan çıktı (3 adım kaldı). Etiketler ve BEP rapor satırları da kaldırıldı. `purgeOldHealthData()` eski `bep_profile_<kullanıcı>` kaydını cihazdan ve buluttan bir kez siliyor. Gizlilik metinlerinde artık "sağlık verisi toplanmaz" yazıyor. Service worker sürümü `yildizcan-shell-v40` yapıldı. 22 node ve 10 Playwright testi geçti.
- 29bafc6: iOS `MARKETING_VERSION` 1.6.2 yapıldı.
- App Store Connect:
  - 1.6.2'ye derleme 114 bağlandı.
  - TR, ABD, İngiltere, Avustralya ve Kanada için ad, alt başlık, anahtar kelime, sürüm notu ve açıklamanın son cümlesi girildi.
  - TR ve EN tanıtım videoları kaldırıldı.
- App Privacy: Health ve Sensitive Info etiketten kaldırıldı ve yayınlandı. Kalan 9 veri türü aynı.
- App Compliance: Çin anakarası satıştan çıkarıldı (174 ülke kaldı). Bu yüzden Security Assessment ve AIGC beyanları artık gerekmiyor.
- 1.6.2 incelemeye gönderildi; durumu "Waiting for Review". Onaylanınca otomatik olarak herkese aynı anda yayınlanacak.
- 42fab25: Bu günlük dosyası (NOTLAR.md) oluşturuldu.
- 44b0b85: Gizlilik metni. `privacy.html`'deki "açık rıza zorunludur" cümlesi yerine "veli girer, hizmetin sunulması için işlenir (KVKK md. 5/2-c)" yazıldı. `gizlilik.html`'deki çocuk verileri listesinden "eğitim düzeyi" çıkarıldı. İngilizce metinler zaten doğruydu. Push edildi.
- Instagram hesabı @yildizcan.app kuruldu:
  - Ad "YıldızCan | Özel Eğitim, AAC", ayı profil fotoğrafı, bio.
  - İşletme hesabı, kategori "Uygulama Sayfası".
  - App Store bağlantısını Efe telefondan ekledi.
- İki kaydırmalı tanıtım gönderisi hazırlandı (5'er kart, 1080×1350). Kartlar Playwright ile uygulamanın atlas ekran görüntülerinden üretildi; dosyalar bilgisayarda `Belgeler/yildizcan-instagram/tanitim-gonderileri/`, repoda değil.
  - "YıldızCan nedir?" 6 Aralık 23.2x'te yayınlandı. İlk hâli silindi, sesli kartlar başlığı değiştirilip yeniden yayınlandı.
  - "Sık sorulanlar" Meta Business Suite'te 6 Aralık 23.45'e planlandı.

**Kararlar**
- Almanca yapılmayacak. Kod gizli kalıyor (yalnızca `lms_lang='de'` ile açılır).
- Destek düzeyi ve tanı sorulmayacak; bu bilgi uygulamanın işleyişini değiştirmiyordu.
- Mağaza sayfası yalnızca Türkçe ve İngilizce konuşulan ülkeler için açıldı. Başka diller, uygulama çevrildikten sonra açılacak.
- Çin anakarasında satış yok (ICP kaydı yok).
- Pazarlama Instagram ile başlıyor: önce tanıtım videosu ve iki sabit gönderi, sonra haftada 3 kısa kullanım videosu.
- Gönderilerde çocuk yüzü yok, tedavi vaadi yok. "Konuşamayan çocuğa ses" gibi eksikliği öne çıkaran ifadeler kullanılmıyor; sesli kartlar başlığı "İstediğini kartlarla söylesin".
- Hesap İşletme türünde. Reels'e yalnızca Instagram'ın ticari müzik kütüphanesinden müzik eklenebiliyor.

**Yarım kalan işler**
- [ ] 1.6.2 yayına çıkınca telefonda açıp dene. TestFlight'ta denenmeden gönderildi.
- [ ] Yayından 2-3 hafta sonra arama sıralamalarını yeniden ölç (TR, ABD, İngiltere).
- [x] `privacy.html`'deki eski açık rıza cümlesi düzeltildi; `gizlilik.html`'den "eğitim düzeyi" çıkarıldı.
- [ ] Android için yeni mağaza derlemesi (durum çubuğu eklentisi `@capacitor/status-bar` için).
- [ ] "YıldızCan nedir?" ve "Sık sorulanlar"ı telefondan profile sabitle. Web'de sabitleme yok; "Nedir?" en son sabitlenirse en başta durur.
- [ ] Ana tanıtım videosunu çek (35-40 sn, uygulamanın kendi sesleriyle). Sonra kullanım videoları.
- [ ] Rapor kartı için örnek verili bir rapor ekran görüntüsü (şu an "0 seans" görünüyor).
