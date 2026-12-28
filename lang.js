'use strict';
// Languages of the game: English, Russian, Serbian. The code keeps its own texts (English, Serbian for places) and they are the keys here;
// a text without an entry is shown as it is. English keeps the Serbian names of levels and places. Numbers in front ("3. Kapija") stay outside.
const LANG = (() => {
  const KEY = 'podezd.lang', list = [['en', 'ENGLISH'], ['ru', 'РУССКИЙ'], ['sr', 'SRPSKI']];
  // key: [Russian, Serbian]; no Serbian = the key is Serbian already
  const D = {
    // ---- menus
    'CONTINUE': ['ПРОДОЛЖИТЬ', 'NASTAVI'], 'NEW GAME': ['НОВАЯ ИГРА', 'NOVA IGRA'], 'SELECT LEVEL': ['ВЫБОР УРОВНЯ', 'IZBOR NIVOA'], 'BACK': ['НАЗАД', 'NAZAD'],
    'HARD MODE: ': ['СЛОЖНЫЙ РЕЖИМ: ', 'TEŠKI REŽIM: '], 'YES': ['ДА', 'DA'], 'NO': ['НЕТ', 'NE'],
    'RESET PROGRESS': ['СБРОСИТЬ ПРОГРЕСС', 'OBRIŠI NAPREDAK'], 'RESET PROGRESS? AGAIN TO CONFIRM': ['СБРОСИТЬ? НАЖМИ ЕЩЁ РАЗ', 'OBRISATI? PRITISNI JOŠ JEDNOM'],
    'LOCKED · NOT REACHED YET': ['ЗАКРЫТО · ТЫ ЕЩЁ НЕ ДОШЁЛ', 'ZAKLJUČANO · JOŠ NISI STIGAO DOTLE'],
    'PAUSE': ['ПАУЗА', 'PAUZA'], 'RESUME': ['ДАЛЬШЕ', 'NASTAVI'], 'SKIP INTRO': ['ПРОПУСТИТЬ', 'PRESKOČI UVOD'], 'SKIP WALK': ['ПРОПУСТИТЬ ПУТЬ', 'PRESKOČI PUT'],
    'RESTART': ['ЗАНОВО', 'ISPOČETKA'], 'MUSIC: ': ['МУЗЫКА: ', 'MUZIKA: '], 'ON': ['ВКЛ', 'UKLJUČENA'], 'OFF': ['ВЫКЛ', 'ISKLJUČENA'], 'MAIN MENU': ['ГЛАВНОЕ МЕНЮ', 'GLAVNI MENI'],
    // ---- controls on the title screen
    'MOVE': ['ХОДИТЬ', 'KRETANJE'], 'MOUSE': ['МЫШЬ', 'MIŠ'], 'AIM': ['ЦЕЛИТЬСЯ', 'NIŠAN'], 'LMB': ['ЛКМ', 'L KLIK'], 'ATTACK / SHOOT': ['УДАР / ВЫСТРЕЛ', 'UDAR / PUCANJ'],
    'RMB': ['ПКМ', 'D KLIK'], 'THROW / PICK UP': ['БРОСИТЬ / ПОДНЯТЬ', 'BACI / PODIGNI'], 'BASH': ['ТОЛЧОК', 'GURANJE'], 'SWAP WEAPON': ['СМЕНИТЬ ОРУЖИЕ', 'ZAMENI ORUŽJE'],
    'MENU': ['МЕНЮ', 'MENI'], 'LOOK AROUND': ['ОСМОТРЕТЬСЯ', 'RAZGLEDAJ'], 'MUSIC': ['МУЗЫКА', 'MUZIKA'],
    // ---- during play
    'DEAD': ['МЁРТВ', 'MRTAV'], 'VIP DEAD': ['ВИП МЁРТВ', 'VIP MRTAV'], 'THE TRAIN IS GONE': ['ПОЕЗДА БОЛЬШЕ НЕТ', 'VOZA VIŠE NEMA'], 'END OF DEMO': ['КОНЕЦ ДЕМО', 'KRAJ DEMOA'],
    'SCORE': ['СЧЁТ', 'POENI'], 'combo': ['комбо', 'kombo'], 'CIVILIAN −300': ['ГРАЖДАНСКИЙ −300', 'CIVIL −300'], 'REC': ['ЗАП', 'REC'],
    // ---- weapons
    'KNIFE': ['НОЖ', 'NOŽ'], 'PIPE': ['ТРУБА', 'CEV'], 'BAT': ['БИТА', 'PALICA'], 'CLEAVER': ['ТЕСАК', 'SATARA'], 'BATON': ['ДУБИНКА', 'PENDREK'], 'BARE HANDS': ['ГОЛЫЕ РУКИ', 'GOLE RUKE'],
    'PM': ['ПМ', 'PM'], 'TT': ['ТТ', 'TT'], 'STECHKIN': ['СТЕЧКИН', 'STEČKIN'], 'ZIP GUN': ['САМОПАЛ', 'KUBURA'], 'SAWN-OFF': ['ОБРЕЗ', 'REZANA PUŠKA'], 'AKS-74U': ['АКС-74У', 'AKS-74U'], 'AK-47': ['АК-47', 'AK-47'], 'AK-74': ['АК-74', 'AK-74'],
    'RIFLE': ['ВИНТОВКА', 'PUŠKA'], 'COIL GUN': ['ГАУСС-ПУШКА', 'GAUSOVA PUŠKA'], 'AXE': ['ТОПОР', 'SEKIRA'], 'SHANK': ['ЗАТОЧКА', 'ŠILO'], 'HARPOON GUN': ['ГАРПУННОЕ РУЖЬЁ', 'PUŠKA ZA HARPUN'], 'CROSSBOW': ['АРБАЛЕТ', 'SAMOSTREL'], 'FLARE GUN': ['РАКЕТНИЦА', 'SIGNALNI PIŠTOLJ'],
    'PKM': ['ПКМ', 'PKM'], 'WRENCH': ['ГАЕЧНЫЙ КЛЮЧ', 'FRANCUSKI KLJUČ'], 'CUTTING TORCH': ['ГАЗОВЫЙ РЕЗАК', 'GASNI REZAČ'], 'NAIL GUN': ['ГВОЗДОМЁТ', 'PIŠTOLJ ZA EKSERE'], 'GRENADE': ['ГРАНАТА', 'BOMBA'], 'MOLOTOV': ['МОЛОТОВ', 'MOLOTOV'],
    'FISTS': ['КУЛАКИ', 'PESNICE'], 'SCALPEL': ['СКАЛЬПЕЛЬ', 'SKALPEL'], 'BONE SAW': ['ПИЛА ДЛЯ КОСТЕЙ', 'TESTERA ZA KOSTI'], 'SHOVEL': ['ЛОПАТА', 'LOPATA'], 'DART PISTOL': ['ДРОТИКОМЁТ', 'GASNI PIŠTOLJ'],
    // ---- who speaks
    'You': ['Ты', 'Ti'], 'Gopnik': ['Гопник', 'Dizelaš'], 'Professor': ['Профессор', 'Profesor'], 'Captain': ['Капитан', 'Kapetan'], 'Voice': ['Голос', 'Glas'],
    // ---- the street, waking up
    'You ring the bell. Nobody answers.': ['Ты звонишь в дверь. Никто не отвечает.', 'Zvoniš na vrata. Niko se ne javlja.'], 'Still nobody.': ['Опять никого.', 'I dalje nikog.'],
    'Hey, brother. Got a smoke?': ['Слышь, братан. Закурить есть?', 'Ej, brate. Imaš cigaru?'], 'Just the one.': ['Только одна.', 'Samo jednu.'],
    "One. And even that one is God's gift.": ['Одна. Да и та божий дар.', 'Jednu. A i ta je božji dar.'],
    'You managed to sneak a knife in with you.': ['Тебе удалось пронести с собой нож.', 'Uspeo si da prokrijumčariš nož.'], 'Use RMB to cut the ropes.': ['Нажми ПКМ, чтобы разрезать верёвки.', 'Desnim klikom preseci konopce.'],
    'Psychiatric ward. You are tied with straps.': ['Психиатрия. Ты привязан ремнями.', 'Psihijatrija. Vezan si kaiševima.'], 'You stole a scalpel. Use RMB to cut the straps.': ['Ты стащил скальпель. Нажми ПКМ, чтобы разрезать ремни.', 'Ukrao si skalpel. Desnim klikom preseci kaiševe.'],
    // ---- between the levels
    "Ugh. What a mess I've got myself into.": ['Эх. Ну и вляпался же я.', 'Uh. U šta sam se ja ovo uvalio.'], 'I need to buy a new passport at the market.': ['Надо купить на рынке новый паспорт.', 'Moram da kupim nov pasoš na pijaci.'],
    'No passport here. They all say the same name.': ['Паспорта здесь нет. Все называют одно имя.', 'Ovde nema pasoša. Svi pominju isto ime.'], '"The Professor. He can make any paper."': ['"Профессор. Он любую бумагу сделает."', '"Profesor. On može da napravi svaki papir."'],
    'A captain in the Klimovo quarries knows him.': ['Его знает капитан с Климовских карьеров.', 'Zna ga kapetan sa Klimovskih karjera.'], 'The old storm drain goes all the way there.': ['Старый коллектор ведёт прямо туда.', 'Stari kolektor vodi pravo tamo.'],
    'Klimovo? Straight on. Do not lie down here.': ['Климово? Прямо иди. Только не ложись тут.', 'Klimovo? Samo pravo. Nemoj ovde da legneš.'],
    'Where can I find the Professor?': ['Где мне найти Профессора?', 'Gde da nađem Profesora?'], 'The Professor... he sits behind bars.': ['Профессор... он за решёткой сидит.', 'Profesor... on je iza rešetaka.'],
    'Behind bars. That means Korovniki prison.': ['За решёткой. Значит, тюрьма Коровники.', 'Iza rešetaka. Znači, zatvor Korovniki.'],
    'You got me out. You will have your passport.': ['Ты меня вытащил. Будет тебе паспорт.', 'Izvukao si me. Dobićeš svoj pasoš.'], 'When?': ['Когда?', 'Kad?'], 'First we must destroy the motor factory.': ['Сначала надо уничтожить моторный завод.', 'Prvo moramo da uništimo motorni zavod.'],
    'The factory is gone. So is everything else.': ['Завода больше нет. И всего остального тоже.', 'Zavoda više nema. Ni svega ostalog.'], 'This one is still breathing.': ['Этот ещё дышит.', 'Ovaj još diše.'], 'Take him to Skobokino. Psychiatric ward.': ['Везите его в Скобокино. В психиатрию.', 'Vozite ga u Skobokino. Na psihijatriju.'],
    'So the Professor was one of them.': ['Значит, Профессор был одним из них.', 'Znači, Profesor je bio jedan od njih.'], 'No passport. And the whole city wants me dead.': ['Паспорта нет. И весь город хочет моей смерти.', 'Pasoša nema. A ceo grad hoće da me ubije.'],
    'I have one chance left: get out of this city.': ['Остался один шанс: убраться из этого города.', 'Ostala mi je jedna šansa: da odem iz ovog grada.'], 'To the station. To the platform. Any train.': ['На вокзал. На перрон. На любой поезд.', 'Na stanicu. Na peron. Bilo koji voz.'],
    // ---- shouts
    'HEY! OPEN THE DOORS! NOW!': ['ЭЙ! ОТКРЫВАЙ ВОРОТА! ЖИВО!', 'EJ! OTVARAJ VRATA! ODMAH!'], 'OPEN UP, QUICK!': ['ОТКРЫВАЙ, БЫСТРО!', 'OTVARAJ, BRZO!'], 'ARE YOU DEAF? OPEN THE DOORS!': ['ОГЛОХ, ЧТО ЛИ? ОТКРЫВАЙ ВОРОТА!', 'JESI LI GLUV? OTVARAJ VRATA!'], 'OPEN THE DOORS OR WE BREAK YOU!': ['ОТКРЫВАЙ, А ТО СЛОМАЕМ ТЕБЯ!', 'OTVARAJ ILI ĆEMO TE SLOMITI!'],
    'GOOD WORK AT THE FACTORY. NOW LIE DOWN.': ['ХОРОШО ПОРАБОТАЛ НА ЗАВОДЕ. А ТЕПЕРЬ ЛОЖИСЬ.', 'DOBAR POSAO U ZAVODU. A SAD LEZI.'], 'YOU SHOULD HAVE FINISHED ME.': ['НАДО БЫЛО МЕНЯ ДОБИТЬ.', 'TREBALO JE DA ME DOKRAJČIŠ.'], 'YOU. LOOK WHAT YOU DID TO ME.': ['ТЫ. СМОТРИ, ЧТО ТЫ СО МНОЙ СДЕЛАЛ.', 'TI. VIDI ŠTA SI MI URADIO.'],
    "Wait! Don't. Please.": ['Стой! Не надо. Прошу.', 'Čekaj! Nemoj. Molim te.'], 'I have a daughter. She is six.': ['У меня дочка. Ей шесть лет.', 'Imam ćerku. Ima šest godina.'], 'The door is open. Just go.': ['Дверь открыта. Просто уходи.', 'Vrata su otvorena. Samo idi.'], "I never saw you. I swear.": ['Я тебя не видел. Клянусь.', 'Nikad te nisam video. Kunem se.'], 'It is New Year. Please.': ['Новый год же. Прошу.', 'Nova godina je. Molim te.'],
    // ---- places: Serbian in the code
    'Novi Grad · zima 1997': ['Нови-Град · зима 1997'], 'Novi Grad · 30. decembar 1997': ['Нови-Град · 30 декабря 1997'], 'sprat': ['этаж'], 'Krov': ['Крыша'], 'Pred kapijom': ['Перед воротами'], 'Kolektor': ['Коллектор'], 'ispod pijace, ka Klimovu': ['под рынком, в сторону Климова'],
    'Mrtva devetina': ['Мёртвая девятиэтажка'], 'hruščovka · zima 1997': ['хрущёвка · зима 1997'],
    'Pijaca': ['Рынок'], 'od povrća do onoga čega nema': ['от овощей до того, чего нет'], 'Povrće': ['Овощи'], 'Životinje': ['Животные'], 'Ptice': ['Птицы'], 'Meso': ['Мясо'], 'Stoka': ['Скот'], 'Blato': ['Грязь'], 'Buvljak': ['Барахолка'], 'Meteoriti': ['Метеориты'], 'Nije odavde': ['Не отсюда'], 'Kraj reda': ['Конец ряда'],
    'Klimovski karjeri': ['Климовские карьеры'], 'šuma · močvara · ono ispod vode': ['лес · болото · то, что под водой'], 'Borova šuma': ['Сосновый бор'], 'Lovište': ['Охотничьи угодья'], 'Ivica močvare': ['Край болота'], 'Močvara': ['Болото'], 'Karjer': ['Карьер'], 'Hidrino leglo': ['Логово гидры'], 'Tajni dok': ['Тайный док'], 'Podmornica': ['Подводная лодка'], 'Reaktor': ['Реактор'],
    'Korovniki': ['Коровники'], 'uđi po njega · izađi s njim': ['войди за ним · выйди с ним'], 'KPP': ['КПП'], 'Dvorište': ['Двор'], 'Blok A': ['Блок А'], 'Kotlarnica': ['Котельная'], 'Karcer': ['Карцер'], 'Kanalizacija': ['Канализация'], 'Smetlište': ['Свалка'],
    'Borisoglebskij Motorni Zavod': ['Борисоглебский моторный завод'], 'dole, do gvozdenog srca': ['вниз, до железного сердца'], 'Kapija': ['Проходная'], 'Livnica': ['Литейная'], 'Mašinski ceh': ['Машинный цех'], 'Galvanizacija': ['Гальваника'], 'Montaža': ['Сборка'], 'Ispitna stanica': ['Испытания'], 'Skladište goriva': ['Склад горючего'], 'Mazutni kanali': ['Мазутные каналы'], 'Srce zavoda': ['Сердце завода'],
    'Klinički centar Skobokino': ['Клинический центр Скобокино'], 'gore do glavvrača, pa dole': ['вверх до главврача, потом вниз'], 'Psihijatrija': ['Психиатрия'], 'Proktologija': ['Проктология'], 'Prijemno': ['Приёмный покой'], 'Traumatologija': ['Травматология'], 'Operacioni blok': ['Операционный блок'], 'Glavvrač': ['Главврач'], 'Laboratorija': ['Лаборатория'], 'Ćelije': ['Камеры'], 'Vivarijum': ['Виварий'], 'Operaciona sala 0': ['Операционная 0'],
    'Voz Kuzma Veliki': ['Поезд Кузьма Великий'], 'železnice Serboslavije': ['железные дороги Сербославии'], 'Peron, Novi Grad': ['Перрон, Нови-Град'], 'Plackart': ['Плацкарт'], 'Vojska, donji sprat': ['Военные, нижний этаж'], 'Vojska, gornji sprat': ['Военные, верхний этаж'], 'Vagon-restoran': ['Вагон-ресторан'], 'Teretni vagoni': ['Товарные вагоны'], 'Štab i tajno oružje': ['Штаб и тайное оружие'], 'Lokomotiva': ['Локомотив'],
  };
  let cur = 'en'; try { const s = localStorage.getItem(KEY); if (list.some(q => q[0] === s)) cur = s; } catch (e) { /* private mode */ }
  const mark = () => { if (typeof document !== 'undefined') document.documentElement.lang = cur; }; mark();
  function t(s) {
    if (cur === 'en' || !s) return s; const q = D[s]; if (q) return q[cur === 'ru' ? 0 : 1] || s;
    const n = /^(\d+)\. (.+)$/.exec(s); if (!n) return s;
    return cur === 'ru' && n[2] === 'sprat' ? `${n[1]} этаж` : `${n[1]}. ${t(n[2])}`;
  }
  return { list, D, t, get cur() { return cur; }, set(v) { cur = v; mark(); try { localStorage.setItem(KEY, v); } catch (e) { /* ignore */ } } };
})();
const tr = LANG.t;
