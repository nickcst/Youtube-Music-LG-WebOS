// The offline screen in the TV's language: heading | message | button.
(function () {
  var TEXT = {
    en: "Can't connect|Check your TV's internet connection. Retrying automatically.|Try again",
    ar: 'تعذّر الاتصال|تحقّق من اتصال التلفزيون بالإنترنت. تتم إعادة المحاولة تلقائيًا.|إعادة المحاولة',
    cs: 'Nelze se připojit|Zkontrolujte připojení televize k internetu. Pokus se automaticky opakuje.|Zkusit znovu',
    da: 'Kan ikke oprette forbindelse|Tjek tv’ets internetforbindelse. Prøver igen automatisk.|Prøv igen',
    de: 'Keine Verbindung|Prüfe die Internetverbindung des Fernsehers. Neuer Versuch erfolgt automatisch.|Erneut versuchen',
    es: 'No se puede conectar|Comprueba la conexión a internet del televisor. Se reintenta automáticamente.|Reintentar',
    fi: 'Yhteyttä ei voi muodostaa|Tarkista television internetyhteys. Yritetään uudelleen automaattisesti.|Yritä uudelleen',
    fr: 'Connexion impossible|Vérifiez la connexion Internet du téléviseur. Nouvelle tentative automatique.|Réessayer',
    he: 'אין אפשרות להתחבר|יש לבדוק את חיבור האינטרנט של הטלוויזיה. מתבצע ניסיון חוזר אוטומטי.|ניסיון נוסף',
    hi: 'कनेक्ट नहीं हो सका|अपने टीवी का इंटरनेट कनेक्शन देखें। अपने-आप फिर से कोशिश की जा रही है।|फिर से कोशिश करें',
    id: 'Tidak dapat terhubung|Periksa koneksi internet TV Anda. Mencoba lagi secara otomatis.|Coba lagi',
    it: 'Impossibile connettersi|Controlla la connessione a Internet della TV. Nuovo tentativo automatico.|Riprova',
    ja: '接続できません|テレビのインターネット接続を確認してください。自動的に再試行しています。|再試行',
    ko: '연결할 수 없음|TV의 인터넷 연결을 확인하세요. 자동으로 다시 시도합니다.|다시 시도',
    nl: 'Kan geen verbinding maken|Controleer de internetverbinding van je tv. Er wordt automatisch opnieuw geprobeerd.|Opnieuw proberen',
    no: 'Kan ikke koble til|Sjekk internettforbindelsen til TV-en. Prøver på nytt automatisk.|Prøv igjen',
    pl: 'Nie można się połączyć|Sprawdź połączenie telewizora z internetem. Automatyczne ponawianie próby.|Spróbuj ponownie',
    pt: 'Não foi possível conectar|Verifique a conexão da TV com a internet. Tentando de novo automaticamente.|Tentar de novo',
    ru: 'Нет подключения|Проверьте подключение телевизора к интернету. Попытки повторяются автоматически.|Повторить',
    sv: 'Det går inte att ansluta|Kontrollera tv:ns internetanslutning. Försöker igen automatiskt.|Försök igen',
    tr: 'Bağlanılamıyor|TV’nizin internet bağlantısını kontrol edin. Otomatik olarak yeniden deneniyor.|Tekrar dene',
    uk: 'Немає з’єднання|Перевірте підключення телевізора до інтернету. Спроби повторюються автоматично.|Повторити',
    vi: 'Không thể kết nối|Hãy kiểm tra kết nối Internet của TV. Đang tự động thử lại.|Thử lại',
    'zh-Hans': '无法连接|请检查电视的互联网连接。正在自动重试。|重试',
    'zh-Hant': '無法連線|請檢查電視的網際網路連線。正在自動重試。|重試'
  };

  // Same as language() in webOSUserScripts/userScript.js.
  function language() {
    var tag = String(navigator.language || 'en');
    if (/^zh/i.test(tag)) return /hant|tw|hk|mo/i.test(tag) ? 'zh-Hant' : 'zh-Hans';
    return tag.toLowerCase().split(/[-_]/)[0].replace(/^(nb|nn)$/, 'no').replace(/^iw$/, 'he');
  }

  var code = TEXT.hasOwnProperty(language()) ? language() : 'en';
  var text = TEXT[code].split('|');
  document.documentElement.lang = code;
  if (code === 'ar' || code === 'he') document.documentElement.dir = 'rtl';
  document.querySelector('#error h1').textContent = text[0];
  document.querySelector('#error p').textContent = text[1];
  document.getElementById('retry').textContent = text[2];
})();
