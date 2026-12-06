// Word data: Helen Doron English, World of Wonders, Workbook 3, Lessons 1–8.
// Vocab planet word: [english, polish, emoji, spokenAs?]
// Words with an identical Polish string accept each other as answers (e.g. quick/fast = "szybki").
// Grammar planet item: [question with ___, answer, [choices]?]
window.BOOK = {
  title: "World of Wonders 3",
  lessons: {
    1: "Big, bigger, biggest", 2: "Toys and time", 3: "My happy place", 4: "Animal friends",
    5: "Crabs and bodies", 6: "Food and sounds", 7: "Cooking and family", 8: "Yummy food"
  },
  planets: [
    // ---------- LESSON 1 ----------
    { id: "1a", lesson: 1, kind: "vocab", name: "Big & Small", color: "#ff8a5b", words: [
      ["hot", "gorący", "🔥"], ["cold", "zimny", "🧊"], ["good", "dobry", "👍"], ["bad", "zły", "👎"],
      ["big", "duży", "🐘"], ["small", "mały", "🐜"], ["strong", "silny", "💪"], ["quick", "szybki", "🐆"],
      ["fast", "szybki", "🏎️"], ["slow", "wolny", "🐌"], ["clean", "czysty", "🧼"], ["happy", "szczęśliwy", "😀"],
      ["sad", "smutny", "😢"], ["short", "krótki", "🩳"], ["tall", "wysoki", "🦒"]
    ]},
    { id: "1b", lesson: 1, kind: "vocab", name: "Sounds AY & V", color: "#ffc94a", words: [
      ["ray", "promień", "☀️"], ["hay", "siano", "🌾"], ["to pay", "płacić", "💶"], ["to play", "grać, bawić się", "🎮"],
      ["day", "dzień", "📅"], ["tray", "taca", ""], ["van", "furgonetka", "🚐"], ["to give", "dawać", "🎁"],
      ["to live", "mieszkać, żyć", ""], ["to drive", "prowadzić (auto)", "🚗"], ["to love", "kochać", "❤️"],
      ["village", "wieś", "🏘️"], ["villa", "willa", "🏡"], ["gloves", "rękawiczki", "🧤"], ["vest", "kamizelka", "🦺"],
      ["sieve", "sitko", ""], ["volcano", "wulkan", "🌋"], ["vat", "kadź", "🛢️"]
    ]},
    { id: "1c", lesson: 1, kind: "grammar", name: "Bigger & Biggest", color: "#ff6f59",
      rule: "Porównujemy: big → bigger (większy) → the biggest (największy).\nKrótkie słowo + er / est. Uwaga: big → bigger (podwójne g), happy → happier (y → i).\nWyjątki: good → better → best, bad → worse → worst.",
      items: [
        ["big → bigger → ___", "biggest", ["biggest", "bigest", "bigger"]],
        ["hot → ___ → hottest", "hotter", ["hotter", "hoter", "hottest"]],
        ["good → ___ → best", "better", ["better", "gooder", "best"]],
        ["bad → worse → ___", "worst", ["worst", "baddest", "worse"]],
        ["happy → ___ → happiest", "happier", ["happier", "happyer", "happiest"]],
        ["sad → sadder → ___", "saddest", ["saddest", "sadest", "sadder"]],
        ["tall → ___ → tallest", "taller", ["taller", "tallier", "tallest"]],
        ["slow → slower → ___", "slowest", ["slowest", "slowwest", "slower"]],
        ["clean → ___ → cleanest", "cleaner", ["cleaner", "cleanner", "cleanest"]],
        ["strong → stronger → ___", "strongest", ["strongest", "strongger", "stronger"]],
        ["small → ___ → smallest", "smaller", ["smaller", "smaler", "smallest"]],
        ["cold → colder → ___", "coldest", ["coldest", "coldder", "colder"]],
        ["An elephant is ___ than a mouse. (big)", "bigger", ["bigger", "biggest", "more big"]],
        ["Summer is ___ than winter. (hot)", "hotter", ["hotter", "hottest", "hoter"]],
        ["The snail is the ___ animal in the race. (slow)", "slowest", ["slowest", "slower", "slow"]],
        ["My drawing is ___ than yours! (good)", "better", ["better", "gooder", "best"]],
        ["A giraffe is ___ than a horse. (tall)", "taller", ["taller", "tallest", "more tall"]],
        ["This is the ___ day of my life! (happy)", "happiest", ["happiest", "happyest", "happier"]]
      ]},
    // ---------- LESSON 2 ----------
    { id: "2a", lesson: 2, kind: "vocab", name: "Sounds OY & L", color: "#7ad3ff", words: [
      ["boy", "chłopiec", "👦"], ["toy", "zabawka", "🧸"], ["coy", "nieśmiały, wstydliwy", "🙈"], ["oil", "olej", "🫒"],
      ["to boil", "gotować (się), wrzeć", "♨️"], ["soil", "gleba, ziemia", "🪴"], ["to toil", "harować", "⛏️"],
      ["toilet", "toaleta", "🚽"], ["oyster", "ostryga", "🦪"], ["royal", "królewski", "👑"], ["ill", "chory", "🤒"],
      ["lamb", "jagnię, baranek", "🐑"], ["lollipop", "lizak", "🍭"], ["to clap", "klaskać", "👏"], ["class", "klasa", "🏫"]
    ]},
    { id: "2b", lesson: 2, kind: "vocab", name: "How often?", color: "#b38bff", words: [
      ["always", "zawsze", "💯"], ["usually", "zazwyczaj", ""], ["often", "często", ""], ["sometimes", "czasami", ""],
      ["rarely", "rzadko", ""], ["seldom", "rzadko", ""], ["never", "nigdy", "🚫"], ["every day", "codziennie", "📆"],
      ["every morning", "każdego ranka", "🌅"], ["every night", "każdej nocy", "🌙"], ["once a week", "raz w tygodniu", "1️⃣"]
    ]},
    { id: "2c", lesson: 2, kind: "grammar", name: "He goes, she tries", color: "#8f6bff",
      rule: "He / she / it → czasownik + s: she plays, he walks.\nPo -sh, -ch, -o dodaj -es: brushes, catches, goes, does.\nSpółgłoska + y → ies: try → tries, fly → flies. Ale: play → plays.\nJak często? always 100% → usually → often → sometimes → rarely / seldom → never 0%.",
      items: [
        ["She ___ to school. (go)", "goes", ["goes", "gos", "go"]],
        ["He ___ his teeth every morning. (brush)", "brushes", ["brushes", "brushs", "brush"]],
        ["The dog ___ the ball. (catch)", "catches", ["catches", "catchs", "catch"]],
        ["Our teacher ___ English. (teach)", "teaches", ["teaches", "teachs", "teach"]],
        ["Emma ___ her homework. (do)", "does", ["does", "dos", "do"]],
        ["He seldom ___ to finish the quiz. (try)", "tries", ["tries", "trys", "try"]],
        ["Mum ___ her bag to the car. (carry)", "carries", ["carries", "carrys", "carry"]],
        ["The bird ___ in the sky. (fly)", "flies", ["flies", "flys", "fly"]],
        ["The dog always ___ with the ball. (play)", "plays", ["plays", "plaies", "play"]],
        ["Alex ___ home. (walk)", "walks", ["walks", "walkes", "walk"]],
        ["Emma ___ in her notebook. (write)", "writes", ["writes", "writs", "write"]],
        ["She ___ the villa every Monday. (visit)", "visits", ["visits", "visites", "visit"]],
        ["Dad sometimes ___ potatoes. (fry)", "fries", ["fries", "frys", "fry"]],
        ["Alex usually ___ soup. (eat)", "eats", ["eats", "eates", "eat"]],
        ["100% of the time = ___", "always", ["always", "often", "never"]],
        ["0% of the time = ___", "never", ["never", "seldom", "always"]],
        ["Almost never = rarely or ___", "seldom", ["seldom", "usually", "often"]]
      ]},
    // ---------- LESSON 3 ----------
    { id: "3a", lesson: 3, kind: "vocab", name: "Sounds K & Z", color: "#5be3a8", words: [
      ["to kiss", "całować", "💋"], ["kangaroo", "kangur", "🦘"], ["key", "klucz", "🔑"], ["kennel", "buda (dla psa)", "🐕"],
      ["kite", "latawiec", "🪁"], ["track", "bieżnia, tor", "🏟️"], ["back", "plecy", ""], ["koala", "koala", "🐨"],
      ["sack", "worek", ""], ["duck", "kaczka", "🦆"], ["luck", "szczęście (fart)", "🍀"], ["park", "park", "🌳"],
      ["to zip", "zapinać (na zamek)", ""], ["zipper", "zamek błyskawiczny", ""], ["zebra", "zebra", "🦓"],
      ["zig-zag", "zygzak", "⚡"], ["zero", "zero", "0️⃣"], ["to zoom in", "przybliżać", "🔍"]
    ]},
    { id: "3b", lesson: 3, kind: "vocab", name: "My Happy Place", color: "#ff9ed2", words: [
      ["to drift", "dryfować, unosić się", ""], ["to shine", "świecić", "✨"], ["to sail", "żeglować", "⛵"],
      ["to ride", "jeździć (rowerem, konno)", "🚲"], ["mind", "umysł", "🧠"], ["forest", "las", "🌲"], ["valley", "dolina", "🏞️"],
      ["cloud", "chmura", "☁️"], ["carriage", "wagon (kolejowy)", "🚃"], ["game", "gra", "🎲"],
      ["in front of", "przed (czymś)", ""], ["behind", "za (czymś)", ""], ["next to", "obok", ""],
      ["between", "między", ""], ["under", "pod", ""]
    ]},
    { id: "3c", lesson: 3, kind: "grammar", name: "Do you? Does she?", color: "#ff5fa2",
      rule: "Pytanie: Do + I / you / we / they. Does + he / she / it.\nPo Does czasownik bez -s: Does she run? (nie: runs)\nKrótka odpowiedź: Yes, I do. / No, I don't. Yes, she does. / No, she doesn't.",
      items: [
        ["___ you like pizza?", "Do", ["Do", "Does"]],
        ["___ she watch TV?", "Does", ["Does", "Do"]],
        ["___ they go to school on Sunday?", "Do", ["Do", "Does"]],
        ["___ it run?", "Does", ["Does", "Do"]],
        ["___ Alex like art?", "Does", ["Does", "Do"]],
        ["___ we have homework?", "Do", ["Do", "Does"]],
        ["___ your mum drive a car?", "Does", ["Does", "Do"]],
        ["Does she run? Yes, she ___.", "does", ["does", "do", "runs"]],
        ["Do you know his name? Yes, I ___.", "do", ["do", "does", "know"]],
        ["Does he like soup? No, he ___.", "doesn't", ["doesn't", "don't", "isn't"]],
        ["Do they play football? No, they ___.", "don't", ["don't", "doesn't", "aren't"]],
        ["Does it fly? No, it ___.", "doesn't", ["doesn't", "don't", "not"]],
        ["Does she go to class at 8? Yes, she ___.", "does", ["does", "do", "goes"]]
      ]},
    // ---------- LESSON 4 ----------
    { id: "4a", lesson: 4, kind: "vocab", name: "Animal Friends", color: "#ffb25b", words: [
      ["eucalyptus tree", "eukaliptus", "🌿"], ["television", "telewizor", "📺"], ["pond", "staw", "🪷"], ["yak", "jak", "🐃"],
      ["bunny", "króliczek", "🐰"], ["pet", "zwierzę domowe", "🐾"], ["second", "drugi", "2️⃣"], ["third", "trzeci", "3️⃣"],
      ["fourth", "czwarty", "4️⃣"], ["fifth", "piąty", "5️⃣"], ["kilometres", "kilometry", "🛣️"]
    ]},
    { id: "4b", lesson: 4, kind: "grammar", name: "I am eating now", color: "#ff8f3d",
      rule: "Co się dzieje TERAZ: am / is / are + czasownik + ing.\nI am eating. She is playing. They are running.\nUwaga: run → running (podwójne n), ride → riding (bez e).\nCodziennie (every day) → she plays. Teraz (now) → she is playing.",
      items: [
        ["I ___ eating now.", "am", ["am", "is", "are"]],
        ["She ___ playing now.", "is", ["is", "am", "are"]],
        ["They ___ running to school.", "are", ["are", "is", "am"]],
        ["We ___ learning English.", "are", ["are", "is", "am"]],
        ["He ___ reading a book.", "is", ["is", "are", "am"]],
        ["The cat is ___ on the bed. (sleep)", "sleeping", ["sleeping", "sleepping", "sleep"]],
        ["Anna is ___ tea. (drink)", "drinking", ["drinking", "drinkking", "drinks"]],
        ["Jack's sister is ___ home. (run)", "running", ["running", "runing", "runs"]],
        ["Emma is ___ on the bus. (ride)", "riding", ["riding", "rideing", "ridding"]],
        ["Jack is ___ to music. (listen)", "listening", ["listening", "listenning", "listen"]],
        ["They are ___ under the tree. (talk)", "talking", ["talking", "talkking", "talks"]],
        ["She ___ football every day. (play)", "plays", ["plays", "is playing", "play"]],
        ["Look! She ___ football now. (play)", "is playing", ["is playing", "plays", "playing"]]
      ]},
    // ---------- LESSON 5 ----------
    { id: "5a", lesson: 5, kind: "vocab", name: "Hermit Crabs", color: "#ff6b6b", words: [
      ["crab", "krab", "🦀"], ["shell", "muszla", "🐚"], ["abdomen", "odwłok, brzuch", ""], ["to protect", "chronić", "🛡️"],
      ["to change", "zmieniać", "🔄"], ["to grow", "rosnąć", "🌱"], ["to shed", "zrzucać", ""], ["to wait", "czekać", "⏳"],
      ["to line up", "ustawiać się w rzędzie", ""], ["order", "kolejność", ""], ["ahead of", "na przedzie, przed (w kolejce)", ""],
      ["tough", "twardy, wytrzymały", ""], ["size", "rozmiar", "📏"], ["large", "duży", ""], ["just the right size", "w sam raz", "👌"]
    ]},
    { id: "5b", lesson: 5, kind: "vocab", name: "My Body", color: "#ffa38a", words: [
      ["head", "głowa", "🙂"], ["neck", "szyja", ""], ["shoulders", "barki", ""], ["arms", "ramiona, ręce", "💪"],
      ["hands", "dłonie", "🙌"], ["finger", "palec (u ręki)", "☝️"], ["nail", "paznokieć", "💅"], ["elbow", "łokieć", ""],
      ["chest", "klatka piersiowa", ""], ["hips", "biodra", ""], ["legs", "nogi", "🦵"], ["knees", "kolana", ""],
      ["feet", "stopy", "🦶"], ["toes", "palce u stóp", ""], ["jaw", "szczęka", ""]
    ]},
    { id: "5c", lesson: 5, kind: "vocab", name: "Sound OO", color: "#d9a066", words: [
      ["book", "książka", "📖"], ["foot", "stopa", "🦶"], ["cook", "kucharz, gotować", "🧑‍🍳"], ["wood", "drewno", "🪵"],
      ["hook", "hak", "🪝"], ["hood", "kaptur", ""]
    ]},
    // ---------- LESSON 6 ----------
    { id: "6a", lesson: 6, kind: "vocab", name: "Fruit & Veg", color: "#7ddc5b", words: [
      ["apple", "jabłko", "🍎"], ["pear", "gruszka", "🍐"], ["banana", "banan", "🍌"], ["orange", "pomarańcza", "🍊"],
      ["lemon", "cytryna", "🍋"], ["mango", "mango", "🥭"], ["grapes", "winogrona", "🍇"], ["pineapple", "ananas", "🍍"],
      ["watermelon", "arbuz", "🍉"], ["carrot", "marchewka", "🥕"], ["potato", "ziemniak", "🥔"], ["tomato", "pomidor", "🍅"],
      ["cucumber", "ogórek", "🥒"], ["onion", "cebula", "🧅"], ["lettuce", "sałata", "🥬"], ["cabbage", "kapusta", ""],
      ["corn", "kukurydza", "🌽"]
    ]},
    { id: "6b", lesson: 6, kind: "vocab", name: "Drinks & More", color: "#5bc8dc", words: [
      ["water", "woda", "💧"], ["juice", "sok", "🧃"], ["tea", "herbata", "🍵"], ["coffee", "kawa", "☕"],
      ["lemonade", "lemoniada", ""], ["hot chocolate", "gorąca czekolada", ""], ["soy milk", "mleko sojowe", "🥛"],
      ["vegetable shake", "koktajl warzywny", ""], ["egg", "jajko", "🥚"], ["umbrella", "parasol", "☂️"],
      ["octopus", "ośmiornica", "🐙"], ["bee", "pszczoła", "🐝"], ["wolf", "wilk", "🐺"], ["ear", "ucho", "👂"], ["eye", "oko", "👁️"]
    ]},
    { id: "6c", lesson: 6, kind: "vocab", name: "Sounds SH & CH", color: "#4f9dff", words: [
      ["ship", "statek", "🚢"], ["sheep", "owca", "🐏"], ["shelf", "półka", ""], ["shark", "rekin", "🦈"],
      ["shampoo", "szampon", "🧴"], ["fish", "ryba", "🐟"], ["shoe", "but", "👞"], ["child", "dziecko", "🧒"],
      ["teacher", "nauczyciel", "🧑‍🏫"], ["to catch", "łapać", ""], ["watch", "zegarek", "⌚"], ["chin", "podbródek", ""],
      ["cheek", "policzek", ""], ["chick", "kurczątko", "🐥"], ["chimpanzee", "szympans", "🐒"]
    ]},
    { id: "6d", lesson: 6, kind: "grammar", name: "A, An, Some", color: "#3b7dff",
      rule: "a + spółgłoska: a cat, a boy, a yak.\nan + samogłoska (a, e, i, o, u): an apple, an eye, an umbrella.\nsome + liczba mnoga: some cats, some trees.\nNapoje i rzeczy, których nie liczymy: some juice, some water (nie: a juice).",
      items: [
        ["___ apple", "an", ["a", "an", "some"]], ["___ cat", "a", ["a", "an", "some"]],
        ["___ cats", "some", ["a", "an", "some"]], ["___ umbrella", "an", ["a", "an", "some"]],
        ["___ boy", "a", ["a", "an", "some"]], ["___ eye", "an", ["a", "an", "some"]],
        ["___ trees", "some", ["a", "an", "some"]], ["___ orange", "an", ["a", "an", "some"]],
        ["___ yak", "a", ["a", "an", "some"]], ["___ egg", "an", ["a", "an", "some"]],
        ["___ grapes", "some", ["a", "an", "some"]], ["___ octopus", "an", ["a", "an", "some"]],
        ["___ juice", "some", ["a", "an", "some"]], ["___ water", "some", ["a", "an", "some"]],
        ["___ kangaroo", "a", ["a", "an", "some"]], ["___ bees", "some", ["a", "an", "some"]]
      ]},
    // ---------- LESSON 7 ----------
    { id: "7a", lesson: 7, kind: "vocab", name: "When I Eat Well", color: "#ffd166", words: [
      ["hungry", "głodny", "😋"], ["thirsty", "spragniony", ""], ["chef", "szef kuchni", "👨‍🍳"], ["cuisine", "kuchnia (potrawy)", ""],
      ["to chop", "siekać", "🔪"], ["to grate", "trzeć na tarce", ""], ["to simmer", "gotować na wolnym ogniu", "🍲"],
      ["casserole", "zapiekanka", ""], ["noodles", "makaron", "🍜"], ["fruit shake", "koktajl owocowy", "🥤"],
      ["dessert", "deser", "🍨"], ["supper", "kolacja", "🍽️"], ["cape", "peleryna", "🦸"]
    ]},
    { id: "7b", lesson: 7, kind: "vocab", name: "Sounds OU & OW", color: "#c3e88d", words: [
      ["house", "dom", "🏠"], ["mouse", "mysz", "🐭"], ["fountain", "fontanna", "⛲"], ["mountain", "góra", "⛰️"],
      ["to count", "liczyć", "🔢"], ["out", "na zewnątrz", ""], ["cow", "krowa", "🐄"], ["town", "miasto", "🏙️"],
      ["down", "w dół", "⬇️"], ["to allow", "pozwalać", ""], ["bow", "ukłon, kłaniać się", "🙇", "bough"],
      ["row", "kłótnia", "", "rau"]
    ]},
    { id: "7c", lesson: 7, kind: "vocab", name: "My Family", color: "#f78fb3", words: [
      ["mother", "mama", "👩"], ["father", "tata", "👨"], ["brother", "brat", ""], ["sister", "siostra", ""],
      ["grandmother", "babcia", "👵"], ["grandfather", "dziadek", "👴"], ["son", "syn", ""], ["daughter", "córka", ""]
    ]},
    { id: "7d", lesson: 7, kind: "grammar", name: "There is, there are", color: "#e86fa0",
      rule: "Jedna rzecz: There is a cow. Więcej: There are cows.\nPrzeczenie: is → isn't, are → aren't, can → can't.\nThe cow isn't on the mountain. There aren't any mice.",
      items: [
        ["___ a fountain on the mountain.", "There is", ["There is", "There are"]],
        ["___ cows in the town.", "There are", ["There are", "There is"]],
        ["___ a mouse in the house.", "There is", ["There is", "There are"]],
        ["___ two fountains in the park.", "There are", ["There are", "There is"]],
        ["___ some apples in my bag.", "There are", ["There are", "There is"]],
        ["___ an egg on the table.", "There is", ["There is", "There are"]],
        ["The cow ___ on the mountain. (not)", "isn't", ["isn't", "aren't", "can't"]],
        ["The trees ___ big. (not)", "aren't", ["aren't", "isn't", "don't"]],
        ["We ___ bow to the queen. (not can)", "can't", ["can't", "isn't", "aren't"]],
        ["There ___ a cow in the house. (not)", "isn't", ["isn't", "aren't", "not"]],
        ["The mice ___ in the house. (not)", "aren't", ["aren't", "isn't", "can't"]],
        ["The mouse ___ in the town. (not)", "isn't", ["isn't", "aren't", "don't"]]
      ]},
    // ---------- LESSON 8 ----------
    { id: "8a", lesson: 8, kind: "vocab", name: "Yummy Food", color: "#ff9f43", words: [
      ["bread", "chleb", "🍞"], ["sandwich", "kanapka", "🥪"], ["soup", "zupa", "🥣"], ["salad", "sałatka", "🥗"],
      ["rice", "ryż", "🍚"], ["pasta", "makaron", "🍝"], ["beans", "fasola", "🫘"], ["tofu", "tofu", ""],
      ["pizza", "pizza", "🍕"], ["pie", "placek, tarta", "🥧"], ["cake", "ciasto", "🍰"], ["biscuit", "ciastko, herbatnik", "🍪"],
      ["sweets", "cukierki", "🍬"], ["chocolate", "czekolada", "🍫"], ["ice cream", "lody", "🍦"], ["sorbet", "sorbet", "🍧"],
      ["jam", "dżem", "🍓"], ["honey", "miód", "🍯"], ["chips", "frytki", "🍟"], ["crisps", "chipsy", ""]
    ]},
    { id: "8b", lesson: 8, kind: "grammar", name: "Running & Riding", color: "#ff7a1a",
      rule: "Czasownik na -e: usuń e i dodaj ing. drive → driving, make → making.\nSpółgłoska + samogłoska + spółgłoska (run, sit, swim): podwój ostatnią literę. run → running.\nTa sama zasada co big → bigger, hot → hotter!\nReszta: po prostu + ing. eat → eating, read → reading.",
      items: [
        ["drive → ___", "driving", ["driving", "driveing", "drivving"]],
        ["make → ___", "making", ["making", "makeing", "makking"]],
        ["write → ___", "writing", ["writing", "writeing", "writting"]],
        ["bake → ___", "baking", ["baking", "bakeing", "bakking"]],
        ["arrive → ___", "arriving", ["arriving", "arriveing", "arrivving"]],
        ["run → ___", "running", ["running", "runing", "runeing"]],
        ["swim → ___", "swimming", ["swimming", "swiming", "swimeing"]],
        ["sit → ___", "sitting", ["sitting", "siting", "siteing"]],
        ["stop → ___", "stopping", ["stopping", "stoping", "stopeing"]],
        ["dig → ___", "digging", ["digging", "diging", "digeing"]],
        ["win → ___", "winning", ["winning", "wining", "wineing"]],
        ["chop → ___", "chopping", ["chopping", "choping", "chopeing"]],
        ["eat → ___", "eating", ["eating", "eatting", "eatin"]],
        ["read → ___", "reading", ["reading", "readding", "readeing"]],
        ["talk → ___", "talking", ["talking", "talkking", "talkeing"]],
        ["big → ___ (comparative)", "bigger", ["bigger", "biger", "biggest"]]
      ]}
  ]
};
