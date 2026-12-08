/*
 * Fragenkatalog aus „Fragenkatalog_Test1.docx“.
 * Jede Quelleinheit ist genau einmal enthalten; alle 29 Fragen sind gleichwertig.
 */
const QUESTIONS = [
  {
    id: "zentrum-merkmale",
    type: "multiText",
    prompt: "Nenne drei Merkmale eines Zentrums.",
    inputCount: 3,
    accepted: [
      ["viele Arbeitsplätze", "viele Jobs", "viele Arbeitsmöglichkeiten", "großes Arbeitsplatzangebot", "hohes Arbeitsplatzangebot"],
      ["gute Infrastruktur", "gut ausgebaute Infrastruktur", "gute Versorgung"],
      ["gute öffentliche Verkehrsmittel", "guter öffentlicher Verkehr", "gute Öffis", "Busse und Bahnen", "öffentliche Verkehrsverbindungen", "gute Verkehrsanbindung"],
      ["viele Güter und Dienstleistungen", "großes Angebot an Gütern und Dienstleistungen", "viele Dienstleistungen und Güter", "viele Geschäfte und Dienstleistungen"],
      ["wenig Grünfläche", "wenige Grünflächen", "kaum Grünflächen"]
    ],
    rejected: ["geringe Bevölkerungsdichte", "dünn besiedelt", "schlechte Infrastruktur", "wenig Verkehr", "viel Grünfläche", "hohe Abwanderung"],
    solution: "Drei davon: viele Arbeitsplätze; gute Infrastruktur; gute öffentliche Verkehrsmittel; viele Güter und Dienstleistungen; wenig Grünfläche."
  },
  {
    id: "peripherie-merkmale",
    type: "multiText",
    prompt: "Nenne drei Merkmale einer Peripherie.",
    inputCount: 3,
    accepted: [
      ["geringe Bevölkerungsdichte", "wenig Bevölkerung", "wenige Einwohner", "dünn besiedelt", "wenig besiedelt"],
      ["schlechte Infrastruktur", "schwach ausgebaute Infrastruktur", "mangelhafte Infrastruktur"],
      ["wenig Verkehr", "geringes Verkehrsaufkommen", "kaum Verkehr"],
      ["viel Grünfläche", "viele Grünflächen", "viel Natur", "viel Landschaft"],
      ["hohe Abwanderung", "viele Menschen wandern ab", "starke Abwanderung"]
    ],
    rejected: ["viele Arbeitsplätze", "viele Jobs", "gute Infrastruktur", "gute öffentliche Verkehrsmittel", "viele Güter und Dienstleistungen", "wenig Grünfläche"],
    solution: "Drei davon: geringe Bevölkerungsdichte; schlechte Infrastruktur; wenig Verkehr; viel Grünfläche; hohe Abwanderung."
  },
  {
    id: "ballungsraum",
    type: "text",
    prompt: "Wie nennt man ein dicht besiedeltes Gebiet mit guter Infrastruktur?",
    accepted: ["Ballungsraum", "Ballungsgebiet", "Verdichtungsraum"],
    rejected: ["Peripherie", "ländlicher Raum"]
  },
  {
    id: "kulturtourismus",
    type: "mc",
    prompt: "Wie nennt man Urlaub, bei dem man Altstädte und Museen besichtigt?",
    options: ["Sommertourismus", "Wintertourismus", "Wellnesstourismus", "Kulturtourismus"],
    correct: "Kulturtourismus"
  },
  {
    id: "pendeln-luecken",
    type: "fill",
    prompt: "Vervollständige den Satz.",
    sentence: ["Pendlerinnen und Pendler fahren regelmäßig von ihrem ", " zu ihrem ", " oder ihrer Schule in einen anderen Ort."],
    blanks: [
      ["Wohnort", "Wohnsitz", "Zuhause", "Wohnung"],
      ["Arbeitsplatz", "Arbeitsort", "Arbeit", "Arbeitsstelle", "Job"]
    ],
    solution: "Wohnort – Arbeitsplatz"
  },
  {
    id: "hauptstadt-oesterreich",
    type: "text",
    prompt: "Wie heißt die Hauptstadt von Österreich?",
    accepted: ["Wien", "Bundeshauptstadt Wien", "die Hauptstadt ist Wien"],
    rejected: ["Graz", "Salzburg", "Linz", "Innsbruck"]
  },
  {
    id: "bezirke-wien",
    type: "mc",
    prompt: "Wie viele Bezirke hat Wien?",
    options: ["15", "20", "23"],
    correct: "23"
  },
  {
    id: "fluss-wien",
    type: "text",
    prompt: "Welcher Fluss fließt durch Wien?",
    accepted: ["Donau", "die Donau", "Donaufluss"],
    rejected: ["Inn", "Mur", "Drau", "Salzach"]
  },
  {
    id: "bundeslaender-anzahl",
    type: "text",
    prompt: "Wie viele Bundesländer hat Österreich?",
    accepted: ["neun", "9"]
  },
  {
    id: "bundeslaender-alle",
    type: "multiText",
    prompt: "Nenne alle neun Bundesländer Österreichs.",
    inputCount: 9,
    accepted: [
      ["Burgenland"], ["Kärnten", "Kaernten"], ["Niederösterreich", "Niederoesterreich", "NÖ"],
      ["Oberösterreich", "Oberoesterreich", "OÖ"], ["Salzburg", "Salzburger Land"], ["Steiermark"],
      ["Tirol"], ["Vorarlberg"], ["Wien"]
    ],
    rejected: ["Eisenstadt", "Klagenfurt", "St. Pölten", "Linz", "Graz", "Innsbruck", "Bregenz"],
    solution: "Burgenland; Kärnten; Niederösterreich; Oberösterreich; Salzburg; Steiermark; Tirol; Vorarlberg; Wien."
  },
  {
    id: "landeshauptstaedte",
    type: "mapping",
    prompt: "Ergänze die dazugehörigen Landeshauptstädte.",
    pairs: [
      ["Burgenland", "Eisenstadt"], ["Kärnten", "Klagenfurt"], ["Niederösterreich", "St. Pölten"],
      ["Oberösterreich", "Linz"], ["Salzburg", "Salzburg"], ["Steiermark", "Graz"],
      ["Tirol", "Innsbruck"], ["Vorarlberg", "Bregenz"]
    ]
  },
  {
    id: "bundesland-kaernten",
    type: "text",
    eyebrow: "Welches Bundesland ist gemeint?",
    prompt: "Mein größter See ist der Wörthersee. Mit Tirol teile ich mir den Großglockner, und ich grenze an Italien und Slowenien.",
    accepted: ["Kärnten", "Kaernten", "das Bundesland Kärnten"],
    rejected: ["Tirol", "Steiermark", "Salzburg"]
  },
  {
    id: "bundesland-steiermark",
    type: "text",
    eyebrow: "Welches Bundesland ist gemeint?",
    prompt: "Ich bin das zweitgrößte Bundesland und werde „Grünes Herz Österreichs“ genannt. Durch meine Landeshauptstadt fließt die Mur, mein höchster Berg ist der Dachstein.",
    accepted: ["Steiermark", "die Steiermark", "das Bundesland Steiermark"],
    rejected: ["Kärnten", "Tirol", "Salzburg"]
  },
  {
    id: "bundesland-wien",
    type: "text",
    eyebrow: "Welches Bundesland ist gemeint?",
    prompt: "Ich bin Bundesland und Bundeshauptstadt zugleich, das Zentrum Österreichs mit rund zwei Millionen Einwohnern. Bei mir stehen der Stephansdom und Schloss Schönbrunn.",
    accepted: ["Wien", "das Bundesland Wien", "Bundeshauptstadt Wien"],
    rejected: ["Niederösterreich", "Burgenland", "Salzburg"]
  },
  {
    id: "einwohner-oesterreich",
    type: "mc",
    prompt: "Wie viele Einwohner hat Österreich ungefähr?",
    options: ["5 Millionen", "9 Millionen", "15 Millionen"],
    correct: "9 Millionen"
  },
  {
    id: "nachbarstaaten",
    type: "multiText",
    prompt: "Nenne zwei Nachbarstaaten/Nachbarländer Österreichs.",
    inputCount: 2,
    accepted: [
      ["Deutschland", "Bundesrepublik Deutschland"], ["Tschechien", "Tschechische Republik"], ["Slowakei", "Slowakische Republik"], ["Ungarn"],
      ["Slowenien"], ["Italien"], ["Schweiz", "die Schweiz"], ["Liechtenstein"]
    ],
    rejected: ["Frankreich", "Kroatien", "Polen", "Rumänien", "Österreich"],
    solution: "Zwei davon: Deutschland; Tschechien; Slowakei; Ungarn; Slowenien; Italien; Schweiz; Liechtenstein."
  },
  {
    id: "hoechster-berg",
    type: "text",
    prompt: "Wie heißt der höchste Berg Österreichs?",
    accepted: ["Großglockner", "Grossglockner", "der Großglockner", "Österreichs höchster Berg ist der Großglockner"],
    rejected: ["Dachstein", "Kitzsteinhorn", "Wildspitze"]
  },
  {
    id: "groesster-gletscher",
    type: "text",
    prompt: "Wie heißt der größte Gletscher in Österreich?",
    accepted: ["Pasterze", "die Pasterze", "Pasterzengletscher", "der größte Gletscher ist die Pasterze"],
    rejected: ["Großglockner", "Dachstein", "Aletschgletscher"]
  },
  {
    id: "gletscher-bedroht",
    type: "criteriaText",
    prompt: "Warum sind die Gletscher in den Österreichischen Alpen bedroht?",
    criteria: [
      { label: "Klimawandel oder Erwärmung", accepted: ["Klimawandel", "Klimaerwärmung", "Erderwärmung", "globale Erwärmung", "Temperaturen steigen", "steigende Temperaturen", "es wird wärmer", "immer wärmer", "Erwärmung"] }
    ],
    rejected: ["Temperaturen sinken", "es wird kälter", "Abkühlung", "nicht der Klimawandel", "kein Klimawandel"],
    solution: "Wegen des Klimawandels, weil die Temperaturen steigen."
  },
  {
    id: "richtig-falsch",
    type: "tf",
    prompt: "Richtig oder falsch?",
    statements: [
      ["Österreich hat neun Nachbarstaaten", "Falsch"],
      ["Die Inn fließt durch Linz", "Falsch"],
      ["Salzburg ist die Hauptstadt von Salzburg", "Richtig"],
      ["Der Dachstein befindet sich in Kärnten", "Falsch"],
      ["Kärnten liegt im Süden von Österreich", "Richtig"],
      ["Graz ist die Hauptstadt von der Steiermark", "Richtig"]
    ]
  },
  {
    id: "stadt-fluss",
    type: "mapping",
    prompt: "Ordne zu, welche Stadt an welchem Fluss liegt.",
    hint: "Wähle zu jedem Fluss die passende Stadt.",
    pairs: [["Inn", "Innsbruck"], ["Salzach", "Salzburg"], ["Mur", "Graz"], ["Drau", "Villach"], ["Enns", "Steyr"]]
  },
  {
    id: "groesster-see",
    type: "fill",
    prompt: "Wie heißt der größte See Österreichs, und in welchem Bundesland liegt er?",
    sentence: ["Der größte See heißt ", " und liegt im Bundesland ", "."],
    blanks: [["Neusiedler See", "Neusiedlersee", "der Neusiedler See"], ["Burgenland", "im Burgenland"]],
    solution: "Neusiedler See – Burgenland"
  },
  {
    id: "see-klagenfurt",
    type: "mc",
    prompt: "An welchem See liegt die Kärntner Landeshauptstadt Klagenfurt?",
    options: ["Millstätter See", "Wörthersee", "Attersee"],
    correct: "Wörthersee"
  },
  {
    id: "fluss-graz",
    type: "text",
    prompt: "Welcher Fluss fließt durch Graz?",
    accepted: ["Mur", "die Mur", "Murfluss", "durch Graz fließt die Mur"],
    rejected: ["Donau", "Inn", "Drau", "Salzach"]
  },
  {
    id: "sehenswuerdigkeit-wien",
    type: "mc",
    prompt: "Welche Sehenswürdigkeit liegt in Wien?",
    options: ["Schloss Schönbrunn", "Schloss Eggenberg", "Schloss Mirabell"],
    correct: "Schloss Schönbrunn"
  },
  {
    id: "sehenswuerdigkeit-tirol",
    type: "mc",
    prompt: "Welche Sehenswürdigkeit liegt in Tirol?",
    options: ["Stephansdom", "Goldenes Dachl", "Doppelwendeltreppe"],
    correct: "Goldenes Dachl"
  },
  {
    id: "mozart-geburtsstadt",
    type: "text",
    prompt: "In welcher Stadt wurde Wolfgang Amadeus Mozart geboren?",
    accepted: ["Salzburg", "Stadt Salzburg", "Mozart wurde in Salzburg geboren"],
    rejected: ["Wien", "Graz", "Innsbruck"]
  },
  {
    id: "groesste-grosslandschaft",
    type: "text",
    prompt: "Welche Großlandschaft hat die größte Fläche in Österreich?",
    accepted: ["Alpen", "die Alpen", "Alpengebiet", "österreichische Alpen", "die größte Großlandschaft sind die Alpen"],
    rejected: ["Alpenvorland", "Wiener Becken", "Granit- und Gneishochland"]
  },
  {
    id: "grosslandschaften-karte",
    type: "map",
    prompt: "Beschrifte die fünf Großlandschaften.",
    hint: "Ordne jeder Zahl auf der Karte die richtige Großlandschaft zu.",
    image: "assets/grosslandschaften-original.jpg",
    pairs: [
      ["1", "Alpen"],
      ["2", "Alpenvorland"],
      ["3", "Granit- und Gneishochland"],
      ["4", "Wiener Becken"],
      ["5", "Vorland im Osten/Südosten"]
    ]
  }
];

window.QUESTIONS = QUESTIONS;
