// Konuşma pratiği hazır cevaplarının Almancası. therapy-replies.js'ten sonra yüklenir,
// aynı yapıyı (lex, generic, negation, q[id].de) doldurur. Kurallar therapy-replies.js başında.
// {W} artikelsiz eklenir; Almanca cümleler bu yüzden "{Wc}, toll!" gibi artikelsiz kurulur.
// Her metni anadili Almanca bir yetişkin (tercihen logoped) okuyup onaylamalı.
(function (root) {
    'use strict';
    const data = root.ReplyData;
    if (!data) return;

    const L = (names, s, e, x) => Object.assign({ lex: [].concat(names), s, e }, x || {});
    const K = (words, s, e, x) => Object.assign({ k: words, s, e }, x || {});
    const E = (m, simple, i, x) => Object.assign({ m: { w: m[0], s: m[1], e: m[2], f: m[3] }, simple, i }, x || {});
    const S = (ids, e) => [].concat(ids).forEach(id => { (data.q[id] = data.q[id] || {}).de = e; });

    /* ===================== SÖZLÜKLER ===================== */
    data.lex.de = {
        PROFANITY: ['=scheiße', '=scheisse', '=scheiß', '=mist', '=arsch', '=arschloch', '=blöd', '=blöde', '=doof', '=idiot', '=dumm', '=fick', '=verdammt', '=kacke', '=depp'],
        DONT_KNOW: ['weiß nicht|weiss nicht|keine ahnung|=weißnicht', 'nicht sicher', 'vergessen|erinnere mich nicht', 'kein plan'],
        YES: ['ja|=jaa|=jap|=jo|=klar|=genau|=doch|=hab|=gab'],
        NO: ['=nein|=nö|=nee|=nichts|=nicht|=kein|=keine'],
        GREETING: ['guten morgen|morgen', 'hallo|=hi|=hey|=servus|=moin|grüß gott', 'willkommen', 'wie geht', 'guten tag', 'guten abend'],
        GOODBYE: ['tschüss|tschüs|=tschau|=ciao|=bye', 'auf wiedersehen|wiedersehen', 'bis morgen|bis später|=bis', 'gute nacht', 'schönen tag'],
        WAVE: ['winken|wink'],
        THANKS: ['danke|dankeschön|vielen dank|=dank'],
        SORRY: ['entschuldigung|entschuldige|tschuldigung', 'tut mir leid|=leid', '=sorry', 'verzeihung'],
        PLEASE: ['bitte|=bidde'],
        HELP: ['hilfe|helfen|hilf', 'kannst du mir helfen'],
        FAMILY: ['Mama|mami|mutti|mutter', 'Papa|papi|vati|vater', 'Bruder|brüder', 'Schwester', 'Oma|omi|großmutter', 'Opa|opi|großvater', 'Tante', 'Onkel', 'Cousin|cousine', 'Familie'],
        TEACHER: ['Lehrerin|lehrer|erzieher'],
        FRIEND: ['Freund|freundin|kumpel'],
        ANIMALS: ['Katze|kätzchen|=mieze', 'Hund|hündchen|welpe', 'Vogel|vögel', 'Fisch', 'Hase|kaninchen|häschen', 'Hamster', 'Schildkröte', 'Papagei', 'Pferd|pony', 'Löwe', 'Elefant', 'Affe', 'Pinguin', 'Dinosaurier|dino', 'Delfin'],
        FOOD: ['Brot|brötchen', 'Käse', 'Ei|=ei|=eier', 'Pfannkuchen|pfannkuchen', 'Nudeln|spaghetti|pasta', 'Reis', 'Hähnchen|chicken|nuggets', 'Suppe', 'Pizza', 'Burger|hamburger', 'Pommes', 'Frikadellen|fleischbällchen', 'Sandwich|toast', 'Müsli|cornflakes', 'Joghurt', 'Würstchen|wurst|hotdog', 'Fischstäbchen', 'Gemüse|karotte|möhre|brokkoli', 'Kuchen', 'Frühstück', 'Essen'],
        FRUIT: ['Apfel|äpfel', 'Banane', 'Birne', 'Orange|apfelsine', 'Erdbeeren|erdbeere', 'Trauben|traube', 'Wassermelone|melone', 'Kirschen|kirsche', 'Pfirsich', 'Ananas', 'Kiwi', 'Blaubeeren|beeren|heidelbeere', 'Obst'],
        DRINK: ['Saft|apfelsaft|orangensaft', 'Milch', '=Wasser', 'Kakao|heiße schokolade', 'Limonade|limo', 'Tee', 'Smoothie'],
        SNACK: ['Schokolade|schoki', 'Chips', 'Kekse|keks', 'Cracker|salzstangen', 'Eis|=eis', 'Süßigkeiten|bonbon', 'Lutscher', 'Popcorn', 'Kuchen|muffin', 'Nüsse', 'Pudding', 'Gummibärchen|gummibären'],
        HUNGRY: ['hunger|hungrig', 'essen will|möchte essen|was essen', 'darf ich|kann ich haben', 'bauch|magen knurrt'],
        TOYS: ['Teddy|teddybär|kuscheltier', 'Auto|autos|spielzeugauto', 'Puppe|puppen', 'Lego', 'Ball', 'Roboter', 'Zug|eisenbahn', 'Flugzeug', 'Dino|dinosaurier', 'Lastwagen|feuerwehrauto', 'Puzzle', 'Handpuppe', 'Knete|schleim', 'Bauklötze|klötze', 'Drachen', 'Luftballon|ballon', 'Spielzeug|spielsachen'],
        GAMES: ['Verstecken|versteck', 'Fangen|fangen spielen', 'Fußball|=ball', 'Schaukel|schaukeln', 'Rutsche|rutschen', 'Wippe', 'Seilspringen', 'Hüpfekästchen|himmel und hölle', 'Sandkasten|=sand', 'Fahrrad|rad fahren', 'Roller|inliner|skateboard', 'Lego', 'Puzzle', 'Brettspiel|karten|uno', 'Rollenspiel|vater mutter kind', 'Klettern|kletter', 'Basketball', 'Tanzen|tanz', 'Puppen', 'Autos', 'Malen|zeichnen', 'Schach', 'Videospiele|tablet|minecraft|roblox|playstation|konsole'],
        SPORTS: ['Fußball', 'Basketball', 'Volleyball', 'Schwimmen|schwimm', 'Laufen|rennen', 'Radfahren|fahrrad', 'Tennis', 'Turnen|gymnastik', 'Tanzen|ballett', 'Karate|judo|taekwondo', 'Skifahren|ski', 'Inlineskaten|skaten|skateboard', 'Handball', 'Yoga', 'Klettern', 'Schach', 'Seilspringen'],
        TV: ['Zeichentrick|cartoon', 'Fernsehen|fernseher|=tv', 'Film|filme|kino'],
        BOOK: ['Geschichte|geschichten|gutenachtgeschichte|märchen', 'Buch|bücher|lesen|vorlesen'],
        MUSIC: ['Musik', 'Singen|sing|lied', 'Tanzen|tanz'],
        DRAW: ['Malen|zeichnen|ausmalen|basteln'],
        HUG: ['Umarmung|umarmen|kuscheln|knuddeln', 'Kuss|küsschen'],
        CARTOON: ['Bluey|bluey', 'Peppa Wutz|peppa', 'Paw Patrol|paw|patrol', 'Die Eiskönigin|eiskönigin|elsa|frozen', 'Spider-Man|spiderman|spider', 'Batman', 'Superman', 'Cars|lightning mcqueen', 'SpongeBob|spongebob', 'Tom und Jerry|tom und jerry|jerry', 'Pokémon|pokemon|pikachu', 'Die Sendung mit der Maus|sendung mit der maus|maus', 'Mascha und der Bär|mascha', 'Minions|minion', 'Sonic|sonic', 'Micky Maus|micky|mickey', 'Toy Story|toy story', 'Biene Maja|maja', 'Feuerwehrmann Sam|sam', 'Barbie', 'Benjamin Blümchen|benjamin', 'Bibi Blocksberg|bibi', 'Paddington', 'Sesamstraße|elmo'],
        SCHOOL_ITEMS: ['Ranzen|schulranzen|rucksack|tasche', 'Stift|bleistift|füller', 'Heft', 'Radiergummi', 'Buch', 'Federmäppchen|mäppchen', 'Buntstifte|filzstifte|stifte', 'Lineal', 'Schere', 'Kleber|klebestift', 'Brotdose|pausenbrot|vesper', 'Trinkflasche|flasche', 'Jacke'],
        ROOM_ITEMS: ['Bett', 'Schreibtisch|tisch', 'Stuhl', 'Schrank', 'Bücher|buch', 'Buntstifte|stifte', 'Tablet|ipad', 'Computer', 'Fernseher', 'Lampe|nachtlicht', 'Kissen', 'Decke|kuscheldecke', 'Spielzeugkiste'],
        CLOTHES: ['Kleidung|anziehsachen|klamotten', 'Socken', 'Schlafanzug|pyjama', 'T-Shirt|shirt|hemd', 'Hose', 'Schuhe', 'Pullover|pulli', 'Jacke|mantel', 'Mütze|hut'],
        MORNING: ['Gesicht waschen|gesicht|wasch', 'Zähne putzen|zähne|putzen', 'frühstücken|frühstück|essen', 'anziehen|zieh mich an|kleidung', 'auf die Toilette|toilette|klo|pipi', 'Bett machen|bett', 'Haare kämmen|kämmen|haare', 'strecken|gähnen', 'Hände waschen|hände', 'Wasser trinken|wasser', 'aufstehen|aufwachen', 'Guten Morgen sagen|guten morgen'],
        OUTGOING: ['Schuhe anziehen|schuhe', 'Jacke anziehen|jacke|mantel', 'anziehen|kleidung', 'Rucksack nehmen|rucksack|tasche', 'Mütze|schal|handschuhe', 'Haare kämmen|kämmen', 'auf die Toilette|toilette|klo', 'Hände waschen|hände', 'Trinkflasche', 'Mama fragen|fragen|sagen', 'Sonnencreme'],
        BEDTIME: ['Zähne putzen|zähne|putzen', 'Schlafanzug anziehen|schlafanzug|pyjama', 'auf die Toilette|toilette|klo', 'Gutenachtgeschichte|geschichte|buch|vorlesen', 'Gesicht waschen|waschen', 'baden|bad|duschen', 'Gute Nacht sagen|gute nacht', 'Wasser trinken|wasser', 'aufräumen|spielzeug', 'Licht ausmachen|licht|lampe', 'kuscheln|umarmen|kuss', 'beten'],
        COLD: ['Decke|kuscheldecke', 'Pulli|pullover|hoodie', 'Jacke|mantel', 'Socken|hausschuhe', 'warmer Kakao|kakao|warme milch|tee|suppe|warm', 'Heizung', 'Fenster zumachen|fenster', 'kuscheln|umarmen'],
        FEEL_POS: ['fröhlich|froh|glücklich', 'gut|super|toll|okay|=ok|prima', 'aufgeregt', 'lustig', 'großartig|wunderbar', 'ruhig|entspannt', 'munter|fit'],
        FEEL_NEG: ['traurig|weine|geweint', 'wütend|sauer|böse', 'ängstlich|angst|sorgen|nervös', 'müde|schläfrig', 'langweilig|gelangweilt', 'krank', 'schlecht'],
        CALM: ['tief atmen|atmen|atme|luft holen', 'kuscheln|umarmen', 'Musik hören|musik|lied', 'malen|zeichnen', 'spielen|spiel', 'schlafen|ausruhen|hinlegen', 'Wasser trinken|wasser', 'zählen', 'ein Buch lesen|lesen|buch|geschichte', 'spazieren gehen|spazieren', 'reden|erzählen', 'Zeichentrick schauen|fernsehen', 'Spielzeug'],
        JOBS: ['Arzt|ärztin|doktor', 'Lehrer|lehrerin', 'Polizist|polizistin|polizei', 'Feuerwehrmann|feuerwehrfrau|feuerwehr', 'Pilot|pilotin', 'Astronaut|astronautin', 'Koch|köchin', 'Fußballspieler|fußballerin|fußballer', 'Tierarzt|tierärztin', 'Krankenpfleger|krankenschwester|pflege', 'Ingenieur|ingenieurin', 'Busfahrer|fahrer', 'Künstler|künstlerin|maler', 'Sänger|sängerin', 'Tänzer|tänzerin|ballerina', 'Soldat', 'Forscher|forscherin|wissenschaftler', 'YouTuber|youtuber', 'Schauspieler|schauspielerin', 'Friseur|friseurin', 'Bauer|bäuerin|landwirt', 'Bauarbeiter', 'Kapitän|seemann', 'Zahnarzt|zahnärztin', 'Anwalt|anwältin', 'Bäcker|bäckerin', 'Superheld|held', 'Prinzessin', 'König|königin', 'Mechaniker', 'Programmierer|programmiererin'],
        POWER: ['Fliegen|flieg', 'Unsichtbar sein|unsichtbar', 'Superstark|stark|kraft', 'Superschnell|schnell', 'Teleportieren|beamen', 'Zaubern|zauber|magie', 'Menschen helfen|helfen', 'mit Tieren sprechen|tieren', 'Zeit anhalten|zeit', 'Heilen|heil', 'Eis', 'Feuer'],
        PLACES: ['Park', 'Strand|meer', 'Schwimmbad|schwimmbecken', 'Wald', 'Freizeitpark|kirmes', 'Zoo', 'Oma und Opa|oma|opa|großeltern', 'Einkaufszentrum|einkaufen', 'Kino', 'Zelten|camping', 'Berge|berg', 'See', 'Aquarium', 'Spielplatz', 'Museum', 'Bücherei|bibliothek'],
        TRAVEL: ['Paris|paris', 'London|london', 'Amerika|amerika|usa', 'Japan|japan', 'Ägypten|pyramiden', 'Disneyland|disney', 'Weltall|mond|mars|weltraum', 'Istanbul|istanbul', 'Türkei|türkei', 'Afrika|safari', 'Strand|meer', 'Nordpol|arktis', 'Australien|australien', 'Italien|italien', 'Spanien|spanien'],
        ROOMS: ['mein Zimmer|zimmer|kinderzimmer', 'Wohnzimmer', 'Küche', 'Badezimmer|bad', 'Balkon', 'Garten', 'Spielzimmer', 'Zimmer von meinem Bruder|bruder|schwester'],
        TRANSPORT: ['zu Fuß|fuß|laufen|gehen', 'Auto', 'Schulbus|bus', 'U-Bahn|ubahn|zug|bahn', 'Straßenbahn|tram', 'Fahrrad|rad', 'Taxi', 'Roller'],
        SUBJECTS: ['Mathe|mathematik|rechnen|zahlen', 'Lesen', 'Schreiben', 'Kunst|malen', 'Musik', 'Sport|turnen', 'Sachkunde|sachunterricht|naturwissenschaft', 'Englisch|englisch', 'Deutsch|deutsch', 'Computer|informatik', 'Theater', 'Spielzeit|pause'],
        AGE: ['vierzehn|=14', 'dreizehn|=13', 'zwölf|=12', 'elf|=11', 'zehn|=10', '=zwei|=2', 'drei|=3', 'vier|=4', 'fünf|=5', '=sechs|=6', 'sieben|=7', 'acht|=8', 'neun|=9'],
        GIFT: ['Fahrrad', 'Buch', 'Torte|kuchen', 'Tablet|ipad', 'Handy|telefon', 'Videospiel|playstation|nintendo|switch|konsole', 'Uhr', 'Farben|buntstifte', 'Lego', 'Überraschung', 'Kleid|kleidung', 'Roller|inliner', 'Luftballons|ballons']
    };

    /* ===================== ORTAK CEVAPLAR ===================== */
    data.generic.de = {
        praise: ['Super', 'Toll', 'Prima', 'Klasse', 'Bravo', 'Spitze'],
        praiseNamed: ['Toll, {NAME}', 'Bravo, {NAME}', 'Super, {NAME}'],
        fallbackPraise: ['Danke, dass du mir das erzählst!', 'Ich höre dir so gern zu!', 'Danke, dass du mir das gesagt hast!'],
        modelIntro: ['Wir können sagen:', 'Eine Idee:', 'Zum Beispiel:'],
        redirectIntro: ['Sagen wir es so:', 'Wir können sagen:'],
        echoIntro: ['Jetzt bist du dran! Zum Beispiel:', 'Du kannst sagen:'],
        dontKnow: ['Das macht nichts!', 'Kein Problem!', 'Lass uns zusammen überlegen.'],
        negAck: ['Okay, verstanden! 👍', 'Alles klar, ich verstehe! 👍'],
        notHeard: ['Ich habe dich nicht gut gehört. Sagst du es noch einmal? 🎤'],
        nextHint: ['Weiter zur nächsten Frage! ➡️', 'Zeit für eine neue Frage! ➡️']
    };

    data.negation.de = {
        words: ['nein', 'nicht', 'kein', 'keine', 'keinen', 'nie', 'niemals', 'nichts', 'nö', 'nee', 'hasse'],
        endings: [],
        except: [],
        stop: ['mag', 'liebe', 'will', 'möchte', 'spiele', 'denke', 'weil', 'wirklich', 'gerne', 'gern']
    };

    /* ===================== SORULAR ===================== */
    // ---------- Alltag ----------
    S('therapy_daily_life_q1', E(['Ich wasche mein Gesicht!', 'Am Morgen wasche ich zuerst mein Gesicht.', '🌞', 'Und was machst du?'], 'Was machst du morgens zuerst?', [
        L('MORNING', ['{Wc}, ein toller Start in den Tag!', 'Prima, {W} ist eine gute Gewohnheit!'], '🌞', { f: 'Was machst du danach?' }),
        L(['GREETING', 'FAMILY'], ['Deiner Familie Guten Morgen sagen ist schön!'], '👋', { f: 'Was machst du danach?' })
    ]));
    S('therapy_daily_life_q2', E(['Meinen Ranzen!', 'Ich nehme meinen Ranzen und meinen Stift mit in die Schule.', '🎒', 'Was nimmst du mit?'], 'Was nimmst du mit in die Schule?', [
        L('SCHOOL_ITEMS', ['{Wc}, das brauchst du in der Schule!', '{Wc} mitnehmen ist eine gute Idee!'], '🎒', { f: 'Was nimmst du noch mit?' }),
        L(['FOOD', 'FRUIT', 'SNACK'], ['{Wc} für die Pause, lecker!'], '🍎', { f: 'Was nimmst du noch mit?' })
    ]));
    S(['therapy_daily_life_q3', 'city_home_q2'], E(['Ich habe Hunger!', 'Mama, ich habe Hunger. Kann ich etwas essen?', '🍽️', 'Was möchtest du essen?'], 'Was sagst du, wenn du Hunger hast?', [
        L('HUNGRY', ['Toll, „Ich habe Hunger“ ist genau richtig!', 'Ja, du kannst sagen: „Mein Bauch knurrt!“'], '🍽️', { w: ['Ja, ich habe Hunger!', 'Genau!'], f: 'Was möchtest du essen?' }),
        L(['FOOD', 'FRUIT', 'SNACK', 'DRINK'], ['„Ich möchte {W}“ ist toll gesagt!', '{Wc}, gute Wahl! Du kannst sagen: „Ich habe Hunger, darf ich {W} haben?“'], '😋', { f: 'Wem sagst du das?' }),
        L('PLEASE', ['„Bitte“ sagen ist sehr höflich!'], '🙏', { f: 'Was möchtest du essen?' })
    ]));
    S('therapy_daily_life_q4', E(['Einen Apfel!', 'Im Laden möchte ich einen Apfel kaufen.', '🍎', 'Was möchtest du kaufen?'], 'Was möchtest du im Laden kaufen?', [
        L(['FRUIT', 'SNACK', 'DRINK', 'FOOD', 'TOYS'], ['{Wc}, gute Wahl!', 'Oh, {W}! Schön.'], '🛒', { f: 'Was würdest du noch kaufen?' })
    ], { neg: true }));
    S(['therapy_daily_life_q5', 'city_home_q4'], E(['Spielen!', 'Am Abend spiele ich gern mit meiner Familie.', '🏠', 'Was machst du am Abend?'], 'Was magst du abends zu Hause?', [
        L('TV', ['Abends Zeichentrick schauen macht Spaß!'], '📺', { f: 'Was schaust du?' }),
        L('BOOK', ['Eine Gutenachtgeschichte ist schön!'], '📖', { f: 'Welche Geschichte magst du?' }),
        L('FAMILY', ['Zeit mit der Familie ist schön!'], '👨‍👩‍👧', { f: 'Was macht ihr zusammen?' }),
        L(['GAMES', 'TOYS'], ['{Wc}, das macht Spaß!', 'Oh, {W}! Toll.'], '🧸', { f: 'Mit wem spielst du?' }),
        L(['FOOD', 'SNACK', 'FRUIT'], ['{Wc}, lecker!'], '😋', { f: 'Was magst du noch?' }),
        L(['DRAW', 'MUSIC'], ['{Wc}, wie schön!'], '🎨', { f: 'Was magst du noch?' }),
        K(['bad|baden|schaum'], ['Ein Bad am Abend ist so entspannend!'], '🛁')
    ], { open: true, neg: true }));
    S('therapy_daily_life_q6', E(['Schuhe anziehen!', 'Zuerst ziehe ich meine Schuhe und meine Jacke an.', '👟', 'Was machst du?'], 'Was ziehst du an, bevor du rausgehst?', [
        L('OUTGOING', ['{Wc}, gut vorbereitet!', 'Zuerst {W}, prima!'], '👟', { f: 'Was machst du danach?' }),
        L('CLOTHES', ['{Wc} anziehen, so machst du dich fertig!'], '👕', { f: 'Was machst du danach?' })
    ]));
    S('therapy_daily_life_q7', E(['Mein Spielzeug!', 'In meinem Zimmer benutze ich am meisten mein Spielzeug.', '🧸', 'Was benutzt du?'], 'Was benutzt du am meisten in deinem Zimmer?', [
        L(['TOYS', 'ROOM_ITEMS'], ['{Wc}, wie schön!', '{Wc}, das benutzt du also oft!'], '🛏️', { f: 'Was machst du damit?' })
    ]));
    S('therapy_daily_life_q8', E(['Ich wasche meine Hände!', 'Vor dem Essen wasche ich meine Hände mit Seife.', '🧼', 'Was machst du?'], 'Was machst du vor dem Essen mit deinen Händen?', [
        K(['wasch|sauber'], ['Ja, wir waschen die Hände mit Seife!', 'Toll, Händewaschen ist so wichtig!'], '🧼', { w: ['Ja, waschen!', 'Genau!'], f: 'Womit trocknest du sie ab?' }),
        K(['seife|schaum'], ['Ja, wir waschen mit Seife, toll!'], '🧼', { f: 'Womit trocknest du sie ab?' }),
        K(['=wasser'], ['Ja, wir waschen mit Wasser und Seife!'], '💧', { f: 'Womit trocknest du sie ab?' }),
        K(['handtuch|abtrocknen|trocken'], ['Abtrocknen ist auch wichtig! Zuerst waschen wir mit Seife.'], '🧼')
    ]));
    S(['therapy_daily_life_q9', 'city_home_q6'], E(['Herzlich willkommen!', 'Ich sage zu unseren Gästen: „Herzlich willkommen!“', '🏠', 'Was sagst du dann?'], 'Was sagst du, wenn Gäste kommen?', [
        K(['willkommen|komm rein|kommt rein'], ['„Willkommen“ sagen ist sehr höflich!', 'Toll, „Willkommen“ ist schön!'], '🏠', { f: 'Was sagst du dann?' }),
        L('GREETING', ['„{Wc}“ sagen ist schön!'], '👋', { f: 'Du kannst auch „Willkommen!“ sagen.' }),
        L('WAVE', ['Winken ist lieb! Du kannst auch „Willkommen!“ sagen.'], '👋')
    ]));
    S('therapy_daily_life_q10', E(['Meine Mama!', 'Heute hat mir meine Mama geholfen.', '🤝', 'Wie hat sie dir geholfen?'], 'Wer hat dir heute geholfen?', [
        K(['niemand|keiner'], ['Ich verstehe. Morgen kannst du jemanden um Hilfe bitten!'], '🤝'),
        K(['allein|selbst|=ich'], ['Du hast es allein geschafft, prima!'], '💪', { f: 'Was hast du allein gemacht?' }),
        L(['FAMILY', 'TEACHER', 'FRIEND'], ['{Wc} hat dir geholfen, wie schön!', 'Schön, {W} hat geholfen!'], '🤝', { f: 'Wie wurde dir geholfen?' })
    ]));

    // ---------- Gefühle ----------
    S('therapy_emotions_q1', E(['Ich bin froh!', 'Heute fühle ich mich froh.', '😊', 'Wie fühlst du dich?'], 'Wie geht es dir heute?', [
        K(['nicht gut|nicht froh|nicht okay|nicht so gut'], ['Danke, dass du es mir sagst. Ich bin bei dir!'], '🤗', { f: 'Was hilft dir, dich besser zu fühlen?' }),
        L('FEEL_NEG', ['Danke, dass du mir sagst, dass du {W} bist.', 'Gut, dass du es mir gesagt hast.'], '🤗', { f: 'Was hilft dir, dich besser zu fühlen?' }),
        L('FEEL_POS', ['Wie schön, dass es dir {W} geht!', 'Toll, du fühlst dich {W}!'], '😊', { f: 'Was hat dich froh gemacht?' })
    ]));
    S('therapy_emotions_q2', E(['Spielen!', 'Spielen macht mich am schnellsten froh.', '😊', 'Was macht dich froh?'], 'Was macht dich froh?', [
        L('HUG', ['Umarmungen machen alle froh!'], '🤗', { f: 'Wen umarmst du am meisten?' }),
        L(['FAMILY', 'FRIEND', 'TEACHER'], ['{Wc} macht dich froh, wie schön!'], '💛', { f: 'Was macht ihr zusammen?' }),
        L(['GAMES', 'TOYS', 'SPORTS', 'TV', 'CARTOON', 'MUSIC', 'DRAW', 'BOOK', 'ANIMALS', 'FOOD', 'SNACK', 'FRUIT'], ['{Wc} macht dich froh, toll!', 'Oh, {W}! Schön.'], '🎉', { f: 'Was macht dich noch froh?' })
    ], { open: true, neg: true }));
    S('therapy_emotions_q3', E(['Meine Mama!', 'Wenn ich traurig bin, möchte ich meine Mama bei mir haben.', '🤗', 'Wen möchtest du?'], 'Wen möchtest du, wenn du traurig bist?', [
        L('HUG', ['Eine Umarmung hilft wirklich!'], '🤗', { f: 'Wen möchtest du umarmen?' }),
        K(['hand halten|hand'], ['Jemandem die Hand halten hilft wirklich!'], '🤝', { f: 'Wer soll deine Hand halten?' }),
        L(['FAMILY', 'TEACHER', 'FRIEND'], ['Es hilft, wenn {W} bei dir ist, oder?'], '🤗', { f: 'Was soll man dir sagen?' }),
        L(['TOYS', 'ANIMALS'], ['{Wc} in deiner Nähe hilft wirklich!'], '🧸', { f: 'Was hilft dir noch?' })
    ]));
    S('therapy_emotions_q4', E(['Mein Herz klopft schnell!', 'Wenn ich aufgeregt bin, klopft mein Herz schnell.', '💓', 'Was passiert in deinem Körper?'], 'Was passiert, wenn du aufgeregt bist?', [
        K(['herz klopft|herz|schnell', 'schwitzige hände|schwitz', 'kribbeln im bauch|kribbel|bauch', 'zittern|zitter', 'rote wangen|rot|wangen', 'hüpfen|springen', 'schnell atmen|atme', 'lächeln|kichern'], ['Ja, das passiert, wenn wir aufgeregt sind!', 'Genau, so fühlt sich Aufregung an!'], '💓', { w: ['Ja, genau!', 'Stimmt!'], f: 'Wie beruhigst du dich danach?' })
    ]));
    S('therapy_emotions_q5', E(['Meiner Mama!', 'Wenn ich Angst habe, sage ich es meiner Mama.', '🛡️', 'Wem sagst du es?'], 'Wem sagst du es, wenn du Angst hast?', [
        K(['niemand|keinem'], ['Wenn du Angst hast, ist es wichtig, es einem Erwachsenen zu sagen, zum Beispiel Mama oder deiner Lehrerin!'], '🛡️'),
        L(['FAMILY', 'TEACHER'], ['{Wc} hilft dir sofort!', 'Ja, {W} hilft dir!'], '🛡️', { f: 'Was sagst du dann?' }),
        K(['polizei|arzt|erwachsen'], ['Ja, es einem Erwachsenen sagen ist genau richtig!'], '🛡️', { f: 'Was sagst du dann?' })
    ]));
    S('therapy_emotions_q6', E(['Froh!', 'Wenn mein Freund mich froh macht, fühle ich mich froh.', '😊', 'Wie fühlst du dich?'], 'Wie fühlst du dich, wenn ein Freund dich froh macht?', [
        L('THANKS', ['Danke sagen ist schön!'], '🙏', { f: 'Wie machst du ihn auch froh?' }),
        L('HUG', ['Eine Umarmung ist so lieb!'], '🤗', { f: 'Wie machst du ihn auch froh?' }),
        L('FEEL_POS', ['Sich {W} fühlen ist wunderbar!', 'Wie schön, du fühlst dich {W}!'], '😊', { f: 'Was sagst du zu ihm?' })
    ]));
    S('therapy_emotions_q7', E(['Tief atmen!', 'Wenn ich mich ärgere, atme ich tief ein und aus.', '😌', 'Was machst du?'], 'Was machst du, um dich zu beruhigen?', [
        K(['weinen|weine'], ['Weinen ist okay. Danach hilft tiefes Atmen.'], '🤗', { f: 'Wer soll dich umarmen?' }),
        L('CALM', ['{Wc}, eine tolle Idee!', '{Wc} hilft wirklich, prima!'], '😌', { f: 'Was hilft dir noch?' }),
        L(['GAMES', 'TOYS', 'TV', 'CARTOON', 'DRAW', 'MUSIC'], ['{Wc}, eine tolle Idee!'], '😌', { f: 'Was hilft dir noch?' })
    ]));
    S('therapy_emotions_q8', E(['Ja!', 'Heute habe ich einen Schmetterling im Garten gesehen. Ich war so überrascht!', '😮', 'Was hat dich überrascht?'], 'Hat dich heute etwas überrascht?', [
        L('YES', ['Oh, was ist passiert? Erzählst du es mir?'], '😮', { w: ['Oh, was ist passiert?'], max: 2 }),
        L('NO', ['Das ist okay! Vielleicht gibt es morgen eine Überraschung.'], '😊', { max: 3 })
    ], { fb: { s: ['Danke, dass du es mir erzählst! Was ist dann passiert?'], w: ['Danke!'], e: '😮' } }));
    S('therapy_emotions_q9', E(['Ich rede ruhig!', 'Wenn ich wütend bin, rede ich langsam und ruhig.', '🤫', 'Wie redest du?'], 'Wie redest du, wenn du wütend bist?', [
        K(['ruhig|langsam|leise|freundlich|nett|nicht schreien|atmen', 'ich bin wütend|ich bin sauer'], ['Toll! Langsam und ruhig reden ist am besten.', 'Ja! Wir reden ruhig, ohne zu schreien.'], '🤫', { w: ['Ja, ruhig!'], f: 'Was hilft dir, ruhig zu werden?' }),
        K(['schrei|brüll'], ['Wenn wir wütend sind, wollen wir manchmal schreien. Aber ruhig reden klappt besser!'], '🤫', { w: ['Lass uns ruhig reden!'] })
    ]));
    S('therapy_emotions_q10', E(['Wir lächeln!', 'Wenn wir froh sind, lächeln wir.', '😄', 'Lächelst du mich an?'], 'Was macht dein Gesicht, wenn du froh bist?', [
        K(['lächeln|lachen|grinsen|kichern', 'augen strahlen|augen', 'wangen|rot', 'zähne'], ['Ja, unser Gesicht strahlt, wenn wir froh sind!', 'Stimmt, wir lächeln, wenn wir froh sind!'], '😄', { w: ['Ja, wir lächeln!'], f: 'Lächelst du mich an?' }),
        L('FEEL_POS', ['Ja! Unser Gesicht lächelt, wenn wir froh sind.'], '😄', { f: 'Lächelst du mich an?' })
    ]));

    // ---------- Miteinander reden ----------
    S('therapy_social_communication_q1', E(['Hallo, lass uns spielen!', 'Ich sage zu meinem Freund: „Hallo, lass uns spielen!“', '👋', 'Was sagst du dann?'], 'Wie begrüßt du einen Freund?', [
        K(['lass uns spielen|wollen wir spielen|spielst du mit|spiel mit mir'], ['Toll! „Lass uns spielen“ ist schön.'], '👋', { f: 'Was möchtest du spielen?' }),
        L('GREETING', ['„{Wc}“ sagen ist schön!', 'Toll, du kannst „{Wc}“ sagen!'], '👋', { f: 'Was sagst du dann?' }),
        L('WAVE', ['Winken ist auch eine schöne Begrüßung!'], '👋', { f: 'Du kannst auch „Hallo!“ sagen.' })
    ]));
    S(['therapy_social_communication_q2', 'city_school_q3'], E(['Ich verstehe das nicht!', 'Frau Lehrerin, ich verstehe das nicht. Können Sie es noch einmal sagen?', '🙋', 'Was macht deine Lehrerin dann?'], 'Was sagst du, wenn du etwas nicht verstehst?', [
        K(['finger heben|melden|hand hoch'], ['Toll! Melde dich und sag: „Ich verstehe das nicht.“'], '✋', { f: 'Was sagst du dann?' }),
        K(['verstehe nicht|versteh nicht|nicht verstanden', 'noch einmal|nochmal|wiederholen', 'erklären', 'fragen|frage'], ['Toll! Du kannst sagen: „Ich verstehe das nicht. Können Sie es noch einmal sagen?“', 'Ja, die Lehrerin fragen ist genau richtig!'], '🙋', { w: ['Ja, genau!'], f: 'Was macht deine Lehrerin dann?' }),
        L('HELP', ['Toll, um Hilfe bitten ist so wichtig!'], '🙋', { f: 'Wie rufst du deine Lehrerin?' }),
        L('DONT_KNOW', ['Ja, du kannst sagen: „Ich weiß es nicht. Können Sie mir helfen?“'], '🙋')
    ]));
    S(['therapy_social_communication_q3', 'city_school_q4'], E(['Darf ich mitspielen?', 'Ich frage meinen Freund: „Darf ich mitspielen?“', '🤝', 'Wenn dein Freund ja sagt, was sagst du?'], 'Was sagst du, wenn du mitspielen möchtest?', [
        K(['darf ich mitspielen|mitspielen|kann ich mitmachen|mitmachen|ich auch'], ['Toll! Du kannst fragen: „Darf ich mitspielen?“', 'Schön, nett fragen ist toll!'], '🤝', { w: ['Ja, genau!'], f: 'Wenn dein Freund ja sagt, was sagst du?' }),
        K(['zusammen|mit dir spielen|lass uns spielen'], ['Toll! „Spielen wir zusammen?“ ist schön.'], '🤝', { f: 'Wenn dein Freund ja sagt, was sagst du?' }),
        L('PLEASE', ['„Bitte“ sagen ist sehr höflich! Du kannst fragen: „Darf ich mitspielen?“'], '🙏')
    ]));
    S('therapy_social_communication_q4', E(['Geht es dir gut?', 'Ich sage: „Geht es dir gut? Kann ich dir helfen?“', '🤗', 'Was machst du dann?'], 'Was sagst du zu einem traurigen Freund?', [
        K(['geht es dir gut|alles okay|alles gut|was ist los|was ist passiert|sei nicht traurig|nicht weinen|wird wieder gut|ich bin da', 'kann ich helfen|helfen', 'umarm', 'spiel mit mir|lass uns spielen'], ['Schön! Du kümmerst dich um deinen Freund, das ist wunderbar.', 'So lieb! Dein Freund fühlt sich gleich besser.'], '🤗', { w: ['So lieb!'], f: 'Was machst du dann?' })
    ]));
    S(['therapy_social_communication_q5', 'city_market_q4', 'city_park_q4'], E(['Ich warte ruhig!', 'Ich warte ruhig, bis ich dran bin.', '⏳', 'Was machst du, wenn du dran bist?'], 'Was machst du, während du wartest?', [
        K(['warte|warten', 'ruhig|leise|still', 'dran|der reihe nach|schlange|anstellen', 'nicht drängeln|nicht schubsen|nicht vordrängeln', 'geduldig', 'hinten anstellen|hinter'], ['Toll! Wir warten ruhig, bis wir dran sind.', 'Prima, geduldig warten ist schön!'], '⏳', { w: ['Ja, wir warten ruhig!'], f: 'Was machst du, wenn du dran bist?' }),
        K(['schubs|drängel|vordrängeln|zuerst'], ['Hm, wir schubsen nicht. Wir warten ruhig, bis wir dran sind!'], '⏳')
    ]));
    S('therapy_social_communication_q6', E(['Entschuldigung!', 'Ich sage: „Entschuldigung, geht es dir gut?“', '🙏', 'Was machst du dann?'], 'Was sagst du, wenn du jemanden anrempelst?', [
        L('SORRY', ['Toll! „{Wc}“ sagen ist sehr höflich.', 'Prima, „{Wc}“ ist schön!'], '🙏', { f: 'Was machst du dann?' }),
        K(['geht es dir gut|alles okay|hat es weh getan|tut es weh'], ['So lieb! Du kannst auch „Entschuldigung“ sagen.'], '🙏')
    ]));
    S('therapy_social_communication_q7', E(['Möchtest du auch?', 'Ich frage: „Möchtest du auch damit spielen?“', '🧸', 'Was sagt dein Freund?'], 'Wie teilst du ein Spielzeug?', [
        K(['möchtest du|willst du|du kannst|zusammen|teilen|hier bitte|nimm|du bist dran|abwechseln'], ['Toll! Du kannst sagen: „Möchtest du auch? Wir spielen zusammen.“', 'Teilen ist schön, prima!'], '🧸', { w: ['Teilen ist toll!'], f: 'Was sagt dein Freund?' })
    ]));
    S(['therapy_social_communication_q8', 'city_hospital_q4'], E(['Ich höre zu und antworte!', 'Zuerst höre ich zu, dann antworte ich.', '💬', 'Was fragst du zurück?'], 'Was machst du, wenn dich jemand etwas fragt?', [
        K(['antwort', 'zuhören|zuhör|hören', 'anschauen|augen', 'sagen|erzählen', 'freundlich|höflich|nett', '=ja|=nein'], ['Toll! Zuerst hören wir zu, dann antworten wir.', 'Schön, anschauen und antworten ist toll!'], '💬', { w: ['Ja, genau!'], f: 'Was fragst du zurück?' })
    ]));
    S(['therapy_social_communication_q9', 'city_school_q8'], E(['Hallo, ich heiße ...', 'Ich sage: „Hallo, ich heiße ...“', '🙋', 'Dann kannst du nach dem Namen fragen!'], 'Wie stellst du dich vor?', [
        K(undefined, ['Schön, dich kennenzulernen, {NAME}! Tolle Vorstellung.'], '🙋', { name: true, f: 'Dann kannst du nach dem Namen fragen!' }),
        K(['ich heiße|mein name|ich bin', 'freut mich'], ['Toll! Du kannst sagen: „Hallo, ich heiße ...“'], '🙋', { f: 'Dann kannst du nach dem Namen fragen!' }),
        L('GREETING', ['Mit „{Wc}“ anfangen ist schön! Dann kannst du deinen Namen sagen.'], '👋')
    ]));
    S('therapy_social_communication_q10', E(['Gern geschehen!', 'Ich sage: „Gern geschehen, jederzeit!“', '😊', 'Wem hast du heute geholfen?'], 'Was sagst du, nachdem du geholfen hast?', [
        K(['gern geschehen|gerne|bitte schön|bitteschön', 'kein problem', 'jederzeit', 'hab ich gern gemacht', 'schönen tag'], ['Toll! „Gern geschehen“ ist sehr höflich.', 'Schön, was für eine nette Antwort!'], '😊', { w: ['Ja, gern geschehen!'], f: 'Wem hast du heute geholfen?' }),
        L('THANKS', ['Danke sagen ist auch schön! Nach dem Helfen kannst du „Gern geschehen“ sagen.'], '😊')
    ]));

    // ---------- Spiel und Sport ----------
    S(['therapy_play_sports_q1', 'city_park_q1'], E(['Die Schaukel!', 'Auf dem Spielplatz mag ich die Schaukel am liebsten.', '🛝', 'Was spielst du?'], 'Was spielst du im Park?', [
        L(['GAMES', 'SPORTS', 'TOYS'], ['{Wc}, das macht Spaß!', 'Oh, {W}! Gute Wahl.'], '🛝', { f: 'Mit wem spielst du?' })
    ], { neg: true }));
    S('therapy_play_sports_q2', E(['Fußball!', 'Ich finde Fußball lustiger!', '⚽', 'Warum magst du es?'], 'Fußball oder Basketball?', [
        K(['beide|beides'], ['Beides macht Spaß, du hast recht!'], '⚽', { f: 'Was spielst du öfter?' }),
        K(['fußball|fussball|=ball'], ['Fußball, toll! Tore schießen macht so viel Spaß.'], '⚽', { f: 'Mit wem spielst du?' }),
        K(['basketball|basket'], ['Basketball, super! Körbe werfen macht so viel Spaß.'], '🏀', { f: 'Mit wem spielst du?' }),
        K(['keins|keines|keiner'], ['Das ist okay! Welches Spiel magst du?'], '😊'),
        L('SPORTS', ['{Wc} macht auch Spaß!'], '🏅', { f: 'Warum magst du es?' })
    ]));
    S('therapy_play_sports_q3', E(['Torwart!', 'In einer Mannschaft möchte ich Torwart sein.', '🥅', 'Was möchtest du sein?'], 'Was möchtest du in einer Mannschaft sein?', [
        K(['Torwart|torhüter|tor', 'Stürmer|tore schießen', 'Verteidiger|abwehr', 'Kapitän', 'Mittelfeld', 'Schiedsrichter', 'Läufer', 'Spieler|mitspieler'], ['{Wc}, eine sehr wichtige Aufgabe!', 'Toll, {W}! Deine Mannschaft zählt auf dich.'], '🥅', { f: 'Wie hilfst du deiner Mannschaft?' })
    ]));
    S(['therapy_play_sports_q4', 'map_hobby_q3'], E(['Lego!', 'Zu Hause spiele ich am liebsten Lego.', '🧱', 'Was spielst du?'], 'Was spielst du zu Hause?', [
        L(['GAMES', 'TOYS'], ['Du kennst so viele Spiele, toll!'], '🎲', { min: 2, f: 'Welches magst du am liebsten?' }),
        L(['GAMES', 'TOYS'], ['{Wc}, das macht Spaß!', 'Oh, {W}! Ein tolles Spiel.'], '🎲', { f: 'Mit wem spielst du?' })
    ], { neg: true, open: true }));
    S('therapy_play_sports_q5', E(['Die Regeln einhalten!', 'Beim Spielen halte ich mich an die Regeln und warte, bis ich dran bin.', '🤝', 'Worauf achtest du?'], 'Was ist beim Spielen wichtig?', [
        K(['Regeln|regel', 'abwechseln|dran|der reihe nach', 'nicht schummeln|schummel', 'nicht schubsen', 'teilen', 'nett sein|nett|freundlich', 'aufpassen|vorsichtig', 'nicht ärgern|verlieren', 'Spaß haben|spaß'], ['{Wc}, sehr wichtig!', 'Ja, so wird das Spiel schöner!'], '🤝', { w: ['Sehr wichtig!'], f: 'Was ist noch wichtig?' })
    ]));
    S('therapy_play_sports_q6', E(['Fahrrad!', 'Beim Fahrradfahren bewege ich mich mehr.', '🚲', 'Wann bist du zuletzt Fahrrad gefahren?'], 'Fahrrad oder Ball?', [
        K(['beide|beides'], ['Bei beidem bewegst du dich, du hast recht!'], '🚲', { f: 'Was magst du lieber?' }),
        K(['fahrrad|rad'], ['Fahrrad, toll! Beim Treten bleibst du in Bewegung.'], '🚲', { f: 'Wann bist du zuletzt Fahrrad gefahren?' }),
        K(['ball|fußball|basketball'], ['Ballspiele, super! Beim Rennen bleibst du in Bewegung.'], '⚽', { f: 'Mit wem spielst du Ball?' })
    ]));
    const afterSportDe = (ask) => E(['Ich schwitze!', ask === 'run' ? 'Wenn ich renne, schwitze ich und bin froh.' : 'Nach dem Sport schwitze ich und bin froh.', '💪', 'Wie fühlt sich dein Körper an?'],
        ask === 'run' ? 'Wie fühlst du dich, wenn du rennst?' : 'Wie fühlst du dich nach dem Sport?', [
            K(['schwitz', 'müde', 'herz klopft|herz|schnell', 'außer atem|atem|atme', 'heiß|warm', 'stark', 'froh|gut|super', 'energie|fit'], ['Ja, genau! Unser Körper arbeitet fleißig.', 'Stimmt, so fühlt sich unser Körper an!'], '💪', { w: ['Ja, genau!'], f: 'Was trinkst du danach?' })
        ]);
    S('therapy_play_sports_q7', afterSportDe('sport'));
    S('city_park_q5', afterSportDe('run'));
    S('therapy_play_sports_q8', E(['Zuerst höre ich zu!', 'Zuerst höre ich mir die Regeln an, dann probiere ich es.', '🧩', 'Was machst du dann?'], 'Was machst du zuerst bei einem neuen Spiel?', [
        K(['zuhören|hören|zuhör', 'zuschauen|schauen|gucken', 'regeln lernen|regeln|lernen', 'fragen', 'ausprobieren|probieren', 'lesen'], ['Toll! Zuerst lernen wir, dann spielen wir.', 'Schön, so lernst du es leicht!'], '🧩', { w: ['Ja, genau!'], f: 'Was machst du dann?' })
    ]));
    S(['therapy_play_sports_q9', 'city_park_q3'], E(['Spiel zu mir!', 'Ich sage: „Kannst du mir den Ball zuspielen?“', '⚽', 'Was machst du, wenn der Ball kommt?'], 'Was sagst du, wenn du den Ball haben möchtest?', [
        K(['zuspielen|abspielen|passen|spiel zu', 'zu mir|hier|hierher', 'werfen|schießen|kicken', 'ich bin frei|frei', 'rufen|name', 'hand hoch|winken'], ['Toll! Du kannst sagen: „Kannst du mir den Ball zuspielen?“', 'Super, dein Freund versteht dich!'], '⚽', { w: ['Super, zu mir!'], f: 'Was machst du, wenn der Ball kommt?' }),
        L('PLEASE', ['„Bitte“ ist sehr höflich! „Spielst du mir bitte den Ball zu?“'], '⚽')
    ]));
    S('therapy_play_sports_q10', E(['Fahrrad fahren!', 'Heute möchte ich Fahrrad fahren ausprobieren.', '🏅', 'Welchen Sport würdest du ausprobieren?'], 'Welchen Sport würdest du heute ausprobieren?', [
        L(['SPORTS', 'GAMES'], ['{Wc} ausprobieren ist eine tolle Idee!', 'Oh, {W}! Das macht bestimmt Spaß.'], '🏅', { f: 'Mit wem würdest du es ausprobieren?' })
    ], { neg: true }));

    // ---------- Stadt: Zuhause ----------
    S('city_home_q1', E(['Mit Mama!', 'Am Morgen rede ich zuerst mit meiner Mama.', '🌞', 'Was sagst du?'], 'Mit wem redest du morgens zuerst?', [
        K(['niemand|keinem'], ['Ich verstehe. Du kannst deiner Familie „Guten Morgen“ sagen!'], '🌞'),
        L(['FAMILY', 'ANIMALS'], ['{Wc}, wie schön! Morgens reden ist schön.', 'Oh, {W}! Ein schöner Start in den Tag.'], '🌞', { f: 'Was sagst du dann?' }),
        L('GREETING', ['„{Wc}“ sagen ist schön!'], '👋', { f: 'Zu wem sagst du das?' })
    ]));
    S('city_home_q3', E(['Kannst du mir helfen?', 'Mama, ich finde mein Spielzeug nicht. Kannst du mir helfen?', '🧸', 'Was sagst du, wenn du es findest?'], 'Was sagst du, wenn du dein Spielzeug nicht findest?', [
        K(['finde nicht|find nicht|verloren|wo ist|suchen|such'], ['Toll! Du kannst sagen: „Mama, ich finde mein Spielzeug nicht. Kannst du mir helfen?“'], '🧸', { w: ['Ja, genau!'], f: 'Was sagst du, wenn du es findest?' }),
        L('HELP', ['Toll, nett um Hilfe bitten ist schön!'], '🧸', { w: ['Ja, genau!'], f: 'Was sagst du, wenn du es findest?' }),
        L('PLEASE', ['„Bitte“ sagen ist sehr höflich!'], '🙏', { f: 'Was sagst du, wenn du es findest?' })
    ]));
    S('city_home_q5', E(['Zähne putzen!', 'Vor dem Schlafen putze ich meine Zähne und ziehe meinen Schlafanzug an.', '🌙', 'Was machst du?'], 'Was machst du vor dem Schlafengehen?', [
        L('BEDTIME', ['{Wc}, gut vorbereitet!', 'Vor dem Schlafen {W}, prima!'], '🌙', { f: 'Was machst du danach?' })
    ]));
    S('city_home_q7', E(['Eine Decke!', 'Wenn mir kalt ist, frage ich nach einer Decke.', '🧣', 'Wem sagst du es?'], 'Was möchtest du, wenn dir kalt ist?', [
        K(['kalt|frier'], ['Toll! „Mir ist kalt“ sagen ist genau richtig.'], '🧣', { f: 'Wonach fragst du?' }),
        L('COLD', ['{Wc} hält dich warm!', 'Nach {W} fragen ist eine tolle Idee!'], '🧣', { f: 'Wem sagst du es?' }),
        L('FAMILY', ['{Wc} kann dir helfen! Du kannst sagen: „Mir ist kalt.“'], '🧣', { f: 'Wonach fragst du?' })
    ]));
    S('city_home_q8', E(['Bitte schön!', 'Ich sage: „Klar, bitte schön!“', '🍽️', 'Was sagst du, wenn du etwas möchtest?'], 'Was sagst du, wenn du jemandem etwas reichst?', [
        K(['bitte schön|bitteschön|hier bitte|hier', 'klar|okay|=ok|natürlich|gerne'], ['Toll! „Bitte schön“ ist sehr höflich.', 'Schön, du kannst sagen: „Klar, bitte schön!“'], '🍽️', { w: ['Ja, bitte schön!'], f: 'Was sagst du, wenn du etwas möchtest?' }),
        L('PLEASE', ['So höflich! Beim Reichen kannst du auch „Bitte schön“ sagen.'], '🍽️')
    ]));
    S('city_home_q9', E(['Mein Spielzeug!', 'Ich räume mein Spielzeug in die Spielzeugkiste.', '🧹', 'Was räumst du noch auf?'], 'Was räumst du beim Aufräumen weg?', [
        L(['TOYS', 'ROOM_ITEMS', 'CLOTHES', 'SCHOOL_ITEMS'], ['{Wc}, prima! Dein Zimmer wird blitzblank.', 'Toll, {W}! Aufräumen ist schön.'], '🧹', { f: 'Was räumst du noch auf?' })
    ]));
    S('city_home_q10', E(['Wir haben Kuchen gebacken!', 'Ich war so froh, als ich mit meiner Mama Kuchen gebacken habe.', '🏠', 'Was ist an dem Tag noch passiert?'], 'Ein froher Moment zu Hause?', [
        K(['geburtstag|party|feier'], ['Ein Geburtstag ist so ein froher Moment!'], '🎂', { f: 'Was habt ihr an dem Tag gemacht?' }),
        L('FAMILY', ['Frohe Momente mit der Familie sind schön!'], '👨‍👩‍👧', { f: 'Was habt ihr zusammen gemacht?' }),
        L(['GAMES', 'TOYS', 'TV', 'CARTOON'], ['{Wc}, was für ein lustiger Moment!'], '🎉', { f: 'Mit wem warst du da?' }),
        L(['FOOD', 'SNACK', 'FRUIT'], ['{Wc}, was für ein süßer Moment!'], '😋', { f: 'Mit wem warst du da?' })
    ], { open: true }));

    // ---------- Stadt: Schule ----------
    S('city_school_q1', E(['Guten Morgen, Frau Lehrerin!', 'Wenn ich reinkomme, sage ich: „Guten Morgen, Frau Lehrerin!“', '🌞', 'Was sagt deine Lehrerin?'], 'Wie sagst du deiner Lehrerin Guten Morgen?', [
        L('GREETING', ['„{Wc}“ sagen ist schön!', 'Toll! „Guten Morgen, Frau Lehrerin“ ist sehr höflich.'], '🌞', { f: 'Was sagt deine Lehrerin?' }),
        L('WAVE', ['Winken ist lieb! Du kannst auch „Guten Morgen“ sagen.'], '👋')
    ]));
    S('city_school_q2', E(['Ich mache mein Heft auf!', 'Ich mache mein Heft sofort auf.', '📓', 'Was machst du dann?'], 'Was machst du, wenn du dein Heft aufmachen sollst?', [
        K(['aufmachen|öffnen|auf', 'sofort|okay|=ok|klar', 'zuhören', 'stift'], ['Toll! Du machst dein Heft auf und hörst zu.', 'Prima, sofort mitmachen ist schön!'], '📓', { w: ['Prima!'], f: 'Was machst du dann?' })
    ]));
    S('city_school_q5', E(['Hier ist dein Stift!', 'Ich hebe ihn auf und sage: „Bitte schön!“', '✏️', 'Was sagt dein Freund?'], 'Was sagst du, wenn einem Freund der Stift runterfällt?', [
        K(['bitte schön|hier|dein stift', 'helfen|kann ich helfen', 'aufheben|heb', 'runtergefallen|fallen', 'kein problem|macht nichts', 'alles okay'], ['Schön! Du kannst sagen: „Bitte schön, der ist dir runtergefallen.“', 'So lieb! Dein Freund freut sich.'], '✏️', { w: ['So lieb!'], f: 'Was sagt dein Freund?' })
    ]));
    S('city_school_q6', E(['Ich melde mich!', 'Ich melde mich und warte, bis ich dran bin.', '✋', 'Was sagst du, wenn die Lehrerin dich aufruft?'], 'Was machst du, wenn du im Unterricht etwas sagen möchtest?', [
        K(['melden|melde|finger|hand hoch|hand', 'warten|dran', 'leise|ruhig', 'fragen'], ['Toll! Wir melden uns und warten, bis wir dran sind.', 'Prima, melden ist schön!'], '✋', { w: ['Ja, melden!'], f: 'Was sagst du, wenn die Lehrerin dich aufruft?' }),
        K(['schreien|rufen|einfach reden|reinrufen'], ['Hm, wir rufen nicht rein. Wir melden uns und warten!'], '✋')
    ]));
    S('city_school_q7', E(['Kunst!', 'Mein Lieblingsfach ist Kunst.', '📚', 'Was ist dein Lieblingsfach?'], 'Was ist dein Lieblingsfach?', [
        L('SUBJECTS', ['{Wc}, ein tolles Fach!', 'Oh, {W}! Gute Wahl.'], '📚', { f: 'Was machst du in dem Fach gern?' })
    ], { neg: true }));
    S('city_school_q9', E(['Bitte, ich bin dran!', 'Ich sage freundlich: „Bitte, ich bin dran.“', '🧍', 'Was macht dein Freund?'], 'Was sagst du, wenn sich jemand vordrängelt?', [
        K(['schubs|hau|schlag|schrei'], ['Wir dürfen uns ärgern, aber wir schubsen nicht. Wir können sagen: „Bitte, ich bin dran.“'], '🧍'),
        K(['ich bin dran|ich war zuerst|ich war hier|warten|hinten anstellen|schlange|freundlich|lehrerin sagen|lehrerin'], ['Schön! Du kannst sagen: „Bitte, ich bin dran.“', 'Toll, freundlich sagen ist am besten!'], '🧍', { w: ['Toll!'], f: 'Was macht dein Freund?' }),
        L('PLEASE', ['„Bitte“ ist sehr höflich! „Bitte, ich bin dran.“'], '🧍')
    ]));
    S('city_school_q10', E(['Tschüss!', 'Ich sage: „Tschüss, Frau Lehrerin, bis morgen!“', '👋', 'Was sagt deine Lehrerin?'], 'Was sagst du, wenn du aus der Schule gehst?', [
        L('GOODBYE', ['„{Wc}“ sagen ist schön!', 'Toll! „Auf Wiedersehen, Frau Lehrerin“ ist sehr höflich.'], '👋', { f: 'Was sagt deine Lehrerin?' }),
        L('WAVE', ['Winken ist lieb! Du kannst auch „Tschüss“ sagen.'], '👋'),
        L('HUG', ['So lieb! Du kannst auch „Tschüss“ sagen.'], '🤗')
    ]));

    // ---------- Stadt: Laden ----------
    S('city_market_q1', E(['Ich möchte einen Apfel!', 'Ich sage: „Mama, können wir Äpfel kaufen?“', '🛒', 'Was möchtest du noch?'], 'Was möchtest du im Laden zuerst?', [
        L(['FRUIT', 'SNACK', 'DRINK', 'FOOD', 'TOYS'], ['„Ich möchte {W}“ ist toll gesagt!', '{Wc}, gute Wahl! Du kannst sagen: „Können wir bitte {W} kaufen?“'], '🛒', { f: 'Was möchtest du noch?' }),
        K(['ich möchte|ich will|können wir|kaufen'], ['Toll, sagen was du möchtest ist schön!'], '🛒', { f: 'Was möchtest du kaufen?' })
    ]));
    S('city_market_q2', E(['Ich möchte einen Apfel!', 'Ich sage: „Ich möchte bitte einen Apfel.“', '🍎', 'Welche Farbe magst du?'], 'Apfel oder Banane?', [
        K(['beide|beides|apfel und banane'], ['Du kannst beides wollen! Sag: „Ich möchte einen Apfel und eine Banane.“'], '🍎'),
        K(['apfel|äpfel'], ['Apfel, super! Du kannst sagen: „Ich möchte einen Apfel.“'], '🍎', { f: 'Rot oder grün?' }),
        K(['banane'], ['Banane, toll! Du kannst sagen: „Ich möchte eine Banane.“'], '🍌', { f: 'Wie isst du sie?' }),
        L('FRUIT', ['{Wc} ist auch lecker! Du kannst sagen: „Ich möchte {W}.“'], '🍓')
    ]));
    S('city_market_q3', E(['Gibst du mir das bitte?', 'Ich sage: „Mama, gibst du mir das bitte?“', '🧺', 'Was sagst du, wenn sie es dir gibt?'], 'Wie bittest du Mama, dir etwas zu geben?', [
        K(['gibst du|gib mir|kannst du mir|reichst du|holst du'], ['Toll! „Mama, gibst du mir das bitte?“ ist sehr höflich.'], '🧺', { w: ['Ja, genau!'], f: 'Was sagst du, wenn sie es dir gibt?' }),
        L('PLEASE', ['Schön, „bitte“ sagen ist toll!'], '🙏', { f: 'Was sagst du, wenn sie es dir gibt?' })
    ]));
    S('city_market_q5', E(['Können Sie mir helfen?', 'Ich sage: „Entschuldigung, können Sie mir helfen?“', '🙋', 'Was sagst du, wenn man dir hilft?'], 'Was sagst du, wenn etwas zu hoch ist?', [
        K(['können sie|kannst du|komme nicht ran|zu hoch|entschuldigung'], ['Schön! „Entschuldigung, können Sie mir helfen?“ ist sehr höflich.'], '🙋', { w: ['So höflich!'], f: 'Was sagst du, wenn man dir hilft?' }),
        L('HELP', ['Toll, einen Verkäufer um Hilfe bitten ist schön!'], '🙋', { f: 'Was sagst du, wenn man dir hilft?' }),
        L('PLEASE', ['„Bitte“ ist sehr höflich!'], '🙏'),
        K(['klettern|kletter|springen'], ['Klettern kann gefährlich sein. Lass uns einen Verkäufer um Hilfe bitten!'], '⚠️')
    ]));
    S('city_market_q6', E(['Ich möchte einen Snack!', 'Ich sage: „Mama, darf ich einen Snack haben?“', '🍪', 'Was möchtest du?'], 'Was sagst du, wenn du einen Snack möchtest?', [
        L('HUNGRY', ['Toll, „Ich habe Hunger“ ist genau richtig!', 'Schön! Du kannst fragen: „Darf ich einen Snack haben?“'], '🍪', { f: 'Was möchtest du?' }),
        L(['SNACK', 'FRUIT', 'FOOD'], ['„Ich möchte {W}“ ist toll gesagt!', '{Wc}, lecker! Du kannst sagen: „Darf ich bitte {W} haben?“'], '🍪', { f: 'Wen fragst du?' }),
        K(['ich möchte|darf ich|snack'], ['Schön, sagen was du möchtest ist toll!'], '🍪', { f: 'Was möchtest du?' })
    ]));
    S('city_market_q7', E(['Ich möchte Milch!', 'Ich sage: „Ich möchte bitte Milch.“', '🥛', 'Was magst du lieber?'], 'Milch oder Saft?', [
        K(['beide|beides'], ['Beides ist lecker! Was möchtest du heute?'], '🥤'),
        K(['saft'], ['Saft, toll! Du kannst sagen: „Ich möchte Saft.“'], '🧃', { f: 'Welchen Saft magst du?' }),
        K(['milch'], ['Milch, super! Du kannst sagen: „Ich möchte Milch.“'], '🥛', { f: 'Warm oder kalt?' }),
        L('DRINK', ['{Wc} ist auch lecker! Du kannst sagen: „Ich möchte {W}.“'], '🥤')
    ]));
    S('city_market_q8', E(['Danke!', 'Ich sage an der Kasse: „Danke!“', '🙏', 'Was sagt die Kassiererin?'], 'Was sagst du, um dich zu bedanken?', [
        L('THANKS', ['Toll! „{Wc}“ sagen ist sehr höflich.', 'Prima, „{Wc}“ ist schön!'], '🙏', { w: ['So höflich!'], f: 'Was sagt die Kassiererin?' }),
        L('GOODBYE', ['Schön! Du kannst auch „Danke!“ sagen.'], '🙏')
    ]));
    S('city_market_q9', E(['Kannst du mir helfen?', 'Ich sage: „Das ist zu schwer. Kannst du mir helfen?“', '🛍️', 'Was sagst du zu dem, der hilft?'], 'Was sagst du, wenn die Tasche schwer ist?', [
        K(['schwer|zu schwer', 'kann nicht tragen|tragen', 'halten'], ['Schön! Du kannst sagen: „Das ist zu schwer. Kannst du mir helfen?“'], '🛍️', { w: ['Ja, genau!'], f: 'Was sagst du zu dem, der hilft?' }),
        L('HELP', ['Toll, um Hilfe bitten ist schön!'], '🛍️', { f: 'Was sagst du zu dem, der hilft?' }),
        L('PLEASE', ['„Bitte“ ist sehr höflich!'], '🙏', { f: 'Was sagst du zu dem, der hilft?' })
    ]));
    S('city_market_q10', E(['Äpfel, Milch, Brot!', 'Ich möchte Äpfel, Milch und Brot.', '🛒', 'Was magst du am liebsten?'], 'Kannst du drei Sachen nennen?', [
        L(['FRUIT', 'FOOD', 'SNACK', 'DRINK', 'TOYS'], ['Toll, du hast drei Sachen genannt! Prima.', 'Super Liste! Alles lecker.'], '🛒', { min: 3, w: ['Toll, drei Sachen!'], f: 'Was magst du am liebsten?' }),
        L(['FRUIT', 'FOOD', 'SNACK', 'DRINK', 'TOYS'], ['{Wc}, schön! Was würdest du noch kaufen?', 'Oh, {W}! Kannst du noch eins nennen?'], '🛒', { w: ['{Wc}! Was noch?'] })
    ]));

    // ---------- Stadt: Park ----------
    S('city_park_q2', E(['Komm mit!', 'Ich sage: „Komm, wir schaukeln zusammen!“', '🛝', 'Was macht ihr zusammen?'], 'Wie lädst du einen Freund zum Schaukeln ein?', [
        K(['komm|komm mit', 'schaukel', 'zusammen', 'willst du|möchtest du', 'lass uns|wollen wir'], ['Toll! Du kannst sagen: „Komm, wir schaukeln zusammen!“', 'Schön, deinen Freund einladen ist toll!'], '🛝', { w: ['Toll, komm mit!'], f: 'Was macht ihr zusammen?' })
    ]));
    S('city_park_q6', E(['Okay, bis morgen!', 'Ich sage: „Okay, wir spielen morgen weiter.“', '🤝', 'Was machst du dann?'], 'Was sagst du, wenn ein Freund aufhören möchte?', [
        K(['traurig|wein|sauer|wütend|böse'], ['Traurig sein ist okay. Wir können sagen: „Okay, wir spielen morgen.“'], '🤗'),
        K(['okay|=ok|gut|in ordnung|kein problem|morgen|später|ein andermal|nochmal|müde|ausruhen|warum'], ['Schön! Du kannst sagen: „Okay, wir spielen morgen weiter.“', 'So verständnisvoll, prima!'], '🤝', { w: ['So verständnisvoll!'], f: 'Was machst du dann?' }),
        L('GOODBYE', ['Schön! Du kannst sagen: „Tschüss, wir spielen morgen.“'], '👋')
    ]));
    S('city_park_q7', E(['Verstecken!', 'Ich finde Verstecken lustiger!', '🙈', 'Warum magst du es?'], 'Fußball oder Verstecken?', [
        K(['beide|beides'], ['Beides macht Spaß, du hast recht!'], '⚽', { f: 'Was spielst du öfter?' }),
        K(['verstecken|versteck'], ['Verstecken, super! Sich verstecken macht so viel Spaß.'], '🙈', { f: 'Wo versteckst du dich?' }),
        K(['fußball|fussball|ball'], ['Fußball, toll! Tore schießen macht so viel Spaß.'], '⚽', { f: 'Mit wem spielst du?' }),
        L('GAMES', ['{Wc} macht auch Spaß!'], '🎉')
    ]));
    S('city_park_q8', E(['Ich erkläre die Regeln!', 'Ich sage: „Komm, ich zeige dir die Regeln!“', '🧩', 'Was sagst du dann?'], 'Wie bringst du jemandem ein neues Spiel bei?', [
        K(['regeln|regel', 'zuhören|schau|guck', 'so geht', 'zuerst', 'zeigen|erklären|sagen', 'lass uns spielen', 'beibringen'], ['Toll! Zuerst die Regeln erklären ist schön.', 'Schön! Du kannst sagen: „Komm, ich zeige es dir.“'], '🧩', { w: ['Ja, genau!'], f: 'Was sagst du dann?' })
    ]));
    S('city_park_q9', E(['Geht es dir gut?', 'Ich frage: „Geht es dir gut?“ und helfe beim Aufstehen.', '🩹', 'Was machst du, wenn es weh tut?'], 'Was machst du, wenn ein Freund hinfällt?', [
        K(['lach'], ['Hinfallen tut weh, darum lachen wir nicht. Wir fragen: „Geht es dir gut?“'], '🩹'),
        K(['geht es dir gut|alles okay|tut es weh', 'helfen|aufhelfen|aufstehen', 'erwachsenen sagen|sagen|erwachsen'], ['Schön! Du fragst „Geht es dir gut?“ und hilfst.', 'Du bist ein toller Freund!'], '🩹', { w: ['So lieb!'], f: 'Was machst du, wenn es weh tut?' }),
        L(['FAMILY', 'TEACHER'], ['Es einem Erwachsenen sagen ist genau richtig!'], '🩹', { f: 'Was sagst du zu deinem Freund?' })
    ]));
    S('city_park_q10', E(['Tschüss, bis bald!', 'Ich sage: „Tschüss, bis morgen!“', '👋', 'Was sagen deine Freunde?'], 'Was sagst du, wenn du den Park verlässt?', [
        L('GOODBYE', ['„{Wc}“ sagen ist schön!', 'Toll! „Tschüss, bis morgen!“ ist schön.'], '👋', { f: 'Was sagen deine Freunde?' }),
        L('WAVE', ['Winken ist lieb! Du kannst auch „Bis bald!“ sagen.'], '👋')
    ]));

    // ---------- Stadt: Krankenhaus ----------
    S('city_hospital_q1', E(['Ein bisschen nervös!', 'Ich bin ein bisschen nervös, aber es geht mir gut.', '🤗', 'Wie fühlst du dich?'], 'Wie fühlst du dich im Krankenhaus?', [
        K(['nicht gut|nicht okay|nicht so gut'], ['Danke, dass du es mir sagst. Die Ärzte helfen dir.'], '🤗', { f: 'Was hilft dir, dich besser zu fühlen?' }),
        L('FEEL_NEG', ['Es ist normal, im Krankenhaus {W} zu sein. Die Ärzte helfen dir.'], '🤗', { f: 'Was hilft dir, dich besser zu fühlen?' }),
        L('FEEL_POS', ['Wie schön, du fühlst dich {W}! Die Ärzte helfen dir.'], '😊', { f: 'Wer ist bei dir?' })
    ]));
    S('city_hospital_q2', E(['Mein Bauch tut weh!', 'Ich sage: „Frau Doktor, mein Bauch tut weh.“', '🩺', 'Wo tut es weh?'], 'Was sagst du dem Arzt, wenn dein Bauch weh tut?', [
        K(['bauch tut weh|bauch|magen|weh|schmerz|aua', 'hier|zeigen|zeig'], ['Toll! „Mein Bauch tut weh“ hilft dem Arzt.', 'Schön, zeigen wo es weh tut ist auch toll!'], '🩺', { w: ['Ja, genau!'], f: 'Wo tut es weh?' })
    ]));
    S('city_hospital_q3', E(['Meine Mama!', 'Bei einer Spritze möchte ich, dass Mama meine Hand hält.', '🤗', 'Was möchtest du?'], 'Was möchtest du, wenn du Angst vor einer Spritze hast?', [
        L('HUG', ['Eine Umarmung hilft wirklich!'], '🤗', { f: 'Wen möchtest du umarmen?' }),
        K(['hand halten|hand'], ['Jemandem die Hand halten hilft wirklich!'], '🤝', { f: 'Wer soll deine Hand halten?' }),
        L(['FAMILY', 'TEACHER', 'FRIEND'], ['Es hilft, wenn {W} bei dir ist, oder?'], '🤗', { f: 'Was soll man dir sagen?' }),
        L(['TOYS', 'ANIMALS'], ['{Wc} in deiner Nähe hilft wirklich!'], '🧸', { f: 'Was hilft dir noch?' })
    ]));
    S('city_hospital_q5', E(['Es tut weh!', 'Ich sage: „Es tut weh. Können Sie mir helfen?“', '🩹', 'Was sagst du, wenn die Pflegerin hilft?'], 'Was sagst du der Pflegerin, wenn es weh tut?', [
        K(['tut weh|weh|aua|schmerz', 'hier|zeigen'], ['Schön! Du kannst sagen: „Es tut weh. Können Sie mir helfen?“'], '🩹', { w: ['Ja, genau!'], f: 'Was sagst du, wenn die Pflegerin hilft?' }),
        L('HELP', ['Toll, um Hilfe bitten ist so wichtig!'], '🩹', { f: 'Wo tut es weh?' }),
        L('PLEASE', ['„Bitte“ ist sehr höflich!'], '🙏', { f: 'Was sagst du, wenn die Pflegerin hilft?' })
    ]));
    S('city_hospital_q6', E(['Puh, jetzt geht es mir besser!', 'Ich sage: „Puh, jetzt geht es mir besser! Danke.“', '😌', 'Was möchtest du danach machen?'], 'Was sagst du nach der Untersuchung?', [
        L('THANKS', ['Dem Arzt danken ist schön!'], '🙏', { f: 'Was möchtest du danach machen?' }),
        K(['puh|erleichtert|besser|okay|gut|fertig|froh|mutig'], ['Toll! „Puh, jetzt geht es mir besser“ ist schön.', 'Prima, du warst so mutig!'], '😌', { w: ['So mutig!'], f: 'Was möchtest du danach machen?' })
    ]));
    S('city_hospital_q7', E(['Mir ist langweilig!', 'Ich sage: „Mama, mir ist langweilig. Spielen wir etwas?“', '⏳', 'Was kannst du beim Warten spielen?'], 'Was sagst du, wenn dir beim Warten langweilig ist?', [
        K(['langweilig', 'wie lange|wann', 'spielen|spiel', 'nach hause|gehen'], ['Schön! Du kannst sagen: „Mir ist langweilig. Spielen wir etwas?“', 'Toll, sagen wie du dich fühlst ist schön!'], '⏳', { w: ['Ja, genau!'], f: 'Was kannst du beim Warten spielen?' }),
        L(['BOOK', 'TV', 'CARTOON', 'GAMES', 'TOYS'], ['{Wc}, eine tolle Idee beim Warten!'], '⏳', { f: 'Wen fragst du?' }),
        L(['HUNGRY', 'DRINK'], ['Gut, dass du es sagst! Mama hilft dir.'], '⏳')
    ]));
    S('city_hospital_q8', E(['Eine Decke, bitte!', 'Ich sage: „Mir ist kalt. Kann ich bitte eine Decke haben?“', '🧣', 'Was sagst du, wenn du sie bekommst?'], 'Wie fragst du nach einer Decke?', [
        K(['decke', 'kalt', 'kann ich haben|darf ich haben|geben sie|gib'], ['Toll! „Mir ist kalt. Kann ich bitte eine Decke haben?“ ist sehr höflich.'], '🧣', { w: ['So höflich!'], f: 'Was sagst du, wenn du sie bekommst?' }),
        L('PLEASE', ['Schön, „bitte“ sagen ist toll!'], '🙏', { f: 'Was sagst du, wenn du sie bekommst?' })
    ]));
    S('city_hospital_q9', E(['Mir geht es gut, danke!', 'Ich sage: „Mir geht es gut, danke.“', '😊', 'Tut dir etwas weh?'], 'Was sagst du, wenn der Arzt fragt, wie es dir geht?', [
        K(['nicht gut|nicht okay|schlecht|weh|krank'], ['Danke, dass du es sagst. Der Arzt hilft dir.'], '🩺', { f: 'Wo tut es weh?' }),
        K(['bisschen|=etwas'], ['Ein bisschen besser ist gut. Der Arzt hilft dir.'], '🩺', { f: 'Wo tut es weh?' }),
        K(['gut|okay|=ok|besser|super'], ['Toll! „Mir geht es gut, danke“ ist schön.'], '😊', { w: ['Toll, mir geht es gut!'], f: 'Tut dir etwas weh?' }),
        L('THANKS', ['Danke sagen ist sehr höflich!'], '😊', { f: 'Wie fühlst du dich?' })
    ]));
    S('city_hospital_q10', E(['Danke!', 'Ich sage: „Danke, Frau Doktor, auf Wiedersehen!“', '🙏', 'Was sagt die Ärztin?'], 'Wie bedankst du dich beim Arzt?', [
        L('THANKS', ['Toll! „Danke, Frau Doktor“ ist sehr höflich.', 'Prima, „{Wc}“ ist schön!'], '🙏', { w: ['So höflich!'], f: 'Was sagt die Ärztin?' }),
        L('GOODBYE', ['Schön! Du kannst auch „Danke!“ sagen.'], '👋'),
        L('HUG', ['So lieb! Du kannst auch „Danke!“ sagen.'], '🤗')
    ]));

    // ---------- Karte ----------
    S('map_greet_q1', E(['Guten Morgen!', 'Ich sage zu meiner Familie: „Guten Morgen!“', '🌞', 'Was machst du dann?'], 'Was sagst du morgens zu deiner Familie?', [
        L('GREETING', ['„{Wc}“ sagen ist schön!', 'Toll! Den Tag mit „{Wc}“ anfangen ist schön.'], '🌞', { f: 'Was machst du dann?' }),
        L('HUG', ['Eine Umarmung am Morgen ist so lieb! Du kannst auch „Guten Morgen“ sagen.'], '🤗')
    ]));
    S('map_intro_q1', E(['Ich heiße ...', 'Ich heiße Yıldız Can.', '🙋', 'Wie heißt du?'], 'Wie heißt du?', [
        K(undefined, ['Schön, dich kennenzulernen, {NAME}!', 'Was für ein schöner Name, {NAME}!'], '🙋', { name: true, w: ['Hallo, {NAME}!'], f: 'Wie alt bist du?' })
    ], { fb: { s: ['Schön, dich kennenzulernen! Was für ein schöner Name.'], w: ['Schön, dich kennenzulernen!'], e: '🙋' } }));
    S('map_intro_q2', E(['Fünf!', 'Ich bin fünf Jahre alt.', '🎂', 'Wie alt bist du?'], 'Wie alt bist du?', [
        L('AGE', ['{Wc} Jahre alt, du bist schon so groß!', 'Wow, {W}! Schön.'], '🎂', { w: ['{Wc}, toll!'], f: 'Wann hast du Geburtstag?' })
    ], { fb: { s: ['Toll, du wirst schon so groß!'], w: ['Toll!'], e: '🎂' } }));
    S('map_intro_q3', E(['Mama und Papa!', 'Ich wohne mit meiner Mama, meinem Papa und meinem Bruder.', '👨‍👩‍👧', 'Wer wohnt noch bei dir?'], 'Wer wohnt mit dir zusammen?', [
        L('FAMILY', ['Was für eine schöne Familie!', 'Eine große, schöne Familie!'], '👨‍👩‍👧', { min: 2, f: 'Was macht ihr zusammen?' }),
        L('FAMILY', ['{Wc}, wie schön!'], '👨‍👩‍👧', { f: 'Wer wohnt noch bei dir?' }),
        L('ANIMALS', ['Dein Haustier gehört auch zur Familie, wie süß!'], '🐱', { f: 'Wer wohnt noch bei dir?' })
    ], { fb: { s: ['Was für eine schöne Familie!'], e: '👨‍👩‍👧' } }));
    S('map_intro_q4', E(['Mein Teddy!', 'Mein Lieblingsspielzeug ist mein Teddy.', '🧸', 'Und deins?'], 'Was ist dein Lieblingsspielzeug?', [
        L('TOYS', ['{Wc}, was für ein schönes Spielzeug!', 'Oh, {W}! Toll.'], '🧸', { f: 'Wie spielst du damit?' })
    ], { open: true, neg: true }));
    S('map_food_q1', E(['Nudeln!', 'Mein Lieblingsessen ist Nudeln.', '😋', 'Und deins?'], 'Was ist dein Lieblingsessen?', [
        L(['FOOD', 'FRUIT', 'SNACK'], ['{Wc}, lecker!', 'Mmm, {W}! Mag ich auch.'], '😋', { f: 'Wer macht das?' })
    ], { neg: true }));
    S('map_hobby_q1', E(['Malen!', 'In meiner Freizeit male ich gern.', '🎨', 'Was machst du?'], 'Was machst du in deiner Freizeit?', [
        L(['DRAW', 'MUSIC', 'BOOK', 'TV', 'CARTOON', 'GAMES', 'SPORTS', 'TOYS'], ['{Wc}, wie toll!', 'Oh, {W}! Das macht Spaß.'], '🎨', { f: 'Mit wem machst du das?' }),
        L('PLACES', ['{Wc}, ein schöner Ort!'], '🌳', { f: 'Was machst du dort?' })
    ], { open: true, neg: true }));
    S('map_hobby_q2', E(['Bluey!', 'Meine Lieblingssendung ist Bluey.', '📺', 'Und deine?'], 'Was ist deine Lieblingssendung?', [
        L('CARTOON', ['{Wc}, das macht Spaß!', 'Oh, {Wc}! Eine tolle Sendung.'], '📺', { f: 'Wer ist deine Lieblingsfigur?' })
    ], { neg: true, fb: { s: ['Gute Wahl!', 'Wie schön, das klingt lustig!'], w: ['Gute Wahl!'], e: '📺' } }));
    S('map_places_q1', E(['Mit dem Bus!', 'Ich fahre mit dem Schulbus zur Schule.', '🚌', 'Wie kommst du hin?'], 'Wie kommst du zur Schule?', [
        K(['gehe nicht|geh nicht'], ['Das ist okay! Wie kommst du sonst irgendwohin?'], '😊'),
        L('TRANSPORT', ['{Wc}, toll!', 'Oh, {W}! Prima.'], '🚌', { f: 'Mit wem fährst du?' }),
        L('FAMILY', ['Mit {W} zusammen, wie schön!'], '🚗', { f: 'Zu Fuß oder mit dem Auto?' })
    ]));
    S('map_places_q2', E(['Mein Zimmer!', 'Am liebsten bin ich in meinem eigenen Zimmer.', '🏠', 'Welches Zimmer magst du?'], 'Welches Zimmer magst du am liebsten?', [
        L('ROOMS', ['{Wc}, ein schöner Ort!', 'Oh, {W}! Toll.'], '🏠', { f: 'Was machst du dort?' })
    ], { neg: true }));
    S('map_places_q3', E(['Gehen wir in den Park?', 'Ich frage: „Mama, gehen wir in den Park?“', '🌳', 'Was spielst du im Park?'], 'Wen fragst du, ob ihr in den Park geht?', [
        K(['gehen wir|in den park|lass uns gehen|park'], ['Schön! Du kannst fragen: „Mama, gehen wir in den Park?“', 'Toll, nett fragen ist schön!'], '🌳', { w: ['Ja, genau!'], f: 'Was spielst du im Park?' }),
        L('FAMILY', ['{Wc} kann mit dir gehen! Frag: „Gehen wir in den Park?“'], '🌳', { f: 'Was spielst du im Park?' }),
        L('PLEASE', ['„Bitte“ ist sehr höflich!'], '🙏', { f: 'Was spielst du im Park?' })
    ]));
    S('map_places_q4', E(['Das Meer!', 'Ich fahre so gern ans Meer.', '🏖️', 'Wohin gehst du gern?'], 'Park oder Meer?', [
        L('PLACES', ['Beides ist schön!'], '🏖️', { min: 2, f: 'Wo bist du öfter?' }),
        L('PLACES', ['{Wc}, ein toller Ort!', '{Wc}, das macht Spaß!'], '🏖️', { f: 'Was machst du dort?' })
    ], { neg: true, open: true }));
    S('map_problem_q1', E(['Ich frage Mama!', 'Ich frage meine Mama: „Kannst du mir helfen?“', '🙋', 'Was sagst du?'], 'Was machst du, wenn etwas zu hoch ist?', [
        K(['stuhl|klettern|kletter|springen'], ['Klettern kann gefährlich sein. Lass uns einen Erwachsenen um Hilfe bitten!'], '⚠️'),
        L(['FAMILY', 'TEACHER'], ['{Wc} kann dir helfen, toll!'], '🙋', { f: 'Was sagst du dann?' }),
        L('HELP', ['Toll! „Kannst du mir helfen?“ ist schön gesagt.'], '🙋', { f: 'Wen fragst du?' }),
        L('PLEASE', ['„Bitte“ ist sehr höflich!'], '🙏', { f: 'Wen fragst du?' })
    ]));
    S('map_problem_q2', E(['Wir reparieren es!', 'Ich zeige es meiner Mama und wir reparieren es zusammen.', '🔧', 'Was kannst du noch machen?'], 'Was machst du, wenn dein Spielzeug kaputtgeht?', [
        K(['weinen|wein|traurig'], ['Traurig sein ist okay. Dann kannst du es einem Erwachsenen zeigen!'], '🤗'),
        K(['wütend|sauer'], ['Wütend sein ist okay. Atme tief ein und bitte um Hilfe.'], '🤗'),
        K(['wegwerfen|müll|mülleimer'], ['Vielleicht kann man es reparieren! Zeig es zuerst einem Erwachsenen.'], '🔧'),
        K(['reparieren|kleben|kleber|heil machen'], ['Toll, versuchen es zu reparieren ist schön!'], '🔧', { f: 'Wer hilft dir?' }),
        L(['FAMILY', 'TEACHER'], ['{Wc} kann helfen, gute Idee!'], '🔧', { f: 'Was sagst du dann?' }),
        L('HELP', ['Toll, um Hilfe bitten ist schön!'], '🔧', { f: 'Wen fragst du?' })
    ]));
    S('map_dream_q1', E(['Ärztin!', 'Wenn ich groß bin, möchte ich Ärztin werden.', '🌟', 'Was möchtest du werden?'], 'Was möchtest du werden?', [
        L('JOBS', ['{Wc} werden ist ein toller Traum!', 'Wow, {W}! Schön.'], '🌟', { f: 'Was machst du dann den ganzen Tag?' })
    ], { open: true }));
    S('map_dream_q2', E(['Fliegen!', 'Ich würde fliegen und durch den Himmel reisen.', '🦸', 'Was wäre deine Superkraft?'], 'Wenn du eine Superkraft hättest?', [
        L('POWER', ['{Wc}, eine tolle Superkraft!', 'Wow, {W}! Schön.'], '🦸', { f: 'Was würdest du damit machen?' })
    ], { open: true }));
    S('map_dream_q3', E(['Ins Weltall!', 'Eines Tages möchte ich ins Weltall fliegen!', '✈️', 'Wohin würdest du reisen?'], 'Wohin würdest du reisen?', [
        L(['TRAVEL', 'PLACES'], ['{Wc}, was für eine tolle Reise!', 'Wow, {Wc}! Schön.'], '✈️', { f: 'Was würdest du dort sehen?' })
    ], { open: true }));
    S('map_dream_q4', E(['Ein Fahrrad!', 'Zum Geburtstag wünsche ich mir ein Fahrrad.', '🎁', 'Was wünschst du dir?'], 'Was wünschst du dir zum Geburtstag?', [
        L(['GIFT', 'TOYS', 'ANIMALS'], ['{Wc}, was für ein schönes Geschenk!', 'Oh, {W}! Toller Wunsch.'], '🎁', { f: 'Wer soll zu deiner Feier kommen?' })
    ], { open: true }));
    S('map_dream_q5', E(['In den Park gehen!', 'Morgen möchte ich in den Park gehen.', '📅', 'Was möchtest du morgen machen?'], 'Was möchtest du morgen machen?', [
        L('PLACES', ['{Wc}, ein toller Plan!'], '📅', { f: 'Mit wem gehst du?' }),
        L(['GAMES', 'SPORTS', 'DRAW', 'MUSIC', 'BOOK', 'TV', 'CARTOON', 'TOYS'], ['{Wc}, ein toller Plan!', 'Oh, {W}! Das wird lustig.'], '📅', { f: 'Mit wem machst du das?' })
    ], { open: true, neg: true }));
    S('map_dream_q6', E(['Astronautin werden!', 'Mein größter Traum ist, Astronautin zu werden.', '🌈', 'Was ist dein Traum?'], 'Was ist dein größter Traum?', [
        L('JOBS', ['{Wc} werden ist ein toller Traum!'], '🌈', { f: 'Was kannst du für diesen Traum tun?' }),
        L(['TRAVEL', 'PLACES'], ['{Wc}, was für ein schöner Traum!'], '🌈', { f: 'Was würdest du dort machen?' }),
        L('POWER', ['{Wc}, was für ein schöner Traum!'], '🌈', { f: 'Was würdest du damit machen?' }),
        L(['GIFT', 'TOYS', 'ANIMALS'], ['{Wc}, was für ein schöner Traum!'], '🌈', { f: 'Warum wünschst du dir das?' })
    ], { open: true }));
})(typeof window !== 'undefined' ? window : this);
