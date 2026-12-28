# Game Box

Werbefreie Browserrätsel mit gemeinsamer Tages- und Gesamtwertung.

## Start

Node.js ab 22.13 mit integriertem SQLite verwenden. Keine Paketinstallation nötig.

- `npm start` startet den HTTP-Server auf Port 3000.
- `npm test` prüft Rätsel, Lösungen und Wertung mit einer temporären Datenbank.
- `PORT` und `DB_FILE` überschreiben Port und Datenbankpfad (Standard `scores.sqlite`).

Für dauerhaften Betrieb eine Node-Instanz mit persistentem Speicher und HTTPS verwenden. Statisches Hosting allein reicht für die gemeinsame Rangliste nicht aus.

## Spielregeln

- Queens hat sieben Zeilen, Spalten und Farbgebiete. In jedes gehört genau eine Krone. Kronen dürfen einander nicht berühren. Tippen schaltet zwischen leerem Feld, Kreuz und Krone um. Wischen markiert leere Felder mit Kreuzen. Über die Startseite sind Übungsbretter von 5 × 5 bis 12 × 12 verfügbar.
- Mini Sudoku verwendet die Ziffern 1 bis 6 in jeder Zeile, Spalte und jedem 2 × 3-Block.
- Kreuzworträtsel verwendet einen Buchstabenring. Verbinde die Buchstaben per Wischgeste oder tippe sie einzeln an und wähle „Prüfen“. Innerhalb eines Wortes darf jede Kachel einmal verwendet werden. Das Beispiel AHANE ist ohne Wertung spielbar. Die vier Stufen bieten 3, 5, 7 und 9 Wörter mit 5 bis 8 Buchstaben im Ring. Die Schwierigkeit des Tagesrätsels wechselt im Viertagesrhythmus.

Nach einem Sieg führt „Nächstes Spiel“ in eine ungewertete Runde desselben Spiels. Queens behält die Brettgröße bei. Beim Kreuzworträtsel steigt die Stufe bis Profi. „Hauptmenü“ führt zurück zur Spielauswahl.

Die Randanimationen für Queens und Mini Sudoku lassen sich auf der Startseite pro Spiel ein- und ausschalten. Bei Queens leuchten nur abgeschlossene Farbgebiete mit einer konfliktfreien Krone und Kreuzen auf allen anderen Feldern kurz auf. Der Browser speichert diese Einstellungen.

Alle Queens-Bretter verwenden vorab geprüfte Farbgebiete. Auf einem Brett mit n Zeilen umfasst jedes Gebiet mindestens n/2 und höchstens 1,5 × n Felder. `node scripts/boards.mjs` erzeugt aus bestehenden Brettern neue Varianten und gibt sie auf der Standardausgabe aus. Die Tests prüfen Größen, Zusammenhang und Eindeutigkeit. Die Tagesauswahl durchläuft alle 128 Grundrisse für 7 × 7. Für Übungen werden die Bretter gedreht, gespiegelt und neu eingefärbt.

## Tipps und Punkte

Alle Spiele verwenden dieselbe Tippwertung. Queens setzt eine Krone oder markiert eine falsche Krone mit einem Kreuz. Mini Sudoku korrigiert einen Fehler oder trägt eine Zahl ein. Das Kreuzworträtsel deckt einen Buchstaben auf, bevorzugt an einer Kreuzung.

Nach der Zeitwertung bleiben mit einem Tipp 50 %, mit zwei Tipps 25 % und ab drei Tipps 0 % der Punkte. Bruchteile werden abgerundet. Zurücknehmen und Neuladen setzen die Zahl der Tipps nicht zurück. Übungsrunden sind von der Wertung ausgenommen.

Neue Spiele sollen die gemeinsame Tippfunktion nutzen. Die Tippaktion gehört in `public/hints.js`, die Wertung erfolgt für beide Betriebsarten über `pointsFor` in `public/puzzles.js`. Auch 0 Punkte sind ein gültiger Abschluss.

Der Spieltag wechselt um Mitternacht in Berlin. Der Server misst ab dem ersten Start die Zeit und schreibt pro Rätsel einmal maximal 1.000 Punkte abzüglich einer pro verstrichener Sekunde gut, mindestens 500. Übungsrätsel bleiben ungewertet. Die Rangliste zeigt die ersten 50 Plätze und den eigenen Platz.

Der Browser speichert laufende Spielstände lokal. Ein Cookie identifiziert das Gastprofil. Namen sind öffentlich und können mehrfach vorkommen. Es gibt keine Kontowiederherstellung oder Absicherung gegen automatisiertes Lösen.

## GitHub Pages

Der Branch `gh-pages` enthält nur den Inhalt von `public/` einschließlich `.nojekyll`.
Unter Settings → Pages die Quelle „Deploy from a branch“ mit `gh-pages` und `/ (root)` auswählen.
Für Updates den Inhalt von `public/` aus main im Stammverzeichnis des Pages-Branches veröffentlichen.

Auf Pages werden Profil, Zeit und Punkte pro Browser lokal gespeichert. Die Tagesrätsel sind dieselben wie auf dem Node-Server. Es gibt keine Synchronisierung mit der gemeinsamen Rangliste.
