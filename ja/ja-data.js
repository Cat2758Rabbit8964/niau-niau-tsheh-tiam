// 日本語を学ぼう — 23 堂課的資料(第 1–3 堂在此,第 4–23 堂內容在 ja-lessons*.js)
(function () {
  'use strict';
  var JA = window.JA;
  var pt = JA.pt;
  // 第 1~3 堂的 🔊 改用瀏覽器內建語音(data-tts),不用合成音檔
  function tts(html) { return html.replace(/<button /g, '<button data-tts="1" '); }
  function say(k, a) { return tts(JA.sayBtn(k, a)); }
  function sayWord(k, a) { return tts(JA.sayWord(k, a)); }
  function sayGa(k, a) { return tts(JA.sayGa(k, a)); }

  /* ---------- 假名資料 ---------- */
  function conv(s) { return s.replace(/[ぁ-ゖ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) + 0x60); }); }
  var BASIC = [
    ['あ行', [['あ','a'],['い','i'],['う','u'],['え','e'],['お','o']]],
    ['か行', [['か','ka'],['き','ki'],['く','ku'],['け','ke'],['こ','ko']]],
    ['さ行', [['さ','sa'],['し','shi'],['す','su'],['せ','se'],['そ','so']]],
    ['た行', [['た','ta'],['ち','chi'],['つ','tsu'],['て','te'],['と','to']]],
    ['な行', [['な','na'],['に','ni'],['ぬ','nu'],['ね','ne'],['の','no']]],
    ['は行', [['は','ha'],['ひ','hi'],['ふ','fu'],['へ','he'],['ほ','ho']]],
    ['ま行', [['ま','ma'],['み','mi'],['む','mu'],['め','me'],['も','mo']]],
    ['や行', [['や','ya'],null,['ゆ','yu'],null,['よ','yo']]],
    ['ら行', [['ら','ra'],['り','ri'],['る','ru'],['れ','re'],['ろ','ro']]],
    ['わ行', [['わ','wa'],null,null,null,['を','wo']]],
    ['ん', [['ん','n']]]
  ];
  var DAKU = [
    ['が行', [['が','ga'],['ぎ','gi'],['ぐ','gu'],['げ','ge'],['ご','go']]],
    ['ざ行', [['ざ','za'],['じ','ji'],['ず','zu'],['ぜ','ze'],['ぞ','zo']]],
    ['だ行', [['だ','da'],['ぢ','ji'],['づ','zu'],['で','de'],['ど','do']]],
    ['ば行', [['ば','ba'],['び','bi'],['ぶ','bu'],['べ','be'],['ぼ','bo']]],
    ['ぱ行(半濁音)', [['ぱ','pa'],['ぴ','pi'],['ぷ','pu'],['ぺ','pe'],['ぽ','po']]]
  ];
  var YOON = [
    ['きゃ行', [['きゃ','kya'],['きゅ','kyu'],['きょ','kyo']]],
    ['しゃ行', [['しゃ','sha'],['しゅ','shu'],['しょ','sho']]],
    ['ちゃ行', [['ちゃ','cha'],['ちゅ','chu'],['ちょ','cho']]],
    ['にゃ行', [['にゃ','nya'],['にゅ','nyu'],['にょ','nyo']]],
    ['ひゃ行', [['ひゃ','hya'],['ひゅ','hyu'],['ひょ','hyo']]],
    ['みゃ行', [['みゃ','mya'],['みゅ','myu'],['みょ','myo']]],
    ['りゃ行', [['りゃ','rya'],['りゅ','ryu'],['りょ','ryo']]],
    ['ぎゃ行', [['ぎゃ','gya'],['ぎゅ','gyu'],['ぎょ','gyo']]],
    ['じゃ行', [['じゃ','ja'],['じゅ','ju'],['じょ','jo']]],
    ['びゃ行', [['びゃ','bya'],['びゅ','byu'],['びょ','byo']]],
    ['ぴゃ行', [['ぴゃ','pya'],['ぴゅ','pyu'],['ぴょ','pyo']]]
  ];

  function kanaTable(rows, kata, heads) {
    var h = '<div class="table-wrap"><table class="kana-table' + (heads ? '' : ' wide') + '">';
    if (heads) h += '<thead><tr><th></th>' + heads.map(function (x) { return '<th scope="col">' + (kata ? conv(x) : x) + '段</th>'; }).join('') + '</tr></thead>';
    h += '<tbody>';
    rows.forEach(function (r) {
      h += '<tr><th scope="row" class="ja-jp">' + (kata ? conv(r[0]) : r[0]) + '</th>';
      r[1].forEach(function (c) {
        if (!c) { h += '<td></td>'; return; }
        var k = kata ? conv(c[0]) : c[0];
        h += '<td><button type="button" class="kcell" data-tts="1" data-say="' + k + '"><b>' + k + '</b><span>' + c[1] + '</span></button></td>';
      });
      h += '</tr>';
    });
    return h + '</tbody></table></div>';
  }
  var HEADS = ['あ', 'い', 'う', 'え', 'お'];

  /* ---------- 題目產生:假名 ---------- */
  function uniquePool(groups) {
    var seen = {}, pool = [];
    groups.forEach(function (g) { g.forEach(function (r) { r[1].forEach(function (c) {
      if (c && !seen[c[1]]) { seen[c[1]] = 1; pool.push(c); }
    }); }); });
    return pool;
  }
  function kanaQuestion(pool) {
    var p = pool[Math.floor(Math.random() * pool.length)];
    var kata = Math.random() < 0.5, s = kata ? conv(p[0]) : p[0];
    var others = JA.sample(pool.filter(function (c) { return c[1] !== p[1]; }), 3);
    if (Math.random() < 0.5) {
      return { stem: s, big: true, opts: [p[1]].concat(others.map(function (c) { return c[1]; })), a: 0, why: s + ' 讀作 ' + p[1] + '。' };
    }
    return { stem: '哪一個是「' + p[1] + '」?', opts: [s].concat(others.map(function (c) { return kata ? conv(c[0]) : c[0]; })), a: 0, why: p[1] + ' 寫作 ' + s + '。' };
  }
  var POOL1 = uniquePool([BASIC]);
  var POOL2 = uniquePool([DAKU, YOON]);

  function q(stem, opts, a, why) { return { stem: stem, opts: opts, a: a, why: why }; }

  /* ---------- 第 2 堂靜態題 ---------- */
  var STATIC2 = [
    q('「きって(切手)」中的小「っ」是什麼?', ['促音:停頓一拍,不發音', '長音:把前一個音拉長', '拗音:與前一個假名合成一拍', '鼻音:讀成 n'], 0, '小「っ」叫促音,佔一拍的停頓,後面的子音要重疊(kit-te)。'),
    q('「おかあさん」有幾拍?', ['3 拍', '4 拍', '5 拍', '6 拍'], 2, 'o-ka-a-sa-n:長音「あ」算一拍,「ん」也算一拍,共 5 拍。'),
    q('「きゃ」算幾拍?', ['1 拍', '2 拍'], 0, '拗音(い段假名+小ゃゅょ)合成一拍,所以「きゃ」是 1 拍。'),
    q('「びょういん(病院)」有幾拍?', ['3 拍', '4 拍', '5 拍', '6 拍'], 1, 'びょ-う-い-ん = 4 拍。「びよういん(美容院)」則是 5 拍。'),
    q('片假名要把音拉長時,用哪一個符號?', ['ー', 'っ', '゛', '゜'], 0, '片假名的長音用「ー」,例如コーヒー。'),
    q('「ぱ」是在哪一行假名加上記號變來的?', ['は行', 'ま行', 'た行', 'か行'], 0, '「は」行右上加「゜」(半濁點)變成「ぱ」行。')
  ];

  /* ---------- 第 3 堂 ---------- */
  function hs(k, a) { return '<span class="pt pt-demo" data-k="' + k + '" data-a="' + a + '"></span>'; }
  var Q3 = [
    q('下面三個都念「はし」。哪一個是「橋」?<br>A. ' + pt('はし', 1) + '&emsp;B. ' + pt('はし', 2) + '&emsp;C. ' + pt('はし', 0), ['A', 'B', 'C'], 1, '橋 はし[2]:低高(後接「が」時為低高低)。'),
    q('下面三個都念「はし」。哪一個是「箸」?<br>A. ' + pt('はし', 1) + '&emsp;B. ' + pt('はし', 2) + '&emsp;C. ' + pt('はし', 0), ['A', 'B', 'C'], 0, '箸 はし[1]:高低。'),
    q('「端(はし)」是 ' + pt('はし', 0) + '。後面接上「が」變成「はしが」時,音高是?', ['低高高', '高低低', '低高低', '高高低'], 0, '平板型 [0]:第一拍低,其後全部維持高,連助詞也是高。'),
    q('「あめ」' + pt('あめ', 1) + ' 是「雨」還是「飴(糖果)」?', ['雨', '飴'], 0, '雨 あめ[1] 高低;飴 あめ[0] 低高。'),
    q('「あめ」' + pt('あめ', 0) + ' 是「雨」還是「飴(糖果)」?', ['雨', '飴'], 1, '飴 あめ[0] 低高;雨 あめ[1] 高低。'),
    q('詞後標示的 [0] 代表什麼?', ['平板型:第一拍低,之後都高,沒有下降', '第一拍高,之後下降', '整個詞都低', '在第 0 拍下降'], 0, '[0] 是平板型,音高不會下降。'),
    q('詞後標示的 [1] 代表什麼?', ['頭高型:第一拍高,第二拍起下降', '平板型', '尾高型', '第一拍低'], 0, '[1] 表示第 1 拍後下降,所以第一拍高、其餘低。'),
    q('「たまご[2]」(蛋)屬於哪一型?', ['中高型', '平板型', '頭高型', '尾高型'], 0, '3 拍的詞在第 2 拍後下降,不是頭也不是尾,屬於中高型。'),
    q('「はな[2]」(花)是 2 拍的詞,在第 2 拍後下降。它屬於哪一型?', ['尾高型', '中高型', '頭高型', '平板型'], 0, '下降發生在最後一拍之後,只有接助詞時才聽得出來(花が=低高低),屬於尾高型。'),
    q('「せんせい[3]」(老師)是 4 拍,[3] 表示?', ['第 3 拍之後下降,是中高型', '第 3 拍才開始升高', '共有 3 種讀法', '第 3 拍最低'], 0, '低高高低:せ(低)ん(高)せ(高)い(低)。'),
    q('日語的高低音和華語的四聲,最大的不同是?', ['日語以「拍」為單位標示相對的高或低,不是整個音節的升降曲線', '日語有五個聲調', '日語沒有高低音', '日語的高低音只看音量大小'], 0, '日語每一拍只分高、低兩種相對音高,詞形不同會讓高低排列不同。'),
    q('在東京式標準中,一個詞的第 1 拍與第 2 拍的音高通常是?', ['一高一低(不同)', '都是高', '都是低', '沒有規則'], 0, '第 1 拍與第 2 拍音高一定不同;一旦下降,同一個詞裡就不會再升高。'),
    q('哪一個詞是頭高型 [1]?', [pt('ねこ', 1) + ' 貓', pt('いぬ', 2) + ' 犬', pt('さくら', 0) + ' 櫻', pt('みず', 0) + ' 水'], 0, '猫 ねこ[1];犬 いぬ[2](尾高);桜 さくら[0]、水 みず[0] 是平板型。')
  ];
  var PRACTICE3 = [
    q('「さくら[0](櫻)」是哪一型?', ['平板型', '頭高型', '中高型', '尾高型'], 0, '[0] 即平板型。'),
    q('「いぬ[2](犬)」是 2 拍詞,[2] 在最後一拍之後下降。屬於哪一型?', ['尾高型', '頭高型', '平板型', '中高型'], 0, '下降發生在詞尾之後。'),
    q('「うみ[1](海)」第 1 拍和第 2 拍的音高是?', ['高、低', '低、高', '高、高', '低、低'], 0, '頭高型:第一拍高,之後下降。'),
    q('「やま[2](山)」後面接「が」,音高是?', ['低高低', '高低低', '低高高', '高高低'], 0, '尾高型:單念像平板,接助詞時助詞變低。')
  ];

  /* ---------- 課程內容 ---------- */
  function lesson1() {
    return '' +
      '<h2>一、日語的書寫:平假名、片假名、漢字</h2>' +
      '<p>日語混合使用三種文字。<strong>平假名</strong>(ひらがな)用在日語本來就有的詞、助詞和語尾;<strong>片假名</strong>(カタカナ)主要寫外來語、擬聲詞和強調的詞;<strong>漢字</strong>則寫詞語的主要意思。我們先從兩套假名開始,每套各有 46 個基本音,依「あ、か、さ、た、な、は、ま、や、ら、わ」十行、「あ、い、う、え、お」五段排列,因此叫<strong>五十音</strong>。</p>' +
      '<p class="pt-legend">點一下方格,可以聽聽看(此為電腦合成語音,僅供參考;裝置不支援時不會出現發音)。</p>' +
      '<h2>二、平假名</h2>' + kanaTable(BASIC, false, HEADS) +
      '<h2>三、片假名</h2>' + kanaTable(BASIC, true, HEADS) +
      '<h2>四、特別要注意的音</h2>' +
      '<ul>' +
      '<li>「し」念 shi、「ち」念 chi、「つ」念 tsu、「ふ」念 fu(雙唇輕輕吹氣,介於 hu 與 fu 之間),不是 si、ti、tu、hu。</li>' +
      '<li>「を」念 o,和「お」同音,只用來寫助詞(第 8 堂會學到)。表格寫 wo 是為了和「お」區分。</li>' +
      '<li>「ん」是獨立的一拍,不能和前一個假名連在一起念。</li>' +
      '<li>「は」當助詞時念 wa、「へ」當助詞時念 e,同樣留到第 8 堂說明。</li>' +
      '<li>「う」唇形不用圓得像華語的「ㄨ」,放鬆一點。</li>' +
      '</ul>' +
      '<h2>五、容易混淆的假名</h2>' +
      '<ul>' +
      '<li class="ja-jp">平假名:ぬ(nu)/め(me)、わ(wa)/ね(ne)/れ(re)、る(ru)/ろ(ro)</li>' +
      '<li class="ja-jp">片假名:シ(shi)/ツ(tsu)、ソ(so)/ン(n)、ク(ku)/ケ(ke)/タ(ta)</li>' +
      '</ul>' +
      '<p>「シ」的兩點與長撇排成偏橫向,長撇由下往右上挑;「ツ」的兩點與長撇偏直立,長撇由上往左下撇。「ソ」的點在上、斜線由上往下;「ン」的點在左下,長撇向右上挑。多看多寫,就會分得出來。</p>' +
      '<div class="practice" id="practice"></div>';
  }
  function lesson2() {
    return '' +
      '<h2>一、濁音與半濁音</h2>' +
      '<p>在か、さ、た、は行假名的右上角加兩點「゛」(濁點),聲音變成有聲的子音:か→が、さ→ざ、た→だ、は→ば。在は行加小圈「゜」(半濁點)則變成ぱ行。</p>' +
      kanaTable(DAKU, false, HEADS) +
      '<p>「ぢ」與「じ」同音(ji)、「づ」與「ず」同音(zu)。「ぢ、づ」只出現在少數詞裡,例如「はなぢ(鼻血)」、「こづつみ(小包)」,平常寫「じ、ず」就可以。片假名的濁音寫法相同,例如「ガ、ザ、ダ、バ、パ」。</p>' +
      '<h2>二、拗音</h2>' +
      '<p>「き、し、ち、に、ひ、み、り、ぎ、じ、び、ぴ」這些<strong>い段假名</strong>後面接小寫的「ゃ、ゅ、ょ」,兩個字合起來只念<strong>一拍</strong>。小寫與大寫要分清楚:「きゃ(kya,1 拍)」和「きや(ki-ya,2 拍)」是不同的詞。</p>' +
      kanaTable(YOON, false, ['ゃ', 'ゅ', 'ょ'].map(function (x) { return x; })).replace(/<th scope="col">(.)段<\/th>/g, '<th scope="col">$1</th>') +
      '<h2>三、促音「っ」</h2>' +
      '<p>小寫的「っ」(片假名「ッ」)叫<strong>促音</strong>,是一拍的停頓,後面的子音會唸得重疊:' +
      '「がっこう」念 gak-kō、「きって」念 kit-te、「ざっし」念 zas-shi。</p>' +
      '<h2>四、長音</h2>' +
      '<p>把母音拉長一拍,平假名的寫法是:あ段+あ、い段+い、う段+う、え段+い、お段+う。例如「おかあさん」、「おにいさん」、「くうき」、「せんせい」、「おとうさん」。片假名統一用「ー」:コーヒー、ケーキ。長度不同會變成不同的詞,例如「おばさん(阿姨)」與「おばあさん(奶奶)」。</p>' +
      '<h2>五、「拍」:日語的節奏單位</h2>' +
      '<p>日語以<strong>拍</strong>(モーラ)為節奏單位,每一拍的長度差不多。拗音合成 1 拍,但促音「っ」、長音「ー」與「ん」各自算 1 拍。</p>' +
      '<div class="table-wrap"><table class="vocab"><thead><tr><th>詞</th><th>讀音</th><th>拍數</th><th>意思</th></tr></thead><tbody>' +
      '<tr><td class="ja-jp">学校</td><td>' + pt('がっこう', 0) + ' ' + say('がっこう', 0) + '</td><td>4</td><td>學校</td></tr>' +
      '<tr><td class="ja-jp">切手</td><td>' + pt('きって', 0) + ' ' + say('きって', 0) + '</td><td>3</td><td>郵票</td></tr>' +
      '<tr><td class="ja-jp">雑誌</td><td>' + pt('ざっし', 0) + ' ' + say('ざっし', 0) + '</td><td>3</td><td>雜誌</td></tr>' +
      '<tr><td class="ja-jp">写真</td><td>' + pt('しゃしん', 0) + ' ' + say('しゃしん', 0) + '</td><td>3</td><td>照片</td></tr>' +
      '<tr><td class="ja-jp">病院</td><td>' + pt('びょういん', 0) + ' ' + say('びょういん', 0) + '</td><td>4</td><td>醫院</td></tr>' +
      '<tr><td class="ja-jp">美容院</td><td>' + pt('びよういん', 2) + ' ' + say('びよういん', 2) + '</td><td>5</td><td>美髮院</td></tr>' +
      '<tr><td class="ja-jp">東京</td><td>' + pt('とうきょう', 0) + ' ' + say('とうきょう', 0) + '</td><td>4</td><td>東京</td></tr>' +
      '<tr><td class="ja-jp">お母さん</td><td>' + pt('おかあさん', 2) + ' ' + say('おかあさん', 2) + '</td><td>5</td><td>媽媽(稱呼他人的母親或對母親的稱呼)</td></tr>' +
      '<tr><td class="ja-jp">コーヒー</td><td>' + pt('コーヒー', 3) + ' ' + say('コーヒー', 3) + '</td><td>4</td><td>咖啡</td></tr>' +
      '</tbody></table></div>' +
      '<p class="pt-legend">讀音旁的線條與 [數字] 是高低音標記,下一堂課會詳細說明,現在先看看就好。</p>' +
      '<div class="practice" id="practice"></div>';
  }
  function lesson3() {
    return '' +
      '<h2>一、同樣的音,不同的詞</h2>' +
      '<p>華語靠「聲調」分辨字義,日語則靠<strong>高低音</strong>(アクセント)。日語每一拍只分成<strong>高</strong>與<strong>低</strong>兩種相對音高,沒有華語那樣的升降曲線。同樣念「はし」,高低不同,意思就不同:</p>' +
      '<div class="table-wrap"><table class="vocab"><thead><tr><th>詞</th><th>讀音與高低</th><th>後接助詞(以が為例)</th><th>意思</th></tr></thead><tbody>' +
      '<tr><td class="ja-jp">橋</td><td>' + hs('はし', 2) + ' ' + JA.sayWord('はし', 2) + '</td><td>' + hs('はしが', 2) + ' ' + JA.sayGa('はし', 2) + '</td><td>橋(低高)</td></tr>' +
      '<tr><td class="ja-jp">箸</td><td>' + hs('はし', 1) + ' ' + JA.sayWord('はし', 1) + '</td><td>' + hs('はしが', 1) + ' ' + JA.sayGa('はし', 1) + '</td><td>筷子(高低)</td></tr>' +
      '<tr><td class="ja-jp">端</td><td>' + hs('はし', 0) + ' ' + JA.sayWord('はし', 0) + '</td><td>' + hs('はしが', 0) + ' ' + JA.sayGa('はし', 0) + '</td><td>邊緣(低高,後接助詞仍維持高)</td></tr>' +
      '<tr><td class="ja-jp">雨</td><td>' + hs('あめ', 1) + ' ' + JA.sayWord('あめ', 1) + '</td><td>' + hs('あめが', 1) + ' ' + JA.sayGa('あめ', 1) + '</td><td>雨(高低)</td></tr>' +
      '<tr><td class="ja-jp">飴</td><td>' + hs('あめ', 0) + ' ' + JA.sayWord('あめ', 0) + '</td><td>' + hs('あめが', 0) + ' ' + JA.sayGa('あめ', 0) + '</td><td>糖果(低高)</td></tr>' +
      '</tbody></table></div>' +
      '<p>單獨念「橋」和「端」時,都是低高,聽不出差別;一旦後面接上「が」,「橋が」是低高低,「端が」是低高高,差別才出來。這就是日語高低音的一個特色。</p>' +
      '<p class="note">平板型與尾高型單獨念時聽起來相同,所以另有「🔊が」可聽接上「が」的念法。這裡只是以「が」為例,接其他助詞(は、を、に、の⋯⋯)時,音調的變化相同。</p>' +
      '<h2>二、怎麼看標記</h2>' +
      '<ul>' +
      '<li>假名<strong>上方有橫線</strong>:這一拍是高音;沒有線的是低音。</li>' +
      '<li>橫線<strong>右端的短豎線</strong>:從這一拍之後,音高下降。</li>' +
      '<li>詞後的 <strong>[數字]</strong>(NHK 式):數字是「下降前的最後一個高音是第幾拍」,[0] 代表不下降。</li>' +
      '</ul>' +
      '<p>本站採用東京式(標準語)的高低音。不同地區、不同的人,高低音可能不太一樣,以下規則請當作標準語的基本框架。</p>' +
      '<h2>三、三條基本規則</h2>' +
      '<ol>' +
      '<li>第 1 拍與第 2 拍的音高<strong>一定不同</strong>(例外:只有 1 拍的詞)。</li>' +
      '<li>音高一旦下降,同一個詞裡就<strong>不會再升高</strong>。</li>' +
      '<li>一個詞最多只有一個「高音區塊」,所以高低排列只有下面四種類型。</li>' +
      '</ol>' +
      '<h2>四、四種類型</h2>' +
      '<div class="table-wrap"><table class="vocab"><thead><tr><th>類型</th><th>特徵</th><th>例</th><th>後接助詞(以が為例)</th></tr></thead><tbody>' +
      '<tr><td>平板型 [0]</td><td>第 1 拍低,其餘全高,不下降</td><td>' + hs('さくら', 0) + ' 櫻</td><td>' + hs('さくらが', 0) + ' ' + JA.sayGa('さくら', 0) + '</td></tr>' +
      '<tr><td>頭高型 [1]</td><td>第 1 拍高,之後下降</td><td>' + hs('ねこ', 1) + ' 貓</td><td>' + hs('ねこが', 1) + ' ' + JA.sayGa('ねこ', 1) + '</td></tr>' +
      '<tr><td>中高型 [2~]</td><td>中間升高,在最後一拍之前下降</td><td>' + hs('たまご', 2) + ' 蛋</td><td>' + hs('たまごが', 2) + ' ' + JA.sayGa('たまご', 2) + '</td></tr>' +
      '<tr><td>尾高型 [n]</td><td>下降在最後一拍之後,單念像平板,接助詞時助詞變低</td><td>' + hs('いぬ', 2) + ' 犬</td><td>' + hs('いぬが', 2) + ' ' + JA.sayGa('いぬ', 2) + '</td></tr>' +
      '</tbody></table></div>' +
      '<p class="note">同樣地,「が」只是範例,接其他助詞時音調的變化相同。</p>' +
      '<h2>五、更多的例子</h2>' +
      '<div class="table-wrap"><table class="vocab"><thead><tr><th>詞</th><th>讀音與高低</th><th>意思</th></tr></thead><tbody>' +
      '<tr><td class="ja-jp">花</td><td>' + pt('はな', 2) + ' ' + JA.sayBtn('はな', 2) + '</td><td>花(尾高)</td></tr>' +
      '<tr><td class="ja-jp">鼻</td><td>' + pt('はな', 0) + ' ' + JA.sayBtn('はな', 0) + '</td><td>鼻子(平板)</td></tr>' +
      '<tr><td class="ja-jp">海</td><td>' + pt('うみ', 1) + ' ' + JA.sayBtn('うみ', 1) + '</td><td>海(頭高)</td></tr>' +
      '<tr><td class="ja-jp">山</td><td>' + pt('やま', 2) + ' ' + JA.sayBtn('やま', 2) + '</td><td>山(尾高)</td></tr>' +
      '<tr><td class="ja-jp">水</td><td>' + pt('みず', 0) + ' ' + JA.sayBtn('みず', 0) + '</td><td>水(平板)</td></tr>' +
      '<tr><td class="ja-jp">先生</td><td>' + pt('せんせい', 3) + ' ' + JA.sayBtn('せんせい', 3) + '</td><td>老師(中高)</td></tr>' +
      '<tr><td class="ja-jp">日本</td><td>' + pt('にほん', 2) + ' ' + JA.sayBtn('にほん', 2) + '</td><td>日本(中高)</td></tr>' +
      '<tr><td class="ja-jp">魚</td><td>' + pt('さかな', 0) + ' ' + JA.sayBtn('さかな', 0) + '</td><td>魚(平板)</td></tr>' +
      '</tbody></table></div>' +
      '<p class="pt-legend">提醒:電腦合成語音不一定唸得出正確的高低音,請以頁面上的標記為準。想確認更多詞彙的高低音,可到字典頁最下方連結的 OJAD 等工具查詢。</p>' +
      '<div class="practice" id="practice"></div>';
  }

  /* ---------- 課程清單 ---------- */
  var L = [
    { n: 1, title: '五十音', jp: 'ごじゅうおん', group: 0, goal: '認得平假名與片假名的 46 個基本音,能讀出每個假名。', content: lesson1, questions: function () { return Array.apply(null, Array(JA.EXAM_SIZE)).map(function () { return kanaQuestion(POOL1); }); }, practice: function () { return kanaQuestion(POOL1); } },
    { n: 2, title: '濁音・拗音', jp: 'だくおん・ようおん', group: 0, goal: '會讀濁音、半濁音、拗音,並分清楚促音、長音與「拍」的數法。', content: lesson2, questions: function () {
        var gen = Array.apply(null, Array(24)).map(function () { return kanaQuestion(POOL2); });
        return JA.sample(gen, 6).concat(JA.sample(STATIC2, 4));
      }, practice: function () { return kanaQuestion(POOL2); } },
    { n: 3, title: '讀音高低概念', jp: 'アクセント', group: 0, goal: '理解日語高低音的標記方式與四種類型,能分辨「橋」與「箸」。', content: lesson3, questions: function () { return JA.sample(Q3, JA.EXAM_SIZE); }, practice: function () { return PRACTICE3[Math.floor(Math.random() * PRACTICE3.length)]; } },
    { n: 4, title: '基本名詞、代名詞', jp: 'めいし・だいめいし', group: 1 },
    { n: 5, title: '基本動詞', jp: 'どうし', group: 1 },
    { n: 6, title: '基本形容詞', jp: 'けいようし', group: 1 },
    { n: 7, title: '基本量詞等詞彙主題', jp: '数字・時間・色・方向', group: 1 },
    { n: 8, title: '基本助詞(介係詞)', jp: 'じょし', group: 1 },
    { n: 9, title: '基本句型', jp: 'ぶんけい', group: 1 },
    { n: 10, title: '基本句尾變化', jp: '文末の変化', group: 1 },
    { n: 11, title: '基本動詞變化', jp: 'ます・たい・て・ない・た', group: 1 },
    { n: 12, title: '基本形容詞變化', jp: '形容詞の活用', group: 1 },
    { n: 13, title: '進階名詞、代名詞', jp: '名詞・代名詞(応用)', group: 2 },
    { n: 14, title: '進階動詞', jp: '動詞(応用)', group: 2 },
    { n: 15, title: '進階形容詞', jp: '形容詞(応用)', group: 2 },
    { n: 16, title: '進階句型文法', jp: '文法(応用)', group: 2 },
    { n: 17, title: '進階動詞變化', jp: '可能・命令・意向・受身・使役', group: 2 },
    { n: 18, title: '普通形與連體修飾', jp: '普通形・名詞修飾', group: 3 },
    { n: 19, title: '條件與假定', jp: 'ば・たら・と・なら', group: 3 },
    { n: 20, title: '常用句型補充', jp: '文型(N4〜N3)', group: 3 },
    { n: 21, title: '敬語入門', jp: '敬語', group: 3 },
    { n: 22, title: '副詞、接續詞與擬聲擬態語', jp: '副詞・接続詞・オノマトペ', group: 3 },
    { n: 23, title: '漢字入門', jp: '音読み・訓読み', group: 3 }
  ];
  JA.LESSONS = L;
  JA.GROUPS = ['發音篇', '基礎篇', '進階篇'];
  JA.lessonByN = function (n) { return L[n - 1]; };
  JA.hasContent = function (l) { return !!(l && l.content); };
})();
