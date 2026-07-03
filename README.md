# MyCards 🃏

16:9 görsel kartları: yükle ya da yapıştır, elle sağa-sola kaydır, kaçıncı görsel olduğunu gör.

**Canlı:** https://gokalpeksi-hue.github.io/mycards/

## Özellikler

- 🖼️ Görsel ekle (çoklu seçim desteklenir) — her görsel otomatik olarak **16:9**'a merkezden kırpılır
- 📋 Kopyaladığın resmi **Ctrl+V** ile veya **Yapıştır** butonuyla doğrudan ekle
- 🏷️ Her karta **isim** (kelimenin anlamı) — ekleme sonrası sorulur, ✏️ ile her zaman düzenlenir
- 🔤 **Sıralama:** Eski → Yeni, Yeni → Eski, A → Z (Türkçe harf sırası) + 🔍 isme göre arama/filtreleme
- 👆 Elle sağa / sola kaydırma (dokunmatik + fare), ok tuşları ve ekran okları da çalışır
- 🔢 Sayaç: hangi görselde olduğunu ("3 / 12") ve görselin numarasını gösterir
- 🕐 Uygulama açıldığında **en son eklenen görsel** ekrana gelir
- 🗑 Tek dokunuşla geçerli görseli silme
- ☁️ **Bulut yedek (otomatik, önerilen):** bir **senkron kodu** belirle — her değişiklik ~3 sn içinde
  buluta yedeklenir; diğer cihazda aynı kodu yazınca açılışta otomatik eşitlenir ("Buluttan getir" ile
  anında da çekebilirsin). İlk istekte sunucunun uyanması ~30 sn sürebilir.
- 📤 **Dosya yedeği (alternatif):** tüm görseller + isimler tek JSON — mobilde "Drive'a gönder / Paylaş",
  bilgisayarda dosya indir → Drive'a yükle; "Dosyadan geri yükle" ile **Birleştir** kayıpsız eşitler.
- 📱 PWA: telefona/masaüstüne kurulabilir, çevrimdışı çalışır. Görseller cihazda (IndexedDB) tutulur.

## Geliştirme

Statik tek sayfa — herhangi bir sunucuyla açılır:

```
python -m http.server 5603
```

İkonları yeniden üretmek için: `node make-icons.js`
