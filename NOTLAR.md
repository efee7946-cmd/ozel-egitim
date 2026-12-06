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
