# Benim Gözümden
Aysel İrem Işık · YZM381 Deneyim · Ödev 7

Yazılarda merak ettiğin bölümü bulan Chrome eklentisi. Aynı fotoğrafçılık yazısına bir fotoğrafçının yaşamından, dijital dönüşümden veya objektifin çalışma biçiminden başlayabilirsin.

[Canlı demo](https://ayseliremisik856-creator.github.io/benim-gozumden/demo/) · [Eklentiyi indir](https://github.com/ayseliremisik856-creator/benim-gozumden/releases/latest/download/BenimGozumden.zip)

[1.4 sürümünün Vikipedi ana sayfasındaki görünümü](demo/anasayfa.png)

## Okuma sinyalleri · v1.3.0

- **Duraksama.** Sayfa odaktayken aynı bölümde 15 saniye kaydırma olmazsa “Neyi anlamadın?” kutusu açılır. Durmak tek başına puan kazandırmaz. Okur ilk cümleyi görebilir, bir ifade seçebilir veya yardımı kapatabilir. Aynı bölümde bir kez sorulur.
- **Hızlı kaydırma.** Yaklaşık 850 ms içinde uzun bir mesafe kaydırıldığında bölüm menüsü önerilir. Uyarı en sık 30 saniyede bir gösterilir.
- **Geri dönüş.** Başka bir bölümde durup geri gelmek ilgili bölüme en fazla iki ek puan verir.
- **Metin seçimi.** Yazıda 2–120 karakter seçmek geçtiği cümleyi ve varsa ilişkili bir bölümü gösterir. Seçimden elde edilen sözcük parçaları eşleşen adaylara en fazla üç puan ekler. İlgi puanı yalnızca seçilen açıyla eşleşen bölümler arasında sıralamayı etkiler.

“Bu sayfada tekrar sorma” seçeneği sayfa yenilenene kadar gözlemi durdurur. Hareketler ve seçim geçmişi veritabanına yazılmaz. Sunucu modunda mevcut bölüm metinlerine yalnızca toplam sinyal puanı eklenir. Yardım metinleri sabit seçeneklerden ve sayfadaki alıntılardan oluşur.

## Farklı sitelerde kullanım

Türkçe Vikipedi maddelerinde panel düğmesi otomatik görünür. Haber, blog, tarif veya teknik belge sayfalarında Chrome uzantılar menüsünden **Benim Gözümden** simgesine tıkla. Eklenti yalnızca etkin sekmeye geçici erişim ister. İçerik değişirse paneli kapatıp açarak yeniden tara.

Panel 1.4 sayfadaki başlıkları gösterir. Vikipedi ana sayfasında tablo başlıklarını, makalelerde bölüm adlarını kullanır. Başlık seçince ilgili metinden bir alıntı açılır. “Bana bir bölüm öner” seçeneği sekiz ilgi alanından en güçlü eşleşmeyi kullanır. Eski üç seçenek görünüyorsa chrome://extensions sayfasında Benim Gözümden kartını yeniden yükleyip Vikipedi sekmesini yenileyin.

Tarayıcının korumalı sayfaları, Chrome Web Mağazası, PDF görüntüleyicileri ve yalnızca görsel veya video içeren sayfalar desteklenmez. Gömülü çerçeveler taranmaz. Sayfa yapısı ve kelimeler sonuçları etkileyebilir. Yerel sunucu modunu kullanıyorsan yeni sürümün sunucusunu da yeniden başlat.

## Yerel backend

Node.js 24 ile tam proje klasöründe aşağıdaki komutları sırayla çalıştırın.

```sh
npm ci
npm test
npm start
```

[Sunuculu demoyu aç](http://127.0.0.1:3817/demo/) veya uzantıyı yeniden yükleyip Vikipedi sekmesini yenileyin. Panelde **Yerel sunucuyu kullan** düğmesine basıp bir bölüm seçin. Tarayıcı modu varsayılandır. GitHub Pages yalnızca tarayıcı modunda çalışır. Sunucuyu terminalde Ctrl+C ile durdurabilirsiniz.

Express yalnızca bu bilgisayarda 127.0.0.1 adresinde çalışır. POST /api/recommend başlıkları ve bölüm başına en fazla 900 karakteri işler. POST /api/like beğeniyi profile ekler. DELETE /api/profile etkin sunucu profilini siler. GET /api/health bağlantıyı sınar. Sunucuya giden metinler veritabanına yazılmaz. SQLite dosyasında (data/profiles.sqlite) rastgele profil anahtarının özeti ve kelime parçalarının sayaçları kalır. Yerel demo, eklentinin sunucu modu ve tarayıcı modu ayrı profiller kullanır. Geçmişi silmek için ilgili moddayken sıfırlama düğmesine basın. Bu servis yerel kullanım içindir.

## Kurulum ve deneme
1. Proje arşivini çıkar. Chrome'da chrome://extensions adresini aç ve Geliştirici modunu etkinleştir.
2. Paketlenmemiş öğe yükle ile manifest.json içeren extension klasörünü seç. Yalnızca eklenti ZIP'ini indirdiysen çıkardığın klasörü seç.
3. Türkçe Vikipedi'de uzun bir madde aç veya açık sekmeyi yenile. Sağ alttaki Benim Gözümden düğmesine bas. Bir bölüm seç ve Bölüme git ile başlığın vurgulandığını kontrol et.
4. Bir bölüm için İlgimi çekti düğmesine bas. Öneri düğmesiyle yeniden dene. Öğrendiklerimi sıfırla ile kayıtları sil.

Kurulumsuz deneme için demo/index.html dosyasını doğrudan Chrome'da aç. Örnek metin kurgusaldır. Demo profili sayfa yenilenince silinir. Eklenti profili tarayıcıda kalır. Node.js ile proje klasöründe `node test.js` komutu üç seçimi, ağırlıkların toplamını, eşitliği, beğeni etkisini ve boş sonuçları sınar.

[Yerel demo — insan hikâyeleri](demo/demo0.png) · [Kırılma anları](demo/demo1.png) · [Nasıl çalışır?](demo/demo2.png)

## Deneyime katkısı ne?

### 1. Sürtünme ve problem
Uzun bir maddede içindekiler listesi konuları gösterir. Okur, hangi başlığın kendi sorusunu yanıtladığını anlamak için birkaç bölümün girişini okumak zorunda kalabilir. Örneğin fotoğrafçılığın nasıl değiştiğini merak eden biri teknik ayrıntılarda kaybolabilir.

### 2. Aday havuzu ve refleks
“Bana bir bölüm öner” seçilince ana yazıdaki en az 40 karakterlik h2–h4 bölümleri ve başlıksız paragraflar değerlendirilir. Kaynakça gibi yardımcı başlıklar elenir. Yerel kural tabanlı sınıflandırıcı başlıkta eşleşen ilk iki farklı sözcüğe üçer, ilk 900 karakterdeki en fazla altı farklı eşleşmeye birer puan verir. Beğenilerle ortak sözcük parçaları en fazla beş puan ekler. Softmax ile göreli ağırlıklar hesaplanır. Bunlar ölçülmüş kullanıcı olasılıkları değildir. En yüksek puan seçilir, eşitlikte sayfa sırası korunur. Tüm puanlar sıfırsa öneri gösterilmez. Serbest metin üretilmez.

Beğeni başına en fazla 15 sözcüğün ilk beş harfi kullanılır. En fazla 120 parça ve sayaçları chrome.storage.local içinde tutulur. Varsayılan tarayıcı modunda eklenti sunucuya veri göndermez. Kısa ön ekler ilgisiz sözcükleri eşleştirebilir.

### 3. V1 → V2
Okur başlıkları tek tek taramak yerine bir ilgi seçer, önerinin gerekçesini görür ve doğrudan bölüme gider. Örnek yazıda Kırılma anları seçimi Dijital dönüşüm bölümünü açarken Nasıl çalışır? seçimi objektife yönlendirir. Beklenen kazanım daha az tarama ve kaydırmadır. Kullanıcılarla süre ölçümü yapılmadı.

### 4. Yapay zekâ ve kaynak beyanı
Aysel İrem, başka birinin yaptığı süreye göre video seçme fikrini eleyerek daha kişisel bir deneyim istedi. OpenAI Codex alternatif fikri, sınıflandırma kurallarını, kodu, örnek metni, testleri ve bu belgeyi hazırladı. Çalışma sırasında Jev, Groq veya başka bir çıkarım servisi kullanılmaz. Gerçek kullanımda bölüm başlıkları ve metinler açık Türkçe Vikipedi maddesinden okunur.

## Doğrulama kapsamı
17 Aralık 2026 tarihinde Chromium üzerinden canlı [Fotoğrafçılık maddesinde](https://tr.wikipedia.org/wiki/Fotoğrafçılık) denendi. İlk iki açı Tarihçe, teknik açı İşlev bölümünü seçti. Beğeni sayfa yenilendikten sonra korundu. Bölüme gitme ve geçmişi sıfırlama testleri geçti. Farklı açılar aynı başlığı seçebilir.

![Canlı Vikipedi testi](demo/vikipedi.png)

Ekran görüntüsündeki madde [Vikipedi katkıda bulunanlarına](https://tr.wikipedia.org/w/index.php?title=Fotoğrafçılık&action=history) aittir. [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) · Görsellerin lisansları ilgili dosya sayfalarında yer alır.





