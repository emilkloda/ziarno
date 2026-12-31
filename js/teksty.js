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
  p_kropki:   ['A te wszystkie kropki na niebie? Co to jest?', 'And all those dots in the sky? What are they?'],
  p_gwiazdy:  ['A cała reszta kropek?', 'And all the other dots?'],
  p_dolecimy: ['To nigdy tam nie dolecimy?', 'So we will never get there?'],
  p_dalej:    ['A co jest jeszcze dalej?', 'And what is even farther away?'],
  p_ciemno:   ['Skoro gwiazd jest tak dużo, to czemu w nocy jest ciemno?', 'If there are so many stars, why is the night dark?'],
  p_trzyma:   ['A co trzyma nas, żebyśmy nie odlecieli?', 'And what keeps us from floating away?'],
  p_ciezkie:  ['A jak położyć tam coś naprawdę, naprawdę ciężkiego?', 'What if you put something really, really heavy there?'],
  p_male:     ['A co jest najmniejsze na świecie?', 'And what is the smallest thing in the world?'],
  p_malutkie: ['To one są jak takie malutkie śnieżki?', 'So are they like tiny little snowballs?'],
  p_kwiat:    ['To jak z takich dziwnych cząstek wyrasta kwiat?', 'Then how do such strange particles grow into a flower?'],
  p_ziarno:   ['A co z moim ziarnem?', 'And what about my seed?'],
  h_pytaj:    ['Kliknij pytanie, żeby je zadać.', 'Click the question to ask it.'],
  h_pytaj_t:  ['Dotknij pytania, żeby je zadać.', 'Tap the question to ask it.'],

  h_dalej:    ['Wolisz szybciej? Kliknij, a przejdę dalej.', 'Want to go faster? Click and I will move on.'],
  h_dalej_t:  ['Wolisz szybciej? Dotknij, a przejdę dalej.', 'Want to go faster? Tap and I will move on.'],

  // ---------- 1. ogień
  l_las:      ['Sadzę las…', 'Planting a forest…'],
  l_gwiazdy:  ['Zapalam gwiazdy…', 'Lighting the stars…'],
  l_chwilka:  ['Jeszcze chwilka…', 'Almost there…'],
  slowo:      ['Na chwilę znowu masz siedem lat.', 'For a little while, you are seven again.'],
  swiatlo:    ['Jest zima, jest noc i nic nie widać.', 'It is winter, it is night, and you cannot see a thing.'],
  h_iskra:    ['Kliknij, żeby skrzesać iskrę.', 'Click to strike a spark.'],
  h_iskra_t:  ['Dotknij, żeby skrzesać iskrę.', 'Tap to strike a spark.'],
  h_jeszcze:  ['Prawie! Jeszcze raz.', 'Almost! Once more.'],
  usiadz:     ['Chodź bliżej. Tutaj możesz pytać o wszystko.', 'Come closer. Here you can ask about anything.'],
  cieplo:     ['Bo jest w nim energia ze Słońca.', 'Because there is energy from the Sun inside it.'],
  lato:       ['Drzewo przez wiele lat łapało światło i chowało jego energię w drewnie.', 'For many years the tree caught light and stored its energy in the wood.'],
  oddaje:     ['Teraz ogień ją wypuszcza, znowu jako światło i ciepło. Grzeje Cię dawne lato.', 'Now the fire lets it out again, as light and warmth. You are being warmed by a summer from long ago.'],
  postac:     ['Energia nie znika. Zmienia tylko postać.', 'Energy does not disappear. It only changes its form.'],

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
  czas:       ['Ma już wodę z Twojego płatka i popiół z ogniska. Brakuje mu tylko światła.', 'It has water from your snowflake and ash from the fire. All it needs now is light.'],

  // ---------- 4. neutrina
  noc:        ['Pod Twoimi stopami. Po drugiej stronie Ziemi.', 'Under your feet. On the other side of the Earth.'],
  spod:       ['I wiesz co? Trochę świeci na Ciebie nawet stamtąd.', 'And guess what? A little of it reaches you even from there.'],
  h_neu:      ['Przytrzymaj, a zobaczysz.', 'Press and hold, and you will see.'],
  miliardy:   ['To neutrina, maleńkie cząstki ze Słońca. Przelatują przez całą Ziemię, jakby jej nie było.', 'These are neutrinos, tiny particles from the Sun. They fly through the whole Earth as if it were not there.'],
  szklo:      ['Przez Ciebie też. Właśnie teraz.', 'Through you as well. Right now.'],
  licznik:    ['Odkąd tu jesteś, przez czubek Twojego palca przeleciało ich {n}.', 'Since you arrived, {n} of them have passed through your fingertip.'],

  // ---------- 5. planety
  planety:    ['Kilka z nich to planety. Krążą wokół Słońca, tak jak my.', 'A few of them are planets. They circle the Sun, just like we do.'],
  dzis:       ['Dziś stoją właśnie tak. A to w kółku to Ziemia, czyli my.', 'Today they are lined up just like this. And the one in the circle is the Earth. That is us.'],
  siedem:     ['Masz siedem lat, czyli siedem okrążeń wokół Słońca.', 'You are seven years old. That means seven laps around the Sun.'],
  h_okr:      ['Przytrzymaj, a przelecimy je jeszcze raz.', 'Press and hold, and we will fly them again.'],
  neptun:     ['A Neptun ledwo ruszył. Jedno okrążenie zajmuje mu 165 lat. Tam nikt nie doczeka pierwszych urodzin.', 'And Neptune has barely moved. One lap takes it 165 years. Nobody would live to their first birthday there.'],

  // ---------- 6. galaktyka
  zostawmy:   ['Prawie wszystkie to gwiazdy, czyli inne słońca. Tylko strasznie daleko.', 'Almost all of them are stars, which means other suns. Only terribly far away.'],
  slonca:     ['To nasza Galaktyka, czyli nasz dom. Jest w niej ponad sto miliardów słońc.', 'This is our Galaxy, our home. There are over a hundred billion suns in it.'],
  sto:        ['Nic nie jest szybsze od światła. A i ono leci z jednego brzegu na drugi sto tysięcy lat.', 'Nothing is faster than light. And even light needs a hundred thousand years to cross from edge to edge.'],
  cieple:     ['A my jesteśmy tutaj. Twoje ziarno też.', 'And we are right here. So is your seed.'],

  // ---------- 7. rakieta
  rakieta:    ['Spróbujmy! Na niby, rakietą, która ciągle przyspiesza.', 'Let us try! Just pretend, in a rocket that never stops speeding up.'],
  h_rakieta:  ['Przytrzymaj, żeby przyspieszać. Lecimy na drugi koniec Galaktyki.', 'Press and hold to speed up. We are off to the other end of the Galaxy.'],
  lecimy:     ['{v} prędkości światła. Przed nami {d}.', '{v} of the speed of light. {d} to go.'],
  wolniej:    ['Widzisz zegary? Im szybciej lecimy, tym wolniej płynie nasz czas.', 'See the clocks? The faster we fly, the slower our time runs.'],
  krocej:     ['I droga robi się coraz krótsza!', 'And the road keeps getting shorter!'],
  dolecieli:  ['Jesteśmy! Cała Galaktyka za nami.', 'We made it! The whole Galaxy is behind us.'],
  droga:      ['To była nasza droga: sto tysięcy lat świetlnych.', 'This was our road: a hundred thousand light years.'],
  skraca:     ['Ale kiedy pędzisz prawie jak światło, przestrzeń się przed Tobą ściska. Na końcu został z niej jeden rok świetlny.', 'But when you race almost as fast as light, the space ahead of you gets squeezed. By the end, only one light year was left of it.'],
  naniby:     ['W rakiecie minęło {a}, a na Ziemi {b}. Dobrze, że to na niby. Ziarno czeka.', 'In the rocket it was {a}, on Earth {b}. Good thing we only pretended. The seed is waiting.'],
  wrakiecie:  ['W rakiecie', 'In the rocket'],
  naziemi:    ['Na Ziemi', 'On Earth'],

  // ---------- 8. wszechświat
  galaktyka:  ['Inne galaktyki. Teraz każda kropka to cała galaktyka.', 'Other galaxies. Now every single dot is a whole galaxy.'],
  liczyc:     ['Gdyby je liczyć, po jednej na sekundę, zajęłoby to tysiące lat.', 'Counting them one per second would take thousands of years.'],
  male:       ['Przy tym wszystkim jesteśmy malutcy.', 'Next to all this, we are very, very small.'],
  ale:        ['Ale to Ty się dziwisz. Galaktyki tego nie potrafią.', 'But you are the one who wonders. Galaxies cannot do that.'],

  // ---------- 9. ciemność
  poczatek:   ['Bo wszechświat kiedyś się zaczął. Światło z najdalszych miejsc nie zdążyło do nas dolecieć.', 'Because the universe had a beginning. Light from the farthest places has not had time to reach us.'],
  h_rosnie:   ['Kliknij, a przyspieszymy czas.', 'Click, and we will speed up time.'],
  h_rosnie_t: ['Dotknij, a przyspieszymy czas.', 'Tap, and we will speed up time.'],
  rosnie:     ['Wszechświat rośnie! Galaktyki odsuwają się od siebie, a ich światło po drodze się rozciąga.', 'The universe is growing! Galaxies drift apart, and their light gets stretched on the way.'],
  gasna:      ['Czasem tak bardzo, że nasze oczy już go nie widzą. A z najdalszych miejsc nie doleci do nas nigdy.', 'Sometimes so much that our eyes can no longer see it. And from the farthest places it will never reach us.'],
  energiac:   ['Rośnie coraz szybciej i nikt nie wie dlaczego. Nazwaliśmy to ciemną energią.', 'It is growing faster and faster, and nobody knows why. We named it dark energy.'],
  materia:    ['Jest jeszcze ciemna materia. Nie świeci, ale trzyma galaktyki razem.', 'There is dark matter too. It does not shine, but it holds galaxies together.'],
  piec:       ['Wszystko, co znamy, czyli gwiazdy, drzewa i Ty, to tylko jedna dwudziesta wszechświata.', 'Everything we know, the stars, the trees and you, is only one twentieth of the universe.'],
  reszta:     ['Reszta czeka, aż ktoś o nią zapyta.', 'The rest is waiting for someone to ask about it.'],

  // ---------- 10. grawitacja
  grawitacja: ['Grawitacja. Ale to nie jest sznurek, który ciągnie.', 'Gravity. But it is not a string that pulls.'],
  siatka:     ['Wyobraź sobie, że pusta przestrzeń to siatka. Leci po niej satelita. Prosto, nikt nim nie skręca.', 'Imagine that empty space is a grid. A satellite flies along it. Straight ahead, nobody is steering.'],
  h_masa:     ['Przytrzymaj, a położysz tu planetę.', 'Press and hold to put a planet here.'],
  wygina:     ['Planeta wygina przestrzeń. A satelita dalej leci prosto!', 'The planet bends space. And the satellite is still flying straight!'],
  dookola:    ['Tylko że tutaj „prosto” znaczy „dookoła”. W środku nie czuć żadnego zakrętu.', 'It is just that here, “straight” means “around”. Inside it, you would not feel any turn.'],
  zegarki:    ['Te migające kropki to zegary. Blisko planety mrugają wolniej, bo wygina się też czas.', 'The blinking dots are clocks. Near the planet they blink slower, because time bends too.'],

  // ---------- 11. czarna dziura
  dziura:     ['Wtedy robi się dół tak głęboki, że nie ucieknie z niego nawet światło. To czarna dziura.', 'Then you get a pit so deep that not even light can climb out. That is a black hole.'],
  tyl:        ['Ten świetlisty łuk nad nią to tył dysku z gorącego gazu. Dziura tak zagina światło, że widać, co jest za nią!', 'That glowing arch above it is the back of a disc of hot gas. The hole bends light so much that you can see what is behind it!'],
  przyda:     ['Przyda nam się! Żeby zwolnić czas, nie trzeba tu nawet pędzić. Drzewo będzie rosło sto lat, a nam miną sekundy.', 'We can use it! Here you do not even have to race to slow down time. The tree will grow for a hundred years while only seconds pass for us.'],
  h_nurkuj:   ['Przytrzymaj, żeby podlecieć bliżej. W lesie zaczną mijać lata.', 'Press and hold to fly closer. In the forest, years will start to pass.'],
  spi:        ['Ziarno jeszcze śpi. Trzymaj dalej.', 'The seed is still asleep. Keep holding.'],
  pusc:       ['Twoje drzewo ma już {w}. Puść, kiedy chcesz do niego wrócić.', 'Your tree is {w} tall. Let go when you want to return to it.'],
  pusc_las:   ['Drzewo już się przewróciło, ale rośnie z niego nowy las. Puść, kiedy chcesz wrócić.', 'The tree has fallen, but a new forest is growing out of it. Let go when you want to return.'],
  wraca:      ['Wracamy.', 'Heading back.'],
  dosc:       ['Wracamy. Drzewo zdążyło się zestarzeć.', 'Heading back. The tree has grown old.'],
  uciebie:    ['U Ciebie', 'For you'],
  wlesie:     ['W lesie', 'In the forest'],
  zegar:      ['Oba zegary tykały zwyczajnie. Po prostu czas nie wszędzie płynie tak samo.', 'Both clocks ticked as usual. Time simply does not run the same everywhere.'],

  // ---------- 12. atom
  dziel:      ['Weźmy okruszek ziarna i zaglądajmy coraz głębiej. To jest atom.', 'Let us take a crumb of the seed and look deeper and deeper. This is an atom.'],
  mgla:       ['Ta mgiełka to elektrony. Żaden nie ma jednego miejsca. Każdy jest trochę tu i trochę tam.', 'This mist is made of electrons. None of them has one place. Each is a little bit here and a little bit there.'],
  budulec:    ['A jednak z takich mgiełek zbudowane jest wszystko, czego dotykasz. Nawet najtwardszy kamień.', 'And yet everything you touch is built of such mists. Even the hardest stone.'],
  h_glebiej:  ['Kliknij, żeby zajrzeć do środka.', 'Click to look inside.'],
  h_glebiej_t:['Dotknij, żeby zajrzeć do środka.', 'Tap to look inside.'],
  jadro:      ['To jądro. Gdyby atom był wielki jak stadion, ono byłoby jak ziarnko grochu.', 'This is the nucleus. If the atom were as big as a stadium, the nucleus would be the size of a pea.'],
  h_glebiej2: ['Jeszcze głębiej!', 'Even deeper!'],
  kwarki:     ['Jądro składa się z protonów i neutronów, a w każdym z nich są trzy kwarki.', 'The nucleus is made of protons and neutrons, and inside each of them there are three quarks.'],
  h_glebiej3: ['I jeszcze głębiej?', 'And deeper still?'],
  dno:        ['Dalej już nikt nie zajrzał. Kwarki i elektrony to najmniejsze, co znamy.', 'No one has ever looked any further. Quarks and electrons are the smallest things we know.'],
  czastki:    ['Zrobione jest z nich ziarno, każda gwiazda i Ty.', 'The seed is made of them, and so is every star, and so are you.'],

  // ---------- 13. cząstka
  dziwne:     ['Sprawdźmy! Najpierw rzucajmy prawdziwymi śnieżkami.', 'Let us find out! First, we throw real snowballs.'],
  h_sniezki:  ['Klikaj w lewą albo prawą przerwę, żeby rzucać.', 'Keep clicking the left or the right gap to throw.'],
  h_sniezki_t:['Dotykaj lewej albo prawej przerwy, żeby rzucać.', 'Keep tapping the left or the right gap to throw.'],
  kupki:      ['Każda śnieżka leci jedną drogą. Dwie przerwy, więc dwie plamy.', 'Every snowball takes one path. Two gaps, so there are two patches.'],
  jedna:      ['A teraz elektrony. Też pojedynczo, jeden po drugim.', 'And now electrons. One at a time too, one after another.'],
  h_czastki:  ['Klikaj, żeby je wypuszczać.', 'Keep clicking to let them go.'],
  h_czastki_t:['Dotykaj, żeby je wypuszczać.', 'Keep tapping to let them go.'],
  paski:      ['Paski! Są nawet na środku, dokładnie za pniem.', 'Stripes! There is even one in the middle, right behind the trunk.'],
  fale:       ['Takie paski robią fale, kiedy przechodzą przez obie przerwy naraz.', 'Waves make stripes like these when they pass through both gaps at once.'],
  naraz:      ['W drodze elektron zachowuje się jak fala. A na brzegu zawsze zostaje po nim jedna kropka.', 'On its way, an electron behaves like a wave. Yet on the shore it always leaves a single dot.'],
  h_fala:     ['Podejrzyj go! Poświeć kursorem na przerwy między pniami.', 'Take a peek! Shine your cursor on the gaps between the trunks.'],
  h_fala_t:   ['Podejrzyj go! Dotknij przerw między pniami.', 'Take a peek! Touch the gaps between the trunks.'],
  slad:       ['Paski zniknęły! Zostały dwie plamy, jak po śnieżkach.', 'The stripes are gone! Two patches are left, just like with the snowballs.'],
  ktoredy:    ['Wystarczy, że da się sprawdzić, którą stroną elektron leciał.', 'It is enough that someone could check which side the electron took.'],
  zawsze:     ['A śnieżkę zawsze coś podgląda: światło albo powietrze. Dlatego ona nigdy nie robi pasków.', 'And something is always peeking at a snowball: light, or air. That is why it never makes stripes.'],
  spor:       ['Dlaczego świat tak działa? Najmądrzejsi ludzie kłócą się o to od stu lat.', 'Why does the world work like this? The cleverest people have argued about it for a hundred years.'],
  wolno:      ['Może to Ty kiedyś na to wpadniesz.', 'Maybe one day you will be the one to figure it out.'],

  // ---------- 14. słonecznik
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
  spirale:    ['55 w jedną stronę, 89 w drugą. Liczby z tego samego ciągu znajdziesz w szyszkach i ananasach.', '55 one way, 89 the other. You will find numbers from the same series in pine cones and pineapples.'],
  luz:        ['Kwiat nie umie liczyć. A i tak mu wychodzi.', 'A flower cannot count. And yet it gets it right.'],

  // ---------- 15. drzewo
  minelo:     ['Rosło, kiedy pytaliśmy. U Ciebie minęło {m}, a u niego {y}.', 'It grew while we were asking. For you it has been {m}, for the tree {y}.'],
  mlode:      ['Jest jeszcze małe. Każdy las kiedyś tak wyglądał.', 'It is still little. Every forest once looked like this.'],
  stare:      ['Zobacz, jakie jest wielkie.', 'Look how big it is.'],
  upadlo:     ['Zdążyło się zestarzeć i upaść. Na jego pniu rośnie już nowy las.', 'It had time to grow old and fall. A new forest is already growing on its trunk.'],
  skladniki:  ['Jest w nim to, co widzieliśmy. Woda z płatka, popiół z ogniska i energia gwiazdy.', 'What we saw is in it. Water from a snowflake, ash from a campfire and energy from a star.'],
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
  wyslac:     ['Chcesz mi je wysłać?', 'Would you like to send it to me?'],
  dokogo:     ['Pytanie i podpis trafią do mnie, Emila, przez Formularz Google. Może pokażę je tu kiedyś innym.', 'Your question and name will go to me, Emil, through Google Forms. I may show them to others here one day.'],
  kto:        ['Imię albo pseudonim, jeśli chcesz', 'First name or nickname, if you like'],
  wyslij:     ['Wyślij', 'Send it'],
  dlasiebie:  ['Zostaw dla siebie', 'Keep it to yourself'],
  polecialo:  ['Poleciało. Dziękuję!', 'Off it went. Thank you!'],
  zostajetez: ['Będzie też czekać w tej przeglądarce, kiedy wrócisz.', 'It will also wait in this browser for when you come back.'],
  niedoszlo:  ['Nie udało się wysłać. Sprawdź internet i spróbuj jeszcze raz.', 'It could not be sent. Check your internet and try again.'],
  czeka:      ['Ostatnio zostało tu pytanie: „{q}”', 'Last time, a question was left here: “{q}”'],
  odnowa:     ['Od początku', 'Start again'],
  karta:      ['Zapisz obrazek ze swoim płatkiem', 'Save a picture of your snowflake'],
  k_jak:      ['Oto Twój płatek. Kliknij „Pobierz”, żeby zapisać obrazek.', 'Here is your snowflake. Click “Download” to save the picture.'],
  k_jak_t:    ['Oto Twój płatek. Przytrzymaj obrazek palcem, żeby go zapisać, albo użyj przycisku.', 'Here is your snowflake. Press and hold the picture to save it, or use the button.'],
  k_wyslij:   ['Zapisz lub wyślij', 'Save or send'],
  k_pobierz:  ['Pobierz', 'Download'],
  k_wroc:     ['Wróć', 'Back'],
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
  pelny:      ['Pełny ekran', 'Full screen'],
  okno:       ['Zamknij pełny ekran', 'Exit full screen'],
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
     'Sucha masa drewna pochodzi prawie w całości z dwutlenku węgla i wody, a nie z ziemi. Drzewo składa je w drewno dzięki energii światła. Kilogram suchego drewna oddaje w ogniu tyle energii, że wystarczyłoby jej do zagotowania ponad 40 litrów lodowatej wody.',
     'The dry mass of wood comes almost entirely from carbon dioxide and water, not from the soil. The tree puts them together using the energy of light. In a fire, a kilogram of dry wood gives back enough energy to bring over 40 litres of ice-cold water to the boil.'],
    ['Gdzie dokładnie jest ta energia?', 'Where exactly is this energy?',
     'Nie w samym drewnie, tylko w drewnie i tlenie razem. Kiedy się łączą, ich atomy układają się w mocniejsze wiązania, a nadmiar energii ucieka jako ciepło i światło. Dlatego ogień bez powietrza gaśnie.',
     'Not in the wood alone, but in the wood and oxygen together. When they join, their atoms settle into stronger bonds and the spare energy escapes as heat and light. That is why a fire without air goes out.'],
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
     'Sosna Banksa i sosna wydmowa z Ameryki Północnej sklejają szyszki żywicą. Potrafią one wisieć zamknięte przez wiele lat. Pożar zabija stare drzewa, ale otwiera szyszki i oczyszcza ziemię. Nowy las zaczyna się od ognia.',
     'Jack pines and lodgepole pines in North America glue their cones shut with resin. The cones can hang closed for many years. A fire kills the old trees, but it opens the cones and clears the ground. The new forest begins with fire.'],
    ['Dlaczego śnieg skrzypi', 'Why snow creaks',
     'Tylko na mrozie. Kiedy jest naprawdę zimno, ziarenka lodu pękają pod butem i trą o siebie. Blisko zera zlepia je cienka warstewka wody i śnieg milknie.',
     'Only in the cold. When it is truly freezing, grains of ice break under your boot and rub against each other. Near zero, a thin film of water holds them together and the snow goes quiet.']
  ],
  neutrina: [
    ['Dwie sekundy i osiem minut', 'Two seconds and eight minutes',
     'Energia ze środka Słońca przeciska się na powierzchnię przez dziesiątki tysięcy lat, a może nawet dłużej niż sto tysięcy. Neutrina wychodzą po dwóch sekundach, a po ośmiu minutach są w Tobie. To najświeższa wiadomość z serca gwiazdy.',
     'Energy from the centre of the Sun takes tens of thousands of years to work its way to the surface, perhaps more than a hundred thousand. Neutrinos get out in two seconds, and eight minutes later they are inside you. It is the freshest news from the heart of a star.'],
    ['Czy coś się w Tobie zatrzyma?', 'Does any of it stop in you?',
     'Prawie nic. Z pomiarów detektora Borexino można oszacować, że mniej więcej raz na tydzień jedno słoneczne neutrino potrąci elektron w Twoim ciele. Reszta nawet Cię nie zauważy.',
     'Almost nothing. From the measurements of the Borexino detector one can estimate that roughly once a week a single solar neutrino bumps into an electron in your body. The rest never notice you.']
  ],
  uklad: [
    ['Gdyby Słońce było pomarańczą', 'If the Sun were an orange',
     'Ziemia byłaby ziarnkiem piasku osiem metrów dalej, a Neptun okruszkiem 260 metrów stąd. Najbliższa gwiazda leżałaby ponad 2000 kilometrów dalej. Tutaj planety są powiększone i zsunięte, inaczej nie byłoby ich widać.',
     'The Earth would be a grain of sand eight metres away, and Neptune a crumb 260 metres off. The nearest star would lie more than 2,000 kilometres away. Here the planets are enlarged and moved closer, or you would not see them.'],
    ['Znajdź planetę na niebie', 'Find a planet in the sky',
     'Gwiazdy migoczą, a planety prawie wcale. Wenus, Jowisza, Marsa i Saturna widać gołym okiem, nawet z miasta. Grecy nazwali je wędrowcami, bo powoli wędrują na tle gwiazd.',
     'Stars twinkle, planets hardly do. Venus, Jupiter, Mars and Saturn can be seen with the naked eye, even from a city. The Greeks called them wanderers, because they slowly wander among the stars.'],
    ['Lecisz 30 kilometrów na sekundę', 'You are flying at 30 kilometres a second',
     'Film ustawia planety według dzisiejszej daty. Jutro o tej porze Ziemia będzie ponad dwa i pół miliona kilometrów dalej na swojej drodze, a Ty razem z nią. Nie czujesz tego, bo wszystko wokół leci tak samo.',
     'The film places the planets according to today’s date. By this time tomorrow the Earth will be over two and a half million kilometres further along its path, and you with it. You do not feel it, because everything around you moves the same way.']
  ],
  lot: [
    ['To dzieje się nad Twoją głową', 'It happens above your head',
     'Promienie z kosmosu tworzą wysoko w powietrzu cząstki zwane mionami. Żyją tak krótko, że powinny znikać po kilkuset metrach. A jednak docierają na ziemię, bo pędzą i ich czas płynie wolniej. Przez Twoją dłoń przelatuje mniej więcej jeden na sekundę.',
     'Rays from space create particles called muons high up in the air. They live so briefly that they should vanish after a few hundred metres. Yet they reach the ground, because they race along and their time runs slower. About one a second passes through your hand.'],
    ['Zegary liczą naprawdę', 'The clocks are real',
     'To wzory Einsteina dla rakiety, w której czujesz się tak ciężko jak na Ziemi. Przez Galaktykę przelatuje w 12 lat. Gdyby w połowie drogi zaczęła hamować, potrzebowałaby około 22. Tylko że nikt nie wie, skąd wziąć tyle paliwa.',
     'These are Einstein’s formulas for a rocket in which you feel as heavy as on Earth. It crosses the Galaxy in 12 years. If it started braking halfway, it would need about 22. Only nobody knows where to get that much fuel.'],
    ['Co widać z okna', 'The view from the window',
     'Im szybciej lecisz, tym bardziej gwiazdy zbiegają się przed Tobą. Te z przodu niebieszczeją, te z tyłu czerwienieją i gasną. Tutaj jest to złagodzone. Na końcu takiej podróży całe niebo skupiłoby się prawie w jednym punkcie.',
     'The faster you fly, the more the stars crowd together ahead of you. Those in front turn blue, those behind turn red and fade. Here it is toned down. At the end of such a trip the whole sky would gather almost into a single point.'],
    ['Twój telefon też o tym wie', 'Your phone knows it too',
     'Zegary na satelitach nawigacji pędzą, więc spóźniają się o 7 mikrosekund na dobę. Są też wysoko, gdzie grawitacja jest słabsza, i przez to spieszą się o 45. Zostaje 38. Bez tej poprawki mapa w telefonie szybko by się pogubiła.',
     'The clocks on navigation satellites move fast, so they lose 7 microseconds a day. They are also high up, where gravity is weaker, so they gain 45. That leaves 38. Without this correction the map in your phone would soon get lost.']
  ],
  ciemno: [
    ['Dlaczego to takie dziwne', 'Why it is so strange',
     'Gdyby wszechświat był nieskończony i istniał zawsze, wzrok w każdym kierunku trafiałby w końcu na jakąś gwiazdę. Całe niebo świeciłoby jak Słońce. Zwykła ciemna noc podpowiada więc, że wszechświat miał początek. Rozciąganie światła też w tym pomaga.',
     'If the universe were infinite and had always existed, your gaze would hit a star in every direction. The whole sky would shine like the Sun. So an ordinary dark night hints that the universe had a beginning. The stretching of light helps too.'],
    ['Skąd wiemy o czymś, czego nie widać', 'How we know about something unseen',
     'Gwiazdy na brzegach galaktyk krążą tak szybko, że powinny odlecieć. Vera Rubin mierzyła to w latach siedemdziesiątych. Coś niewidocznego je trzyma. Tutaj pokazaliśmy to na fioletowo, ale prawdziwa ciemna materia nie ma koloru.',
     'Stars at the edges of galaxies move so fast that they should fly away. Vera Rubin measured it in the 1970s. Something unseen holds them. We painted it violet here, but real dark matter has no colour.'],
    ['Czy energia naprawdę nigdy nie znika?', 'Does energy really never disappear?',
     'Przy ognisku rachunek zawsze się zgadza. Ale światło, które wędruje przez rosnący wszechświat, rozciąga się i słabnie, i nie widać, dokąd ta energia trafia. W skali całego kosmosu zwykła zasada zachowania energii przestaje wystarczać.',
     'By a campfire the sums always add up. But light travelling through a growing universe is stretched and weakened, and there is no obvious place where that energy goes. On the scale of the whole cosmos the usual conservation law is no longer enough.'],
    ['To się właśnie wyjaśnia', 'It is being worked out right now',
     'O tym, że wszechświat rośnie coraz szybciej, wiemy dopiero od 1998 roku. Pomiary projektu DESI z 2025 roku podpowiadają, że ciemna energia może z czasem słabnąć. To jeszcze nic pewnego, a część badaczy podważa nawet samo przyspieszanie. Ty nie rośniesz razem z wszechświatem, bo Twoje atomy trzymają się o wiele mocniej.',
     'We have only known since 1998 that the universe grows faster and faster. Measurements by the DESI project from 2025 hint that dark energy may be weakening over time. It is not certain yet, and some researchers even question the speeding up itself. You do not grow along with the universe, because your atoms hold together far more strongly.']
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
    ['Skąd się bierze czarna dziura', 'Where a black hole comes from',
     'Kiedy wielkiej gwieździe kończy się paliwo, jej środek zapada się pod własnym ciężarem. Grawitacja zgniata nawet atomy i zostaje kulka gęsta jak jądro atomu, czyli gwiazda neutronowa. Jeśli i ona nie wytrzyma ciężaru, powstaje czarna dziura.',
     'When a huge star runs out of fuel, its core collapses under its own weight. Gravity crushes even the atoms, and what is left is a ball as dense as an atomic nucleus: a neutron star. If that cannot bear the weight either, a black hole is born.'],
    ['Twoja głowa jest starsza od stóp', 'Your head is older than your feet',
     'Im wyżej, tym szybciej płynie czas. Najlepsze zegary wyczuwają już różnicę wysokości mniejszą niż milimetr. Przez całe życie Twoja głowa wyprzedza stopy o mniej niż jedną milionową sekundy. To niewiele, ale naprawdę.',
     'The higher you are, the faster time runs. The best clocks can sense a height difference of less than a millimetre. Over a whole lifetime your head gets ahead of your feet by less than a millionth of a second. It is not much, but it is real.'],
    ['Co tu jest policzone', 'What is calculated here',
     'Światło wokół czarnej dziury biegnie po torach wyliczonych z równań Einsteina. Dlatego nad dziurą widać tył dysku, a pod nią jego spód. Cienki pierścień to światło, które po drodze obiegło ją prawie dookoła. Jaśniejsza strona dysku pędzi w Twoją stronę. Zegary też liczą naprawdę: przy czarnej dziurze ze środka naszej Galaktyki rok na sekundę oznacza zawis około 800 metrów nad horyzontem.',
     'Light around the black hole follows paths computed from Einstein’s equations. That is why you see the back of the disc above the hole and its underside below. The thin ring is light that went almost all the way around on its way here. The brighter side of the disc is racing towards you. The clocks are real too: at the black hole in the centre of our Galaxy, a year per second means hovering about 800 metres above the horizon.'],
    ['Co jest naciągane', 'What is stretched',
     'Najbliższa potwierdzona czarna dziura leży około 650 lat świetlnych stąd, a w grudniu 2026 roku ogłoszono kolejną, odległą o 420. Sama podróż zajęłaby więc w lesie całe stulecia. Żaden statek nie utrzymałby się tak blisko. Nie byłoby też takiego widoku: całe niebo skurczyłoby się do małego koła nad głową.',
     'The nearest confirmed black hole is about 650 light years away, and in December 2026 another was announced at 420. So the trip alone would take centuries in the forest. No ship could hover that close. The view would be different too: the whole sky would shrink to a small circle above your head.']
  ],
  atom: [
    ['Ważysz tyle, ile Twoja energia', 'You weigh as much as your energy',
     'Same kwarki to tylko około jednej setnej masy protonu. Reszta to energia ich ruchu i sił, które je sklejają. Prawie cała Twoja masa jest więc energią. Dokładnie o tym mówi wzór E = mc².',
     'The quarks themselves make up only about one hundredth of a proton’s mass. The rest is the energy of their motion and of the forces gluing them together. So almost all of your mass is energy. That is exactly what E = mc² says.'],
    ['Czy na pewno nic mniejszego nie ma?', 'Is there really nothing smaller?',
     'Nie wiadomo. W zderzeniach cząstek sprawdzono, że kwark musi być ponad tysiąc razy mniejszy od protonu, i wciąż wygląda jak punkt. Trzy kwarki to też uproszczenie: wokół nich bez przerwy pojawiają się i znikają inne cząstki.',
     'We do not know. Particle collisions show that a quark must be over a thousand times smaller than a proton, and it still looks like a point. Three quarks are a simplification too: other particles keep appearing and vanishing around them.'],
    ['Elektron nie krąży jak planeta', 'An electron does not orbit like a planet',
     'Atom rysuje się czasem jak mały Układ Słoneczny. Naprawdę elektron jest rozmyty, a gęstsza mgiełka pokazuje, gdzie najłatwiej go znaleźć. Mgiełki sąsiednich atomów nie chcą na siebie wejść, dlatego podłoga Cię trzyma. To atom węgla, a kropki w mgiełce wylosował wzór z mechaniki kwantowej.',
     'Atoms are sometimes drawn like tiny solar systems. In truth an electron is smeared out, and the denser mist shows where you are most likely to find it. The mists of neighbouring atoms refuse to overlap, and that is why the floor holds you up. This is a carbon atom, and the dots in the mist were drawn using a formula from quantum mechanics.'],
    ['Co to jest kwant?', 'What is a quantum?',
     'To nie najmniejsza rzecz, tylko najmniejsza porcja. Światło też przychodzi w porcjach i nie da się dostać połowy jednej z nich. Taka porcja światła nazywa się foton.',
     'It is not the smallest thing, but the smallest portion. Light comes in portions too, and you cannot get half of one. Such a portion of light is called a photon.']
  ],
  fala: [
    ['To naprawdę zmierzono', 'This has actually been measured',
     'Oczywiście nie w lesie, tylko w laboratorium. Elektrony wysyłane pojedynczo układają się w paski, kropka po kropce. W 2026 roku naukowcy z Wiednia pokazali to samo na grudkach metalu złożonych z ponad siedmiu tysięcy atomów.',
     'In a laboratory, of course, not in a forest. Electrons sent one at a time build up the stripes dot by dot. In 2026 scientists in Vienna showed the same with clumps of metal made of more than seven thousand atoms.'],
    ['Czy śnieżka też jest falą?', 'Is a snowball a wave too?',
     'Też, tylko długość jej fali jest ponad miliard miliardów razy mniejsza od protonu. Do tego bez przerwy trafiają w nią światło i powietrze, więc jej droga ciągle się gdzieś zapisuje. Dlatego śnieżka leci jak śnieżka.',
     'It is, but its wavelength is more than a billion billion times smaller than a proton. On top of that, light and air keep hitting it, so its path is always recorded somewhere. That is why a snowball flies like a snowball.'],
    ['Czy zmienia to Twoja świadomość?', 'Is it your mind that changes it?',
     'Nie. Nikt nie musi patrzeć. Wystarczy, że informacja o drodze gdziekolwiek się zapisze, choćby w jednym rozproszonym fotonie. Gdyby brzeg był dużo dalej, dwie plamy zlałyby się w jedną szeroką, ale pasków i tak by nie było.',
     'No. Nobody has to be looking. It is enough that information about the path is recorded anywhere, even in a single scattered photon. If the shore were much farther away, the two patches would merge into one wide one, but there would still be no stripes.']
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

const ROZDZIALY = [['Iskra', 'Spark'], ['Płatek', 'Snowflake'], ['Ziarno', 'Seed'], ['Neutrina', 'Neutrinos'], ['Planety', 'Planets'], ['Galaktyka', 'Galaxy'], ['Rakieta', 'Rocket'], ['Wszechświat', 'Universe'], ['Ciemność', 'Darkness'], ['Grawitacja', 'Gravity'], ['Czarna dziura', 'Black hole'], ['Atom', 'Atom'], ['Fala', 'Wave'], ['Słonecznik', 'Sunflower'], ['Drzewo', 'Tree']];
