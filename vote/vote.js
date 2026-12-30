'use strict';
function publicName(name){
  if(typeof name!=='string'||!name.trim()||name.length>100)return false;
  const text=name.normalize('NFKC');
  return !/[\u0000-\u001f\u007f-\u009f\u2028-\u202e\u2066-\u2069\ud800-\udfff<>@]/u.test(text) &&
    !/(?:[a-z][a-z0-9+.-]*:\/\/|www\.|mailto:|tel:|[a-z0-9-]+\.(?:jp|com|net|org|app|co|io)\b)/i.test(text) &&
    !/(?:\d[ ().+-]*){8}|\d{1,3}\.\d+\s*[,、]\s*-?\d{1,3}\.\d+|\d{4}[-/年]\d{1,2}[-/月]\d{1,2}|\d{1,2}:\d{2}/.test(text);
}
function decodePoll(hash){
  if(typeof hash!=='string'||!hash.startsWith('#')||hash.length>1900)return null;
  try{
    const namesOnly=hash.startsWith('#n1=');
    const data=JSON.parse(decodeURIComponent(hash.slice(namesOnly?4:1)));
    if(!Array.isArray(data)||data.length!==2)return null;
    const [poll,items]=data;
    if(typeof poll!=='string'||!/^[0-9a-f]{16}$/.test(poll)||!Array.isArray(items)||items.length<2||items.length>6)return null;
    if(namesOnly){
      if(!items.every(publicName)||new Set(items.map(n=>n.trim().normalize('NFKC').toLowerCase())).size!==items.length)return null;
      return {poll,items:items.map(n=>[n.trim()])};
    }
    for(const row of items){
      if(!Array.isArray(row)||row.length!==3)return null;
      const [name,lat,lng]=row;
      if(!publicName(name)||
        !Number.isFinite(lat)||!Number.isFinite(lng)||Math.abs(lat)>90||Math.abs(lng)>180||(!lat&&!lng))return null;
    }
    return {poll,items};
  }catch{return null;}
}
function replyCode(poll,id,selected){
  return 'TT1-'+poll+'-'+id+'-'+[...selected].sort().join('');
}
const words={
 ur:["جاپان میں کہاں چلیں؟", "کئی جگہیں منتخب کریں اور پورا جواب اصل چیٹ میں بھیجیں۔ جواب خود بخود نہیں بھیجا جائے گا۔", "نقشہ", "جواب شیئر کریں", "نیا لنک مانگیں"],
 te:["జపాన్‌లో ఎక్కడికి వెళ్దాం?", "అనేక ప్రదేశాలు ఎంచుకుని పూర్తి జవాబును మొదటి చాట్‌లో పంపండి. ఆటోమేటిక్‌గా పంపబడదు.", "మ్యాప్", "జవాబు పంచుకోండి", "కొత్త లింక్ అడగండి"],
 ta:["ஜப்பானில் எங்கே போகலாம்?", "பல இடங்களைத் தேர்ந்தெடுத்து முழுப் பதிலையும் பழைய அரட்டையில் அனுப்பவும். தானாக அனுப்பப்படாது.", "வரைபடம்", "பதிலைப் பகிர்", "புதிய இணைப்பைக் கேட்கவும்"],
 pa:["ਜਾਪਾਨ ਵਿੱਚ ਕਿੱਥੇ ਚੱਲੀਏ?", "ਕਈ ਥਾਵਾਂ ਚੁਣ ਕੇ ਪੂਰਾ ਜਵਾਬ ਪਹਿਲੀ ਚੈਟ ਵਿੱਚ ਭੇਜੋ। ਆਪੇ ਨਹੀਂ ਭੇਜਿਆ ਜਾਵੇਗਾ।", "ਨਕਸ਼ਾ", "ਜਵਾਬ ਸਾਂਝਾ ਕਰੋ", "ਨਵਾਂ ਲਿੰਕ ਮੰਗੋ"],
 or:["ଜାପାନରେ କୁଆଡ଼େ ଯିବା?", "ଏକାଧିକ ସ୍ଥାନ ବାଛି ପୂରା ଉତ୍ତର ମୂଳ ଚାଟରେ ପଠାନ୍ତୁ। ଆପେ ପଠାଯିବ ନାହିଁ।", "ମାନଚିତ୍ର", "ଉତ୍ତର ସେୟାର କରନ୍ତୁ", "ନୂଆ ଲିଙ୍କ ମାଗନ୍ତୁ"],
 mr:["जपानमध्ये कुठे जाऊया?", "अनेक ठिकाणे निवडा आणि पूर्ण उत्तर मूळ चॅटमध्ये पाठवा. आपोआप पाठवले जाणार नाही.", "नकाशा", "उत्तर शेअर करा", "नवीन लिंक मागा"],
 ml:["ജപ്പാനിൽ എവിടെ പോകാം?", "പല സ്ഥലങ്ങൾ തിരഞ്ഞെടുത്ത് മുഴുവൻ മറുപടിയും പഴയ ചാറ്റിൽ അയയ്ക്കുക. സ്വയം അയയ്ക്കില്ല.", "ഭൂപടം", "മറുപടി പങ്കിടുക", "പുതിയ ലിങ്ക് ചോദിക്കുക"],
 kn:["ಜಪಾನ್‌ನಲ್ಲಿ ಎಲ್ಲಿಗೆ ಹೋಗೋಣ?", "ಹಲವು ಸ್ಥಳಗಳನ್ನು ಆರಿಸಿ ಪೂರ್ಣ ಉತ್ತರವನ್ನು ಮೂಲ ಚಾಟ್‌ಗೆ ಕಳುಹಿಸಿ. ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಕಳುಹಿಸುವುದಿಲ್ಲ.", "ನಕ್ಷೆ", "ಉತ್ತರ ಹಂಚಿ", "ಹೊಸ ಲಿಂಕ್ ಕೇಳಿ"],
 gu:["જાપાનમાં ક્યાં જઈએ?", "એકથી વધુ સ્થળ પસંદ કરીને આખો જવાબ મૂળ ચેટમાં મોકલો. આપમેળે મોકલાશે નહીં.", "નકશો", "જવાબ શેર કરો", "નવી લિંક માગો"],
 bn:["জাপানে কোথায় যাব?", "একাধিক জায়গা বেছে পুরো উত্তরটি আগের চ্যাটে পাঠান। নিজে থেকে পাঠানো হবে না।", "মানচিত্র", "উত্তর শেয়ার করুন", "নতুন লিঙ্ক চান"],
 hi:["जापान में कहाँ चलें?", "कई जगहें चुनें और पूरा जवाब मूल चैट में भेजें। यह अपने आप नहीं भेजा जाएगा।", "नक्शा", "जवाब साझा करें", "नया लिंक माँगें"],
 uk:["Куди поїдемо в Японії?", "Виберіть кілька місць і надішліть повну відповідь у початковий чат. Автоматичного надсилання немає.", "Карта", "Поділитися відповіддю", "Попросіть нове посилання"],
 tr:["Japonya’da nereye gidelim?", "Birden fazla yer seçip yanıtın tamamını ilk sohbete gönderin. Otomatik gönderilmez.", "Harita", "Yanıtı paylaş", "Yeni bağlantı isteyin"],
 sv:["Vart ska vi i Japan?", "Välj flera platser och skicka hela svaret i den ursprungliga chatten. Inget skickas automatiskt.", "Karta", "Dela svar", "Be om en ny länk"],
 sl:["Kam gremo na Japonskem?", "Izberi več krajev in pošlji celoten odgovor v prvotni klepet. Nič se ne pošlje samodejno.", "Zemljevid", "Deli odgovor", "Prosi za novo povezavo"],
 sk:["Kam pôjdeme v Japonsku?", "Vyberte viac miest a odošlite celú odpoveď do pôvodného četu. Nič sa neodošle automaticky.", "Mapa", "Zdieľať odpoveď", "Vyžiadajte si nový odkaz"],
 ru:["Куда поедем в Японии?", "Выберите несколько мест и отправьте ответ целиком в исходный чат. Автоматической отправки нет.", "Карта", "Поделиться ответом", "Попросите новую ссылку"],
 ro:["Unde mergem în Japonia?", "Alege mai multe locuri și trimite răspunsul complet în conversația inițială. Nu se trimite automat.", "Hartă", "Distribuie răspunsul", "Cere un link nou"],
 pl:["Dokąd jedziemy w Japonii?", "Wybierz kilka miejsc i wyślij całą odpowiedź na pierwotnym czacie. Nic nie wysyła się automatycznie.", "Mapa", "Udostępnij odpowiedź", "Poproś o nowy link"],
 no:["Hvor skal vi dra i Japan?", "Velg flere steder og send hele svaret i den opprinnelige chatten. Ingenting sendes automatisk.", "Kart", "Del svar", "Be om ny lenke"],
 hu:["Hová menjünk Japánban?", "Több helyet is választhatsz. A teljes választ az eredeti csevegésbe küldd. Nincs automatikus küldés.", "Térkép", "Válasz megosztása", "Kérj új linket"],
 he:["לאן נלך ביפן?", "אפשר לבחור כמה מקומות. שלחו את התשובה המלאה בצ׳אט המקורי. אין שליחה אוטומטית.", "מפה", "שיתוף התשובה", "בקשו קישור חדש"],
 el:["Πού πάμε στην Ιαπωνία;", "Διάλεξε πολλά μέρη και στείλε ολόκληρη την απάντηση στην αρχική συνομιλία. Δεν αποστέλλεται αυτόματα.", "Χάρτης", "Κοινοποίηση απάντησης", "Ζήτησε νέο σύνδεσμο"],
 fi:["Minne mennään Japanissa?", "Valitse useita paikkoja ja lähetä koko vastaus alkuperäiseen keskusteluun. Mitään ei lähetetä automaattisesti.", "Kartta", "Jaa vastaus", "Pyydä uusi linkki"],
 da:["Hvor skal vi hen i Japan?", "Vælg flere steder, og send hele svaret i den oprindelige chat. Intet sendes automatisk.", "Kort", "Del svar", "Bed om et nyt link"],
 cs:["Kam pojedeme v Japonsku?", "Vyberte více míst a pošlete celou odpověď do původního chatu. Nic se neodešle automaticky.", "Mapa", "Sdílet odpověď", "Požádejte o nový odkaz"],
 hr:["Kamo idemo u Japanu?", "Odaberi više mjesta i pošalji cijeli odgovor u izvorni razgovor. Slanje nije automatsko.", "Karta", "Podijeli odgovor", "Zatraži novu poveznicu"],
 ca:["On anem al Japó?", "Tria diversos llocs i envia la resposta sencera al xat original. No s’envia automàticament.", "Mapa", "Comparteix la resposta", "Demana un enllaç nou"],
 nl:["Waar gaan we heen in Japan?", "Kies meerdere plekken en stuur het hele antwoord terug in de oorspronkelijke chat. Niets wordt automatisch verstuurd.", "Kaart", "Antwoord delen", "Vraag een nieuwe link"],
 ar:["أين نذهب في اليابان؟", "يمكن اختيار عدة أماكن. أرسل الرد كاملًا في المحادثة الأصلية. لن يُرسل تلقائيًا.", "الخريطة", "مشاركة الرد", "اطلب رابطًا جديدًا"],
 it:["Dove andiamo in Giappone?", "Scegli più luoghi e invia la risposta completa nella chat originale. Nessun invio automatico.", "Mappa", "Condividi risposta", "Chiedi un nuovo link"],
 pt:["Onde vamos no Japão?", "Escolha vários locais e envie a resposta completa na conversa original. O envio não é automático.", "Mapa", "Partilhar resposta", "Peça um novo link"],
 fil:["Saan tayo sa Japan?", "Puwedeng pumili ng marami. Ipadala ang buong sagot sa orihinal na chat. Hindi ito awtomatikong ipapadala.", "Mapa", "Ibahagi ang sagot", "Humingi ng bagong link"],
 ms:["Ke mana kita di Jepun?", "Pilih beberapa tempat dan hantar jawapan penuh dalam sembang asal. Tiada penghantaran automatik.", "Peta", "Kongsi jawapan", "Minta pautan baharu"],
 id:["Ke mana kita di Jepang?", "Pilih beberapa tempat lalu kirim jawaban lengkap ke obrolan semula. Tidak dikirim otomatis.", "Peta", "Bagikan jawaban", "Minta tautan baru"],
 vi:["Đi đâu ở Nhật?", "Chọn nhiều nơi rồi gửi toàn bộ câu trả lời vào cuộc trò chuyện ban đầu. Không tự động gửi.", "Bản đồ", "Chia sẻ câu trả lời", "Hãy xin liên kết mới"],
 th:["ไปไหนดีในญี่ปุ่น", "เลือกได้หลายแห่ง แล้วส่งคำตอบทั้งหมดกลับในแชตเดิม ระบบไม่ส่งอัตโนมัติ", "แผนที่", "แชร์คำตอบ", "ขอลิงก์ใหม่"],
 en:['Where should we go in Japan?','Pick your favorites. Send the full reply back in the same chat. Nothing is sent automatically.','Map','Share reply code','Ask for a new link'],
 ja:['日本でどこに行きたい？','行きたい場所をいくつでも選んで、元のトークに返信してね。選ぶだけでは送信されません。','地図','返信コードを共有','リンクを送り直してもらってください'],
 ko:['일본에서 어디에 갈까요?','여러 곳을 선택하고 원래 채팅에 응답 전체를 보내세요. 자동 전송되지 않습니다.','지도','응답 코드 공유','새 링크를 요청하세요'],
 'zh-Hant':['想去日本哪裡？','可複選。請在原本的聊天中傳回完整回覆，不會自動傳送。','地圖','分享回覆碼','請索取新連結'],
 'zh-Hans':['想去日本哪里？','可多选。请在原聊天中发送完整回复，不会自动发送。','地图','分享回复码','请索取新链接'],
 de:['Wohin in Japan?','Mehrfachauswahl möglich. Sende die ganze Antwort im ursprünglichen Chat zurück.','Karte','Antwortcode teilen','Bitte um einen neuen Link'],
 fr:['Où aller au Japon ?','Plusieurs choix possibles. Renvoyez la réponse complète dans la discussion initiale. Aucun envoi automatique.','Carte','Partager le code','Demandez un nouveau lien'],
 es:['¿Adónde vamos en Japón?','Elige varios lugares y envía la respuesta completa al chat original. No se envía automáticamente.','Mapa','Compartir código','Pide otro enlace']
};
function replyMessage(data,id,selected){
  if(!selected.size)return '';
  return [...selected].sort().map(n=>n+'. '+data.items[n-1][0].trim()).concat(replyCode(data.poll,id,selected)).join('\n');
}
const actions={
 ur:["جواب شیئر کریں", "جواب کاپی کریں", "کاپی ہو گیا۔ اصل چیٹ میں پیسٹ کریں۔", "اوپر کا جواب منتخب کرکے خود کاپی کریں۔"],
 te:["జవాబు పంచుకోండి", "జవాబు కాపీ చేయండి", "కాపీ అయింది. మొదటి చాట్‌లో అతికించండి.", "పై జవాబును ఎంచుకుని మీరే కాపీ చేయండి."],
 ta:["பதிலைப் பகிர்", "பதிலை நகலெடு", "நகலெடுக்கப்பட்டது. பழைய அரட்டையில் ஒட்டவும்.", "மேலுள்ள பதிலைத் தேர்ந்தெடுத்து நகலெடுக்கவும்."],
 pa:["ਜਵਾਬ ਸਾਂਝਾ ਕਰੋ", "ਜਵਾਬ ਕਾਪੀ ਕਰੋ", "ਕਾਪੀ ਹੋ ਗਿਆ। ਪਹਿਲੀ ਚੈਟ ਵਿੱਚ ਪੇਸਟ ਕਰੋ।", "ਉੱਪਰਲਾ ਜਵਾਬ ਚੁਣ ਕੇ ਆਪ ਕਾਪੀ ਕਰੋ।"],
 or:["ଉତ୍ତର ସେୟାର କରନ୍ତୁ", "ଉତ୍ତର କପି କରନ୍ତୁ", "କପି ହେଲା। ମୂଳ ଚାଟରେ ପେଷ୍ଟ କରନ୍ତୁ।", "ଉପର ଉତ୍ତର ବାଛି ନିଜେ କପି କରନ୍ତୁ।"],
 mr:["उत्तर शेअर करा", "उत्तर कॉपी करा", "कॉपी केले. मूळ चॅटमध्ये पेस्ट करा.", "वरील उत्तर निवडून स्वतः कॉपी करा."],
 ml:["മറുപടി പങ്കിടുക", "മറുപടി പകർത്തുക", "പകർത്തി. പഴയ ചാറ്റിൽ ഒട്ടിക്കുക.", "മുകളിലെ മറുപടി തിരഞ്ഞെടുത്ത് പകർത്തുക."],
 kn:["ಉತ್ತರ ಹಂಚಿ", "ಉತ್ತರ ನಕಲಿಸಿ", "ನಕಲಿಸಲಾಗಿದೆ. ಮೂಲ ಚಾಟ್‌ನಲ್ಲಿ ಅಂಟಿಸಿ.", "ಮೇಲಿನ ಉತ್ತರ ಆರಿಸಿ ನೀವೇ ನಕಲಿಸಿ."],
 gu:["જવાબ શેર કરો", "જવાબ કૉપિ કરો", "કૉપિ થયું. મૂળ ચેટમાં પેસ્ટ કરો.", "ઉપરનો જવાબ પસંદ કરીને જાતે કૉપિ કરો."],
 bn:["উত্তর শেয়ার করুন", "উত্তর কপি করুন", "কপি হয়েছে। আগের চ্যাটে পেস্ট করুন।", "উপরের উত্তর বেছে নিজে কপি করুন।"],
 hi:["जवाब साझा करें", "जवाब कॉपी करें", "कॉपी हो गया। मूल चैट में पेस्ट करें।", "ऊपर का जवाब चुनकर खुद कॉपी करें।"],
 uk:["Поділитися відповіддю", "Копіювати відповідь", "Скопійовано. Вставте в початковий чат.", "Виділіть відповідь вище й скопіюйте вручну."],
 tr:["Yanıtı paylaş", "Yanıtı kopyala", "Kopyalandı. İlk sohbete yapıştırın.", "Yukarıdaki yanıtı seçip elle kopyalayın."],
 sv:["Dela svar", "Kopiera svar", "Kopierat. Klistra in i den ursprungliga chatten.", "Markera svaret ovan och kopiera det manuellt."],
 sl:["Deli odgovor", "Kopiraj odgovor", "Kopirano. Prilepi v prvotni klepet.", "Označi zgornji odgovor in ga kopiraj ročno."],
 sk:["Zdieľať odpoveď", "Kopírovať odpoveď", "Skopírované. Vložte do pôvodného četu.", "Označte odpoveď vyššie a skopírujte ju ručne."],
 ru:["Поделиться ответом", "Скопировать ответ", "Скопировано. Вставьте в исходный чат.", "Выделите ответ выше и скопируйте вручную."],
 ro:["Distribuie răspunsul", "Copiază răspunsul", "Copiat. Lipește în conversația inițială.", "Selectează răspunsul de mai sus și copiază-l manual."],
 pl:["Udostępnij odpowiedź", "Kopiuj odpowiedź", "Skopiowano. Wklej na pierwotnym czacie.", "Zaznacz odpowiedź powyżej i skopiuj ją ręcznie."],
 no:["Del svar", "Kopier svar", "Kopiert. Lim inn i den opprinnelige chatten.", "Merk svaret ovenfor og kopier det selv."],
 hu:["Válasz megosztása", "Válasz másolása", "Másolva. Illeszd be az eredeti csevegésbe.", "Jelöld ki és másold ki a fenti választ."],
 he:["שיתוף התשובה", "העתקת התשובה", "הועתק. הדביקו בצ׳אט המקורי.", "בחרו את התשובה למעלה והעתיקו אותה ידנית."],
 el:["Κοινοποίηση απάντησης", "Αντιγραφή απάντησης", "Αντιγράφηκε. Επικόλλησε στην αρχική συνομιλία.", "Επίλεξε την απάντηση παραπάνω και αντίγραψέ την."],
 fi:["Jaa vastaus", "Kopioi vastaus", "Kopioitu. Liitä alkuperäiseen keskusteluun.", "Valitse yllä oleva vastaus ja kopioi se itse."],
 da:["Del svar", "Kopiér svar", "Kopieret. Indsæt i den oprindelige chat.", "Markér svaret ovenfor, og kopiér det manuelt."],
 cs:["Sdílet odpověď", "Kopírovat odpověď", "Zkopírováno. Vložte do původního chatu.", "Označte odpověď výše a zkopírujte ji ručně."],
 hr:["Podijeli odgovor", "Kopiraj odgovor", "Kopirano. Zalijepi u izvorni razgovor.", "Odaberi odgovor iznad i kopiraj ga ručno."],
 ca:["Comparteix la resposta", "Copia la resposta", "Copiada. Enganxa-la al xat original.", "Selecciona la resposta de dalt i copia-la manualment."],
 nl:["Antwoord delen", "Antwoord kopiëren", "Gekopieerd. Plak in de oorspronkelijke chat.", "Selecteer het antwoord hierboven en kopieer het zelf."],
 ar:["مشاركة الرد", "نسخ الرد", "تم النسخ. الصق الرد في المحادثة الأصلية.", "حدد الرد أعلاه وانسخه يدويًا."],
 it:["Condividi risposta", "Copia risposta", "Copiata. Incollala nella chat originale.", "Seleziona la risposta sopra e copiala manualmente."],
 pt:["Partilhar resposta", "Copiar resposta", "Resposta copiada. Cole na conversa original.", "Selecione a resposta acima e copie manualmente."],
 fil:["Ibahagi ang sagot", "Kopyahin ang sagot", "Nakopya. I-paste sa orihinal na chat.", "Piliin at kopyahin ang buong sagot sa itaas."],
 ms:["Kongsi jawapan", "Salin jawapan", "Disalin. Tampal dalam sembang asal.", "Pilih jawapan di atas dan salin sendiri."],
 id:["Bagikan jawaban", "Salin jawaban", "Disalin. Tempel di obrolan semula.", "Pilih jawaban di atas dan salin secara manual."],
 vi:["Chia sẻ câu trả lời", "Sao chép câu trả lời", "Đã sao chép. Dán vào cuộc trò chuyện ban đầu.", "Chọn câu trả lời trên và sao chép thủ công."],
 th:["แชร์คำตอบ", "คัดลอกคำตอบ", "คัดลอกแล้ว วางในแชตเดิม", "เลือกคำตอบด้านบนแล้วคัดลอกเอง"],
 en:['Share reply','Copy reply','Copied. Paste it in the original chat.','Select the reply above and copy it manually.'],
 ja:['返信を共有','返信をコピー','コピーしました。元のチャットに貼り付けてください。','上の返信を長押しして全文をコピーしてください。'],
 ko:['응답 공유','응답 복사','복사했습니다. 원래 채팅에 붙여넣으세요.','위 응답을 길게 눌러 복사하세요.'],
 'zh-Hant':['分享回覆','複製回覆','已複製，請貼到原本的聊天中。','請長按上方回覆並複製全文。'],
 'zh-Hans':['分享回复','复制回复','已复制，请粘贴至原聊天。','请长按上方回复并复制全文。'],
 fr:['Partager','Copier','Copié. Collez la réponse dans la discussion initiale.','Sélectionnez et copiez la réponse ci-dessus.'],
 es:['Compartir','Copiar','Copia lista. Pégala en el chat original.','Selecciona y copia la respuesta de arriba.'],
 de:['Teilen','Kopieren','Kopiert. Im ursprünglichen Chat einfügen.','Antwort oben markieren und kopieren.']
};
const about={
 "ur":"جاپان میں ایک دن",
 "te":"జపాన్‌లో ఒక రోజు",
 "ta":"ஜப்பானில் ஒரு நாள்",
 "pa":"ਜਪਾਨ ਵਿੱਚ ਇੱਕ ਦਿਨ",
 "or":"ଜାପାନରେ ଗୋଟିଏ ଦିନ",
 "mr":"जपानमध्ये एक दिवस",
 "ml":"ജപ്പാനിൽ ഒരു ദിവസം",
 "kn":"ಜಪಾನ್‌ನಲ್ಲಿ ಒಂದು ದಿನ",
 "gu":"જાપાનમાં એક દિવસ",
 "bn":"জাপান ভ্রমণের পরিকল্পনা",
 "hi":"जापान में एक दिन",
 "uk":"День у Японії",
 "tr":"Japonya’da bir gün",
 "sv":"Planera en dag i Japan",
 "sl":"Dan na Japonskem",
 "sk":"Deň v Japonsku",
 "ru":"План на день в Японии",
 "ro":"O zi în Japonia",
 "pl":"Zaplanuj dzień w Japonii",
 "no":"Planlegg en dag i Japan",
 "hu":"Egy nap Japánban",
 "he":"יום ביפן",
 "el":"Μια μέρα στην Ιαπωνία",
 "fi":"Suunnittele päivä Japanissa",
 "da":"Planlæg en dag i Japan",
 "cs":"Naplánujte si den v Japonsku",
 "hr":"Dan u Japanu",
 "ca":"Un dia al Japó",
 "nl":"Plan je dag in Japan",
 "ar":"خطط ليومك في اليابان",
 "it":"Un giorno in Giappone",
 "pt":"Um dia no Japão",
 "fil":"Plano at mapa ng biyahe sa Japan",
 "ms":"Sehari di Jepun",
 "id":"Rencanakan hari di Jepang",
 "vi":"Một ngày ở Nhật Bản",
 "th":"วางแผนเที่ยวญี่ปุ่นหนึ่งวัน",
 "en":"Japan trip planner & map",
 "ja":"行きたい場所から一日の予定を作る",
 "ko":"일본 여행 하루 일정 짜기",
 "zh-Hant":"日本自由行，安排一日行程",
 "zh-Hans":"日本自由行，一天去哪儿",
 "de":"Dein Tag in Japan",
 "fr":"Une journée au Japon",
 "es":"Organiza tu día en Japón"
};
function voteLocale(raw){
  const tag=String(raw||'en').replace(/_/g,'-').toLowerCase();
  const base=tag.split('-')[0];
  if(base==='zh')return !tag.includes('-hans') && /-(hant|tw|hk|mo)\b/.test(tag)?'zh-Hant':'zh-Hans';
  if(base==='yue')return 'zh-Hant';
  if(base==='tl')return 'fil';
  if(base==='nb'||base==='nn')return 'no';
  return Object.prototype.hasOwnProperty.call(words,base)?base:'en';
}
function render(){
  const key=voteLocale(navigator.language);
  const w=words[key];
  document.documentElement.lang=key;
  document.documentElement.dir=['ar','he','ur'].includes(key)?'rtl':'ltr';
  document.title=w[0]+' · Tottoku';
  const data=decodePoll(location.hash);
  const get=id=>document.getElementById(id);
  get('heading').textContent=data?w[0]:w[4];
  get('about').textContent=about[key]||about.en;
  if(!data)return;
  get('hint').textContent=w[1];
  const id=Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(16).padStart(2,'0')).join('');
  const selected=new Set(),reply=get('reply'),output=document.querySelector('output'),footer=document.querySelector('footer');
  footer.hidden=false;
  const a=actions[key]||actions.en,copy=get('copy'),status=get('status');
  reply.hidden=typeof navigator.share!=='function';
  // コードは手動コピーが必要なときだけ表示。共有画面でのキャンセルやタップを回答扱いにしない。
  let sharing=false;
  function refresh(){
    output.hidden=true;
    footer.setAttribute('data-fallback','false');
    status.textContent='';
    reply.disabled=copy.disabled=sharing||!selected.size;
    const count=selected.size?' · '+selected.size:'';
    reply.textContent=a[0]+count;
    copy.textContent=a[1]+(reply.hidden?count:'');
    output.textContent=replyMessage(data,id,selected);
  }
  refresh();
  data.items.forEach(([name,lat,lng],i)=>{
    const row=document.createElement('section'),btn=document.createElement('button'),map=document.createElement('a');
    const update=()=>{
      const on=selected.has(i+1);
      btn.setAttribute('aria-pressed',String(on));
      btn.textContent=(i+1)+'. '+name;
    };
    btn.onclick=()=>{if(sharing)return;if(selected.has(i+1))selected.delete(i+1);else selected.add(i+1);update();refresh();};
    update();
    map.textContent=w[2];map.target='_blank';map.rel='noopener noreferrer';
    // 新しいリンクでは、押した店名だけで検索。既存のリンクは受け取った当時の地点を開く。
    map.href='https://www.google.com/maps/search/?api=1&query='+(lat==null?encodeURIComponent(name):lat+'%2C'+lng);
    map.setAttribute('aria-label',w[2]+' · '+name);
    row.append(btn,map);get('list').append(row);
  });
  function fallback(text){
    if(text!==output.textContent)return;
    footer.setAttribute('data-fallback','true');
    output.hidden=false;status.textContent=a[3];output.focus();
  }
  copy.onclick=async()=>{
    const text=output.textContent;
    if(!text||sharing)return;
    try{
      await navigator.clipboard.writeText(text);
      if(text===output.textContent)status.textContent=a[2];
    }catch{fallback(text);}
  };
  reply.onclick=async()=>{
    const text=output.textContent;
    if(!text||sharing)return;
    sharing=true;refresh();
    try{await navigator.share({text});}
    catch(e){if(e?.name!=='AbortError')fallback(text);}
    finally{sharing=false;reply.disabled=copy.disabled=!selected.size;}
  };
}
if(typeof module!=='undefined')module.exports={decodePoll,replyCode,replyMessage,voteLocale,words,actions,about};
else{window.addEventListener('hashchange',()=>location.reload());render();}
