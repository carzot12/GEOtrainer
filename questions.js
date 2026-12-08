/*
 * Fragenkatalog aus „Fragenkatalog_Test1.docx“.
 * Jede Quelleinheit ist genau einmal enthalten; zusammen 29 Fragen / 65 Punkte.
 */
const QUESTIONS = [
  {
    id: "zentrum-merkmale",
    type: "multiText",
    prompt: "Nenne drei Merkmale eines Zentrums.",
    inputCount: 3,
    points: 3,
    accepted: [
      ["viele Arbeitsplätze", "viele Jobs", "hohes Arbeitsplatzangebot"],
      ["gute Infrastruktur"],
      ["gute öffentliche Verkehrsmittel", "guter öffentlicher Verkehr", "gute Öffis", "gute oeffentliche Verkehrsmittel"],
      ["viele Güter und Dienstleistungen", "großes Angebot an Gütern und Dienstleistungen", "viele Dienstleistungen und Güter"],
      ["wenig Grünfläche", "wenige Grünflächen", "wenig Gruenflaeche"]
    ],
    solution: "Drei davon: viele Arbeitsplätze; gute Infrastruktur; gute öffentliche Verkehrsmittel; viele Güter und Dienstleistungen; wenig Grünfläche."
  },
  {
    id: "peripherie-merkmale",
    type: "multiText",
    prompt: "Nenne drei Merkmale einer Peripherie.",
    inputCount: 3,
    points: 3,
    accepted: [
      ["geringe Bevölkerungsdichte", "wenig Bevölkerung", "wenige Einwohner"],
      ["schlechte Infrastruktur"],
      ["wenig Verkehr"],
      ["viel Grünfläche", "viele Grünflächen", "viel Gruenflaeche"],
      ["hohe Abwanderung", "viele Menschen wandern ab"]
    ],
    solution: "Drei davon: geringe Bevölkerungsdichte; schlechte Infrastruktur; wenig Verkehr; viel Grünfläche; hohe Abwanderung."
  },
  {
    id: "ballungsraum",
    type: "text",
    prompt: "Wie nennt man ein dicht besiedeltes Gebiet mit guter Infrastruktur?",
    points: 1,
    accepted: ["Ballungsraum"]
  },
  {
    id: "kulturtourismus",
    type: "mc",
    prompt: "Wie nennt man Urlaub, bei dem man Altstädte und Museen besichtigt?",
    points: 1,
    options: ["Sommertourismus", "Wintertourismus", "Wellnesstourismus", "Kulturtourismus"],
    correct: "Kulturtourismus"
  },
  {
    id: "pendeln-luecken",
    type: "fill",
    prompt: "Vervollständige den Satz.",
    sentence: ["Pendlerinnen und Pendler fahren regelmäßig von ihrem ", " zu ihrem ", " oder ihrer Schule in einen anderen Ort."],
    points: 2,
    blanks: [
      ["Wohnort", "Wohnsitz", "Zuhause"],
      ["Arbeitsplatz", "Arbeitsort", "Arbeit"]
    ],
    solution: "Wohnort – Arbeitsplatz"
  },
  {
    id: "hauptstadt-oesterreich",
    type: "text",
    prompt: "Wie heißt die Hauptstadt von Österreich?",
    points: 1,
    accepted: ["Wien"]
  },
  {
    id: "bezirke-wien",
    type: "mc",
    prompt: "Wie viele Bezirke hat Wien?",
    points: 1,
    options: ["15", "20", "23"],
    correct: "23"
  },
  {
    id: "fluss-wien",
    type: "text",
    prompt: "Welcher Fluss fließt durch Wien?",
    points: 1,
    accepted: ["Donau", "die Donau"]
  },
  {
    id: "bundeslaender-anzahl",
    type: "text",
    prompt: "Wie viele Bundesländer hat Österreich?",
    points: 1,
    accepted: ["neun", "9"]
  },
  {
    id: "bundeslaender-alle",
    type: "multiText",
    prompt: "Nenne alle neun Bundesländer.",
    inputCount: 9,
    points: 9,
    accepted: [
      ["Burgenland"], ["Kärnten", "Kaernten"], ["Niederösterreich", "Niederoesterreich"],
      ["Oberösterreich", "Oberoesterreich"], ["Salzburg"], ["Steiermark"],
      ["Tirol"], ["Vorarlberg"], ["Wien"]
    ],
    solution: "Burgenland; Kärnten; Niederösterreich; Oberösterreich; Salzburg; Steiermark; Tirol; Vorarlberg; Wien."
  },
  {
    id: "landeshauptstaedte",
    type: "mapping",
    prompt: "Ergänze die Landeshauptstädte.",
    points: 8,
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
    points: 1,
    accepted: ["Kärnten", "Kaernten"]
  },
  {
    id: "bundesland-steiermark",
    type: "text",
    eyebrow: "Welches Bundesland ist gemeint?",
    prompt: "Ich bin das zweitgrößte Bundesland und werde „Grünes Herz Österreichs“ genannt. Durch meine Landeshauptstadt fließt die Mur, mein höchster Berg ist der Dachstein.",
    points: 1,
    accepted: ["Steiermark"]
  },
  {
    id: "bundesland-wien",
    type: "text",
    eyebrow: "Welches Bundesland ist gemeint?",
    prompt: "Ich bin Bundesland und Bundeshauptstadt zugleich, das Zentrum Österreichs mit rund zwei Millionen Einwohnern. Bei mir stehen der Stephansdom und Schloss Schönbrunn.",
    points: 1,
    accepted: ["Wien"]
  },
  {
    id: "einwohner-oesterreich",
    type: "mc",
    prompt: "Wie viele Einwohner hat Österreich ungefähr?",
    points: 1,
    options: ["5 Millionen", "9 Millionen", "15 Millionen"],
    correct: "9 Millionen"
  },
  {
    id: "nachbarstaaten",
    type: "multiText",
    prompt: "Nenne zwei Nachbarstaaten/Nachbarländer Österreichs.",
    inputCount: 2,
    points: 2,
    accepted: [
      ["Deutschland"], ["Tschechien", "Tschechische Republik"], ["Slowakei"], ["Ungarn"],
      ["Slowenien"], ["Italien"], ["Schweiz", "die Schweiz"], ["Liechtenstein"]
    ],
    solution: "Zwei davon: Deutschland; Tschechien; Slowakei; Ungarn; Slowenien; Italien; Schweiz; Liechtenstein."
  },
  {
    id: "hoechster-berg",
    type: "text",
    prompt: "Wie heißt der höchste Berg Österreichs?",
    points: 1,
    accepted: ["Großglockner", "Grossglockner"]
  },
  {
    id: "groesster-gletscher",
    type: "text",
    prompt: "Wie heißt der größte Gletscher in Österreich?",
    points: 1,
    accepted: ["Pasterze", "die Pasterze"]
  },
  {
    id: "gletscher-bedroht",
    type: "criteriaText",
    prompt: "Warum sind die Gletscher in den Österreichischen Alpen bedroht?",
    points: 2,
    criteria: [
      { label: "Klimawandel", accepted: ["Klimawandel", "Klimaerwärmung", "Erderwärmung", "globale Erwärmung"] },
      { label: "steigende Temperaturen", accepted: ["Temperaturen steigen", "steigende Temperaturen", "es wird wärmer", "Erwärmung"] }
    ],
    solution: "Wegen des Klimawandels, weil die Temperaturen steigen."
  },
  {
    id: "richtig-falsch",
    type: "tf",
    prompt: "Richtig oder falsch?",
    points: 6,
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
    points: 5,
    pairs: [["Inn", "Innsbruck"], ["Salzach", "Salzburg"], ["Mur", "Graz"], ["Drau", "Villach"], ["Enns", "Steyr"]]
  },
  {
    id: "groesster-see",
    type: "fill",
    prompt: "Wie heißt der größte See Österreichs, und in welchem Bundesland liegt er?",
    sentence: ["Der größte See heißt ", " und liegt im Bundesland ", "."],
    points: 2,
    blanks: [["Neusiedler See", "Neusiedlersee"], ["Burgenland"]],
    solution: "Neusiedler See – Burgenland"
  },
  {
    id: "see-klagenfurt",
    type: "mc",
    prompt: "An welchem See liegt die Kärntner Landeshauptstadt Klagenfurt?",
    points: 1,
    options: ["Millstätter See", "Wörthersee", "Attersee"],
    correct: "Wörthersee"
  },
  {
    id: "fluss-graz",
    type: "text",
    prompt: "Welcher Fluss fließt durch Graz?",
    points: 1,
    accepted: ["Mur", "die Mur"]
  },
  {
    id: "sehenswuerdigkeit-wien",
    type: "mc",
    prompt: "Welche Sehenswürdigkeit liegt in Wien?",
    points: 1,
    options: ["Schloss Schönbrunn", "Schloss Eggenberg", "Schloss Mirabell"],
    correct: "Schloss Schönbrunn"
  },
  {
    id: "sehenswuerdigkeit-tirol",
    type: "mc",
    prompt: "Welche Sehenswürdigkeit liegt in Tirol?",
    points: 1,
    options: ["Stephansdom", "Goldenes Dachl", "Doppelwendeltreppe"],
    correct: "Goldenes Dachl"
  },
  {
    id: "mozart-geburtsstadt",
    type: "text",
    prompt: "In welcher Stadt wurde Wolfgang Amadeus Mozart geboren?",
    points: 1,
    accepted: ["Salzburg"]
  },
  {
    id: "groesste-grosslandschaft",
    type: "text",
    prompt: "Welche Großlandschaft hat die größte Fläche in Österreich?",
    points: 1,
    accepted: ["Alpen", "die Alpen"]
  },
  {
    id: "grosslandschaften-karte",
    type: "map",
    prompt: "Beschrifte die fünf Großlandschaften.",
    hint: "Ordne jeder Zahl auf der Karte die richtige Großlandschaft zu.",
    points: 5,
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
