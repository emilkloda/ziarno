'use strict';
/* =====================================================================
   WSZYSTKIE TEKSTY FILMU. Każdy wpis: ['po polsku', 'in English'].
   Można je zmieniać bez dotykania reszty kodu.
   Fragmenty w {klamrach} film podstawia sam (liczby, czas).
   ===================================================================== */
const TX = {
  // Każdy rozdział zaczyna się od pytania dziecka (p_...). Widz je klika i tak popycha historię do przodu.
  p_grzeje:   ['Dlaczego ogień grzeje?', 'Why is fire warm?'],
  p_snieg:    ['A śnieg? Naprawdę każdy płatek jest inny?', 'And snow? Is every flake really different?'],
  p_zniknal:  ['I co, zniknął?', 'So is it gone?'],
  p_noc:      ['A gdzie jest Słońce, kiedy jest noc?', 'Where is the Sun when it is night?'],
  p_gwiazdy:  ['A gwiazdy? One też są słońcami?', 'And the stars? Are they suns too?'],
  p_dalej:    ['A co jest jeszcze dalej?', 'And what is even farther away?'],
  p_trzyma:   ['Co to wszystko trzyma razem?', 'What holds it all together?'],
  p_ciezkie:  ['A jak położyć tam coś naprawdę, naprawdę ciężkiego?', 'What if you put something really, really heavy there?'],
  p_male:     ['A co jest najmniejsze na świecie?', 'And what is the smallest thing in the world?'],
  p_kwiat:    ['To jak z takich dziwnych cząstek wyrasta kwiat?', 'Then how do such strange particles grow into a flower?'],
  p_ziarno:   ['A co z moim ziarnem?', 'And what about my seed?'],
  h_pytaj:    ['Kliknij pytanie, żeby je zadać.', 'Click the question to ask it.'],
  h_pytaj_t:  ['Dotknij pytania, żeby je zadać.', 'Tap the question to ask it.'],

  h_dalej:    ['Wolisz szybciej? Kliknij, a przejdę dalej.', 'Want to go faster? Click and I will move on.'],
  h_dalej_t:  ['Wolisz szybciej? Dotknij, a przejdę dalej.', 'Want to go faster? Tap and I will move on.'],

  // ---------- 1. ogień
  slowo:      ['Na chwilę znowu masz siedem lat.', 'For a little while, you are seven again.'],
  swiatlo:    ['Jest zima, jest noc i nic nie widać.', 'It is winter, it is night, and you cannot see a thing.'],
  h_iskra:    ['Kliknij, żeby skrzesać iskrę.', 'Click to strike a spark.'],
  h_iskra_t:  ['Dotknij, żeby skrzesać iskrę.', 'Tap to strike a spark.'],
  h_jeszcze:  ['Prawie! Jeszcze raz.', 'Almost! Once more.'],
  usiadz:     ['Chodź bliżej. Tutaj możesz pytać o wszystko.', 'Come closer. Here you can ask about anything.'],
  cieplo:     ['Bo jest w nim schowane Słońce.', 'Because the Sun is hidden inside it.'],
  lato:       ['Drzewo rosło i przez wiele lat łapało jego światło. Teraz je oddaje. Grzeje Cię dawne lato.', 'The tree grew and caught its light for many years. Now it is giving it back. You are being warmed by a summer from long ago.'],

  // ---------- 2. płatek
  platek:     ['Naprawdę. To pierwsza naukowa ciekawostka, jaką pamiętam.', 'Really. It is the first fact of science I remember.'],
  inny:       ['Zróbmy jeden. Tylko Twój.', 'Let us make one. Just yours.'],
  h_platek:   ['Ruszaj kursorem w lewo i w prawo. Prowadzisz go przez chmurę.', 'Move the cursor left and right. You are steering it through the cloud.'],
  h_platek_t: ['Przesuwaj palcem w lewo i w prawo. Prowadzisz go przez chmurę.', 'Drag your finger left and right. You are steering it through the cloud.'],
  sucho:      ['sucho', 'dry'],
  wilgotno:   ['wilgotno', 'humid'],
  ramiona:    ['Każdy płatek spada inną drogą. Dlatego każdy rośnie inaczej.', 'Every flake falls along a different path. That is why each one grows differently.'],
  ten:        ['Ten zrobiła Twoja ręka. Drugiego takiego nie ma na całym świecie.', 'This one was made by your hand. There is no other like it in the whole world.'],
  ten2:       ['Ten powstał przed chwilą. Drugiego takiego nie ma na całym świecie.', 'This one was made just now. There is no other like it in the whole world.'],
  zniknie:    ['Ojej. Topi się.', 'Oh no. It is melting.'],

  // ---------- 3. ziarno
  woda:       ['Nie zniknął. Zamienił się w wodę i wsiąkł w ziemię.', 'It is not gone. It turned into water and soaked into the ground.'],
  gasnie:     ['Ogień też gaśnie. Ale zobacz, co po nim zostało.', 'The fire is going out too. But look what it left behind.'],
  zostalo:    ['Ziarno! Są sosny, które wypuszczają je dopiero wtedy, gdy poczują ogień.', 'A seed! Some pines only let theirs go when they feel a fire.'],
  h_posadz:   ['Kliknij, żeby je posadzić.', 'Click to plant it.'],
  h_posadz_t: ['Dotknij, żeby je posadzić.', 'Tap to plant it.'],
  czas:       ['Ma już wodę z Twojego płatka i ciepło po ognisku. Brakuje mu światła.', 'It has water from your snowflake and warmth from the fire. Now it needs light.'],

  // ---------- 4. neutrina
  noc:        ['Pod Twoimi stopami. Po drugiej stronie Ziemi.', 'Under your feet. On the other side of the Earth.'],
  spod:       ['I wiesz co? Trochę świeci na Ciebie nawet stamtąd.', 'And guess what? A little of it reaches you even from there.'],
  h_neu:      ['Przytrzymaj, a zobaczysz.', 'Press and hold, and you will see.'],
  miliardy:   ['To neutrina, maleńkie cząstki ze Słońca. Przelatują przez całą Ziemię, jakby jej nie było.', 'These are neutrinos, tiny particles from the Sun. They fly through the whole Earth as if it were not there.'],
  szklo:      ['Przez Ciebie też. Właśnie teraz.', 'Through you as well. Right now.'],
  licznik:    ['Odkąd tu jesteś, przez czubek Twojego palca przeleciało ich {n}.', 'Since you arrived, {n} of them have passed through your fingertip.'],

  // ---------- 5. galaktyka
  zostawmy:   ['Tak! Każda gwiazda to słońce, tylko strasznie daleko.', 'Yes! Every star is a sun, only terribly far away.'],
  slonca:     ['To nasza Galaktyka, czyli nasz dom. Jest w niej ponad sto miliardów słońc.', 'This is our Galaxy, our home. There are over a hundred billion suns in it.'],
  sto:        ['Nic nie jest szybsze od światła. A i ono leci z jednego brzegu na drugi sto tysięcy lat.', 'Nothing is faster than light. And even light needs a hundred thousand years to cross from edge to edge.'],
  cieple:     ['A my jesteśmy tutaj. Twoje ziarno też.', 'And we are right here. So is your seed.'],

  // ---------- 6. wszechświat
  galaktyka:  ['Inne galaktyki. Teraz każda kropka to cała galaktyka.', 'Other galaxies. Now every single dot is a whole galaxy.'],
  liczyc:     ['Gdyby je liczyć, po jednej na sekundę, zajęłoby to tysiące lat.', 'Counting them one per second would take thousands of years.'],
  male:       ['Przy tym wszystkim jesteśmy malutcy.', 'Next to all this, we are very, very small.'],
  ale:        ['Ale to Ty się dziwisz. Galaktyki tego nie potrafią.', 'But you are the one who wonders. Galaxies cannot do that.'],

  // ---------- 7. grawitacja
  grawitacja: ['Grawitacja. Ale to nie jest sznurek, który ciągnie.', 'Gravity. But it is not a string that pulls.'],
  siatka:     ['Wyobraź sobie, że pusta przestrzeń to siatka. Leci po niej satelita. Prosto, nikt nim nie skręca.', 'Imagine that empty space is a grid. A satellite flies along it. Straight ahead, nobody is steering.'],
  h_masa:     ['Przytrzymaj, a położysz tu planetę.', 'Press and hold to put a planet here.'],
  wygina:     ['Planeta wygina przestrzeń. A satelita dalej leci prosto!', 'The planet bends space. And the satellite is still flying straight!'],
  dookola:    ['Tylko że tutaj „prosto” znaczy „dookoła”. W środku nie czuć żadnego zakrętu.', 'It is just that here, “straight” means “around”. Inside it, you would not feel any turn.'],
  zegarki:    ['Te migające kropki to zegary. Blisko planety mrugają wolniej, bo wygina się też czas.', 'The blinking dots are clocks. Near the planet they blink slower, because time bends too.'],

  // ---------- 8. czarna dziura
  dziura:     ['Wtedy robi się dół tak głęboki, że nie ucieknie z niego nawet światło. To czarna dziura.', 'Then you get a pit so deep that not even light can climb out. That is a black hole.'],
  przyda:     ['Przyda nam się! Drzewo rośnie sto lat, a tuż przy niej miną nam tylko sekundy.', 'We can use it! A tree takes a hundred years to grow, but right next to it only seconds will pass for us.'],
  h_nurkuj:   ['Przytrzymaj, żeby podlecieć bliżej. W lesie zaczną mijać lata.', 'Press and hold to fly closer. In the forest, years will start to pass.'],
  spi:        ['Ziarno jeszcze śpi. Trzymaj dalej.', 'The seed is still asleep. Keep holding.'],
  pusc:       ['Twoje drzewo ma już {w}. Puść, kiedy chcesz do niego wrócić.', 'Your tree is {w} tall. Let go when you want to return to it.'],
  pusc_las:   ['Drzewo już się przewróciło, ale rośnie z niego nowy las. Puść, kiedy chcesz wrócić.', 'The tree has fallen, but a new forest is growing out of it. Let go when you want to return.'],
  wraca:      ['Wracamy.', 'Heading back.'],
  dosc:       ['Wracamy. Drzewo zdążyło się zestarzeć.', 'Heading back. The tree has grown old.'],
  uciebie:    ['U Ciebie', 'For you'],
  wlesie:     ['W lesie', 'In the forest'],
  zegar:      ['Oba zegary tykały zwyczajnie. Po prostu czas nie wszędzie płynie tak samo.', 'Both clocks ticked as usual. Time simply does not run the same everywhere.'],

  // ---------- 9. cząstka
  czastki:    ['Cząstki. Zrobione jest z nich wszystko: ziarno, gwiazdy i Ty.', 'Particles. Everything is made of them: the seed, the stars and you.'],
  dziwne:     ['I potrafią coś bardzo dziwnego. Ale najpierw porzucajmy śnieżkami.', 'And they can do something very strange. But first, let us throw some snowballs.'],
  h_sniezki:  ['Klikaj, żeby rzucać. W murze są dwie przerwy.', 'Keep clicking to throw. The wall has two gaps.'],
  h_sniezki_t:['Dotykaj, żeby rzucać. W murze są dwie przerwy.', 'Keep tapping to throw. The wall has two gaps.'],
  kupki:      ['Dwie przerwy, więc na ścianie są dwie plamy. Nic dziwnego.', 'Two gaps, so there are two patches on the wall. Nothing strange.'],
  jedna:      ['A teraz pojedyncze cząstki. Jedna po drugiej.', 'And now single particles. One after another.'],
  h_czastki:  ['Klikaj, żeby je wypuszczać.', 'Keep clicking to let them go.'],
  h_czastki_t:['Dotykaj, żeby je wypuszczać.', 'Keep tapping to let them go.'],
  paski:      ['Paski! A najwięcej kropek jest na środku, dokładnie za pniem.', 'Stripes! And most of the dots are in the middle, right behind the trunk.'],
  fale:       ['Tak robią fale na wodzie, gdy przechodzą przez obie przerwy naraz.', 'That is what waves on water do when they pass through both gaps at once.'],
  naraz:      ['A przecież leciały pojedynczo. Każda zachowała się tak, jakby przeszła obiema stronami naraz.', 'But they flew one at a time. Each one behaved as if it went both ways at once.'],
  h_fala:     ['Podejrzyj ją! Poświeć kursorem na przerwy między pniami.', 'Take a peek! Shine your cursor on the gaps between the trunks.'],
  h_fala_t:   ['Podejrzyj ją! Dotknij przerw między pniami.', 'Take a peek! Touch the gaps between the trunks.'],
  slad:       ['Paski znikają! Kiedy da się sprawdzić, którędy leci, wybiera jedną stronę.', 'The stripes are gone! When there is a way to tell which way it went, it takes just one side.'],
  spor:       ['Dlaczego? Najmądrzejsi ludzie na świecie kłócą się o to od stu lat.', 'Why? The cleverest people in the world have argued about it for a hundred years.'],
  wolno:      ['Może to Ty kiedyś na to wpadniesz.', 'Maybe one day you will be the one to figure it out.'],

  // ---------- 10. słonecznik
  porzadek:   ['Krok po kroku. Każda nowa pestka robi tylko jedno: szuka wolnego miejsca.', 'Step by step. Each new seed does just one thing: it looks for a free spot.'],
  pestka:     ['Pomóż jej. Znajdź takie ułożenie, żeby nie było pustych miejsc.', 'Help it. Find the arrangement with no empty gaps.'],
  k_zimno:    ['Zimno. Przesuń kursor {d}', 'Cold. Move the cursor {d}'],
  k_zimno_t:  ['Zimno. Przesuń palec {d}', 'Cold. Move your finger {d}'],
  k_cieplo:   ['Cieplej! Jeszcze trochę {d}', 'Warmer! A little more {d}'],
  k_goraco:   ['Gorąco! Zostań tutaj.', 'Hot! Stay right there.'],
  prawo:      ['w prawo →', 'to the right →'],
  lewo:       ['w lewo ←', 'to the left ←'],
  jest:       ['Jest! Każda pestka ma swoje miejsce.', 'You got it! Every seed has its place.'],
  policz:     ['Policzmy spirale.', 'Let us count the spirals.'],
  ile:        ['{n}', '{n}'],
  spirale:    ['55 w jedną stronę, 89 w drugą. Takie same liczby znajdziesz w szyszkach i ananasach.', '55 one way, 89 the other. You will find numbers like these in pine cones and pineapples too.'],
  luz:        ['Kwiat nie umie liczyć. A i tak mu wychodzi.', 'A flower cannot count. And yet it gets it right.'],

  // ---------- 11. drzewo
  minelo:     ['Rosło, kiedy pytaliśmy. U Ciebie minęło {m}, a u niego {y}.', 'It grew while we were asking. For you it has been {m}, for the tree {y}.'],
  mlode:      ['Jest jeszcze małe. Każdy las kiedyś tak wyglądał.', 'It is still little. Every forest once looked like this.'],
  stare:      ['Zobacz, jakie jest wielkie.', 'Look how big it is.'],
  upadlo:     ['Zdążyło się zestarzeć i upaść. Na jego pniu rośnie już nowy las.', 'It had time to grow old and fall. A new forest is already growing on its trunk.'],
  skladniki:  ['Jest w nim wszystko, co widzieliśmy. Woda z płatka, ciepło ogniska i światło gwiazdy.', 'Everything we saw is in it. Water from a snowflake, warmth from a fire and light from a star.'],
  punkty:     ['Cały czas patrzysz na te same kropki. Jest ich {N}. Były ogniskiem, galaktyką i czarną dziurą, a teraz są {d}.', 'You have been looking at the same dots all along. There are {N} of them. They were a campfire, a galaxy and a black hole, and now they are {d}.'],
  d_drzewo:   ['drzewem', 'a tree'],
  d_las:      ['nowym lasem', 'a new forest'],
  pyta:       ['Obok stoi ktoś mały i właśnie o coś pyta.', 'Someone small is standing nearby, asking about something.'],
  przestaja:  ['Dzieci pytają o wszystko. Potem większość z nas przestaje.', 'Children ask about everything. Later, most of us stop.'],
  niemusisz:  ['Ty nie musisz.', 'You do not have to.'],
  pytanie:    ['O co chcesz zapytać?', 'What do you want to ask?'],
  pole:       ['Twoje pytanie', 'Your question'],
  zasadz:     ['Zasadź', 'Plant it'],
  posadzone:  ['Posadzone. Teraz potrzebuje tylko czasu.', 'Planted. Now all it needs is time.'],
  zostaje:    ['Pytanie zostaje tylko w tej przeglądarce. Będzie tu czekać, kiedy wrócisz.', 'Your question stays in this browser only. It will be here when you come back.'],
  czeka:      ['Ostatnio zostało tu pytanie: „{q}”', 'Last time, a question was left here: “{q}”'],
  podpis:     ['Emil', 'Emil'],
  odnowa:     ['Od początku', 'Start again'],
  karta:      ['Zachowaj swój płatek', 'Keep your snowflake'],
  k_platek:   ['Mój płatek śniegu. Jedyny taki.', 'My snowflake. The only one.'],
  k_drzewo:   ['Moje drzewo ma {y}.', 'My tree is {y} old.'],
  k_upadlo:   ['Z mojego drzewa wyrósł las.', 'A forest grew out of my tree.'],
  tytul:      ['Ziarno', 'Seed'],

  // ---------- przyciski
  glebiej:    ['Zajrzyj głębiej', 'Look deeper'],
  zamknij:    ['Wróć do filmu', 'Back to the film'],
  dzwiek:     ['Dźwięk', 'Sound'],
  cisza:      ['Wycisz', 'Mute'],
  jezyk:      ['English', 'Polski'],
  brak:       ['Ta przeglądarka nie obsługuje WebGL 2, więc film się tu nie uruchomi.', 'This browser does not support WebGL 2, so the film cannot run here.']
};

/* Co dzieje się w lesie, kiedy widz jest przy czarnej dziurze: [rok, pl, en] */
const KRONIKA = [
  [1,   'Z ziarna wychodzi pierwszy korzeń.', 'The seed puts out its first root.'],
  [3,   'Pierwszy raz wystaje ponad śnieg.', 'For the first time it stands above the snow.'],
  [7,   'Dziecko zatrzymuje się, żeby się z nim zmierzyć.', 'A child stops to see who is taller.'],
  [19,  'Ktoś chowa się pod nim przed deszczem.', 'Someone shelters under it from the rain.'],
  [34,  'Dwoje ludzi wycina na korze swoje litery.', 'Two people carve their initials into the bark.'],
  [71,  'Jedno z nich przychodzi tu samo.', 'One of them comes back alone.'],
  [98,  'Kora zarosła litery.', 'The bark has closed over the letters.'],
  [130, 'Nikt już nie pamięta, kto je posadził.', 'No one remembers who planted it.'],
  [185, 'Burza łamie największy konar.', 'A storm breaks its largest branch.'],
  [250, 'Kolejne pokolenie sów wychowuje się w dziupli.', 'Another generation of owls grows up in its hollow.'],
  [330, 'Co roku ma trochę mniej igieł.', 'Every year it has a few needles less.'],
  [400, 'Drzewo upada.', 'The tree falls.'],
  [440, 'Na jego pniu kiełkują nowe.', 'New ones sprout along its trunk.']
];

/* „Zajrzyj głębiej”: dla tych, którzy chcą więcej. [tytuł pl, tytuł en, tekst pl, tekst en] */
const GLEBIEJ = {
  ogien: [
    ['Drzewo jest z powietrza', 'A tree is made of air',
     'Prawie cała sucha masa drewna pochodzi z dwutlenku węgla, a nie z ziemi. Światło słoneczne pozwoliło drzewu oderwać węgiel od tlenu. Ogień łączy je z powrotem i oddaje tamto światło.',
     'Almost all the dry mass of wood comes from carbon dioxide, not from the soil. Sunlight let the tree pull carbon away from oxygen. Fire joins them again and gives that light back.'],
    ['Płomień nie jest rzeczą', 'A flame is not a thing',
     'To proces, przez który materia tylko przepływa. Kształt zostaje, choć co chwilę tworzą go inne cząsteczki. Z Tobą jest podobnie: większość atomów w Twoim ciele z czasem się wymienia, a Ty wciąż jesteś sobą.',
     'It is a process that matter merely flows through. The shape stays, although it is made of different molecules every moment. You are similar: most atoms in your body are replaced over time, and you are still you.']
  ],
  platek: [
    ['Kto pilnuje symetrii?', 'Who keeps it symmetrical?',
     'Nikt. Ramiona są tak blisko siebie, że w każdej chwili lecą przez tę samą temperaturę i wilgotność, więc rosną prawie tak samo. Idealnie równe płatki są zresztą rzadkie. Większość jest trochę krzywa.',
     'Nobody. The arms are so close together that at every moment they pass through the same temperature and humidity, so they grow almost alike. Perfect snowflakes are rare, by the way. Most are a little crooked.'],
    ['Czy naprawdę każdy jest inny?', 'Is every one really different?',
     'Najmniejsze, najprostsze kryształki bywają nie do odróżnienia. Złożony płatek ma jednak tyle możliwych kształtów, że szansa na dwa takie same jest praktycznie zerowa.',
     'The smallest, simplest crystals can be impossible to tell apart. But a complex flake has so many possible shapes that the chance of two being the same is practically zero.'],
    ['Skąd wziął się Twój', 'Where yours came from',
     'Wyhodowała go na żywo jedna krótka reguła, opisana w 2005 roku przez matematyka Clifforda Reitera: komórka zamarza, gdy dotyka lodu i zbierze dość wilgoci. Ty zmieniasz tylko pogodę.',
     'It was grown live by one short rule, described in 2005 by the mathematician Clifford Reiter: a cell freezes when it touches ice and has gathered enough moisture. You only change the weather.']
  ],
  ziarno: [
    ['Las, który potrzebuje pożaru', 'A forest that needs fire',
     'Sosna Banksa z Ameryki Północnej skleja szyszki żywicą. Potrafią wisieć zamknięte przez wiele lat. Pożar zabija stare drzewa, ale otwiera szyszki i oczyszcza ziemię. Nowy las zaczyna się od ognia.',
     'The jack pine of North America glues its cones shut with resin. They can hang closed for many years. A fire kills the old trees, but it opens the cones and clears the ground. The new forest begins with fire.'],
    ['Dlaczego śnieg skrzypi', 'Why snow creaks',
     'Tylko na mrozie. Kiedy jest naprawdę zimno, ziarenka lodu pękają pod butem i trą o siebie. Blisko zera zlepia je cienka warstewka wody i śnieg milknie.',
     'Only in the cold. When it is truly freezing, grains of ice break under your boot and rub against each other. Near zero, a thin film of water holds them together and the snow goes quiet.']
  ],
  neutrina: [
    ['Dwie sekundy i osiem minut', 'Two seconds and eight minutes',
     'Światło z wnętrza Słońca przeciska się na powierzchnię dziesiątki tysięcy lat. Neutrina wychodzą po dwóch sekundach, a po ośmiu minutach są w Tobie. To najświeższa wiadomość z serca gwiazdy.',
     'Light from inside the Sun takes tens of thousands of years to work its way to the surface. Neutrinos get out in two seconds, and eight minutes later they are inside you. It is the freshest news from the heart of a star.'],
    ['Czy coś się w Tobie zatrzyma?', 'Does any of it stop in you?',
     'Prawie nic. Z pomiarów detektora Borexino można oszacować, że mniej więcej raz na tydzień jedno słoneczne neutrino potrąci elektron w Twoim ciele. Reszta nawet Cię nie zauważy.',
     'Almost nothing. From the measurements of the Borexino detector one can estimate that roughly once a week a single solar neutrino bumps into an electron in your body. The rest never notice you.']
  ],
  galaktyka: [
    ['Patrzenie daleko to patrzenie wstecz', 'Looking far is looking back',
     'Galaktykę Andromedy widać gołym okiem. Światło, które z niej dziś dociera, wyruszyło 2,5 miliona lat temu, mniej więcej wtedy, gdy na Ziemi pojawiali się pierwsi ludzie z rodzaju Homo.',
     'You can see the Andromeda galaxy with the naked eye. The light arriving tonight set out 2.5 million years ago, around the time the first members of the genus Homo appeared on Earth.'],
    ['Nie ma jednego „teraz”', 'There is no single “now”',
     'Dwie osoby mijają się na leśnej ścieżce. Według teorii względności ich „teraz” w Andromedzie różni się o kilka dni, choć dzieli je jeden krok. Wspólne „teraz” mamy tylko z tymi, którzy są blisko.',
     'Two people pass each other on a forest path. According to relativity, their “now” in Andromeda differs by several days, although they are one step apart. We only share a “now” with those who are near.']
  ],
  siec: [
    ['Najstarsze światło', 'The oldest light',
     'Wyruszyło około 380 tysięcy lat po Wielkim Wybuchu i do dziś dociera ze wszystkich stron nieba. Po drodze rozciągnęło się do mikrofal, dlatego oczy go nie widzą.',
     'It set out about 380 thousand years after the Big Bang and still arrives from every part of the sky. On the way it was stretched into microwaves, which is why our eyes cannot see it.'],
    ['Skąd ta pajęczyna', 'Why it looks like a web',
     'Na początku materia była rozłożona prawie idealnie równo. Miejsca odrobinę gęstsze przyciągały więcej, aż powstały nici, węzły i pustki. Ten obraz wyrósł z tego samego wzoru, od którego zaczynają kosmolodzy (przybliżenie Zeldowicza).',
     'At first, matter was spread almost perfectly evenly. Slightly denser places pulled in more, until threads, knots and voids appeared. This image grew out of the same formula cosmologists start with (the Zeldovich approximation).']
  ],
  grawitacja: [
    ['Dwa samoloty', 'Two planes',
     'Z równika startują dwa samoloty, oba prosto na północ. Żaden nie skręca, a jednak na biegunie się spotkają. Nic ich do siebie nie przyciągnęło. To Ziemia jest krągła. Z grawitacją jest podobnie: krzywa jest sama droga.',
     'Two planes take off from the equator, both heading straight north. Neither of them turns, and yet they meet at the pole. Nothing pulled them together. The Earth is simply round. Gravity is similar: it is the road itself that is curved.'],
    ['Dlaczego astronauci unoszą się w powietrzu', 'Why astronauts float',
     'Nie dlatego, że na orbicie nie ma grawitacji. Jest prawie tak samo silna jak tutaj. Astronauci cały czas spadają razem ze stacją, tylko lecą tak szybko, że wciąż omijają Ziemię.',
     'Not because there is no gravity in orbit. It is almost as strong as down here. Astronauts are falling all the time together with their station. They just move so fast that they keep missing the Earth.'],
    ['Co ta siatka upraszcza', 'What the grid leaves out',
     'Prawdziwa przestrzeń nie jest płaską siatką i nie ma pod nią żadnego dołu. Wygina się w trzech wymiarach razem z czasem, a satelitę najbardziej zawraca właśnie wygięty czas. Zegary przy Ziemi zwalniają też o wiele mniej niż tutaj.',
     'Real space is not a flat grid and there is no pit underneath it. It bends in three dimensions together with time, and it is mostly the bending of time that turns a satellite. Clocks near the Earth also slow down far less than shown here.']
  ],
  dziura: [
    ['Twoja głowa jest starsza od stóp', 'Your head is older than your feet',
     'Im wyżej, tym szybciej płynie czas. Najlepsze zegary wyczuwają już różnicę wysokości mniejszą niż milimetr. Nawigacja w telefonie działa tylko dlatego, że uwzględnia, o ile spieszą się zegary na satelitach: około 38 mikrosekund na dobę.',
     'The higher you are, the faster time runs. The best clocks can sense a height difference of less than a millimetre. The navigation in your phone only works because it corrects for how fast the satellite clocks run: about 38 microseconds a day.'],
    ['Co tu jest policzone', 'What is calculated here',
     'Światło wokół czarnej dziury biegnie po torach wyliczonych z równań Einsteina. Jaśniejsza strona dysku pędzi w Twoją stronę. Zegary też liczą naprawdę: przy czarnej dziurze ze środka naszej Galaktyki rok na sekundę oznacza zawis około 800 metrów nad horyzontem.',
     'Light around the black hole follows paths computed from Einstein’s equations. The brighter side of the disc is racing towards you. The clocks are real too: at the black hole in the centre of our Galaxy, a year per second means hovering about 800 metres above the horizon.'],
    ['Co jest naciągane', 'What is stretched',
     'Najbliższa znana czarna dziura leży około 1560 lat świetlnych stąd, więc sama podróż zajęłaby w lesie tysiące lat. Żaden statek nie utrzymałby się tak blisko. Nie byłoby też takiego widoku: całe niebo skurczyłoby się do małego koła nad głową.',
     'The nearest known black hole is about 1,560 light years away, so the trip alone would take thousands of years in the forest. No ship could hover that close. The view would be different too: the whole sky would shrink to a small circle above your head.']
  ],
  fala: [
    ['To naprawdę zmierzono', 'This has actually been measured',
     'Oczywiście nie w lesie, tylko w laboratorium. Elektrony wysyłane pojedynczo układają się w paski, kropka po kropce. To samo udało się z cząsteczkami złożonymi z około dwóch tysięcy atomów.',
     'In a laboratory, of course, not in a forest. Electrons sent one at a time build up the stripes dot by dot. The same has been done with molecules made of about two thousand atoms.'],
    ['Czy zmienia to Twoja świadomość?', 'Is it your mind that changes it?',
     'Nie. Nikt nie musi patrzeć. Wystarczy, że informacja o drodze gdziekolwiek się zapisze, choćby w jednym rozproszonym fotonie.',
     'No. Nobody has to be looking. It is enough that information about the path is recorded anywhere, even in a single scattered photon.']
  ],
  slonecznik: [
    ['Kąt, którego nie da się uprościć', 'An angle that cannot be simplified',
     'Każda pestka obraca się względem poprzedniej o 137,5°. Ten kąt pochodzi ze złotego podziału, czyli liczby, którą najtrudniej przybliżyć ułamkiem. Przy każdym „okrągłym” kącie pestki ustawiłyby się w promienie i zostawiły puste miejsca.',
     'Each seed is turned by 137.5° from the one before. That angle comes from the golden ratio, the number that is hardest to approximate with a fraction. At any “round” angle the seeds would line up in spokes and leave empty gaps.'],
    ['Liczby Fibonacciego', 'Fibonacci numbers',
     '1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89: każda jest sumą dwóch poprzednich. Internet widzi ten ciąg w galaktykach i na ludzkich twarzach. To przeważnie naciągane. W słonecznikach i szyszkach zwykle jest naprawdę. Możesz policzyć.',
     '1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89: each is the sum of the two before it. The internet sees this sequence in galaxies and in human faces. That is mostly wishful thinking. In sunflowers and pine cones it is usually real. You can count.']
  ],
  powrot: [
    ['Drewniany teleskop', 'A wooden telescope',
     'Około 774 roku w Ziemię uderzyła potężna fala cząstek, najpewniej ze Słońca. Odkryto ją dopiero w 2012 roku, w słojach japońskich cedrów. Drzewa zapisały coś, czego nikt wtedy nie umiał zauważyć.',
     'Around the year 774 a huge wave of particles hit the Earth, most likely from the Sun. It was only discovered in 2012, in the rings of Japanese cedars. The trees recorded something nobody back then could notice.'],
    ['Te same punkty', 'The same points',
     'To nie przenośnia. Karta graficzna trzyma jedną pulę punktów i w każdej scenie ustawia je w innych miejscach. Z atomami jest podobnie: nie giną, tylko zmieniają układ.',
     'This is not a metaphor. The graphics card holds one pool of points and puts them in different places in every scene. Atoms are similar: they do not vanish, they only change their arrangement.']
  ]
};

const ROZDZIALY = [['Iskra', 'Spark'], ['Płatek', 'Snowflake'], ['Ziarno', 'Seed'], ['Neutrina', 'Neutrinos'], ['Galaktyka', 'Galaxy'], ['Wszechświat', 'Universe'], ['Grawitacja', 'Gravity'], ['Czarna dziura', 'Black hole'], ['Cząstka', 'Particle'], ['Słonecznik', 'Sunflower'], ['Drzewo', 'Tree']];
