# GEO – Österreich

Eine einfache, vollständig browserbasierte Lernanwendung zur Vorbereitung auf den Geografie-Test am 18.12.2026. Grundlage ist der vollständige Fragenkatalog aus `Fragenkatalog_Test1.docx`.

## Inhalt

- 29 Fragen mit 65 erreichbaren Teilpunkten
- alle Fragen und Teilfragen aus dem Word-Dokument
- Multiple Choice, Freitext, mehrere Freitextantworten, Lückentext, Richtig/Falsch, Zuordnungen und Kartenaufgabe
- zufällige Reihenfolge der Fragen sowie der Multiple-Choice- und Zuordnungsoptionen
- tolerante Freitextprüfung bei Groß-/Kleinschreibung und kleinen Tippfehlern
- Teilpunkte und vollständige Auswertung
- responsive Darstellung für Smartphone, Tablet und Computer
- keine Registrierung, Cookies, Datenbank oder personenbezogenen Daten

## Projektstruktur

```text
index.html
style.css
app.js
questions.js
assets/
  grosslandschaften-original.jpg
README.md
```

Das Word-Dokument bleibt unverändert und ist keine technische Voraussetzung für die fertige Website.

## Lokal starten

Am zuverlässigsten funktioniert die Anwendung über einen kleinen lokalen Webserver. Im Projektordner ausführen:

```bash
python3 -m http.server 8000
```

Danach im Browser öffnen:

```text
http://localhost:8000
```

Mit `Ctrl+C` kann der Server wieder beendet werden.

## Kostenlos über GitHub Pages veröffentlichen

1. Auf GitHub ein neues öffentliches Repository anlegen, zum Beispiel `geo-oesterreich`.
2. Alle Projektdateien und den Ordner `assets` in das Repository hochladen. `index.html` muss im obersten Verzeichnis liegen.
3. Im Repository **Settings** öffnen und links **Pages** wählen.
4. Unter **Build and deployment** bei **Source** die Option **Deploy from a branch** auswählen.
5. Den Branch **main** und den Ordner **/(root)** auswählen, anschließend **Save** anklicken.
6. Nach wenigen Minuten erscheint dort die kostenlose Adresse der Website, üblicherweise `https://BENUTZERNAME.github.io/geo-oesterreich/`.

Für spätere Änderungen genügt es, die aktualisierten Dateien erneut in den `main`-Branch hochzuladen. GitHub Pages veröffentlicht sie automatisch.

## Technische Hinweise

Die Anwendung verwendet nur HTML, CSS und JavaScript ohne Frameworks oder externe Dienste. Alle Antworten bleiben ausschließlich im Arbeitsspeicher des aktuellen Browser-Tabs und werden beim Neuladen gelöscht.
