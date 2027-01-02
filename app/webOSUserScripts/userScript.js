// webOS runs this inside every page the app opens (an undocumented feature), so
// it can tidy YouTube's TV page. If a TV ignores it, the app still works, with
// YouTube's normal menu. ES5: webOS 3 runs Chrome 38.
(function () {
  if (window.location.hostname !== 'www.youtube.com' || !/^\/tv\b/.test(window.location.pathname)) return;

  // The names this script adds, in the TV's language. YouTube translates the rest.
  var NAMES = ['charts', 'library', 'top', 'trending', 'weekly', 'daily',
    'country', 'world', 'globalTop', 'globalTrending', 'podcasts', 'glass',
    'home', 'playlists', 'songs', 'artists', 'albums', 'glassOff', 'glassPlayer', 'glassAll', 'shuffle', 'repeat',
    'seamless', 'seamlessAbout', 'on', 'animations', 'animationsAbout', 'list'];
  var TRANSLATIONS = {
    en: 'Charts|Library|Top 100 songs|Trending videos|Updated weekly|Updated daily|Your country|Worldwide|Global Top 100|Global trending|Podcasts|See-through menus and buttons on a colourful background. Turn it off if the app feels slow.|Home|Playlists|Songs|Artists|Albums|Off|Player only|Everywhere|Shuffle|Repeat|Seamless switching|The music keeps playing when you turn video on or off. Songs then always stream their music video, also without video, which uses more data. Songs also take longer to start.|On|Smooth animations|Pages and lists glide, and going back is quicker. It applies the next time the app opens. Turn it off if the app feels slow.|Song list',
    ar: 'القوائم الموسيقية|المكتبة|أفضل 100 أغنية|الفيديوهات الرائجة|يتم التحديث أسبوعيًا|يتم التحديث يوميًا|بلدك|حول العالم|أفضل 100 عالميًا|الرائج عالميًا|البودكاست|قوائم وأزرار شفافة على خلفية ملوّنة. أوقف الميزة إذا أصبح التطبيق بطيئًا.|الصفحة الرئيسية|قوائم التشغيل|الأغاني|الفنانون|الألبومات|إيقاف|المشغّل فقط|في كل مكان|ترتيب عشوائي|تكرار|تبديل بلا انقطاع|تستمر الموسيقى عند تشغيل الفيديو أو إيقافه. يتم دائمًا بث الفيديو الموسيقي للأغاني، حتى بدون عرضه، مما يستهلك بيانات أكثر. كما يستغرق بدء الأغاني وقتًا أطول.|تشغيل|حركات سلسة|تنزلق الصفحات والقوائم بسلاسة، والرجوع أسرع. يسري ذلك عند فتح التطبيق في المرة القادمة. أوقِفها إذا بدا التطبيق بطيئًا.|قائمة الأغاني',
    cs: 'Hitparády|Knihovna|Top 100 skladeb|Populární videa|Aktualizace každý týden|Aktualizace každý den|Vaše země|Celý svět|Světová Top 100|Populární ve světě|Podcasty|Průhledné nabídky a tlačítka na barevném pozadí. Pokud je aplikace pomalá, vypněte to.|Domů|Playlisty|Skladby|Interpreti|Alba|Vypnuto|Jen v přehrávači|Všude|Náhodně|Opakovat|Plynulé přepínání|Hudba hraje dál, když zapnete nebo vypnete video. Skladby pak vždy streamují svůj videoklip, i bez obrazu, což spotřebuje více dat. Skladby se také spouštějí déle.|Zapnuto|Plynulé animace|Stránky a seznamy se posouvají plynule a návrat zpět je rychlejší. Projeví se při příštím otevření aplikace. Pokud je aplikace pomalá, vypněte je.|Seznam skladeb',
    da: 'Hitlister|Bibliotek|Top 100-sange|Populære videoer|Opdateres ugentligt|Opdateres dagligt|Dit land|Hele verden|Global top 100|Populært globalt|Podcasts|Gennemsigtige menuer og knapper på en farverig baggrund. Slå det fra, hvis appen føles langsom.|Startside|Playlister|Sange|Kunstnere|Album|Fra|Kun i afspilleren|Overalt|Bland|Gentag|Problemfrit skift|Musikken spiller videre, når du slår video til eller fra. Sange streamer så altid deres musikvideo, også uden video, hvilket bruger mere data. Sange er også længere om at starte.|Til|Jævne animationer|Sider og lister glider, og det går hurtigere at gå tilbage. Det gælder, næste gang appen åbnes. Slå det fra, hvis appen føles langsom.|Sangliste',
    de: 'Charts|Mediathek|Top 100 Songs|Angesagte Videos|Wöchentlich aktualisiert|Täglich aktualisiert|Dein Land|Weltweit|Globale Top 100|Weltweit angesagt|Podcasts|Durchsichtige Menüs und Tasten auf farbigem Hintergrund. Schalte es aus, wenn die App langsam wirkt.|Startseite|Playlists|Songs|Künstler|Alben|Aus|Nur im Player|Überall|Zufallsmix|Wiederholen|Nahtloser Wechsel|Die Musik läuft weiter, wenn du das Video ein- oder ausschaltest. Songs streamen dann immer ihr Musikvideo, auch ohne Bild, was mehr Daten verbraucht. Außerdem starten Songs langsamer.|An|Flüssige Animationen|Seiten und Listen gleiten, und Zurück geht schneller. Gilt ab dem nächsten Öffnen der App. Schalte es aus, wenn die App langsam wirkt.|Titelliste',
    es: 'Listas de éxitos|Biblioteca|Top 100 canciones|Vídeos en tendencia|Actualización semanal|Actualización diaria|Tu país|Todo el mundo|Top 100 mundial|Tendencias mundiales|Pódcasts|Menús y botones transparentes sobre un fondo de colores. Desactívalo si la aplicación va lenta.|Inicio|Listas de reproducción|Canciones|Artistas|Álbumes|Desactivado|Solo en el reproductor|En toda la aplicación|Aleatorio|Repetir|Cambio sin cortes|La música sigue sonando al activar o desactivar el vídeo. Las canciones siempre transmiten su videoclip, también sin vídeo, lo que consume más datos. Además, las canciones tardan más en empezar.|Activado|Animaciones fluidas|Las páginas y listas se deslizan y volver atrás es más rápido. Se aplica la próxima vez que se abra la aplicación. Desactívalo si la aplicación va lenta.|Lista de canciones',
    fi: 'Listat|Kirjasto|Top 100 -kappaleet|Suositut videot|Päivittyy viikoittain|Päivittyy päivittäin|Oma maasi|Koko maailma|Maailman Top 100|Suosittua maailmalla|Podcastit|Läpikuultavat valikot ja painikkeet värikkäällä taustalla. Poista käytöstä, jos sovellus tuntuu hitaalta.|Etusivu|Soittolistat|Kappaleet|Artistit|Albumit|Pois|Vain soittimessa|Kaikkialla|Satunnaistoisto|Toista uudelleen|Saumaton vaihto|Musiikki jatkuu, kun laitat videon päälle tai pois. Kappaleet suoratoistavat silloin aina musiikkivideonsa, myös ilman kuvaa, mikä kuluttaa enemmän dataa. Kappaleet myös alkavat hitaammin.|Päällä|Sulavat animaatiot|Sivut ja luettelot liukuvat, ja paluu on nopeampaa. Tulee voimaan, kun sovellus avataan seuraavan kerran. Poista käytöstä, jos sovellus tuntuu hitaalta.|Kappalelista',
    fr: 'Classements|Bibliothèque|Top 100 des titres|Vidéos tendance|Mis à jour chaque semaine|Mis à jour chaque jour|Votre pays|Monde entier|Top 100 mondial|Tendances mondiales|Podcasts|Menus et boutons transparents sur un fond coloré. Désactivez cette option si l’application semble lente.|Accueil|Playlists|Titres|Artistes|Albums|Désactivé|Lecteur uniquement|Partout|Lecture aléatoire|Répéter|Changement sans coupure|La musique continue quand vous activez ou désactivez la vidéo. Les titres diffusent alors toujours leur clip, même sans image, ce qui consomme plus de données. Les titres mettent aussi plus de temps à démarrer.|Activé|Animations fluides|Les pages et les listes glissent et le retour est plus rapide. S’applique à la prochaine ouverture de l’application. Désactivez-les si l’application semble lente.|Liste des titres',
    he: 'מצעדים|הספרייה|100 השירים המובילים|סרטונים פופולריים|מתעדכן מדי שבוע|מתעדכן מדי יום|המדינה שלך|כל העולם|100 המובילים בעולם|פופולרי בעולם|פודקאסטים|תפריטים ולחצנים שקופים על רקע צבעוני. כדאי לכבות אם האפליקציה איטית.|דף הבית|פלייליסטים|שירים|אומנים|אלבומים|כבוי|רק בנגן|בכל מקום|השמעה אקראית|חזרה|מעבר חלק|המוזיקה ממשיכה להתנגן כשמפעילים או מכבים את הווידאו. השירים תמיד מזרימים את הקליפ שלהם, גם בלי תמונה, וזה צורך יותר נתונים. בנוסף, לשירים לוקח יותר זמן להתחיל.|פועל|הנפשות חלקות|הדפים והרשימות גולשים, והחזרה אחורה מהירה יותר. חל בפתיחה הבאה של האפליקציה. כדאי לכבות אם האפליקציה איטית.|רשימת השירים',
    hi: 'चार्ट|लाइब्रेरी|टॉप 100 गाने|ट्रेंडिंग वीडियो|हर हफ़्ते अपडेट|हर दिन अपडेट|आपका देश|दुनिया भर|ग्लोबल टॉप 100|ग्लोबल ट्रेंडिंग|पॉडकास्ट|रंगीन बैकग्राउंड पर पारदर्शी मेन्यू और बटन। ऐप्लिकेशन धीमा लगे तो इसे बंद करें।|होम|प्लेलिस्ट|गाने|कलाकार|एल्बम|बंद|सिर्फ़ प्लेयर में|हर जगह|शफ़ल|दोहराएं|बिना रुके स्विच करना|वीडियो चालू या बंद करने पर संगीत चलता रहता है. गाने हमेशा अपना म्यूज़िक वीडियो स्ट्रीम करते हैं, वीडियो बंद होने पर भी, जिससे ज़्यादा डेटा खर्च होता है. गाने शुरू होने में भी ज़्यादा समय लगता है.|चालू|स्मूद ऐनिमेशन|पेज और सूचियां आसानी से खिसकती हैं और वापस जाना तेज़ होता है। यह ऐप्लिकेशन अगली बार खुलने पर लागू होगा। ऐप्लिकेशन धीमा लगे, तो इसे बंद करें।|गानों की सूची',
    id: 'Tangga lagu|Koleksi|100 lagu teratas|Video trending|Diperbarui tiap minggu|Diperbarui tiap hari|Negara Anda|Seluruh dunia|Top 100 global|Trending global|Podcast|Menu dan tombol transparan di latar berwarna. Nonaktifkan jika aplikasi terasa lambat.|Beranda|Playlist|Lagu|Artis|Album|Nonaktif|Hanya di pemutar|Di semua tempat|Acak|Ulangi|Peralihan tanpa jeda|Musik tetap diputar saat video diaktifkan atau dinonaktifkan. Lagu selalu men-streaming video musiknya, juga tanpa gambar, sehingga memakai lebih banyak data. Lagu juga lebih lama mulai diputar.|Aktif|Animasi halus|Halaman dan daftar bergeser mulus, dan kembali lebih cepat. Berlaku saat aplikasi dibuka lagi. Nonaktifkan jika aplikasi terasa lambat.|Daftar lagu',
    it: 'Classifiche|Raccolta|Top 100 brani|Video di tendenza|Aggiornamento settimanale|Aggiornamento quotidiano|Il tuo paese|Tutto il mondo|Top 100 mondiale|Tendenze mondiali|Podcast|Menu e pulsanti trasparenti su uno sfondo colorato. Disattiva se l’app sembra lenta.|Home|Playlist|Brani|Artisti|Album|Off|Solo nel player|Ovunque|Riproduzione casuale|Ripeti|Passaggio senza interruzioni|La musica continua quando attivi o disattivi il video. I brani riproducono sempre in streaming il loro video musicale, anche senza immagini, consumando più dati. Inoltre, i brani impiegano più tempo a partire.|On|Animazioni fluide|Pagine ed elenchi scorrono e tornare indietro è più rapido. Si applica alla prossima apertura dell’app. Disattivale se l’app sembra lenta.|Elenco brani',
    ja: 'チャート|ライブラリ|トップ 100 曲|急上昇動画|毎週更新|毎日更新|お住まいの国|全世界|世界トップ 100|世界の急上昇|ポッドキャスト|カラフルな背景に透明なメニューとボタンを表示します。アプリの動作が遅い場合はオフにしてください。|ホーム|再生リスト|曲|アーティスト|アルバム|オフ|プレーヤーのみ|すべての画面|シャッフル|リピート|シームレス切り替え|動画のオンとオフを切り替えても音楽が止まりません。動画なしのときも常にミュージック ビデオをストリーミングするため、データ使用量が増えます。曲の再生が始まるまでの時間も長くなります。|オン|なめらかなアニメーション|ページやリストがなめらかに動き、前の画面にも速く戻れます。次にアプリを開いたときに反映されます。動作が遅い場合はオフにしてください。|曲リスト',
    ko: '차트|보관함|인기곡 100|인기 급상승 동영상|매주 업데이트|매일 업데이트|내 국가|전 세계|글로벌 인기곡 100|글로벌 인기 급상승|팟캐스트|다채로운 배경에 투명한 메뉴와 버튼을 표시합니다. 앱이 느려지면 사용 중지하세요.|홈|재생목록|노래|아티스트|앨범|사용 안함|플레이어만|모든 화면|셔플|반복|끊김 없는 전환|동영상을 켜거나 꺼도 음악이 계속 재생됩니다. 동영상이 꺼져 있어도 항상 뮤직비디오를 스트리밍하므로 데이터를 더 많이 사용합니다. 노래가 시작되는 데도 더 오래 걸립니다.|사용|부드러운 애니메이션|페이지와 목록이 부드럽게 움직이고 뒤로 가기가 빨라집니다. 다음에 앱을 열 때 적용됩니다. 앱이 느리면 끄세요.|곡 목록',
    nl: "Hitlijsten|Bibliotheek|Top 100 nummers|Trending video's|Wekelijks bijgewerkt|Dagelijks bijgewerkt|Jouw land|Wereldwijd|Wereldwijde top 100|Wereldwijd trending|Podcasts|Doorzichtige menu’s en knoppen op een kleurrijke achtergrond. Zet dit uit als de app traag aanvoelt.|Startpagina|Afspeellijsten|Nummers|Artiesten|Albums|Uit|Alleen in de speler|Overal|Shuffle|Herhalen|Naadloos wisselen|De muziek speelt door als je video aan- of uitzet. Nummers streamen dan altijd hun videoclip, ook zonder beeld, wat meer data verbruikt. Nummers starten ook langzamer.|Aan|Vloeiende animaties|Pagina’s en lijsten glijden en teruggaan gaat sneller. Geldt vanaf de volgende keer dat de app opent. Zet dit uit als de app traag aanvoelt.|Nummerlijst",
    no: 'Topplister|Bibliotek|Topp 100 sanger|Populære videoer|Oppdateres ukentlig|Oppdateres daglig|Ditt land|Hele verden|Global topp 100|Populært globalt|Podcaster|Gjennomsiktige menyer og knapper på en fargerik bakgrunn. Slå det av hvis appen føles treg.|Startside|Spillelister|Sanger|Artister|Album|Av|Bare i spilleren|Overalt|Tilfeldig rekkefølge|Gjenta|Sømløst bytte|Musikken fortsetter når du slår video av eller på. Sanger strømmer da alltid musikkvideoen, også uten video, og det bruker mer data. Sanger bruker også lengre tid på å starte.|På|Myke animasjoner|Sider og lister glir, og det går raskere å gå tilbake. Gjelder neste gang appen åpnes. Slå det av hvis appen føles treg.|Sangliste',
    pl: 'Listy przebojów|Biblioteka|Top 100 utworów|Popularne teledyski|Aktualizacja co tydzień|Aktualizacja codziennie|Twój kraj|Cały świat|Światowe Top 100|Popularne na świecie|Podcasty|Przezroczyste menu i przyciski na kolorowym tle. Wyłącz, jeśli aplikacja działa wolno.|Główna|Playlisty|Utwory|Wykonawcy|Albumy|Wyłączone|Tylko w odtwarzaczu|Wszędzie|Losowo|Powtarzaj|Płynne przełączanie|Muzyka gra dalej, gdy włączasz lub wyłączasz wideo. Utwory zawsze strumieniują teledysk, także bez obrazu, co zużywa więcej danych. Utwory uruchamiają się też wolniej.|Włączone|Płynne animacje|Strony i listy przesuwają się płynnie, a powrót jest szybszy. Zadziała przy następnym otwarciu aplikacji. Wyłącz, jeśli aplikacja działa wolno.|Lista utworów',
    pt: 'Paradas|Biblioteca|Top 100 músicas|Vídeos em alta|Atualização semanal|Atualização diária|Seu país|Mundo todo|Top 100 global|Em alta no mundo|Podcasts|Menus e botões transparentes sobre um fundo colorido. Desative se o app ficar lento.|Início|Playlists|Músicas|Artistas|Álbuns|Desativado|Só no player|Em todo o app|Ordem aleatória|Repetir|Troca sem interrupção|A música continua quando você ativa ou desativa o vídeo. As músicas sempre transmitem o clipe, mesmo sem imagem, o que consome mais dados. As músicas também demoram mais para começar.|Ativado|Animações suaves|Páginas e listas deslizam, e voltar é mais rápido. Vale na próxima vez que o app for aberto. Desative se o app ficar lento.|Lista de músicas',
    ru: 'Чарты|Библиотека|Топ-100 треков|Популярные клипы|Обновляется еженедельно|Обновляется ежедневно|Ваша страна|Весь мир|Мировой топ-100|Популярное в мире|Подкасты|Прозрачные меню и кнопки на цветном фоне. Отключите, если приложение работает медленно.|Главная|Плейлисты|Композиции|Исполнители|Альбомы|Выключено|Только в плеере|Везде|Перемешать|Повтор|Плавное переключение|Музыка не прерывается, когда вы включаете или выключаете видео. Для треков всегда загружается клип, даже без изображения, поэтому расходуется больше трафика. Кроме того, треки запускаются медленнее.|Включено|Плавная анимация|Страницы и списки двигаются плавно, а возврат назад быстрее. Действует со следующего запуска приложения. Отключите, если приложение работает медленно.|Список треков',
    sv: 'Topplistor|Bibliotek|Topp 100 låtar|Populära videor|Uppdateras varje vecka|Uppdateras varje dag|Ditt land|Hela världen|Global topp 100|Populärt globalt|Podcaster|Genomskinliga menyer och knappar på en färgglad bakgrund. Stäng av om appen känns långsam.|Startsida|Spellistor|Låtar|Artister|Album|Av|Bara i spelaren|Överallt|Blanda|Upprepa|Sömlöst byte|Musiken fortsätter när du slår på eller av video. Låtar strömmar då alltid sin musikvideo, även utan bild, vilket använder mer data. Låtar tar också längre tid att starta.|På|Mjuka animationer|Sidor och listor glider och det går snabbare att gå tillbaka. Gäller nästa gång appen öppnas. Stäng av om appen känns långsam.|Låtlista',
    tr: 'Listeler|Kitaplık|En iyi 100 şarkı|Trend videolar|Haftalık güncellenir|Günlük güncellenir|Ülken|Dünya geneli|Dünya Top 100|Dünyada trend|Podcast’ler|Renkli arka plan üzerinde saydam menüler ve düğmeler. Uygulama yavaşlarsa kapatın.|Ana Sayfa|Oynatma listeleri|Şarkılar|Sanatçılar|Albümler|Kapalı|Yalnızca oynatıcıda|Her yerde|Karıştır|Tekrarla|Kesintisiz geçiş|Videoyu açıp kapattığınızda müzik çalmaya devam eder. Şarkılar, görüntü kapalıyken bile her zaman müzik videosunu yayınlar ve daha fazla veri kullanır. Şarkıların başlaması da daha uzun sürer.|Açık|Akıcı animasyonlar|Sayfalar ve listeler kayarak geçer, geri dönmek hızlanır. Uygulama bir sonraki açılışında geçerli olur. Uygulama yavaşlarsa kapatın.|Şarkı listesi',
    uk: 'Чарти|Бібліотека|Топ-100 треків|Популярні кліпи|Оновлюється щотижня|Оновлюється щодня|Ваша країна|Увесь світ|Світовий топ-100|Популярне у світі|Подкасти|Прозорі меню та кнопки на кольоровому тлі. Вимкніть, якщо застосунок працює повільно.|Головна|Плейлисти|Композиції|Виконавці|Альбоми|Вимкнено|Лише в програвачі|Усюди|Перемішати|Повторити|Плавне перемикання|Музика не переривається, коли ви вмикаєте чи вимикаєте відео. Для треків завжди завантажується кліп, навіть без зображення, тому витрачається більше трафіку. Крім того, треки запускаються повільніше.|Увімкнено|Плавна анімація|Сторінки й списки рухаються плавно, а повернення назад швидше. Діє з наступного запуску застосунку. Вимкніть, якщо застосунок працює повільно.|Список треків',
    vi: 'Bảng xếp hạng|Thư viện|100 bài hát hàng đầu|Video thịnh hành|Cập nhật hằng tuần|Cập nhật hằng ngày|Quốc gia của bạn|Toàn cầu|Top 100 toàn cầu|Thịnh hành toàn cầu|Podcast|Menu và nút trong suốt trên nền nhiều màu. Hãy tắt nếu ứng dụng chạy chậm.|Trang chủ|Danh sách phát|Bài hát|Nghệ sĩ|Đĩa nhạc|Tắt|Chỉ trong trình phát|Mọi nơi|Phát ngẫu nhiên|Lặp lại|Chuyển đổi liền mạch|Nhạc vẫn phát khi bạn bật hoặc tắt video. Bài hát luôn phát trực tuyến video nhạc, kể cả khi không có hình, nên tốn nhiều dữ liệu hơn. Bài hát cũng mất nhiều thời gian hơn để bắt đầu.|Bật|Hiệu ứng mượt|Trang và danh sách trượt mượt, quay lại nhanh hơn. Áp dụng vào lần mở ứng dụng tiếp theo. Hãy tắt nếu ứng dụng chạy chậm.|Danh sách bài hát',
    'zh-Hans': '排行榜|媒体库|热门歌曲 100 首|热门视频|每周更新|每日更新|您所在的国家/地区|全球|全球热门 100 首|全球热门视频|播客|在彩色背景上显示透明的菜单和按钮。如果应用变慢，请将其关闭。|首页|播放列表|歌曲|音乐人|专辑|关闭|仅播放器|全部|随机播放|循环播放|无缝切换|开启或关闭视频时音乐不会中断。即使关闭视频，歌曲也会始终播放其音乐视频，因此会消耗更多流量。歌曲开始播放也会更慢。|开启|流畅动画|页面和列表平滑移动，返回更快。下次打开应用时生效。如果应用变慢，请关闭。|歌曲列表',
    'zh-Hant': '排行榜|媒體庫|熱門歌曲 100 首|發燒影片|每週更新|每日更新|你所在的國家/地區|全球|全球熱門 100 首|全球發燒影片|Podcast|在彩色背景上顯示透明的選單和按鈕。如果應用程式變慢，請將其關閉。|首頁|播放清單|歌曲|藝人|專輯|關閉|僅限播放器|全部|隨機播放|重複播放|無縫切換|開啟或關閉影片時音樂不會中斷。即使關閉影片，歌曲也會一律串流音樂影片，因此會使用較多數據。歌曲開始播放的時間也會更長。|開啟|流暢動畫|頁面和清單平順移動，返回更快。下次開啟應用程式時生效。如果應用程式變慢，請關閉。|歌曲清單'
  };

  // Same as language() in ../text.js.
  function language() {
    var tag = String(navigator.language || 'en');
    if (/^zh/i.test(tag)) return /hant|tw|hk|mo/i.test(tag) ? 'zh-Hant' : 'zh-Hans';
    return tag.toLowerCase().split(/[-_]/)[0].replace(/^(nb|nn)$/, 'no').replace(/^iw$/, 'he');
  }

  var TEXT = {};
  (TRANSLATIONS.hasOwnProperty(language()) ? TRANSLATIONS[language()] : TRANSLATIONS.en)
    .split('|').forEach(function (text, i) { TEXT[NAMES[i]] = text; });

  // Searching with the TV's own keyboard instead of YouTube's. The TV opens it for a text
  // field that has the focus, so there's one over YouTube's, which can't be written in.
  // YouTube's keyboard is still there, unseen: when it has the focus, the field looks
  // chosen. First in this script, as no one else should get the keys meanwhile.
  var field = null;
  var fieldAt = 0;
  var wasSearch = false;

  function isSearch() {
    return /^#\/search(\?|$)/.test(window.location.hash);
  }

  function searchWords() {
    var words = (/[?&]q=([^&]*)/.exec(window.location.hash) || [])[1] || '';
    try {
      return decodeURIComponent(words.replace(/\+/g, ' '));
    } catch (e) {
      return '';
    }
  }

  function fieldIsOpen() {
    return fieldAt > 0;
  }

  function fieldIsChosen() {
    return isSearch() && !!document.querySelector('yt-keyboard-key.zylon-focus, ytlr-search-text-box .zylon-focus, ytlr-search-text-box.zylon-focus');
  }

  function openField() {
    var box = document.querySelector('ytlr-search-text-box ytlr-text-box');
    if (!box || fieldIsOpen() || !isSearch()) return false;
    if (!field) {
      field = document.createElement('input');
      field.id = 'search-field';
      field.type = 'text';
      field.setAttribute('autocomplete', 'off');
      field.setAttribute('spellcheck', 'false');
      field.addEventListener('blur', function () { setTimeout(function () { if (document.activeElement !== field) closeField(); }, 0); });
    }
    if (!field.parentNode) document.body.appendChild(field);
    var place = box.getBoundingClientRect();
    ['left', 'top', 'width', 'height'].forEach(function (name) { field.style[name] = place[name] + 'px'; });
    field.style.borderRadius = getComputedStyle(box).borderRadius;
    field.value = searchWords();
    field.style.display = 'block';
    fieldAt = Date.now();
    field.focus();
    field.setSelectionRange(field.value.length, field.value.length);
    return true;
  }

  function closeField() {
    if (!fieldIsOpen()) return;
    fieldAt = 0;
    field.style.display = 'none';
    field.blur();
    var focused = document.querySelectorAll('.zylon-focus');
    if (focused.length) focused[focused.length - 1].focus();
    markField();
  }

  function markField() {
    document.documentElement.classList[fieldIsChosen() ? 'add' : 'remove']('search-chosen');
  }

  // YouTube gives the focus to what it draws, such as suggestions that arrive, and the
  // TV's keyboard would close.
  try {
    var giveFocus = HTMLElement.prototype.focus;
    HTMLElement.prototype.focus = function () {
      if (!fieldIsOpen() || this === field) return giveFocus.apply(this, arguments);
    };
  } catch (e) { /* the keyboard can close too soon */ }

  ['keydown', 'keypress', 'keyup'].forEach(function (type) {
    window.addEventListener(type, function (event) {
      if (!fieldIsOpen()) {
        if (type === 'keydown' && isSearch() && !pressing) keyOnSearch(event);
        return;
      }
      event.stopImmediatePropagation();
      if (type !== 'keydown') return;
      var code = event.keyCode;
      // The press that opened it can still go on.
      if (code === 13 && !event.repeat && Date.now() - fieldAt > 400) {
        event.preventDefault();
        var words = field.value.trim();
        closeField();
        // YouTube doesn't hear that it's up again, as it didn't hear it go down.
        upIsOurs = true;
        if (words && words !== searchWords()) window.location.hash = '#/search?q=' + encodeURIComponent(words);
      } else if (BACK.indexOf(code) >= 0 || code === DOWN || code === UP) {
        event.preventDefault();
        closeField();
        upIsOurs = true;
      }
    }, true);
  });

  var upIsOurs = false;
  window.addEventListener('keyup', function (event) {
    if (!upIsOurs || pressing) return;
    upIsOurs = false;
    event.stopImmediatePropagation();
  }, true);

  function keyOnSearch(event) {
    var code = event.keyCode;
    var back = document.body.dir === 'rtl' ? RIGHT : LEFT;
    var i;
    upIsOurs = false;
    if (fieldIsChosen()) {
      if (code !== 13 && code !== DOWN && code !== LEFT && code !== RIGHT) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      upIsOurs = true;
      if (code === 13) {
        if (!event.repeat) openField();
        return;
      }
      if (code !== DOWN && code !== back) return;
      // Out of YouTube's keyboard at once, whichever key has the focus.
      pressing = true;
      for (i = 0; i < 12 && fieldIsChosen(); i++) press(code);
      pressing = false;
    } else if (code === UP && !event.repeat && document.querySelector('ytlr-search-suggestions .zylon-focus')) {
      // From the first suggestion, up to the field.
      var before = focusNow();
      setTimeout(function () {
        var after = focusNow();
        if (!before || !after || before.element !== after.element || before.about !== after.about) return;
        pressing = true;
        press(LEFT + RIGHT - back);
        pressing = false;
        markField();
      }, 60);
    }
    setTimeout(markField, 60);
  }

  ['mousedown', 'mouseup', 'click'].forEach(function (type) {
    window.addEventListener(type, function (event) {
      var box = isSearch() && document.querySelector('ytlr-search-text-box');
      if (!box || !box.contains(event.target)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (type === 'click') openField();
    }, true);
  });

  // The TV says so when its keyboard closes. Its last key can come just after that.
  document.addEventListener('keyboardStateVisibilityChange', function (event) {
    var isThere = event.detail && event.detail.visibility;
    var opened = fieldAt;
    if (!isThere && opened) setTimeout(function () { if (fieldAt === opened) closeField(); }, 400);
  });

  // Opening the page to search opens the keyboard too, as YouTube did with its own.
  window.addEventListener('hashchange', function () {
    var isNew = isSearch() && !wasSearch && !searchWords();
    wasSearch = isSearch();
    if (!wasSearch) closeField();
    markField();
    if (!isNew) return;
    var tries = 0;
    var timer = setInterval(function () {
      if (!isSearch() || ++tries > 60 || (!menuHasFocus() && openField())) clearInterval(timer);
    }, 50);
  });
  setInterval(function () {
    if (isSearch() || document.documentElement.classList.contains('search-chosen')) markField();
  }, 250);

  // Left menu, in order. Ids are YouTube's; anything not listed is removed.
  // The ones in ADDED aren't in YouTube's own menu: charts, podcasts, and YouTube
  // Music's library pages, which are empty until you sign in. YouTube's general library, with its
  // watch history, is FElibrary; all YouTube playlists are FEplaylist_aggregation.
  var MENU = ['FEtopics_music', 'SEARCH', 'FEmusic_my_library', 'FEmusic_my_charts', 'FEmusic_my_podcasts'];
  // The ids here are this script's own, and YouTube is asked for the real page
  // instead. With the real ids, YouTube moves you out of the menu as soon as you
  // reach the entry.
  var ADDED = {
    // Any chart playlist the page doesn't offer will do: showCharts replaces it.
    FEmusic_my_charts: { title: TEXT.charts, icon: 'TRENDING', page: 'VLPL4fGSI1pDJn6H1adzIM6ez64e8bHXKNTj' },
    FEmusic_my_podcasts: { title: TEXT.podcasts, icon: 'MICROPHONE_ON', page: 'FEtopics_podcasts' },
    FEmusic_my_library: { title: TEXT.library, icon: 'SUBSCRIPTIONS', page: 'FEmusic_liked_playlists' }
  };
  // Playlists by YouTube Music Global Charts, which YouTube keeps up to date. For
  // each country (ZZ: global): Top 100 Songs, then Daily Top Music Videos,
  // then the cover of each.
  var CHART_PREFIX = 'VLPL4fGSI1pDJn';
  var COVERS = 'https://yt3.googleusercontent.com/';
  var CHARTS = {
    AE: '71VxNxT-PpECxHCVv8T-oX 4NCd11e_ojTI-hjP8BZ3P2 V9f6cCiv3-MNIolghd9J4MjlD18xC5f9HiiKZUprfWRDi9KzGCm1J9H3FfOsaeAEH6vhD0Tk6jo eJRhgiCFAiECI7JylgfWstUu-f3_GZPMftlK9C7E5w6W9oCFrY3cSGu24Q_ouw6Xwy1EkEHZFxSA',
    AR: '4Kd7YEG9LbUqvt64PLs9Fo 7fvWchioTU4Hr694rakoFq MXwXz2ZPFGbGkZWI3U-9z-DysiOiak8ZKH0DAqv_EAvkDObAV17DgdzDFIfUh-kJ1llu741qTw RfhadVy-jSmEO_fB30PdQFt65kyXNRNkaKZqZJMMfQ8bVgd_HpBxswM0_QRHFPPJ_EUG5j2nyRgm',
    AT: '6fFTVP30alDfSDAkEtHaNr 6nTXyI93uhQ1PQcd2TNr_9 4BEy7VHJe8vpKjph9uaNvDXCVR-6chAq3yb1n2Nt2My5r-v22Abyi3jAs-Il9bYVdSOytMkVMUsL QRN2CkbJYvqVJ5D269m8nSaRgnNlwaA6TFYCig0QRqcM8F5t_4iTQKO03IjvAFuaWST4s7lWkQ',
    AU: '7xvYy-bP6UFeG5tITQgScd 49oJBiBD2zBmiVPhcBEZ8M Y5NowTwavxi-9VRLW_rtOIcXffAJj5AcsL1IUcpMrCuLCz4gM_YQjM8TMbrmtY32j8Ul3HqG7Q H5g_5WbaqpPmGTettaCesBvEecdry1pMsAD1V-TdO7H2fMP5GzKNOK6Zxv0UVXGnCIbrAHBwWhY',
    BE: '64Up8Ds5BXizLBFZ922jHj 4wJiy11zqxdQZfrFdiKnC5 hBLTOGn6nAxvdPRgopiDyvB3IpjCzpTjVAp3RMkcAhD6WFUYmCwPHWcFqO79OlrrXt1fdts5UFk LlE4KnyGuqxRXV9E84SMCyJvJLNKo0hxV-bxflHXLELH8bKL5M7PeZunPNTe_Alpsz2DwMd4uw',
    BO: '5Vi4RJX33LnETbjMhmPc9V 6DmO5O4cz4RKP8LKEoqdBs CksHdUqo2WtulAFPGoq19GK7E2SyZYGNJ7pGnOKjY4zw42M0ieJrIPt2VYf8f8SFeo9yKZvTuRs QEWC3oLLVyq_DpSyxyfRUo_JmKZmJkRa4qFPfznEJvyKb5Ks73muKrN5-IhWCFXPhC0sIXBzcQ',
    BR: '7rGBE8kEC0CqTa1nMh9AKB 42DKxDs-EK72Yqz8rNEvPP JYvnHbpgVH1o8LqFFl0yQX-crwg6eSnBX8LvcGKdotNZiauGcQ1dUNRYLzUs9asn99j8CeiOrL6O DBP_ysdaz3gJ0EXQJzig7XiTi3YcvIZ7e13Sxl_xmRCHU7848vyvInEgF9m9E4nmCKmRUmUKug',
    CA: '57Q7WbODbmXjyjgXi0BTyD 67AtQMtNrtei-THhjTi2is Lua8dn-YrWeIh5n0-wpPHuZi7wtjJrrHonF8s76jXDlxAN1ehu04whYJC6YI1JkEMaj-qlUb4UA YiFICOBOud974Qx3IuvFtrJJz5rchso6bHI9ugKcWcnumvZ7I399UWD5StAJYBz7gEAxMSXwDw',
    CH: '6Nhmcqn4xr769wwoMmS3DI 6CDjLKiiQHm5RaQyG6Bfn4 wjZNsWo8gCB2hz1u4MO80GNXtM-GooEzNWvpxURoidkLgB_pnFOIEWx09UJvgWor9L6Pwu7mGA MsJcSZwXgxrvME_SCxp64QFK2dIO-SjH43hCqV5dLk7YS4PqXwDom5PURh4oZd8BxRZmm_lo54U',
    CL: '777t00zYu_BKjXHUdhkXH9 6azVrDd92CNW7SGzJWulAE fY8ESI2RU04IxbH2Xpui3Y16-N79UUiiNb4ERo_FnijTZgRqOjCqXkaJm2gSveV54-4jr-E6hPI KO9iNgsvI0pqwDboNepzzR939-awQblyeJH-tduUfZhzWCndJdhymohVqgLu-Dhlg91YSqL0G5k',
    CO: '6CW97F1vSZOkoU7k7VsYk9 6J8V3F1Nfgigbyrhd2fhgI RyhCt8lonit4Kyn5gVsW8YoXWofxlM4ijEXbiX5fJIjg4bPF928MiVwjM7BeYplGlvVVTaKvVw ennZh2mXWCEu4fOjzT2ZtUr24AnsdQ5IcRVgnvS5wxwIwVMJxsFoQ1B0LkOMbeR6avIOkYmETQ',
    CR: '6U9fUfBkfy3uyXE7Rtvo4b 7_O1pt-rU-poe6hCMWPHrG vLymSO4SoTaLhN35f9-Dwut82bAEj3C6Q-UnL28GJKoIwWGoAvrBZTKnx0GPwGlp5etzfcxoeTI 0n_MvyWR_lTqjC4y0gfOi8tIzOaYqPFs0_H3vlc6n5svLkz0pkz3jQCXrXHyubBKbfkTJe1Csik',
    CZ: '5wV1AgglmIN_8okwTkz9WT 7AIBOQkpwbk1JXQmpjJ-EG HHq_ISLBBDVkqn8bonvNAfMmrrPhyO1rYPcIzE6tFAx0tDL91lfi2UMC-lYKedRpuTObXYMMD24 u6wJpui2aiTiBp-r5LtGru-yjDm69SUVOxV42WQRI0kZccUx0j63YMMv3r9vFiVGPBLZshiLYQ',
    DE: '6KpOXlp0MH8qA9tngXaUJ- 5rJbsNK7m0YEDZd7sK4cp_ D6BTPQkiufEu-rNosZzoPqmGPMhRd0efLvDq-oG1KGoo6g096QFL-nMuGu6NTdbErIugdrhBhg _wYI5osV6PAGwJrExAQXJyDlQao3oFO5tUFCZNM7Ofuwj8Pk_IpchFFJcWxzoG3drHEdTkQU2A',
    DK: '51jFsgXEIR7WdKBychJiMU 5__GyM3DUmhCJZtXN5-VX3 aQeJgyGHgC5J3janki7oc_aUrAAmL0eut1MyJLUOa001Fo92zNzwy2Jb7t-43jW_mzMaprVRLJHG LYrwKL1CJ3UM7NYMbkkQ26GgfD_0mKDUXH87Q3ar_CNkC5QJqtF5i-wNZMuxu-smxc05PqaaMQZn',
    DO: '4C36SQoHh9fII-EXde2i3k 4uBaDGaR83SYz2M3LtVBjH z9Y9GWHqkoSDVEwsPgTVhsqP2yk0imJhmDy4GXHB2hhUjlmIKGIJGlpgTB6nZEl2snzSTNLQgw Ez0Tcs5RqAwIArtwyWTCiA1ZI5zuDQa_-oz9OFR15v-0LxXMp8iXd4rM9ZY9GIVDI474hcWitA',
    EC: '7K4bdLZJ5GppzLDAihF58q 7ZvM15DluGwq1KLe-yoAnr umg2viW4dGm0OEufsUKxjUf9xmANF6GVN3fPOIiqtvFAtUNe4UPT8_32vQQcmfVOl5oZgT5RX_ad PENb5zb3PbS43RrpN36mAAEYLznSZP4Gw9rMiaS1CivwqQUAqYyyfqDO2okiJ7-fuG4LOAc2jQ',
    EE: '7uCBUO9GemJda1xfqmvV7_ 5X53VF9HSqcRDOIIbWBMuX bmgM-VzbFothvCM9vd-JCCsOXw5qQKi8FO_ihJNtd0jfrySqERDGB5MKOaxZybJjV9aREP8u vDqIm5nvWbuk2KiuEWHwUtGVH0h_zCjCN2Vp-GfCpsA1ehR4btMrl5aI6DRkxV9UX02nej4I-W4',
    EG: '510j-1L8bMgKTyeRwPrXWY 7_GnLswAnmeMCCeShoAy2w y3C13PPUmVFQMNRf2nlQdlMpvxxo1D4cS-e8bkcY4jhakCJTJEmpVyKn-CxcpdNySB2-OPiv4Dw ZysR1RKzd8nu7iaYX6JntC1n0BblJ7AV-TEyUVZxjCINtNWHl8sFCboBWS_DXdrqqAyRxvWx9MjQ',
    ES: '6sMPCoD7PdSlEgyUylgxuT 70HL5aWGmCq6gQf2qUrh53 HBt8IlhFm2Su2l6gWTKqIUneVp3Bzs5JDJelPKG5IFd7bYvMPc4tVH6I60fb1adBHCH-03ZXLw vDmaqgH_Eus58xv1GJNhFUxCSDnxdv_PnPfjhrKwvvK0CY9aAJmOFaoMxMPaUVS762argkF0y7Y',
    FI: '4T5TECl_90hfJsPUu1yi2y 5I2_irSsrF0MJpSBdDTjKB 0I6Rn3NYI6mfk9oUndM945ZSuRLmHM-s8kvKxASiMNGLpkzacWqhwMHHwP6btoWUrb2sRWajGqc Acd9aXlhPp8zESwAkidrf-K-CueQjZySabYLrOhS6k_qolm5KpAsC_k0jt0woQqMzB8qQhIhLl4',
    FR: '7bK3y1Hx-qpHBqfr6cesNs 4jkpIghTDva5AhM3tkkwc9 qJ6iuPeakmshGraN8X4XHoPR7LjFxgiJUrpy6DERTYCXtzBldrpLuIOaV3WKFs0GFMzZeJXv3gjg 1pUeI2KnNBcSL6QrDTGnndLcvhGPr1GHsbzl0Vd_c3kqLecSMWjtYO2HMcUmC0_wEvCBmFxn3g',
    GB: '6_f5P3MnzXg9l3GDfnSlXa 6vTu7hGDifnY39hfhuNTgt thvWW1RF5Yd09r28-BNM5TN9XguVCK3jejehMYjF_Z7QEdaPSRB9YR9dUSrMym9jpsN6eAyb-PLP 2WoZIE0GfSUBi1zR2oNys9OnLfLQM3U2wzOVkVi6hTjd2amPrjWb2VAD5L8jfyzdmCv7mPgqc-I',
    GT: '7NCQ_U0nwlhidgZ8E3uBQw 4DXmz866hkWJ1o2-RvZLl4 1-e74K4ZyyA0oCF9jwh8_T3VTe_qgzDRL9GNIHhVASUkjn7-fOcMXrF2qrIClSAvrdejfzgQNtI lxCKwGPmipLaSH_qIbdLPM9oKYsJxiu3mUwts2ySPQj3OkxsvTD7FMiNICMTjLZrxzIJMltCiaFL',
    HK: '4jXaIjA8PNyOkIBmMWjNF9 6mlLn-G3Wy5IkOy0c6vAWp l6vwFR0_dPY9RL3lzbXgmQVxE78PDNufxWwyMd4J-hNCivV47E-z4fZB7--pC6KOeW7O3DbQ5g jQ8Sew8dVsJSORI5DWP3eHOp6sNgT09m8NJ-n5jOw9Ijd51SSnyP04X9YZPDcJNLg3WCxd1XRVw',
    HN: '5ZVtAKP9-OKnn09CJ-Znpt 6Ceo0zCGirsevggp-4h7wK yDFkBRiZEilDvmbaVTvzJ08feLjbVPtXcD3vifG2YlqbfVoZlAh5agkM7AyBun56wXoD7yqhQuI OCkFJmB2_nPzLRR4qH1XhsIJ1hXjxuxHQ0B36sJqrzB28U-9UithzvWvrbpJu2Vnf-nebZo_dA',
    HU: '6K3QY1nHyhOGQqNCBGbMKi 59QrSY-qXp-MCr1ZkgiIMO ppk-dfDqAYlCPLAcE4FAYNoI89L5le8kq-wmHEgMKIaOIwMWZ9GrM1bNACul0fvV6nyuJqtDkK4 WYUdiZoo0PTYzoKBlMX8u1f89uRFH8bjGD6BDB-EkqB01gbiK4poYvtSGwygvrQZQpihREcUkXg',
    ID: '5ObxTlEPlkkornHXUiKX1z 4lW6MJA2q37CfnraqAizqE jPPFv2VO3wsSWTtEMD1qGljk5HUpUg2oedj1lqYEUpy8GSrShaessfd8a6gJ0mHdvakHWGlpVgw CMDUpz4Rg1fkMQdpdhkz9_IQG7f_jSOGC-95AeGwredmGsTB1z-90r-_yTd_5pAdvJgz0Hvq-g',
    IE: '5S_UFt83P-RlBC4CR3JYuo 5N_ks_uVRlLZK4BQwokWxw FDXwE7UEcf3i0wrkAWPxn0GGoNBUiWa9KZt3TR8IkvzojiE13A7orh4ljfmyOdeJhomC7HJjdcA yZqrOVK_6t3lRLARKNTq1-4Ebq6Vbmlc1XjKcETXMFOuDEBqZVf_I1wLFChmdMK7wOs7-Dth5w',
    IL: '4ECcNLNscMAPND-Degbd5N 40HnUeplGxSQCiEo6X49co pYQyCCT79q2x_EiSLpXZjqzKQHtyFe0g-iW1_JxhamWxg4tGm1PtLlfpsa2EeYtKy-bw04yMiQ wiyXUYT9xRUvJ93puiNEIF7m_h3hs-n6V-c6vaeMwlukR9i2DLKUdY3D8xC0BBWyjljP1Lrv5A',
    IN: '4pTWyM3t61lOyZ6_4jcNOw 5oibdgJt8Hy0-dr2B7kSs2 FrljODKjj8jiu13ZD3cA53jJZvoYkQ4t9xvfMkGtat4NFfyNE_LDMR9YvcqNEvQIZTLM8hJp-g snN0QMenxORGL16Mc0CRjiV5aAWflmG0pfjPJ81uWT4Z9l6JqpxA7lE_d1g58pEJbL5WcK4RD7k',
    IS: '6pwJw_mb31TUqc9C_gpskG 6ALJAdeGsIt8B_lDlCbMUe 9rDfx8z3oDGjX7vx8QqgwLdIylvFO8J1wrGzLqPCvygvMARjH6yWRK5kB89vihNgthv4eJpIpw BUWy7ti-ZUhLIwYQF4R3svOy88m4DSlj_8WgeqUwOV0S7hxHQI8e5RwtMGr5Rc6ATZs-mKo1tys',
    IT: '5JiDypHxveEplQrd7XQMlX 4BS_9asdKGOdwGJr-5JJVu BI8dJE68ezuFiZi6K6bGiNKNLgDVZi71CBRK59_5so40qf8jtTlVTvmMUuVnhHIORV8xtjoDXA alxUqJBXhno8q6TRNxFKPl7jSL5-ccsQmFUYxEob8DTnx1qBKAUngBPZ_4ipbEQEKDizUJDp6ref',
    JP: '4-UIb6RKHdxam-oAUULIGB 5cKcVCiye7vSc7fpUkPVEi l1SLWee6Sf_zyJahAsX7u2Srno3PHrFkb-4vI5QRL9L6IzSebhPgU06walvi9LlyrWIiGR_zbQ AUFEFhLP8ogyOVMjzGdXhWA49LD9kK6AGp0jfxUCtS3dxJzHrMJ311dlI9FPEO_WgGYrX7yMmpa_',
    KE: '7z-3xqv1Ujjobcy2pjpZAA 4wHSFMuVhQW54RmaH96zqv LHy76xr3vCtZvaSFIJV4CcebnLrE-FLXSmXzQ03-d1pRRH0dLmwHyuctKw5hM5uL8H8bGKR3n3s tC_wHOjnKp4X1xV2Ot_fnwcv22lWASRatCdCdKjVAiaAaij4m_q_YE0itWTwk78kyXD7nLVPig',
    KR: '6jXS_Tv_N9B8Z0HTRVJE0m 6Q7vxp4-2ETPMtSuAPuZ8Y gk-kbwPNUwblkNMzeMVVS-87W22BkPkWa8vsIHxylm9hSjyy-vLFdp--HrWtDSKWADVAISictHM OSfNauTV6HE2P2D6lOzvXxl2sUOYZh5TSRDrute4NZ5_-Cxu4QAsQggDkiYDvSaYc8Z8AAYd2Bc',
    LU: '4ie_xg2ndQYSEeZrFYvkQf 6noVUo_L39FFy-iXf3vt0M -K8E7skdBKb7C9byvpobD_04OLTS9jX6dUCnrCCXsrKkpjZd_O8VJqB0eAFiBSxOCEffcyUwXUE kB_x9AmMruoe8CfosRb-oXnveTVNYkh4KBHMF8pQyBQowRIcz6_Zwk9oDsk_iGeLtE1UxQZ9xw',
    MX: '6fko1AmNa_pdGPZr5ROFvd 6J_wL2E_YUjJ8GLv_UBUl4 vWwMzhdT_zeBJrNVoDCu9zK1LNrxtX2rL9gVelfYGmvSvWf6MaI8ARXSqcACveyC-4MBsdp2lHw iyhCMKUJh7VC4ln7wXnIRY0pJ8RFNFgK_OhGJHnZDQg3LJWjMvmDvGYhTwrNwUiJEBcK1XIS_1Tk',
    MY: '75jVGfyUmvCNB21v_Z4-b- 7YNomnbWJafeiSD0Njd_E0 tvf36AsSfmIpzKAAEnJ1OrYGoq7kO30gk3tUUjccYew4r41dEqFnGPp-ZkCvZsOOL0Pd93EMq9s Nu-YTNlmSug5K4rjMGwTrg1iw-9qHwceX8cy_hl1QK5vxKSUgR0EvHA51Ik_tCutWkU5StIlkgzv',
    NG: '6Au0oeuQPsd1iFyiU8Br9I 6m_9rWS8nos4bUc9wrYqIe hwPJ-RR17y_6cmGkyD8iBJaDNojYqrjoq5XicetwHHTNtYCw1-kL6wsbhratrl76PnXfBkmUTJLq xqObVw8ZDPglATeYbgxGx9sjR3JatT9lyeVbUvA1DYtXcuQHZTfESnYYK1YI3H4HaEmHGv9g-lB5',
    NI: '7eCAxG3AuCuottnW_D5C5w 78VK6LRGnCi_gPtKEU2gLf 8p3l78ElH6WoWTt9DlMAz8ug8tev21wPBtqshswR9nagI6q0UFwd4-8j7_smiA9idWJUGYrJFvs R1dAQZlD_5VFbFT19j9VvWJwMQs7NHkACW2B_LsBU0kl7YTGp_DN74akLCJkyQfICQOPPB4CYg',
    NL: '7CXu1B1U0lYQ0qfPB9TVfa 4lR7fy0VR1x0aqIz91ikA2 5ZXtOyw6c32t_3F3HBxM5OfW9GTfiD1D_VbjMSZfQSeRRnY4MQnF1ZQdbwKLpCYr9vDIgAwqLXN3 iDgw2ORZll31MPBFRaZolo8DhZZ9kCWl6GGiz55NAXOiRiA3RdllhlyH8LLTNFqQ-W66Vo65s0EV',
    NO: '7ywehQhyuuPWo3ayrdSOHn 49zGLJljyGaRKxFOioh_G7 RJqoV0Z8L1bXc6Kzwl6SSUA7nJq12AJYgfPtww5tMb32IQYQ_47yYySqKlSI4dY0JatX3GlhAhE eiJbQbfOhrQOwT4vfX1--ldDm6kawS3wvavAqpDfkZlHwd2EYojVQnYeex-mXp0JRj59fgnV1zg',
    NZ: '6SZ8psSiS6j-QgUACJK4gC 6yAau5xfZshj4K2Bq18X6p 86m6XZ0STczjhcE7ZfD6QImn_Kq_IHdSFyzRrA--5GH9PmD991gOKJyUpu4GUurkyhyVmcP-tFk dtHQl5QgVndgbcW_rQ6kaK4OakisG5YBwXnuYdqIAWl6D3C78QZQE_KCU8Ck1hzJ6yLolmCDavQx',
    PA: '4G4B-V4UTrxD7l5mE9cPS- 5WST6qHnp-voASc7esEnhW gt3KPoNM-vf4JkYRc7I_kH_DMZgO40AQKE5ormQ3rgrW8ljQs6Xg7xeuPIIWlQPCvMZ2LA0k55s w5Q7GWgyFV3GgCcmcswywoH-2gmIHfL4D8UGs7azu6bk1_hUYP9FPg2M3n_slJw0k33aPn4c7x0',
    PE: '4k5jOJjYpq8pluME-gNAnh 4pUfp4kzYqLnPcm5uaXjzt bjvxZEWo9k3pD_p_kfOYxI33nTiD2qYAKwMWPS8woCU0SL10eN2TIf8UNO6vYsQnSZnNZKJMQw 0_Nxz7iL4m3jujS_w2EnsN8PpAUBOKSF6TcuLr2MUonyLyWNNukwbT4MoZY4A1PPIIcXgsCHCWo',
    PH: '4TGgtEDLeFOonvba_jrsdc 6Om_YVOh3AFFutgCzWQkk2 mNVVpHm15fe2jbw7-K_dqToAzl-ZwekqdQqjbYiMsYSTPhGlHEOwIlnBxdpcd2yhSxNoBVYl-Bv4 3day2K3GzANbicig5N3J6hVPtvAfiUb0cHAccIMHE-Lw6mTGRQ92t1qn2L_P_pjF3iO_Ps6xqWY',
    PL: '68fmsRw9f6g-NzU5UA45v1 4EB1b0AiAsDBbx3UNs8p9Z V0t8nsKQ4y62jY_NRHe2e9RjSPQBi69wbWZ0UP-lHXM4Kb3SKcq2qVvfgsK258l47p5MeEJe0KQ nokqXtj9C_HV7nSPwuaewpkKfg5SYHpNUnA3WnoNwJqUwlcHFe_qZCDspJY3oDjymTGSWlrFVRmm',
    PT: '7H0X0bZN4C-I6YeldOvPku 7B6QcArc934RKz42uusH2P 5Z5A3FMB9Z2CVTnbhLloqnv8qCSZkijTa4xHzlfpux3tYynQBrDU79T9214xz07fL_SeDTI-b4o D6YuqG95y-G_nsO8IcbFBX1pm6pgSG9xCIMTqj0AcC735Gq4z8ow1SGEU7dVmHrreghvlWIIEsVj',
    PY: '5G0B8V2PSgs7O9EA4gF5m_ 4OjY5BoqBJEbVr0Bj3DVhc _Adarf2IIZVwmM8NSMq2Q7qg9m8RMhvrRjvKjg4LXXdP2TxzdJRr1Gwq0vjZk4IkS5EtpZzIrg kfdxsoKeoe30rEshl0k743KiGWhMUpBjCZYnsc8BfhsncEQQTXAJbOsZbPKGXbW2gDX250gjtjM',
    RO: '5G2T6hrqwSS7ajUA7y4S5l 5g03bDx6iOtIvqzUJPSsqq d8FhG1UP25L_AyyHZziisnWCK1MXWojU1fLQnxg-g8JZeCEG_XADhrbWF3ikK28W4hMr6eIa5QI lUtt6X0YruTSR3hHdmfdnIFLkmKHU3GL-RcbQY4CCG6bcjdEpbt-2mIUks4aXB5zmJ220rGAq50',
    RS: '79dpGvfySMY9w43BluD4lI 4bQtK4Z5n8vxBX77mrp6Hj 2GKRIV9bm_0g7-jM8dA5rvgQIqi5pJWxH9awaNMAR_dXXb3A52y5Tb3PvbNyUWQ_eNCOvv6L7kLF IHYSMKDAEIuDbCT71gimMlmLXXQl2d94RvVwkgfiM0T5LJUBHqTujjGdVkrZSGdvKllKlcCJqMA',
    RU: '5C8dBiYt0BTREyCHbZ47qc 6PdL-nb0NaA0lAwyzsJ9XX r0JwfiHwx_P1-TmM8JqBGTzAtwKoJsb4cqnYoB0En02glG6TMwiKQ-qd-mV2yHVrD80HbkyRbg fToezuO7SMCELjickQlAnXc_5q_YXwhWFdWe5yTd0fUD7b93tW_-01L1_W8TB7Gtv-mkgjclWQ',
    SA: '7xNK-XdqvCsqa7I8Nx3IyW 5sThd6pzoifFB4ilP2N9fv xgwU_3kHgysBbQ2bnpfVpoxUqLaf65wOrXnwwCAm68yyYfoFST8tiqOs2ZTM4BcsAek51Tb31oU HMjhxVy5x8chIIbSTCWDQfOesLt-vwJXvWPC8ttuhzqlYv__lHm2tlP9so0Ul5FBmoMBBMSDCg',
    SE: '7S_JFSuBHol2RH9WphaqzS 7OJO4mu2uckgIkw825l8DS -ZmIkjqOwgqh6NnJkIZdaP6SM3NvrxM3b8Kn9D-CsIk3d3UD5x1vQbv-9trF6iorYZ-EJf8dNpc JjrG0bUSNeSMA-GcOxKKIzfgNW87arhdoxjaqoSTgiZlLSBaiuVTaLgpam279IQFIAKQlqurOGw',
    SG: '4o2QztY4I1iUtmlVWVp8Ta 48xDvYtQitKcVWbBXFXxoK vSI2VRq94J3g2ssxihYqoWvprxfvKI0TW5_1BSjDwqTcX-Nsffrln2CjGn8kT0paqAJlYPbnLes IpLVO_d79cDO9NJiyvNKJfu5H0KKwiYpoHVekV1SiMMGIBA6Ctv9CrLHI3zY3Jykq5GTZB9sLXE',
    SV: '6ALv-WRypOl0nGaLgtW6nC 6sgLr80JsLW__MmAiZbPa_ IiV57eqeCXq8TJqcWh80w4ldxgUfNcGlYsqsOWp_4ft_vkKgbf9WWrdBac6AOFqd6ylQ7CuMJaw ZWLtENOGwr2A9POmXF9rDOX0xjr2DBMD326liQzmPJ3rHXLOLVFhO0qdCmavHYLjbAMGGaUsN6g',
    TH: '5gHpWhR17s41BbppFJFf08 4Luc7rPUxkSrDNyAzvBfji FlogES2VLlgKAFo5BCRCuGJmT2q3ez_66STT_WAF4oad40PE0tMJpd1vCW67WfqXFN8Nn6efDXI Q667UK3jih-s8P9R4W5bqSvukB87zSpGR3bP09qv2tHIkB4j0Kxgk_MSeZt3gIE91tR4W9QjcZEI',
    TR: '5tdVDtIAZArERm_vv4uFCR 6K25Wo9fqy6bQLluWfvC61 GthjspKCzTpJCE3xyxKNpB3hroxmEIbVKtJIscXStoGqf1bAxajnLfydym8PEiTkiWljqYtntRIW ddTt14HiMZJsTP7i7WbHNdDSr6gsIxTOtvYV9NGgvzQeAOYhKy9SZBOieB2mh7tuEOAZWa0OrQE',
    TW: '68Qgd3kW_hKrqMhxAHz62W 6MIkp4QMHxyQjHqf_jAwJ0 cCgJ85uh_T-Iii-2rw1L08_LSbzV0zy-5ZVqSi0Ueqb1tnoZR_DR_wd4GtdG5uZuZdfqvCiSAA 6EZHu8qAmNTQ6CunnWRs7RDXsjDi86SyT0givGUWqkgThgMvarAgg4qxkGCCOXyDditjiB8BH6M',
    TZ: '4CI0qH2JZYs2qGXo1itpCG 7vQOZ1go2Xnfy2ephcg-xW v7N7saDV4caeFrp0QMwGsjQIyc4s52kZyx-mZVdEXwKwUl0geHqhdoiOVly9PNslMfswv267Szo 5MqsuAfcrKYz4N9hDtAZ6DV4TsKFR0hMpWTtQvf3g1z56xTEGAz-6SWKjPHIFrP64TehbgoLcjfc',
    UA: '4E_HoW5HB-w5vFPkYfo3dB 6_CLaOYbA2_n9-zYL_oAPp Mr-aprGQyxAaqSUdMVtHrH4-1ILeI8BFwd2KZvZcQ0xxKsrfHi12y3_lufHJ4rHTibB5fPkB4w I3Jihzu4sTYQEA5FZrzonkp9FLrmH4eKONWEgj1UcIrwKmd3AfSW4g06WerCmuIg4Jn4zPoqyDo',
    UG: '56127QXqxGADbedOpL5z5R 6q7Gi5kw9HIPMoBr_86aLT tGPpvZLhpHLb2BWaf96W3ByFvcR4b2PiDi8X4DOJpA_p5gaqn3c08uqNd_cKH3v856dknDV2KA mxkVF3MDpY44ApbUDutX_QAN_TCvsZ3UqhUIsiXQd1kJ_ZiikmPAHY3_Cpmw1lU46MGo1ZT-sQ',
    US: '6O1LS0XSdF3RyO0Rq_LDeI 61unMfmrUSz68RT8IFFnks pWgGR_scLDpOjYuDNSVF7y0Lqie8oYWkA-4p3TLXrSHU2jHY_7Lvl25GhRVjKTE47pjT7jj5EBQ Y8xbImf4dmbvlRO0KP5xY9vgHI-PSiIYPKVsiVbjGNKHFERCutjwkP1Rn5aRGHeoL1qKTKqn078',
    UY: '5caN5mlO8NWCPSyuHkQANg 4LSgyFO1kKYuEFm7VZpfPu PQpf4JZpevaOmwnTl2l2z7VRAEuXCcCNPllpSmKIG-MJH6r12PL44WDpSf_eD-8RWnEXbsAOpkk 1y9tM_zvN73wSupiUKRyLTYgFqENsuQkvKOSF6SpIGcTeKPuzKkqzjSIj_3C1A3F074HBig5Pw',
    VN: '4bRKr6tjRWaGlqRg_zY_is 57DkisEwlIpcs9FAt5yudJ t84zUsjUfrbn5f-UENgAucwJJqxMJwh8k83Vf-VLR4pXkLzdJ4CAYirvS3dQO4PkFfrMXbVtuD4 -ry0z0hueWiE-BCIB-soPGC3bHxo0K7sj3GAYlrIo8zKyF42RlQJ3nb7Y3jhuAej6Y0kL6t6i5U',
    ZA: '7xvqMZR_9OgljLcMQpuKXN 6eo1wmed5IGeEz8wNhbOjy D5cESLT38rEci7mfbAmvjgebT0I3YKViXMP4I9PXC0y8J2gvuOHZTVdvPiQ-SIScPPTzdSeGWHM lry1PQ8lv-dxPBaJ-1jgIHbW0lFK-rra5iR7iMeZfJ_Hp7gO_aAufgwBhd44X0J_zuvFRo1WYb0',
    ZW: '7PWidyUayXX6-josrejRMG 6W3ly3Ze0XFW1ro4K-l_Vf waD-ACxmayq2XEXKnvxzIcclvxr4VMPiFZYXUYKJsKLy9FPi053-a1zcjNpiFclgI_UQKXxp1Mo r_m72Hn1aLkfP4Yk1IlPrvgy3CT6iBEy2f9CorsOHRb88hs939BM08EUQS5iCN_kmx96s-3NWQ',
    ZZ: '6puJdseH2Rt9sMvt9E2M4i 6t3TXLGiiJdD-sZbrG3tG0 z85wAIWGxpmQzSX5Urj-j5DlVwlohqRlYsMGgQQiHIkRxcKIn5NBZBkC5ft0z6NfvGNzgkLq4ls tzYKC2y4uJvdbG0zC0iYdCl7i3YZUzmBaq16hohpE6eNrTH8UHIrPzQRLZvJw25YkWYQn5ltdl3N'
  };
  var country = 'ZZ';
  var MUSIC = '#/browse?c=FEtopics_music';
  var COLOUR_KEYS = { 403: MUSIC, 405: '#/browse?c=FEmusic_my_library' };
  // Pages that fill up with your general YouTube videos; they show Music instead.
  var REPLACED = ['default', 'FEtopics', 'FEwhat_to_watch', 'FEsubscriptions'];
  // How YouTube labels search results that aren't music.
  var NOT_MUSIC = ['LOCKUP_CONTENT_TYPE_VIDEO', 'LOCKUP_CONTENT_TYPE_SHORT', 'LOCKUP_CONTENT_TYPE_CHANNEL'];
  var MUSIC_WORDS = /\b(music|songs?|album|lyrics|mix|remix|live|concert)\b/i;
  // Podcast episodes are labelled as videos, so a search for podcasts keeps those.
  var PODCAST_WORDS = /pod[ck]ast|pódcast|подкаст|بودكاست|פודקאסט|पॉडकास्ट|ポッドキャスト|팟캐스트|播客/i;
  var searchedPodcasts = false;
  // "Playlist" in English and in the TV's language, in singular or plural.
  function asksForPlaylists(query) {
    var word = TEXT.playlists.toLowerCase();
    query = query.toLowerCase();
    return query.indexOf('playlist') >= 0 || query.indexOf(word.slice(0, Math.max(3, word.length - 3))) >= 0;
  }
  var ADDED_WORD = ' song';
  var checkedStart = false;

  function entryId(item) {
    var to = item.guideEntryRenderer && item.guideEntryRenderer.navigationEndpoint;
    if (!to) return null;
    return to.searchEndpoint ? 'SEARCH' : to.browseEndpoint && to.browseEndpoint.browseId;
  }

  function replaceText(node, from, to) {
    for (var key in node) {
      if (node[key] === from) node[key] = to;
      else if (node[key] && typeof node[key] === 'object') replaceText(node[key], from, to);
    }
  }

  function rename(entry, to) {
    var title = entry.formattedTitle || entry.title || {};
    var name = title.simpleText || (title.runs && title.runs[0] && title.runs[0].text) || title.content;
    if (name) replaceText(entry, name, to);
    else entry.formattedTitle = { simpleText: to };
  }

  // Copies YouTube's Music entry, so the new one has whatever it needs to show.
  function menuEntry(music, id) {
    var item = parse(stringify(music));
    var entry = item.guideEntryRenderer;
    rename(entry, ADDED[id].title);
    entry.icon = { iconType: ADDED[id].icon };
    entry.navigationEndpoint = { browseEndpoint: { browseId: id } };
    delete entry.isPrimary;
    return item;
  }

  function tidyMenu(guide) {
    var kept = [];
    guide.items.forEach(function (section) {
      var items = section.guideSectionRenderer && section.guideSectionRenderer.items;
      (items || []).forEach(function (item) {
        var at = MENU.indexOf(entryId(item));
        if (at >= 0) kept[at] = item;
      });
    });
    // If YouTube changes its format, leave the menu alone rather than break it.
    if (!kept[0]) return;
    MENU.forEach(function (id, at) {
      if (ADDED[id] && !kept[at]) kept[at] = menuEntry(kept[0], id);
    });
    rename(kept[0].guideEntryRenderer, TEXT.home);
    guide.items[0].guideSectionRenderer.items = kept.filter(Boolean);
    guide.items.length = 1;
  }

  // A cover seen when a chart was opened is newer than the one in CHARTS.
  function savedCovers() {
    try {
      return parse(localStorage.getItem('musicChartCovers')) || {};
    } catch (e) {
      return {};
    }
  }

  function saveCover(id, about) {
    var images = about.thumbnail && about.thumbnail.thumbnails;
    var url = images && images[0] && images[0].url;
    if (!url || url.indexOf(COVERS) !== 0) return;
    var covers = savedCovers();
    covers[id] = url.slice(COVERS.length).split('=')[0];
    try {
      localStorage.setItem('musicChartCovers', stringify(covers));
    } catch (e) { /* storage is full or off */ }
  }

  function chartRow(title, code) {
    var chart = CHARTS[code].split(' ');
    var saved = savedCovers();
    var button = function (text, when, at) {
      var cover = COVERS + (saved[chart[at]] || chart[at + 2]);
      return { tileRenderer: {
        style: 'TILE_STYLE_YTLR_SQUARE',
        header: { tileHeaderRenderer: { thumbnail: { thumbnails: [
          { url: cover + '=s288', width: 288, height: 288 },
          { url: cover + '=s576', width: 576, height: 576 }
        ] } } },
        metadata: { tileMetadataRenderer: {
          title: { simpleText: text },
          lines: [{ lineRenderer: { items: [{ lineItemRenderer: { text: { simpleText: when } } }] } }]
        } },
        onSelectCommand: { browseEndpoint: { browseId: CHART_PREFIX + chart[at] } },
        contentId: (CHART_PREFIX + chart[at]).slice(2),
        contentType: 'TILE_CONTENT_TYPE_PLAYLIST'
      } };
    };
    return { shelfRenderer: {
      headerRenderer: { shelfHeaderRenderer: { avatarLockup: { avatarLockupRenderer: {
        title: { runs: [{ text: title }] }, size: 'AVATAR_LOCKUP_SIZE_SMALL'
      } } } },
      content: { horizontalListRenderer: {
        items: [button(TEXT.top, TEXT.weekly, 0), button(TEXT.trending, TEXT.daily, 1)],
        collapsedItemCount: 0,
        visibleItemCount: 0
      } }
    } };
  }

  // Puts the position before each song in a chart. YouTube sends a chart in parts
  // without positions, so remember which song had which.
  var positions = {};
  var lastPosition = 0;
  // "Sia - Snowman [Official Video] | Label" becomes "Sia - Snowman".
  function songTitle(text) {
    var short = text
      .replace(/\s*[(\[][^)\]]*\b(official|video|audio|lyrics?|visuali[sz]er)\b[^)\]]*[)\]]/gi, '')
      .split(/\s+\|/)[0]
      .replace(/[\s-]*\bofficial( music| lyric)? (video|audio|mv|visuali[sz]er)\s*$/i, '')
      .trim();
    return short || text;
  }

  function numberSongs(tiles, isStart) {
    if (isStart) {
      positions = {};
      lastPosition = 0;
    }
    tiles.forEach(function (item) {
      var tile = item.tileRenderer;
      var to = tile && tile.onSelectCommand && tile.onSelectCommand.watchEndpoint;
      if (!to || ('VL' + to.playlistId).indexOf(CHART_PREFIX) !== 0) return;
      var at = positions[to.videoId] || (positions[to.videoId] = ++lastPosition);
      var title = tile.metadata.tileMetadataRenderer.title;
      if (title.runs) title.runs[0].text = at + '. ' + songTitle(title.runs[0].text);
      else title.simpleText = at + '. ' + songTitle(title.simpleText);
    });
  }

  // YouTube's own names, with the country in them, don't fit on the screen.
  function chartName(playlistId) {
    var id = ('VL' + playlistId).slice(CHART_PREFIX.length);
    var world = CHARTS.ZZ.split(' ').indexOf(id);
    if (world >= 0) return [TEXT.globalTop, TEXT.globalTrending][world];
    return [TEXT.top, TEXT.trending][CHARTS[country].split(' ').indexOf(id)];
  }

  // The Charts page: covers that open the lists.
  function showCharts(reply) {
    var more = reply.continuationContents && reply.continuationContents.playlistVideoListContinuation;
    if (more && more.contents) numberSongs(more.contents, false);
    var page = reply.contents && reply.contents.tvBrowseRenderer;
    var surface = page && page.content && page.content.tvSurfaceContentRenderer;
    var columns = surface && surface.content && surface.content.twoColumnRenderer;
    var list = columns && columns.rightColumn && columns.rightColumn.playlistVideoListRenderer;
    if (!list) return;
    if ('VL' + list.playlistId !== ADDED.FEmusic_my_charts.page) {
      if (list.contents) numberSongs(list.contents, true);
      var name = chartName(list.playlistId);
      var about = columns.leftColumn && columns.leftColumn.entityMetadataRenderer;
      if (name && about) {
        about.title = { simpleText: name };
        saveCover(list.playlistId.slice(CHART_PREFIX.length - 2), about);
      }
      return;
    }
    var rows = [chartRow(TEXT.world, 'ZZ')];
    if (country !== 'ZZ') rows.unshift(chartRow(TEXT.country, country));
    surface.content = { sectionListRenderer: { contents: rows } };
  }

  function isSignedIn(guide) {
    var told = /"key":"logged_in","value":"([01])"/.exec(stringify(guide.responseContext || {}));
    if (told) return told[1] === '1';
    // Signed in, the entry is a guideAccountEntryRenderer instead.
    var top = guide.topbar && guide.topbar.guideSectionRenderer;
    var first = top && top.items && top.items[0];
    var entry = first && first.guideEntryRenderer;
    return !!first && !(entry && entry.icon && entry.icon.iconType === 'SIGN_IN');
  }

  // Signing in lands on YouTube's Home; go to Music instead, once.
  function openMusicAfterSignIn(guide) {
    if (checkedStart || !isSignedIn(guide)) return;
    checkedStart = true;
    if (/^(#\/?)?$/.test(window.location.hash)) window.location.hash = MUSIC;
  }

  // Only removes results YouTube itself labels as something else. Anything it
  // doesn't recognise, ads included, is left as it is.
  function keepMusicResults(items) {
    return items.filter(function (item) {
      var type = item.lockupViewModel && item.lockupViewModel.contentType;
      return NOT_MUSIC.indexOf(type) < 0 || (searchedPodcasts && type === 'LOCKUP_CONTENT_TYPE_VIDEO');
    });
  }

  // Shows the heading with what you typed, without the word the search added.
  var searchedFor = null;
  function hideAddedWord(node) {
    for (var key in node) {
      var value = node[key];
      if (value && typeof value === 'object') hideAddedWord(value);
      else if (searchedFor && typeof value === 'string' && value.indexOf(searchedFor) >= 0) {
        node[key] = value.replace(searchedFor, searchedFor.slice(0, -ADDED_WORD.length));
      }
    }
  }

  function tidySearch(reply) {
    var list = reply.contents && reply.contents.sectionListRenderer;
    if (list && list.contents) {
      list.contents = list.contents.filter(function (section) {
        var shelf = section.shelfRenderer;
        var row = shelf && shelf.content && shelf.content.horizontalListRenderer;
        if (shelf && shelf.headerRenderer) hideAddedWord(shelf.headerRenderer);
        if (!row || !row.items || !row.items.length) return true;
        row.items = keepMusicResults(row.items);
        return row.items.length > 0;
      });
      addRows(list);
    }
    // Further results, loaded while scrolling.
    var more = reply.continuationContents && reply.continuationContents.horizontalListContinuation;
    if (more && more.items) more.items = keepMusicResults(more.items);
  }

  // YouTube shows few artists, albums and playlists among search results, so this asks
  // for them too and adds them as rows. The results wait for that, but not for long.
  var ONLY_CHANNELS = 'EgIQAg==';
  var ONLY_PLAYLISTS = 'EgIQAw==';
  // YouTube gives up after 5 seconds and asks again.
  var LONGEST_WAIT = 4300;
  // What was found for the reply being read, and for all recent ones: you can search again
  // before the first results are there.
  var extras = null;
  var searches = [];
  // Rows that came too late are there when YouTube asks again.
  var known = {};
  // Those under way, with who waits for them.
  var underWay = {};

  function pickExtras(text) {
    extras = null;
    searches.forEach(function (one) {
      if (one.request.readyState === 4 && one.request.status === 200 && one.request.responseText === text) extras = one;
    });
    if (!extras) return;
    searches.splice(0, searches.indexOf(extras) + 1);
    searchedPodcasts = extras.podcastsOnly;
    searchedFor = extras.sent;
  }

  function askForMore(results, url, headers, text) {
    var body = parse(text);
    if (!body || typeof body.query !== 'string' || !body.query || body.continuation || body.params) return;
    var query = body.query;
    if (query === searchedFor) query = query.slice(0, -ADDED_WORD.length);
    var found = { query: query, request: results, podcastsOnly: searchedPodcasts, sent: body.query === query ? null : body.query };
    searches = searches.concat(found).slice(-5);
    var left = 0;
    var waiting = [];
    var done = false;
    var finish = function () {
      if (done) return;
      done = true;
      if (results.readyState !== 4) return;
      waiting.forEach(function (type) {
        var event = document.createEvent('Event');
        event.initEvent(type, false, false);
        results.dispatchEvent(event);
      });
    };
    var ask = function (name, words, only) {
      var key = only + words;
      if (known[key]) {
        found[name] = known[key];
        return;
      }
      left++;
      var arrived = function (reply) {
        if (reply) found[name] = reply;
        if (--left === 0) finish();
      };
      if (underWay[key]) {
        underWay[key].push(arrived);
        return;
      }
      var waiters = underWay[key] = [arrived];
      body.query = words;
      body.params = only;
      var message = stringify(body);
      var tries = 0;
      var send = function () {
        if (waiters !== underWay[key]) return;
        var request = new XMLHttpRequest();
        tries++;
        request.onloadend = function () {
          tries--;
          if (waiters !== underWay[key] || (request.status !== 200 && tries)) return;
          delete underWay[key];
          if (request.status === 200) known[key] = request.responseText;
          waiters.forEach(function (tell) { tell(known[key]); });
        };
        openRequest.call(request, 'POST', url, true);
        headers.forEach(function (header) { request.setRequestHeader(header[0], header[1]); });
        sendRequest.call(request, message);
      };
      send();
      // Now and then one hangs for seconds, while the same question gets an answer at once.
      setTimeout(send, 1500);
    };
    results.holdBack = function (event) {
      if (done || results.readyState !== 4 || results.status !== 200) return;
      event.stopImmediatePropagation();
      waiting.push(event.type);
    };
    setTimeout(finish, LONGEST_WAIT);
    if (Object.keys(known).length > 12) known = {};
    ask('podcasts', searchedPodcasts ? query : query + ' podcast', ONLY_PLAYLISTS);
    if (searchedPodcasts) {
      if (!left) done = true;
      return;
    }
    ask('artists', query, ONLY_CHANNELS);
    ask('albums', /\balbum/i.test(query) ? query : query + ' album', ONLY_PLAYLISTS);
    ask('playlists', MUSIC_WORDS.test(query) ? query : query + ' music', ONLY_PLAYLISTS);
    if (!left) done = true;
  }

  var openRequest = XMLHttpRequest.prototype.open;
  var sendRequest = XMLHttpRequest.prototype.send;
  var setHeader = XMLHttpRequest.prototype.setRequestHeader;
  // YouTube says what to call before it opens a request, so holding back a reply only works
  // from the moment the request is made.
  var RealRequest = window.XMLHttpRequest;
  window.XMLHttpRequest = function () {
    var request = new RealRequest();
    ['readystatechange', 'load', 'loadend'].forEach(function (type) {
      request.addEventListener(type, function (event) { if (request.holdBack) request.holdBack(event); });
    });
    return request;
  };
  window.XMLHttpRequest.prototype = RealRequest.prototype;
  ['UNSENT', 'OPENED', 'HEADERS_RECEIVED', 'LOADING', 'DONE'].forEach(function (name, i) { window.XMLHttpRequest[name] = i; });
  XMLHttpRequest.prototype.open = function (method, url) {
    this.searchUrl = /\/youtubei\/v1\/search(\?|$)/.test(url) ? url : null;
    this.searchHeaders = [];
    this.nextUrl = /\/youtubei\/v1\/next(\?|$)/.test(url) ? url : null;
    this.pageUrl = /\/youtubei\/v1\/browse(\?|$)/.test(url) ? url : null;
    this.isYouTube = /\/youtubei\/v1\//.test(url);
    this.changesPages = this.isYouTube && !ONLY_READS.test(url);
    this.isGone = false;
    this.holdBack = null;
    return openRequest.apply(this, arguments);
  };
  XMLHttpRequest.prototype.setRequestHeader = function (name, value) {
    if (this.searchUrl || this.nextUrl || this.pageUrl) this.searchHeaders.push([name, value]);
    if (this.isYouTube && /^authorization$/i.test(name)) {
      // Someone else's pages, perhaps.
      if (signIn && signIn !== value) pages = [];
      signIn = value;
    }
    return setHeader.apply(this, arguments);
  };
  XMLHttpRequest.prototype.send = function (body) {
    try {
      if (this.searchUrl && typeof body === 'string') askForMore(this, this.searchUrl, this.searchHeaders, body);
      if (this.nextUrl && /"videoId"/.test(body)) {
        lastNext = { url: this.nextUrl, headers: this.searchHeaders, body: body };
        noteAutoplay(body);
      }
      if (this.pageUrl && typeof body === 'string') {
        lastPage = { url: this.pageUrl.replace('/browse', '/next'), headers: this.searchHeaders, body: body };
        if (answerPage(this, this.pageUrl, body)) return;
      }
      if (this.nextUrl && typeof body === 'string' && answerEarly(this, body)) return;
      if (this.changesPages) pages = [];
    } catch (e) { /* as YouTube does it */ }
    return sendRequest.apply(this, arguments);
  };
  var abortRequest = XMLHttpRequest.prototype.abort;
  XMLHttpRequest.prototype.abort = function () {
    this.isGone = true;
    return abortRequest.apply(this, arguments);
  };

  // The player needs YouTube's answer about a song: its queue, title and buttons. That takes
  // seconds on some networks, so it's asked for while you're still on the song. If you then
  // open it, YouTube gets that answer to the same question.
  var early = [];
  var lastPage = null;
  var canAnswer = false;

  // What the answer is about. The rest, such as your settings for autoplay, can differ
  // without it being about another song or queue.
  function questionIn(body) {
    return stringify([body.videoId, body.playlistId, body.playlistIndex || 0, body.params, body.continuation].map(function (part) {
      return part === undefined ? null : part;
    }));
  }

  // YouTube sends along whether autoplay is on, which is only known once it has.
  function noteAutoplay(body) {
    var state = (/"autonavState":"(\w+)"/.exec(body) || [])[1];
    try {
      if (state && localStorage.getItem('autonavState') !== state) localStorage.setItem('autonavState', state);
    } catch (e) { /* asked without */ }
  }

  function autoplayState() {
    try {
      return localStorage.getItem('autonavState') || 'STATE_NONE';
    } catch (e) {
      return 'STATE_NONE';
    }
  }

  function askEarly(item) {
    var from = lastNext || lastPage;
    var to = item.command && item.command.watchEndpoint;
    if (!canAnswer || !from || !to || !to.videoId) return;
    var body = { context: parse(from.body).context, videoId: to.videoId };
    if (to.playlistId) body.playlistId = to.playlistId;
    if (to.index !== undefined || to.playlistId) body.playlistIndex = to.index || 0;
    if (to.params) body.params = to.params;
    if (to.playerParams) body.playerParams = to.playerParams;
    body.racyCheckOk = body.contentCheckOk = true;
    body.playbackContext = { lactMilliseconds: '0', isLyricsMode: lyricsAreOn };
    body.autonavState = autoplayState();
    if (body.context) body.context.clickTracking = { clickTrackingParams: item.command.clickTrackingParams };
    var question = questionIn(body);
    early = early.filter(function (one) { return Date.now() - one.at < EARLY_AGE; });
    if (early.some(function (one) { return one.question === question; })) return;
    var asked = { question: question, at: Date.now(), text: null, waiting: null };
    early = early.concat(asked).slice(-4);
    var request = new RealRequest();
    request.onloadend = function () {
      if (request.status === 200 && /"singleColumnWatchNextResults"/.test(request.responseText)) {
        asked.text = request.responseText;
        readEarly(asked.text, to.videoId);
        noteWords(to.videoId, asked.text.indexOf('"timedLyricLines"') >= 0);
        // Which cover it has is known now, so that's there too.
        if (savedMode() === 'AUDIO') loadCover(to.videoId, function () {});
      }
      else early = early.filter(function (one) { return one !== asked; });
      if (asked.waiting) asked.waiting();
    };
    openRequest.call(request, 'POST', from.url, true);
    from.headers.forEach(function (header) {
      var isSignIn = /^authorization$/i.test(header[0]);
      setHeader.call(request, header[0], (isSignIn && signIn) || header[1]);
    });
    sendRequest.call(request, stringify(body));
  }
  var EARLY_AGE = 120000;

  function answerEarly(request, text) {
    var question = questionIn(parse(text));
    var asked = early.filter(function (one) { return one.question === question && Date.now() - one.at < EARLY_AGE; })[0];
    if (!asked) return false;
    // Once only: what comes next can change while it plays.
    early = early.filter(function (one) { return one !== asked; });
    var isSent = false;
    var send = function () {
      if (isSent || request.isGone) return;
      isSent = true;
      if (asked.text) answerWith(request, asked.text);
      else sendRequest.call(request, text);
    };
    if (asked.text) {
      send();
    } else {
      asked.waiting = send;
      // It was asked first, so its answer is the first to come.
      setTimeout(send, 3500);
    }
    return true;
  }

  // Opening a page, too, is mostly waiting for YouTube's answer. So it's asked for while
  // you're still on its tile, and kept for a while for when you come back to it. Everything
  // that changes something, such as a like or a song added to a playlist, throws them away.
  var ONLY_READS = /\/v1\/((browse|next|player|search|guide|log_event|config|visitor_id|updated_metadata)(\?|$)|(account|att|player|reel|ypc)\/|([a-z_]+\/)?get_)/;
  var PAGE_AGE = 300000;
  // Asked for again when you're about to open one this old. Until the answer is there, it's
  // still good enough.
  var PAGE_IS_NEW = 30000;
  var pages = [];

  // Which page it is. The rest of what YouTube sends along doesn't change it.
  function pageIn(body) {
    var isPlain = body && body.browseId && body.context && Object.keys(body).every(function (key) {
      return ['context', 'browseId', 'params', 'mdxContext', 'browseRequestSupportedMetadata'].indexOf(key) >= 0;
    });
    return isPlain ? stringify([body.browseId, body.params || null, body.browseRequestSupportedMetadata || null, body.context.user || null]) : null;
  }

  function isCurrent(one) {
    // What you listened to last is in the library.
    if (one.id === LIBRARY && one.at < songAt) return false;
    return Date.now() - one.at < PAGE_AGE;
  }

  function keepPage(question, id) {
    var one = pages.filter(function (each) { return each.question === question; })[0];
    if (!one) one = { question: question, id: id, at: 0, text: null, isAsked: false, waiting: [] };
    pages = pages.filter(function (each) { return each !== one; }).concat(one).slice(-14);
    return one;
  }

  function askPage(to, tracking, isMenu) {
    if (!canAnswer || !lastPage || !to || !to.browseId) return;
    var last = parse(lastPage.body);
    if (!last.context) return;
    var body = { context: last.context, browseId: to.browseId };
    if (to.params) body.params = to.params;
    if (tracking) body.context.clickTracking = { clickTrackingParams: tracking };
    if (!isMenu && /^VL/.test(body.browseId)) askForVersion(body);
    var one = keepPage(pageIn(body), body.browseId);
    if (one.isAsked || (one.text && isCurrent(one) && Date.now() - one.at < PAGE_IS_NEW)) return;
    one.isAsked = true;
    var request = new RealRequest();
    request.onloadend = function () {
      one.isAsked = false;
      if (request.status === 200 && /"contents"/.test(request.responseText)) {
        one.text = request.responseText;
        one.at = Date.now();
        loadHeading(one.text);
      }
      one.waiting.splice(0).forEach(function (go) { go(); });
    };
    openRequest.call(request, 'POST', lastPage.url.replace('/next', '/browse'), true);
    lastPage.headers.forEach(function (header) {
      var isSignIn = /^authorization$/i.test(header[0]);
      setHeader.call(request, header[0], (isSignIn && signIn) || header[1]);
    });
    sendRequest.call(request, stringify(body));
  }

  // The big cover beside a playlist, so that it's there with the page.
  function loadHeading(text) {
    var at = text.indexOf('"leftColumn"');
    var images = at < 0 ? null : /"thumbnails":\s*(\[[^\]]*\])/.exec(text.slice(at, at + 60000));
    images = images && parse(images[1]);
    if (images && images.length) new Image().src = images[images.length - 1].url;
  }

  function answerPage(request, url, text) {
    var body = parse(text);
    var question = pageIn(body);
    if (!question) return false;
    var one = keepPage(question, body.browseId);
    var isSent = false;
    notePage(body.browseId, !!one.text && isCurrent(one));
    var send = function () {
      if (isSent || request.isGone) return;
      isSent = true;
      if (one.text && isCurrent(one)) {
        answerWith(request, one.text);
        return;
      }
      // For the next time.
      request.addEventListener('load', function () {
        try {
          if (request.status !== 200 || !/"contents"/.test(request.responseText)) return;
          one.text = request.responseText;
          one.at = Date.now();
        } catch (e) { /* it's asked for again */ }
      });
      sendRequest.call(request, text);
    };
    if (one.isAsked && !(one.text && isCurrent(one))) {
      one.waiting.push(send);
      // It was asked first, so its answer is the first to come.
      setTimeout(send, 3500);
    } else {
      send();
    }
    return true;
  }

  // The pages in the menu open as soon as you're on them, so there's no time to ask for them
  // then. They're asked for one by one, while you use the app and nothing else happens.
  var LIBRARY = 'FEmusic_liked_playlists';
  var songAt = 0;
  var lastKey = 0;
  ['keydown', 'mousemove'].forEach(function (type) {
    window.addEventListener(type, function () { lastKey = Date.now(); }, true);
  });

  function readyMenuPages() {
    var quiet = Date.now() - lastKey;
    if (document.hidden || isWatching() || !lastPage || quiet < 600 || quiet > 120000 ||
      pages.some(function (one) { return one.isAsked; })) return;
    var due = menuPages().filter(function (id) {
      return !pages.some(function (one) { return one.id === id && one.text && isCurrent(one) && Date.now() - one.at < PAGE_AGE - 60000; });
    })[0];
    if (due) askPage({ browseId: due }, null, true);
  }

  function menuPages() {
    return ['FEtopics_music', LIBRARY, 'FEtopics_podcasts', ADDED.FEmusic_my_charts.page].filter(function (id) {
      return signedOut === false || !NEEDS_SIGN_IN.test(id);
    });
  }
  setInterval(function () {
    try {
      readyMenuPages();
    } catch (e) { /* it only loads slower */ }
  }, 1000);

  // The browser itself delivers the answer, so YouTube sees an ordinary one.
  function answerWith(request, text) {
    var url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    openRequest.call(request, 'GET', url, true);
    request.addEventListener('loadend', function () { URL.revokeObjectURL(url); });
    sendRequest.call(request);
  }

  // Whether the browser lets a page do that.
  try {
    var trial = new RealRequest();
    trial.onload = function () { canAnswer = trial.status === 200 && trial.responseText === '{}'; };
    answerWith(trial, '{}');
  } catch (e) { /* YouTube asks as usual */ }

  // How YouTube last asked what comes after a song: see askNext.
  var lastNext = null;
  var signIn = null;

  function lockup(item) {
    var view = item.lockupViewModel || {};
    var about = (view.metadata && view.metadata.lockupMetadataViewModel) || {};
    var rows = about.metadata && about.metadata.contentMetadataViewModel && about.metadata.contentMetadataViewModel.metadataRows;
    var part = rows && rows[0] && rows[0].metadataParts && rows[0].metadataParts[0];
    return {
      type: String(view.contentType).replace('LOCKUP_CONTENT_TYPE_', ''),
      id: view.contentId,
      title: about.title || {},
      name: String((about.title && about.title.content) || ''),
      by: String((part && part.text && part.text.content) || '')
    };
  }

  function same(name) {
    return name.toLowerCase().replace(/[^a-z0-9\u00c0-\uffff]/g, '');
  }

  // YouTube makes a "Name - Topic" channel for every artist, with the word in the
  // TV's language and without an @name. Other channels aren't artists.
  var TOPIC = /\s[-\u2013\u2014]\s\S+$/;
  function onlyArtists(items, query) {
    var artists = {};
    var isTopic = function (about) { return about.by.charAt(0) !== '@' && TOPIC.test(about.name); };
    items.forEach(function (item) {
      var about = lockup(item);
      if (isTopic(about)) artists[same(about.name.replace(TOPIC, ''))] = true;
    });
    if (items[0] && same(lockup(items[0]).name) === same(query)) artists[same(query)] = true;
    return items.filter(function (item) {
      var about = lockup(item);
      var name = isTopic(about) ? about.name.replace(TOPIC, '') : about.name;
      if (about.type !== 'CHANNEL' || !artists[same(name)]) return false;
      artists[same(name)] = false;
      about.title.content = name;
      return true;
    });
  }

  function extraRow(name, keep) {
    var reply = extras[name] && parse(extras[name]);
    var list = reply && reply.contents && reply.contents.sectionListRenderer;
    var section = list && list.contents && list.contents.filter(rowOf)[0];
    if (!section) return null;
    var row = rowOf(section);
    row.items = keep(row.items);
    // More of the same kind, but not checked like these.
    delete row.continuations;
    setHeading(section, TEXT[name]);
    return row.items.length ? section : null;
  }

  function setHeading(section, text) {
    section.shelfRenderer.headerRenderer = { shelfHeaderRenderer: { avatarLockup: { avatarLockupRenderer: {
      title: { simpleText: text }, size: 'AVATAR_LOCKUP_SIZE_SMALL'
    } } } };
  }

  // Songs, Artists, Albums, Playlists and Podcasts, or Playlists or Podcasts first when
  // you ask for them.
  function addRows(list) {
    if (!extras) return;
    var podcasts = extraRow('podcasts', function (items) {
      return items.filter(function (item) { return lockup(item).type === 'PODCAST'; });
    });
    if (podcasts) {
      list.contents = list.contents.filter(function (section) {
        var row = rowOf(section);
        if (!row) return true;
        row.items = row.items.filter(function (item) { return lockup(item).type !== 'PODCAST'; });
        return row.items.length > 0;
      });
    }
    if (searchedPodcasts) {
      if (podcasts) list.contents.unshift(podcasts);
      extras = null;
      return;
    }
    var albums = {};
    var rows = [
      extraRow('artists', function (items) { return onlyArtists(items, extras.query); }),
      extraRow('albums', function (items) {
        return items.filter(function (item) {
          var about = lockup(item);
          var is = about.type === 'PLAYLIST' && (/\b(album|EP|LP)\b/i.test(about.name) ||
            same(about.by) === same(extras.query.replace(/\balbums?\b/i, '')));
          if (is) albums[about.id] = true;
          return is;
        });
      }),
      extraRow('playlists', function (items) {
        return items.filter(function (item) {
          var about = lockup(item);
          return about.type === 'PLAYLIST' && !albums[about.id];
        });
      })
    ];
    var songs = list.contents.filter(rowOf)[0];
    if (songs && rows[2]) {
      var row = rowOf(songs);
      var kept = row.items.filter(function (item) { return lockup(item).type !== 'PLAYLIST'; });
      if (kept.length) {
        row.items = kept;
        setHeading(songs, TEXT.songs);
      }
    }
    if (songs) {
      // Sometimes YouTube has a row of songs as well.
      list.contents = list.contents.filter(function (section) {
        if (section === songs || !rowOf(section) || !section.shelfRenderer.headerRenderer) return true;
        return stringify(section.shelfRenderer.headerRenderer).indexOf('"' + TEXT.songs + '"') < 0;
      });
    }
    if (asksForPlaylists(extras.query)) list.contents.unshift(rows.pop());
    list.contents.splice.apply(list.contents, [list.contents.indexOf(songs) + 1, 0].concat(rows, podcasts));
    list.contents = list.contents.filter(Boolean);
    extras = null;
  }

  function rowOf(section) {
    var shelf = section && section.shelfRenderer;
    var row = shelf && shelf.content && shelf.content.horizontalListRenderer;
    return row && row.items ? row : null;
  }

  function isShort(item) {
    if (!item || typeof item !== 'object') return false;
    if (item.shelfRenderer) return /SHORTS/.test(item.shelfRenderer.tvhtml5ShelfRendererType);
    if (item.lockupViewModel) return item.lockupViewModel.contentType === 'LOCKUP_CONTENT_TYPE_SHORT';
    var tile = item.tileRenderer;
    return !!tile && (/SHORT/.test(tile.contentType) || /SHORT/.test(tile.style) ||
      !!(tile.onSelectCommand && tile.onSelectCommand.reelWatchEndpoint));
  }

  // Removes Shorts wherever they are in a reply, and rows left empty by that.
  function removeShorts(node) {
    if (!node || typeof node !== 'object') return;
    for (var key in node) {
      var value = node[key];
      if (Array.isArray(value)) {
        node[key] = value.filter(function (item) {
          if (isShort(item)) return false;
          var row = rowOf(item);
          var had = row && row.items.length;
          removeShorts(item);
          return !had || row.items.length > 0;
        });
      } else {
        removeShorts(value);
      }
    }
  }

  // Suggestions under a playing video aren't labelled as music or not, so all of
  // them go. Songs from the playlist being played stay.
  function removeSuggestions(watch, reply) {
    var list = watch.pivot && watch.pivot.sectionListRenderer;
    if (!list || !list.contents) return;
    var current = reply.currentVideoEndpoint && reply.currentVideoEndpoint.watchEndpoint;
    var playing = current && current.playlistId;
    list.contents = list.contents.filter(function (section) {
      var row = rowOf(section);
      if (!row || !row.items.length) return true;
      row.items = row.items.filter(function (item) {
        if (!item.tileRenderer && !item.lockupViewModel) return true;
        return !!playing && stringify(item).indexOf('"playlistId":"' + playing + '"') >= 0;
      });
      return row.items.length > 0;
    });
    // Without this, scrolling down would load more suggestions.
    delete list.continuations;
  }

  // The songs in the playlist being played, for the list in the audio player. Their
  // order has to match YouTube's row, as the focus is still in that.
  var queue = [];
  var queueId = null;
  var queueChanged = false;
  var AUDIO_ONLY = /_ATV$|_PRIVATELY_OWNED_TRACK$/;
  var lastError = '';

  // YouTube's player knows whether something is a song or a music video, and YouTube shows
  // the cover by that. A page about a music video can look just like one about a song.
  var kinds = {};
  var kindCount = 0;

  function noteKind(details) {
    if (!details || !details.videoId) return;
    if (++kindCount > 500) kinds = {}, kindCount = 1;
    kinds[details.videoId] = details.isExternallyHostedPodcast ? 'PODCAST' : details.musicVideoType || 'NONE';
  }

  function typeOf(id) {
    if (!id) return '';
    if (!kinds.hasOwnProperty(id)) {
      var player = document.getElementById('ytlr-player__player-container-player');
      noteKind(((player && player.getPlayerResponse && player.getPlayerResponse()) || {}).videoDetails);
    }
    return kinds.hasOwnProperty(id) ? kinds[id] : '';
  }

  function textOf(value) {
    if (!value) return '';
    return value.simpleText || value.content || (value.runs || []).map(function (run) { return run.text; }).join('');
  }

  // Which song a music video is of. The video's picture is a frame of it, and the song's
  // is the cover of the album, so that's the one to show.
  var pairs = {};
  var pairCount = 0;

  function notePair(video, audio) {
    if (!video || !audio || video === audio || pairs[video] === audio) return;
    if (++pairCount > 2000) pairs = {}, pairCount = 1;
    pairs[video] = audio;
  }

  function coverId(id) {
    return (pairs.hasOwnProperty(id) && pairs[id]) || id || null;
  }

  // The object or list that starts here in a text.
  function partAt(text, from) {
    var depth = 0;
    var start = -1;
    var isText = false;
    for (var i = from; i < text.length; i++) {
      var code = text.charCodeAt(i);
      if (isText) {
        if (code === 92) i++;
        else if (code === 34) isText = false;
      } else if (code === 34) isText = true;
      else if (code === 123 || code === 91) {
        if (!depth++) start = i;
      } else if ((code === 125 || code === 93) && --depth <= 0) return start < 0 ? null : parse(text.slice(start, i + 1));
    }
    return null;
  }

  // The same from YouTube's answer about a song that isn't open yet.
  function readEarly(text, id) {
    var mark = '"playlistPanelVideoWrapperRenderer":';
    var at = text.indexOf('"' + id + '"', text.indexOf(mark));
    var from = at < 0 ? -1 : text.lastIndexOf(mark, at);
    // The song itself has to be in there, not in what comes after it.
    if (from >= 0) song({ playlistPanelVideoWrapperRenderer: partAt(text, from + mark.length) || {} });
    from = text.indexOf(CARDS);
    if (from >= 0) noteAlbum(id, partAt(text, from + CARDS.length));
  }

  // What YouTube says about the album of a song, also with music videos: its name and cover.
  var CARDS = '"horizontalCardListRenderer":';
  var albums = {};
  var albumCount = 0;

  function noteAlbum(id, list) {
    var card = list && list.cards && list.cards.length === 1 && list.cards[0].lockupViewModel;
    if (!card || !id || !/_SQUARE$/.test(card.contentImageAspectRatio || (card.styling || {}).contentImageAspectRatio || '')) return;
    var thumbnail = card.contentImage && card.contentImage.thumbnailViewModel;
    var sources = (thumbnail && thumbnail.image && thumbnail.image.sources) || [];
    var art = sources.length ? String(sources[sources.length - 1].url).replace(/^\/\//, 'https://') : '';
    if (++albumCount > 500) albums = {}, albumCount = 1;
    albums[id] = { name: lockup({ lockupViewModel: card }).name, art: /^https:\/\/[\w.-]+\.(googleusercontent|ggpht)\.com\/[^"'()\\\s]+$/.test(art) ? art : null };
  }

  function readAlbum(reply, id) {
    (reply.engagementPanels || []).forEach(function (panel) {
      var content = ((panel.engagementPanelSectionListRenderer || {}).content || {}).structuredDescriptionContentRenderer;
      ((content && content.items) || []).forEach(function (item) {
        if (item.horizontalCardListRenderer) noteAlbum(id, item.horizontalCardListRenderer);
      });
    });
  }

  function albumOf(id) {
    var both = versionsOf(id);
    var about = [id, both && both.AUDIO.id, both && both.VIDEO.id].filter(function (one) { return one && albums.hasOwnProperty(one); })[0];
    return about ? albums[about].name : '';
  }

  // YouTube describes music in another way than other videos.
  function isMusicPage(reply) {
    var watch = reply.contents && reply.contents.singleColumnWatchNextResults;
    return !!findWith(watch && watch.results, 'musicWatchMetadataRenderer');
  }

  // The cover of a song: of a video, that's the song's own or the album's, if it's known.
  function artOf(id) {
    return !pairs.hasOwnProperty(id) && albums.hasOwnProperty(id) ? albums[id].art : null;
  }

  function sized(art, size) {
    return art.replace(/=[^=\/]*$/, '') + '=w' + size + '-h' + size + '-l90-rj';
  }

  function smallCover(id) {
    var art = artOf(id);
    return art ? sized(art, 226) : coverId(id) ? 'https://i.ytimg.com/vi/' + coverId(id) + '/mqdefault.jpg' : null;
  }

  // These two sizes have black bars above and below.
  function coverStyle(url) {
    return 'url(' + url + ') center / ' + (/\/(sd|hq)default\.jpg/.test(url) ? 'auto 134%' : 'cover');
  }

  function musicType(watch) {
    var configs = watch.watchEndpointMusicSupportedConfigs;
    return (configs && configs.watchEndpointMusicConfig && configs.watchEndpointMusicConfig.musicVideoType) || '';
  }

  function song(item) {
    // Songs in YouTube Music's queues come with their music video, or the other way
    // around. This picks the one YouTube shows when only the audio plays.
    var both = item.playlistPanelVideoWrapperRenderer;
    if (both) {
      var main = song(both.primaryRenderer || {});
      var other = both.counterpart && both.counterpart[0] && both.counterpart[0].counterpartRenderer;
      other = other ? song(other) : null;
      var use = other && other.title && main.type && !AUDIO_ONLY.test(main.type) && (!other.type || AUDIO_ONLY.test(other.type)) ? other : main;
      use.otherId = other && (use === main ? other : main).id;
      var isAudio = AUDIO_ONLY.test(main.type);
      if (other && main.type && !(other.type && AUDIO_ONLY.test(other.type) === isAudio)) {
        use.versions = { AUDIO: isAudio ? main : other, VIDEO: isAudio ? other : main };
        notePair(use.versions.VIDEO.id, use.versions.AUDIO.id);
      }
      return use;
    }
    if (item.lockupViewModel) {
      var view = item.lockupViewModel;
      var parts = lockup(item);
      var context = view.rendererContext && view.rendererContext.commandContext;
      var tap = context && context.onTap && context.onTap.innertubeCommand;
      var target = (tap && tap.watchEndpoint) || {};
      var badge = /"thumbnailBadgeViewModel":\{[^{}]*"text":"([\d:]+)"/.exec(stringify(view.contentImage || {}));
      return { command: tap, id: target.videoId || view.contentId, list: target.playlistId, index: target.index, type: musicType(target),
        title: parts.name, artist: parts.by, time: badge ? badge[1] : '' };
    }
    var tile = item.tileRenderer;
    if (!tile) return { title: '', artist: '', time: '' };
    var to = (tile.onSelectCommand && tile.onSelectCommand.watchEndpoint) || {};
    var about = (tile.metadata && tile.metadata.tileMetadataRenderer) || {};
    var line = about.lines && about.lines[0] && about.lines[0].lineRenderer;
    var over = tile.header && tile.header.tileHeaderRenderer && tile.header.tileHeaderRenderer.thumbnailOverlays;
    var time = (over || []).map(function (o) { return o.thumbnailOverlayTimeStatusRenderer; }).filter(Boolean)[0];
    // On the page of an album or playlist.
    var track = (tile.header && tile.header.trackTileHeaderRenderer) || {};
    return {
      command: tile.onSelectCommand,
      id: to.videoId,
      list: to.playlistId,
      index: to.index,
      type: musicType(to),
      title: textOf(about.title) || textOf(track.title),
      artist: ((line && line.items) || []).map(function (i) { return textOf(i.lineItemRenderer && i.lineItemRenderer.text); }).join(' ').trim() ||
        Object.keys(track).filter(function (key) { return !/^(index|title|duration)$/.test(key); })
          .map(function (key) { return textOf(track[key]); }).filter(Boolean)[0] || '',
      time: time ? textOf(time.text) : textOf(track.duration)
    };
  }

  var albumName = '';

  function findAlbumName(node) {
    if (!node || typeof node !== 'object') return null;
    if (node.albumName) return node.albumName;
    for (var key in node) {
      var found = findAlbumName(node[key]);
      if (found) return found;
    }
    return null;
  }

  function readQueue(watch, reply) {
    var current = reply.currentVideoEndpoint && reply.currentVideoEndpoint.watchEndpoint;
    var list = watch.pivot && watch.pivot.sectionListRenderer;
    var row = list && list.contents && rowOf(list.contents[0]);
    queueId = (current && current.playlistId) || null;
    coming = null;
    queue = queueId && row ? row.items.map(song) : [];
    var playlist = watch.playlist && watch.playlist.playlist;
    var title = playlist && playlist.title;
    albumName = typeof title === 'string' ? title : textOf(title) || textOf(findAlbumName(watch.results));
    queueChanged = true;
  }

  function growQueue(items) {
    var more = items.map(song);
    if (!queueId || !more.length || (more[0].list !== queueId && !items[0].playlistPanelVideoWrapperRenderer)) return;
    queue = queue.concat(more);
    queueChanged = true;
  }

  // Repeat: off, the list, or the song. Each press is the next one.
  var REPEAT = 'PLAYLIST_LOOP_STATE_';
  var repeat = { key: null, video: null, state: REPEAT + 'NONE', states: [] };

  function repeatStep(step) {
    var states = repeat.states;
    for (var i = 0; i < states.length; i++) {
      if (states[i].state === repeat.state) return states[(i + step + states.length) % states.length];
    }
    return states[0];
  }

  // Shuffle leaves the list as it is, and picks the next song from it: one that hasn't played yet, until all have.
  var mix = { list: null, on: false, past: [], next: null, isOurs: false };

  function playingId() {
    if (behind && !isWatching()) return behind.id;
    // A list can be opened without naming a song.
    return (/[?&]v=([^&]*)/.exec(window.location.hash) || [])[1] ||
      (/^#\/watch\?/.test(window.location.hash) && answeredFor) || undefined;
  }

  // A song and its video are the same one here.
  function queued(id) {
    return id && queue.filter(function (item) { return item.id === id || item.otherId === id; })[0];
  }

  function noteSong() {
    if (mix.list !== queueId) mix = { list: queueId, on: false, past: [], next: null, isOurs: mix.isOurs };
    var now = queued(playingId());
    var past = mix.past;
    if (!now || now.id === past[past.length - 1]) return;
    // Back to the previous one, or on to another.
    if (now.id === past[past.length - 2]) past.pop();
    else past.push(now.id);
    mix.next = null;
  }
  setInterval(noteSong, 500);

  function mixed(isNext) {
    noteSong();
    if (!mix.on || !mix.isOurs) return null;
    var now = queued(playingId());
    var item;
    if (isNext) {
      item = queued(mix.next);
      if (!item) {
        var others = queue.filter(function (one) { return one.command && one !== now; });
        var left = others.filter(function (one) { return mix.past.indexOf(one.id) < 0; });
        if (!left.length) {
          mix.past = mix.past.slice(-1);
          left = others;
        }
        item = left[Math.floor(Math.random() * left.length)];
        mix.next = item && item.id;
      }
    } else {
      item = queued(mix.past[mix.past.length - 2]);
    }
    if (!item) return null;
    var version = item.versions && item.versions[wantedVersion()];
    var command = (version && version.command) || item.command;
    return command && { autoplayEndpointRenderer: { endpoint: command } };
  }

  // What YouTube plays next, asked when it's needed as you may turn Shuffle on later.
  function addShuffle(watch) {
    var auto = watch.autoplay && watch.autoplay.autoplay;
    ((auto && auto.sets) || []).forEach(function (set) {
      if (set.mode !== 'NORMAL' && set.mode !== 'LOOP') return;
      ['autoplayVideoRenderer', 'nextVideoRenderer', 'previousVideoRenderer'].forEach(function (name, i) {
        var first = set[name];
        Object.defineProperty(set, name, {
          configurable: true,
          enumerable: true,
          get: function () {
            var other = mixed(i < 2);
            if (!other) return first;
            // What YouTube stores is its own choice, not this one.
            Object.defineProperty(other, 'toJSON', { value: function () { return first; } });
            return other;
          },
          set: function (value) { first = value; }
        });
      });
    });
  }

  var movedLabels = {};
  var shuffleIsOn = false;

  function transportButton(type, from, command) {
    var label = from.text && (from.text.simpleText || (from.text.runs && from.text.runs[0].text));
    movedLabels[type] = label || type;
    return {
      type: type,
      button: {
        buttonRenderer: {
          icon: from.icon,
          text: from.text,
          accessibilityData: { accessibilityData: { label: movedLabels[type] } },
          trackingParams: from.trackingParams,
          command: command
        }
      }
    };
  }

  function repeatStates(loop) {
    return ((loop && loop.states) || []).map(function (one) { return one.playlistLoopButtonStateRenderer; })
      .filter(function (one) { return one && one.button && one.button.buttonRenderer && one.button.buttonRenderer.command; });
  }

  // Puts Shuffle and Repeat on each side of Previous and Next, instead of over the queue.
  // With radios, mixes and charts, YouTube has only Repeat, in the player's settings.
  function moveButtons(watch, reply) {
    var controls = reply.transportControls && reply.transportControls.transportControlsRenderer;
    var list = watch.pivot && watch.pivot.sectionListRenderer;
    var shelf = list && list.contents && list.contents[0] && list.contents[0].shelfRenderer;
    var header = (shelf && shelf.headerRenderer && shelf.headerRenderer.shelfHeaderRenderer) || {};
    if (!controls) return;
    var video = reply.currentVideoEndpoint && reply.currentVideoEndpoint.watchEndpoint &&
      reply.currentVideoEndpoint.watchEndpoint.videoId;
    var shuffle = null;
    var shuffleCommand = null;
    var loop = null;
    var buttons = (header.buttons || []).filter(function (entry) {
      var button = entry.buttonRenderer;
      if (!shuffle && button && button.icon && /SHUFFLE/.test(button.icon.iconType)) {
        shuffleCommand = button.command || button.navigationEndpoint || button.serviceEndpoint;
        if (shuffleCommand) shuffle = button;
        return !shuffleCommand;
      }
      if (loop || repeatStates(entry.playlistLoopButtonRenderer).length < 2) return true;
      loop = entry.playlistLoopButtonRenderer;
      return false;
    });
    if (header.buttons) header.buttons = buttons;
    // The same one in the player's settings would show another state.
    controls.settingActions = (controls.settingActions || []).filter(function (one) {
      var same = one.button && one.button.playlistLoopButtonRenderer;
      if (repeatStates(same).length < 2) return true;
      loop = loop || same;
      return false;
    });

    // YouTube's own Shuffle puts the list in another order, and an album loses its track
    // numbers. Here it's only on or off, and the list stays as it is. Only a list that
    // YouTube has shuffled already needs YouTube to turn it off.
    shuffleIsOn = !!shuffle && !!shuffle.isSelected;
    mix.isOurs = !shuffleIsOn;
    if (mix.isOurs) {
      if (queue.length > 2) addShuffle(watch);
      shuffle = shuffle || (queue.length > 2 ? { text: { simpleText: TEXT.shuffle }, icon: { iconType: 'SHUFFLE' } } : null);
      // Nothing for YouTube to do: see pressShuffle.
      shuffleCommand = { commandExecutorCommand: { commands: [] } };
    }
    if (shuffle) {
      controls.promotedActions = (controls.promotedActions || []).concat(transportButton('SHUFFLE', shuffle, shuffleCommand));
    }
    if (loop) {
      var states = repeatStates(loop);
      // YouTube forgets it with another list, and Repeat song with another song.
      if (repeat.key !== loop.playlistLoopStateEntityKey || (repeat.video !== video && repeat.state === REPEAT + 'ONE')) {
        repeat.state = loop.currentState || REPEAT + 'NONE';
      }
      repeat.key = loop.playlistLoopStateEntityKey;
      repeat.video = video;
      repeat.states = states;
      // The state has changed by the time YouTube runs this: see pressRepeat.
      var steps = {};
      Object.defineProperty(steps, 'commands', {
        enumerable: true,
        get: function () { return [repeatStep(-1).button.buttonRenderer.command]; }
      });
      controls.engagementActions = [transportButton('REPEAT', states[0].button.buttonRenderer, { commandExecutorCommand: steps })]
        .concat(controls.engagementActions || []);
    }
    addListButton(reply, controls);
    document.documentElement.classList[buttons.length ? 'remove' : 'add']('no-queue-buttons');
  }

  // Hides the list, so the cover has the screen to itself, or brings it back. It comes after
  // Repeat, and only where there is a cover: with a video, YouTube finds no button in it.
  var listIsHidden = false;
  try {
    listIsHidden = localStorage.getItem('listHidden') === '1';
  } catch (e) { /* the list is there */ }

  function addListButton(reply, controls) {
    var to = (reply.currentVideoEndpoint || {}).watchEndpoint || {};
    var canShowLyrics = hasLyrics(reply);
    if (canShowLyrics) lyricsFor = to.videoId;
    noteWords(to.videoId, canShowLyrics);
    var button = transportButton('LIST', { text: { simpleText: TEXT.list }, icon: { iconType: 'QUEUE_MUSIC' } }, { commandExecutorCommand: { commands: [] } });
    var without = controls.engagementActions || [];
    var at = without.length && without[0].type === 'REPEAT' ? 1 : 0;
    var all = without.slice(0, at).concat(button, without.slice(at));
    // Two lists, as YouTube keeps the buttons it drew from the same one. It asks again when
    // it learns what it plays, and when the cover comes or goes.
    Object.defineProperty(controls, 'engagementActions', {
      configurable: true,
      enumerable: true,
      get: function () {
        var type = typeOf(to.videoId) || musicType(to);
        // Without that menu there's no telling when they're turned off. See data-gone.
        if (lyricsAreOn && canShowLyrics && Object.keys(menus[to.videoId] || {}).length) return without;
        return AUDIO_ONLY.test(type) || (modeNow() === 'AUDIO' && isVideoVersion(to.videoId)) ? all : without;
      },
      set: function (value) { all = without = value; }
    });
  }

  function pressList() {
    listIsHidden = !listIsHidden;
    try {
      localStorage.setItem('listHidden', listIsHidden ? '1' : '0');
    } catch (e) { /* only until the app closes */ }
    showQueue();
  }

  // Marks them for the styles below, which put them there. They stay where YouTube
  // draws them if there's no room.
  function hasList() {
    return isShown(document.querySelector('ytlr-audio-player-overlay')) && !isShown(document.querySelector('ytlr-lyrics-container'));
  }

  // They can also be turned on or off in a way this doesn't know.
  var lyricsGoneAt = 0;
  var lyricsSeen = null;

  function noteLyrics() {
    if (isShown(document.querySelector('ytlr-lyrics-container'))) {
      lyricsAreOn = true;
      lyricsGoneAt = 0;
      lyricsSeen = playingId();
    } else if (lyricsAreOn && hasList() && lyricsFor === playingId() && !opening && Date.now() - openedAt > 2500) {
      lyricsGoneAt = lyricsGoneAt || Date.now();
      if (Date.now() - lyricsGoneAt > (lyricsSeen === lyricsFor ? 200 : 3000)) lyricsAreOn = false;
    } else lyricsGoneAt = 0;
  }

  // YouTube still has the button in its row, and goes to it. This goes on to the next one.
  window.addEventListener('keydown', function (event) {
    if (pressing || (event.keyCode !== LEFT && event.keyCode !== RIGHT)) return;
    var code = event.keyCode;
    setTimeout(function () {
      var gone = document.querySelector('[data-gone=yes]');
      if (!gone || !(gone.classList.contains('zylon-focus') || gone.querySelector('.zylon-focus'))) return;
      pressing = true;
      press(code);
      pressing = false;
    }, 0);
  }, true);

  function markButtons() {
    var box = document.querySelector('ytlr-player-actions-container');
    if (!box || !box.offsetWidth) return;
    var root = document.documentElement.classList;
    var rem = window.innerWidth / 80;
    var isRtl = document.body.dir === 'rtl';
    var edges = box.getBoundingClientRect();
    var labels = box.querySelectorAll('[idomkey^="item-"] yt-button-container');
    var old = box.querySelectorAll('[data-button], [data-moved-from]');
    var found = {};
    var fits = {};
    for (var i = 0; i < labels.length; i++) {
      var label = labels[i].getAttribute('aria-label');
      if (!label || (label !== movedLabels.SHUFFLE && label !== movedLabels.REPEAT && label !== movedLabels.LIST)) continue;
      var button = labels[i];
      while (!/^item-/.test(button.getAttribute('idomkey') || '')) button = button.parentElement;
      if (label === movedLabels.LIST) {
        found.list = button;
        continue;
      }
      var isShuffle = label === movedLabels.SHUFFLE;
      var name = isShuffle ? 'shuffle' : 'repeat';
      found[name] = button;
      var beside = isShuffle ? button.previousElementSibling : button.nextElementSibling;
      var other = beside && beside.lastElementChild ? beside.getBoundingClientRect() : null;
      var end = other && (isShuffle !== isRtl ? other.right - edges.left : edges.right - other.left);
      fits[name] = !other || end <= 26 * rem;
    }
    for (i = 0; i < old.length; i++) {
      if (old[i] === found.shuffle || old[i] === found.repeat || old[i] === found.list || (fits.repeat && old[i] === found.repeat.parentNode)) continue;
      ['data-button', 'data-moved', 'data-moved-from', 'data-on', 'data-gone'].forEach(function (name) { old[i].removeAttribute(name); });
    }
    if (!root.contains('queue-focus') && !root.contains('is-silent')) root.remove('has-old-icon');
    noteLyrics();
    var noList = !change && !soon && !startedAt && !hasList();
    Object.keys(found).forEach(function (name) {
      var button = found[name];
      if (button.getAttribute('data-button') !== name) button.setAttribute('data-button', name);
      if (name === 'list' && (button.getAttribute('data-gone') === 'yes') !== noList) button.setAttribute('data-gone', noList ? 'yes' : '');
      if (!fits[name]) button.removeAttribute('data-moved');
      else if (button.getAttribute('data-moved') !== name) button.setAttribute('data-moved', name);
      if (name === 'repeat' && fits[name]) button.parentNode.setAttribute('data-moved-from', '');
      var on = name === 'list' ? (listIsHidden ? '' : 'yes') : name === 'shuffle' ? ((mix.isOurs ? mix.on : shuffleIsOn) ? 'yes' : '') :
        repeat.state === REPEAT + 'ONE' ? 'one' : repeat.state === REPEAT + 'ALL' ? 'yes' : '';
      if ((button.getAttribute('data-on') || '') !== on) button.setAttribute('data-on', on);
    });
  }
  setInterval(markButtons, 300);

  // YouTube turns a click into OK as well, so that one is ignored.
  var clickedAt = 0;
  window.addEventListener('mousedown', function () { clickedAt = Date.now(); }, true);

  function isOK(event) {
    return event.keyCode === 13 && !event.repeat && Date.now() - clickedAt > 800;
  }

  function pressRepeat() {
    var next = repeatStep(1);
    if (next) repeat.state = next.state;
  }

  function pressShuffle() {
    if (!mix.isOurs) return;
    mix.on = !mix.on;
    mix.next = null;
  }

  function pressMoved(isPressed) {
    var button = document.querySelectorAll('[data-button]');
    for (var i = 0; i < button.length; i++) {
      if (isPressed(button[i])) ({ repeat: pressRepeat, shuffle: pressShuffle, list: pressList })[button[i].getAttribute('data-button')]();
    }
    setTimeout(markButtons, 0);
  }
  window.addEventListener('keydown', function (event) {
    pressMoved(function (button) { return isOK(event) && button.classList.contains('zylon-focus'); });
  }, true);
  window.addEventListener('mousedown', function (event) {
    pressMoved(function (button) { return button.contains(event.target); });
  }, true);

  // Whether you last chose songs with or without video: AUDIO or VIDEO. YouTube forgets
  // that when the app closes, and after a song that has no video.
  var lastVersion = null;

  function savedMode() {
    try {
      return localStorage.getItem('songMode');
    } catch (e) {
      return null;
    }
  }

  function isSeamless() {
    return chosenSeamless() === '1' && !ALBUM.test(queueId);
  }

  function wantedVersion() {
    return isSeamless() ? 'VIDEO' : savedMode();
  }

  // Whether the cover is over a music video that plays.
  function isCovered() {
    var versions = isCoverable(playingId()) && versionsOf(playingId());
    return !!versions && versions.VIDEO.id === playingId() && isShown(document.querySelector('ytlr-audio-player-overlay'));
  }

  // Turning video off puts the cover over a music video, as loading the other version would
  // stop the music. The next songs come without video.
  function isCoverable(id) {
    return isSeamless() || isVideoVersion(id);
  }

  function coverInstead(watch, reply) {
    var id = reply.currentVideoEndpoint && reply.currentVideoEndpoint.watchEndpoint &&
      reply.currentVideoEndpoint.watchEndpoint.videoId;
    var controls = reply.transportControls && reply.transportControls.transportControlsRenderer;
    if (!id || !controls) return;
    var versions = versionsOf(id);
    var isVideo = !!versions && versions.VIDEO.id === id;
    if (versions) buttonsIn(reply).forEach(function (one) {
      if (one.type === AV_TOGGLE && one.button && one.button.buttonRenderer) noteFace(isVideo ? 'VIDEO' : 'AUDIO', one.button.buttonRenderer);
    });
    // The player may not have said yet what this is. The button then finds out when it's pressed.
    var isUnknown = !versions && !typeOf(id) && !musicType(reply.currentVideoEndpoint.watchEndpoint) &&
      !!answers[id] && (!!answers[id].other || answers[id].isMusic);
    if (!isVideo && !isUnknown) return;
    var hasButton = false;
    buttonsIn(reply).forEach(function (one) {
      if (one.type !== AV_TOGGLE) return;
      var button = one.button && one.button.buttonRenderer;
      if (button) ['text', 'icon'].forEach(function (name) { showFace(button, name); });
      hasButton = coverCommands(one, id) || hasButton;
    });
    // YouTube has none for a video without a song, but it can be covered all the same.
    if (!hasButton && isVideo) {
      controls.promotedActions = [videoButton(id)].concat((controls.promotedActions || []).filter(function (one) { return one.type !== AV_TOGGLE; }));
    }
    var hasIt = (controls.settingActions || []).some(function (one) { return one.type === MUSIC_DISPLAY; });
    // Without a button, YouTube doesn't draw it.
    if (!hasIt) controls.settingActions = (controls.settingActions || []).concat({ type: MUSIC_DISPLAY });
  }

  // The next songs start with the right version, and so do the ones you choose, so
  // nothing is loaded twice.
  function versionsInstead(watch) {
    var auto = watch.autoplay && watch.autoplay.autoplay;
    ((auto && auto.sets) || []).forEach(function (set) {
      ['autoplayVideoRenderer', 'nextVideoRenderer', 'previousVideoRenderer'].forEach(function (name) {
        var next = set[name] && set[name].autoplayEndpointRenderer;
        var to = next && next.endpoint && next.endpoint.watchEndpoint;
        var both = to && versionsOf(to.videoId);
        var wanted = both && both[wantedVersion()];
        if (wanted && wanted.id !== to.videoId) useVersion(to, wanted);
      });
    });
    var list = watch.pivot && watch.pivot.sectionListRenderer;
    var shelf = list && list.contents && list.contents[0] && list.contents[0].shelfRenderer;
    var row = shelf && shelf.content && shelf.content.horizontalListRenderer;
    if (row && row.items) row.items = versionItems(row.items);
  }

  function versionItems(items) {
    var mode = wantedVersion();
    if (mode !== 'AUDIO' && mode !== 'VIDEO') return items;
    return items.map(function (item) {
      var both = item.playlistPanelVideoWrapperRenderer;
      var other = both && both.counterpart && both.counterpart[0] && both.counterpart[0].counterpartRenderer;
      if (!other) return item;
      var audio = AUDIO_ONLY.test(song(other).type) ? other : AUDIO_ONLY.test(song(both.primaryRenderer).type) ? both.primaryRenderer : null;
      if (!audio) return item;
      return mode === 'AUDIO' ? audio : audio === other ? both.primaryRenderer : other;
    });
  }

  var AV_TOGGLE = 'TRANSPORT_CONTROLS_BUTTON_TYPE_AV_TOGGLE';
  var MUSIC_DISPLAY = 'TRANSPORT_CONTROLS_BUTTON_TYPE_MUSIC_DISPLAY';
  // How YouTube draws its button for each version, as last seen.
  var faces = { AUDIO: { text: { simpleText: 'Video' }, icon: { iconType: 'VIDEO_YOUTUBE' } }, VIDEO: { text: { simpleText: 'Audio' }, icon: { iconType: 'AUDIOTRACK' } } };
  try {
    var seenFaces = JSON.parse(localStorage.getItem('videoButton'));
    if (seenFaces && seenFaces.AUDIO && seenFaces.VIDEO) faces = seenFaces;
  } catch (e) { /* until YouTube's own is there */ }

  function noteFace(version, button) {
    if (!button.text || !button.icon || stringify([button.text, button.icon]) === stringify([faces[version].text, faces[version].icon])) return;
    faces[version] = { text: button.text, icon: button.icon };
    try {
      localStorage.setItem('videoButton', stringify(faces));
    } catch (e) { /* only until the app closes */ }
  }

  function showFace(button, name) {
    var own = button[name];
    Object.defineProperty(button, name, {
      configurable: true,
      enumerable: true,
      get: function () { return isCovered() ? faces.AUDIO[name] : own; },
      set: function (value) { own = value; }
    });
  }

  // With Premium, YouTube has a menu instead of a button: the song, its lyrics or the video.
  function modeLinks(reply) {
    var links = {};
    buttonsIn(reply).forEach(function (one) {
      var list = one.type === MUSIC_DISPLAY && one.button && findWith(one.button, 'overlayPanelItemListRenderer');
      ((list && list.overlayPanelItemListRenderer.items) || []).forEach(function (item) {
        var link = item.compactLinkRenderer;
        if (link && /^(audio|lyrics|video)$/.test(link.displayId)) links[link.displayId] = link;
      });
    });
    return links;
  }

  // Lyrics stay on for the next songs, also those without.
  var lyricsAreOn = false;
  var lyricsFor = null;
  // Which songs have them, from YouTube's answers.
  var withLyrics = {};
  var withCount = 0;

  function noteWords(id, has) {
    if (!id) return;
    if (!withLyrics.hasOwnProperty(id) && ++withCount > 300) withLyrics = {}, withCount = 1;
    withLyrics[id] = has;
  }

  // YouTube shows a song's cover for a second before its lyrics come, also when it has them.
  var startTimer = window.setTimeout;
  window.setTimeout = function (done, time) {
    if (time === 1000 && typeof done === 'function' && /\.lyricsMode\s*&&/.test(done)) arguments[1] = 0;
    return startTimer.apply(window, arguments);
  };

  function hasLyrics(reply) {
    var watch = reply.contents && reply.contents.singleColumnWatchNextResults;
    var about = findWith(watch && watch.results, 'timedLyricLines');
    return !!about && !!about.timedLyricLines && about.timedLyricLines.length > 0;
  }

  var menus = {};

  // Each choice does what YouTube has it do, but a video that plays already is only covered
  // or shown, and doesn't start again.
  function menuInstead(reply) {
    var to = (reply.currentVideoEndpoint || {}).watchEndpoint || {};
    var links = modeLinks(reply);
    menus = {};
    menus[to.videoId] = links;
    Object.keys(links).forEach(function (name) {
      var link = links[name];
      var key = ['serviceEndpoint', 'navigationEndpoint', 'command'].filter(function (one) { return link[one]; })[0];
      if (!key) return;
      var own = link[key];
      var commands = own.commandExecutorCommand ? own.commandExecutorCommand.commands || [] : [own];
      var steps = {};
      Object.defineProperty(steps, 'commands', { enumerable: true, get: function () { return menuSteps(name, to.videoId, commands); } });
      link[key] = { clickTrackingParams: own.clickTrackingParams, commandExecutorCommand: steps };
    });
  }

  // YouTube copies these when it opens the menu, so they can't tell what you choose.
  function menuSteps(name, id, commands) {
    if (name === 'lyrics' || !isVideoVersion(id)) return commands;
    return commands.filter(function (one) { return !otherSong(one, id); })
      .concat({ signalAction: { signal: 'LYRICS_OFF' } }, { signalAction: { signal: (name === 'video' ? 'VIDEO' : 'AUDIO') + '_MODE' } });
  }

  function titleOf(link) {
    var title = link.title || {};
    return title.simpleText || (title.runs || []).map(function (run) { return run.text; }).join('');
  }

  // What you press in the menu.
  function noteChoice() {
    var link = modeMenu();
    var id = playingId();
    if (!link || !menus[id]) return;
    // There's an icon before it, and there can be a second line, which can have the others in it.
    var name = Object.keys(menus[id]).map(function (one) {
      var title = titleOf(menus[id][one]);
      return { name: one, at: title ? link.textContent.indexOf(title) : -1, length: title.length };
    }).filter(function (one) {
      return one.at >= 0;
    }).sort(function (a, b) {
      return a.at - b.at || b.length - a.length;
    }).map(function (one) { return one.name; })[0];
    if (!name) return;
    var mode = name === 'video' ? 'VIDEO' : 'AUDIO';
    asked = { mode: mode, at: Date.now() };
    lyricsAreOn = name === 'lyrics';
    lyricsGoneAt = 0;
    saveMode(mode);
    hurry();
    if (name === 'lyrics' || !isVideoVersion(id)) return;
    if (!change) picture = null;
    // YouTube closes its menu when it loads something, and this doesn't load anything.
    setTimeout(closeMenu, 400);
  }
  window.addEventListener('keydown', function (event) { if (!pressing && isOK(event)) noteChoice(); }, true);
  window.addEventListener('mousedown', noteChoice, true);

  function modeMenu() {
    if (!/^#\/watch/.test(window.location.hash)) return null;
    var link = document.querySelector('ytlr-compact-link-renderer.zylon-focus, ytlr-compact-link-renderer .zylon-focus');
    while (link && link.nodeName !== 'YTLR-COMPACT-LINK-RENDERER') link = link.parentElement;
    return link;
  }

  // The lyrics come with the song, so it's made ready while you choose.
  function readyMenu() {
    var id = playingId();
    var both = isVideoVersion(id) && modeMenu() && versionsOf(id);
    var player = document.getElementById('ytlr-player__player-container-player');
    if (both && !both.isAlone && player && player.preloadVideoByPlayerVars) makeReady(player, both.AUDIO);
  }

  function closeMenu() {
    if (!modeMenu()) return;
    pressing = true;
    press(BACK[0]);
    pressing = false;
  }

  function videoButton(id) {
    var made = transportButton(AV_TOGGLE, faces.VIDEO, { commandExecutorCommand: coverSteps(id) });
    ['text', 'icon'].forEach(function (name) { showFace(made.button.buttonRenderer, name); });
    return made;
  }

  // Shows or hides the cover, whichever it is when you press.
  // What was just asked for. YouTube draws the buttons before the cover has come or gone.
  var asked = { mode: null, at: 0 };

  function modeNow() {
    return Date.now() - asked.at < 1500 ? asked.mode : savedMode();
  }

  function coverSteps(id, own) {
    var steps = {};
    Object.defineProperty(steps, 'commands', {
      enumerable: true,
      get: function () {
        // A song after all: YouTube's button loads its video.
        if (own && !isVideoVersion(id) && (typeOf(id) || isShown(document.querySelector('ytlr-audio-player-overlay')))) return [own];
        // The song doesn't change, so no picture is needed.
        if (!change) picture = null;
        asked = { mode: isCovered() ? 'VIDEO' : 'AUDIO', at: Date.now() };
        return [{ signalAction: { signal: asked.mode + '_MODE' } }];
      }
    });
    return steps;
  }

  function coverCommands(part, id) {
    if (!part || typeof part !== 'object') return false;
    if (part.watchEndpoint && part.watchEndpoint.videoId && part.watchEndpoint.videoId !== id) {
      var own = { watchEndpoint: part.watchEndpoint };
      delete part.watchEndpoint;
      part.commandExecutorCommand = coverSteps(id, own);
      return true;
    }
    return Object.keys(part).filter(function (key) { return coverCommands(part[key], id); }).length > 0;
  }

  // YouTube moves the focus to Pause when the cover appears. This puts it back on the
  // button you pressed.
  var staysAt = null;

  window.addEventListener('keydown', function (event) {
    if (pressing || !event.keyCode) return;
    var place = isOK(event) && isCoverable(playingId()) && !isCovered() ? placeInRow() : null;
    staysAt = place === null ? null : { place: place, at: Date.now() };
  }, true);

  function stayAt() {
    if (Date.now() - staysAt.at > 2500 || change) {
      staysAt = null;
    } else if (isCovered() && placeInRow() !== null && placeInRow() !== staysAt.place) {
      goBackTo(staysAt);
    }
  }

  // Remembers your choice, after a press. The cover also goes away when the queue ends.
  var pressedAt = 0;
  window.addEventListener('keydown', function (event) { if (!pressing && isOK(event)) pressedAt = Date.now(); }, true);
  window.addEventListener('mousedown', function () { pressedAt = Date.now(); }, true);
  var wasCovered = null;

  function noteCover() {
    drawOwnCover();
    if (staysAt) stayAt();
    var id = playingId();
    var versions = /^#\/watch/.test(window.location.hash) && isCoverable(id) && versionsOf(id);
    var player = document.getElementById('ytlr-player__player-container-player');
    var state = player && player.getPlayerState && player.getPlayerState();
    if (!versions || versions.VIDEO.id !== id || change || (state !== 1 && state !== 2)) {
      wasCovered = null;
      return;
    }
    var isOn = isCovered();
    if (wasCovered !== null && wasCovered !== isOn && Date.now() - pressedAt < 3000) saveMode(isOn ? 'AUDIO' : 'VIDEO');
    wasCovered = isOn;
  }
  setInterval(noteCover, 300);

  // Looks more often for a moment after you press something or a song opens, so the list
  // and the cover are there as soon as YouTube is.
  var hurryUntil = 0;
  var hurryTimer = null;

  function hurry() {
    hurryUntil = Date.now() + 2500;
    pageChanged = true;
    if (hurryTimer) return;
    pageWatcher.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] });
    hurryTimer = setInterval(lookNow, 50);
  }

  // Only looks when there's something new to see. The slower timers look anyway.
  var pageChanged = true;
  var pageWatcher = new MutationObserver(function () { pageChanged = true; });

  function lookNow() {
    var from = performance.now();
    lookAround();
    noteWork(from);
  }

  function lookAround() {
    if (Date.now() > hurryUntil || !/^#\/watch/.test(window.location.hash)) {
      clearInterval(hurryTimer);
      hurryTimer = null;
      pageWatcher.disconnect();
      return;
    }
    if (!pageChanged) return;
    try {
      noteCover();
      if (!change) showQueue();
      showInfo();
      markButtons();
      readyMenu();
    } catch (e) {
      // The slower timers go on.
      lastError = e && e.message;
    }
    // What this changed itself doesn't count.
    pageWatcher.takeRecords();
    pageChanged = false;
  }
  window.addEventListener('keydown', function (event) { if (!pressing && isOK(event)) hurry(); }, true);
  window.addEventListener('mousedown', hurry, true);
  window.addEventListener('hashchange', hurry);

  // The song's own cover, as the video's is only a frame of it. It's large, as YouTube's
  // can be a small one: for a song, that's replaced once the large one is there.
  var drawnCover = null;
  var drawnList = null;
  var coverRules = document.createElement('style');
  coverRules.id = 'own-cover';

  function drawOwnCover() {
    var isOn = isCovered();
    var root = document.documentElement.classList;
    root[isOn ? 'add' : 'remove']('is-covered');
    var id = isOn || isShown(document.querySelector('ytlr-audio-player-overlay')) ? playingId() : null;
    var picture = id ? smallCover(id) : null;
    if (!picture || picture === drawnCover) return;
    drawnCover = picture;
    // The songs of an album have the same cover, so that one stays.
    var stays = ALBUM.test(shownList()) && shownList() === drawnList;
    drawnList = shownList();
    if (!stays) coverRules.textContent = '';
    var draw = function (url) {
      if (picture !== drawnCover) return;
      coverRules.textContent = 'html ytlr-audio-player-overlay ytlr-thumbnail-details { background: #222 ' + coverStyle(url) + ' !important; opacity: 1 !important }';
      if (!coverRules.parentNode) document.head.appendChild(coverRules);
    };
    // The one from the list is there already.
    if (isOn && !coverRules.textContent) draw(picture);
    loadCover(id, draw);
  }

  // The cover only fades in when you turn the video off. A song that opens never shows any
  // of its video first.
  var switchTimer = null;

  function noteSwitch(event) {
    if (pressing || (event.type === 'keydown' && !isOK(event))) return;
    var id = playingId();
    if (!id || change || startedAt || !isCoverable(id) || !versionsOf(id) || isCovered()) return;
    document.documentElement.classList.add('is-switching');
    clearTimeout(switchTimer);
    switchTimer = setTimeout(endSwitch, 1500);
  }

  function endSwitch() {
    document.documentElement.classList.remove('is-switching');
  }
  window.addEventListener('keydown', noteSwitch, true);
  window.addEventListener('mousedown', noteSwitch, true);
  window.addEventListener('hashchange', endSwitch);

  // YouTube shows its coloured background only 2 seconds after the cover. This is the same one.
  function noteBackground(reply, text) {
    var about = text.indexOf('"blurredBackgroundThumbnail"') < 0 ? null : findWith(reply, 'blurredBackgroundThumbnail');
    var pictures = about && about.blurredBackgroundThumbnail && about.blurredBackgroundThumbnail.thumbnails;
    var colour = about && about.darkColorPalette && about.darkColorPalette.raisedBackground;
    var rules = '';
    if (pictures && pictures.length && typeof colour === 'number') {
      // Darker than YouTube's, as the text on it is white.
      var tint = 'rgba(' + [colour >> 16 & 255, colour >> 8 & 255, colour & 255].map(function (part) { return Math.round(part * 0.5); }).join() + ', .68)';
      var small = pictures.filter(function (one) { return one.width >= 80; })[0] || pictures[0];
      rules = '.is-covered ytlr-audio-player-overlay > div:first-child { background-image: linear-gradient(' + tint + ', ' + tint +
        '), url("' + String(small.url).replace(/^\/\//, 'https://').replace(/["\\]/g, '') + '") !important; background-size: 100% !important }';
    }
    if (overlayStyle.textContent !== rules) overlayStyle.textContent = rules;
    if (!overlayStyle.parentNode) document.documentElement.appendChild(overlayStyle);
  }
  var overlayStyle = document.createElement('style');

  function findWith(part, name) {
    if (!part || typeof part !== 'object') return null;
    if (part[name]) return part;
    var found = null;
    Object.keys(part).some(function (key) { return (found = findWith(part[key], name)); });
    return found;
  }

  // Not the cover of the song before, on the page of the next one.
  window.addEventListener('hashchange', function () {
    if (isWatching()) drawOwnCover();
  });

  // Not every song has the largest one; YouTube then sends a tiny grey picture.
  // The last ones stay here, so they're there at once: the one you're on is most likely next.
  var largeCovers = [];

  function loadCover(id, done) {
    var art = artOf(id);
    var key = art || coverId(id);
    var had = largeCovers.filter(function (one) { return one.key === key; })[0];
    if (had) return done(had.image.src);
    var urls = (art ? [sized(art, 720), sized(art, 544)] : []).concat(['hq720', 'maxresdefault', 'sddefault', 'hqdefault'].map(function (size) {
      return 'https://i.ytimg.com/vi/' + coverId(id) + '/' + size + '.jpg';
    }));
    var image = new Image();
    var next = function () {
      if (urls.length) image.src = urls.shift();
    };
    image.onload = function () {
      if (!(image.naturalWidth > 200)) return next();
      largeCovers = largeCovers.concat({ key: key, image: image }).slice(-12);
      done(image.src);
    };
    image.onerror = next;
    next();
  }

  function saveMode(mode) {
    try {
      localStorage.setItem('songMode', mode);
    } catch (e) { /* only until the app closes */ }
  }

  // YouTube says itself which version it wants for the songs of an album or playlist, but
  // forgets that when the app closes. Then you'd get videos first.
  function askForVersion(body) {
    var mode = chosenSeamless() === '1' && !ALBUM.test(body.browseId.slice(2)) ? 'VIDEO' : savedMode();
    if (mode !== 'AUDIO' && mode !== 'VIDEO') return;
    var about = body.browseRequestSupportedMetadata = body.browseRequestSupportedMetadata || {};
    about.musicBrowseRequestMetadata = about.musicBrowseRequestMetadata || {};
    about.musicBrowseRequestMetadata.musicPlaybackMode = 'MUSIC_PLAY_BACK_MODE_' + mode;
  }

  // A list opened without a song plays the one in the reply, so that can still be the
  // version you chose.
  var openedList = null;

  function startWithVersion(reply) {
    var to = reply.currentVideoEndpoint && reply.currentVideoEndpoint.watchEndpoint;
    if (!to || !openedList || to.playlistId !== openedList) return;
    openedList = null;
    var versions = versionsOf(to.videoId);
    var wanted = versions && versions[wantedVersion()];
    if (!wanted || wanted.id === to.videoId) return;
    var before = to.videoId;
    useVersion(to, wanted);
    // The button switches to the other one, which is now this one.
    var controls = reply.transportControls && reply.transportControls.transportControlsRenderer;
    ((controls && controls.promotedActions) || []).forEach(function (one) {
      if (one.type === AV_TOGGLE) swapVideo(one, wanted.id, before);
    });
  }

  function useVersion(to, version) {
    var own = version.command && version.command.watchEndpoint;
    to.videoId = version.id;
    ['watchEndpointMusicSupportedConfigs', 'watchEndpointSupportedOnesieConfig', 'playerParams', 'playlistSetVideoId'].forEach(function (name) {
      if (own && own[name]) to[name] = own[name];
      else delete to[name];
    });
  }

  function swapVideo(part, from, to) {
    if (!part || typeof part !== 'object') return;
    if (part.watchEndpoint && part.watchEndpoint.videoId === from) part.watchEndpoint.videoId = to;
    Object.keys(part).forEach(function (key) { swapVideo(part[key], from, to); });
  }

  // Until YouTube has said which versions there are, a song can start with its video.
  // It isn't shown if you listen without.
  var startedAt = 0;
  var openedAt = 0;
  var answeredFor = null;
  var answeredAt = 0;

  // The player is there as soon as you let go of OK. YouTube takes a while to get to it, and
  // until then it would show an empty screen.
  var opening = null;
  var pressedOn = null;

  function startOpening(item, id, tile) {
    if (opening) stopOpening();
    opening = { id: id || item.id, item: item, at: Date.now(), isHere: false, picture: tile && coverId(item.id) === item.id ? pictureIn(tile) : null };
    openedAt = opening.at;
    titleBefore = titleText();
    lyricsBefore = document.querySelector('ytlr-lyrics-container');
    noteComing();
    var root = document.documentElement.classList;
    root.add('is-opening');
    // An album's cover is in another place.
    if (lyricsToCome()) root.add('lyrics-come');
    else {
      if (ALBUM.test(shownList())) root.add('has-album');
      if (listIsHidden) {
        showBigInfo(true);
        root.add('big-cover');
      }
    }
    showStart(opening.id, versionsOf(opening.id));
    showInfo();
    followCover();
    opening.timer = setTimeout(goOnOpening, 450);
  }

  // The list takes a moment to draw, so that's for when YouTube's player has begun to load.
  function goOnOpening() {
    if (!opening || opening.goesOn) return;
    opening.goesOn = true;
    clearTimeout(opening.timer);
    showQueue();
    setTimeout(checkOpening, 50);
  }
  var loadedAt = 0;
  document.addEventListener('loadstart', function (event) {
    if (!event.target || event.target.nodeName !== 'VIDEO') return;
    loadedAt = Date.now();
    if (opening && opening.isHere) setTimeout(goOnOpening, 0);
  }, true);

  function pictureIn(tile) {
    var one = tile.querySelector('ytlr-thumbnail-details[style*="ytimg.com"], ytlr-thumbnail-details[style*="googleusercontent.com"]');
    return one && coverOn(one);
  }

  function checkOpening() {
    if (!opening) return;
    if (opening.isHere ? playerHasFocus() || Date.now() - opening.at > 2500 : Date.now() - opening.at > 1500) stopOpening();
    else setTimeout(checkOpening, 50);
  }

  function stopOpening() {
    var isHere = opening.isHere;
    opening = null;
    document.documentElement.classList.remove('is-opening');
    // Nothing was opened.
    if (!isHere) {
      openedAt = 0;
      coming = null;
      queueChanged = true;
    }
    showQueue();
    showInfo();
    lightPlayer();
  }

  // YouTube opens a song when you let go. Held down for longer, it opens a menu instead.
  window.addEventListener('keyup', function (event) {
    var one = pressedOn;
    if (pressing || event.keyCode !== 13) return;
    pressedOn = null;
    if (!canOpen(one) || one.tile !== focusedTile()) return;
    startOpening(one.item, null, one.tile);
    event.preventDefault();
    event.stopImmediatePropagation();
    // YouTube gets it after that's drawn.
    var isSent = false;
    var send = function () {
      if (isSent) return;
      isSent = true;
      pressing = true;
      sendKey('keyup', 13);
      pressing = false;
    };
    window.requestAnimationFrame(function () { setTimeout(send, 0); });
    setTimeout(send, 120);
  }, true);

  window.addEventListener('mouseup', function (event) {
    var one = pressedOn;
    pressedOn = null;
    if (event.button || !canOpen(one) || one.tile !== tileAt(event.target)) return;
    startOpening(one.item, null, one.tile);
  }, true);

  function canOpen(one) {
    return !!one && Date.now() - one.at < 400 && !isWatching() && savedMode() === 'AUDIO' && !!one.item.title && !!one.item.command &&
      !!one.item.command.watchEndpoint && !isSeen(one.item.id);
  }

  function focusedTile() {
    return document.querySelector('ytlr-tile-renderer.zylon-focus, ytlr-lockup-view-model.zylon-focus');
  }

  function tileAt(element) {
    while (element && !/^YTLR-(TILE-RENDERER|LOCKUP-VIEW-MODEL)$/.test(element.nodeName)) element = element.parentElement;
    return element;
  }

  window.addEventListener('keydown', function (event) {
    if (opening && !opening.isHere && BACK.indexOf(event.keyCode) >= 0) stopOpening();
  }, true);

  // What the player is about, or will be in a moment.
  function shownId() {
    return opening ? opening.id : playingId();
  }

  // With lyrics on, a song opens with room for them instead of with the list. Until they're
  // there, or YouTube's answer says that it has none.
  function lyricsToCome() {
    var id = shownId();
    if (!lyricsAreOn || !id || change || soon || !(opening || isWatching()) || Date.now() - openedAt > 6000) return false;
    if (withLyrics.hasOwnProperty(id) && !withLyrics[id]) return false;
    // YouTube first has those of the song before.
    var lyrics = document.querySelector('ytlr-lyrics-container');
    if (answeredFor !== id || !isShown(lyrics)) return true;
    // It then draws them again when the player has the song, and the cover after that.
    var age = Date.now() - answeredAt;
    return (age < 600 && lyrics === lyricsBefore) || (age < 1200 && (loadedAt < openedAt - 1500 ||
      !isShown(document.querySelector('ytlr-audio-player-overlay ytlr-thumbnail-details'))));
  }
  var lyricsBefore = null;

  function hideStart() {
    var id = playingId();
    var versions = versionsOf(id);
    // A list opened without naming a song: what's known is still about the one before.
    if (startedAt && !/[?&]v=/.test(window.location.hash) && answeredAt < startedAt) id = versions = undefined;
    var isOver = !startedAt || !/^#\/watch/.test(window.location.hash) || Date.now() - startedAt > 8000;
    var isReady = versions ? (isCovered() || versions.AUDIO.id === id) &&
      isShown(document.querySelector('ytlr-audio-player-overlay ytlr-thumbnail-details')) : !!id && answeredFor === id;
    var hides = !isOver && savedMode() === 'AUDIO' && !isReady;
    var waits = !isOver && savedMode() === 'AUDIO' && lyricsToCome();
    if (hides || waits) showStart(id, waits ? undefined : versions);
    var root = document.documentElement.classList;
    root[hides ? 'add' : 'remove']('is-starting');
    // YouTube's own is there.
    if (opening && opening.isHere && !hides && !waits) stopOpening();
    if (root.contains('lyrics-come') !== waits) showQueue();
    if (hides || waits) setTimeout(hideStart, 50);
    else startedAt = 0;
    lightPlayer();
    showInfo();
  }

  // The player without video is there from the start, with the song's picture until its
  // cover is known.
  var startBox = null;
  var startId = null;

  function showStart(id, versions) {
    if (!startBox) {
      startBox = document.createElement('div');
      startBox.id = 'start-cover';
    }
    if (!startBox.parentNode && document.body) document.body.appendChild(startBox);
    var opened = songsHere.concat(songsBefore).filter(function (one) { return one.id === id; })[0];
    var isSong = (opened && AUDIO_ONLY.test(opened.type)) || /^OLAK5uy_/.test((opening && opening.item.list) || '') || /[?&]list=OLAK5uy_/.test(window.location.hash);
    var picture = smallCover(id);
    // YouTube may have drawn the cover already.
    startBox.style.display = !versions && !isSong && !opening && !lyricsToCome() && isShown(document.querySelector('ytlr-audio-player-overlay ytlr-thumbnail-details')) ? 'none' : '';
    if (picture === startId) return;
    startId = picture;
    startBox.style.background = '';
    // The one on the page is there already.
    var under = opening && opening.picture ? ', ' + coverStyle(opening.picture) : '';
    var draw = function (url) {
      if (startId === picture) startBox.style.background = coverStyle(url) + under + ' #222';
    };
    if (!picture) return;
    draw(picture);
    loadCover(id, draw);
  }

  // YouTube's page doesn't allow innerHTML: it throws on a TV from webOS 22 on.
  function boxWith(id, names) {
    var box = document.createElement('div');
    box.id = id;
    names.forEach(function (name) { box.appendChild(document.createElement(name)); });
    return box;
  }

  // The title, bar and buttons too, where YouTube will draw its own.
  var startInfo = null;

  // YouTube's page still has the title of the song before for a moment.
  var titleBefore = '';

  function titleText() {
    var title = document.querySelector('ytlr-watch-metadata');
    return (title && title.textContent.trim()) || '';
  }

  function hasTitle(song) {
    var text = titleText();
    if (!text || !isShown(document.querySelector('ytlr-watch-metadata'))) return false;
    return text !== titleBefore || (!!song && text.indexOf(song.title) === 0) || (answeredFor === shownId() && Date.now() - answeredAt > 400);
  }

  function showInfo() {
    var root = document.documentElement.classList;
    var isOpening = Date.now() - openedAt < 8000 && (opening || (isWatching() && (root.contains('has-queue') || root.contains('lyrics-come')))) && !change && !soon;
    var id = shownId();
    var song = isOpening && (opening && opening.item) || isOpening && shownQueue().concat(songsHere, songsBefore).filter(function (one) { return one.title && (one.id === id || one.otherId === id); })[0];
    // Grey boxes, until YouTube has its answer. An album has its name there.
    var noTitle = !!song && !root.contains('has-album') && (!!opening || !hasTitle(song));
    var noButtons = isOpening && (!!opening || !isShown(document.querySelector('ytlr-player-actions-container')));
    if (root.contains('no-title') !== noTitle) root[noTitle ? 'add' : 'remove']('no-title');
    if (!noTitle && !noButtons) {
      if (startInfo && startInfo.parentNode) startInfo.parentNode.removeChild(startInfo);
      return;
    }
    if (!startInfo) {
      startInfo = boxWith('start-info', ['b', 'span', 's']);
      [6.8, 39.9, 44.6, 50, 55.3, 60, 93.2].forEach(function (at) {
        var button = startInfo.appendChild(document.createElement('i'));
        button.style.left = at + 'vw';
        if (at === 50) button.className = 'main';
      });
    }
    var texts = [(song && song.title) || '', (song && song.artist) || ''];
    [0, 1].forEach(function (i) {
      if (startInfo.children[i].textContent !== texts[i]) startInfo.children[i].textContent = texts[i];
    });
    var name = (noTitle ? 'title' : '') + (noButtons ? ' buttons' : '');
    if (startInfo.className !== name) startInfo.className = name;
    if (!startInfo.parentNode) document.body.appendChild(startInfo);
  }

  window.addEventListener('hashchange', noteStart);
  window.addEventListener('hashchange', showInfo);
  window.addEventListener('DOMContentLoaded', noteStart);

  function noteStart() {
    if (opening) {
      if (isWatching()) opening.isHere = true, opening.id = playingId() || opening.id;
      else stopOpening();
    }
    if (!/^#\/watch/.test(window.location.hash)) return;
    var wasStarting = startedAt;
    startedAt = openedAt = Date.now();
    if (!opening) {
      titleBefore = titleText();
      lyricsBefore = document.querySelector('ytlr-lyrics-container');
    }
    if (timing) timing.steps['Page opened'] = openedAt - timing.from;
    if (!wasStarting) hideStart();
  }

  function versionsOf(id) {
    if (!id) return undefined;
    for (var i = 0; i < queue.length; i++) {
      var both = queue[i].versions;
      if (both && (both.AUDIO.id === id || both.VIDEO.id === id)) return both;
    }
    return learned.hasOwnProperty(id) ? learned[id] : learnVersions(id);
  }

  function isVideoVersion(id) {
    var both = versionsOf(id);
    return !!both && both.VIDEO.id === id;
  }

  // Only YouTube Music's own lists come with both versions of a song. For other lists, it's
  // YouTube's button that tells which the other one is. A music video without a song gets
  // the cover as well: then both versions are the video.
  var learned = {};
  var learnedCount = 0;

  function readVersions(reply) {
    var to = reply.currentVideoEndpoint && reply.currentVideoEndpoint.watchEndpoint;
    var id = to && to.videoId;
    if (!id) return;
    var other = null;
    buttonsIn(reply).forEach(function (one) {
      if (one.type === AV_TOGGLE) other = other || otherSong(one.button, id);
    });
    var links = modeLinks(reply);
    // The video in YouTube's menu is another one than this song, or the song another than this video.
    var isAudio;
    if (links.video && otherSong(links.video, id)) isAudio = true;
    else if ((links.audio && otherSong(links.audio, id)) || (links.lyrics && otherSong(links.lyrics, id))) isAudio = false;
    if (!other && isAudio !== undefined) other = otherSong(isAudio ? links.video : links.audio, id) || otherSong(links.lyrics, id);
    if (++answerCount > 100) answers = {}, answerCount = 1;
    answers[id] = { to: to, other: other, isAudio: isAudio, isMusic: albums.hasOwnProperty(id) || isMusicPage(reply) };
    if (learned.hasOwnProperty(id) && learned[id].isAlone && other) delete learned[id];
    learnVersions(id);
  }

  // What's needed for that. The player can know later than the page what it's about.
  var answers = {};
  var answerCount = 0;

  function learnVersions(id) {
    if (!answers.hasOwnProperty(id)) return undefined;
    var to = answers[id].to;
    var other = answers[id].other;
    var item = queued(id);
    var type = typeOf(id) || musicType(to) || (item && item.id === id && item.type) || '';
    var otherType = other ? typeOf(other.videoId) || musicType(other) : '';
    var known = answers[id].isAudio;
    if (!type && !otherType && known === undefined) return undefined;
    var isAudio = type && type !== 'NONE' ? AUDIO_ONLY.test(type) : known !== undefined ? known : !!otherType && !AUDIO_ONLY.test(otherType);
    var own = { id: id, command: { watchEndpoint: to } };
    var versions;
    if (other) {
      other = { id: other.videoId, command: { watchEndpoint: other } };
      versions = { AUDIO: isAudio ? own : other, VIDEO: isAudio ? other : own };
      notePair(versions.VIDEO.id, versions.AUDIO.id);
      if (item && !item.versions) {
        item.versions = versions;
        item.otherId = item.id === id ? other.id : id;
      }
    } else if (/_(OMV|UGC|OFFICIAL_SOURCE_MUSIC)$/.test(type) || (type === 'NONE' && answers[id].isMusic)) {
      versions = { AUDIO: own, VIDEO: own, isAlone: true };
    } else return undefined;
    if (++learnedCount > 300) learned = {}, learnedCount = 1;
    learned[versions.AUDIO.id] = learned[versions.VIDEO.id] = versions;
    return versions;
  }

  function buttonsIn(reply) {
    var controls = (reply.transportControls && reply.transportControls.transportControlsRenderer) || {};
    return (controls.promotedActions || []).concat(controls.settingActions || [], controls.engagementActions || []);
  }

  function otherSong(part, id) {
    if (!part || typeof part !== 'object') return null;
    if (part.watchEndpoint && part.watchEndpoint.videoId && part.watchEndpoint.videoId !== id) return part.watchEndpoint;
    var found = null;
    Object.keys(part).some(function (key) { return (found = otherSong(part[key], id)); });
    return found;
  }

  // Going from a song straight to its other version means you pressed the button for it.
  function noteVersion(id) {
    if (!id || id === lastVersion) return;
    var versions = versionsOf(lastVersion);
    var mode = versions && (versions.AUDIO.id === id ? 'AUDIO' : versions.VIDEO.id === id ? 'VIDEO' : null);
    lastVersion = id;
    if (mode) saveMode(mode);
  }

  // A song that has started isn't replaced, as that stops the music. The next ones are in
  // the version you chose, and without video this one gets a cover.
  function modeCommands(id, versions, first) {
    noteVersion(id);
    var mode = savedMode();
    if (mode !== 'AUDIO' && mode !== 'VIDEO') {
      if (!isSeamless()) return first;
      mode = versions.VIDEO.id === id ? 'VIDEO' : 'AUDIO';
      saveMode(mode);
    }
    var version = wantedVersion();
    var commands = first ? [first] : [];
    commands.push({ signalAction: { signal: 'SET_MUSIC_PREFERENCE_' + version + '_MODE' } }, { signalAction: { signal: mode + '_MODE' } });
    return { commandExecutorCommand: { commands: commands } };
  }

  // Has YouTube play the version you chose, and use it for the next songs. Decided when
  // YouTube uses the reply: it keeps them, and you may have switched since.
  function keepMode(reply) {
    var id = reply.currentVideoEndpoint && reply.currentVideoEndpoint.watchEndpoint &&
      reply.currentVideoEndpoint.watchEndpoint.videoId;
    var versions = versionsOf(id);
    if (!versions) return;
    var first = reply.onUiReady;
    var made = null;
    var madeAt = 0;
    Object.defineProperty(reply, 'onUiReady', {
      configurable: true,
      enumerable: true,
      get: function () {
        // YouTube reads it twice in a row.
        if (Date.now() - madeAt > 500) {
          made = modeCommands(id, versions, first);
          madeAt = Date.now();
          // What YouTube stores is its own command, not this one.
          if (made && made !== first) Object.defineProperty(made, 'toJSON', { value: function () { return first; } });
        }
        return made;
      },
      set: function (value) { first = value; }
    });
  }

  // Asking for a library page while signed out opens the account picker, which would
  // block the way down the menu to Settings. FEtopics then offers to sign in.
  var NEEDS_SIGN_IN = /^FEmusic_liked/;
  var signedOut = false;

  // The Liquid Glass theme, off until it's turned on in YouTube's settings.
  var GLASS = 'Liquid Glass';
  // As stored: off, only in the player, everywhere.
  var GLASS_MODES = ['0', 'player', '1'];
  var glassMode;

  function chosenGlass() {
    if (glassMode) return glassMode;
    try {
      glassMode = localStorage.getItem('liquidGlass');
    } catch (e) { /* off */ }
    if (GLASS_MODES.indexOf(glassMode) < 0) glassMode = '0';
    return glassMode;
  }

  function showGlass() {
    var on = chosenGlass() === '1' ||
      (chosenGlass() === 'player' && !!document.body && IN_PLAYER.test(document.body.className));
    var root = document.documentElement.classList;
    if (root.contains('liquid-glass') !== on) root[on ? 'add' : 'remove']('liquid-glass');
  }

  function setGlass(mode) {
    glassMode = mode;
    try {
      localStorage.setItem('liquidGlass', mode);
    } catch (e) { /* lasts until the app closes */ }
    showGlass();
    clearInterval(coverTimer);
    if (mode !== '0') coverTimer = setInterval(function () { followCover(); lightPlayer(); }, 200);
    else lightPlayer();
  }

  // The background is the cover you're on, with light from the covers around it. In the
  // player without video it's the cover of the song. Without one, such as in the menu,
  // it's the first cover on the page.
  var coverTimer;
  var cover = null;
  var IN_PLAYER = /\bWEB_PAGE_TYPE_WATCH\b/;

  function coverOn(element) {
    var url = /url\(["']?(https:[^"')]+)/.exec(element.style.backgroundImage);
    // Profile pictures are small.
    return url && element.offsetWidth > window.innerWidth / 20 ? url[1] : null;
  }

  function currentCover() {
    var focused = document.querySelectorAll('.zylon-focus');
    for (var i = focused.length - 1; i >= 0; i--) {
      var pictures = focused[i].querySelectorAll('[style*="ytimg.com"], [style*="googleusercontent.com"]');
      for (var j = 0; j < pictures.length; j++) {
        var url = coverOn(pictures[j]);
        if (url) return { url: url, element: pictures[j] };
      }
    }
    return null;
  }

  // Only the colours matter, so this loads the smallest picture there is, and keeps it
  // smaller still. What's on the page is loaded before you get to it.
  var lights = {};
  var lightUrls = [];

  function smallest(url) {
    var video = /ytimg\.com\/vi(?:_webp)?\/([\w-]{11})\//.exec(url);
    if (video) return 'https://i.ytimg.com/vi/' + video[1] + '/default.jpg';
    return /(googleusercontent|ggpht)\.com\//.test(url) ? url.replace(/=[^=\/]*$/, '=w64-h64-l80-rj') : url;
  }

  function lightOf(url) {
    if (lights[url]) return lights[url];
    var light = lights[url] = { picture: null };
    lightUrls.push(url);
    if (lightUrls.length > 120) delete lights[lightUrls.shift()];
    var small = smallest(url);
    var image = new Image();
    image.onload = function () {
      var picture = newCanvas(16, 9);
      // This size has black bars.
      var bars = /\/default\.jpg$/.test(small) && image.naturalWidth < image.naturalHeight * 1.5 ? image.naturalHeight / 8 : 0;
      picture.getContext('2d').drawImage(image, 0, bars, image.naturalWidth, image.naturalHeight - 2 * bars, 0, 0, 16, 9);
      light.picture = picture;
      followCover();
    };
    image.onerror = function () {
      if (image.src !== url) image.src = small = url;
    };
    image.src = small;
    return light;
  }

  // The covers on the screen and just outside it, nearest first.
  function coversAround(from) {
    var middle = from.getBoundingClientRect();
    var width = window.innerWidth;
    var height = window.innerHeight;
    var around = [];
    Array.prototype.forEach.call(document.querySelectorAll('ytlr-thumbnail-details'), function (one) {
      var url = one !== from && one.style.backgroundImage && coverOn(one);
      if (!url) return;
      var place = one.getBoundingClientRect();
      if (place.right < -width / 2 || place.left > width * 1.5 || place.bottom < -height / 2 || place.top > height * 1.5) return;
      var x = place.left - middle.left;
      var y = place.top - middle.top;
      around.push({ url: url, place: place, far: x * x + y * y });
    });
    return around.sort(function (one, other) { return one.far - other.far; }).slice(0, 14);
  }

  // The song in the player, or the one that's opening.
  function playerCover() {
    var named = /[?&]v=([\w-]{11})/.exec(window.location.hash);
    var id = opening ? opening.id : change ? change.id : soon ? soon.id : startedAt && named ? named[1] : playingId();
    return smallCover(id);
  }

  var around = [];
  var drawnLights = 0;

  function followCover() {
    if (!document.body || !document.documentElement.classList.contains('liquid-glass')) return;
    var isPlayer = opening || IN_PLAYER.test(document.body.className) || (startedAt && savedMode() === 'AUDIO');
    var found = isPlayer ? { url: playerCover() } : currentCover();
    if (!found || !found.url) return;
    var isNew = found.url !== cover;
    var light = lightOf(found.url);
    if (isNew) {
      cover = found.url;
      around = isPlayer ? [] : coversAround(found.element);
      if (found.element) found.place = found.element.getBoundingClientRect();
      around.place = found.place;
      around.forEach(function (one) { lightOf(one.url); });
      drawnLights = -1;
    }
    if (!light.picture) return;
    var lit = around.slice(0, 7).filter(function (one) { return lightOf(one.url).picture; });
    // Once at first, and again when the light from the others is there.
    if (drawnLights >= 0 && (drawnLights === lit.length || lit.length < Math.min(around.length, 7))) return;
    drawnLights = lit.length;
    showCover(light.picture, lit);
  }

  // Blurred once, into a tiny picture that the TV then stretches. Leaving it to CSS
  // would blur it again for every frame while something moves.
  var WIDTH = 96;
  var HEIGHT = 54;
  var mixCanvas;

  function newCanvas(width, height) {
    var canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }

  function drawCover(canvas, picture, lit) {
    mixCanvas = mixCanvas || newCanvas(32, 18);
    var mix = mixCanvas.getContext('2d');
    mix.globalAlpha = 1;
    mix.drawImage(picture, 0, 0, 32, 18);
    // The cover again, turned and larger, so its colours are all over the screen.
    mix.globalAlpha = 0.5;
    mix.save();
    mix.translate(32, 18);
    mix.rotate(Math.PI);
    mix.drawImage(picture, 2, 1, 14, 8, 0, 0, 20, 18);
    mix.restore();
    mix.drawImage(picture, 0, 0, 9, 9, 17, -3, 18, 12);
    var place = function (one, rect, size, strength) {
      var x = 32 / window.innerWidth;
      var y = 18 / window.innerHeight;
      var width = rect.width * x * size;
      var height = rect.height * y * size;
      mix.globalAlpha = strength;
      mix.drawImage(one, (rect.left + rect.width / 2) * x - width / 2, (rect.top + rect.height / 2) * y - height / 2, width, height);
    };
    lit.slice().reverse().forEach(function (one) { place(lightOf(one.url).picture, one.place, 1.5, 0.6); });
    if (around.place) place(picture, around.place, 2, 0.85);

    var context = canvas.getContext('2d');
    context.save();
    context.globalAlpha = 1;
    context.fillStyle = '#0f0f0f';
    context.fillRect(0, 0, WIDTH, HEIGHT);
    // Larger than the screen, so its soft edges are outside it.
    context.beginPath();
    context.rect(-WIDTH, -HEIGHT, WIDTH * 3, HEIGHT * 3);
    context.clip();
    context.filter = 'blur(' + WIDTH * 0.1 + 'px) saturate(180%)';
    context.drawImage(mixCanvas, -WIDTH * 0.15, -HEIGHT * 0.15, WIDTH * 1.3, HEIGHT * 1.3);
    context.restore();
    // White text has to stay readable on the brightest covers too.
    context.globalCompositeOperation = 'darken';
    context.fillStyle = 'rgb(165, 165, 165)';
    context.fillRect(0, 0, WIDTH, HEIGHT);
    context.globalCompositeOperation = 'source-over';
    var dim = context.createLinearGradient(0, 0, 0, HEIGHT);
    dim.addColorStop(0, 'rgba(8, 8, 12, .66)');
    dim.addColorStop(1, 'rgba(8, 8, 12, .82)');
    context.fillStyle = dim;
    context.fillRect(0, 0, WIDTH, HEIGHT);
  }

  var FADE_TIME = 240;
  var coverBox = null;
  var fadeStart = 0;
  var fadeTimer = null;
  var oldColours;
  var newColours;

  // One small picture without transparency, which the TV stretches. It fades in here, as
  // two of them over the whole screen take the TV longer than a frame.
  function showCover(picture, lit) {
    if (!coverBox) {
      coverBox = document.createElement('div');
      coverBox.id = 'cover-background';
      coverBox.appendChild(newCanvas(WIDTH, HEIGHT));
      var first = coverBox.firstChild.getContext('2d', { alpha: false });
      first.fillStyle = '#0f0f0f';
      first.fillRect(0, 0, WIDTH, HEIGHT);
      oldColours = newCanvas(WIDTH, HEIGHT);
      newColours = newCanvas(WIDTH, HEIGHT);
    }
    var page = document.getElementById('container');
    // After the page, to be over its video.
    if (!coverBox.parentNode || (page && coverBox.compareDocumentPosition(page) & 4)) document.body.appendChild(coverBox);
    oldColours.getContext('2d').drawImage(coverBox.firstChild, 0, 0);
    drawCover(newColours, picture, lit);
    fadeStart = Date.now();
    if (!fadeTimer) fadeTimer = requestAnimationFrame(fadeCover);
    coverBox.setAttribute('data-from', cover);
  }

  function fadeCover() {
    var part = Math.min(1, (Date.now() - fadeStart) / FADE_TIME);
    var context = coverBox.firstChild.getContext('2d');
    context.globalAlpha = 1;
    context.drawImage(oldColours, 0, 0);
    context.globalAlpha = part;
    context.drawImage(newColours, 0, 0);
    fadeTimer = part < 1 ? requestAnimationFrame(fadeCover) : null;
  }

  // In the player the colours are between the video and YouTube's player without video,
  // so they have to go at the moment that does.
  var litPage;

  function lightPlayer() {
    var root = document.documentElement.classList;
    var page = document.querySelector('ytlr-watch-default');
    if (page && page !== litPage) {
      litPage = page;
      new MutationObserver(lightPlayer).observe(page, { childList: true });
    }
    var noVideo = isWatching() &&
      (root.contains('is-starting') || !!(picture && picture.parentNode) || isShown(document.querySelector('ytlr-audio-player-overlay')));
    if (root.contains('no-video') !== noVideo) root[noVideo ? 'add' : 'remove']('no-video');
    var isLit = noVideo && root.contains('liquid-glass') && !!coverBox;
    if (root.contains('is-lit') !== isLit) root[isLit ? 'add' : 'remove']('is-lit');
    if (isLit) followCover();
  }

  // YouTube moves the highlight a moment after the key.
  window.addEventListener('keydown', function () {
    if (chosenGlass() === '0') return;
    var before = cover;
    [0, 40, 100, 180].forEach(function (time) {
      setTimeout(function () { if (cover === before) followCover(); }, time);
    });
  }, true);

  // What you press gives way, and the cover steps back while the song is paused.
  var pressTimer;
  function letGo() {
    clearTimeout(pressTimer);
    document.documentElement.classList.remove('is-pressed');
  }
  window.addEventListener('keydown', function (event) {
    if (!isOK(event)) return;
    document.documentElement.classList.add('is-pressed');
    clearTimeout(pressTimer);
    pressTimer = setTimeout(letGo, 160);
  }, true);

  var pauseTimer;
  ['pause', 'play', 'playing'].forEach(function (type) {
    document.addEventListener(type, function (event) {
      if (!event.target || event.target.nodeName !== 'VIDEO') return;
      var video = event.target;
      clearTimeout(pauseTimer);
      // YouTube also pauses between songs.
      pauseTimer = setTimeout(function () {
        document.documentElement.classList[video.paused && !video.ended && !change && !soon && !startedAt ? 'add' : 'remove']('is-paused');
      }, type === 'pause' ? 200 : 0);
    }, true);
  });

  // With this on, a song always plays its music video, and turning video off only puts
  // the cover over it. So the sound never stops. Nothing here changes the quality.
  var SEAMLESS_MODES = ['0', '1'];

  function chosenSeamless() {
    try {
      return localStorage.getItem('seamless') === '1' ? '1' : '0';
    } catch (e) {
      return '0';
    }
  }

  function setSeamless(mode) {
    try {
      localStorage.setItem('seamless', mode);
    } catch (e) { /* stays as it was */ }
  }

  // YouTube puts every LG TV in a mode for little memory: nothing glides, and each page is
  // loaded again when you go back. This asks for the one other TVs get. Older TVs do have
  // little memory, so there it's off until it's turned on.
  var ANIMATIONS = 'env_forceFullAnimation';

  function chosenAnimations() {
    var mode = null;
    try {
      mode = localStorage.getItem('animations');
    } catch (e) { /* not chosen */ }
    if (mode === '0' || mode === '1') return mode;
    return Number((/Chrome\/(\d+)/.exec(navigator.userAgent) || [])[1]) >= 87 ? '1' : '0';
  }

  function setAnimations(mode) {
    try {
      localStorage.setItem('animations', mode);
    } catch (e) { /* stays as it was */ }
    document.documentElement.classList[mode === '1' ? 'add' : 'remove']('is-lively');
  }

  // YouTube reads the address when its own script starts, which is after this one.
  if (chosenAnimations() === '1' && window.location.search.indexOf(ANIMATIONS) < 0) {
    try {
      window.history.replaceState(window.history.state, '', window.location.pathname +
        (window.location.search ? window.location.search + '&' : '?') + ANIMATIONS + '=true' + window.location.hash);
    } catch (e) { /* without them */ }
  }

  var SETTINGS = [
    { id: 'LIQUID_GLASS', name: GLASS, about: TEXT.glass, modes: GLASS_MODES,
      names: [TEXT.glassOff, TEXT.glassPlayer, TEXT.glassAll], chosen: chosenGlass, set: setGlass },
    { id: 'SEAMLESS', name: TEXT.seamless, about: TEXT.seamlessAbout, modes: SEAMLESS_MODES,
      names: [TEXT.glassOff, TEXT.on], chosen: chosenSeamless, set: setSeamless },
    { id: 'ANIMATIONS', name: TEXT.animations, about: TEXT.animationsAbout, modes: ['0', '1'],
      names: [TEXT.glassOff, TEXT.on], chosen: chosenAnimations, set: setAnimations },
    { id: 'LOAD_TIMES', name: 'Load times', about: 'Shows what a song or page waits for when it opens, to find out why it is slow.',
      modes: ['0', '1'], names: [TEXT.glassOff, TEXT.on], chosen: chosenTiming, set: setTiming },
    { id: 'SOUND_FIRST', name: 'Sound first (test)', about: 'With video on, the music starts with the cover, and the picture follows when the TV has it ready. The quality stays the same.',
      modes: ['0', '1'], names: [TEXT.glassOff, TEXT.on], chosen: chosenFirst, set: setFirst }
  ];

  function settingLabel(setting) {
    return setting.name + ': ' + setting.names[setting.modes.indexOf(setting.chosen())];
  }

  // YouTube doesn't draw the button again after a choice.
  function labelSettings() {
    var buttons = document.querySelectorAll('ytlr-setting-single-option-menu-renderer yt-button-container yt-formatted-string');
    for (var i = 0; i < buttons.length; i++) {
      SETTINGS.forEach(function (setting) {
        var text = buttons[i].textContent;
        if (text.indexOf(setting.name + ': ') === 0 && text !== settingLabel(setting)) buttons[i].textContent = settingLabel(setting);
      });
    }
  }

  // The same kind of setting as YouTube's own for the language: a button that opens
  // a list. What it shows is read again each time YouTube draws it.
  function addSettings(reply) {
    var first = reply.items && reply.items[0] && reply.items[0].settingCategoryCollectionRenderer;
    if (!first || !first.items) return;
    first.items = SETTINGS.map(settingItem).concat(first.items);
  }

  function settingItem(setting) {
    var back = { signalAction: { signal: 'POPUP_BACK' } };
    var label = {};
    Object.defineProperty(label, 'simpleText', { enumerable: true, get: function () { return settingLabel(setting); } });
    var choices = setting.names.map(function (name, i) {
      var icon = {};
      Object.defineProperty(icon, 'iconType', {
        enumerable: true,
        get: function () { return 'RADIO_BUTTON_' + (setting.modes[i] === setting.chosen() ? 'CHECKED' : 'UNCHECKED'); }
      });
      return { compactLinkRenderer: { title: { simpleText: name }, secondaryIcon: icon, serviceEndpoint: back } };
    });
    var list = { items: choices };
    Object.defineProperty(list, 'selectedIndex', {
      enumerable: true,
      get: function () { return setting.modes.indexOf(setting.chosen()); }
    });
    return {
      settingSingleOptionMenuRenderer: {
        title: { simpleText: setting.name },
        summary: { simpleText: setting.about },
        itemId: setting.id,
        button: { buttonRenderer: { text: label, icon: { iconType: 'EDIT' }, command: { openPopupAction: { popup: { overlaySectionRenderer: {
          dismissalCommand: back,
          overlay: { overlayTwoPanelRenderer: { actionPanel: { overlayPanelRenderer: {
            header: { overlayPanelHeaderRenderer: { title: { simpleText: setting.name }, subtitle: { simpleText: setting.about } } },
            content: { overlayPanelItemListRenderer: list }
          } } } }
        } } } } } }
      }
    };
  }

  // Several settings have the same choices, so it's the title above them that tells.
  function isListOf(link, setting) {
    for (var up = link.parentElement; up; up = up.parentElement) {
      var text = up.textContent.trim();
      if (text.indexOf(setting.names[0]) !== 0) return text.indexOf(setting.name) === 0;
    }
    return false;
  }

  // YouTube has no command for these settings, so they're changed as you choose.
  function chooseSetting(isChosen) {
    var links = document.querySelectorAll('ytlr-compact-link-renderer');
    SETTINGS.forEach(function (setting) {
      if (links.length !== setting.modes.length) return;
      for (var i = 0; i < links.length; i++) {
        if (links[i].textContent.trim() !== setting.names[i]) return;
      }
      if (!isListOf(links[0], setting)) return;
      for (i = 0; i < links.length; i++) {
        if (isChosen(links[i])) setting.set(setting.modes[i]);
      }
    });
  }
  window.addEventListener('keydown', function (event) {
    if (isOK(event)) {
      chooseSetting(function (link) { return link.classList.contains('zylon-focus') || !!link.querySelector('.zylon-focus'); });
    }
  }, true);
  // YouTube closes the list before the click.
  window.addEventListener('mousedown', function (event) {
    chooseSetting(function (link) { return link.contains(event.target); });
  }, true);
  setInterval(labelSettings, 500);

  // Requests to YouTube are written with JSON.stringify.
  var stringify = JSON.stringify;
  JSON.stringify = function (body) {
    try {
      if (body && body.context && body.context.client) {
        // YouTube asks for the next song just before it clears the player.
        if (body.videoId && body.playlistId) takePicture();
        if (/^VL/.test(body.browseId)) askForVersion(body);
        // YouTube also asks this way to check if the playlist has changed, which opens nothing.
        if (body.playlistId && !body.videoId && !body.continuation && !/^POLL_/.test(body.source)) openedList = body.playlistId;
        // The country YouTube is using for this TV.
        if (CHARTS.hasOwnProperty(body.context.client.gl)) country = body.context.client.gl;
        var change = null;
        if (REPLACED.indexOf(body.browseId) >= 0) {
          change = { browseId: 'FEtopics_music' };
        } else if (ADDED.hasOwnProperty(body.browseId)) {
          var page = ADDED[body.browseId].page;
          change = { browseId: signedOut && NEEDS_SIGN_IN.test(page) ? 'FEtopics' : page };
        } else if (typeof body.query === 'string' && body.query) {
          searchedPodcasts = PODCAST_WORDS.test(body.query);
          if (!searchedPodcasts && !MUSIC_WORDS.test(body.query) && !asksForPlaylists(body.query)) {
            change = { query: body.query + ADDED_WORD };
            searchedFor = change.query;
          }
        }
        if (change) {
          var copy = {};
          for (var k in body) if (Object.prototype.hasOwnProperty.call(body, k)) copy[k] = body[k];
          for (var c in change) copy[c] = change[c];
          var args = Array.prototype.slice.call(arguments);
          args[0] = copy;
          return stringify.apply(this, args);
        }
      }
    } catch (e) { /* send the original */ }
    return stringify.apply(this, arguments);
  };

  var parse = JSON.parse;
  JSON.parse = function (text) {
    var value = parse.apply(this, arguments);
    var from = performance.now();
    try {
      if (value && value.items && value.topbar && String(text).indexOf('guideEntryRenderer') >= 0) {
        tidyMenu(value);
        // YouTube can otherwise resume straight into Shorts.
        value.startupBehaviours = (value.startupBehaviours || []).filter(function (b) { return !b.launchToShorts; });
        setTimeout(function () { openMusicAfterSignIn(value); }, 0);
      } else if (value && value.responseContext) {
        if (value.videoDetails) noteKind(value.videoDetails);
        var login = /"key":"logged_in","value":"([01])"/.exec(stringify(value.responseContext));
        if (login) signedOut = login[1] === '0';
        addSettings(value);
        showCharts(value);
        if (/_SHORT|reelWatchEndpoint/.test(text)) removeShorts(value);
        if (/^#\/search/.test(window.location.hash)) {
          if (value.contents) pickExtras(text);
          tidySearch(value);
        }
        var watch = value.contents && value.contents.singleColumnWatchNextResults;
        if (!watch && (value.contents || value.continuationContents || value.onResponseReceivedActions)) {
          if (value.contents) songsBefore = songsHere.concat(songsBefore).slice(0, 400);
          songsHere = value.contents ? [] : songsHere.slice(-400);
          if (value.contents) showPageTiming();
          if (value.contents) tilesBefore = tilesHere.concat(tilesBefore).slice(0, 400);
          tilesHere = value.contents ? [] : tilesHere.slice(-400);
          noteSongs(value);
        }
        // YouTube may use a page again without asking. Not these: they depend on what you
        // chose since, and the queue is read from them.
        if (watch || /"twoColumnRenderer"/.test(text)) delete value.responseContext.maxAgeSeconds;
        if (watch) {
          // Each on its own, so that the others go on if YouTube changes what one of them reads.
          [
            function () { removeSuggestions(watch, value); },
            function () { readQueue(watch, value); },
            function () { readAlbum(value, ((value.currentVideoEndpoint || {}).watchEndpoint || {}).videoId); },
            function () { readVersions(value); },
            function () { startWithVersion(value); },
            function () {
              answeredAt = Date.now();
              // Drawn before the song plays, the button for that stays as it is while the list
              // has the focus.
              if (document.documentElement.classList.contains('is-silent')) document.documentElement.classList.add('has-old-icon');
              if (timing) timing.steps['Title and list in'] = answeredAt - timing.from;
              // YouTube draws the buttons again now, and may hide them.
              shownAt = 0;
              answeredFor = ((value.currentVideoEndpoint || {}).watchEndpoint || {}).videoId;
              // You may just have switched.
              if (answeredFor && answeredFor === playingId()) noteVersion(answeredFor);
            },
            function () { coverInstead(watch, value); },
            function () { menuInstead(value); },
            function () { versionsInstead(watch); },
            function () { moveButtons(watch, value); },
            function () { keepMode(value); },
            function () { noteFollows(watch, answeredFor); },
            function () { noteBackground(value, String(text)); },
            hurry
          ].forEach(function (step) {
            try {
              step();
            } catch (e) {
              lastError = e && e.message;
            }
          });
        }
        var moreSongs = value.continuationContents && value.continuationContents.horizontalListContinuation;
        if (moreSongs && moreSongs.items) {
          growQueue(moreSongs.items);
          moreSongs.items = versionItems(moreSongs.items);
        }
      }
    } catch (e) { /* leave the page as YouTube made it */ }
    if (busy) noteWork(from);
    return value;
  };

  // Red: Music. Yellow: Library. YouTube handles the other colours itself.
  ['keydown', 'keyup'].forEach(function (type) {
    window.addEventListener(type, function (e) {
      var hash = COLOUR_KEYS[e.keyCode];
      if (!hash) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (type === 'keydown') window.location.hash = hash;
    }, true);
  });

  // More room between the menu and the page. Playlist pages have no menu.
  // Light on the edge of the glass: most at the top left, some at the bottom right.
  var RIM = 'inset .07vw .07vw .04vw rgba(255, 255, 255, .5), inset -.06vw -.06vw .04vw rgba(255, 255, 255, .26), ' +
    'inset 0 0 .8vw rgba(255, 255, 255, .1)';
  var SHINE = 'linear-gradient(135deg, rgba(255, 255, 255, .2), rgba(255, 255, 255, .06) 45%, rgba(255, 255, 255, .13))';
  var PAGE = 'ytlr-tv-browse-renderer > ytlr-tv-surface-content-renderer';
  var PANEL = 'background: ' + SHINE + ', rgba(38, 38, 46, .9); box-shadow: ' + RIM + ', 0 .6vw 2.4vw rgba(0, 0, 0, .35)';
  var BUTTON = 'background: ' + SHINE;
  var FOCUSED = 'background: linear-gradient(135deg, rgba(255, 255, 255, .58), rgba(255, 255, 255, .26) 50%, rgba(255, 255, 255, .42)); box-shadow: ' +
    RIM + ', 0 .5vw 1.8vw rgba(0, 0, 0, .35)';
  // Over a video, which can be white.
  var ON_VIDEO = 'background: linear-gradient(135deg, rgba(255, 255, 255, .12), rgba(255, 255, 255, .02) 45%, rgba(255, 255, 255, .07)), rgba(24, 24, 30, .5); box-shadow: ' + RIM;
  // YouTube draws black boxes behind these on slower devices.
  var TEXT_ON_VIDEO = [
    'ytlr-pivot ytlr-shelf-header ytlr-avatar-lockup', 'ytlr-pivot ytlr-shelf-header ytlr-avatar-lockup-renderer',
    'ytlr-pivot ytlr-tile-metadata-renderer yt-formatted-string',
    'ytlr-pivot ytlr-tile-metadata-renderer yt-core-attributed-string',
    'ytlr-video-title-tray yt-formatted-string', 'ytlr-video-title-tray yt-core-attributed-string',
    'ytlr-video-metadata-line span::before', 'ytlr-progress-bar [dir=ltr] > span',
    // The names under the player's buttons.
    'yt-icon-button > div yt-formatted-string'
  ].join(', ');
  var GROUPS = ['ytlr-player-actions-container > div:last-child > div', 'ytlr-segmented-buttons-view-model'];
  // Quick at first, then settling.
  var EASE = 'cubic-bezier(.2, 0, 0, 1)';
  // A little too far, and back.
  var SPRING = 'cubic-bezier(.3, 1.5, .5, 1)';

  // What plays, in the menu, when it shows its names.
  function openBar(part) {
    return ['.menu-open #now-playing', '#now-playing.song', '#now-playing.pause'].map(function (one) { return one + part; }).join();
  }

  function glass(selector, rules) {
    return '.liquid-glass ' + selector + ' { ' + rules.replace(/;|$/g, ' !important;') + ' }';
  }

  // Playlists and podcasts (VL) have no menu, and neither do artists (UC).
  var HAS_MENU = /^#\/(search|browse\?c=(?!VL|UC))/;
  function markMenu() {
    document.documentElement.classList[HAS_MENU.test(window.location.hash) ? 'add' : 'remove']('has-menu');
  }
  window.addEventListener('hashchange', markMenu);

  // The cover moves and grows as a picture, which takes the TV the least work.
  function bigCover(where, move, size) {
    var name = '.big-cover.big-cover.big-cover' + where;
    return ['', '[dir=rtl] '].map(function (side) {
      var to = side ? move.replace('(-', '(') : move;
      var cover = side + 'ytlr-audio-player-overlay ytlr-thumbnail-details';
      return name + ' ' + cover + ', ' + name + ' ' + side + '#start-cover { transform: ' + to + ' scale(' + size + ') !important }' +
        name + '.is-lively.is-paused ' + cover + ' { transform: ' + to + ' scale(' + (size * 0.92).toFixed(3) + ') !important }';
    }).join('');
  }

  var style = document.createElement('style');
  style.textContent =
    PAGE + ', ytlr-classic-search-page { margin-left: 2.5vw }' +
    PAGE + ' ytlr-two-column-renderer { margin-left: -2.5vw }' +
    // YouTube Music's library and Settings.
    'ytlr-tv-secondary-nav-renderer { position: relative; left: 2.5vw }' +
    '[dir=rtl] ' + PAGE + ', [dir=rtl] ytlr-classic-search-page { margin-left: -2.5vw }' +
    '[dir=rtl] ' + PAGE + ' ytlr-two-column-renderer { margin-left: 2.5vw }' +
    '[dir=rtl] ytlr-tv-secondary-nav-renderer { left: -2.5vw }' +
    TEXT_ON_VIDEO + ' { background-color: transparent !important;' +
    'text-shadow: 0 0 .1vw #000, 0 0 .2vw #000, 0 0 .4vw rgba(0, 0, 0, .8), 0 0 .8vw rgba(0, 0, 0, .7) !important }' +
    'ytlr-progress-bar [dir=ltr] > span, yt-icon-button > div yt-formatted-string { color: #fff !important }' +
    // What plays while you browse. The video keeps its size, so its quality doesn't drop.
    '.plays-behind ytlr-player#player-container { display: block !important; visibility: hidden !important }' +
    // In line with YouTube's entries: 4.0625vw high, with their icons 4.0625vw from the side.
    '#now-playing { display: none; position: fixed; z-index: 5; left: 1.72vw; width: 4.7vw; height: 4.0625vw; box-sizing: border-box; cursor: pointer;' +
    ' border-radius: .85vw; color: #fff; font-family: Roboto, "Noto Sans", Arial, sans-serif }' +
    '.plays-behind #now-playing { display: block }' +
    openBar('') + ' { width: 23.1vw } .plays-behind #now-playing.away { opacity: 0; pointer-events: none }' +
    // YouTube's entries make room for it, in both kinds of menu.
    '.is-lively ytlr-guide-response yt-virtual-list, .is-lively ytlr-guide-response > yt-focus-container > ytlr-guide-entry-renderer { transition: transform .3s ' + EASE + ' }' +
    '.plays-behind ytlr-guide-response yt-virtual-list { transform: translateY(2.2vw) }' +
    '.plays-behind ytlr-guide-response.zylon-focus yt-virtual-list { transform: translateY(4.25vw) }' +
    '.plays-behind ytlr-guide-response > yt-focus-container > ytlr-guide-entry-renderer:not([style*=bottom]) { transform: translateY(4.45vw) }' +
    // The cover, the bars on it and how far the song is around it.
    '#now-playing > i, #now-playing > em { position: absolute; left: .84vw; top: .53vw; width: 3vw; height: 3vw; border-radius: 50% }' +
    '#now-playing > i { background: #222 center / cover }' +
    '#now-playing > em { display: -webkit-flex; display: flex; -webkit-justify-content: center; justify-content: center; -webkit-align-items: flex-end; align-items: flex-end;' +
    ' box-sizing: border-box; padding-bottom: .83vw; background: rgba(0, 0, 0, .45) }' +
    '#now-playing s { width: .28vw; height: 1.35vw; margin: 0 .1vw; border-radius: .14vw; background: #fff; transform: scaleY(.55); transform-origin: 50% 100% }' +
    '#now-playing s:nth-child(2) { transform: none } #now-playing s:nth-child(3) { transform: scaleY(.75) } #now-playing s:nth-child(4) { transform: scaleY(.4) }' +
    '#now-playing.paused s:nth-child(n) { transform: scaleY(.2); opacity: .8 }' +
    '#now-playing > svg { position: absolute; left: .46vw; top: .15vw; width: 3.76vw; height: 3.76vw; transform: rotate(-90deg); pointer-events: none }' +
    '#now-playing circle { fill: none; stroke: currentColor; stroke-opacity: .22; stroke-width: 1.7 }' +
    '#now-playing circle + circle { stroke: #ff2d55; stroke-opacity: 1; stroke-linecap: round }' +
    // The names and Pause come with the menu.
    '#now-playing > b, #now-playing > span, #now-playing > u { position: absolute; left: 4.75vw; right: 4.1vw; overflow: hidden; white-space: nowrap; text-overflow: ellipsis;' +
    ' opacity: 0; visibility: hidden; transform: translateX(-1.2vw) }' +
    '#now-playing > b { top: .45vw; font-size: 1.3vw; line-height: 1.7vw; font-weight: 500 }' +
    '#now-playing > span { top: 2.1vw; font-size: 1.05vw; line-height: 1.4vw }' +
    '#now-playing > u { left: auto; right: .6vw; top: .53vw; width: 3vw; height: 3vw; border-radius: 50% }' +
    openBar(' > b') + ', ' + openBar(' > u') + ' { opacity: 1; visibility: visible; transform: none }' +
    openBar(' > span') + ' { opacity: .7; visibility: visible; transform: none }' +
    '#now-playing > u::before { content: ""; position: absolute; top: .95vw; left: 1vw; width: .35vw; height: 1.1vw; border: solid; border-width: 0 .33vw }' +
    '#now-playing.paused > u::before { left: 1.1vw; top: .85vw; width: 0; height: 0; border-width: .65vw 0 .65vw 1.05vw; border-color: transparent; border-left-color: inherit }' +
    '#now-playing.pause > u { background: #fff; color: #0f0f0f }' +
    // Selected: as YouTube's entries look then, which has to look as if it's not.
    '#now-playing.song { background: #f1f1f1; color: #0f0f0f }' +
    '.bar-focus ytlr-guide-response .zylon-focus, .bar-focus ytlr-guide-entry-renderer.zylon-focus > div > div, .bar-focus ytlr-guide-response .zylon-focus * { background-color: transparent !important; color: #f1f1f1 !important }' +
    '.bar-focus.bar-focus ytlr-guide-entry-renderer.zylon-focus > div > div { background: none !important; box-shadow: none !important }' +
    // On pages without the menu: only the cover, in the corner.
    '#now-playing.alone { border-radius: 2.03vw }' +
    '#now-playing.alone.song, #now-playing.alone.pause { background: rgba(44, 44, 54, .96); color: #fff }' +
    '#now-playing.alone.song { box-shadow: 0 0 0 .25vw #fff }' +
    '[dir=rtl] #now-playing { left: auto; right: 1.72vw }' +
    '[dir=rtl] #now-playing > i, [dir=rtl] #now-playing > em { left: auto; right: .84vw } [dir=rtl] #now-playing > svg { left: auto; right: .46vw }' +
    '[dir=rtl] #now-playing > b, [dir=rtl] #now-playing > span { left: 4.1vw; right: 4.75vw } [dir=rtl] #now-playing > u { right: auto; left: .6vw }' +
    // Moving: only what the TV's graphics chip does by itself.
    '@keyframes beat { 0%, 100% { transform: scaleY(.25) } 20% { transform: scaleY(.85) } 40% { transform: scaleY(.45) } 60% { transform: none } 80% { transform: scaleY(.6) } }' +
    '@keyframes bar-comes { from { opacity: 0; transform: translateX(-3vw) } }' +
    '@keyframes cover-comes { from { opacity: 0; transform: scale(.5) rotate(-60deg) } }' +
    '.is-lively.plays-behind #now-playing { animation: bar-comes .4s ' + EASE + ' }' +
    '.is-lively #now-playing > i { animation: cover-comes .45s ' + EASE + ' }' +
    '.is-lively #now-playing > i, .is-lively #now-playing > em, .is-lively #now-playing > svg { transition: transform .25s ' + SPRING + ' }' +
    '.is-lively #now-playing > b, .is-lively #now-playing > span, .is-lively #now-playing > u { transition: opacity .2s, transform .25s ' + EASE + ', visibility .2s, background-color .15s }' +
    '.is-lively #now-playing:not(.paused) s { animation: beat 1.1s ease-in-out infinite }' +
    '.is-lively #now-playing:not(.paused) s:nth-child(2) { animation-duration: .9s; animation-delay: -.5s }' +
    '.is-lively #now-playing:not(.paused) s:nth-child(3) { animation-duration: 1.3s; animation-delay: -.2s }' +
    '.is-lively #now-playing:not(.paused) s:nth-child(4) { animation-duration: 1s; animation-delay: -.8s }' +
    '.is-lively #now-playing.paused s { transition: transform .3s, opacity .3s }' +
    '.is-lively #now-playing.song > i, .is-lively #now-playing.song > em { transform: scale(1.1) } .is-lively #now-playing.song > svg { transform: rotate(-90deg) scale(1.1) }' +
    'ytlr-search-keyboard { opacity: 0 !important; pointer-events: none }' +
    '.search-chosen ytlr-search-text-box ytlr-text-box { box-shadow: 0 0 0 .25vw #f1f1f1 !important }' +
    '#search-field { display: none; position: fixed; z-index: 96; box-sizing: border-box; margin: 0; padding: 0 1.7vw; border: 0; outline: 0; ' +
    'background: #26262c; color: #fff; font: 500 1.9vw Roboto, sans-serif; box-shadow: 0 0 0 .25vw #f1f1f1 }' +
    '#load-times { display: none; position: fixed; z-index: 99; right: 2vw; bottom: 2vw; padding: 1vw 1.4vw; border-radius: .8vw; white-space: pre; ' +
    'background: rgba(0, 0, 0, .85); color: #fff; font: 1.3vw/1.5 Roboto, sans-serif }' +
    // The queue as a list, when YouTube plays only the audio.
    '.is-switching ytlr-audio-player-overlay > div:last-child { transition: transform .3s ' + EASE + ' }' +
    '.has-queue ytlr-audio-player-overlay > div:last-child { transform: translateX(-22vw) }' +
    // Over the video, the cover fades in with the list.
    '@keyframes comes { from { opacity: 0 } }' +
    '.is-switching.is-covered ytlr-audio-player-overlay, #queue, #album { animation: comes .25s ease-out }' +
    '#picture, #picture * { animation: none !important; transition: none !important }' +
    // YouTube waits a second before it shows the cover of a video.
    '.is-covered ytlr-audio-player-overlay > div:last-child, .is-covered ytlr-audio-player-overlay ytlr-thumbnail-details { display: block !important }' +
    '.has-queue [dir=rtl] ytlr-audio-player-overlay > div:last-child { transform: translateX(22vw) }' +
    // YouTube moves its own row up over the title and buttons; these stay instead.
    // The row's heading has the Shuffle button, and is below them.
    '.queue-focus ytlr-watch-default > div > yt-focus-container { transform: none !important }' +
    '.queue-focus ytlr-progress-bar, .queue-focus ytlr-player-actions-container, .queue-focus.queue-focus.queue-focus.queue-focus ytlr-player-actions-container * { visibility: visible !important }' +
    '.queue-focus ytlr-watch-metadata, .queue-focus [data-has-title] { display: block !important }' +
    '.has-queue:not(.queue-focus) ytlr-pivot, .has-queue.no-queue-buttons ytlr-pivot, .has-queue ytlr-pivot ytlr-horizontal-list-renderer { opacity: 0 !important }' +
    '.has-queue ytlr-video-title-tray { max-width: 44vw }' +
    '.has-queue ytlr-audio-player-overlay ytlr-thumbnail-details, #start-cover { box-shadow: 0 .6vw 2.2vw rgba(0, 0, 0, .4) }' +
    '.is-covered ytlr-audio-player-overlay ytlr-thumbnail-details { width: 18.75vw !important; height: 18.75vw !important; margin: 0 auto !important; border-radius: .7vw; opacity: 1 !important }' +
    // How much has loaded; the first of the two on the bar.
    'ytlr-progress-bar > [dir=ltr] > div:first-child:not(:last-child), ytlr-progress-bar [idomkey=progress-bar] > div:first-child > div:first-child:not(:last-child) { visibility: hidden !important }' +
    '.is-starting video { visibility: hidden !important }' +
    // The video under the cover can have subtitles.
    '.no-video .ytp-caption-window-container, .no-video .caption-window, .plays-behind .ytp-caption-window-container, .plays-behind .caption-window { display: none !important }' +
    '.is-starting ytlr-player::after { content: ""; position: absolute; left: 0; top: 0; width: 100%; height: 100%; background: linear-gradient(#212121, #0f0f0f) }' +
    '.is-starting ytlr-pivot { opacity: 0 !important }' +
    // That of the song before.
    '.is-starting ytlr-progress-bar > div > div:nth-child(2), .lyrics-come ytlr-progress-bar > div > div:nth-child(2), .is-silent ytlr-progress-bar > div > div:nth-child(2) { width: 0 !important }' +
    // It's about to play, so the button is the one to pause it.
    ['.is-silent', '.has-old-icon.queue-focus:not(.is-halted)'].map(function (root) {
      return root + ' [idomkey=playPause] yt-icon::before { visibility: hidden }' +
        root + ' [idomkey=playPause] yt-icon::after { content: ""; position: absolute; left: 50%; top: 50%; width: .35vw; height: 1.5vw; margin: -.75vw -.6vw; border: solid; border-width: 0 .42vw }';
    }).join('') +
    '.is-silent ytlr-progress-bar span, .is-silent ytlr-progress-bar ytlr-playhead { visibility: hidden !important }' +
    // YouTube's messages stay for seconds, and would be over the list. Below it is room.
    '.has-queue yt-overlay-toast-renderer { margin-top: 43.2vw }' +
    '#wait-cover { position: absolute; z-index: 50; left: 0; top: 0; width: 100%; height: 100%; background: #0b0b0d; pointer-events: none; transition: opacity .35s }' +
    '#wait-cover.goes { opacity: 0 } #wait-cover > div { position: absolute; left: 50%; top: 42%; width: 26vw; height: 26vw; margin: -13vw 0 0 -13vw; border-radius: .9vw }' +
    '#start-cover { display: none; position: fixed; z-index: 97; left: 18.65vw; top: 15.3vw; width: 18.75vw; height: 18.75vw; border-radius: .7vw; background: #222 center / cover; pointer-events: none }' +
    '[dir=rtl] #start-cover { left: auto; right: 18.65vw }' +
    '.is-opening:not(.liquid-glass) #container { background: linear-gradient(#212121, #0f0f0f) }' +
    '.is-starting.has-queue #start-cover, .is-opening #start-cover, .lyrics-come #start-cover { display: block }' +
    '.is-opening #container ytlr-surface-page, .is-opening #container ytlr-guide-response, .is-opening #now-playing, .is-opening #container ytlr-player-container, .is-opening #container ytlr-watch-page { opacity: 0 !important; transition: none !important; animation: none !important }' +
    // Where YouTube has the cover beside the lyrics.
    '.lyrics-come.lyrics-come #start-cover { left: 66.25vw; top: 11.875vw; width: 18.75vw; height: 18.75vw } .lyrics-come [dir=rtl] #start-cover { left: auto; right: 66.25vw }' +
    '.lyrics-come ytlr-audio-player-overlay > * { opacity: 0 !important }' +
    // YouTube has the lyrics go on behind the buttons and the row below.
    '.over-lyrics ytlr-lyrics-container { -webkit-mask-image: linear-gradient(#000 33.5vw, transparent 36vw) }' +
    '.row-over-lyrics ytlr-lyrics-container { -webkit-mask-image: linear-gradient(#000 17vw, transparent 20vw) }' +
    '.row-over-lyrics.row-over-lyrics.row-over-lyrics ytlr-audio-player-overlay ytlr-thumbnail-details { transform-origin: 50% 0; transform: scale(.5) !important }' +
    '.has-album #start-cover { left: 13.4vw; top: 5vw; width: 29.2vw; height: 29.2vw }' +
    '.has-album [dir=rtl] #start-cover { left: auto; right: 13.4vw }' +
    '#start-info { position: fixed; z-index: 97; left: 0; top: 0; width: 100%; height: 100%; pointer-events: none; color: #f1f1f1; font-family: Roboto, "Noto Sans", Arial, sans-serif; text-shadow: 0 0 .1vw #000, 0 0 .4vw rgba(0, 0, 0, .6) }' +
    '#start-info > b, #start-info > span { position: absolute; left: 5vw; width: 44vw; overflow: hidden; white-space: nowrap; text-overflow: ellipsis }' +
    '#start-info > b { top: 5vw; font: 700 2.25vw/2.9vw Roboto, "Noto Sans", Arial, sans-serif } #start-info > span { top: 8.5vw; font-size: 1.25vw; line-height: 1.8vw }' +
    '[dir=rtl] #start-info > b, [dir=rtl] #start-info > span { left: auto; right: 5vw }' +
    '.has-album #start-info > b, .has-album #start-info > span { display: none }' +
    '#start-info:not(.title) > b, #start-info:not(.title) > span, #start-info:not(.buttons) > s, #start-info:not(.buttons) > i { display: none }' +
    '.no-title ytlr-watch-metadata { opacity: 0 !important }' +
    '.has-queue.no-title #queue { opacity: 1 } html:not(.has-queue):not(.lyrics-come):not(.is-opening) #start-info { display: none }' +
    '#start-info > .main::before { content: ""; position: absolute; left: 1.9vw; top: 1.75vw; width: .35vw; height: 1.5vw; border: solid #0f0f0f; border-width: 0 .42vw }' +
    '#start-info > s { position: absolute; left: 5vw; right: 5vw; top: 36.9vw; height: .42vw; border-radius: .2vw; background: rgba(255, 255, 255, .3) }' +
    '#start-info > i { position: absolute; top: 41vw; width: 3.75vw; height: 3.75vw; margin: -1.875vw 0 0 -1.875vw; border-radius: 50%; background: rgba(255, 255, 255, .1) }' +
    '#start-info > .main { width: 5vw; height: 5vw; margin: -2.5vw 0 0 -2.5vw; background: #f1f1f1 }' +
    '#picture { position: fixed; z-index: 98; left: 0; top: 0; width: 100%; height: 100%; pointer-events: none }' +
    '#queue { display: none; position: fixed; z-index: 99; left: 54vw; top: 5vw; width: 41vw; height: 27.2vw; overflow: hidden;' +
    ' color: #fff; font: 1.25vw/1.3 Roboto, "Noto Sans", Arial, sans-serif; transition: opacity .4s; padding: .5vw;' +
    ' text-shadow: 0 0 .1vw #000, 0 0 .3vw rgba(0, 0, 0, .7), 0 0 .6vw rgba(0, 0, 0, .5) }' +
    '[dir=rtl] #queue { left: 5vw }' +
    '.has-queue #queue { display: block }' +
    '.queue-idle #queue { opacity: .45 }' +
    '#queue > div { transition: transform .25s ' + EASE + ' }' +
    '#queue > s { position: absolute; left: .5vw; right: .5vw; top: .5vw; height: 4.2vw; border-radius: .7vw; box-shadow: 0 0 0 .3vw #f1f1f1; opacity: 0; transition: opacity .15s }' +
    '#queue > s.is-on { opacity: 1 } #queue > s.moves { transition: transform .2s ' + EASE + ', opacity .15s }' +
    '.has-album #queue > s { height: 2.6vw }' +
    '#queue > div > div { position: relative; box-sizing: border-box; height: 4.2vw; margin-bottom: .4vw; padding: .5vw 5.5vw .5vw 4.6vw; border-radius: .7vw }' +
    '#queue i { position: absolute; left: .5vw; top: .5vw; width: 3.2vw; height: 3.2vw; border-radius: .4vw; background: rgba(24, 24, 30, .4) center / cover }' +
    '#queue b, #queue span { display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font-weight: 500 }' +
    '#queue span { color: rgba(255, 255, 255, .85); font-size: 1.1vw; font-weight: 400 }' +
    '#queue u { position: absolute; right: 1vw; top: 1.35vw; color: rgba(255, 255, 255, .85); font-size: 1.1vw; text-decoration: none }' +
    '#queue .playing { background: rgba(255, 255, 255, .16) }' +
    '#queue .chosen { background: rgba(24, 24, 30, .5) }' +
    // An album: its cover takes the left half, and the title is over the songs.
    '.has-album ytlr-audio-player-overlay > div:last-child { position: static !important; transform: none !important }' +
    '.has-album ytlr-audio-player-overlay ytlr-thumbnail-details { position: absolute !important; left: 13.4vw; top: 5vw; margin: 0 !important; width: 29.2vw !important; height: 29.2vw !important; transform: none !important; background-size: cover !important; background-position: center !important; box-shadow: 0 .8vw 3vw rgba(0, 0, 0, .45) }' +
    '.has-album [dir=rtl] ytlr-audio-player-overlay ytlr-thumbnail-details { left: auto; right: 13.4vw }' +
    '.has-album ytlr-watch-metadata { position: relative; left: 49.5vw }' +
    '.has-album [dir=rtl] ytlr-watch-metadata { left: -49.5vw }' +
    '.has-album ytlr-video-title-tray { max-width: 40vw }' +
    '.has-album ytlr-video-title-tray > div { overflow: hidden; white-space: nowrap; text-overflow: ellipsis }' +
    '.has-album ytlr-video-title-tray > div yt-formatted-string { display: inline; white-space: nowrap }' +
    // Only the album's name; the song is marked in the list.
    '.has-album ytlr-video-title-tray > div:last-child, .has-album-name ytlr-watch-metadata { visibility: hidden !important }' +
    '#album { display: none; position: fixed; z-index: 99; left: 54.5vw; top: 5vw; width: 40.5vw; overflow: hidden; white-space: nowrap; text-overflow: ellipsis;' +
    ' color: #f1f1f1; font: 700 2.25vw/2.9vw Roboto, "Noto Sans", Arial, sans-serif; text-shadow: 0 0 .1vw #000, 0 0 .2vw #000, 0 0 .4vw rgba(0, 0, 0, .8), 0 0 .8vw rgba(0, 0, 0, .7) }' +
    '[dir=rtl] #album { left: 5vw }' +
    '.has-album-name #album { display: block }' +
    '.has-album #queue { top: 8.6vw; height: 24.7vw }' +
    '.has-album #queue > div > div { height: 2.6vw; margin-bottom: .5vw; padding: .45vw 5.5vw .4vw 3.6vw; overflow: hidden; white-space: nowrap; text-overflow: ellipsis }' +
    '.has-album #queue i { left: 0; top: .45vw; width: 2.9vw; height: auto; background: none; color: rgba(255, 255, 255, .85); font-style: normal; text-align: center }' +
    '.has-album #queue b, .has-album #queue span { display: inline }' +
    '.has-album #queue span:not(:empty)::before { content: " \\2022  " }' +
    '.has-album #queue u { top: .55vw }' +
    // With the list hidden, the cover grows and the song's name is beside it.
    bigCover('', 'translate(-.13vw, -5.78vw)', 1.632) + bigCover('.has-album', 'translate(-.1vw, -.7vw)', 1.048) +
    '#big-info { position: fixed; z-index: 99; left: 48.6vw; top: 3.6vw; width: 45vw; height: 30.6vw; display: -webkit-box; -webkit-box-orient: vertical; -webkit-box-pack: center;' +
    ' pointer-events: none; color: #fff; font: 400 1.9vw/2.5vw Roboto, "Noto Sans", Arial, sans-serif; text-shadow: 0 0 .1vw rgba(0, 0, 0, .8), 0 .1vw .8vw rgba(0, 0, 0, .55);' +
    ' opacity: 0; visibility: hidden; transform: translateX(2.4vw); transition: opacity .2s, transform .34s ' + EASE + ', visibility .2s }' +
    '.big-cover #big-info { opacity: 1; visibility: visible; transform: none }' +
    '[dir=rtl] #big-info { left: 6.4vw }' +
    '#big-info > * { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 1; overflow: hidden; font-style: normal }' +
    '#big-info > b { -webkit-line-clamp: 3; font-size: 3.5vw; line-height: 4.3vw; font-weight: 700; margin-bottom: 1.1vw }' +
    '#big-info > i { margin-top: .5vw; font-size: 1.45vw; line-height: 2vw; color: rgba(255, 255, 255, .75) }' +
    '.big-cover.big-cover.big-cover #queue, .big-cover.big-cover.big-cover #album { opacity: 0; visibility: hidden; transform: translateX(2.4vw); transition: opacity .15s, transform .3s, visibility .15s }' +
    '.big-cover.big-cover ytlr-watch-metadata, .big-cover #start-info > b, .big-cover #start-info > span { visibility: hidden !important }' +
    // Shuffle and Repeat on each side of Previous and Next, with a dot when they're on.
    'ytlr-player-actions-container { position: relative }' +
    '[data-button] { position: relative } [data-gone=yes] { display: none !important }' +
    '[data-moved-from] { position: static !important }' +
    '[data-moved] { position: absolute !important; top: .625vw; margin: 0 !important }' +
    '[data-moved=shuffle] { left: 33.125vw }' +
    '[data-moved=repeat] { left: 53.125vw }' +
    '[dir=rtl] [data-moved=shuffle] { left: auto; right: 33.125vw }' +
    '[dir=rtl] [data-moved=repeat] { left: auto; right: 53.125vw }' +
    '[data-moved=repeat] yt-button-container:not(.zylon-focus) { background: #373737 }' +
    '[data-on=yes]::after, [data-on=one]::after { content: ""; position: absolute; left: 50%; bottom: .4vw; width: .4vw; height: .4vw; margin-left: -.2vw; border-radius: 50%; background: #ff2d55 }' +
    '[data-on=one]::before { content: "1"; position: absolute; z-index: 1; right: 0; top: 0; width: 1.3vw; border-radius: 50%; background: #ff2d55; color: #fff; font: 500 .9vw/1.3vw Roboto, Arial, sans-serif; text-align: center }' +
    'ytlr-guide-entry-renderer:hover ytlr-button:not(.zylon-focus) { background: rgba(255, 255, 255, .1) !important }'
    // Liquid Glass. YouTube's class names change, so this goes by element names.
    // The player page has no background, as the TV shows the video behind it.
    // Movement, all of it done by the TV's graphics chip. Off with Animations.
    + '.is-lively ytlr-tile-renderer > ytlr-tile-header-renderer, .is-lively yt-button-container, .is-lively ytlr-text-box { transition: transform .28s ' + SPRING + ' }' +
    '.is-lively ytlr-tile-renderer.zylon-focus > ytlr-tile-header-renderer { transform: scale(1.045) }' +
    // The edge of a playlist's songs is right beside them.
    'ytlr-two-column-renderer ytlr-tile-header-renderer { transform-origin: 0 50% } [dir=rtl] ytlr-two-column-renderer ytlr-tile-header-renderer { transform-origin: 100% 50% }' +
    '.is-lively ytlr-two-column-renderer ytlr-tile-renderer.zylon-focus > ytlr-tile-header-renderer { transform: scale(1.015) }' +
    // See markEdge. The gap to the next one is 1.875vw.
    '[data-edge] > ytlr-tile-header-renderer { transform-origin: 0 50% } [dir=rtl] [data-edge] > ytlr-tile-header-renderer { transform-origin: 100% 50% }' +
    '.is-lively ytlr-tile-renderer[data-edge].zylon-focus > ytlr-tile-header-renderer { transform: scale(1.03) }' +
    'ytlr-tile-renderer[data-edge=cut].zylon-focus > ytlr-tile-header-renderer { transform: translateX(.45vw) }' +
    '[dir=rtl] ytlr-tile-renderer[data-edge=cut].zylon-focus > ytlr-tile-header-renderer { transform: translateX(-.45vw) }' +
    '.is-lively ytlr-tile-renderer[data-edge=cut].zylon-focus > ytlr-tile-header-renderer { transform: translateX(.45vw) scale(1.02) }' +
    '[dir=rtl] .is-lively ytlr-tile-renderer[data-edge=cut].zylon-focus > ytlr-tile-header-renderer, .is-lively [dir=rtl] ytlr-tile-renderer[data-edge=cut].zylon-focus > ytlr-tile-header-renderer { transform: translateX(-.45vw) scale(1.02) }' +
    '.is-lively.is-pressed.is-pressed ytlr-tile-renderer.zylon-focus > ytlr-tile-header-renderer { transform: scale(.97); transition-duration: .09s }' +
    '.is-lively ytlr-audio-player-overlay ytlr-thumbnail-details { transition: transform .45s ' + SPRING + ' }' +
    '.is-lively.is-paused ytlr-audio-player-overlay ytlr-thumbnail-details { transform: scale(.9) !important }' +
    '@keyframes page-comes { from { opacity: 0; transform: translateY(1.6vw) } }' +
    '.is-lively ytlr-tv-browse-renderer { animation: page-comes .32s ' + EASE + ' }' +
    '@keyframes list-comes { from { opacity: 0; transform: translateX(2.4vw) } }' +
    '.is-lively #queue, .is-lively #album { animation: list-comes .34s ' + EASE + ' }' +
    '@keyframes cover-comes { from { opacity: 0; transform: scale(.86) } }' +
    '.is-lively #start-cover { animation: cover-comes .24s ' + SPRING + ' }'
    // Liquid Glass' layer of colour.
    + '#cover-background { display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; z-index: -1; pointer-events: none }' +
    '#cover-background > canvas { position: absolute; top: 0; left: 0; width: 100%; height: 100% }' +
    // In the player: over the video, and under YouTube's player without video.
    '.liquid-glass.is-lit body #cover-background { display: block; z-index: 1 }' +
    '.is-lit.is-switching #cover-background { animation: comes .25s ease-out }' +
    '.liquid-glass.is-lit.is-held body #cover-background { z-index: 97 }' +
    glass('ytlr-audio-player-overlay', 'background: none').replace('.liquid-glass', '.liquid-glass.is-lit') +
    // YouTube's own, which comes a moment later and is light with a light cover.
    glass('ytlr-audio-player-overlay > div:first-child:not(:last-child)', 'visibility: hidden').replace('.liquid-glass', '.liquid-glass.is-lit') +
    '.liquid-glass body:not(.WEB_PAGE_TYPE_WATCH) #cover-background { display: block }' +
    glass('body:not(.WEB_PAGE_TYPE_WATCH) #container', 'background: none') +
    glass('ytlr-surface-page::before', 'background: none') +
    // Some pages have their cover here, over the whole screen.
    glass('ytlr-surface-page', 'background: none') +
    glass('ytlr-welcome-immersive-value-prop', 'background: none') +
    glass('ytlr-channel-header-renderer > div > div', 'background-color: transparent') +
    glass('ytlr-tv-secondary-nav-renderer > div > div', 'background: none') +
    glass('ytlr-guide-response > div', 'background: rgba(26, 26, 32, .88); box-shadow: inset -1px 0 rgba(255, 255, 255, .22)') +
    glass('yt-overlay-toast-renderer', PANEL) +
    glass('ytlr-animated-overlay > div:nth-child(2)', PANEL) +
    glass('ytlr-text-box', BUTTON + '; box-shadow: ' + RIM) +
    // The same outline as YouTube's on covers, instead of black text on glass.
    glass('ytlr-text-box.zylon-focus', 'box-shadow: 0 0 0 .4375vw #f1f1f1') +
    glass('ytlr-text-box.zylon-focus *', 'color: #fff') + glass('ytlr-text-box.zylon-focus *::before', 'color: #fff') +
    // The search keyboard: Space, Clear and Search, and the letters like \u00c6 above a letter.
    glass('yt-keyboard-key', 'border-radius: .5vw') +
    glass('yt-keyboard-key-list yt-keyboard-key:not(.zylon-focus)', BUTTON + '; color: #fff') +
    glass('yt-keyboard-key-variations', PANEL + '; border-radius: .5vw') +
    glass('yt-keyboard-key-variations yt-keyboard-key:not(.zylon-focus)', 'background: none; color: #fff') +
    // The small labels under covers and on them.
    glass('yt-metadata-row yt-badge', BUTTON + '; color: #fff') +
    glass('yt-thumbnail-badge-view-model yt-badge', 'background: rgba(0, 0, 0, .55)') +
    glass('ytlr-grid-button-renderer::before', BUTTON) +
    glass('yt-button-container', BUTTON + '; box-shadow: ' + RIM) +
    glass('.WEB_PAGE_TYPE_WATCH yt-button-container', ON_VIDEO) +
    glass('yt-button-container[aria-checked=true]', 'background: rgba(255, 45, 85, .45)') +
    glass('ytlr-playback-preview > div > div', PANEL) +
    // Groups of buttons on one pill: the pill is the glass, not each button.
    glass(GROUPS[0], ON_VIDEO) + glass(GROUPS[1], BUTTON + '; box-shadow: ' + RIM) +
    glass('.WEB_PAGE_TYPE_WATCH ' + GROUPS[1], ON_VIDEO) +
    glass(GROUPS[0] + ' yt-button-container:not(.zylon-focus)', 'background: none; box-shadow: none') +
    glass(GROUPS[1] + ' yt-button-container:not(.zylon-focus)', 'background: none; box-shadow: none') +
    glass('ytlr-player-actions-container > div:last-child > div [data-moved=repeat] yt-button-container:not(.zylon-focus)', ON_VIDEO) +
    glass('ytlr-button.zylon-focus', FOCUSED) +
    // The left menu draws the highlight in its own element, behind the button.
    glass('ytlr-guide-entry-renderer.zylon-focus > div > div', FOCUSED + '; border-radius: 1.4vw') +
    // YouTube's grey is for a black background.
    glass('ytlr-tile-renderer:not(.zylon-focus) ytlr-tile-metadata-renderer yt-formatted-string', 'color: rgba(255, 255, 255, .78)') +
    glass('ytlr-tile-renderer.zylon-focus ytlr-tile-metadata-renderer ytlr-line yt-formatted-string', 'color: rgba(255, 255, 255, .85)') +
    glass('ytlr-guide-entry-renderer ytlr-button.zylon-focus', 'background: none; box-shadow: none') +
    glass('ytlr-button.zylon-focus *', 'color: #fff') +
    glass('yt-button-container.zylon-focus', FOCUSED) + glass('yt-button-container.zylon-focus *', 'color: #fff') +
    glass('.WEB_PAGE_TYPE_WATCH yt-button-container.zylon-focus', 'background: rgba(255, 255, 255, .94)') +
    glass('.WEB_PAGE_TYPE_WATCH yt-button-container.zylon-focus *', 'color: #0f0f0f') +
    // No blur of its own: the background behind it is blurred already, and blurring
    // it here slows down everything that moves.
    glass('body:not(.WEB_PAGE_TYPE_WATCH) ytlr-guide-response > div', 'background: none; box-shadow: none') +
    // The menu floats over the page, with room around it: one glass for the icons, and
    // YouTube's sliding one for the open menu.
    '.liquid-glass ytlr-guide-response > div[idomkey]:first-of-type::before, .liquid-glass ytlr-guide-response > div:nth-last-of-type(2)::before { content: ""; position: absolute; top: 1.2vw; bottom: 1.2vw; left: .8vw; right: -.35vw;' +
    ' border-radius: 2vw; background: ' + SHINE + ', rgba(30, 30, 38, .34); box-shadow: ' + RIM + ', 0 .6vw 2.4vw rgba(0, 0, 0, .25); transition: opacity .2s }' +
    '.liquid-glass ytlr-guide-response.zylon-focus > div[idomkey]:first-of-type::before, .liquid-glass ytlr-guide-response:not(.zylon-focus) > div:nth-last-of-type(2)::before { opacity: 0 }' +
    glass('#now-playing.song:not(.alone)', FOCUSED + '; border-radius: 1.4vw; color: #fff') +
    glass('#now-playing.alone.song', 'background: ' + SHINE + ', rgba(44, 44, 54, .9)') +
    glass('#now-playing.alone.pause', 'background: ' + SHINE + ', rgba(44, 44, 54, .9); box-shadow: ' + RIM) +
    glass('#start-info > i:not(.main)', ON_VIDEO) +
    glass('#queue .playing', 'background: ' + SHINE + ', rgba(255, 255, 255, .06); box-shadow: ' + RIM) +
    // With animations there's a wider one behind it, for a soft edge.
    glass('body ytlr-guide-response > div[idomkey]:first-of-type', 'background: none; box-shadow: none') +
    // So covers scrolled out of the way don't show through it. It's 8.125vw wide.
    '.liquid-glass.has-menu ytlr-tv-browse-renderer { clip-path: inset(-100vh -100vw -100vh 8.125vw) }' +
    '.liquid-glass.has-menu [dir=rtl] ytlr-tv-browse-renderer { clip-path: inset(-100vh 8.125vw -100vh -100vw) }';
  function addStyle() {
    document.documentElement.appendChild(style);
    markMenu();
    setGlass(chosenGlass());
    if (chosenAnimations() === '1') document.documentElement.classList.add('is-lively');
    if (!document.body) return;
    new MutationObserver(showGlass).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    // The held picture of the player needs the colours right behind it.
    new MutationObserver(function () {
      document.documentElement.classList[document.getElementById('picture') ? 'add' : 'remove']('is-held');
    }).observe(document.body, { childList: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addStyle);
  else addStyle();

  // YouTube's menu only opens with the arrow keys. Open it for the pointer too, by
  // pressing Left until the menu has the focus, and Right when the pointer leaves.
  // In right-to-left languages the menu is on the right.
  var LEFT = 37;
  var RIGHT = 39;
  var UP = 38;
  var DOWN = 40;
  var openedByPointer = false;
  var waitForExit = false;
  var pointerAt;

  function press(code) {
    sendKey('keydown', code);
    sendKey('keyup', code);
  }

  function sendKey(type, code) {
    var event = document.createEvent('Event');
    event.initEvent(type, true, true);
    event.keyCode = event.which = code;
    (document.activeElement || document.body).dispatchEvent(event);
  }

  function menuHasFocus() {
    return !!document.querySelector('ytlr-guide-response.zylon-focus');
  }

  // The queue beside the cover, when YouTube plays only the audio. YouTube's own row
  // keeps the focus, unseen, so choosing a song works as usual.
  // An album has one big cover, and its songs with their numbers.
  var ALBUM = /^OLAK5uy_/;
  var queueBox = null;
  var albumBox = null;
  var pressing = false;
  var lastRow = -1;
  var markedRows = [];
  var shownSongs = null;

  function chosenSong() {
    // The number is on the song, or on what's around a song and its video.
    var tile = document.querySelector('ytlr-pivot ytlr-horizontal-list-renderer [class*="-item-"].zylon-focus');
    var at = tile && /-item-(\d+)(\s|$)/.exec(tile.className);
    return at ? Number(at[1]) : -1;
  }

  function isShown(element) {
    return !!element && element.offsetHeight > 0 && getComputedStyle(element).visibility !== 'hidden';
  }

  function playerHasFocus() {
    var focused = document.querySelectorAll('.zylon-focus');
    var element = focused[focused.length - 1];
    while (element && element.nodeName !== 'YTLR-WATCH-DEFAULT') element = element.parentElement;
    return !!element;
  }

  // A list you just opened: YouTube still has to say what's in it, but the page you came
  // from had its songs. So the list is there at once.
  var coming = null;

  function noteComing() {
    var id = shownId();
    var list = opening && !opening.isHere ? opening.item.list : (/^#\/watch.*[?&]list=([^&]*)/.exec(window.location.hash) || [])[1];
    // A song of its own has no list, and the one before isn't its.
    if (!list && id && (opening || isWatching()) && !queued(id)) list = 'of ' + id;
    if (!list || list === queueId || (behind && behind.list === list && queue.length)) {
      if (coming) queueChanged = true;
      coming = null;
      return;
    }
    if (coming && coming.list === list) return;
    var seen = {};
    var songs = [songsHere, songsBefore].map(function (all) {
      return all.filter(function (one) {
        var isNew = one.list === list && one.title && !seen[one.id];
        if (isNew) seen[one.id] = true;
        return isNew;
      });
    });
    songs = songs[0].length ? songs[0] : songs[1];
    // A radio starts with the song you opened.
    if (!songs.length && /^RD/.test(list)) songs = songsHere.concat(songsBefore).filter(function (one) { return one.id === id; }).slice(0, 1);
    coming = { list: list, at: Date.now(), songs: songs };
    queueChanged = true;
  }
  window.addEventListener('hashchange', noteComing);

  function isComing() {
    if (coming && Date.now() - coming.at > 6000) {
      coming = null;
      queueChanged = true;
    }
    return !!coming;
  }

  function fillQueue() {
    var queueId = coming ? coming.list : shownList();
    var queue = shownQueue();
    if (!queueBox) {
      queueBox = document.createElement('div');
      queueBox.id = 'queue';
      queueBox.appendChild(document.createElement('div'));
      // The outline, which glides from song to song.
      queueBox.appendChild(document.createElement('s'));
      queueBox.addEventListener('mousemove', function (event) {
        var row = event.target;
        while (row && row.parentNode !== queueBox.firstChild) row = row.parentNode;
        pointsAt = (row && !coming && shownQueue()[Array.prototype.indexOf.call(queueBox.firstChild.children, row)]) || null;
      });
      queueBox.addEventListener('mouseleave', function () { pointsAt = null; });
      document.body.appendChild(queueBox);
      albumBox = document.createElement('div');
      albumBox.id = 'album';
      document.body.appendChild(albumBox);
    }
    albumBox.textContent = coming ? '' : albumName;
    var rows = queueBox.firstChild;
    queueChanged = false;
    var songs = queueId + queue.map(function (item) { return item.id + item.title; }).join();
    if (songs === shownSongs) return;
    shownSongs = songs;
    rows.textContent = '';
    var isAlbum = ALBUM.test(queueId);
    queue.forEach(function (item, i) {
      var row = document.createElement('div');
      var number = isAlbum ? (item.index || i) + 1 : '';
      // On an album, only the songs that aren't just by the same artist need a name.
      var artist = isAlbum && item.artist === queue[0].artist ? '' : item.artist;
      [['i', number], ['b', item.title], ['span', artist], ['u', item.time]].forEach(function (part) {
        row.appendChild(document.createElement(part[0])).textContent = part[1];
      });
      rows.appendChild(row);
    });
    lastRow = -1;
  }

  // YouTube hides the title and buttons after a while. Not when only the audio plays:
  // to YouTube, it looks as if a pointer moves over the player.
  var shownAt = 0;
  var BACK = [27, 461];

  function audioPlayer() {
    return isShown(document.querySelector('ytlr-audio-player-overlay')) &&
      !isShown(document.querySelector('ytlr-lyrics-container')) && document.querySelector('ytlr-watch-default');
  }

  function keepControls() {
    var player = /^#\/watch/.test(window.location.hash) && (audioPlayer() ||
      (startedAt && savedMode() === 'AUDIO' && document.querySelector('ytlr-watch-default')));
    if (!player) return;
    var move = document.createEvent('Event');
    // It doesn't bubble, so it's only for the player itself.
    move.initEvent('mousemove', false, false);
    player.dispatchEvent(move);
    var buttons = document.querySelector('ytlr-player-actions-container');
    if (!buttons || isShown(buttons) || !playerHasFocus() ||
      document.querySelector('ytlr-pivot.zylon-focus') || Date.now() - shownAt < (change || Date.now() - openedAt < 8000 ? 400 : 3000)) return;
    shownAt = Date.now();
    pressing = true;
    press(DOWN);
    pressing = false;
  }

  // YouTube clears the player for every song and starts over at Pause. Until the next
  // one is there, a picture of the player stays, with the next song's name and cover.
  // Then the focus goes back to where it was.
  var picture = null;
  var pictureAt = 0;
  var spot = null;
  var spotPlaying = null;
  var change = null;
  var leftListAt = 0;

  function rowOfButtons() {
    var all = document.querySelectorAll('ytlr-player-actions-container yt-button-container');
    var box = document.querySelector('ytlr-player-actions-container');
    return Array.prototype.filter.call(all, function (button) { return button.offsetWidth > 0 && box.contains(button); })
      .map(function (button) { return { button: button, left: button.getBoundingClientRect().left }; })
      .sort(function (a, b) { return a.left - b.left; })
      .map(function (one) { return one.button; });
  }

  // How far the focus is from Play, as the buttons left of it differ between songs.
  function placeInRow() {
    var play = -1;
    var focused = -1;
    rowOfButtons().forEach(function (button, i) {
      if (button.classList.contains('zylon-focus') || button.querySelector('.zylon-focus')) focused = i;
      for (var up = button; up && up.nodeName !== 'YTLR-PLAYER-ACTIONS-CONTAINER'; up = up.parentElement) {
        if (up.getAttribute('idomkey') === 'playPause') play = i;
      }
    });
    return play >= 0 && focused >= 0 ? focused - play : null;
  }

  function noteSpot() {
    if (opening || change || soon || leftListAt || !document.documentElement.classList.contains('has-queue')) return;
    var row = chosenSong();
    spotPlaying = playingId();
    if (row >= 0) spot = queue[row] && { song: queue[row].id };
    else if (document.querySelector('ytlr-progress-bar.zylon-focus')) spot = { bar: true };
    else {
      var place = placeInRow();
      if (place !== null) spot = { place: place };
    }
  }

  function takePicture() {
    var page = document.querySelector('ytlr-watch-page');
    // Nothing worth keeping while a song opens: YouTube still has grey boxes then.
    if (change || soon || !page || document.documentElement.classList.contains('is-starting') ||
      !document.documentElement.classList.contains('has-queue') ||
      !isShown(document.querySelector('ytlr-player-actions-container')) || Date.now() - pictureAt < 300) return;
    noteSpot();
    var copy = page.cloneNode(true);
    var chosen = page.querySelectorAll('yt-button-container, yt-button-container *');
    var copies = copy.querySelectorAll('yt-button-container, yt-button-container *');
    for (var i = 0; i < chosen.length; i++) {
      if (!chosen[i].classList.contains('zylon-focus')) continue;
      copies[i].style.setProperty('background', window.getComputedStyle(chosen[i]).backgroundColor, 'important');
    }
    var cover = page.querySelector('ytlr-audio-player-overlay ytlr-thumbnail-details');
    if (cover) {
      var looks = window.getComputedStyle(cover);
      copy.querySelector('ytlr-audio-player-overlay ytlr-thumbnail-details').style.setProperty('background',
        '#222 ' + looks.backgroundImage + ' ' + looks.backgroundPosition + ' / ' + looks.backgroundSize + ' no-repeat', 'important');
    }
    Array.prototype.forEach.call(copy.querySelectorAll('ytlr-pivot, video, canvas'), function (one) { one.parentNode.removeChild(one); });
    Array.prototype.forEach.call(copy.querySelectorAll('[id], .zylon-focus'), function (one) {
      one.removeAttribute('id');
      one.classList.remove('zylon-focus');
    });
    copy.classList.remove('zylon-focus');
    picture = document.createElement('div');
    picture.id = 'picture';
    // The cover keeps its size when the player behind goes on to the next song.
    if (document.documentElement.classList.contains('is-covered')) picture.className = 'is-covered';
    picture.appendChild(copy);
    pictureAt = Date.now();
    watchButtons();
  }

  // Up before the next frame when YouTube hides the buttons, so there's no blink.
  var watchedButtons = null;

  function watchButtons() {
    var buttons = document.querySelector('ytlr-player-actions-container');
    if (buttons === watchedButtons) return;
    watchedButtons = buttons;
    new MutationObserver(function () {
      if (!change && (!picture || Date.now() - pictureAt > 3000) && !isShown(buttons) && audioPlayer()) setTimeout(bringBack, 0);
      if (change || !picture || picture.parentNode || Date.now() - pictureAt > 3000 || isShown(buttons) ||
        document.querySelector('ytlr-pivot.zylon-focus') || !audioPlayer()) return;
      var shown = picture;
      document.body.appendChild(shown);
      setTimeout(function () {
        if (!change && !soon && shown.parentNode) shown.parentNode.removeChild(shown);
      }, 400);
    }).observe(buttons, { attributes: true, attributeFilter: ['class'] });
  }

  // YouTube can still hide the buttons once, just after a song opens.
  function bringBack() {
    var buttons = document.querySelector('ytlr-player-actions-container');
    if (change || !buttons || isShown(buttons)) return;
    var place = spot;
    keepControls();
    if (isShown(buttons)) goBackTo(place);
  }

  // Changing songs, YouTube can take the times away, and it only puts them back when the bar
  // shows again in its eyes. Until then there's a copy.
  var timesBefore = null;
  function timesOf(bar) {
    var own = bar.querySelector('[data-own]');
    var times = bar.querySelectorAll('span');
    if (own && times.length > 2) bar.removeChild(own);
    else if (own) return times;
    if (times.length >= 2) {
      timesBefore = times[0].parentElement;
    } else if (!times.length && timesBefore) {
      own = timesBefore.cloneNode(true);
      own.setAttribute('data-own', '');
      bar.appendChild(own);
    }
    return bar.querySelectorAll('span');
  }

  // YouTube's progress bar stands still while the list has the focus, as YouTube thinks
  // it's hidden, and so does the one in the picture. This moves it along.
  function moveBar() {
    var isPicture = !!(picture && picture.parentNode);
    if (!isPicture && !document.documentElement.classList.contains('queue-focus')) return;
    var root = isPicture ? picture : document;
    var player = document.getElementById('ytlr-player__player-container-player');
    var bar = root.querySelector('ytlr-progress-bar');
    if (!bar || !player || !player.getCurrentTime || !player.getVideoData) return;
    // The player can still have the previous song.
    if ((player.getVideoData() || {}).video_id !== playingId() || soon) return;
    var all = player.getDuration();
    var now = Math.min(player.getCurrentTime(), all);
    if (!(all > 0)) return;
    var times = timesOf(bar);
    if (times.length === 2) {
      setText(times[0], clock(now));
      setText(times[1], clock(all));
    }
    var line = bar.firstElementChild && bar.firstElementChild.children[1];
    if (line && /rem$/.test(line.style.width)) line.style.width = 72 * now / all + 'rem';
    // With animations, YouTube stretches and moves them instead.
    if (line && /scaleX/.test(line.style.transform)) {
      line.style.transform = line.style.transform.replace(/scaleX\([^)]*\)/, 'scaleX(' + (now / all).toFixed(5) + ')');
    }
    var knob = bar.querySelector('ytlr-playhead');
    if (knob && /rem$/.test(knob.style.left)) knob.style.left = 72 * now / all - .75 + 'rem';
    if (knob && /translateX/.test(knob.style.transform)) {
      knob.style.transform = 'translateX(' + (/\(-/.test(knob.style.transform) ? -72 : 72) * now / all + 'rem)';
    }
  }
  setInterval(function () {
    try {
      moveBar();
    } catch (e) { /* it stands still */ }
  }, 250);

  function clock(seconds) {
    var s = Math.floor(seconds);
    var two = function (n) { return (n < 10 ? '0' : '') + n; };
    var m = Math.floor(s / 60);
    return (m < 60 ? m : Math.floor(m / 60) + ':' + two(m % 60)) + ':' + two(s % 60);
  }

  // Changes the text without replacing it, so YouTube can go on with it.
  function setText(element, text) {
    var node = element.firstChild;
    if (!node) element.textContent = text;
    else if (node.nodeValue !== text) node.nodeValue = text;
  }

  function nameInPicture(item) {
    var title = picture.querySelector('ytlr-video-title-tray yt-formatted-string');
    if (title) title.textContent = item.title;
    var line = picture.querySelectorAll('ytlr-video-metadata-line yt-formatted-string');
    for (var i = 0; i < line.length; i++) line[i].parentNode.style.display = i ? 'none' : '';
    if (line[0]) line[0].textContent = item.artist;
    var times = picture.querySelectorAll('ytlr-progress-bar span');
    if (times[0]) times[0].textContent = '0:00';
    if (times[1] && item.time) times[1].textContent = item.time;
    var bar = picture.querySelector('ytlr-progress-bar > div');
    if (bar && bar.children[1]) bar.children[1].style.width = '0rem';
    var cover = picture.querySelector('ytlr-audio-player-overlay ytlr-thumbnail-details');
    if (!cover || ALBUM.test(queueId)) return;
    var showIt = function (url) {
      // Over the cover that's drawn on a video.
      cover.style.setProperty('background', '#222 ' + coverStyle(url), 'important');
    };
    // The one from the list is there already.
    if (!item.id) return;
    showIt(smallCover(item.id));
    loadCover(item.id, showIt);
  }

  function startChange() {
    var id = playingId();
    var item = queued(id);
    var isNew = item && (!change || change.id !== id);
    if (!isNew || (!change && (!picture || Date.now() - pictureAt > 3000))) return;
    var last = change;
    if (last) clearInterval(last.timer);
    // On the song that played, it goes along to the next one.
    if (spot && spot.song && queued(spot.song) === queued(spotPlaying)) spot = { song: item.id };
    spotPlaying = id;
    leftListAt = 0;
    change = { id: id, at: Date.now(), keys: last ? last.keys : [], hiddenSince: 0, stable: 0, tries: 0, timer: setInterval(stepChange, 100) };
    shownAt = 0;
    if (soon !== item) nameInPicture(item);
    soon = null;
    if (!picture.parentNode) document.body.appendChild(picture);
    showQueue();
  }

  function endChange() {
    if (!change) return;
    clearInterval(change.timer);
    var keys = change.keys;
    change = null;
    if (picture && picture.parentNode) picture.parentNode.removeChild(picture);
    picture = null;
    showQueue();
    // What was pressed in the meantime.
    keys.forEach(press);
  }

  function stepChange() {
    var now = Date.now();
    var overlay = isShown(document.querySelector('ytlr-audio-player-overlay'));
    var waits = isCoverable(change.id) && savedMode() === 'AUDIO' && versionsOf(change.id);
    change.hiddenSince = overlay || waits ? 0 : change.hiddenSince || now;
    // Somewhere else, a song with a video, or something YouTube has to say.
    if (!/^#\/watch/.test(window.location.hash) || now - change.at > 6000 || (change.hiddenSince && now - change.hiddenSince > 800)) {
      change.keys = [];
      endChange();
      return;
    }
    showQueue();
    markButtons();
    var title = document.querySelector('ytlr-watch-metadata');
    var cover = document.querySelector('ytlr-audio-player-overlay ytlr-thumbnail-details');
    if (!isShown(document.querySelector('ytlr-player-actions-container')) || !title || !title.textContent.trim() ||
      !isShown(cover)) return;
    // Until Shuffle and Repeat have moved too.
    if (now - change.at < 2000 && picture.querySelector('[data-button]') &&
      !document.querySelector('ytlr-player-actions-container [data-button]')) return;
    // YouTube moves the focus itself a moment later, so it has to stay there twice.
    if (isAt(spot)) {
      if (++change.stable > 1) endChange();
    } else {
      change.stable = 0;
      goBackTo(spot);
    }
  }

  function wantedSong(place) {
    var at = queue.indexOf(queued(place.song));
    return at < 0 ? queue.indexOf(queued(playingId())) : at;
  }

  function isAt(place) {
    if (!place || ++change.tries > 12) return true;
    if (place.bar) return !!document.querySelector('ytlr-progress-bar.zylon-focus');
    if (place.song) return chosenSong() >= 0 && chosenSong() === wantedSong(place);
    return placeInRow() === place.place;
  }

  function goBackTo(place) {
    if (!place) return;
    var i;
    pressing = true;
    if (place.bar) {
      press(UP);
    } else if (place.song) {
      var to = wantedSong(place);
      for (i = 0; i < 4 && chosenSong() < 0; i++) press(DOWN);
      var isRtl = document.body.dir === 'rtl';
      for (i = 0; i < 200 && to >= 0 && chosenSong() >= 0 && chosenSong() !== to; i++) {
        var from = chosenSong();
        press((from < to) !== isRtl ? RIGHT : LEFT);
        // YouTube has to draw the next ones first. The rest of the way comes after that.
        if (chosenSong() === from) break;
        if (change) change.tries = 0;
      }
    } else {
      for (i = 0; i < 12; i++) {
        var at = placeInRow();
        if (at === null || at === place.place) break;
        press(at < place.place ? RIGHT : LEFT);
      }
    }
    pressing = false;
  }

  // YouTube may have the next song already, and then doesn't ask for it.
  window.addEventListener('keydown', function (event) {
    if (event.keyCode !== 13 || pressing) return;
    var now = Date.now();
    // Held down, a remote sends the key again and again.
    var isSame = heldAt && now - heldAt < 700;
    if (isSame || change || soon) heldAt = now;
    if (isSame) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
    if (isSame || change || soon) return;
    heldAt = 0;
    takePicture();
    var item = queue[chosenSong()];
    // The one from before is of another song.
    if (Date.now() - pictureAt > 1000) picture = null;
    if (!item || !event.isTrusted) return;
    // YouTube opens a menu if it doesn't hear that you've let go. In the list a song should
    // just play, so YouTube gets a short press however long yours is.
    heldAt = now;
    event.preventDefault();
    event.stopImmediatePropagation();
    // The song you chose is there at once. YouTube needs a moment for it, so it gets the
    // press after that's drawn.
    if (item !== queued(playingId())) {
      if (picture) showSoon(item);
      else if (isShown(document.querySelector('ytlr-lyrics-container')) && savedMode() === 'AUDIO') startOpening(item, ((item.versions && item.versions.AUDIO) || item).id);
    }
    window.requestAnimationFrame(function () {
      setTimeout(function () {
        pressing = true;
        press(13);
        pressing = false;
      }, 0);
    });
  }, true);

  // When OK was last heard, if YouTube doesn't know it's down.
  var heldAt = 0;
  window.addEventListener('keyup', function (event) {
    if (!heldAt || event.keyCode !== 13 || pressing) return;
    heldAt = 0;
    event.stopImmediatePropagation();
  }, true);

  var soon = null;

  function showSoon(item) {
    var shown = picture;
    nameInPicture(item);
    document.body.appendChild(shown);
    soon = item;
    showQueue();
    setTimeout(function () {
      if (soon !== item) return;
      soon = null;
      if (change) return;
      if (shown.parentNode) shown.parentNode.removeChild(shown);
      if (audioPlayer()) goBackTo(spot);
    }, 3000);
  }
  window.addEventListener('mousedown', function () { if (!soon) takePicture(); }, true);
  setInterval(function () {
    var player = document.getElementById('ytlr-player__player-container-player');
    if (!player || !player.getDuration || !/^#\/watch/.test(window.location.hash)) return;
    var left = player.getDuration() - player.getCurrentTime();
    if (left > 0 && left < 2.2 && Date.now() - pictureAt > 900) takePicture();
    // YouTube doesn't go on to the next song while its row has the focus. So the focus
    // leaves the list just before the end, and goes back with the next song.
    if (leftListAt) {
      if (left > 3 || Date.now() - leftListAt > 4000) returnToList();
    } else if (!change && !soon && left < .9 && player.getDuration() > 0 && audioPlayer() && document.querySelector('ytlr-pivot.zylon-focus')) {
      noteSpot();
      leftListAt = Date.now();
      pressing = true;
      for (var i = 0; i < 5 && document.querySelector('ytlr-pivot.zylon-focus'); i++) press(UP);
      pressing = false;
    }
  }, 250);

  function returnToList() {
    leftListAt = 0;
    if (!change && !soon && audioPlayer() && chosenSong() < 0) goBackTo(spot);
  }

  window.addEventListener('keydown', function () {
    if (leftListAt && !change && !pressing) returnToList();
  }, true);

  window.addEventListener('hashchange', function () {
    try {
      startChange();
    } catch (e) { /* the song changes the way YouTube does it */ }
  });
  ['keydown', 'keyup'].forEach(function (type) {
    window.addEventListener(type, function (event) {
      if (!(change || soon) || pressing) return;
      if (BACK.indexOf(event.keyCode) >= 0) {
        if (change) change.keys = [];
        if (type === 'keydown') endChange();
        return;
      }
      if (event.keyCode !== 13 && (event.keyCode < LEFT || event.keyCode > DOWN)) return;
      // YouTube knows that this one is down, so it needs to know that it's up again.
      if (type === 'keyup' && event.keyCode === 13) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (type === 'keyup') return;
      if (spot && spot.song) moveMeanwhile(event.keyCode);
      else if (change && change.keys.length < 5) change.keys.push(event.keyCode);
    }, true);
  });

  // YouTube turns a click into OK for whatever has the focus, which isn't the song you
  // point at. So it doesn't get to see clicks on the list.
  ['mousedown', 'mouseup', 'click'].forEach(function (type) {
    window.addEventListener(type, function (event) {
      var row = event.target;
      while (row && queueBox && row.parentNode !== queueBox.firstChild) row = row.parentNode;
      if (!queueBox || !queueBox.contains(event.target)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (type !== 'mousedown' || event.button) return;
      var to = row && queue[Array.prototype.indexOf.call(queueBox.firstChild.children, row)];
      if (!to || !to.id || to === (soon || queued(playingId()))) return;
      // The song you click is there at once, just like with OK.
      if (spot && spot.song) spot = { song: to.id };
      if (!change && !soon && picture) showSoon(to);
      play(to);
    }, true);
  });

  // The list keeps working while a song loads. YouTube's focus follows when it's there.
  function moveMeanwhile(code) {
    var at = wantedSong(spot);
    if (code === 13) {
      var item = queue[at];
      if (item && item !== (soon || queued(playingId()))) play(item);
      return;
    }
    if (code === LEFT) spot = { place: 0 };
    else if (code !== RIGHT) {
      var to = queue[at + (code === DOWN ? 1 : -1)];
      if (to) spot = { song: to.id };
    }
    if (change) change.stable = change.tries = 0;
    showQueue();
  }

  function play(item) {
    var version = (item.versions && item.versions[wantedVersion()]) || item;
    window.location.hash = '#/watch?v=' + version.id + '&list=' + (version.list || queueId);
  }

  function shownQueue() {
    return coming ? coming.songs : queue;
  }

  function shownList() {
    return coming ? coming.list : queueId;
  }

  // What's beside the cover when the list is hidden: the song, the artist and the album.
  var bigInfo = null;

  function showBigInfo(isEarly) {
    if (!bigInfo) {
      bigInfo = boxWith('big-info', ['b', 'span', 'i']);
      document.body.appendChild(bigInfo);
      // So it comes in with the cover the first time too.
      if (bigInfo.offsetHeight < 0) return;
    }
    var id = shownId();
    var song = soon || (opening && opening.item) || shownQueue().concat(songsHere, songsBefore).filter(function (one) { return one.title && (one.id === id || one.otherId === id); })[0];
    var page = document.querySelector('ytlr-watch-metadata');
    var texts = song ? [song.title, song.artist] : ['ytlr-video-title-tray yt-formatted-string', 'ytlr-video-metadata-line yt-formatted-string'].map(function (name) {
      var from = page && page.querySelector(name);
      return from ? from.textContent : '';
    });
    var album = (ALBUM.test(shownList()) && !isEarly && albumName) || albumOf(song ? song.id : id);
    texts.push(album === texts[0] ? '' : album);
    texts.forEach(function (text, i) { if (bigInfo.children[i].textContent !== (text || '')) bigInfo.children[i].textContent = text || ''; });
  }

  function showQueue() {
    var root = document.documentElement.classList;
    var isEarly = isComing();
    var queue = shownQueue();
    var queueId = shownList();
    var watching = (opening || isWatching()) && (isEarly || queue.length > 0) &&
      // YouTube's own row is better than a list without names.
      queue.filter(function (item) { return item.title; }).length * 2 >= queue.length;
    // Not over lyrics, or anything YouTube opens on top of the player.
    var waits = lyricsToCome();
    var show = ((change || soon) && queue.length > 0) || watching && !waits &&
      (opening || root.contains('is-starting') || isShown(document.querySelector('ytlr-audio-player-overlay'))) &&
      (!isShown(document.querySelector('ytlr-lyrics-container')) || (opening && withLyrics[opening.id] === false)) &&
      (opening || playerHasFocus());
    var isAlbum = ALBUM.test(queueId);
    var wasShown = root.contains('has-queue');
    root[waits ? 'add' : 'remove']('lyrics-come');
    root[show ? 'add' : 'remove']('has-queue');
    lightPlayer();
    root[show && isAlbum ? 'add' : 'remove']('has-album');
    root[show && isAlbum && (isEarly || albumName) ? 'add' : 'remove']('has-album-name');
    keepControls();
    if (!show) {
      root.remove('big-cover');
      return;
    }
    if (document.querySelector('ytlr-player-actions-container')) watchButtons();
    var isNew = queueChanged || !queueBox;
    if (isNew) fillQueue();
    noteSpot();
    var chosen = chosenSong();
    // Still where it was, until the next song is there.
    if ((change || soon || leftListAt) && spot && spot.song) chosen = queue.indexOf(queued(spot.song));
    var inQueue = !!((change || soon || leftListAt) && spot && spot.song) || !!document.querySelector('ytlr-pivot.zylon-focus');
    root[inQueue ? 'add' : 'remove']('queue-focus');
    // You can still go down to the list. Then it's there for as long as you're in it.
    if (listIsHidden) showBigInfo(isEarly);
    root[listIsHidden && !inQueue ? 'add' : 'remove']('big-cover');
    var title = document.querySelector('ytlr-watch-metadata');
    if (title) title.parentNode.setAttribute('data-has-title', '');
    root[!inQueue && !isShown(document.querySelector('ytlr-player-actions-container')) ? 'add' : 'remove']('queue-idle');

    var id = shownId();
    var playing = -1;
    queue.forEach(function (item, i) { if (playing < 0 && id && (item.id === id || item.otherId === id)) playing = i; });
    if (soon && queue.indexOf(soon) >= 0) playing = queue.indexOf(soon);
    var rows = queueBox.firstChild;
    var fit = isAlbum ? 8 : 6;
    var at = chosen >= 0 ? chosen : Math.max(playing, 0);
    if (inQueue && chosen < 0) at = 0;
    var first = Math.max(0, Math.min(at - (inQueue ? 2 : 1), queue.length - fit));
    if (first !== lastRow) {
      // A new list starts at its place instead of scrolling there.
      if (isNew || !wasShown) rows.style.transition = 'none';
      rows.style.transform = 'translateY(-' + first * (isAlbum ? 3.1 : 4.6) + 'vw)';
      if ((isNew || !wasShown) && rows.offsetHeight >= 0) rows.style.transition = '';
    }
    lastRow = first;
    var ring = queueBox.lastChild;
    if (!wasShown) ring.className = '';
    var ringAt = 'translateY(' + (chosen - first) * (isAlbum ? 3.1 : 4.6) + 'vw)';
    if (chosen >= 0 && ring.style.transform !== ringAt) {
      // It doesn't glide in from where it was last time.
      ring.className = ring.className ? 'is-on moves' : '';
      ring.style.transform = ringAt;
    }
    if (chosen < 0) ring.className = '';
    else if (!ring.className) ring.className = 'is-on';
    // Only the rows around the ones you see, and the ones that were marked.
    var look = function (i) {
      var row = rows.children[i];
      if (!row) return;
      var name = (i === chosen ? 'chosen' : '') + (i === playing ? ' playing' : '');
      if (row.className !== name) row.className = name;
      var cover = row.firstChild;
      if (!isAlbum && i >= first - 4 && i < first + 14 && !cover.style.backgroundImage && queue[i] && queue[i].id) {
        cover.style.backgroundImage = 'url(' + smallCover(queue[i].id) + ')';
      }
    };
    markedRows.concat(chosen, playing).forEach(look);
    for (var i = Math.max(0, first - 4); i < first + 14; i++) look(i);
    markedRows = [chosen, playing];
  }
  setInterval(function () {
    showQueue();
    if (startInfo && startInfo.parentNode) showInfo();
  }, 500);

  function clearLyrics() {
    var root = document.documentElement.classList;
    var hasThem = isWatching() && isShown(document.querySelector('ytlr-lyrics-container'));
    if (hasThem) noteLyrics();
    var isRow = hasThem && !!document.querySelector('ytlr-pivot.zylon-focus');
    var isOver = hasThem && !isRow && isShown(document.querySelector('ytlr-player-actions-container'));
    if (root.contains('row-over-lyrics') !== isRow) root[isRow ? 'add' : 'remove']('row-over-lyrics');
    if (root.contains('over-lyrics') !== isOver) root[isOver ? 'add' : 'remove']('over-lyrics');
  }
  setInterval(clearLyrics, 200);
  window.addEventListener('keydown', function () {
    if (isWatching() && lyricsAreOn) setTimeout(clearLyrics, 0);
  }, true);

  // A song and its video are two separate videos to YouTube, so switching between them
  // loads the other one. This has YouTube's player get it ready while the first plays.
  // The player asks YouTube's app for the sign-in each time, so Premium applies.
  var readyFor = null;
  var sameId = null;
  var sameFor = 0;

  function readyOther() {
    if (isCoverable(playingId()) || !/^#\/watch/.test(window.location.hash)) return;
    var player = document.getElementById('ytlr-player__player-container-player');
    if (!player || !player.preloadVideoByPlayerVars || !player.getVideoData || player.getPlayerState() !== 1) return;
    var id = (player.getVideoData() || {}).video_id;
    // Just after a switch, the player still has the previous one for a moment.
    sameFor = id === sameId ? sameFor + 1 : 0;
    sameId = id;
    if (window.location.hash.indexOf('v=' + id) > 0 || sameFor > 3) noteVersion(id);
    // Not right away, so it doesn't slow down the start of the song.
    if (!id || id === readyFor || restsAt || player.getCurrentTime() < 3) return;
    readyFor = id;
    var both = versionsOf(id);
    var other = both && !both.isAlone && (both.AUDIO.id === id ? both.VIDEO : both.AUDIO);
    var item = other ? null : queue.filter(function (one) { return one.otherId && (one.id === id || one.otherId === id); })[0];
    if (!other && !item) return;
    ready = [];
    // The video if it's the song that plays, and the song if it's the video.
    var isSong = other ? other === both.AUDIO : !AUDIO_ONLY.test(typeOf(id) || '');
    preload(player, other ? { video_id: other.id, list: other.list || queueId } :
      { video_id: item.id === id ? item.otherId : item.id, list: item.list || queueId }, isSong && !isSeamless() && !soundFailed());
  }
  // The song you stop at or point at in the list is most likely the next one.
  var restsAt = null;
  var restsSince = 0;
  var pointsAt = null;

  function readyChosen() {
    var player = document.getElementById('ytlr-player__player-container-player');
    var item = !change && !soon && (audioPlayer() || isShown(document.querySelector('ytlr-lyrics-container'))) && (queue.indexOf(pointsAt) >= 0 ? pointsAt : queue[chosenSong()]);
    if (!item || item === queued(playingId()) || !player || !player.preloadVideoByPlayerVars ||
      player.getPlayerState() !== 1 || player.getCurrentTime() < 1) {
      restsAt = null;
      return;
    }
    if (restsAt !== item) {
      // The next one the same way is likely to follow.
      var way = queue.indexOf(item) < queue.indexOf(restsAt || queued(playingId())) ? -1 : 1;
      goesTo = item === pointsAt ? null : queue[queue.indexOf(item) + way];
      restsAt = item;
      restsSince = Date.now();
      return;
    }
    // Not while the list still moves: that's when it would be seen to stutter.
    if (Date.now() - restsSince < 220) return;
    if (makeReady(player, item)) {
      restedAt = Date.now();
      // Its title, buttons and lyrics, too.
      setTimeout(function () {
        if (restsAt === item) askEarly((item.versions && item.versions[wantedVersion()]) || item);
      }, 30);
      return;
    }
    if (Date.now() - restedAt > 1000 && goesTo && goesTo !== queued(playingId())) makeReady(player, goesTo);
  }

  // Opening a song mostly takes as long as YouTube needs to load it. So on the other
  // pages, too, the song you stop at is loaded beforehand.
  var songsHere = [];
  // Of the pages before, as YouTube can show one again without loading it.
  var songsBefore = [];
  // The same for what opens a page, such as a playlist.
  var tilesHere = [];
  var tilesBefore = [];
  var stopsAt = null;
  var stoppedAt = 0;

  function noteSongs(part) {
    if (!part || typeof part !== 'object') return;
    var tile = part.tileRenderer || part.lockupViewModel;
    if (tile) {
      var one = song(part);
      one.texts = [];
      textsIn(tile.header, one.texts);
      textsIn(tile.metadata, one.texts);
      if (one.id && one.command && one.command.watchEndpoint) songsHere.push(one);
      else if (one.command && one.command.browseEndpoint) tilesHere.push(one);
      return;
    }
    Object.keys(part).forEach(function (key) { noteSongs(part[key]); });
  }

  function textsIn(part, texts) {
    if (!part || typeof part !== 'object') return;
    var text = !Array.isArray(part) && textOf(part);
    if (typeof text === 'string' && text) texts.push(text.trim());
    Object.keys(part).forEach(function (key) { textsIn(part[key], texts); });
  }

  // Pages don't say which song is where, so this goes by everything a tile says.
  function textsOn(tile) {
    var texts = [];
    Array.prototype.forEach.call(tile.querySelectorAll('yt-formatted-string'), function (one) {
      var text = one.textContent.trim();
      if (text) texts.push(text);
    });
    return texts;
  }

  // Asks for the page a tile opens.
  function askForPageOf(tile) {
    var texts = textsOn(tile);
    if (!texts.length) return;
    var fits = [tilesHere, tilesBefore].map(function (tiles) {
      return tiles.filter(function (one) {
        return texts.every(function (text) { return one.texts.indexOf(text) >= 0; });
      });
    });
    fits = fits[0].length ? fits[0] : fits[1];
    var to = fits.length && fits[0].command.browseEndpoint;
    var isSure = to && fits.every(function (one) {
      var other = one.command.browseEndpoint;
      return other.browseId === to.browseId && other.params === to.params;
    });
    if (isSure) askPage(to, fits[0].command.clickTrackingParams);
  }

  function songOf(tile) {
    var texts = textsOn(tile);
    if (!texts.length) return null;
    var isIt = function (one) {
      return texts.every(function (text) { return one.texts.indexOf(text) >= 0; });
    };
    var fits = songsHere.filter(isIt);
    if (!fits.length) fits = songsBefore.filter(isIt);
    // YouTube can draw some texts together, or others than it sent.
    if (!fits.length) {
      var drawn = tile.innerHTML;
      fits = songsHere.filter(function (one) { return drawn.indexOf('/vi/' + one.id + '/') >= 0; });
    }
    if (!fits.length) fits = songsHere.filter(function (one) { return one.title && texts.indexOf(one.title) >= 0; });
    return fits.length && fits.every(function (one) { return one.id === fits[0].id; }) ? fits[0] : null;
  }

  var isAskedFor = false;
  var restsOn = null;
  // Or the one you point at, which doesn't always get the focus.
  var pointsTo = null;
  window.addEventListener('mousemove', function (event) { pointsTo = tileAt(event.target); }, true);
  window.addEventListener('keydown', function () { pointsTo = null; }, true);

  function readyOnPage() {
    var tile = isWatching() ? null : (pointsTo && document.contains(pointsTo) && pointsTo) || focusedTile();
    if (tile !== stopsAt) {
      stopsAt = tile;
      stoppedAt = Date.now();
      isAskedFor = false;
      return;
    }
    if (!tile || !stoppedAt) return;
    // Asking doesn't disturb the page while it still moves to the tile, loading a song does.
    if (!isAskedFor && Date.now() - stoppedAt >= 120) {
      isAskedFor = true;
      restsOn = songOf(tile);
      if (restsOn) askEarly(restsOn);
      else askForPageOf(tile);
    }
    if (Date.now() - stoppedAt < 320) return;
    stoppedAt = 0;
    var player = document.getElementById('ytlr-player__player-container-player');
    var item = player && player.preloadVideoByPlayerVars && restsOn;
    if (!item) return;
    // Each in its own turn, so a key gets in between.
    setTimeout(function () {
      if (stopsAt !== tile || stoppedAt) return;
      try {
        makeReady(player, { id: item.id, list: item.list, command: item.command }, true);
      } catch (e) { /* it only loads slower */ }
    }, 30);
  }
  setInterval(function () {
    try {
      readyOnPage();
    } catch (e) { /* it only loads slower */ }
  }, 80);

  // The page is cut off beside the menu. A tile there has no room to grow on that side, and
  // sometimes not for the white line around it, so it grows the other way.
  var edgeTile = null;
  var edgeAt = 0;

  function markEdge() {
    var tile = /^#\/watch/.test(window.location.hash) ? null : document.querySelector('ytlr-tile-renderer.zylon-focus');
    // Once more when the row has stopped sliding.
    if (tile === edgeTile && (!edgeAt || Date.now() - edgeAt < 450)) return;
    edgeAt = tile === edgeTile ? 0 : Date.now();
    edgeTile = tile;
    var cover = tile && tile.querySelector('ytlr-tile-header-renderer');
    if (!cover || !cover.offsetWidth) return;
    var isRtl = document.body.dir === 'rtl';
    // Where it is when it isn't selected.
    var place = tile.getBoundingClientRect();
    var vw = window.innerWidth / 100;
    // The menu is 8.125vw wide.
    var room = !document.documentElement.classList.contains('has-menu') ? Infinity :
      (isRtl ? window.innerWidth - place.right : place.left) - 8.125 * vw;
    for (var up = tile.parentElement; up && up !== document.body; up = up.parentElement) {
      var look = getComputedStyle(up);
      var box = null;
      if (look.overflowX !== 'visible') box = up.getBoundingClientRect();
      var cut = /^inset\(\S+ (-?[\d.]+)px \S+ (-?[\d.]+)px\)/.exec(look.clipPath || look.webkitClipPath || '');
      if (!box && !cut) continue;
      box = box || up.getBoundingClientRect();
      var start = isRtl ? box.right - (cut ? Number(cut[1]) : 0) : box.left + (cut ? Number(cut[2]) : 0);
      if (box.width) room = Math.min(room, isRtl ? start - place.right : place.left - start);
    }
    if (edgeAt && room < -.5 * vw) return;
    // The line is .47vw, and growing takes some more.
    var edge = room < .52 * vw ? 'cut' : room < .6 * vw + place.width * .023 ? 'near' : null;
    if (edge === tile.getAttribute('data-edge')) return;
    if (edge) tile.setAttribute('data-edge', edge);
    else tile.removeAttribute('data-edge');
  }
  setInterval(markEdge, 120);
  window.addEventListener('keydown', function () {
    setTimeout(markEdge, 0);
    requestAnimationFrame(markEdge);
  }, true);

  // You can press OK before you've been on it for a moment. YouTube opens it when you let go.
  function askNow(event) {
    if (pressing || /^#\/watch/.test(window.location.hash) || (event.type === 'keydown' && !isOK(event))) return;
    try {
      var tile = event.type === 'keydown' ? focusedTile() : tileAt(event.target);
      var item = tile && songOf(tile);
      if (!item) pressedOn = null;
      if (tile && !item) askForPageOf(tile);
      if (!item) return;
      pressedOn = { item: item, tile: tile, at: Date.now() };
      askEarly(item);
      var player = document.getElementById('ytlr-player__player-container-player');
      if (player && player.preloadVideoByPlayerVars) makeReady(player, { id: item.id, list: item.list, command: item.command }, true);
    } catch (e) { /* YouTube asks as usual */ }
  }
  window.addEventListener('keydown', askNow, true);
  window.addEventListener('mousedown', askNow, true);

  // YouTube's player keeps only the last few.
  var goesTo = null;
  var restedAt = 0;
  var ready = [];

  function makeReady(player, item, isPage, isNext) {
    var version = (item.versions && item.versions[wantedVersion()]) || item;
    if (hasReady(version.id, isNext)) return false;
    ready = ready.concat({ id: version.id, isNext: !!isNext, at: Date.now() }).slice(-3);
    var own = version.command && version.command.watchEndpoint;
    var about = { video_id: version.id };
    var list = version.list || (isPage ? null : queueId);
    if (list) about.list = list;
    // Without these, YouTube may not see that it's the same one.
    if (own && own.playerParams) about.player_params = own.playerParams;
    if (isNext) about.autoplay = about.autonav = '1';
    preload(player, about, modeMenu() ? !isSeamless() && !soundFailed() : wantsSound(version.id, own));
    return true;
  }

  function hasReady(id, isNext) {
    return ready.some(function (one) { return one.id === id && one.isNext === !!isNext; });
  }

  // The player throws away what it has ready if the sign-in isn't the same as when YouTube
  // opens the song. Most accounts have none here; those of a channel do.
  function preload(player, about, isSound) {
    if (lastVars && lastVars.oauth_token) about.oauth_token = lastVars.oauth_token;
    if (isSound) about.audio_only = '1';
    player.preloadVideoByPlayerVars(about, 1);
  }
  setInterval(function () {
    try {
      readyChosen();
    } catch (e) { /* it only loads slower */ }
  }, 120);

  setInterval(function () {
    try {
      readyOther();
    } catch (e) { /* it only loads slower */ }
  }, 1000);

  // Back first hides the title and buttons. They'd be back at once, so this goes on to
  // leave the player.
  window.addEventListener('keydown', function (event) {
    if (pressing || BACK.indexOf(event.keyCode) < 0 || !audioPlayer() || document.querySelector('ytlr-pivot.zylon-focus') ||
      !playerHasFocus() || !isShown(document.querySelector('ytlr-player-actions-container'))) return;
    var code = event.keyCode;
    shownAt = Date.now();
    setTimeout(function () {
      if (!audioPlayer() || !playerHasFocus() || isShown(document.querySelector('ytlr-player-actions-container'))) return;
      pressing = true;
      press(code);
      pressing = false;
    }, 150);
  }, true);

  // Up and Down move through the list; YouTube's row has Left and Right for that.
  ['keydown', 'keyup'].forEach(function (type) {
    window.addEventListener(type, function (event) {
      if (pressing || !document.documentElement.classList.contains('has-queue')) return;
      setTimeout(showQueue, 30);
      var chosen = chosenSong();
      if (event.keyCode === UP && document.querySelector('ytlr-progress-bar.zylon-focus')) {
        // The list is above this, but YouTube's row is below the buttons.
        event.preventDefault();
        event.stopImmediatePropagation();
        if (type === 'keyup') return;
        pressing = true;
        for (var i = 0; i < 4 && !document.querySelector('ytlr-pivot.zylon-focus'); i++) press(DOWN);
        pressing = false;
        return;
      }
      var isBack = BACK.indexOf(event.keyCode) >= 0;
      if (chosen < 0 || (!isBack && (event.keyCode < LEFT || event.keyCode > DOWN))) return;
      var leave = isBack || event.keyCode === LEFT ||
        (event.keyCode === UP && chosen === 0 && document.documentElement.classList.contains('no-queue-buttons'));
      if (event.keyCode === UP && chosen === 0 && !leave) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (type === 'keyup' || event.keyCode === RIGHT) return;
      if (leave) {
        // Back to the buttons, past the row's own heading.
        pressing = true;
        for (var j = 0; j < 4 && document.querySelector('ytlr-pivot.zylon-focus'); j++) press(UP);
        pressing = false;
        return;
      }
      if (event.keyCode === DOWN && chosen >= queue.length - 1) return;
      pressing = true;
      press((event.keyCode === DOWN) === (document.body.dir !== 'rtl') ? RIGHT : LEFT);
      pressing = false;
    }, true);
  });

  // YouTube stops the music when you leave the player. Here it goes on while you browse,
  // also with the next songs. YouTube has one player, and its app asks that to stop, play
  // and so on through one object, which is what guard() gets hold of.
  var behind = null;
  var leaving = null;
  var tube = null;
  var listeners = [];
  var lastVars = null;
  var isPreviewing = false;
  var follows = {};
  var lastSong = null;
  var LEAVE_TIME = 200;

  function isWatching() {
    return /^#\/watch/.test(window.location.hash);
  }

  // Runs done with each value the property gets.
  function whenSet(object, name, done) {
    var value = object[name];
    if (value) value = done(value) || value;
    Object.defineProperty(object, name, {
      configurable: true,
      enumerable: true,
      get: function () { return value; },
      set: function (to) { value = (to && done(to)) || to; }
    });
  }

  try {
    whenSet(window, 'yt', function (yt) {
      whenSet(yt, 'player', function (player) {
        whenSet(player, 'instances', function (instances) {
          whenSet(instances, 'createFromWebPlayerContextConfig', function (create) {
            return function () {
              var made = create.apply(this, arguments);
              try {
                guard(made);
              } catch (e) { /* the music stops, as YouTube does it */ }
              return made;
            };
          });
        });
      });
    });
  } catch (e) { /* the same */ }

  function guard(api) {
    if (!api || !api.stopVideo || !api.loadVideoByPlayerVars || !api.addEventListener) return;
    var own = {};
    ['stopVideo', 'loadVideoByPlayerVars', 'pauseVideo', 'playVideo', 'seekTo', 'setInline', 'mute', 'setVolume',
      'addEventListener', 'removeEventListener', 'getPlayerState', 'getVideoData', 'getCurrentTime', 'getDuration'].forEach(function (name) {
      own[name] = function () { return api[name].apply(api, arguments); };
      if (!api[name]) return;
      var real = api[name];
      own[name] = function () { return real.apply(api, arguments); };
    });
    tube = own;
    var load = own.loadVideoByPlayerVars;
    own.loadVideoByPlayerVars = function (vars) {
      if (vars && !vars.is_inline_playback_no_ad) {
        songAt = Date.now();
        setSilent(true);
      }
      endFirst();
      var all = withSound(vars);
      startFirst(all);
      return load(all);
    };
    ['stopVideo', 'pauseVideo', 'seekTo', 'mute'].forEach(function (name) {
      var does = own[name];
      own[name] = function () {
        endFirst();
        return does.apply(null, arguments);
      };
      if (name === 'seekTo') seekPicture = does;
    });
    own.addEventListener('onStateChange', function (state) {
      if (state >= 0 && state < 3) endSilence();
      document.documentElement.classList[state === 2 ? 'add' : 'remove']('is-halted');
      if (state === 0) setTimeout(followOn, 0);
      if (state === 1) showTiming();
      if (state === 1) noteSound();
    });
    api.addEventListener = function (type, listener) {
      listeners.push([type, listener]);
      if (type === 'onPlaybackPauseAtStart') askSooner(listener);
      if (type !== 'onError' || typeof listener !== 'function') return own.addEventListener.apply(null, arguments);
      // While it's tried in another way, there's nothing wrong yet.
      listener.hears = listener.hears || function (error) {
        if (soundRetried && Date.now() - soundRetried.at < 300) return;
        if (!retrySound(error && error.data !== undefined ? error.data : error)) return listener.apply(this, arguments);
      };
      return own.addEventListener(type, listener.hears);
    };
    if (own.removeEventListener) api.removeEventListener = function (type, listener) {
      if (toAsk && toAsk.listener === listener) dropAsk();
      return own.removeEventListener(type, (type === 'onError' && listener && listener.hears) || listener);
    };
    api.stopVideo = function () {
      if (document.hidden) behind = null;
      else if (behind && !isWatching()) return;
      else if (canStay()) {
        if (!isWatching()) return stay();
        // Going back, YouTube stops the music just before the page changes.
        if (!leaving) leaving = { at: Date.now(), args: arguments, timer: setInterval(leave, 10) };
        return;
      }
      return own.stopVideo.apply(null, arguments);
    };
    api.pauseVideo = function () {
      if (leaving) leave();
      // The player's page pauses it as well on its way out.
      if (behind && !isWatching() && (isPreviewing || Date.now() - behind.since < 1000)) return;
      return own.pauseVideo.apply(null, arguments);
    };
    api.setInline = function (isInline) {
      if (leaving) leave();
      if (!behind || isWatching()) return own.setInline.apply(null, arguments);
      isPreviewing = !!isInline;
    };
    ['mute', 'setVolume', 'seekTo'].forEach(function (name) {
      api[name] = function () {
        if (!behind || isWatching() || !isPreviewing) return own[name].apply(null, arguments);
      };
    });
    api.loadVideoByPlayerVars = function (vars) {
      var isPreview = !!(vars && vars.is_inline_playback_no_ad);
      if (leaving) leave(true);
      // YouTube's short previews would replace the music.
      if (isPreview && behind) return;
      if (!isPreview) lastVars = vars;
      if (!isPreview && vars) noteLoad(vars);
      var before = behind;
      behind = null;
      isPreviewing = false;
      if (before && vars && vars.video_id === before.id && isOn(tube.getPlayerState())) {
        timing = null;
        return setTimeout(goOn, 0);
      }
      return own.loadVideoByPlayerVars.apply(null, arguments);
    };
  }

  // A TV takes seconds to get its video decoder going, and holds the sound back until then.
  // With this on, the sound YouTube gives the player is also decoded here and played at once,
  // without the decoder. The picture starts muted, further on in the song. Once it's exactly
  // where the sound is, it takes over. It's the same sound, and loaded only once.
  var first = null;
  var seekPicture = null;
  var mixer = null;
  var FIRST_MISSES = 2;

  function chosenFirst() {
    try {
      return localStorage.getItem('soundFirst') === '1' ? '1' : '0';
    } catch (e) {
      return '0';
    }
  }

  function setFirst(mode) {
    try {
      localStorage.setItem('soundFirst', mode);
      localStorage.removeItem('firstMisses');
      localStorage.removeItem('firstDelay');
    } catch (e) { /* stays as it was */ }
  }

  function numberIn(name, other) {
    try {
      var text = localStorage.getItem(name);
      return text === null || !isFinite(text) ? other : Number(text);
    } catch (e) {
      return other;
    }
  }

  function keepNumber(name, number) {
    try {
      localStorage.setItem(name, String(number));
    } catch (e) { /* measured again */ }
  }

  function startFirst(vars) {
    if (chosenFirst() !== '1' || !vars || !vars.video_id || vars.audio_only || vars.is_inline_playback_no_ad || vars.start > 0 ||
      document.hidden || numberIn('firstMisses', 0) >= FIRST_MISSES) return;
    var Mixer = window.AudioContext || window.webkitAudioContext;
    if (!Mixer || !window.MediaSource) return;
    mixer = mixer || new Mixer();
    if (mixer.state === 'suspended') mixer.resume();
    first = { id: vars.video_id, at: Date.now(), parts: [], size: 0, decoded: 0, samples: [], rate: 1 };
    first.timer = setInterval(stepFirst, 20);
  }

  (function () {
    if (!window.MediaSource || !window.SourceBuffer) return;
    var add = MediaSource.prototype.addSourceBuffer;
    var append = SourceBuffer.prototype.appendBuffer;
    MediaSource.prototype.addSourceBuffer = function (type) {
      var buffer = add.apply(this, arguments);
      if (first && !first.buffer && /^audio\//.test(type)) {
        first.buffer = buffer;
        buffer.addEventListener('updateend', function () {
          try {
            if (first && first.buffer === buffer) decodeFirst();
          } catch (e) {
            endFirst();
          }
        });
      }
      return buffer;
    };
    SourceBuffer.prototype.appendBuffer = function (data) {
      try {
        if (first && first.buffer === this && !first.isLast) {
          var part = new Uint8Array(data.buffer ? data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) : data.slice(0));
          first.parts.push(part);
          first.size += part.length;
        }
      } catch (e) {
        endFirst();
      }
      return append.apply(this, arguments);
    };
  })();

  // Everything so far, as one file. What's added later goes on at the same sample.
  function decodeFirst() {
    var one = first;
    var has = one.buffer.buffered;
    if (one.isDecoding || one.isLast || !has.length) return;
    if (has.start(0) > .1) return endFirst();
    // Already playing, so there's nothing to win.
    if (!one.startsAt && videoIn().readyState > 2) return endFirst();
    var end = has.end(0);
    var played = one.startsAt ? mixer.currentTime - one.startsAt : 0;
    if (end < 1.2 || end < one.decoded + 1 || one.decoded - played > 6) return;
    if (one.size > 4000000) {
      one.isLast = true;
      return;
    }
    var all = new Uint8Array(one.size);
    var at = 0;
    one.parts.forEach(function (part) {
      all.set(part, at);
      at += part.length;
    });
    one.parts = [all];
    one.isDecoding = true;
    mixer.decodeAudioData(all.buffer.slice(0), function (sound) {
      one.isDecoding = false;
      if (first === one) playFirst(sound);
    }, function () {
      one.isDecoding = false;
      if (first === one && !one.startsAt) endFirst();
    });
  }

  function playFirst(sound) {
    var one = first;
    var video = videoIn();
    // The last bit can be cut off.
    var length = sound.duration - .03;
    if (length <= one.decoded + .1 || mixer.state !== 'running' || (!one.startsAt && video.readyState > 2)) {
      if (!one.startsAt) endFirst();
      return;
    }
    var from = mixer.currentTime + .03;
    if (!one.startsAt) {
      muteVideo(video, true);
      one.video = video;
      one.startsAt = from;
      one.gain = mixer.createGain();
      one.gain.gain.value = Math.min(1, video.volume);
      one.gain.connect(mixer.destination);
      if (timing) timing.steps['Sound plays'] = Date.now() - timing.from;
      showWaiting(one.id);
      endSilence();
    }
    var at = from - one.startsAt;
    if (at >= length) return;
    var source = mixer.createBufferSource();
    source.buffer = sound;
    source.connect(one.gain);
    source.start(from, at, length - at);
    if (one.source) one.source.stop(from);
    one.source = source;
    one.decoded = length;
  }

  // What you hear now. The mixer is a bit ahead of the speakers.
  function firstTime() {
    return mixer.currentTime - first.startsAt - (mixer.outputLatency || mixer.baseLatency || 0);
  }

  function videoIn() {
    return document.querySelector('#ytlr-player__player-container-player video') || {};
  }

  function stepFirst() {
    try {
      followFirst();
    } catch (e) {
      endFirst();
    }
  }

  function followFirst() {
    var one = first;
    if (!one) return;
    if (!one.startsAt) {
      if (Date.now() - one.at > 8000) endFirst();
      return;
    }
    var video = one.video;
    if (document.hidden || video !== videoIn() || video.error) return endFirst();
    var now = firstTime();
    if (!one.goesTo) {
      if (video.readyState < 1) return;
      one.goesTo = now + numberIn('firstDelay', 2);
      one.soughtAt = now;
      // Before it has shown anything, so it only gets ready once.
      seekPicture(one.goesTo, true);
      return;
    }
    if (video.readyState < 3 || video.seeking || video.paused) return;
    if (!one.readyAt) {
      one.readyAt = now;
      // How long this TV takes, for the next song.
      keepNumber('firstDelay', Math.max(.2, Math.min(4, now - one.soughtAt)).toFixed(2));
    }
    // A TV may only tell where it is a few times a second, so this looks when it has moved.
    var at = video.currentTime;
    if (at !== one.lastAt) {
      one.lastAt = at;
      one.samples.push({ off: now - at, at: now });
    }
    one.samples = one.samples.filter(function (sample) { return now - sample.at < .4; });
    if (now - one.readyAt < .15 || one.samples.length < 2) {
      if (now - one.readyAt > 3) handOver(now - at);
      return;
    }
    var off = middle(one.samples.map(function (sample) { return sample.off; }));
    one.off = off;
    if (Math.abs(off) < .015 && one.rate === 1 && now - one.ratedAt > .4) return handOver(off);
    if (now - one.readyAt > 7 || now > one.decoded - .3) return handOver(off);
    // Muted and behind the cover, it can go slower or faster until it's there.
    if (one.ratedAt !== undefined && now - one.ratedAt < (one.rateFor || 0)) return;
    if (one.rate !== 1) {
      setRate(one, 1, now, .45);
    } else if (Math.abs(off) >= .015) {
      // Each change of speed costs a player a moment. What's left over the last time tells how much.
      if (one.aimed) one.lost = (one.lost || 0) + off;
      var left = off + (one.lost || 0);
      var rate = left > .25 ? 1.5 : left > 0 ? 1.1 : left < -.25 ? .5 : .9;
      var time = left / (rate - 1);
      one.aimed = time <= 2.5;
      setRate(one, rate, now, Math.min(2.5, time));
    } else if (one.ratedAt === undefined) setRate(one, 1, now, .45);
  }

  function setRate(one, rate, now, time) {
    one.rate = one.video.playbackRate = rate;
    one.ratedAt = now;
    one.rateFor = time;
    one.samples = [];
  }

  function middle(numbers) {
    return numbers.sort(function (a, b) { return a - b; })[Math.floor(numbers.length / 2)];
  }

  // The same sound from two places, one getting louder as the other gets softer.
  function handOver(off) {
    var one = first;
    first = null;
    clearInterval(one.timer);
    var isGood = Math.abs(off) < .06;
    keepNumber('firstMisses', isGood ? 0 : numberIn('firstMisses', 0) + 1);
    var video = one.video;
    if (one.rate !== 1) video.playbackRate = 1;
    var volume = video.volume;
    var fade = isGood ? .12 : .3;
    var from = mixer.currentTime;
    one.gain.gain.setValueAtTime(one.gain.gain.value, from);
    one.gain.gain.linearRampToValueAtTime(0, from + fade);
    one.source.stop(from + fade + .02);
    video.volume = 0;
    muteVideo(video, false, true);
    var timer = setInterval(function () {
      var part = first && first.video === video ? 1 : Math.min(1, (mixer.currentTime - from) / fade);
      video.volume = volume * part;
      if (part < 1) return;
      clearInterval(timer);
      endHush(video);
    }, 15);
    hideWaiting();
    if (timingBox && Date.now() - one.at < 15000) {
      timingBox.textContent += '\nPicture took over: ' + ((Date.now() - one.at) / 1000).toFixed(2) + ' s, off by ' + off.toFixed(3) + ' s';
    }
  }

  // Something else happens, so the player goes on alone.
  function endFirst() {
    var one = first;
    if (!one) return;
    first = null;
    clearInterval(one.timer);
    hideWaiting();
    if (!one.startsAt) return;
    try {
      one.gain.gain.setValueAtTime(one.gain.gain.value, mixer.currentTime);
      one.gain.gain.linearRampToValueAtTime(0, mixer.currentTime + .04);
      one.source.stop(mixer.currentTime + .05);
      if (one.rate !== 1) one.video.playbackRate = 1;
    } catch (e) { /* it has already ended */ }
    muteVideo(one.video, false);
  }

  // YouTube doesn't get to know, or it would show and remember it.
  var hushed = null;

  function muteVideo(video, isMuted, isFading) {
    var real = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'muted');
    if (isMuted) {
      hushed = { video: video, muted: real.get.call(video) };
      real.set.call(video, true);
      Object.defineProperty(video, 'muted', { configurable: true, get: function () { return hushed.muted; }, set: function (to) { hushed.muted = to; } });
      return;
    }
    delete video.muted;
    real.set.call(video, !!(hushed && hushed.muted));
    if (!isFading) endHush(video);
  }

  function endHush(video) {
    // The last of these comes a moment later.
    var one = hushed;
    setTimeout(function () { if (hushed === one) hushed = null; }, 100);
  }

  ['volumechange', 'ratechange'].forEach(function (type) {
    document.addEventListener(type, function (event) {
      if (hushed && event.target === hushed.video) event.stopImmediatePropagation();
    }, true);
  });
  document.addEventListener('encrypted', endFirst, true);
  // You pause or go elsewhere in the song.
  ['pause', 'seeking'].forEach(function (type) {
    document.addEventListener(type, function (event) {
      if (!first || !first.goesTo || event.target !== first.video) return;
      if (type === 'pause' || Math.abs(event.target.currentTime - first.goesTo) > .7) endFirst();
    }, true);
  });

  // The cover, until the picture is there.
  var waitBox = null;

  function showWaiting(id) {
    var place = document.getElementById('ytlr-player__player-container-player');
    if (!place || isShown(document.querySelector('ytlr-audio-player-overlay'))) return;
    waitBox = waitBox || boxWith('wait-cover', ['div']);
    waitBox.className = '';
    waitBox.firstChild.style.background = '#222';
    loadCover(id, function (url) {
      if (first && first.id === id) waitBox.firstChild.style.background = '#222 ' + coverStyle(url);
    });
    place.appendChild(waitBox);
  }

  function hideWaiting() {
    var box = waitBox;
    if (!box || !box.parentNode) return;
    box.className = 'goes';
    setTimeout(function () { if (box.className && box.parentNode) box.parentNode.removeChild(box); }, 400);
  }

  // Until a song plays, YouTube shows how far the one before had come.
  var silentTimer = null;

  function setSilent(isSilent) {
    clearTimeout(silentTimer);
    document.documentElement.classList[isSilent ? 'add' : 'remove']('is-silent');
    if (isSilent) silentTimer = setTimeout(setSilent, 10000, false);
  }

  // YouTube needs a moment to hear where the new one is.
  function endSilence() {
    if (!document.documentElement.classList.contains('is-silent')) return;
    clearTimeout(silentTimer);
    silentTimer = setTimeout(setSilent, 500, false);
  }

  // YouTube only asks for the title, buttons and queue of a song when it already plays, or
  // when it turns out to start paused. A TV has nothing to do while it gets its first sound
  // ready, which takes a while, so that's when they're asked for here, by telling YouTube the
  // latter.
  var JUST_GOES_ON = /^\s*(function\s*\w*\s*\(\)|\(\)\s*=>)\s*\{?\s*\w+\(\);?\s*\}?\s*$/;
  var ASK_AFTER = 2500;
  var loadStartAt = 0;
  var toAsk = null;

  function askSooner(listener) {
    if (typeof listener !== 'function' || !JUST_GOES_ON.test(Function.prototype.toString.call(listener))) return;
    clearTimeout(toAsk && toAsk.timer);
    toAsk = { listener: listener, timer: setTimeout(askAboutSong, loadStartAt > songAt ? Math.max(0, loadStartAt + 330 - Date.now()) : ASK_AFTER) };
  }

  function askAboutSong() {
    var one = toAsk;
    dropAsk();
    try {
      if (one) one.listener();
    } catch (e) { /* YouTube asks when it plays */ }
  }

  function dropAsk() {
    clearTimeout(toAsk && toAsk.timer);
    toAsk = null;
  }
  // With a fast decoder the sound comes right after these, and goes first.
  [['loadstart', 330], ['loadedmetadata', 250]].forEach(function (step) {
    document.addEventListener(step[0], function () {
      if (step[0] === 'loadstart') loadStartAt = Date.now();
      if (!toAsk) return;
      clearTimeout(toAsk.timer);
      toAsk.timer = setTimeout(askAboutSong, step[1]);
    }, true);
  });

  // Without video, the cover is over the picture. A TV takes one to three seconds to get its
  // video decoder going, also for a picture nobody sees, and it starts the sound with it. The
  // player can do with the sound alone: that's how YouTube itself plays podcasts and your
  // uploads on a TV. It's the same sound. The picture comes when you turn video on.
  var sound = null;
  var loadedVars = null;
  var SOUND_TIME = 7000;

  // What's known about a song before it opens: from its tile, the player or YouTube's answer.
  function kindBefore(id, to) {
    var item = queued(id) || songsHere.concat(songsBefore).filter(function (one) { return one.id === id; })[0];
    return (kinds.hasOwnProperty(id) && kinds[id]) || musicType(to || {}) || (item && item.id === id && item.type) || '';
  }

  // Videos that aren't music have no cover, so they're seen in every mode.
  function isSeen(id, to) {
    var kind = kindBefore(id, to);
    if (versionsOf(id) || kind === 'PODCAST' || AUDIO_ONLY.test(kind)) return false;
    return answers.hasOwnProperty(id) || /_PODCAST_EPISODE$/.test(kind);
  }

  function wantsSound(id, to) {
    if (soundFailed()) return false;
    // A song has no video, only a picture of its cover.
    if (AUDIO_ONLY.test(kindBefore(id, to))) return true;
    return modeNow() === 'AUDIO' && !isSeamless() && !isSeen(id, to);
  }

  function withSound(vars) {
    sound = null;
    pictureFor = null;
    if (!vars || !vars.video_id || vars.is_inline_playback_no_ad) return vars;
    var isAgain = vars.with_picture;
    if (!isAgain) soundRetried = null, loadedVars = vars;
    // YouTube's button for the video loads it. What you chose is only known once it plays.
    var both = versionsOf(playingId());
    var isSwitch = !!both && !both.isAlone && both.AUDIO.id === playingId() && both.VIDEO.id === vars.video_id;
    if (!isAgain && (isSwitch || !wantsSound(vars.video_id, vars.watch_endpoint))) return vars;
    var all = {};
    for (var key in vars) if (key !== 'with_picture') all[key] = vars[key];
    if (isAgain) {
      pictureFor = vars.video_id;
      return all;
    }
    all.audio_only = '1';
    sound = { id: vars.video_id, at: Date.now() };
    return all;
  }

  function loadPicture(id) {
    var all = {};
    for (var key in loadedVars) all[key] = loadedVars[key];
    var at = tube.getCurrentTime();
    all.video_id = id;
    all.autoplay = '1';
    if (at > 1) all.start = at;
    all.with_picture = true;
    tube.loadVideoByPlayerVars(all);
  }

  // You turned video on, or this turns out to be something to look at. The player can also
  // have had the sound ready from before you turned it on.
  var pictureFor = null;

  function showPicture() {
    var id = playingId();
    var video = document.querySelector('#ytlr-player__player-container-player video');
    var state = tube && tube.getPlayerState();
    if (!id || !isWatching() || change || leaving || pictureFor === id || AUDIO_ONLY.test(typeOf(id)) || typeOf(id) === 'PODCAST' ||
      !video || video.videoWidth || (state !== 1 && state !== 2) || (!sound && !(tube.getCurrentTime() > .5))) {
      bareSince = 0;
      return;
    }
    // Whatever it is: if there's no cover either, there would be nothing to see.
    var isBare = !isShown(document.querySelector('ytlr-audio-player-overlay'));
    bareSince = isBare ? bareSince || Date.now() : 0;
    if ((modeNow() === 'VIDEO' ? isVideoVersion(id) : isSeen(id)) || (isBare && Date.now() - bareSince > 2000)) loadPicture(id);
  }
  var bareSince = 0;

  // Should a TV not play the sound alone, the song starts with its picture after all. If that
  // does work, and more than once, it's no longer tried for a while.
  var soundRetried = null;

  function retrySound(failure) {
    if (!sound || sound.plays) return false;
    if (timing) {
      timing.retried = Date.now() - timing.from;
      timing.failure = failure === undefined ? 'no sound' : 'error ' + failure;
    }
    soundRetried = { id: sound.id, at: Date.now() };
    loadPicture(sound.id);
    return true;
  }

  function noteSound() {
    if (sound && !sound.plays) {
      sound.plays = true;
      saveSound(0);
    } else if (!sound && soundRetried) {
      if (soundRetried.id === playingId() && Date.now() - soundRetried.at < 10000) saveSound(soundFailures().count + 1);
      soundRetried = null;
    }
  }

  function soundFailures() {
    try {
      return JSON.parse(localStorage.getItem('soundFailed')) || { count: 0 };
    } catch (e) {
      return { count: 0 };
    }
  }

  function soundFailed() {
    var failed = soundFailures();
    return failed.count > 1 && Date.now() - failed.at < 7 * 86400000;
  }

  function saveSound(count) {
    try {
      if (soundFailures().count !== count) localStorage.setItem('soundFailed', stringify({ count: count, at: Date.now() }));
    } catch (e) { /* it's tried again */ }
  }

  setInterval(function () {
    try {
      showPicture();
      var state = sound && !sound.plays && Date.now() - sound.at > SOUND_TIME && tube.getPlayerState();
      if (state === 3 || state === -1) retrySound();
    } catch (e) { /* it plays as it does */ }
  }, 150);

  // The player uses up what it has ready, so the song has to be made ready again next time.
  function noteLoad(vars) {
    var id = vars.video_id;
    var isNext = vars.autonav === '1';
    var had = ready.filter(function (one) { return one.id === id && one.isNext === isNext; })[0];
    ready = ready.filter(function (one) { return one !== had; });
    if (chosenTiming() !== '1') return;
    var now = Date.now();
    watchBusy();
    timing = { id: id, asked: now, from: now - pressedAt < 5000 ? pressedAt : now, had: had && now - had.at, other: !!vars.oauth_token, steps: {} };
    if (releasedAt >= timing.from) timing.steps['Button let go'] = releasedAt - timing.from;
  }

  // Only while the times are shown.
  var releasedAt = 0;
  var busy = null;
  window.addEventListener('keyup', function (event) { if (isOK(event)) releasedAt = Date.now(); }, true);

  // Times when the TV could do nothing else, and how much of that was this script reading
  // YouTube's answers and looking at the page.
  function watchBusy() {
    if (busy) return;
    busy = [];
    try {
      // The browser keeps 250 of these, and a few minutes of music need more.
      performance.setResourceTimingBufferSize(2000);
      new PerformanceObserver(function (list) { busy = busy.concat(list.getEntries()).slice(-200); }).observe({ entryTypes: ['longtask'] });
    } catch (e) { /* an older TV doesn't tell */ }
  }

  var worked = [];

  function noteWork(from) {
    if (busy) worked = worked.concat({ startTime: from, duration: performance.now() - from }).slice(-400);
  }

  function sumFrom(list, from, to) {
    return list.reduce(function (sum, one) {
      return sum + Math.max(0, Math.min(one.startTime + one.duration, to) - Math.max(one.startTime, from));
    }, 0);
  }

  // What the TV's own player does in the meantime.
  [['emptied', 'Old song gone'], ['loadstart', 'New song set'], ['loadedmetadata', 'First data in'], ['canplay', 'Can play']].forEach(function (step) {
    document.addEventListener(step[0], function () {
      if (!timing) return;
      // More than once when the song is loaded again.
      var name = step[1];
      for (var i = 2; timing.steps[name] !== undefined && i < 4; i++) name = step[1] + ' (' + i + ')';
      timing.steps[name] = Date.now() - timing.from;
    }, true);
  });

  // Shows how long a song took to start, and on what, if that's turned on in the settings.
  // For finding out on a TV what can't be seen elsewhere.
  var timing = null;
  var timingBox = null;

  function chosenTiming() {
    try {
      return localStorage.getItem('loadTimes') === '1' ? '1' : '0';
    } catch (e) {
      return '0';
    }
  }

  function setTiming(mode) {
    try {
      localStorage.setItem('loadTimes', mode);
    } catch (e) { /* stays as it was */ }
  }

  function showTiming() {
    if (!timing || (tube.getVideoData() || {}).video_id !== timing.id) return;
    var one = timing;
    timing = null;
    var seconds = function (time) { return (time / 1000).toFixed(2) + ' s'; };
    var zero = one.from - (Date.now() - performance.now());
    // The first request of a kind since you pressed OK.
    var first = function (kind) {
      var all = performance.getEntriesByType('resource').filter(function (entry) { return entry.startTime >= zero && kind.test(entry.name); });
      return all.length ? seconds(all[0].startTime - zero) + ' - ' + seconds(all[0].responseEnd - zero) : 'none';
    };
    showTimes(['Playing after: ' + seconds(Date.now() - one.from),
      'YouTube opened it: ' + seconds(one.asked - one.from),
      'Ready beforehand: ' + (one.had === undefined ? 'no' : 'yes, for ' + seconds(one.had)),
      'TV busy: ' + seconds(sumFrom(busy || [], zero, zero + one.asked - one.from)) + ' before, ' +
        seconds(sumFrom(busy || [], zero + one.asked - one.from, performance.now())) + ' after. This app: ' + seconds(sumFrom(worked, zero, performance.now())),
      'Page details: ' + first(/youtubei\/v1\/next/),
      'Song details: ' + first(/youtubei\/v1\/player/),
      'First music data: ' + first(/videoplayback|initplayback/),
      'Channel sign-in: ' + (one.other ? 'yes' : 'no'),
      'Kind: ' + kindOf(one.id),
      'Sound alone: ' + whySound(one)].concat(Object.keys(one.steps).map(function (name) {
        return name + ': ' + seconds(one.steps[name]);
      }), lastError ? 'Error: ' + String(lastError).slice(0, 90) : []));
    performance.clearResourceTimings();
  }

  // How long the TV takes to move from button to button in the player.
  var moves = [];
  var movesTimer = null;
  window.addEventListener('keydown', function (event) {
    if (chosenTiming() !== '1' || event.keyCode < 37 || event.keyCode > 40 || !isWatching()) return;
    watchBusy();
    var from = performance.now();
    var focused = function () {
      var all = document.querySelectorAll('.zylon-focus');
      return all[all.length - 1];
    };
    var before = focused();
    var look = function () {
      var now = performance.now();
      if (now - from > 3000) return;
      if (focused() === before) return requestAnimationFrame(look);
      // Seen in the frame after the one that draws it.
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          // When the TV got the press and when the page heard of it can differ.
          var late = event.timeStamp > 0 && event.timeStamp <= from ? from - event.timeStamp : 0;
          moves.push({ at: from, late: late, moved: now - from, shown: performance.now() - from, state: tube && tube.getPlayerState() });
          clearTimeout(movesTimer);
          movesTimer = setTimeout(showMoves, 1200);
        });
      });
    };
    requestAnimationFrame(look);
  }, true);

  function showMoves() {
    var all = moves;
    moves = [];
    if (timing || all.length < 3 || (timingBox && timingBox.style.display !== 'none' && !/^Button presses/.test(timingBox.textContent))) return;
    var line = function (name) {
      var times = all.map(function (one) { return one[name]; });
      return (middle(times) / 1000).toFixed(2) + ' s, longest ' + (Math.max.apply(null, times) / 1000).toFixed(2) + ' s';
    };
    var from = all[0].at;
    var until = all[all.length - 1].at + 500;
    showTimes(['Button presses: ' + all.length + ' in ' + ((until - from) / 1000).toFixed(1) + ' s',
      'Heard after: ' + line('late'),
      'Moved after: ' + line('moved'),
      'Drawn after: ' + line('shown'),
      'TV busy: ' + (sumFrom(busy || [], from, until) / 1000).toFixed(2) + ' s. This app: ' + (sumFrom(worked, from, until) / 1000).toFixed(2) + ' s',
      'Kind: ' + kindOf(playingId())]);
  }

  function whySound(one) {
    if (sound && sound.id === one.id) return 'yes';
    if (one.retried) return 'failed after ' + (one.retried / 1000).toFixed(2) + ' s (' + one.failure + ')';
    if (isSeamless()) return 'no, Seamless switching is on';
    if (soundFailed()) return 'no, it failed before';
    return modeNow() === 'AUDIO' ? 'no, not known as music' : 'no, video is on';
  }

  function showTimes(lines) {
    if (!timingBox) {
      timingBox = document.createElement('div');
      timingBox.id = 'load-times';
      document.body.appendChild(timingBox);
    }
    timingBox.textContent = lines.join('\n');
    timingBox.style.display = 'block';
    clearTimeout(timingBox.timer);
    timingBox.timer = setTimeout(function () { timingBox.style.display = 'none'; }, 15000);
  }

  // The same for a page.
  var pageTiming = null;
  var pressAt = 0;
  ['keydown', 'mousedown'].forEach(function (type) {
    window.addEventListener(type, function () { pressAt = Date.now(); }, true);
  });

  function notePage(id, isReady) {
    if (chosenTiming() !== '1') return;
    watchBusy();
    var now = Date.now();
    pageTiming = { id: id, from: now - pressAt < 3000 ? pressAt : now, asked: now, isReady: isReady };
  }

  function showPageTiming() {
    if (!pageTiming) return;
    var one = pageTiming;
    var answered = Date.now();
    pageTiming = null;
    // It's drawn in the next frame, and seen in the one after that.
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        var seconds = function (time) { return (time / 1000).toFixed(2) + ' s'; };
        var zero = one.from - (Date.now() - performance.now());
        showTimes(['Page open after: ' + seconds(Date.now() - one.from),
          'Ready beforehand: ' + (one.isReady ? 'yes' : 'no'),
          'Asked for: ' + seconds(one.asked - one.from),
          'Answer in: ' + seconds(answered - one.from),
          'TV busy: ' + seconds(sumFrom(busy || [], zero, performance.now())) + '. This app: ' + seconds(sumFrom(worked, zero, performance.now())),
          'Page: ' + one.id]);
      });
    });
  }

  function kindOf(id) {
    var both = versionsOf(id);
    var video = document.querySelector('#ytlr-player__player-container-player video');
    return (both && both.AUDIO.id !== id ? 'video' : both ? 'song' : 'other') + (sound && sound.id === id ? ', sound only' : '') + (video && video.videoHeight ? ', ' + video.videoWidth + 'x' + video.videoHeight : '');
  }

  function isOn(state) {
    return state === 1 || state === 2 || state === 3;
  }

  function canStay() {
    var hasAd = document.querySelector('.ad-showing');
    return isOn(tube.getPlayerState()) && !hasAd && !!(tube.getVideoData() || {}).video_id;
  }

  function leave(isNow) {
    if (!leaving) return;
    var isGone = !isWatching();
    if (!isGone && !isNow && Date.now() - leaving.at < LEAVE_TIME) return;
    var args = leaving.args;
    clearInterval(leaving.timer);
    leaving = null;
    if (isGone && !isNow) stay();
    else tube.stopVideo.apply(null, args);
  }

  function stay() {
    var data = tube.getVideoData() || {};
    var id = data.video_id;
    var list = queued(id) ? queueId : data.list;
    if (!list && lastSong && lastSong.id === id) list = lastSong.list;
    isPreviewing = false;
    behind = { id: id, list: list || null, since: Date.now(), wentWell: Date.now(), failed: 0 };
    showBar();
  }

  // Back in the player with the song that plays already: YouTube hears what it would have
  // heard from loading it.
  function goOn() {
    if (tube.getPlayerState() === 2) tube.playVideo();
    tell('videodatachange', 'dataloaded');
    tell('onStateChange', tube.getPlayerState());
    showBar();
  }

  function tell(type, what) {
    listeners.forEach(function (one) {
      try {
        if (one[0] === type && typeof one[1] === 'function') one[1](what);
      } catch (e) { /* YouTube's own */ }
    });
  }

  // What YouTube said comes after a song.
  function noteFollows(watch, id) {
    var auto = watch.autoplay && watch.autoplay.autoplay;
    if (Object.keys(follows).length > 5) follows = {};
    if (id && auto && auto.sets) follows[id] = auto.sets;
  }

  function following(isNext) {
    var sets = follows[behind.id] || [];
    var mode = repeat.state === REPEAT + 'ALL' ? 'LOOP' : 'NORMAL';
    var set = sets.filter(function (one) { return one.mode === mode; })[0] || sets[0] || {};
    var one = isNext ? set.nextVideoRenderer || set.autoplayVideoRenderer : set.previousVideoRenderer;
    var to = one && one.autoplayEndpointRenderer && one.autoplayEndpointRenderer.endpoint;
    if (to && to.watchEndpoint && to.watchEndpoint.videoId) return to.watchEndpoint;
    var at = queue.indexOf(queued(behind.id));
    var item = at >= 0 && queue[at + (isNext ? 1 : -1)];
    if (at >= 0 && !item && isNext && mode === 'LOOP') item = queue[0];
    if (!item || !item.id) return null;
    var version = (item.versions && item.versions[wantedVersion()]) || item;
    return (version.command && version.command.watchEndpoint) || { videoId: version.id, playlistId: version.list || queueId };
  }

  // The song has ended.
  function followOn() {
    if (!behind || isWatching() || tube.getPlayerState() !== 0) return;
    if (repeat.state === REPEAT + 'ONE') {
      tube.seekTo(0);
      tube.playVideo();
    } else {
      playBehind(following(true));
    }
  }

  function playBehind(to) {
    if (!to) {
      behind = null;
      tube.stopVideo();
      showBar();
      return;
    }
    var vars = {};
    for (var key in lastVars) vars[key] = lastVars[key];
    // These belong to the song before. The player asks for the sign-in by itself.
    ['start', 'end', 'itct', 'csi_timer', 'pause_at_start', 'player_response_cache_token', 'player_params',
      'default_active_source_video_id', 'oauth_token', 'cco', 'rco'].forEach(function (name) { delete vars[name]; });
    vars.video_id = to.videoId;
    vars.list = vars.tracking_list = to.playlistId || behind.list;
    if (!vars.list) delete vars.list, delete vars.tracking_list;
    if (to.playerParams) vars.player_params = to.playerParams;
    vars.watch_endpoint = to;
    vars.autoplay = vars.autonav = '1';
    behind = { id: to.videoId, list: vars.list || null, since: Date.now(), wentWell: Date.now(), failed: behind.failed };
    noteLoad(vars);
    tube.loadVideoByPlayerVars(vars);
    askNext(to);
    showBar();
  }

  // Asks YouTube what comes after this song, the way its player's page does.
  function askNext(to) {
    if (!lastNext || follows[to.videoId]) return;
    var body = parse(lastNext.body);
    ['continuation', 'params', 'playerParams', 'playlistIndex', 'playlistSetVideoId'].forEach(function (name) { delete body[name]; });
    body.videoId = to.videoId;
    if (to.playlistId) body.playlistId = to.playlistId;
    else delete body.playlistId;
    if (to.params) body.params = to.params;
    if (to.index) body.playlistIndex = to.index;
    var request = new XMLHttpRequest();
    request.onload = function () {
      // JSON.parse here also reads the queue: see above.
      if (request.status === 200 && behind && behind.id === to.videoId) JSON.parse(request.responseText);
    };
    openRequest.call(request, 'POST', lastNext.url, true);
    lastNext.headers.forEach(function (header) {
      var isSignIn = /^authorization$/i.test(header[0]);
      setHeader.call(request, header[0], (isSignIn && signIn) || header[1]);
    });
    sendRequest.call(request, stringify(body));
  }

  // Goes to the next song if one doesn't start, and gets the next one ready.
  function keepPlaying() {
    if (isWatching()) {
      var id = playingId();
      var list = (/[?&]list=([^&]*)/.exec(window.location.hash) || [])[1];
      if (id && (!lastSong || lastSong.id !== id)) saveSong(id, list || (queued(id) && queueId));
    }
    if (behind && !isWatching()) {
      if (!lastSong || lastSong.id !== behind.id) saveSong(behind.id, behind.list);
      var state = tube.getPlayerState();
      if (state === 0) followOn();
      else if (state === 1 || state === 2) {
        behind.wentWell = Date.now();
        behind.failed = 0;
        var next = state === 1 && tube.getCurrentTime() > 8 && repeat.state !== REPEAT + 'ONE' && following(true);
        var player = next && document.getElementById('ytlr-player__player-container-player');
        if (player && player.preloadVideoByPlayerVars && behind.next !== next.videoId) {
          behind.next = next.videoId;
          makeReady(player, { id: next.videoId, list: next.playlistId, command: { watchEndpoint: next } }, true, true);
        }
      } else if (Date.now() - behind.wentWell > 15000) {
        behind.failed++;
        playBehind(behind.failed < 3 ? following(true) : null);
      }
    }
    showBar();
  }
  setInterval(function () {
    try {
      keepPlaying();
    } catch (e) { /* the song goes on */ }
  }, 500);

  window.addEventListener('hashchange', function () { if (tube) showBar(); });

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden || !behind) return;
    // YouTube, too, stops when you leave the app.
    behind = null;
    tube.stopVideo();
    showBar();
  });

  function saveSong(id, list) {
    lastSong = { id: id, list: list || null };
  }

  function openPlayer() {
    selectBar(null);
    window.location.hash = '#/watch?v=' + behind.id + (behind.list ? '&list=' + behind.list : '');
  }

  // What plays, in the menu on the left: its cover, with bars that move while it's on. It isn't
  // one of YouTube's entries, as YouTube opens a page as soon as you reach one of those.
  var bar = null;
  var barCover = null;
  var isInMenu = false;
  // YouTube's own dialogs and menus, which it shouldn't cover.
  var ON_TOP = /OVERLAY|POPUP|DIALOG/;
  var menuSeen = null;
  var menuWatcher = new MutationObserver(noteMenu);

  function noteMenu() {
    var isOpen = menuHasFocus();
    document.documentElement.classList[isOpen ? 'add' : 'remove']('menu-open');
    if (!isOpen && isInMenu) selectBar(null);
  }

  // The menu if it's there: playlists and artists don't have it.
  function theMenu() {
    var menu = document.querySelector('ytlr-guide-response');
    if (menu !== menuSeen) {
      menuWatcher.disconnect();
      menuSeen = menu;
      if (menu) menuWatcher.observe(menu, { attributes: true, attributeFilter: ['class'] });
      noteMenu();
    }
    return menu && menu.offsetHeight ? menu : null;
  }

  // YouTube has two kinds of menu: a list with your account above it, or only entries, with
  // Settings at the bottom of the screen.
  function firstEntry(menu) {
    var list = menu.querySelector('yt-virtual-list');
    return Array.prototype.filter.call((list || menu).querySelectorAll('ytlr-guide-entry-renderer'), function (one) {
      return !one.style.bottom;
    }).sort(function (one, other) {
      return one.getBoundingClientRect().top - other.getBoundingClientRect().top;
    })[0];
  }

  // Its place without movement: YouTube slides the entries when the menu opens.
  function topOf(element) {
    var top = 0;
    for (; element; element = element.offsetParent) top += element.offsetTop;
    return top;
  }

  function placeBar() {
    var menu = theMenu();
    var first = menu && firstEntry(menu);
    var unit = window.innerWidth / 100;
    isInMenu = !!first;
    var top = Math.round(!first ? 1.2 * unit : topOf(menu.querySelector('yt-virtual-list') || first) + .4 * unit) + 'px';
    if (bar.style.top !== top) bar.style.top = top;
  }

  function showBar() {
    var show = !!behind && !isWatching() && !!document.body;
    document.documentElement.classList[show ? 'add' : 'remove']('plays-behind');
    if (!show) return selectBar(null);
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'now-playing';
      ['i', 'b', 'span', 'u', 'em'].forEach(function (name) { bar.appendChild(document.createElement(name)); });
      for (var i = 0; i < 4; i++) bar.lastChild.appendChild(document.createElement('s'));
      // How far the song is, around the cover. All the way around is 100.
      var ring = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      ring.setAttribute('viewBox', '0 0 36 36');
      for (i = 0; i < 2; i++) {
        var circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        [['cx', 18], ['cy', 18], ['r', 15.9155]].forEach(function (one) { circle.setAttribute(one[0], one[1]); });
        ring.appendChild(circle);
      }
      bar.appendChild(ring);
      document.body.appendChild(bar);
    }
    var item = queued(behind.id) || {};
    var data = tube.getVideoData() || {};
    var isNew = data.video_id === behind.id;
    var parts = bar.children;
    setText(parts[1], item.title || (isNew && data.title) || '');
    setText(parts[2], item.artist || (isNew && data.author) || '');
    // Which song a video is of can become known while it plays.
    if (barCover !== smallCover(behind.id)) {
      barCover = smallCover(behind.id);
      // A new one, so that it comes in again.
      var cover = document.createElement('i');
      cover.style.backgroundImage = 'url(' + barCover + ')';
      bar.replaceChild(cover, parts[0]);
    }
    placeBar();
    var now = focusNow();
    var name = [tube.getPlayerState() === 2 && 'paused', !isInMenu && 'alone', now && ON_TOP.test(now.path) && 'away', selected].filter(Boolean).join(' ');
    if (bar.className !== name) bar.className = name;
    var all = isNew ? tube.getDuration() : 0;
    var done = (all > 0 ? Math.min(100, 100 * tube.getCurrentTime() / all) : 0).toFixed(1) + ' 100';
    var ringNow = parts[5].lastChild;
    if (ringNow.getAttribute('stroke-dasharray') !== done) ringNow.setAttribute('stroke-dasharray', done);
  }

  // When the page has come, which can be without the menu.
  var placeTimer;
  window.addEventListener('hashchange', function () {
    clearTimeout(placeTimer);
    placeTimer = setTimeout(function () { if (behind) showBar(); }, 200);
  });

  ['mousedown', 'mouseup', 'click'].forEach(function (type) {
    window.addEventListener(type, function (event) {
      if (!bar || !bar.contains(event.target)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (type !== 'mousedown' || event.button || !behind) return;
      if (event.target === bar.children[3]) remote(179);
      else openPlayer();
    }, true);
  });

  // Selecting it with the arrows: it's between your account and the first page in the menu.
  // YouTube doesn't know about it, so it doesn't get the keys meanwhile, and its own focus
  // stays where it was: just above or below.
  var selected = null;
  var okIsDown = false;

  function selectBar(part) {
    if (selected === part) return;
    selected = part;
    document.documentElement.classList[part ? 'add' : 'remove']('bar-focus');
    if (part) showBar();
    else if (bar) bar.className = bar.className.replace(/ ?\b(song|pause)\b/, '');
  }

  function moveOn(code) {
    selectBar(null);
    pressing = true;
    press(code);
    pressing = false;
  }

  function middleOf(element) {
    var place = element.getBoundingClientRect();
    return place.top + place.height / 2;
  }

  function hasAccount() {
    return Array.prototype.some.call(menuSeen.querySelectorAll('ytlr-guide-account-entry-renderer, ytlr-guide-entry-renderer'), function (one) {
      return one.offsetHeight > 0 && middleOf(one) < middleOf(bar);
    });
  }

  function focusNow() {
    var focused = document.querySelectorAll('.zylon-focus');
    var element = focused[focused.length - 1];
    if (!element) return null;
    var path = '';
    for (var up = element; up; up = up.parentElement) path += ' ' + up.nodeName;
    var place = element.getBoundingClientRect();
    return { element: element, path: path, about: [element.textContent, Math.round(place.left), Math.round(place.top)].join() };
  }

  ['keydown', 'keyup'].forEach(function (type) {
    window.addEventListener(type, function (event) {
      var code = event.keyCode;
      // The player shouldn't hear that OK, which opened it, is up again.
      if (okIsDown && code === 13) {
        event.preventDefault();
        event.stopImmediatePropagation();
        if (type === 'keyup') okIsDown = false;
        return;
      }
      if (!behind || isWatching() || pressing || !bar) return;
      var forward = document.body.dir === 'rtl' ? LEFT : RIGHT;
      var before = focusNow();
      if (selected) {
        var isBack = BACK.indexOf(code) >= 0;
        // Back is for the menu.
        if (isBack && isInMenu) return selectBar(null);
        if (code !== 13 && !isBack && (code < LEFT || code > DOWN)) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        if (type === 'keyup') return;
        if (code === 13) {
          okIsDown = true;
          if (selected === 'pause') remote(179);
          else openPlayer();
        } else if (code === forward) {
          if (selected === 'song') selectBar('pause');
          else if (isInMenu) moveOn(code);
        } else if (code === LEFT || code === RIGHT) selectBar('song');
        else if (!isInMenu) {
          if (code !== UP) selectBar(null);
        } else if (before && (middleOf(before.element) > middleOf(bar)) !== (code === UP)) selectBar(null);
        else if (code === DOWN || hasAccount()) moveOn(code);
        showBar();
        return;
      }
      if (type !== 'keydown' || code < LEFT || code > DOWN || !before) return;
      if (isInMenu) {
        if (!menuHasFocus() || code === LEFT || code === RIGHT) return;
        var first = firstEntry(menuSeen);
        if (code === UP ? !first || !(first === before.element || first.contains(before.element)) : middleOf(before.element) > middleOf(bar)) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        selectBar('song');
        return;
      }
      if (event.repeat || code === forward || code === DOWN || ON_TOP.test(before.path)) return;
      // Without the menu, it's the button's turn if YouTube has nowhere to go.
      setTimeout(function () {
        var after = focusNow();
        if (behind && !isWatching() && !selected && !isInMenu && after && after.element === before.element && after.about === before.about) selectBar('song');
      }, 300);
    }, true);
  });

  // The remote's own buttons for music: play, pause, stop, forward and back.
  function remote(code) {
    var isPlaying = tube.getPlayerState() === 1;
    if (code === 179) code = isPlaying ? 19 : 415;
    if (code === 415 || code === 250) tube.playVideo();
    else if (code === 19) tube.pauseVideo();
    else if (code === 413 || code === 178) playBehind(null);
    else if (code === 417 || code === 176) {
      if (following(true)) playBehind(following(true));
    } else if (code === 412 || code === 177) {
      var last = tube.getCurrentTime() < 5 && following(false);
      if (last) playBehind(last);
      else tube.seekTo(0);
    } else return false;
    setTimeout(showBar, 50);
    return true;
  }

  ['keydown', 'keyup'].forEach(function (type) {
    window.addEventListener(type, function (event) {
      if (!behind || isWatching() || [19, 176, 177, 178, 179, 250, 412, 413, 415, 417].indexOf(event.keyCode) < 0) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (type === 'keydown' && !event.repeat) remote(event.keyCode);
    }, true);
  });

  document.addEventListener('mousemove', function (event) {
    // Browsers also report a pointer that hasn't moved, for example while loading.
    var before = pointerAt;
    pointerAt = event.clientX + ',' + event.clientY;
    if (!before || before === pointerAt) return;

    var menu = document.querySelector('ytlr-guide-response');
    var hasMenu = menu && HAS_MENU.test(window.location.hash);
    var isRtl = document.body.dir === 'rtl';
    var edge = menu && menu.getBoundingClientRect();
    var inside = hasMenu && (isRtl ? event.clientX > edge.left : event.clientX < edge.right);
    if (!inside) {
      if (openedByPointer && hasMenu && menuHasFocus()) {
        selectBar(null);
        press(isRtl ? LEFT : RIGHT);
      }
      openedByPointer = waitForExit = false;
    } else if (!waitForExit && !menuHasFocus()) {
      // A row can be scrolled far to the right.
      for (var i = 0; i < 100 && !menuHasFocus(); i++) press(isRtl ? RIGHT : LEFT);
      openedByPointer = menuHasFocus();
      waitForExit = !openedByPointer;
    }
  });

  // Choosing something closes the menu; keep it closed until the pointer has left.
  document.addEventListener('click', function () {
    openedByPointer = false;
    waitForExit = true;
  }, true);
})();
