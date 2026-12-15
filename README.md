# 🧸 Cozy Match

Cozy Match, React Native ve Expo kullanılarak geliştirilen, üçlü nesne eşleştirme mantığına dayalı bir mobil bulmaca oyunudur. Mobil Programlama dersi kapsamında geliştirilmiştir.

## 🎮 Oyunun Amacı

Oyun tahtasındaki nesneleri seçerek yedi kutulu tepsiye yerleştirmek ve aynı türdeki üç nesneyi eşleştirerek bütün tahtayı temizlemektir.

## ✨ Uygulama Özellikleri

- Altı farklı zorluk seviyesi
- Katmanlı oyun tahtası
- Üçlü nesne eşleştirme sistemi
- Yedi kutulu tepsi
- Seri eşleşme ve puan sistemi
- Altın, can ve yıldız sistemi
- Günlük ödül
- Geri alma, ipucu, karıştırma ve mıknatıs özellikleri
- İkinci şans mekanizması
- Kalıcı oyun kayıtları
- Geçmiş oyun ve skor takibi
- Animasyonlar ve ses efektleri
- Ses ve titreşim ayarları

## 🛠️ Kullanılan Teknolojiler

| Teknoloji | Kullanım Amacı |
|---|---|
| React Native | Mobil uygulama geliştirme |
| Expo SDK 55 | Uygulama geliştirme ortamı |
| JavaScript | Oyun motoru ve uygulama mantığı |
| SQLite | Kalıcı oyun ve skor kayıtları |
| AsyncStorage | Kullanıcı tercihleri |
| Expo Audio | Ses efektleri |
| Expo Haptics | Titreşim desteği |
| Animated API | Oyun animasyonları |
| Node.js Test Runner | Otomatik testler |
| EAS Build | Android APK oluşturma |

## 🕹️ Nasıl Oynanır?

1. Açık olan bölümlerden birini seç.
2. Oyun tahtasındaki nesnelere dokunarak tepsiye taşı.
3. Aynı türdeki üç nesneyi eşleştir.
4. Tepsinin eşleşme olmadan dolmasını engelle.
5. Bütün nesneleri temizleyerek bölümü tamamla.
6. Yıldız ve altın kazanarak yeni bölümlerin kilidini aç.

## 🧩 Özel Güçler

| Özellik | Açıklama | Maliyet |
|---|---|---|
| ↩️ Geri Al | Son hamleyi geri alır. | Ücretsiz |
| 💡 İpucu | Uygun nesneyi gösterir. | 2 altın |
| 🔀 Karıştır | Görünen nesnelerin yerini değiştirir. | 3 altın |
| 🧲 Mıknatıs | Üçlü eşleşmeyi tamamlamaya yardımcı olur. | 5 altın |

## 📸 Uygulama Ekran Görüntüleri

![Cozy Match Ekran Görüntüleri](docs/screenshots/cozy-match-ekranlar.jpg)

## 💾 Veri Tabanı

SQLite kullanılarak oyuncunun ilerlemesi cihazda saklanmaktadır.

- **profile:** Oyuncu bilgileri, altın, can, bölüm ilerlemesi ve aktif oyun.
- **history:** Tamamlanan oyunlar, puanlar, yıldızlar ve tarihler.

AsyncStorage ile ses ve titreşim tercihleri saklanmaktadır.

## 📂 Proje Yapısı

| Dosya | Açıklama |
|---|---|
| App.js | Ana uygulama ve ekran yönetimi |
| src/engine.js | Oyun motoru |
| src/Board.js | Oyun tahtası |
| src/Item.js | Nesne görselleri |
| src/widgets.js | Ortak arayüz bileşenleri |
| src/store.js | SQLite işlemleri |
| src/Home.js | Ana menü |
| src/Play.js | Oyun ekranı |
| src/Scores.js | Skor ekranı |
| src/rank.js | Sıralama altyapısı |
| src/reward.js | İkinci şans sistemi |
| test.cjs | Otomatik testler |
| assets/ | Görseller ve ses dosyaları |

## 🚀 Kurulum ve Çalıştırma

Bağımlılıkların yüklenmesi:

`npm ci`

Uygulamanın başlatılması:

`npx expo start`

Web ortamında çalıştırılması:

`npx expo start --web`

Otomatik testlerin çalıştırılması:

`npm test`

## 🧪 Testler

Oyun motoru ve SQLite kayıt sistemi için 18 otomatik test hazırlanmıştır. Ayrıca altı farklı bölüm için toplam 300 rastgele oyun kurulumu test edilmektedir.

## 📱 Android APK

Uygulamanın Android kurulum paketi EAS Build kullanılarak başarıyla oluşturulmuştur.

[📥 Cozy Match APK İndirme Bağlantısı](https://expo.dev/accounts/iremgeciit/projects/cozy-match-irem/builds/9a4ff751-5989-44e9-918d-0f0dce322dac)

## 📌 Proje Durumu

Uygulamanın temel özellikleri web ortamında çalıştırılmıştır. Android APK oluşturulmuştur ancak fiziksel Android cihaz testi gerçekleştirilmemiştir.

Supabase çevrimiçi sıralama ve gerçek reklam entegrasyonu bu sürümde etkin değildir. Oyun çevrimdışı çalışabilmektedir.

## 👩‍💻 Geliştirici

**İrem Geçit**

Karabük Üniversitesi – Yazılım Mühendisliği

Mobil Programlama Dersi

2026
