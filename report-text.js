// Veli ve öğretmen metinleri: haftalık özet, rapor değerlendirmesi, BEP taslağı.
// Hepsi cihazda, kullanım verisinden kurallı olarak üretilir; tanı veya tıbbi
// yorum içermez. Sayılar uygulama içi kullanımı yansıtır.
(function (root) {
    'use strict';

    const pct = (a, b) => (b > 0 ? Math.round((a / b) * 100) : null);
    const pickBy = (list, seed) => list[Math.abs(seed) % list.length];
    const LANGS = ['tr', 'en', 'de'];
    const normLang = lang => (LANGS.indexOf(lang) !== -1 ? lang : 'tr');
    // T(tr, en, de): metni dile göre seçer.
    const tr3 = lang => (tr, en, de) => (lang === 'de' ? de : lang === 'en' ? en : tr);

    function accuracyOf(results) {
        const list = (results || []).map(r => pct(r.items || 0, (r.items || 0) + (r.errors || 0))).filter(v => v !== null);
        if (!list.length) return null;
        const avg = Math.round(list.reduce((a, b) => a + b, 0) / list.length);
        // results en yeniden eskiye sıralı gelir
        const trend = list.length >= 3 ? list[0] - list[list.length - 1] : 0;
        return { avg, trend, count: list.length };
    }

    function categoryNeeds(cats) {
        const rows = (cats || []).filter(c => c.turns > 0).map(c => ({
            label: c.label, turns: c.turns, sim: pct(c.simplify || 0, c.turns), nr: pct(c.noResponse || 0, c.turns)
        }));
        if (!rows.length) return null;
        const bySupport = rows.slice().sort((a, b) => (b.sim + b.nr) - (a.sim + a.nr));
        return { rows, hardest: bySupport[0], easiest: bySupport[bySupport.length - 1] };
    }

    /* ---------------- Haftalık özet ---------------- */
    const TIPS = {
        tr: {
            mic: ['Bu hafta yemekte çocuğunuza iki seçenek sunun ("Su mu, ayran mı?") ve cevabını sesli söylemesini bekleyin.',
                'Akşam birlikte bir resme bakıp "Burada ne var?" diye sorun; tek kelimelik cevabı bile coşkuyla karşılayın.'],
            obj: ['Evde 5 nesne seçin (kaşık, top, ayakkabı...). Gün içinde birini gösterip adını söylemesini isteyin.',
                'Market alışverişinde gördüğünüz 3 meyvenin adını birlikte söyleyin.'],
            few: ['Her gün aynı saatte 5 dakikalık kısa bir pratik, uzun ama seyrek oturumlardan daha etkilidir.',
                'Pratiği bir günlük rutine bağlayın (örneğin kahvaltıdan sonra), böylece alışkanlık olur.'],
            general: ['Gün sonunda "Bugün en çok ne hoşuna gitti?" diye sorun ve cevabını genişleterek tekrar edin.',
                'Bir oyun sırasında sıra almayı çalışın: "Şimdi sıra sende, sonra bende."',
                'Evden çıkarken birlikte "Hoşça kal" deyin; selamlaşmayı günlük rutine katın.',
                'Bir hikâye kitabındaki resimleri birlikte anlatın; her sayfada bir cümle kurmasını teşvik edin.']
        },
        en: {
            mic: ['At meals this week, offer two choices ("Water or juice?") and wait for your child to say the answer aloud.',
                'Look at a picture together in the evening and ask "What is here?"; celebrate even a one-word answer.'],
            obj: ['Pick 5 objects at home (spoon, ball, shoe...). During the day, point to one and ask your child to name it.',
                'At the store, name 3 fruits you see together.'],
            few: ['A 5-minute practice at the same time every day works better than long but rare sessions.',
                'Tie practice to a daily routine (for example after breakfast) so it becomes a habit.'],
            general: ['At the end of the day ask "What did you like most today?" and repeat the answer back in a longer sentence.',
                'Practice turn-taking during a game: "Now your turn, then mine."',
                'Say "Goodbye" together when leaving home; make greetings part of the daily routine.',
                'Tell the pictures of a story book together; encourage one sentence per page.']
        },
        de: {
            mic: ['Bieten Sie Ihrem Kind diese Woche beim Essen zwei Möglichkeiten an („Wasser oder Saft?“) und warten Sie, bis es die Antwort laut sagt.',
                'Schauen Sie abends gemeinsam ein Bild an und fragen Sie „Was ist hier?“; freuen Sie sich auch über eine Antwort mit nur einem Wort.'],
            obj: ['Wählen Sie zu Hause 5 Gegenstände aus (Löffel, Ball, Schuh ...). Zeigen Sie im Laufe des Tages auf einen und lassen Sie Ihr Kind ihn benennen.',
                'Benennen Sie beim Einkaufen gemeinsam 3 Obstsorten, die Sie sehen.'],
            few: ['Eine kurze Übung von 5 Minuten jeden Tag zur gleichen Zeit wirkt besser als lange, aber seltene Einheiten.',
                'Verbinden Sie die Übung mit einer festen Tagesroutine (zum Beispiel nach dem Frühstück), damit sie zur Gewohnheit wird.'],
            general: ['Fragen Sie am Ende des Tages „Was hat dir heute am besten gefallen?“ und wiederholen Sie die Antwort in einem längeren Satz.',
                'Üben Sie bei einem Spiel das Abwechseln: „Jetzt bist du dran, dann ich.“',
                'Sagen Sie beim Verlassen des Hauses gemeinsam „Tschüss“; machen Sie Begrüßen und Verabschieden zur täglichen Routine.',
                'Erzählen Sie gemeinsam die Bilder in einem Bilderbuch; ermutigen Sie Ihr Kind zu einem Satz pro Seite.']
        }
    };

    function weekly(d, lang, name, weekNo) {
        lang = normLang(lang);
        const T = tr3(lang);
        const who = name || T('Çocuğunuz', 'Your child', 'Ihr Kind');
        const micShare = pct(d.mic || 0, d.turns || 0);
        const acc = pct(d.objItems || 0, (d.objItems || 0) + (d.objErrors || 0));
        const parts = [];
        if (d.sessions) {
            parts.push(T(
                `${who} bu hafta ${d.sessions} konuşma seansı tamamladı (${d.minutes || 0} dk) ve ${d.turns || 0} yanıt verdi.`,
                `${who} completed ${d.sessions} speech session${d.sessions > 1 ? 's' : ''} this week (${d.minutes || 0} min) and gave ${d.turns || 0} answers.`,
                `${who} hat diese Woche ${d.sessions} Sprechübung${d.sessions > 1 ? 'en' : ''} abgeschlossen (${d.minutes || 0} Min.) und ${d.turns || 0} Antworten gegeben.`));
            if (micShare !== null && d.turns) {
                parts.push(micShare >= 60
                    ? T(`Yanıtların çoğunu (%${micShare}) sesli verdi.`, `Most answers (${micShare}%) were spoken aloud.`, `Die meisten Antworten (${micShare} %) wurden laut gesprochen.`)
                    : T(`Yanıtların %${micShare} kadarını sesli verdi, kalanında resim kartlarını kullandı.`, `${micShare}% of answers were spoken aloud; the rest used picture cards.`, `${micShare} % der Antworten wurden laut gesprochen; bei den übrigen halfen Bildkarten.`));
            }
        }
        if (d.objPlays) {
            parts.push(T(
                `Nesne oyununu ${d.objPlays} kez oynadı${acc !== null ? `, doğruluk %${acc}` : ''}.`,
                `The object game was played ${d.objPlays} time${d.objPlays > 1 ? 's' : ''}${acc !== null ? ` with ${acc}% accuracy` : ''}.`,
                `Das Gegenstandsspiel wurde ${d.objPlays}-mal gespielt${acc !== null ? `, mit ${acc} % Treffsicherheit` : ''}.`));
        }
        if (d.topics && d.topics.length) {
            parts.push(T(`Çalışılan konular: ${d.topics.join(', ')}.`, `Topics: ${d.topics.join(', ')}.`, `Themen: ${d.topics.join(', ')}.`));
        }
        const bank = TIPS[lang];
        let pool = bank.general;
        if (d.sessions && d.sessions < 3) pool = bank.few;
        else if (micShare !== null && d.turns >= 3 && micShare < 50) pool = bank.mic;
        else if (acc !== null && acc < 70) pool = bank.obj;
        return { summary: parts.join(' '), tip: pickBy(pool, weekNo || 0) };
    }

    /* ---------------- Rapor değerlendirmesi ---------------- */
    function evaluation(x, lang, name) {
        lang = normLang(lang);
        const T = tr3(lang);
        const who = name || T('Çocuğunuz', 'Your child', 'Ihr Kind');
        const paras = [];

        // 1) Katılım
        const s = x.weekSessions || 0;
        paras.push(s === 0
            ? T(`Son 7 güne ait kayıtlı seans henüz yok; bu değerlendirme bugünkü kullanıma dayanıyor.`,
                `There are no saved sessions from the last 7 days yet; this evaluation is based on today's activity.`,
                `Aus den letzten 7 Tagen gibt es noch keine gespeicherten Übungen; diese Einschätzung beruht auf der heutigen Nutzung.`)
            : T(`${who} son 7 günde ${s} kez çalıştı; toplam ${x.weekMinutes || 0} dakika ve ${x.weekTurns || 0} yanıt. `,
                `${who} practised ${s} time${s > 1 ? 's' : ''} in the last 7 days, for a total of ${x.weekMinutes || 0} minutes and ${x.weekTurns || 0} answers. `,
                `${who} hat in den letzten 7 Tagen ${s}-mal geübt, insgesamt ${x.weekMinutes || 0} Minuten und ${x.weekTurns || 0} Antworten. `)
              + (s >= 5 ? T('Bu çok düzenli bir tempo; düzenlilik gelişimin en güçlü destekçilerinden biridir.', 'This is a very regular rhythm, and regularity is one of the strongest supports for progress.', 'Das ist ein sehr regelmäßiger Rhythmus, und Regelmäßigkeit ist eine der stärksten Stützen für Fortschritte.')
                  : s >= 3 ? T('Bu düzenli bir tempo; böyle sürmesi becerilerin yerleşmesine yardım eder.', 'This is a regular rhythm; keeping it steady will help skills settle.', 'Das ist ein regelmäßiger Rhythmus; wenn er so bleibt, festigen sich die Fähigkeiten.')
                      : T('Bu iyi bir başlangıç; her gün kısa bir pratikle daha düzenli hale getirilebilir.', 'This is a good start; short daily practice can make it more regular.', 'Das ist ein guter Anfang; kurze tägliche Übungen können ihn regelmäßiger machen.')));

        // 2) Oyun sonuçları
        const acc = accuracyOf(x.objResults);
        if (acc) {
            const trendTxt = acc.trend >= 10 ? T(' Son oyunlarda belirgin bir artış var.', ' Recent games show a clear improvement.', ' Die letzten Spiele zeigen eine deutliche Verbesserung.')
                : acc.trend <= -10 ? T(' Son oyunlar biraz daha zorlayıcı geçti; daha kısa turlar yardımcı olabilir.', ' Recent games were a bit harder; shorter rounds may help.', ' Die letzten Spiele waren etwas schwieriger; kürzere Runden können helfen.') : '';
            paras.push(T(`Nesne tanıma oyununda son ${acc.count} oyunun ortalama doğruluğu %${acc.avg}. `,
                `In the object recognition game, average accuracy over the last ${acc.count} games was ${acc.avg}%. `,
                `Im Spiel zum Erkennen von Gegenständen lag die durchschnittliche Treffsicherheit der letzten ${acc.count} Spiele bei ${acc.avg} %. `)
                + (acc.avg >= 85 ? T('Tanıdık nesneleri adlandırma ve eşleştirme güçlü bir alan.', 'Naming and matching familiar objects is a strength.', 'Vertraute Gegenstände benennen und zuordnen ist eine Stärke.')
                    : acc.avg >= 60 ? T('Nesne adlandırma düzenli olarak gelişiyor.', 'Object naming is developing steadily.', 'Das Benennen von Gegenständen entwickelt sich stetig.')
                        : T('Nesne adlandırmada destek hâlâ faydalı; evde gerçek nesnelerle çalışmak yardımcı olabilir.', 'Object naming still benefits from support; practising with real objects at home can help.', 'Beim Benennen von Gegenständen ist Unterstützung noch hilfreich; Üben mit echten Gegenständen zu Hause kann helfen.'))
                + trendTxt);
        }

        // 3) Konuşma ve iletişim
        const micShare = pct(x.weekMic || 0, x.weekTurns || 0);
        const needs = categoryNeeds(x.categories);
        let comm = '';
        if (micShare !== null && x.weekTurns) {
            comm += micShare >= 70
                ? T(`Yanıtların çoğu (%${micShare}) bağımsız olarak sesli verildi. `, `Most answers (${micShare}%) were given independently by voice. `, `Die meisten Antworten (${micShare} %) wurden selbstständig laut gegeben. `)
                : micShare >= 40
                    ? T(`Yanıtların yaklaşık %${micShare} kadarı sesli verildi, kalanında resim kartları destek oldu. `, `About ${micShare}% of answers were spoken; picture cards supported the rest. `, `Etwa ${micShare} % der Antworten wurden gesprochen; bei den übrigen halfen Bildkarten. `)
                    : T(`Yanıtlarda ağırlıklı olarak resim kartları kullanıldı (%${100 - micShare}); bu, sesli yanıta giden değerli bir köprüdür. `, `Answers relied mostly on picture cards (${100 - micShare}%); this is a valuable bridge toward spoken answers. `, `Die Antworten stützten sich vor allem auf Bildkarten (${100 - micShare} %); das ist eine wertvolle Brücke zu gesprochenen Antworten. `);
        }
        if (needs && needs.rows.length > 1) {
            comm += T(`En çok destek gereken konu "${needs.hardest.label}" oldu (basitleştirme %${needs.hardest.sim}, yanıtsız %${needs.hardest.nr}); en rahat olduğu konu "${needs.easiest.label}".`,
                `The topic needing the most support was "${needs.hardest.label}" (simplified ${needs.hardest.sim}%, no answer ${needs.hardest.nr}%); the most comfortable one was "${needs.easiest.label}".`,
                `Am meisten Unterstützung brauchte das Thema „${needs.hardest.label}“ (vereinfacht ${needs.hardest.sim} %, ohne Antwort ${needs.hardest.nr} %); am leichtesten fiel „${needs.easiest.label}“.`);
        }
        if (comm) paras.push(comm.trim());

        // 4) Öneri ve kapanış
        const sugg = [];
        if (needs && needs.hardest && (needs.hardest.sim + needs.hardest.nr) >= 30) {
            sugg.push(T(`"${needs.hardest.label}" temasını gün içinde kısa ve oyunlu sorularla gündelik hayata taşıyabilirsiniz.`, `Bring the "${needs.hardest.label}" theme into daily life with short, playful questions.`, `Bringen Sie das Thema „${needs.hardest.label}“ mit kurzen, spielerischen Fragen in den Alltag.`));
        }
        if (micShare !== null && x.weekTurns && micShare < 50) {
            sugg.push(T('İki seçenekli sorular sorup sesli yanıt için birkaç saniye bekleme süresi tanıyın.', 'Offer two-choice questions and give a few seconds of waiting time for a spoken answer.', 'Stellen Sie Fragen mit zwei Auswahlmöglichkeiten und geben Sie einige Sekunden Wartezeit für eine gesprochene Antwort.'));
        }
        if (s < 3) sugg.push(T('Her gün aynı saatte yapılan kısa bir pratik faydalı bir rutin oluşturur.', 'A short practice at the same time each day can build a helpful routine.', 'Eine kurze Übung jeden Tag zur gleichen Zeit kann eine hilfreiche Routine schaffen.'));
        if (!sugg.length) sugg.push(T('Mevcut tempoyu koruyun; yanıtlar kolay gelmeye başladığında seviyeyi biraz artırabilirsiniz.', 'Keep the current rhythm and slightly increase the level when answers feel easy.', 'Behalten Sie den jetzigen Rhythmus bei und erhöhen Sie das Niveau etwas, wenn die Antworten leichtfallen.'));
        paras.push(sugg.join(' ') + T(' Atılan her küçük adım değerli; desteğiniz için teşekkürler.', ' Every small step counts; thank you for your support.', ' Jeder kleine Schritt zählt; danke für Ihre Unterstützung.'));
        return paras.join('\n\n');
    }

    /* ---------------- BEP taslağı ---------------- */
    function bep(x, lang, name) {
        lang = normLang(lang);
        const T = tr3(lang);
        const who = name || T('Öğrenci', 'The student', 'Das Kind');
        const m = x.metrics || {};
        const hist = x.history || [];
        const L = [];
        L.push(T('📝 BEP Dönemsel Gelişim Taslağı', '📝 IEP Periodic Progress Draft', '📝 Förderplan: Entwurf zum Entwicklungsstand'));
        L.push('');
        L.push(T('1) Öğrenci kademesi ve gözlem özeti', '1) Student level and observation summary', '1) Förderbedarf und Beobachtungen'));
        L.push(T(`Destek düzeyi: ${x.categoryLabel || 'Belirtilmemiş'}.`, `Support level: ${x.categoryLabel || 'Not specified'}.`, `Förderbedarf: ${x.categoryLabel || 'Nicht angegeben'}.`));
        if (x.behaviors && x.behaviors.length) L.push(T('Aile/öğretmen tarafından belirtilen: ', 'Noted by the family/teacher: ', 'Von Familie/Fachkraft angegeben: ') + x.behaviors.join('; ') + '.');
        const totalMin = hist.reduce((a, h) => a + (h.durationMin || 0), 0);
        const totalTurns = hist.reduce((a, h) => a + (h.totalTurns || 0), 0);
        L.push(hist.length
            ? T(`${who} ev, okul, market, park ve hastane gibi toplumsal yaşam temalarında ${hist.length} kayıtlı seansa katıldı (${totalMin} dk, ${totalTurns} yanıt).`,
                `${who} took part in ${hist.length} recorded sessions (${totalMin} min, ${totalTurns} answers) in community-life themes such as home, school, market, park and hospital.`,
                `${who} hat an ${hist.length} gespeicherten Übungen zu Alltagsthemen wie Zuhause, Schule, Einkaufen, Park und Krankenhaus teilgenommen (${totalMin} Min., ${totalTurns} Antworten).`)
            : T('Henüz kayıtlı seans yok.', 'No recorded sessions yet.', 'Noch keine gespeicherten Übungen.'));
        L.push('');
        L.push(T('2) İletişim bağımsızlığı gelişimi', '2) Communication independence', '2) Selbstständigkeit in der Kommunikation'));
        if (m.total > 0) {
            L.push(T(`Bağımsız sesli yanıt: %${m.indPct}. Soruyu tekrar dinleme ihtiyacı: %${m.repPct}. Dil basitleştirme ihtiyacı: %${m.simPct}.`,
                `Independent spoken answers: ${m.indPct}%. Need to hear the question again: ${m.repPct}%. Need for simplified language: ${m.simPct}%.`,
                `Selbstständige gesprochene Antworten: ${m.indPct} %. Frage noch einmal hören: ${m.repPct} %. Vereinfachte Sprache nötig: ${m.simPct} %.`));
            L.push(m.indPct >= 60
                ? T('Öğrenci etkileşimlerin çoğunda sesli yanıtı kendisi başlatıyor.', 'The student initiates spoken answers in most interactions.', 'Das Kind beginnt in den meisten Situationen selbst mit einer gesprochenen Antwort.')
                : m.indPct >= 30
                    ? T('Öğrenci etkileşimlerin bir bölümünde sesli yanıt veriyor, kalanında resim kartlarını destek olarak kullanıyor.', 'The student answers by voice in part of the interactions and uses picture cards as support in the rest.', 'Das Kind antwortet in einem Teil der Situationen gesprochen und nutzt in den übrigen Bildkarten als Unterstützung.')
                    : T('Öğrenci şu an ağırlıklı olarak resim kartlarıyla yanıt veriyor; sesli yanıtlar yeni ortaya çıkıyor.', 'The student currently relies mainly on picture cards; spoken answers are emerging.', 'Das Kind antwortet derzeit vor allem mit Bildkarten; gesprochene Antworten entstehen gerade.'));
        } else {
            L.push(T('Metrik verisi henüz toplanmadı.', 'Metric data has not been collected yet.', 'Es wurden noch keine Messdaten gesammelt.'));
        }
        const recent = hist.slice(0, 3);
        const older = hist.slice(3, 6);
        const rate = list => { const t = list.reduce((a, h) => a + (h.totalTurns || 0), 0); return t ? pct(list.reduce((a, h) => a + (h.micUsedInTherapy || 0), 0), t) : null; };
        const rNew = rate(recent);
        const rOld = rate(older);
        if (rNew !== null && rOld !== null) {
            L.push(T(`Önceki seanslarda sesli yanıt oranı %${rOld}, son üç seansta %${rNew}.`, `Spoken answers were ${rOld}% in earlier sessions and ${rNew}% in the latest three.`, `Der Anteil gesprochener Antworten lag in früheren Übungen bei ${rOld} %, in den letzten drei bei ${rNew} %.`));
        }
        L.push('');
        L.push(T('3) Gözlemlenen güçlü yönler', '3) Observed strengths', '3) Beobachtete Stärken'));
        const strengths = [];
        if (hist.length >= 3) strengths.push(T('seanslara düzenli katılım gösteriyor', 'takes part in sessions regularly', 'nimmt regelmäßig an den Übungen teil'));
        if (m.total > 0 && m.indPct >= 50) strengths.push(T('sesli ve bağımsız yanıt verebiliyor', 'answers independently by voice', 'antwortet selbstständig und gesprochen'));
        if (m.total > 0 && m.repPct <= 20) strengths.push(T('soruyu çoğunlukla ilk dinleyişte takip ediyor', 'usually follows the question on first hearing', 'versteht die Frage meist schon beim ersten Hören'));
        if (x.easiest) strengths.push(T(`"${x.easiest}" temasında en rahat`, `is most comfortable in the "${x.easiest}" theme`, `fühlt sich beim Thema „${x.easiest}“ am sichersten`));
        if (!strengths.length) strengths.push(T('etkinliklere destekle katılıyor', 'participates in the activities with support', 'nimmt mit Unterstützung an den Aktivitäten teil'));
        strengths.forEach(sx => L.push('• ' + sx.charAt(0).toLocaleUpperCase(lang) + sx.slice(1) + '.'));
        L.push('');
        L.push(T('4) Sonraki dönem önerileri', '4) Recommendations for the next period', '4) Empfehlungen für den nächsten Zeitraum'));
        const recs = [];
        if (m.total > 0 && m.indPct < 50) recs.push(T('İki seçenekli sorular ve bekleme süresiyle sesli yanıt oranını kademeli olarak artırmak.', 'Increase spoken answers gradually using two-choice questions and waiting time.', 'Gesprochene Antworten schrittweise steigern, mit Fragen mit zwei Auswahlmöglichkeiten und Wartezeit.'));
        if (m.total > 0 && m.simPct >= 30) recs.push(T('Soruları önce basitleştirilmiş biçimde sunup sonra tam cümleye geçmek.', 'Introduce questions first in simplified form, then move to the full sentence.', 'Fragen zuerst in vereinfachter Form stellen und dann zum vollständigen Satz übergehen.'));
        if (m.total > 0 && m.repPct >= 30) recs.push(T('Soruyu tekrarlamadan önce görsel ipucuyla (resim, jest) dinlemeyi desteklemek.', 'Support listening with a visual cue (picture or gesture) before repeating the question.', 'Das Zuhören mit einem visuellen Hinweis (Bild oder Geste) unterstützen, bevor die Frage wiederholt wird.'));
        if (x.hardest) recs.push(T(`"${x.hardest}" temasını akranlar ve aileyle gerçek yaşam ortamlarında çalışmak.`, `Practise the "${x.hardest}" theme in real-life settings with peers and family.`, `Das Thema „${x.hardest}“ in echten Alltagssituationen mit Gleichaltrigen und der Familie üben.`));
        recs.push(T('Kısa ve düzenli seansları sürdürmek, gelişimi BEP ekibiyle birlikte değerlendirmek.', 'Keep short, regular sessions and review progress with the IEP team.', 'Kurze, regelmäßige Übungen beibehalten und die Entwicklung gemeinsam mit dem Förderteam besprechen.'));
        recs.forEach((r, i) => L.push(`${i + 1}. ${r}`));
        L.push('');
        L.push(T('Not: Bu rakamlar yalnızca uygulama içi kullanımı yansıtır; tanı ya da değerlendirme sonucu değildir.', 'Note: These figures reflect in-app usage only and are not a diagnosis or assessment result.', 'Hinweis: Diese Zahlen zeigen nur die Nutzung in der App und sind keine Diagnose und kein Testergebnis.'));
        return L.join('\n');
    }

    const api = { weekly, evaluation, bep, accuracyOf, categoryNeeds };
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    else root.ReportText = api;
})(typeof window !== 'undefined' ? window : this);
