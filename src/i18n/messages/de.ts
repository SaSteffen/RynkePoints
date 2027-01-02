import type { MessageValue } from "../catalogs";

// German source catalog (research R16). Its keys define `MessageId`; every other
// catalog must have exactly these keys. Inventory: contracts/messages.md.
// `\u00a0` keeps a number on one line with its unit or its Rynke.

export const de = {
	"meta.languageName": "Deutsch",
	"meta.intlLocale": "de-DE",
	"app.name": "RynkePoints",
	// Strava ships its brand assets in English only, so every language shows the
	// English files; only the alt text is translated (research R19).
	"brand.connectWithStrava.src": "/strava/en/connect-with-strava.svg",
	"brand.connectWithStrava.alt": "Mit Strava verbinden",
	"brand.poweredByStrava.src": "/strava/en/powered-by-strava.svg",
	"brand.poweredByStrava.alt": "Powered by Strava",
	// Strava's Brand Guidelines §3 fix this text in every language (008 FR-009).
	"brand.viewOnStrava": "View on Strava",

	"layout.switcher.label": "Sprache",
	"layout.logout": "Abmelden",
	"layout.loading": "Seite wird geladen",

	"landing.title": "Mit Strava verbinden",
	"landing.intro":
		"Verbinde dein Strava-Konto, und jede Radfahrt bringt dir Rynke, die Punkte unseres Teams. Dazu sammelst du Abzeichen und siehst, wie weit du bist und wie es im Team läuft.",
	"landing.club.heading": "Tritt unserem Team-Club auf Strava bei",
	"landing.club.text":
		"RynkePoints ist *nur für Mitglieder* unseres Team-Clubs. Noch nicht drin? Stell auf Strava deine *Beitrittsanfrage*. Ein Club-Admin muss dich erst aufnehmen. *Komm wieder hierher, sobald du drin bist.*",
	"landing.club.button": "Club auf Strava öffnen",
	"landing.club.next": "Ich bin im Club",
	"landing.step.agree.text":
		"Damit erlaubst du RynkePoints, deine Aktivitäten auf Strava zu lesen und deine Rynke und Tagessummen wie oben beschrieben zu teilen. Ohne geht Mitmachen nicht.",
	"landing.step.connect.heading": "Tipp auf „Connect with Strava“",
	"landing.wizard.progress": "Schritt {step} von {total}",
	"landing.wizard.next": "Weiter",
	"landing.wizard.back": "Zurück",
	"landing.wizard.tickFirst": "Setz erst das Häkchen, dann geht es weiter.",
	"landing.strava.heading": "Auf der Seite von Strava",
	"landing.strava.signIn": "Mit deinem Strava-Konto *anmelden*.",
	"landing.strava.noApp": "*Kein App-Download nötig.*",
	"landing.strava.authorize": "RynkePoints den Zugriff *erlauben*.",
	"landing.strava.back": "Strava *schickt dich von selbst zurück*.",
	"landing.strava.ok": "OK",
	"club.linkText": "unseres Team-Clubs auf Strava",
	"landing.dataRead":
		"Von jeder Radfahrt lesen wir nur Namen, Sportart, Startzeit, Distanz, Bewegungszeit, Gesamtzeit mit Pausen, Höhenmeter, ob sie manuell eingetragen oder auf dem Rollentrainer gefahren wurde und ob Strava sie markiert hat.",
	"landing.private":
		"Private Fahrten („Nur du“) zählen nur, wenn du auf Strava das Anzeigen deiner privaten Aktivitäten erlaubst.",
	"landing.purpose":
		"Wir nutzen die Daten nur für Rynke und Teamtermine. Deine einzelnen Fahrten und ihre Namen siehst nur du.",
	"landing.purpose.noEvents":
		"Wir nutzen die Daten nur für Rynke und Abzeichen. Deine einzelnen Fahrten und ihre Namen siehst nur du.",
	"landing.leave":
		"Aussteigen geht jederzeit: in den Einstellungen oder indem du RynkePoints auf Strava entfernst. Dann löschen wir alle Daten über dich, auch deine Rynke. Verlässt du den Club, löschen wir sie innerhalb von 24\u00a0Stunden. Nur wenn dich ein Admin entfernt, behalten wir deine Strava-ID, damit du dich nicht wieder verbinden kannst.",
	"landing.backups":
		"Gelöschte Daten bleiben noch bis zu 7\u00a0Tage in den Sicherungen unseres Hosting-Anbieters.",
	"landing.cookies":
		"Wir setzen nur notwendige Cookies: für die Anmeldung und deine Sprachwahl.",
	"landing.notifications":
		"Benachrichtigungen sind freiwillig, gelten pro Gerät und zeigen nur dir, wie viele Rynke neu sind und was dir noch fehlt. Sie laufen über den Dienst des Geräte- oder Browserherstellers (z.\u00a0B. Google, Apple, Mozilla, Microsoft). Wir speichern dafür nur die Adresse, die er deinem Gerät gibt, und löschen sie, wenn du sie ausschaltest, dich abmeldest oder gehst.",

	"consent.heading": "Teile deine Strava-Daten mit RynkePoints",
	"consent.short.notRead":
		"Wir lesen keine GPS-Spuren, Karten, Fotos oder Gesundheitsdaten.",
	"consent.short.read":
		"Wir lesen nur die Eckdaten deiner Rad-, Lauf- und Schwimmaktivitäten wie Distanz, Zeit und Höhenmeter. Rynke gibt es nur für Radfahrten; Laufen und Schwimmen zählen nur für Abzeichen.",
	"consent.short.shown":
		"Das Team sieht deine Rynke und im Ranking deine Fahrten, Kilometer und Höhenmeter ohne Namen. Die Orga sieht sie mit deinem Vornamen, dazu deine Kilometer und Höhenmeter pro Tag. Die Admins sehen deinen Vornamen und Verbindungsstand.",
	"consent.details": "Alle Details",
	"consent.organisers":
		"Die Orga sieht deinen Vornamen von Strava, deine Rynke und woher sie kommen, was dir noch fehlt, ob du dein Trainingsziel erreicht hast, deine Teamtermine und Korrekturen und bei welchen Teamterminen du gemeldet hast, dass du dabei bist oder warst.",
	"consent.organisers.noEvents":
		"Die Orga sieht deinen Vornamen von Strava, deine Rynke und woher sie kommen, was dir noch fehlt, ob du dein Trainingsziel erreicht hast, und ihre Korrekturen.",
	"consent.dailyFigures":
		"Die Orga sieht mit deinem Vornamen außerdem, wie viele Kilometer du draußen und virtuell gefahren bist und wie viele Höhenmeter du gesammelt hast, als Summe pro Tag und über die ganze Saison. Private Fahrten, die gewertet werden, sind dabei. Deine einzelnen Fahrten, ihre Namen, Zeiten oder Strecken sieht sie nicht.",
	"consent.rideFigures":
		"Im Ranking des Teams sehen alle die Zahl deiner gewerteten Fahrten, deine Kilometer und Höhenmeter pro Saison, Monat und Woche, ohne deinen Namen. Die Orga sieht mit deinem Vornamen deine Fahrten pro Saison und Tag und deine typische Fahrt: die Länge, über und unter der je die Hälfte deiner Fahrten liegt. Die Daten, die wir von Strava lesen, ändern sich dadurch nicht.",
	"consent.team":
		"Alle anderen im Team sehen deine Rynke, insgesamt und pro Woche, ohne deinen Namen. Deine Kilometer und Höhenmeter zählen ohne Namen zu den Team-Summen der Team-Abzeichen. An welchen Tagen und zu welcher Stunde du fährst, läufst oder schwimmst, zählt ohne Namen für die Team-Überraschungen.",
	"consent.required": "Lesen und Teilen sind Voraussetzung fürs Mitmachen.",
	"consent.agree":
		"Einverstanden: RynkePoints liest deine Fahrten und teilt deine Rynke und Tagessummen wie beschrieben.",
	"consent.referenceNote": "Verbindlich ist die {englishLink} dieses Textes.",
	"consent.referenceNote.link": "englische Fassung",

	"me.title": "Deine RynkePoints",
	"me.greeting": "Hallo {firstName}!",
	"me.status.connected": "Mit Strava verbunden",
	"me.status.needsReconnect": "Die Verbindung zu Strava muss erneuert werden.",
	"me.reconnect": "Erneut verbinden",
	"me.scope.readAll": "Private Aktivitäten zählen mit.",
	"me.scope.sharedOnly": "Private („Nur du“) Aktivitäten zählen nicht.",
	"me.changePermissions": "Berechtigungen auf Strava ändern",
	"me.consent.heading": "Deine Zustimmung",
	"me.consent.accepted": "Zugestimmt am {date} (Version\u00a0{version}).",
	"me.consent.none":
		"Bitte stimme zu, damit wir deine Fahrten auswerten können. Strava fragt danach noch einmal nach den Berechtigungen. Bis dahin sieht das Team nichts von dir.",
	"me.consent.renew.heading": "Bitte stimme erneut zu",
	"me.consent.renew.older":
		"Du hast am {date} Version\u00a0{accepted} zugestimmt. Version\u00a0{version} ändert Folgendes:",
	"me.consent.renew.strava":
		"Dafür braucht RynkePoints eine weitere Berechtigung; Strava fragt dich danach.",
	"me.consent.renew.button": "Zustimmen und weiter",
	"me.consent.renew.leave":
		"Du möchtest nicht zustimmen? Dann trenn die Verbindung; dabei löschen wir alle deine Daten.",
	"me.recent.heading": "Deine Fahrten",
	"me.recent.none": "Noch keine Fahrten in dieser Saison.",
	"me.recent.col.distance": "Distanz",
	"me.disconnect.button": "Verbindung trennen und deine Daten löschen",

	"units.km": "{value}\u00a0km",
	"units.m": "{value}\u00a0m",
	"units.percent": "{value}\u00a0%",
	"units.kmh": "{value}\u00a0km/h",
	"units.mPerH": "{value}\u00a0m/h",
	"units.duration": "{h}\u00a0h {min}\u00a0min",
	"units.durationMin": "{min}\u00a0min",
	"sport.Ride": "Radfahrt",
	"sport.MountainBikeRide": "Mountainbike-Fahrt",
	"sport.GravelRide": "Gravel-Fahrt",
	"sport.EBikeRide": "E-Bike-Fahrt",
	"sport.EMountainBikeRide": "E-Mountainbike-Fahrt",
	"sport.VirtualRide": "Virtuelle Fahrt",

	"rynke.training": "Trainingsrynke",
	"rynke.team": "Teamrynke",
	"rynke.withoutVirtual": "Trainingsrynke draußen",
	"waiting.heading": "Mit Strava verbunden ✅",
	"waiting.body":
		"Jetzt holen wir einmalig deine Fahrten seit dem {date}. Das dauert etwa 5\u00a0Minuten; die Seite aktualisiert sich von selbst.",
	// Feature 024: how far the rider's activities are (FR-018, FR-019).
	"fetching.events": "{done} von {total} Aktivitäten geholt",
	"fetching.import": {
		one: "Import von Strava läuft: bisher {n} Aktivität, weitere folgen",
		other: "Import von Strava läuft: bisher {n} Aktivitäten, weitere folgen",
	},
	"fetching.done": "Alle deine Fahrten seit dem {date} sind da ✅",
	"rynke.verdict.in": "Qualifiziert für Paris! 🗼",
	"rynke.verdict.missing": "Dir fehlen noch:",
	"rynke.deadline.date": "Stichtag · {date}",
	"rynke.deadline.daysLeft": "Noch {n} Tage ⏳",
	"rynke.deadline.ended": "Die Qualifikation endete am {date}.",
	"rynke.deadline.reached": "Bis dahin hast du dich für Paris qualifiziert. 🗼",
	"rynke.deadline.notReached":
		"Die Bedingungen für Paris waren bis dahin nicht erfüllt.",
	"rynke.deadline.badgesUntil":
		"Deine Fahrten sammeln bis zum {date} weiter Badges. 🏅",
	"rynke.deadline.notStarted":
		"Die Qualifikation beginnt am {date}. Bis dahin zählen deine Fahrten noch nicht für die Qualifikation, Badges sammelst du aber schon jetzt. 🏅",
	"rynke.status.push": "Du liegst hinter dem Plan.",
	"rynke.status.onTrack": "Du liegst im Plan.",
	"rynke.status.in": "Plan übererfüllt: Trainingsziel erreicht.",
	"rynke.missing.training": "{n}\u00a0Trainingsrynke",
	"rynke.missing.team": "{n}\u00a0Teamrynke",
	"rynke.missing.withoutVirtual": "{n}\u00a0Trainingsrynke draußen",
	"rynke.rides.col.elevationTotal": "Gezählte Höhenmeter",
	"rynke.rides.total": "{total} Fahrten in dieser Saison",
	"rynke.rides.newest": "Zu den neuesten Fahrten",
	"rynke.rides.loading": "Ältere Fahrten werden geladen …",
	"rynke.rides.failed": "Ältere Fahrten konnten nicht geladen werden.",
	"rynke.rides.retry": "Erneut versuchen",
	"rynke.rides.added": "Weitere Fahrten geladen",
	"rynke.notice.updating":
		"Seit dem {date} gelten neue Regeln. Deine Rynke werden gerade neu berechnet; bis dahin siehst du sie nach Regel-Version\u00a0{version}.",
	"rynke.rules.heading": "Regeln",
	"rynke.rules.version":
		"Regel-Version\u00a0{version}, gültig seit dem {date}.",
	"rynke.rules.windowDeadline":
		"Es zählt alles vom {start} bis zum {deadline}.",
	"rynke.rules.minRide": "Es zählen Fahrten ab {limit}.",
	"rynke.rules.distanceMin":
		"Kilometer bringen Rynke bei Fahrten draußen ab {outdoor}, bei virtuellen Fahrten ab {virtual}. Kürzere Fahrten zählen mit ihren Höhenmetern.",
	"rynke.rules.handout": "Die Regeln als PDF",
	"rynke.rules.handoutEnglish": "Die Regeln als PDF (auf Englisch)",
	"rynke.ride.counts": "zählt 🪙",
	"rynke.ride.countsWithoutRynke": "zählt",
	"rynke.ride.belowMinimum.outdoor":
		"Unter {limit} draußen: keine Rynke für die Kilometer. Die Höhenmeter zählen trotzdem.",
	"rynke.ride.belowMinimum.virtual":
		"Virtuelle Fahrt unter {limit}: keine Rynke für die Kilometer. Die Höhenmeter zählen trotzdem.",
	"rynke.ride.doesNotCount": "zählt nicht",
	"rynke.ride.notYet": "zählt noch nicht",
	"rynke.ride.noLonger": "zählt nicht mehr",
	"rynke.ride.beingEvaluated": "Wird ausgewertet",
	"rynke.ride.virtual": "virtuell",
	"rynke.ride.fixHint":
		"Du kannst die Fahrt auf Strava korrigieren oder dich an die Orga wenden.",
	"rynke.ride.fix.summary": "So geht's",
	"rynke.ride.fix.crop":
		"Korrigiere die Fahrt auf Strava: Schneide ab, was nicht dazugehört, etwa die lange Pause, eine Strecke mit Bahn oder Auto oder eine Aufzeichnung, die nach der Fahrt weiterlief.",
	"rynke.ride.fix.wait_recheck":
		"Danach musst du nichts weiter tun. Die App schaut regelmäßig bei Strava nach und übernimmt die Änderung von selbst, meist nach ein paar Stunden, spätestens nach 24 Stunden. Tut sich dann nichts, wende dich an die Orga.",
	"rynke.ride.fix.manual":
		"Hast du die Fahrt aufgezeichnet, lade die Aufzeichnung auf Strava hoch und lösche den manuellen Eintrag.",
	"rynke.ride.fix.wait":
		"Nach ein paar Minuten ist die Fahrt hier neu bewertet. Ändert sich nichts, wende dich an die Orga.",
	"rynke.reason.flagged":
		"Strava hat die Fahrt markiert. Wenn du anderer Meinung bist, kläre das bitte mit Strava.",
	"rynke.reason.pause":
		"Zu lange Pause: {paused} Pause bei {moving} Bewegungszeit; mehr als die Hälfte ist nicht erlaubt.",
	"rynke.reason.pause.moving":
		"Zu lange Pause: {paused} Pause bei {moving} Bewegungszeit; mehr Pause als Bewegung ist nicht erlaubt.",
	"rynke.reason.pause.longRide":
		"Ab {km} km darf die Pause bis zum {factor}-Fachen der Bewegungszeit dauern, wenn die Fahrt in Bewegung im Schnitt mindestens {speed} hat; je {climb} Höhenmeter zählen dabei wie 1 km.",
	"rynke.reason.pause.share":
		"Zu lange Pause: {paused} Pause bei {moving} Bewegungszeit; mehr als {share} ist nicht erlaubt.",
	"rynke.reason.pause.noLimit":
		"Zu lange Pause: {paused} Pause bei {moving} Bewegungszeit.",
	"rynke.reason.pause.noMovingTime":
		"Keine Bewegungszeit: Die Fahrt gilt als ganz pausiert.",
	"rynke.reason.manual": "Manuell auf Strava eingetragen.",
	"rynke.reason.too_short":
		"Zu kurz: {distance}, mindestens {limit} sind nötig.",
	"rynke.reason.too_short.noLimit": "Zu kurz: {distance}.",
	"rynke.reason.too_slow":
		"Zu langsam: {speed} im Schnitt, mindestens {limit} sind nötig.",
	"rynke.reason.too_slow.noLimit": "Zu langsam: {speed} im Schnitt.",
	"rynke.reason.too_fast":
		"Zu schnell für eine Radfahrt: {speed} im Schnitt, höchstens {limit} sind erlaubt.",
	"rynke.reason.too_fast.noLimit":
		"Zu schnell für eine Radfahrt: {speed} im Schnitt.",
	"rynke.reason.climbing_rate":
		"Zu viele Höhenmeter für die Zeit: {rate} bergauf, höchstens {limit} sind erlaubt.",
	"rynke.reason.climbing_rate.noLimit":
		"Zu viele Höhenmeter für die Zeit: {rate} bergauf.",
	"rynke.reason.excluded_sport_type": "{sport} zählt nicht für Rynke.",
	"rynke.reason.outside_window": "Vor dem Saisonstart am {date}.",
	"rynke.reason.outside_window.afterDeadline": "Nach dem Stichtag am {date}.",
	"rynke.reason.before_window":
		"Die Qualifikation beginnt am {date}. Ab dann zählen Fahrten wie diese.",
	"rynke.reason.after_deadline":
		"Die Qualifikation endete am {date}. Für Badges zählt die Fahrt weiter.",
	"rynke.reason.overlap":
		"Doppelt aufgezeichnet: Deine Fahrt vom {date}, {time}\u00a0Uhr, {distance} zählt stattdessen.",
	"rynke.reason.overlap.noRide":
		"Doppelt aufgezeichnet: Eine andere deiner Fahrten zählt stattdessen.",
	"rynke.reason.unknown": "Zählt nach den aktuellen Regeln nicht.",
	"rynke.unknown.elapsed_time":
		"Die Gesamtzeit mit Pausen fehlt noch, deshalb ist die Pausenregel noch nicht geprüft.",
	"rynke.unknown.manual":
		"Ob die Fahrt manuell eingetragen wurde, ist noch nicht bekannt.",
	"rynke.unknown.trainer":
		"Ob die Fahrt auf dem Rollentrainer war, ist noch nicht bekannt.",
	"rynke.unknown.flagged":
		"Ob Strava die Fahrt markiert hat, ist noch nicht bekannt.",
	"rynke.unknown.mayChange": "Das Ergebnis kann sich noch ändern.",
	"rynke.gauges.heading": "Dein Fortschritt 🪙",
	"rynke.gauges.atDeadline": "Stand vom Stichtag 🪙",
	"rynke.gauge.caption": "{label}: {value} von {target} · {percent}",
	"rynke.gauge.elevation":
		"Höhenmeter: {value} von {target}, noch {missing} bis {step}",
	"rynke.gauge.step": "+{n}",
	"rynke.source.distance": "Distanz",
	"rynke.source.elevation": "Höhenmeter",
	"rynke.source.team_training": "Teamtraining",
	"rynke.source.training_weekend_day": "Tag Trainingswochenende",
	"rynke.source.technique_training": "Techniktraining",
	"rynke.source.tour_de_paris": "Tour de Paris",
	"rynke.breakdown.heading": "Woher deine Rynke kommen",
	"rynke.breakdown.attended": "{count}× dabei",
	"rynke.events.heading": "Deine Teamtermine",
	"rynke.events.none": "Für dich ist noch kein Teamtermin eingetragen.",
	"rynke.events.notCounting": "zählt nicht: außerhalb des Wertungszeitraums",

	"disconnect.title": "Daten löschen?",
	"disconnect.explain":
		"RynkePoints gibt den Zugriff auf dein Strava-Konto zurück und löscht sofort alle Daten über dich. Deine Aktivitäten auf Strava bleiben, wie sie sind.",
	"disconnect.explain.guest":
		"RynkePoints löscht sofort alle Daten über dich bei diesem Team. Der Zugriff auf dein Strava-Konto bleibt, weil dein eigenes Team ihn braucht. Deine Aktivitäten auf Strava bleiben, wie sie sind.",
	"disconnect.confirm": "Ja, alles löschen",
	"disconnect.cancel": "Abbrechen",

	"notice.retry": "Noch einmal versuchen",
	"notice.backToStart": "Zur Startseite",
	"notice.expired.title": "Anmeldung abgelaufen",
	"notice.expired.body":
		"Die Anmeldung ist abgelaufen. Bitte versuche es noch einmal.",
	"notice.denied.title":
		"RynkePoints braucht Lesezugriff auf deine Aktivitäten",
	"notice.denied.body":
		"Ohne diese Berechtigung kann RynkePoints nicht funktionieren.",
	"notice.consentRequired.title": "Bitte stimme zuerst zu",
	"notice.consentRequired.body":
		"Ohne deine Zustimmung können wir dich nicht verbinden. Setz auf der Startseite den Haken.",
	"notice.teamFull.title": "Das Team ist im Moment voll",
	"notice.teamFull.body":
		"Strava erlaubt RynkePoints gerade keine weiteren Rider. Wir melden uns, sobald wieder Platz ist.",
	"notice.failed.title": "Verbindung fehlgeschlagen",
	"notice.failed.body":
		"Die Verbindung zu Strava hat nicht geklappt. Bitte versuche es noch einmal.",
	"notice.notMember.title": "Nur für Club-Mitglieder",
	"notice.notMember.body":
		"Nur Mitglieder {clubLink} können mitmachen. Tritt dem Club bei und versuche es dann noch einmal.",
	"notice.nothingStored":
		"Wir haben kein Konto für dich angelegt und weder deinen Strava-Zugang noch deine Aktivitäten gespeichert.",
	"notice.stravaBusy.title": "Strava ist gerade ausgelastet",
	"notice.stravaBusy.body":
		"Bitte versuche es in ein paar Minuten noch einmal.",
	"notice.deleted.title": "Deine Daten wurden gelöscht",
	"notice.deleted.body":
		"Wir haben alle Daten über dich gelöscht. Kopien in den Sicherungen unseres Hosting-Anbieters verschwinden spätestens nach 7 Tagen.",

	// Feature 010: the installable app and its notification. `push.body` reaches
	// the device only through /notification-text and has no placeholder (SC-008);
	// `push.body.rise*` and `push.rise.*` only through the signed-in
	// /me/notification-text.
	"install.button": "Als App installieren",
	"install.wait":
		"Auf Android kann es bis zu 2 Minuten dauern, bis die App auf dem Startbildschirm erscheint.",
	"install.ios":
		"Als App auf dem iPhone: Tippe in Safari auf „Teilen“ und dann auf „Zum Home-Bildschirm“.",
	"install.firefox":
		"Als App mit Firefox: Tippe auf das Menü ⋮ und dann auf „Installieren“ oder „Zum Startbildschirm hinzufügen“.",
	"install.macSafari":
		"Als App auf dem Mac: Wähle in Safari „Ablage“ > „Zum Dock hinzufügen“.",
	"prompt.install.text":
		"Hol dir RynkePoints als App auf deinen Startbildschirm.",
	"prompt.notify.text":
		"Sollen wir dir Bescheid sagen, wenn du neue Rynke bekommst?",
	"prompt.notify.accept": "Benachrichtigungen einschalten",
	"prompt.notify.decline": "Nicht jetzt",
	"prompt.close": "Schließen",

	"tour.label": "Erste Schritte",
	"tour.progress": "{step} von {total}",
	"tour.next": "Weiter",
	"tour.done": "Alles klar",
	"tour.skip": "Überspringen",
	"tour.start": "Zeig mal",
	"tour.example":
		"Beispieldaten: So sieht es aus, wenn schon ein paar Fahrten da sind. Deine eigenen Zahlen siehst du nach dem Rundgang.",
	"tour.rider.intro": "Neu hier? Wir zeigen dir kurz, wo du was findest.",
	"tour.rider.team":
		"Team: wie das ganze Team dasteht und wo du in der Rangliste stehst.",
	"tour.rider.team.rides":
		"Die Rangliste gibt es auch nach Fahrten, Kilometern und Höhenmetern, für die Saison, den Monat oder die Woche.",
	"tour.rider.peloton":
		"Das Peloton: alle im Team nach ihren Trainingsrynke, ohne Namen; deine Münze ist markiert. Je weiter rechts, desto mehr Rynke. Wer mit Abstand vorn fährt, ist im Breakaway.",
	"tour.rider.you": "Du: deine Rynke und was dir noch zur Qualifikation fehlt.",
	"tour.rider.elevation":
		"Der Höhenmeter-Zähler: Alle {elevationM}\u00a0Höhenmeter bringen dir {elevationRynke}\u00a0Trainingsrynke. Er zeigt, wie viele Meter dir noch bis zu den nächsten fehlen.",
	"tour.rider.teamRynke":
		"Teamrynke gibt es nur für Teamtermine, bei denen die Orga dich eingetragen hat: {teamTraining} für ein Teamtraining, {weekendDay} für einen Tag am Trainingswochenende, {technique} für ein Techniktraining. Für Paris brauchst du {teamThreshold}.",
	"tour.rider.outdoor":
		"Dieser Balken zählt alles außer virtuellen Fahrten: Mindestens {outside} von {trainingThreshold} Trainingsrynke musst du draußen erfahren, Teamtermine zählen mit.",
	"tour.rider.outdoor.noEvents":
		"Dieser Balken zählt alles außer virtuellen Fahrten: Mindestens {outside} von {trainingThreshold} Trainingsrynke musst du draußen erfahren.",
	"tour.rider.rides":
		"Fahrten: jede Fahrt und was sie gebracht hat. Diese hier zählt nicht. Unter „Warum?“ steht, woran es lag und was du tun kannst.",
	"tour.rider.shortRide":
		"Für jede volle {distanceKm}\u00a0km einer Fahrt gibt es {distanceRynke}\u00a0Trainingsrynke. Diese Fahrt war kürzer: Sie zählt, bringt aber keine Rynke für die Strecke. Ihre Höhenmeter kommen trotzdem auf den Zähler.",
	"tour.rider.shortRide.minimum":
		"Kilometer bringen draußen ab {outdoorMinKm}\u00a0km Rynke, virtuell ab {virtualMinKm}\u00a0km; dann bringen je volle {distanceKm}\u00a0km {distanceRynke}\u00a0Trainingsrynke. Diese Fahrt war kürzer: Sie zählt, bringt für ihre Strecke aber keine Rynke. Ihre Höhenmeter kommen trotzdem auf den Zähler, ab dem ersten Meter.",
	"tour.rider.badges":
		"Abzeichen: deine und die des Teams, und wie weit es bis zum nächsten ist.",
	"tour.rider.events":
		"Termine: die Teamtermine. Sag vorher Bescheid, ob du dabei bist, und melde danach, dass du da warst. Sobald die Orga dich eingetragen hat, gibt es Teamrynke.",
	"tour.rider.settings":
		"Einstellungen: Sprache, Benachrichtigungen, deine Strava-Verbindung, die Regeln und dieser Rundgang.",
	"tour.rider.theme":
		"Das Farbschema wählst du hier oben, für dieses Gerät. Konfetti und Disco feiern jeden Wechsel zwischen den Bereichen, das lässt sich in den Einstellungen abstellen.",
	"tour.organiser.intro":
		"Du bist jetzt in der Orga: Der Orga-Tab ist neu. Wir zeigen dir, was drin ist.",
	"tour.organiser.riders":
		"Rider: alle im Team mit ihren Trainings- und Teamrynke und dem, was ihnen noch fehlt.",
	"tour.organiser.riders.noEvents":
		"Rider: alle im Team mit ihren Trainingsrynke und dem, was ihnen noch fehlt.",
	"tour.organiser.riders.rides":
		"Dazu, wie viele ihrer Fahrten in der Saison gezählt haben und wie lang eine typische ist.",
	"tour.organiser.example":
		"Beispielteam: So sieht Orga aus, wenn die Saison läuft. Anklicken lässt sich hier nichts; das echte Team siehst du nach dem Rundgang.",
	"tour.organiser.groups":
		"Die Gruppen: „Braucht Schwung“ liegt hinter dem Tempo, „Gut unterwegs“ im Plan, „Trainingsziel erreicht“ hat alles zusammen. Tippst du auf eine Kachel, siehst du nur ihre Rider. Ganz vorn: alle mit einer offenen Meldung.",
	"tour.organiser.groups.noEvents":
		"Die Gruppen: „Braucht Schwung“ liegt hinter dem Tempo, „Gut unterwegs“ im Plan, „Trainingsziel erreicht“ hat alles zusammen. Tippst du auf eine Kachel, siehst du nur ihre Rider.",
	"tour.organiser.pace":
		"Der Strich auf jedem Balken ist das gleichmäßige Tempo bis zum Stichtag. Wer links davon liegt, braucht Schwung. Ein Tipp auf einen Namen zeigt das Profil auf Strava. Der Stift oder „Rynke korrigieren“ öffnet die Korrekturen: Rynke dazu oder weg, mit Grund.",
	"tour.organiser.graphs":
		"Fortschritt: Kilometer und Höhenmeter über die Saison, für einzelne Rider und fürs ganze Team. Eine Linie hat nur, wer den Tageswerten zugestimmt hat. Auf dem Handy schaltest du oben zwischen Ridern und Diagrammen um.",
	"tour.organiser.requests":
		"Meldungen: Rider sagen dir, dass sie bei einem Teamtermin waren. „Eintragen“ gibt ihnen die Rynke des Termins, ✕ lehnt ab. Beides kannst du kurz danach rückgängig machen.",
	"tour.organiser.newEvent":
		"Hier legst du Teamtermine an: Art, Datum und, wenn du willst, einen Namen. Ein Teamtraining bringt {teamTraining}\u00a0Teamrynke, ein Tag am Trainingswochenende {weekendDay}, ein Techniktraining {technique}.",
	"tour.organiser.newEvent.tourDays":
		"Die Tage der Tour de Paris trägst du auch hier ein. Sie bringen keine Rynke, aber allen, die du abhakst, das Abzeichen des Tages.",
	"tour.organiser.upcoming":
		"Ein kommender Termin: Rider sagen vorher, ob sie dabei sind. Die Zahl zeigt, wie viele zugesagt haben.",
	"tour.organiser.past":
		"Ein vergangener Termin: Öffne ihn und hake ab, wer da war; erst dann gibt es die Rynke. Graue Kästchen sind offene Meldungen. Warst du selbst dabei, tippe auf „Ich war auch dabei“.",
	"offline.title": "Keine Verbindung",
	"offline.body":
		"RynkePoints braucht eine Internetverbindung. Versuch es gleich noch einmal.",
	"push.body": "Neue Rynke – tippe zum Ansehen",
	"push.body.rise": "Neue Rynke: {rise}.",
	"push.body.riseMissing": "Neue Rynke: {rise}. Dir fehlen noch {missing}.",
	"push.rise.training": "+{n}\u00a0Trainingsrynke",
	"push.rise.team": "+{n}\u00a0Teamrynke",
	"notifications.heading": "Benachrichtigungen",
	"notifications.explain":
		"Dein Gerät meldet sich, sobald du neue Rynke oder Abzeichen bekommst – auch wenn die App zu ist.",
	"notifications.blocked":
		"Dein Gerät blockiert Benachrichtigungen für RynkePoints. Du kannst sie in den Einstellungen des Browsers oder Geräts erlauben.",
	"notifications.needsHomeScreen":
		"Auf dem iPhone gibt es Benachrichtigungen nur, wenn RynkePoints auf dem Home-Bildschirm liegt. Öffne es dann von dort.",
	"notifications.unsupported":
		"Dieser Browser kann keine Benachrichtigungen anzeigen.",
	"notifications.failed":
		"Das hat nicht geklappt. Versuch es bitte noch einmal.",

	// Feature 011: the app shell's sections, navigation and Settings groups.
	// Strava ships its white assets in English only, as with the others.
	"nav.label": "Bereiche",
	"nav.you": "Du",
	"nav.rides": "Fahrten",
	"nav.team": "Team",
	"nav.badges": "Abzeichen",
	"nav.organiser": "Orga",
	"nav.settings": "Einstellungen",
	"nav.settings.short": "Einst.",
	"shell.refresh": "Aktualisieren",
	"shell.title": "{section} – RynkePoints",
	"hero.training": "{n} Trainingsrynke",
	"hero.team": "{n} Teamrynke",
	"celebrate.training":
		"+{n}\u00a0Trainingsrynke seit deinem letzten Besuch 🎉",
	"celebrate.team": "+{n}\u00a0Teamrynke seit deinem letzten Besuch 🎉",
	"celebrate.both":
		"+{training}\u00a0Trainingsrynke und +{team}\u00a0Teamrynke seit deinem letzten Besuch 🎉",
	"settings.language": "Sprache",
	"theme.button": "Farbschema",
	"theme.menu.title": "Farbschema",
	"theme.menu.close": "Schließen",
	"theme.menu.note": "Gilt nur für dieses Gerät.",
	"theme.auto": "Automatisch",
	"theme.auto.hint": "Wie das Gerät: Rynke Tag oder Nacht",
	"theme.group.light": "Hell",
	"theme.group.dark": "Dunkel",
	"theme.group.contrast": "Hoher Kontrast",
	"theme.sparkle": "Glitzer",
	"theme.name.rynke-day": "Rynke Tag",
	"theme.name.baltic": "Ostsee",
	"theme.name.paris": "Paris",
	"theme.name.lilac": "Flieder",
	"theme.name.confetti": "Konfetti",
	"theme.name.rynke-night": "Rynke Nacht",
	"theme.name.night-ride": "Nachtfahrt",
	"theme.name.forest": "Wald",
	"theme.name.plum": "Pflaume",
	"theme.name.disco": "Disco",
	"theme.name.contrast-light": "Kontrast hell",
	"theme.name.contrast-dark": "Kontrast dunkel",
	"settings.account": "Konto",
	"settings.device": "Dieses Gerät",
	"settings.data": "Rynke und deine Daten",
	"settings.strava.broken": "Verbindung unterbrochen",
	"settings.logout.here": "Auf diesem Gerät",
	"settings.logoutEverywhere": "Überall abmelden",
	"settings.logoutEverywhere.sub": "Auf allen Geräten, auch diesem",
	"settings.shows": "Animationen",
	"settings.tour.rider": "Rundgang noch mal zeigen",
	"settings.tour.organiser": "Orga-Rundgang noch mal zeigen",
	"settings.about": "Über die App",
	"changelog.version": "Version\u00a0{version}",
	"changelog.title": "Was ist neu",
	"changelog.intro":
		"Was sich mit jeder Version geändert hat. Die Einträge sind auf Englisch.",
	"rynke.ride.why": "Warum?",
	"notifications.switch": "Benachrichtigungen auf diesem Gerät",
	"brand.poweredByStrava.srcDark": "/strava/en/powered-by-strava-white.svg",
	"brand.connectWithStrava.srcDark": "/strava/en/connect-with-strava-white.svg",

	"error.notFound.title": "Seite nicht gefunden",
	"error.notFound.body": "Diese Seite gibt es nicht.",
	"error.forbidden.title": "Anfrage abgelehnt",
	"error.forbidden.body":
		"Bitte lade die Seite neu und versuche es noch einmal.",

	"organiser.title": "Orga",
	"organiser.back": "Zurück zu den Terminen",
	"organiser.switch.label": "Orga-Ansichten",
	"organiser.switch.riders": "Rider",
	"organiser.switch.events": "Termine",
	"organiser.formerOrganiser": "ehemaliges Orga-Mitglied",
	"organiser.changedBy": "Zuletzt geändert von {name} am {date}",
	"organiser.error.unknown_kind": "Bitte eine Terminart wählen.",
	"organiser.error.invalid_date": "Bitte ein gültiges Datum eingeben.",
	"organiser.error.invalid_name": "Der Name darf höchstens 100 Zeichen haben.",
	"organiser.error.event_missing": "Diesen Termin gibt es nicht mehr.",
	"organiser.error.rider_not_connected":
		"Jemand ist ausgetreten oder muss sich erst neu verbinden.",
	"organiser.error.outside_season": "Das Datum liegt außerhalb der Saison.",
	"organiser.error.outside_window":
		"Das Datum liegt außerhalb des Qualifikationszeitraums.",
	"organiser.error.future_event":
		"Die Teilnahme lässt sich erst eintragen, wenn der Termin war.",
	"organiser.error.rider_not_listed":
		"Die Liste hat sich geändert. Bitte prüfen und noch einmal speichern.",
	"organiser.error.invalid_amount":
		"Bitte ganze Zahlen eingeben; mindestens eine darf nicht 0 sein.",
	"organiser.error.invalid_reason":
		"Bitte einen Grund mit höchstens 200 Zeichen angeben.",
	"organiser.error.correction_missing": "Diese Korrektur gibt es nicht mehr.",
	"organiser.done.created": "Termin angelegt.",
	"organiser.done.saved": "Gespeichert.",
	"organiser.done.deleted": "Termin gelöscht.",
	"organiser.done.attendance": "Teilnahme gespeichert.",
	"organiser.done.added": "Korrektur hinzugefügt.",
	"organiser.done.removed": "Korrektur entfernt.",
	"organiser.tourDay.heading": "Etappe {n} · Tour de Paris",
	"organiser.tourDay.lock":
		"Die Tour-Tage dieser Saison stehen fest: Datum und Art ändern sich nicht, und löschen lässt sich ein Tour-Tag nicht.",
	"organiser.stage.label": "Etappe",
	"organiser.stage.town": "Etappe endet in",
	"organiser.stage.km": "Kilometer",
	"organiser.stage.startFirst": "Start: {town}",
	"organiser.stage.startAfter": "Start: {town}, wo Etappe {n} endet",
	"organiser.stage.finish": "Ziel der Tour: das Velodrom",
	"organiser.stage.kmHint": "Ganze Kilometer, wie im Tourplan",
	"organiser.stage.preview": "So steht die Etappe auf der Team-Seite",
	"organiser.stage.previewNote":
		"Der Name kommt aus dem Ort der Etappe davor und diesem Ort.",
	"organiser.stage.previewNoKm":
		"Solange eine Etappe keine Kilometer hat, zeigt die Karte keine Kilometer-Summen.",
	"organiser.stage.previewCity":
		"Endet, wo sie beginnt: eine Runde durch {town}.",
	"organiser.stage.readonly":
		"Ort und Kilometer der Etappen tragen Admins ein.",
	"organiser.kind.tourDays": "Die Tour-Tage legt die App selbst an.",
	"organiser.error.tour_day":
		"Die Tour-Tage legt die App selbst an. Sie lassen sich nicht anlegen, ändern oder löschen.",
	"organiser.error.invalid_stage":
		"Bitte einen Ort mit höchstens 60 Zeichen und ganze Kilometer über 0 eingeben.",
	"organiser.events.heading": "Teamtermine dieser Saison",
	"organiser.events.none": "In dieser Saison gibt es noch keine Teamtermine.",
	"organiser.events.attendees": "{count}\u00a0Personen",
	"organiser.events.new": "Neuer Termin",
	"organiser.event.heading": "Termin bearbeiten",
	"organiser.field.kind": "Art",
	"organiser.field.date": "Datum",
	"organiser.field.name": "Name (optional)",
	"organiser.add": "Anlegen",
	"organiser.save": "Speichern",
	"organiser.event.delete": "Termin löschen…",
	"organiser.event.deleteWarning":
		"Das löscht den Termin und seine Teilnahmen; die Rynke der Rider passen sich an.",
	"organiser.event.deleteConfirm": "Ja, löschen",
	"organiser.attendance.heading": "Wer war dabei?",
	"organiser.attendance.save": "Teilnahme speichern",
	"organiser.attendance.profile": "Auf Strava ansehen",
	"organiser.attendance.future":
		"Die Teilnahme lässt sich eintragen, sobald der Termin war.",
	"organiser.attendance.none":
		"Noch ist niemand verbunden, der seine Daten mit dem Team teilt.",
	"organiser.riders.back": "Zurück zur Teamübersicht",
	"organiser.corrections.heading": "Korrekturen für {name}",
	"organiser.corrections.none": "Noch keine Korrekturen.",
	"organiser.corrections.new": "Neue Korrektur",
	"organiser.corrections.training": "{amount}\u00a0Trainingsrynke",
	"organiser.corrections.team": "{amount}\u00a0Teamrynke",
	"organiser.field.training": "Trainingsrynke (+ oder −, leer ist 0)",
	"organiser.field.team": "Teamrynke (+ oder −, leer ist 0)",
	"organiser.field.reason": "Grund",
	"organiser.corrections.remove": "Entfernen…",
	"organiser.corrections.removeWarning":
		"Das entfernt die Korrektur; die Rynke der Person passen sich an.",
	"organiser.corrections.removeConfirm": "Ja, entfernen",
	"organiser.corrections.outside":
		"Zählt nicht: Datum außerhalb des Qualifikationszeitraums",

	// Feature 016: the Team page (contracts/messages.md "Team page").
	"team.heading": "Team",
	"team.beforeWindow": "Rynke zählen ab dem {date}, dann füllt sich das hier.",
	"team.total.beforeWindow": "Rynke zählen ab dem {date}",
	"team.afterDeadline":
		"Rynke zählten bis zum {date}. In der neuen Saison füllt sich das hier wieder.",
	"team.total.afterDeadline": "Stand vom Stichtag, {date}",
	"rtp.title.before": "Auf nach Paris",
	"rtp.title.during": "Auf dem Weg nach Paris",
	"rtp.title.after": "Angekommen in Paris",
	"rtp.list.title": "Die Etappen",
	"rtp.sub.toVelodrom": "bis zum Velodrom",
	"rtp.sub.done": "gefahren",
	"rtp.sub.left": "noch bis zum Velodrom",
	"rtp.sub.starts": "geht's los",
	"rtp.sub.arrived": "angekommen",
	"rtp.sub.today": "heute {km}",
	"rtp.stages": {
		one: "{n} Etappe",
		other: "{n} Etappen",
	},
	"rtp.in": {
		one: "in {n} Tag",
		other: "in {n} Tagen",
	},
	"rtp.dayOf": "Tag {i} von {n}",
	"rtp.day": "Tag {n}",
	"rtp.today": "heute",
	"stage.unnamed": "Etappe {n}",
	"tour.velodrom": "Velodrom",
	"rtp.road.start": "Start {date}",
	"rtp.road.label": "{done} von {total} bis zum Velodrom",
	"rtp.road.labelNoKm": "Von {town} zum Velodrom",
	"rtp.check.done": "gefahren",
	"rtp.you.before":
		"Sag im Tab {events} Bescheid, an welchen Tagen du mitfährst.",
	"rtp.you.days": {
		one: "Du warst an {n} Tag dabei: {km}.",
		other: "Du warst an {n} Tagen dabei: {km}.",
	},
	"rtp.you.daysNoKm": {
		one: "Du warst an {n} Tag dabei.",
		other: "Du warst an {n} Tagen dabei.",
	},
	"rtp.you.badges": "Deine Tour-Abzeichen",
	"team.total.label": "{team}",
	"team.total.training": "{n} Trainingsrynke",
	"team.total.team": "{n} Teamrynke",
	"team.total.kind": "gemeinsam gesammelt",
	"team.total.thisWeek": "+{n} diese Woche 🔥",
	"team.kind.label": "Welche Rynke",
	"team.kind.training": "Training",
	"team.kind.team": "Team",
	"team.place": "Position {place} von {count} 🚴",
	"team.place.next": "Noch {n}\u00a0Rynke bis zum nächsten Platz",
	"team.place.lead": "Du liegst vorn. Nimm die anderen mit!",
	"team.peloton.heading": "Das Peloton 🚴",
	"team.peloton.hint": "Jede Münze ist ein Rider. Rechts fährt die Spitze.",
	"team.peloton.back": "Ende des Feldes",
	"team.peloton.front": "Spitze 🏁",
	"team.peloton.label":
		"{count} Rider zwischen {min} und {max}\u00a0Rynke; du hast {own}",
	"team.peloton.label.guest":
		"{count} Rider zwischen {min} und {max}\u00a0Rynke.",
	"team.peloton.you": "Du",
	"team.peloton.total": "{n}\u00a0Rynke",
	"team.peloton.breakaway": "Breakaway 🏁",
	"team.peloton.hint.breakaway":
		"Jede Münze ist ein Rider. Ganz rechts, hinter der Lücke, fährt der Breakaway.",
	"team.peloton.label.breakaway":
		"{count} Rider zwischen {min} und {max}\u00a0Rynke, davon {away} im Breakaway; du hast {own}",
	"team.peloton.label.breakaway.guest":
		"{count} Rider zwischen {min} und {max}\u00a0Rynke, davon {away} im Breakaway.",
	"team.list.heading": "Rangliste",
	"team.list.count": "{n}\u00a0Rider",
	"team.list.hint": "Ohne Namen. Die Linie zeigt die Saison bisher.",
	"team.list.scope": "Zeigen",
	"team.list.around": "Um dich herum",
	"team.list.everyone": "Alle",
	"team.list.ahead": "· · · {n} weitere vor dir · · ·",
	"team.list.behind": "· · · {n} weitere hinter dir · · ·",
	"team.list.you": "Du",
	"team.list.weeks": "Woche für Woche: {values}",
	"team.chart.heading": "Das Team, Woche für Woche",
	"team.chart.hint":
		"Die Balken zeigen, was das Team in jeder Woche gesammelt hat, die Linie alles zusammengezählt.",
	"team.chart.now": "diese Woche",
	"team.chart.label":
		"{kind} des Teams pro Woche und zusammengezählt, {weeks} Wochen, jetzt {total}",
	"team.chart.best": "Beste Teamwoche bisher: +{n} in der Woche bis {date} 🔥",
	"team.chart.table": "Alle Wochen",
	"team.chart.week": "Woche bis",
	"team.chart.total": "Gesamt",
	"team.chart.gain": "Plus",

	// Feature 032: the ride figures on /team (contracts/messages.md).
	"team.rankBy.label": "Rangliste nach",
	"team.rankBy.rynke": "Rynke",
	"team.rankBy.sessions": "Fahrten",
	"team.rankBy.km": "km",
	"team.rankBy.elevation": "Höhenmeter",
	"team.period.label": "Zeitraum",
	"team.period.season": "Saison",
	"team.period.month": "Monat",
	"team.period.week": "Woche",
	"team.ride.hint": "Ohne Namen. Es zählen dieselben Fahrten wie für Rynke.",
	"team.ride.session": "{n}\u00a0Fahrt",
	"team.ride.sessions": "{n}\u00a0Fahrten",
	"team.ride.km": "{n}\u00a0km",
	"team.ride.elevation": "{n}\u00a0Hm",
	"team.ride.by.sessions": "nach Fahrten",
	"team.ride.by.km": "nach Kilometern",
	"team.ride.by.elevation": "nach Höhenmetern",
	"team.ride.place.by": "{figure}, {period}",
	"team.ride.place.next": "Noch {n} bis zum nächsten Platz",
	"team.ride.place.lead": "Du liegst vorn.",
	"team.ride.yours": "Deine Zahlen, {period}: {sessions} · {km} · {elevation}",
	"team.ride.typical": "Typische Fahrt: {n}",
	"team.ride.typical.hint":
		"Die Hälfte der Fahrten ist länger, die Hälfte kürzer.",
	"team.ride.row.typical": "typisch {n}",
	"team.ride.teamLine":
		"Das Team, {period}: {km} · {sessions} · {elevation} · typische Fahrt {typical}",
	"team.ride.nobodyYet": "In diesem Zeitraum ist noch niemand gefahren.",
	"team.ride.bar": "{value} von {lead} an der Spitze",
	"team.ride.total.heading": "Die Kilometer des Teams",
	"team.ride.total.kind": "gemeinsam gefahren",
	"team.ride.total.thisWeek": "+{n}\u00a0km diese Woche 🔥",
	"team.ride.chart.heading": "Kilometer Woche für Woche",
	"team.ride.chart.hint":
		"Die Balken zeigen die Kilometer des Teams in jeder Woche, die Linie alles zusammengezählt.",
	"team.ride.chart.label":
		"Kilometer des Teams pro Woche und zusammengezählt, {weeks} Wochen, jetzt {total}",

	// Feature 016: the organiser overview (contracts/messages.md "Organiser overview").
	"organiser.overview.heading": "Teamübersicht",
	"organiser.overview.deadline": "Stichtag · {date}",
	"organiser.overview.daysLeft": "Noch {n} Tage ⏳",
	"organiser.overview.deadlinePassed": "Der Stichtag ist vorbei",
	"organiser.overview.beforeWindow":
		"Die Qualifikation beginnt am {date}. Bis dahin kann niemand zurückliegen, deshalb sind alle gut unterwegs.",
	"organiser.overview.qualified":
		"{n} von {count} haben ihr Trainingsziel erreicht 🎯",
	"organiser.overview.groups": "Gruppen",
	"organiser.overview.group.push": "Braucht Schwung",
	"organiser.overview.group.notYet": "Trainingsziel noch nicht erreicht",
	"organiser.overview.group.onTrack": "Gut unterwegs",
	"organiser.overview.group.in": "Trainingsziel erreicht",
	"organiser.overview.group.all": "Alle",
	"organiser.overview.showing": "Angezeigt: {group}",
	"organiser.overview.hint":
		"Der Strich auf jedem Balken zeigt das gleichmäßige Tempo bis zum Stichtag: heute {training} Training und {team} Team.",
	"organiser.overview.hint.noEvents":
		"Der Strich auf jedem Balken zeigt das gleichmäßige Tempo bis zum Stichtag: heute {training} Training.",
	"organiser.overview.hint.percent":
		"Der Strich auf jedem Balken zeigt das gleichmäßige Tempo bis zum Stichtag: heute {training} vom Training und {team} vom Team.",
	"organiser.overview.hint.percent.noEvents":
		"Der Strich auf jedem Balken zeigt das gleichmäßige Tempo bis zum Stichtag: heute {training} vom Training.",
	"organiser.overview.training.percent": "Training {n}",
	"organiser.overview.team.percent": "Team {n}",
	"organiser.overview.behind.training": "Training hinter dem Tempo",
	"organiser.overview.behind.team": "Team hinter dem Tempo",
	"organiser.overview.reason.outdoor": "Noch zu wenig Training draußen",
	"organiser.overview.training": "Training {n} von {threshold}",
	"organiser.overview.team": "Team {n} von {threshold}",
	"organiser.overview.outdoor": "Training draußen {n} von {required}",
	"organiser.overview.toGo.training": "Noch {n} Training",
	"organiser.overview.toGo.team": "Noch {n} Team",
	"organiser.overview.toGo.outdoor": "Noch {n} Training draußen",
	"organiser.overview.toGo.short": "noch {n}",
	"organiser.overview.behind": "hinter dem Tempo",
	"organiser.overview.breakdown": "Woher die Rynke kommen",
	"organiser.overview.correct": "Rynke korrigieren",
	"organiser.overview.correct.label": "Rynke korrigieren für {name}",
	"organiser.overview.profile.opens": "(auf Strava, öffnet in neuem Fenster)",
	"organiser.overview.importing": "Import läuft noch",
	"organiser.overview.distance": "Distanz {n}",
	"organiser.overview.elevation": "Höhenmeter {n}",
	"organiser.overview.event":
		"{kind}: {attended}× → {training} Training, {team} Team",
	"organiser.overview.corrections":
		"Korrekturen {training} Training, {team} Team",
	"organiser.overview.corrections.noEvents": "Korrekturen {training} Training",
	"organiser.overview.virtual": "Virtuelle Fahrten {n} % vom Training",
	"organiser.overview.amounts": "{training} Training, {team} Team",
	"organiser.overview.amounts.noEvents": "{training} Training",
	"organiser.overview.percent": "{n} %",
	"organiser.overview.qualifiedList": "Trainingsziel erreicht 🎯",
	"organiser.overview.qualifiedHint":
		"Beide Schwellen und der Anteil draußen erreicht.",
	"organiser.overview.qualifiedHint.noEvents":
		"Trainingsschwelle und der Anteil draußen erreicht.",
	"organiser.overview.nobodyYet":
		"Noch hat niemand das Trainingsziel erreicht.",
	"organiser.overview.deadlineList":
		"Trainingsziel am Stichtag erreicht · {date}",
	"organiser.overview.deadlineNobody":
		"Am Stichtag hatte niemand das Trainingsziel erreicht.",
	"organiser.overview.deadlineChanged": "Seit dem Stichtag geändert",
	"organiser.overview.deadlineLost": "Nicht mehr erreicht",
	"organiser.overview.deadlineGained": "Seitdem erreicht",
	"organiser.overview.deadlineTraining": "Training {was} → {now}",
	"organiser.overview.deadlineTeam": "Team {was} → {now}",
	"organiser.overview.none": "Noch teilt niemand Rynke mit dem Team.",
	"organiser.overview.column.name": "Wer",
	"organiser.overview.column.group": "Gruppe",
	"organiser.overview.column.training": "Training",
	"organiser.overview.column.team": "Team",
	"organiser.overview.column.distance": "Distanz",
	"organiser.overview.column.elevation": "Höhenmeter",
	"organiser.overview.column.corrections": "Korrekturen",
	"organiser.overview.column.rynke": "Rynke",
	"organiser.overview.column.virtual": "Virtuell",
	"organiser.overview.column.sessions": "Fahrten",
	"organiser.overview.column.typical": "typisch",
	"organiser.overview.column.typical.hint":
		"Typische Fahrt: die Hälfte der Fahrten ist länger, die Hälfte kürzer",
	"organiser.overview.typical": "typisch {n}\u00a0km",
	"organiser.overview.sessions": "Fahrten {n}",
	"organiser.overview.sessions.typical":
		"Fahrten {n}, typisch {typical}\u00a0km",

	// Feature 013: the Abzeichen section (contracts/badge-messages.md). Badge
	// names of a team with its own are in teams/<id>/badge-names.<locale>.ts; the
	// common ones are the badge.name.<id> messages at the end.
	"badges.heading": "Abzeichen",
	"badges.personal.newest": "Deine Abzeichen",
	"badges.personal.all": "Alle deine Abzeichen ({n})",
	"badges.team.newest": "Team-Abzeichen",
	"badges.team.all": "Alle Team-Abzeichen ({n})",
	"badges.switch.group": "Wessen Abzeichen",
	"badges.switch.personal": "Deine",
	"badges.switch.team": "Team",
	"badges.switch.scope": "Zeigen",
	"badges.switch.newest": "Neueste",
	"badges.switch.all": "Alle",
	"badges.empty": "Noch kein Abzeichen – deine erste Fahrt bringt dich näher.",
	"badges.missing": "Noch {value}",
	"badges.at": "Ab {value}",
	"badges.next": "Nächstes Abzeichen",
	"badges.first": "Erstes Abzeichen",
	"badges.earnedOn": "erreicht am {date}",
	"badges.close": "Schließen",
	"badges.share.button": "Teilen",
	"badges.share.title": "Abzeichen teilen",
	"badges.share.label": "„{name}“ teilen",
	"badges.share.formatLegend": "Als",
	"badges.share.format.story": "Story",
	"badges.share.format.gif": "GIF",
	"badges.share.format.image": "Bild",
	"badges.share.shiny": "Glitzernd",
	"badges.share.pickPhoto": "Foto wählen",
	"badges.share.photoPrivate": "Dein Foto bleibt auf deinem Gerät.",
	"badges.share.photoUnreadable":
		"Dieses Foto kann dein Browser nicht öffnen. Nimm ein anderes.",
	"badges.share.hintTouch":
		"Abzeichen mit einem Finger verschieben, mit zwei Fingern drehen oder größer und kleiner ziehen.",
	"badges.share.hintMouse":
		"Abzeichen mit der Maus verschieben, am Punkt in der Ecke drehen oder größer und kleiner ziehen.",
	"badges.share.turn": "Abzeichen drehen oder Größe ändern",
	"badges.share.recording": "Wird gerendert …",
	"badges.share.send": "Teilen …",
	"badges.share.save": "Speichern",
	"badges.share.copy": "Kopieren",
	"badges.share.saved": "Gespeichert.",
	"badges.share.copied": "Kopiert: zum Einfügen bereit.",
	"badges.share.failed": "Das ging hier nicht. Speichern geht immer.",
	"badges.share.text": "Neues Abzeichen: {name} ({value}) 🐒",
	"badges.label": "{name}, {value}",
	"badges.reveal.one": "Neues Abzeichen: {name}",
	"badges.reveal.many": "{n} neue Abzeichen",
	"badges.category.distance": "Distanz",
	"badges.category.elevation": "Höhenmeter",
	"badges.category.team_events": "Teamtermine",
	"badges.category.technique": "Techniktraining",
	"badges.category.training_rynke": "Trainings-Rynke",
	"badges.category.run_length": "Längster Lauf",
	"badges.category.running": "Laufen gesamt",
	"badges.category.ride_length": "Längste Fahrt",
	"badges.category.virtual_rides": "Virtuell",
	"badges.category.swim_length": "Längstes Schwimmen",
	"badges.category.swimming": "Schwimmen gesamt",
	"badges.category.winter_november": "Winter: November",
	"badges.category.winter_december": "Winter: Dezember",
	"badges.category.winter_january": "Winter: Januar",
	"badges.category.winter_february": "Winter: Februar",
	"badges.category.surprise": "Überraschungen",
	"badges.category.team_training_rynke": "Trainings-Rynke gemeinsam",
	"badges.category.team_distance": "Kilometer gemeinsam",
	"badges.category.team_elevation": "Höhenmeter gemeinsam",
	"badges.category.team_running": "Laufen gemeinsam",
	"badges.category.big_training": "Große Ausfahrt",
	"badges.category.attendances": "Teilnahmen",
	"badges.category.tour_de_paris": "Tour de Paris",
	"badges.category.team_surprise": "Team-Überraschungen",
	"badges.about.distance": "Rad-Kilometer mit Trainings-Rynke.",
	"badges.about.elevation": "Alle Höhenmeter mit Trainings-Rynke.",
	"badges.about.team_events": "Jeder Teamtermin mit dir.",
	"badges.about.technique": "Eins fürs erste, eins für beide.",
	"badges.about.training_rynke": "Alle deine Trainings-Rynke.",
	"badges.about.run_length": "Längster Lauf am Stück, draußen.",
	"badges.about.running": "Deine Lauf-Kilometer draußen.",
	"badges.about.ride_length": "Längste Fahrt mit Trainings-Rynke.",
	"badges.about.virtual_rides": "Kilometer auf der Rolle und virtuell.",
	"badges.about.swim_length": "Längstes Schwimmen am Stück.",
	"badges.about.swimming": "Alle Schwimm-Kilometer.",
	"badges.about.winter_november": "November-Tage mit Fahrt draußen, ab 2 km.",
	"badges.about.winter_december": "Dezember-Tage mit Fahrt draußen, ab 2 km.",
	"badges.about.winter_january": "Januar-Tage mit Fahrt draußen, ab 2 km.",
	"badges.about.winter_february": "Februar-Tage mit Fahrt draußen, ab 2 km.",
	"badges.about.surprise": "?",
	"badges.about.team_training_rynke": "Trainings-Rynke aller Rider.",
	"badges.about.team_distance": "Die Rad-Kilometer des ganzen Teams.",
	"badges.about.team_elevation": "Die Rad-Höhenmeter des ganzen Teams.",
	"badges.about.team_running": "Die Lauf-Kilometer des ganzen Teams.",
	"badges.about.big_training": "Rekord: Rider an einem Termin.",
	"badges.about.attendances": "Teilnahmen aller Rider zusammen.",
	"badges.about.tour_de_paris": "Jeder Tag der Tour mit dir.",
	"badges.about.team_surprise": "?",
	"badges.for.distance": "Du bist in dieser Saison {value} Rad gefahren.",
	"badges.for.elevation":
		"Du bist in dieser Saison mit dem Rad {value} bergauf gefahren.",
	"badges.for.team_events":
		"Du hast in dieser Saison {value} des Teams besucht.",
	"badges.for.technique":
		"Du hast in dieser Saison {value} zur Fahrtechnik besucht.",
	"badges.for.training_rynke":
		"Du hast in dieser Saison {value} im Training gesammelt.",
	"badges.for.run_length":
		"Dein längster Lauf dieser Saison: {value} am Stück.",
	"badges.for.running": "Du bist in dieser Saison {value} gelaufen.",
	"badges.for.ride_length":
		"Deine längste Fahrt dieser Saison: {value} am Stück.",
	"badges.for.virtual_rides":
		"Du bist in dieser Saison {value} virtuell gefahren.",
	"badges.for.swim_length":
		"Dein längstes Schwimmen dieser Saison: {value} am Stück.",
	"badges.for.swimming": "Du bist in dieser Saison {value} geschwommen.",
	"badges.for.winter_november": "Im November: {value} draußen auf dem Rad.",
	"badges.for.winter_december": "Im Dezember: {value} draußen auf dem Rad.",
	"badges.for.winter_january": "Im Januar: {value} draußen auf dem Rad.",
	"badges.for.winter_february": "Im Februar: {value} draußen auf dem Rad.",
	"badges.for.team_training_rynke":
		"Alle Rider zusammen haben in dieser Saison {value} im Training gesammelt.",
	"badges.for.team_distance":
		"Alle Rider zusammen sind in dieser Saison {value} Rad gefahren.",
	"badges.for.team_elevation":
		"Alle Rider zusammen sind in dieser Saison {value} bergauf gefahren.",
	"badges.for.team_running":
		"Alle Rider zusammen sind in dieser Saison {value} gelaufen.",
	"badges.for.big_training":
		"{value} waren bei einem einzigen Teamtermin zusammen dabei.",
	"badges.for.attendances":
		"Alle Teamtermine dieser Saison zusammen hatten {value}: Jeder Rider bei jedem Termin zählt eins.",
	"badges.tourDay.for": "Tag {day} der Tour de Paris – der Ort folgt.",
	"badges.value.km": "{n}\u00a0km",
	"badges.value.m": "{n}\u00a0m",
	"badges.value.rynke": "{n}\u00a0Rynke",
	"badges.value.events": { one: "{n}\u00a0Termin", other: "{n}\u00a0Termine" },
	"badges.value.trainings": {
		one: "{n}\u00a0Training",
		other: "{n}\u00a0Trainings",
	},
	"badges.value.riders": { one: "{n}\u00a0Rider", other: "{n}\u00a0Rider" },
	"badges.value.attendances": {
		one: "{n}\u00a0Teilnahme",
		other: "{n}\u00a0Teilnahmen",
	},
	"badges.value.days": { one: "{n}\u00a0Tag", other: "{n}\u00a0Tage" },
	"badges.value.tourDay": "Tag\u00a0{n}",
	"badges.surprise.new-year": "Neujahr",
	"badges.surprise.new-year.for": "Du warst am Neujahrstag unterwegs.",
	"badges.surprise.christmas-eve": "Heiligabend",
	"badges.surprise.christmas-eve.for": "Du warst an Heiligabend unterwegs.",
	"badges.surprise.christmas": "Weihnachten",
	"badges.surprise.christmas.for":
		"Du warst an den Weihnachtsfeiertagen unterwegs.",
	"badges.surprise.night-owl": "Nachteule",
	"badges.surprise.night-owl.for":
		"Du bist zwischen 21:30 und 3 Uhr losgefahren.",
	"badges.surprise.early-bird": "Frühaufsteher",
	"badges.surprise.early-bird.for": "Du bist zwischen 3 und 6 Uhr losgefahren.",
	"badges.surprise.rest-day": "Ruhetag",
	"badges.surprise.rest-day.for":
		"Eine Woche lang jeden Tag aktiv – und dann einen Tag Pause. Verdient!",
	"badges.surprise.day-off": "Teampause",
	"badges.surprise.day-off.for":
		"Ein Tag, an dem das ganze Team die Füße hochgelegt hat.",
	"badges.surprise.all-out": "Alle draußen",
	"badges.surprise.all-out.for":
		"Ein Tag, an dem wirklich alle unterwegs waren.",
	"badges.surprise.round-the-clock": "Rund um die Uhr",
	"badges.surprise.round-the-clock.for":
		"Zu jeder Stunde eines Tages war jemand aus dem Team unterwegs.",
	"badges.surprise.relay": "Staffelstab",
	"badges.surprise.relay.for":
		"30 Tage am Stück war jeden Tag jemand aus dem Team aktiv.",
	"badges.surprise.new-years-eve": "Silvesterrunde",
	"badges.surprise.new-years-eve.for":
		"Mindestens fünf aus dem Team waren an Silvester unterwegs.",
	"badges.surprise.sunday-outing": "Sonntagsausflug",
	"badges.surprise.sunday-outing.for":
		"Mindestens zehn aus dem Team an einem Sonntag ohne Teamtermin.",
	"badges.surprise.sunday-outing.for.noEvents":
		"Mindestens zehn aus dem Team am selben Sonntag unterwegs.",
	"badges.surprise.festive-500": "Festive 500",
	"badges.surprise.festive-500.for":
		"Zwischen Heiligabend und Silvester 500 Kilometer gefahren.",
	"badges.surprise.stage-rider": "Etappenfahrer",
	"badges.surprise.stage-rider.for":
		"Drei Tage am Stück je 100 Kilometer – wie auf der Tour.",
	"badges.surprise.triathlon": "Dreikampf",
	"badges.surprise.triathlon.for":
		"Radfahren, Laufen und Schwimmen an einem Tag.",
	"badges.surprise.pi-day": "Kreiszahl",
	"badges.surprise.pi-day.for":
		"Am Pi-Tag, dem 14. März, mindestens 31,4 Kilometer am Stück gefahren.",
	"badges.surprise.solstice": "Sonnenwende",
	"badges.surprise.solstice.for":
		"Draußen gefahren am kürzesten oder am längsten Tag des Jahres.",
	"badges.surprise.easter": "Ostern",
	"badges.surprise.easter.for": "An Ostern unterwegs gewesen.",
	"badges.surprise.everesting": "Everesting",
	"badges.surprise.everesting.for":
		"In einem Monat 8.848 Höhenmeter gesammelt – einmal Mount Everest.",
	"badges.surprise.winter-sleep": "Winterschlaf",
	"badges.surprise.winter-sleep.for":
		"Deine erste Ausfahrt draußen im neuen Jahr.",
	"badges.surprise.festive-team": "Festive Team",
	"badges.surprise.festive-team.for":
		"Zwischen Heiligabend und Silvester ist das ganze Team gefahren.",
	"badges.value.half": "Halbmarathon",
	"badges.value.piRun": "Pi-Run",
	"badges.value.marathon": "Marathon",
	"notification.badge": "Neues Abzeichen: {name} 🏅",
	"notification.badges": "{n} neue Abzeichen 🏅",
	"notification.teamBadge": "Neues Team-Abzeichen: {name} 🏅",
	"notification.teamBadges": "{n} neue Team-Abzeichen 🏅",

	"privacy.link": "Datenschutz und Kontakt",
	"privacy.title": "Datenschutz",
	"privacy.updated": "Stand: {date}",
	"privacy.intro":
		"Hier steht, welche Daten RynkePoints verarbeitet, wozu, wer sie sieht, wie lange sie gespeichert werden und welche Rechte du hast.",
	"privacy.controller.heading": "Verantwortlich und Kontakt",
	"privacy.controller.body":
		"Verantwortlich für die Datenverarbeitung in RynkePoints ist:",
	"privacy.contact.body":
		"Für Fragen, Hilfe, Auskunft oder Löschung schreib an {email}.",
	"privacy.purpose.heading": "Wozu RynkePoints Daten verarbeitet",
	"privacy.purpose.body":
		"RynkePoints ist die Trainings-App von {team}. Sie liest die Eckdaten deiner Aktivitäten aus Strava, macht daraus Rynke (Trainingspunkte) und Abzeichen und zeigt sie dir, dem Team und den Organisatoren. Es gibt keine Werbung, keine Zahlungen, kein Tracking und keine Analyse-Werkzeuge. Daten werden weder verkauft noch weitergegeben und nicht für KI oder maschinelles Lernen verwendet.",
	"privacy.strava.heading": "Daten aus Strava",
	"privacy.strava.rider":
		"Zu dir: deine Strava-Athleten-ID, dein Vorname, die Berechtigungen, die du erteilt hast, und die Zugangsschlüssel (Tokens), verschlüsselt gespeichert.",
	"privacy.strava.rides":
		"Zu jeder Radfahrt: Aktivitäts-ID, Titel, Sportart, Startzeit und Zeitzone, Distanz, Bewegungs- und Gesamtzeit, Höhenmeter und ob sie manuell eingetragen, auf dem Rollentrainer gefahren, privat oder von Strava markiert ist.",
	"privacy.strava.runsSwims":
		"Zu jedem Lauf und jedem Schwimmen nur Aktivitäts-ID, Startzeit, Distanz und ob sie privat ist, für die Lauf- und Schwimmabzeichen.",
	"privacy.strava.private":
		"Gespeichert werden nur Aktivitäten ab Saisonbeginn, private („Nur du“) nur, wenn du die Berechtigung dafür erteilt hast.",
	"privacy.strava.never":
		"Nie gelesen oder gespeichert werden GPS-Spuren, Karten, Routen, Segmente, Fotos, Beschreibungen, Herzfrequenz, Leistung, Trittfrequenz, Kalorien oder andere Gesundheitsdaten, deine Follower und Daten anderer Athleten.",
	"privacy.strava.how":
		"Neue, geänderte und gelöschte Aktivitäten meldet Strava von selbst; RynkePoints fragt nicht regelmäßig nach. Einmal am Tag prüft RynkePoints, ob du noch Mitglied im Strava-Club des Teams bist.",
	"privacy.team.heading": "Daten vom Team und daraus berechnet",
	"privacy.team.body":
		"Die Organisatoren tragen ein, an welchen Teamterminen du teilgenommen hast, und können deine Rynke mit Grund und Datum korrigieren. Du kannst selbst melden, bei welchen Teamterminen du dabei bist oder warst; die Organisatoren sehen das und entscheiden, ob sie dich eintragen. Gespeichert wird auch, wer das wann geändert hat.",
	"privacy.team.body.noEvents":
		"Die Organisatoren können deine Rynke mit Grund und Datum korrigieren. Gespeichert wird auch, wer das wann geändert hat.",
	"privacy.team.derived":
		"Aus all dem berechnet RynkePoints deine Rynke, deine Abzeichen und welche Fahrten warum zählen.",
	"privacy.team.deadline":
		"Nach dem Stichtag hält RynkePoints für die Organisatoren fest, ob du das Trainingsziel erreicht hattest und wie viele Rynke du dann hattest. Das wird gelöscht, wenn die nächste Saison beginnt.",
	"privacy.team.rideFigures":
		"Aus deinen gewerteten Fahrten zählt RynkePoints Fahrten, Kilometer und Höhenmeter pro Saison, Monat und Woche für das Ranking ohne Namen, und deine typische Fahrt, die nur du und die Orga sehen. Die Orga sieht deine Fahrten pro Saison und Tag mit deinem Vornamen.",
	"privacy.technical.heading": "Technisch nötige Daten",
	"privacy.technical.cookies":
		"Cookies: „rp_session“ hält dich angemeldet, bis 180 Tage nach deinem letzten Besuch; „rp_oauth_state“ schützt die Anmeldung bei Strava für 10 Minuten; „rp_lang“ merkt sich eine gewählte Sprache für ein Jahr. Andere Cookies und Tracker gibt es nicht.",
	"privacy.technical.push":
		"Benachrichtigungen sind freiwillig und gelten pro Gerät. Gespeichert wird nur die Adresse, die der Push-Dienst deines Geräts oder Browsers vergibt. Die Benachrichtigung selbst ist leer: Was sie anzeigt, holt dein Gerät direkt bei RynkePoints. Die Adresse wird gelöscht, wenn du Benachrichtigungen ausschaltest, dich auf dem Gerät abmeldest oder gehst.",
	"privacy.technical.logs":
		"Server-Protokolle enthalten nur Kennungen wie Athleten- und Aktivitäts-IDs und die Art eines Fehlers, nie Zugangsschlüssel oder Aktivitätsdaten. IP-Adressen speichert RynkePoints nicht.",
	"privacy.technical.oneTeam":
		"Bei RynkePoints fährst du immer für ein Team. Deshalb fragt ein Team beim Verbinden die anderen Teams, ob du schon für eines von ihnen fährst. Es erfährt nur ja oder nein, nie welches Team, und speichert die Antwort nicht. Wechselst du das Team, löscht das Team, das du verlässt, alles über dich.",
	// What the shared gateway keeps for routing (feature 046 FR-014).
	"privacy.technical.gateway":
		"Alle Teams teilen sich eine Verbindung zu Strava, und Strava schickt seine Meldungen zu deinen Aktivitäten an eine gemeinsame Adresse. Sie gibt jede Meldung nur an das Team oder die Teams weiter, zu denen du gehörst. Dafür speichert sie deine Strava-Athleten-ID zusammen mit diesen Teams, sonst nichts. Gespeichert wird in der EU, sehen können das nur die Leute, die RynkePoints betreuen, und gelöscht wird es, wenn du gehst, spätestens einen Tag später.",
	"privacy.visibility.heading": "Wer was sieht",
	"privacy.visibility.you":
		"Du siehst deine eigenen Aktivitäten mit Titel, deine Rynke und deine Abzeichen. Die Titel sieht sonst niemand.",
	"privacy.visibility.team":
		"Das übrige Team sieht deine Rynke, insgesamt und pro Woche, ohne deinen Namen. Deine Kilometer und Höhenmeter und an welchen Tagen und zu welcher Stunde du aktiv bist zählen ohne Namen zu den Teamsummen und Team-Abzeichen.",
	"privacy.visibility.organisers":
		"Die Organisatoren sehen deinen Vornamen, deine Rynke und woher sie kommen, was dir noch fehlt, ob du dein Trainingsziel erreicht hast, deine Teamtermine und Korrekturen bei welchen Teamterminen du gemeldet hast, dass du dabei bist oder warst, und deine Kilometer draußen und virtuell und deine Höhenmeter als Summen pro Tag, aber keine einzelnen Aktivitäten.",
	"privacy.visibility.organisers.noEvents":
		"Die Organisatoren sehen deinen Vornamen, deine Rynke und woher sie kommen, was dir noch fehlt, ob du dein Trainingsziel erreicht hast, ihre Korrekturen und deine Kilometer draußen und virtuell und deine Höhenmeter als Summen pro Tag, aber keine einzelnen Aktivitäten.",
	"privacy.visibility.public":
		"Nichts davon ist öffentlich: Jede Seite mit diesen Daten verlangt eine Anmeldung mit Strava.",
	"privacy.legal.heading": "Rechtsgrundlagen",
	"privacy.legal.body":
		"Das Lesen deiner Strava-Daten und das Teilen deiner Rynke wie beschrieben beruhen auf deiner Einwilligung, die du vor dem Verbinden gibst (Art. 6 Abs. 1 lit. a DSGVO). Teamtermine, Korrekturen, die technisch nötigen Cookies und die Protokolle beruhen auf dem berechtigten Interesse, das Training des Teams zu organisieren und die App sicher zu betreiben (Art. 6 Abs. 1 lit. f DSGVO; für Cookies § 25 Abs. 2 TDDDG).",
	"privacy.legal.body.noEvents":
		"Das Lesen deiner Strava-Daten und das Teilen deiner Rynke wie beschrieben beruhen auf deiner Einwilligung, die du vor dem Verbinden gibst (Art.\u00a06 Abs.\u00a01 lit.\u00a0a DSGVO). Korrekturen, die technisch nötigen Cookies und die Protokolle beruhen auf dem berechtigten Interesse, das Training des Teams zu organisieren und die App sicher zu betreiben (Art.\u00a06 Abs.\u00a01 lit.\u00a0f DSGVO; für Cookies §\u00a025 Abs.\u00a02 TDDDG).",
	"privacy.retention.heading": "Wie lange gespeichert wird",
	"privacy.retention.body":
		"Deine Daten bleiben gespeichert, solange du verbunden bist, und folgen dabei Strava: Löschst du eine Aktivität in Strava oder machst sie privat, ohne die Berechtigung dafür erteilt zu haben, verschwindet sie auch hier, sobald Strava das meldet, meist innerhalb von Minuten. Aktivitäten von vor dem Saisonbeginn werden gelöscht.",
	"privacy.retention.deletion":
		"Alle Daten zu dir werden auf einmal gelöscht, und der Zugang bei Strava wird widerrufen, wo er noch gilt, wenn du dich in der App trennst, RynkePoints in deinen Strava-Einstellungen entfernst, den Strava-Club des Teams verlässt (innerhalb von 24 Stunden) oder eine unterbrochene Verbindung nicht innerhalb von 7 Tagen erneuerst.",
	"privacy.retention.backups":
		"Danach bleiben die Daten höchstens 7 Tage in den automatischen Sicherungen der Datenbank und verschwinden dann. Server-Protokolle löscht Cloudflare nach höchstens 7 Tagen.",
	"privacy.album":
		"Am Ende jeder Saison erstellen wir für alle im Team ein Saisonalbum als PDF – aus den Daten, die du in der App siehst, und Summen über das ganze Team. Das geschieht auf dem Rechner der verantwortlichen Person, nicht bei Cloudflare. Dein Album bekommst nur du, danach wird es gelöscht.",
	"privacy.recipients.heading": "Wer die Daten verarbeitet",
	"privacy.recipients.cloudflare":
		"RynkePoints läuft bei Cloudflare, Inc. als Auftragsverarbeiter: Webserver, Warteschlange und Datenbank. Cloudflare verarbeitet dabei technisch bedingt deine IP-Adresse, um die Seiten auszuliefern und vor Angriffen zu schützen. Cloudflare hat Rechenzentren weltweit, auch in den USA; für Übermittlungen dorthin ist Cloudflare nach dem EU-US Data Privacy Framework zertifiziert, und es gelten die EU-Standardvertragsklauseln.",
	"privacy.recipients.push":
		"Die Push-Dienste der Geräte- und Browserhersteller (etwa Google, Apple, Mozilla, Microsoft) erhalten nur leere Benachrichtigungen an die Adresse deines Geräts.",
	"privacy.recipients.strava":
		"Für die Daten in deinem Strava-Konto ist Strava selbst verantwortlich. Es gilt die {stravaPrivacy}; sie hat Vorrang, wenn sie dieser Erklärung widerspricht.",
	"privacy.recipients.stravaPrivacy": "Datenschutzerklärung von Strava",
	"privacy.recipients.usage":
		"Strava kann Nutzungsdaten darüber erheben, wie RynkePoints die Strava-Schnittstelle nutzt, und sie für beliebige geschäftliche Zwecke verwenden, etwa um die Schnittstelle und die Strava-Plattform zu verbessern, Support zu leisten oder die Einhaltung seiner Bedingungen zu prüfen.",
	"privacy.links.heading": "Links zu Strava",
	"privacy.links.body":
		"Links zu Strava führen auf Seiten, die Strava betreibt und für deren Inhalt allein Strava verantwortlich ist. RynkePoints macht sich diese Inhalte nicht zu eigen und hat keinen Einfluss auf sie. Erfahren wir von rechtswidrigen Inhalten auf einer verlinkten Seite, entfernen wir den Link.",
	"privacy.rights.heading": "Deine Rechte",
	"privacy.rights.body":
		"Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch (Art. 15 bis 21 DSGVO). Deine Einwilligung kannst du jederzeit widerrufen, am einfachsten, indem du dich in der App trennst; was bis dahin geschah, bleibt rechtmäßig. Du kannst dich außerdem bei einer Datenschutz-Aufsichtsbehörde beschweren, insbesondere dort, wo du wohnst. Für alle Anliegen erreichst du uns unter {email}.",
	"privacy.changes.heading": "Änderungen",
	"privacy.changes.body":
		"Ändert sich, welche Daten RynkePoints liest oder wer sie sieht, bitten wir dich erneut um deine Einwilligung, bevor die App dir wieder etwas zeigt.",
	// Feature 019: team-event reports (contracts/messages.md).
	"nav.events": "Termine",
	"nav.organiser.open": "Orga, {n} offene Meldungen",
	"events.heading": "Teamtermine 📅",
	"events.until": "bis {date}",
	"events.note.title": "Melde dich hier selbst an",
	"events.note.body":
		"Deine Teilnahme an Teamterminen können wir noch nicht aus Spond oder Strava übernehmen. Sag hier Bescheid, bei welchen Terminen du dabei bist oder warst.",
	"events.upcoming": "Demnächst",
	"events.upcoming.hint":
		"„Bin dabei“ sagt der Orga nur Bescheid. Rynke gibt es erst, wenn der Termin vorbei ist und die Orga dich eingetragen hat. Bis dahin kannst du jederzeit wieder absagen.",
	"events.upcoming.none": "Noch sind keine Teamtermine geplant.",
	"events.past": "Vorbei",
	"events.past.none": "In dieser Saison war noch kein Teamtermin.",
	"events.past.all": "Alle zeigen",
	"events.amount.team": "+{n} Team",
	"events.amount.training": "+{n} Training",
	"events.join": "Bin dabei",
	"events.joined.label": "Bin dabei. Antippen, um abzusagen.",
	"events.report": "Ich war dabei",
	"events.reported.label":
		"Ich war dabei, gemeldet. Antippen, um zurückzuziehen.",
	"events.attended": "Du warst dabei",
	"events.caption.open": "Dabei?",
	"events.caption.joined": "Dabei",
	"events.caption.reported": "Gemeldet",
	"events.caption.attended": "Eingetragen",
	"events.error.already_attending":
		"Du bist bei diesem Termin schon eingetragen.",
	"events.error.event_missing": "Diesen Termin gibt es nicht mehr.",
	"organiser.switch.events.open": "Termine, {n} offene Meldungen",
	"organiser.requests.heading": {
		one: "{n} offene Meldung ⏳",
		other: "{n} offene Meldungen ⏳",
	},
	"organiser.requests.intro": {
		one: "Rider sagen, sie waren dabei – bei einem Termin.",
		other: "Rider sagen, sie waren dabei – bei {n} Terminen.",
	},
	"organiser.requests.open": "Termin öffnen",
	"organiser.requests.confirm": "Eintragen",
	"organiser.requests.confirm.label": "{name} bei {event} eintragen",
	"organiser.requests.deny": "Ablehnen",
	"organiser.requests.deny.label": "Meldung von {name} bei {event} ablehnen",
	"organiser.requests.confirmAll": "Alle {n} eintragen",
	"organiser.requests.wants": "⏳ Will eingetragen werden: {event}",
	"organiser.done.confirmed": "{names} eingetragen.",
	"organiser.done.denied": "Meldung von {names} abgelehnt.",
	"organiser.done.undone": "Rückgängig gemacht.",
	"organiser.done.attendance.reports":
		"Gespeichert: {yes} eingetragen, {no} abgelehnt, {open} offen.",
	"organiser.undo": "Rückgängig",
	"organiser.error.request_settled":
		"Diese Meldung hat schon jemand anders erledigt.",
	"organiser.error.undo_expired":
		"Das lässt sich nicht mehr rückgängig machen.",
	"organiser.events.attendees.you": "{count}\u00a0Personen, inklusive dir",
	"organiser.events.intents": "{count} zugesagt",
	"organiser.events.open": "⏳ {count} offen",
	"organiser.events.self": "Ich war auch dabei",
	"organiser.events.upcoming": "Demnächst",
	"organiser.events.past": "Vorbei",
	"organiser.attendance.headingFuture": "Wer kommt?",
	"organiser.attendance.count": "{count} dabei",
	"organiser.attendance.countFuture": "{count} zugesagt",
	"organiser.attendance.legend": "Was die Kästchen zeigen",
	"organiser.attendance.legend.empty": "Leer – nicht dabei",
	"organiser.attendance.legend.grey": "Grau – Meldung, noch offen",
	"organiser.attendance.legend.greyFuture": "Grau – zugesagt",
	"organiser.attendance.legend.checked": "Haken – dabei, gibt Rynke",
	"organiser.attendance.confirmAll": "Alle {n} Meldungen eintragen",
	"organiser.attendance.tag.open": "Meldung offen",
	"organiser.attendance.tag.yes": "wird eingetragen",
	"organiser.attendance.tag.no": "wird abgelehnt",
	"organiser.attendance.tag.intent": "zugesagt",
	"organiser.attendance.summary":
		"Meldungen: {yes} werden eingetragen, {no} abgelehnt, {open} offen",
	"organiser.overview.group.requests": "Rider mit offener Meldung",
	"organiser.overview.column.requests": "Meldung",
	// The Overview's progress charts (feature 009 contracts/messages.md).
	"progress.heading": "Dein Saisonverlauf",
	"progress.rules":
		"Berechnet mit den Regeln Version {version}, für die ganze Saison.",
	"progress.nothingYet": "Du hast in dieser Saison noch keine Rynke gesammelt.",
	"progress.periods.label": "Zeitraum",
	"progress.period.season": "Ganze Saison",
	"progress.period.3m": "Letzte 3 Monate",
	"progress.period.4w": "Letzte 4 Wochen",
	"progress.chart.training":
		"Trainingsrynke vom {from} bis {to}: {value} am Ende, Ziel {threshold}",
	"progress.chart.team":
		"Teamrynke vom {from} bis {to}: {value} am Ende, Ziel {threshold}",
	"progress.legend.threshold": "Ziel ({value})",
	"progress.help":
		"Pfeiltasten wählen einen Tag, + und − zoomen, Bild auf/ab verschiebt, 0 zeigt die ganze Saison.",
	"progress.day": "{date} · {training} Trainingsrynke · {team} Teamrynke",
	"progress.day.noEvents": "{date} · {training} Trainingsrynke",
	"progress.table.summary": "Zahlen als Tabelle",
	"progress.table.week": "Woche ab",
	"progress.table.total": "Summe",
	"progress.legend.pace": "Gleichmäßiges Tempo bis zum Stichtag",
	"progress.legend.needed": "Nötig draußen ({value})",
	"progress.day.ahead": "{n} vor dem Tempo ({pace})",
	"progress.day.behind": "{n} hinter dem Tempo ({pace})",
	"progress.day.onPace": "genau im Tempo ({pace})",
	"progress.day.series": "{series}: {text}",
	"progress.day.outside": "davon draußen: {value}",

	// The season album (feature 021 US4, US5, contracts/messages.md). Printed,
	// never shown in the app.
	"album.title": "Rynke-Album",
	"album.team.name": "{team}",
	"album.season": "Saison {season}",
	"album.owner": "Dieses Album gehört",
	"album.coin": "Die Rynke-Münze",
	"album.rider.training": "Trainingsrynke",
	"album.rider.team": "Teamrynke",
	"album.rider.events": "Teamtermine dabei",
	"album.team.heading": "Die Saison des Teams",
	"album.team.training": "{count} Trainingsrynke zusammen",
	"album.events.date": "Datum",
	"album.events.kind": "Art",
	"album.events.name": "Name",
	"album.events.riders": "Rider",
	"album.events.you": "Du",
	"album.events.attended": "dabei",
	"album.events.none": "Noch keine Teamtermine.",
	"album.events.count": "{count} Teamtermine, davon {tour} Tage Tour de Paris",
	"album.events.noTour": "{count} Teamtermine, noch keine Tour-Tage",
	"album.events.yours": "du warst dabei ({count})",
	"album.continued": "{title} (Fortsetzung)",
	"album.stickers.mine": "Meine Abzeichen",
	"album.stickers.team": "Team-Abzeichen",
	"album.stickers.count": "{earned} von {total}",
	"album.stickers.secret": "?",
	"album.cutoff": "Stand: {date}",

	// Feature 025: die Admin-Ansicht.
	"nav.admin": "Admin",
	"nav.admin.marks": {
		one: "Admin, {n} braucht deinen Blick",
		other: "Admin, {n} brauchen deinen Blick",
	},
	"admin.switch.label": "Admin-Ansichten",
	"admin.switch.usage": "Nutzung",
	"admin.switch.riders": "Rider und Rollen",
	"admin.roles.hint":
		"Die Orga sieht Trainingszahlen und Rynke aller Rider. Admins sind immer auch in der Orga und betreiben dazu die App: Nutzung, Rider und Rollen.",
	"admin.roles.hint.events":
		"Die Orga sieht Trainingszahlen und Rynke aller Rider, legt Termine an und trägt ein, wer da war. Admins sind immer auch in der Orga und betreiben dazu die App: Nutzung, Rider und Rollen.",
	"admin.roles.admins": "Admins",
	"admin.roles.orga": "Orga",
	"admin.roles.you": "Du",
	"admin.roles.change": "Ändern",
	"admin.roles.adminSince": "Admin seit {date}",
	"admin.roles.orgaSince": "In der Orga seit {date}",
	"admin.roles.ownNote":
		"Deine eigene Rolle kann nur jemand anderes mit Admin-Rolle ändern.",
	"admin.roles.onlyAdmin":
		"Außer dir ist niemand Admin. Deine eigene Rolle kann nur jemand anderes mit Admin-Rolle ändern.",
	"admin.roles.orgaNote": "Admins haben ebenfalls Orga-Rechte.",
	"admin.roles.orgaNone": "Niemand außer den Admins.",
	"admin.roles.without.heading": "Ohne Rolle",
	"admin.roles.without.note":
		"Hier stehen nur Rider, die ihre Daten mit dem Team teilen: {listed}. Zustimmung steht noch aus: {waiting}. Gesperrt: {blocked}.",
	"admin.roles.without.empty": "Alle hier haben schon eine Rolle.",
	"admin.roles.search": "Rider finden",
	"admin.roles.searchNone": "Niemand gefunden.",
	"admin.roles.sheet.note":
		"{name} bekommt beim nächsten Öffnen der App eine Nachricht.",
	"admin.roles.sheet.role": "Rolle",
	"admin.roles.choice.none": "Keine",
	"admin.roles.choice.none.text": "Sieht, was alle Rider sehen.",
	"admin.roles.choice.orga": "Orga",
	"admin.roles.choice.orga.text":
		"Sieht Trainingszahlen und Rynke aller Rider.",
	"admin.roles.choice.orga.text.events":
		"Sieht Trainingszahlen und Rynke aller Rider, legt Termine an und trägt ein, wer da war.",
	"admin.roles.choice.admin": "Admin",
	"admin.roles.choice.admin.text":
		"Alles aus der Orga, dazu die Nutzung der App, Rider entfernen und Rollen ändern.",
	"admin.roles.cancel": "Abbrechen",
	"admin.roles.save": "Speichern",
	"admin.roles.done.orga": "{name} ist jetzt in der Orga.",
	"admin.roles.done.admin": "{name} ist jetzt Admin.",
	"admin.roles.done.notAdmin": "{name} ist nicht mehr Admin.",
	"admin.roles.done.none": "{name} ist nicht mehr in der Orga.",
	"admin.roles.undo": "Rückgängig",
	"admin.roles.error.self":
		"Deine eigene Rolle kann nur jemand anderes mit Admin-Rolle ändern.",
	"admin.roles.error.unknown":
		"Diese Person ist hier nicht mehr dabei. Nichts wurde geändert.",
	"admin.remove.error.lastAdmin":
		"Das ist die einzige Person mit Admin-Rolle im Team. Erst muss jemand anderes Admin werden.",
	"role.card.orga.title": "Du bist jetzt in der Orga",
	"role.card.orga.body":
		"{by} hat dich am {date} in die Orga aufgenommen. Der Orga-Tab ist neu; der Rundgang zeigt dir, was drin ist.",
	"role.card.orga.consent":
		"Die Rider haben zugestimmt, dass die Orga ihre Daten sieht. Weitergeben gehört nicht dazu.",
	"role.card.admin.title": "Du bist jetzt Admin",
	"role.card.admin.body":
		"{by} hat dir am {date} die Admin-Rolle gegeben. Unter Admin siehst du die Nutzung der App und alle Rider mit ihrer Verbindung, und du vergibst die Rollen. In der Orga bist du damit auch.",
	"role.card.notAdmin.title": "Du bist nicht mehr Admin",
	"role.card.notAdmin.body":
		"{by} hat dir am {date} die Admin-Rolle genommen. In der Orga bist du weiter.",
	"role.card.none.title": "Du bist nicht mehr in der Orga",
	"role.card.none.body":
		"{by} hat dich am {date} aus der Orga genommen. Die Rider mit Namen siehst du nicht mehr.",
	"role.card.none.events": "Deine Termine findest du wieder unter Termine.",
	"role.card.tour": "Rundgang starten",
	"role.card.orgaTour": "Orga-Rundgang starten",
	"role.card.later": "Später",
	"role.card.ok": "Verstanden",
	"settings.orga.title": "Wer in der Orga ist",
	"settings.orga.admin": "{name} (Admin)",
	"settings.orga.text":
		"Sie sehen deine Rynke, Kilometer und Höhenmeter mit deinem Vornamen. Admins betreiben außerdem die App. Kommt jemand dazu, steht es hier.",
	"settings.orga.link": "Mitglieder ändern",
	"admin.allowance.strava_read_15m": "Strava-Lesezugriffe pro 15 Minuten",
	"admin.allowance.strava_all_15m": "Strava-Anfragen pro 15 Minuten",
	"admin.allowance.strava_read_daily": "Strava-Lesezugriffe pro Tag",
	"admin.allowance.strava_all_daily": "Strava-Anfragen pro Tag",
	"admin.allowance.riders_connected": "Verbundene Rider",
	"admin.allowance.cf_worker_requests": "Worker-Anfragen pro Tag",
	"admin.allowance.cf_queue_operations": "Queue-Operationen pro Tag",
	"admin.allowance.cf_d1_rows_read": "Gelesene Datenbankzeilen pro Tag",
	"admin.allowance.cf_d1_rows_written": "Geschriebene Datenbankzeilen pro Tag",
	"admin.allowance.cf_d1_storage_bytes": "Datenbank-Speicher",
	"admin.gigabytes": "{n}\u00a0GB",
	"admin.level.warning": "Warnung",
	"admin.level.early": "Hinweis",
	"admin.level.critical": "Kritisch",
	"admin.figure.numbers": "{used} von {limit} · {percent}\u00a0%",
	"admin.figure.split": "Dieses Team: {team} · Nicht zugeordnet: {rest}",
	"admin.figure.teamCount": "{team}: {n} ({percent}\u00a0%)",
	"admin.figure.teamNone": "{team}: noch keine Zahlen",
	"admin.figure.rest": "Nicht zugeordnet: {n}",
	"admin.figure.notSplit":
		"Diese Zahl lässt sich noch nicht nach Teams aufteilen.",
	"admin.teams.other": "Anderes Team",
	"admin.teams.otherN": "Anderes Team {n}",
	"admin.teams.shared": "Gemeinsam (Gateway)",
	"admin.figure.seen": "Stand: {time} UTC",
	"admin.figure.notSeen": "Noch nicht beobachtet",
	"admin.figure.noValue": "Noch kein Wert · Limit {limit}",
	"admin.strava.heading": "Strava",
	"admin.cloudflare.heading": "Cloudflare",
	"admin.cloudflare.note":
		"Für das ganze Konto und ungefähr: Cloudflares Statistik läuft nach und ist kein Abrechnungsmaß.",
	"admin.cloudflare.unavailable":
		"Cloudflares Werte sind gerade nicht verfügbar. Das hier sind die letzten bekannten.",
	"admin.refresh": "Jetzt aktualisieren",
	"admin.strava.figure.strava_read_daily": "Lesezugriffe pro Tag",
	"admin.strava.figure.strava_all_daily": "Anfragen pro Tag",
	"admin.strava.figure.strava_read_15m": "Lesezugriffe pro 15 Minuten",
	"admin.strava.figure.strava_all_15m": "Anfragen pro 15 Minuten",
	"admin.betrieb.heading": "Betrieb",
	"admin.betrieb.when": "letzte 30 Tage",
	"admin.betrieb.noFigures": "Noch keine Zahlen",
	"admin.waiting.none": "Nichts wartet.",
	"admin.waiting.note":
		"Arbeit, die das Strava-Budget zurückhält, versucht es später wieder.",
	"admin.calls.today": {
		one: "Heute {n} Aufruf dieses Teams",
		other: "Heute {n} Aufrufe dieses Teams",
	},
	"admin.calls.heldToday": "{n} zurückgehalten",
	"admin.calls.heldNone": "nichts zurückgehalten",
	"admin.recheck.line":
		"{allowance} Prüfungen am Tag · {riders} aktive Rider · {last}",
	"admin.recheck.lastRun": "zuletzt am {date}",
	"admin.recheck.notRun": "noch nicht gelaufen",
	"admin.routing.today": "Heute {n} weitergegeben",
	"admin.routing.todayCalm": "Heute {n} weitergegeben, keine Auffälligkeit",
	"admin.cpu.lineNone": "Noch keine Zahlen · Limit {limit} je Lauf",
	"admin.cpu.line": "Heute {cut} von {runs} Läufen abgebrochen",
	"admin.switch.usage.marks": {
		one: "Nutzung, {n} braucht deinen Blick",
		other: "Nutzung, {n} brauchen deinen Blick",
	},
	"admin.lage.heading": "Das braucht deinen Blick",
	"admin.lage.calm": "Alles im Rahmen",
	"admin.lage.calmLine":
		"Kein Wert hat seine Hinweisgrenze erreicht, alle Teams haben geantwortet, nichts wartet. Stand: {time} UTC.",
	"admin.lage.calmLineWaiting":
		"Kein Wert hat seine Hinweisgrenze erreicht und alle Teams haben geantwortet. Stand: {time} UTC.",
	"admin.lage.critical": {
		one: "{n} kritisch",
		other: "{n} kritisch",
	},
	"admin.lage.warning": {
		one: "{n} Warnung",
		other: "{n} Warnungen",
	},
	"admin.lage.early": {
		one: "{n} Hinweis",
		other: "{n} Hinweise",
	},
	"admin.lage.strava": "Strava, heute",
	"admin.lage.cloudflare": "Cloudflare, Stand {date}",
	"admin.lage.earlyLine": "über der Hinweisgrenze von {n}\u00a0%",
	"admin.lage.day": "{table}: {date}",
	"admin.lage.recheck.over24h": "Rider haben über 24 Stunden gewartet",
	"admin.lage.recheck.order": "Liste in falscher Reihenfolge",
	"admin.lage.routing.missed": "Drohender Verlust",
	"admin.lage.routing.possible": "Möglicher Verlust",
	"admin.lage.routing.everyone": "Zu viele Meldungen an alle Teams",
	"admin.lage.calls": "Die Aufrufe gehen nicht auf",
	"admin.lage.dismiss": "Gesehen",
	"admin.lage.dismissLabel": "Gesehen: {title}",
	"admin.lage.cpu": "{owner}: Läufe abgebrochen",
	"admin.lage.cpuLine": "{cut} von {runs} heute",
	"admin.lage.team.stale": "{team} hat nicht geantwortet",
	"admin.lage.team.staleLine":
		"Seine neuen Zahlen fehlen, bis es wieder antwortet. Letzte Antwort: {time} UTC.",
	"admin.lage.team.never": "{team} hat noch nie geantwortet",
	"admin.lage.team.neverLine":
		"Seine Zahlen fehlen in allen Werten, bis es antwortet.",
	"admin.lage.device": "Du bekommst keine Nutzungshinweise",
	"admin.lage.deviceLine":
		"Auf keinem deiner Geräte sind Benachrichtigungen an.",
	"admin.figure.of": "{used} von {limit}",
	"admin.figure.levels":
		"Hinweis ab {early}\u00a0%, Warnung ab {warning}\u00a0%, kritisch ab {critical}\u00a0%.",
	"admin.figure.levelsNoEarly":
		"Warnung ab {warning}\u00a0%, kritisch ab {critical}\u00a0%.",
	"admin.figure.whose.team": "{team} {n}",
	"admin.figure.whose.none": "{team}: keine Zahlen",
	"admin.figure.whose.window": "nur dieses Team",
	"admin.figure.whose.account": "ganzes Konto",
	"admin.strava.when": "heute, UTC",
	"admin.cloudflare.when": "Stand {time} UTC",
	"admin.strava.note":
		"Bei den 15-Minuten-Werten zählen Anfragen anderer Teams als nicht zugeordnet: Die Teams tauschen diese Zahlen nicht aus.",
	"admin.strava.quiet": "15-Minuten-Werte bei 0\u00a0% sind ausgeblendet.",
	"admin.recheck.heading": "Nachprüfung der Fahrten",
	"admin.recheck.allowance":
		"{allowance} Prüfungen am Tag für dieses Team · {riders} aktive Rider (mit einer Aktivität in den letzten 30 Tagen)",
	"admin.recheck.none": "Bisher ist keine Nachprüfung gelaufen.",
	"admin.recheck.made": "Geprüft",
	"admin.recheck.skipped": "Zurückgestellt",
	"admin.recheck.failed": "Fehlgeschlagen",
	"admin.recheck.over24h": "Über 24\u00a0Std. gewartet",
	"admin.recheck.runsHeld": {
		one: "{n} Lauf angehalten",
		other: "{n} Läufe angehalten",
	},
	"admin.recheck.listOrder": "Reihenfolge der Liste",
	"admin.cpu.heading": "CPU-Zeit der Worker",
	"admin.cpu.intro":
		"Jeder Lauf eines Workers darf {limit} CPU-Zeit nutzen. Abgebrochene Läufe sind Fehler, einzelne Ausreißer verzeiht Cloudflare. Median: Die Hälfte der Läufe eines Tages blieb darunter. Langsamste: die langsamsten 1 von 100 Läufen.",
	"admin.cpu.ms": "{n}\u00a0ms",
	"admin.cpu.pair": "{median} / {slowest}\u00a0ms",
	"admin.cpu.cutOff": "{cut} von {runs} abgebrochen",
	"admin.cpu.pairHead": "Median / langsamste",
	"admin.cpu.chart": "Median-CPU-Zeit je Woche, Saison {season}: {names}",
	"admin.cpu.months": "Sep|Okt|Nov|Dez|Jan|Feb|Mär|Apr|Mai|Jun|Jul|Aug",
	"admin.cpu.under":
		"Je Woche der höchste Tages-Median, die gepunktete Linie ist heute. Das Limit von {limit} je Lauf liegt weit über diesem Ausschnitt.",
	"admin.cpu.underLimit":
		"Je Woche der höchste Tages-Median, die gepunktete Linie ist heute, die rote gestrichelte das Limit von {limit} je Lauf.",
	"admin.cpu.seasonNone":
		"Für diese Saison ist noch kein Median aufgezeichnet. Die Grafik füllt sich ab dem ersten aufgezeichneten Tag.",
	"admin.cpu.none": "Bisher sind keine CPU-Zahlen aufgezeichnet.",
	"admin.cpu.unavailable":
		"Die CPU-Zahlen von Cloudflare konnten zuletzt nicht abgerufen werden. Die Tabelle zeigt die bisher aufgezeichneten Tage.",
	// Feature 046: gateway routing in the usage view (contracts/usage-view.md).
	"admin.routing.heading": "Gateway-Routing",
	"admin.routing.note":
		"Die letzten 30 Tage. Im Probelauf bekommt jedes Team weiter jede Meldung; ein drohender Verlust ist eine Meldung über jemanden aus dem Team, die das Routing nicht hierher geschickt hätte. Verworfen: Meldungen über jemanden, den das Team nicht führt. Markiert wird ein Tag mit drohendem oder möglichem Verlust, oder wenn mehr als 1\u00a0% der Meldungen an alle Teams gingen, während alle Teams routeten.",
	"admin.routing.none": "Noch keine Zahlen.",
	"admin.routing.copy": "Per Kopie zugestellt",
	"admin.routing.everyone": "An alle Teams",
	"admin.routing.missed": "Drohende Verluste",
	"admin.routing.wasted": "Unnötig zugestellt",
	"admin.routing.dropped": "Verworfen",
	"admin.routing.corrections": "Korrekturen durch die Liste",
	"admin.routing.possible": "Mögliche Verluste",
	"admin.routing.found": "Von der Nachprüfung gefunden",
	"admin.routing.others": "Andere Teams",
	// Feature 047: Strava call counts in the usage view (contracts/usage-view.md).
	"admin.calls.heading": "Strava-Aufrufe",
	"admin.calls.intro":
		"Die letzten 30 Tage nach UTC: jeder Aufruf dieses Teams bei Strava, und die Aufrufe, die das Budget zurückgehalten hat. Zurückgehaltene Arbeit versucht es später wieder. Unter der Tabelle steht, wofür die Aufrufe des gewählten Tages waren.",
	"admin.calls.none": "Bisher ist kein Aufruf gezählt.",
	"admin.calls.heldBack": "Zurückgehalten",
	"admin.calls.day": "Aufrufe am {date}",
	"admin.calls.dayNone": "An diesem Tag gab es keinen Aufruf.",
	"admin.calls.for": "Wofür",
	"admin.calls.total": "Zusammen",
	"admin.calls.action.connect": "Verbinden",
	"admin.calls.action.import": "Saison-Import",
	"admin.calls.action.ride-event": "Gemeldete Fahrt",
	"admin.calls.action.club-check": "Tägliche Club-Prüfung",
	"admin.calls.action.recheck": "Nachprüfung der Fahrten",
	"admin.calls.action.reread": "Einmaliges Neulesen",
	"admin.calls.action.leave": "Zugang zurückgeben",
	"admin.calls.action.disconnect": "Von Strava gemeldete Trennung",
	"admin.calls.action.unassigned": "Nicht zugeordnet",
	"admin.calls.endpoint.clubs": "Clubs",
	"admin.calls.endpoint.activity": "Eine Aktivität",
	"admin.calls.endpoint.activities": "Aktivitätenliste",
	"admin.calls.endpoint.token": "Token holen oder erneuern",
	"admin.calls.endpoint.revoke": "Token widerrufen",
	"admin.calls.all": "Alle Teams",
	"admin.calls.strava": "Strava",
	"admin.calls.missing": "fehlt",
	"admin.waiting.heading": "Warten auf das Strava-Budget",
	"admin.waiting.body": {
		one: "{n} Eintrag wartet, fertig in etwa {time}.",
		other: "{n} Einträge warten, fertig in etwa {time}.",
	},
	"admin.waiting.minutes": { one: "{n} Minute", other: "{n} Minuten" },
	"admin.waiting.hours": { one: "{n} Stunde", other: "{n} Stunden" },
	"admin.waiting.days": { one: "{n} Tag", other: "{n} Tagen" },
	"admin.alerts.heading": "Nutzungshinweise",
	"admin.alerts.title": "Benachrichtigung bei Hinweis, Warnung und kritisch",
	"admin.alerts.levels":
		"Einmal je Wert und Stufe: ab der Hinweisgrenze, bei 80\u00a0% und bei 95\u00a0%.",
	"admin.alerts.off":
		"Du bekommst keine Benachrichtigungen zur Nutzung. Diese Seite markiert die Zahlen weiter.",
	"admin.history.days": "Alle Tage",
	"admin.history.hideDays": "Tage ausblenden",
	"admin.history.none":
		"Noch nichts aufgezeichnet. Die Aufzeichnung läuft einmal pro Stunde.",
	"admin.history.since": "Die Aufzeichnung begann am {date}.",
	"admin.history.chart":
		"{name}: jeder Tag als Anteil am Limit, vom {first} bis zum {last}. Die Tabelle enthält die Werte.",
	"admin.history.day": "Tag",
	"admin.history.used": "Genutzt",
	"admin.history.limit": "Limit",
	"admin.history.share": "Anteil",
	"admin.history.team": "Dieses Team",
	"admin.history.peak": "Höchstwert 15\u00a0Min.",
	"admin.history.percent": "{n}\u00a0%",
	"admin.history.gap": "Nichts aufgezeichnet",
	"admin.history.ridersNote":
		"Verbundene Rider sind die eigenen des Teams, also zählt der ganze Wert für dieses Team.",
	"admin.riders.none": "Noch niemand hat zugestimmt.",
	"admin.riders.status": "Verbindung",
	"admin.riders.status.connected": "Verbunden",
	"admin.riders.status.needs_reconnect": "Muss sich neu verbinden",
	"admin.riders.connected": "Verbunden am",
	"admin.riders.checked": "Mitgliedschaft zuletzt geprüft",
	"admin.riders.import": "Import",
	"admin.riders.import.waiting": "Wartet auf Start",
	"admin.riders.import.running": "Läuft",
	"admin.riders.import.stuck": "Hängt fest",
	"admin.riders.import.done": "Fertig",
	"admin.riders.remove": "Entfernen",
	"admin.riders.guests.heading": "Gäste",
	"admin.riders.guest": "Gast",
	"admin.riders.attention.import": "Import läuft noch",
	"admin.riders.attention.importStuck":
		"Import hängt fest – neu verbinden startet ihn wieder",
	"admin.riders.guest.since": "Verbunden am {date}",
	"admin.riders.guests.note":
		"Gäste bekommen hier keine Rolle; Ändern zeigt ihre Verbindung und Entfernen.",
	"admin.remove.title": "{name} entfernen?",
	"admin.remove.explain":
		"Das lässt sich nicht rückgängig machen. Alle Daten werden gelöscht und der Strava-Zugang widerrufen. Eine erneute Verbindung mit diesem Team ist nicht mehr möglich, auch nicht bei Mitgliedschaft im Club: Die Strava-ID bleibt auf der Sperrliste.",
	"admin.remove.explain.guest":
		"Das lässt sich nicht rückgängig machen. Alle Daten des Gasts bei diesem Team werden gelöscht; der Strava-Zugang bleibt, weil das eigene Team ihn braucht. Die Strava-ID bleibt auf der Sperrliste, auch wenn sie auf der Gästeliste steht.",
	"admin.remove.confirm": "Entfernen und sperren",
	"admin.remove.cancel": "Abbrechen",
	"admin.remove.done.removed": "Entfernt und gesperrt.",
	"admin.remove.error.self":
		"Dich selbst kannst du nicht entfernen. Zum Aussteigen: {leave}.",
	"admin.remove.error.unknown":
		"Das ist niemand aus dieser Liste. Nichts wurde geändert.",
	"admin.remove.leaveLink": "Meine Daten löschen",
	"notification.usage.warning": "{allowance}: {percent}\u00a0%",
	"notification.usage.early": "Hinweis: {allowance} bei {percent}\u00a0%",
	"notification.usage.critical": "Kritisch: {allowance} bei {percent}\u00a0%",
	"notification.usage.cpuWarning":
		"Cloudflare hat heute Läufe abgebrochen, meist wegen zu viel CPU-Zeit.",
	"notification.usage.cpuCritical":
		"Kritisch: Cloudflare hat heute mehr als 1 von 100 Läufen abgebrochen.",
	"notice.blocked.title": "Du kannst bei diesem Team nicht mitmachen",
	"notice.blocked.body":
		"Ein Admin hat dich aus diesem Team entfernt. Wir behalten nur deine Strava-ID, damit du dich nicht wieder verbinden kannst.",
	"switchTeam.title": "Du fährst schon für ein anderes Team",
	"switchTeam.body":
		"Bei RynkePoints fährst du immer für ein Team, und du fährst schon für ein anderes Team hier. Bei diesem Team ist noch nichts von dir gespeichert.",
	"switchTeam.cost":
		"Wechselst du zu diesem Team, löscht das andere Team dort deine Fahrten, Rynke und Abzeichen. Dieses Team zählt deine Fahrten der Saison neu, nach seinen eigenen Regeln.",
	"switchTeam.switch": "Zu diesem Team wechseln",
	"switchTeam.stay": "Bei meinem Team bleiben",
	"organiser.graphs.heading": "Fortschritt",
	"organiser.graphs.title.outdoor": "Kilometer draußen (km)",
	"organiser.graphs.title.virtual": "Kilometer virtuell (km)",
	"organiser.graphs.title.elevation": "Höhenmeter (m)",
	"organiser.graphs.title.sessions": "Fahrten",
	"organiser.graphs.tabs.label": "Diagramm",
	"organiser.graphs.tab.outdoor": "Draußen",
	"organiser.graphs.tab.virtual": "Virtuell",
	"organiser.graphs.tab.elevation": "Höhenmeter",
	"organiser.graphs.tab.sessions": "Fahrten",
	"organiser.graphs.picker.label": "In den Diagrammen",
	"organiser.graphs.picker.find": "Rider finden",
	"organiser.graphs.picker.clear": "Alle abwählen",
	"organiser.graphs.picker.done": "Fertig",
	"organiser.graphs.picker.notAgreed":
		"Noch keine Linie, nicht zugestimmt: {names}",
	"organiser.graphs.picker.noMatch": "Kein Rider passt zu „{query}“.",
	"organiser.graphs.summary.riders": "{n} Rider sichtbar",
	"organiser.graphs.summary.average": "Teamschnitt",
	"organiser.graphs.summary.total": "Teamsumme",
	"organiser.graphs.summary.none": "Nichts ausgewählt",
	"organiser.graphs.average": "Teamschnitt",
	"organiser.graphs.total": "Teamsumme",
	"organiser.graphs.from": "Von",
	"organiser.graphs.to": "Bis",
	"organiser.graphs.range.label": "Schnellauswahl",
	"organiser.graphs.range.season": "Saison",
	"organiser.graphs.range.3m": "3 Monate",
	"organiser.graphs.range.4w": "4 Wochen",
	"organiser.graphs.range.custom": "Eigene Daten",
	"organiser.graphs.mode.label": "Was jeder Punkt zeigt",
	"organiser.graphs.mode.running": "Laufende Summe",
	"organiser.graphs.mode.daily": "Pro Tag",
	"organiser.graphs.hint.mouse":
		"Zieh über ein Diagramm, um Daten zu wählen. „Saison“ zeigt wieder alles.",
	"organiser.graphs.hint.touch":
		"Zum Zoomen zwei Finger, seitlich ziehen verschiebt, Tippen wählt einen Tag. „Saison“ zeigt wieder alles.",
	"organiser.graphs.windowStart": "Qualifikation beginnt",
	"organiser.graphs.windowStart.hint":
		"Die gestrichelte Linie zeigt den Beginn der Qualifikation am {date}. Fahrten davor bringen keine Rynke.",
	"organiser.graphs.note.one":
		"1 Rider hat keine Linie und den Tageswerten noch nicht zugestimmt.",
	"organiser.graphs.note.other":
		"{n} Rider haben keine Linie und den Tageswerten noch nicht zugestimmt.",
	"organiser.graphs.note.nobody":
		"Die Rider werden noch um Zustimmung gebeten. Noch keine Linien.",
	"organiser.graphs.value.km": "{n} km",
	"organiser.graphs.value.m": "{n} m",
	"organiser.graphs.value.sessions": "{n} Fahrten",
	"organiser.graphs.readout.range": "{from} – {to}, gesamt",
	"organiser.graphs.aria": "{title} vom {from} bis {to}: {lines}",
	"organiser.graphs.view.label": "Was angezeigt wird",
	"organiser.graphs.view.graphs": "Diagramme",
	"organiser.graphs.view.riders": "Rider ({n})",
	"organiser.graphs.reports": {
		one: "{n} offene Meldung",
		other: "{n} offene Meldungen",
	},
	"organiser.graphs.reports.showAll": "Alle {n} zeigen",
	"organiser.graphs.rows.noMatch": "Kein Rider passt zu „{query}“.",
	"organiser.graphs.rows.report": "Meldung",
	"consent.admins":
		"Die Admins betreiben die App für das Team. Sie sehen deinen Vornamen, ob und seit wann du verbunden bist, wann deine Club-Mitgliedschaft zuletzt geprüft wurde und ob dein Import noch läuft, aber keine Fahrten und keine Rynke. Sie können dich aus dem Team entfernen: Dann werden deine Daten gelöscht, und nur deine Strava-ID bleibt auf einer Sperrliste, damit du dich nicht wieder mit diesem Team verbinden kannst.",
	"privacy.visibility.admins":
		"Die Admins, die die App für das Team betreiben, sehen deinen Vornamen, ob und seit wann du verbunden bist, wann deine Club-Mitgliedschaft zuletzt geprüft wurde und ob dein Import noch läuft, aber keine Aktivitäten und keine Rynke.",
	"privacy.legal.blocklist":
		"Die Sperrliste beruht auf dem berechtigten Interesse des Teams, jemanden fernzuhalten, den es entfernt hat (Art. 6 Abs. 1 lit. f DSGVO), nicht auf einer Einwilligung. Wenn du ihre Löschung verlangen willst, schreib an die oben genannte verantwortliche Person.",
	"privacy.retention.blocklist":
		"Die einzige Ausnahme: Entfernt dich ein Admin, bleibt deine Strava-ID auf der Sperrliste des Teams, solange das Team die App betreibt, ohne Namen, Datum oder Grund, damit du dich nicht wieder verbinden kannst. Alles andere wird gelöscht.",

	// Common badge names, for teams without their own (feature 026 FR-052).
	"badge.name.distance-100": "Die ersten Hundert",
	"badge.name.distance-500": "Halber Tausender",
	"badge.name.distance-1000": "Vierstellig",
	"badge.name.distance-2500": "Neue Kette fällig",
	"badge.name.distance-5000": "Weit gekommen",
	"badge.name.elevation-1000": "Erster Höhenkilometer",
	"badge.name.elevation-5000": "Mont Blanc überholt",
	"badge.name.elevation-10000": "Everest abgehakt",
	"badge.name.elevation-25000": "Stratosphäre",
	"badge.name.team-events-1": "Erstes Teamtreffen",
	"badge.name.team-events-5": "Bekanntes Gesicht",
	"badge.name.team-events-10": "Stammplatz",
	"badge.name.team-events-20": "Gehört zum Inventar",
	"badge.name.technique-1": "Erste Technikstunde",
	"badge.name.technique-2": "Technisch einwandfrei",
	"badge.name.training-rynke-1": "Der erste Rynke",
	"badge.name.training-rynke-25": "Warmgefahren",
	"badge.name.training-rynke-50": "Halbe Hundert",
	"badge.name.training-rynke-100": "Dreistellig",
	"badge.name.training-rynke-150": "Sitzfleisch",
	"badge.name.training-rynke-200": "Zweihunderter",
	"badge.name.training-rynke-250": "Gut im Saft",
	"badge.name.training-rynke-300": "Dauerbrenner",
	"badge.name.training-rynke-400": "Kaum zu bremsen",
	"badge.name.training-rynke-500": "Tourbereit",
	"badge.name.run-length-5": "Fünf am Stück",
	"badge.name.run-length-10": "Zehner",
	"badge.name.run-length-15": "Fünfzehner",
	"badge.name.run-length-half": "Halbmarathon",
	"badge.name.run-length-pi-run": "Pi-Run",
	"badge.name.run-length-marathon": "Marathon",
	"badge.name.running-10": "Laufschuhe gefunden",
	"badge.name.running-25": "Zweites Standbein",
	"badge.name.running-50": "Auch zu Fuß",
	"badge.name.running-100": "Hundert zu Fuß",
	"badge.name.running-250": "Doppelleben",
	"badge.name.running-500": "Neue Sohlen fällig",
	"badge.name.ride-length-50": "Mit Proviant",
	"badge.name.ride-length-100": "Hundert am Stück",
	"badge.name.ride-length-150": "Satteltag",
	"badge.name.ride-length-200": "Von früh bis spät",
	"badge.name.ride-length-250": "Durch die Nacht",
	"badge.name.ride-length-300": "Alles gegeben",
	"badge.name.virtual-rides-50": "Rollenheld",
	"badge.name.virtual-rides-100": "Gegenwind vom Ventilator",
	"badge.name.virtual-rides-250": "Gegen sich selbst",
	"badge.name.virtual-rides-500": "Kopfkino",
	"badge.name.virtual-rides-1000": "Wohnzimmer-Weltall",
	"badge.name.swim-length-500": "Seepferdchen",
	"badge.name.swim-length-1000": "Freischwimmer",
	"badge.name.swim-length-1900": "Halbe Langdistanz",
	"badge.name.swim-length-3800": "Langdistanz",
	"badge.name.swimming-5": "Arschbombe",
	"badge.name.swimming-10": "Mit Quietscheente",
	"badge.name.swimming-25": "Bahnen ziehen",
	"badge.name.swimming-50": "Möwenexpress",
	"badge.name.swimming-100": "Wal in Sicht",
	"badge.name.winter-november-1": "Herbstlaub",
	"badge.name.winter-november-5": "Schietwetter",
	"badge.name.winter-november-10": "Nebelreiter",
	"badge.name.winter-december-1": "Erster Schnee",
	"badge.name.winter-december-5": "Kakaopause",
	"badge.name.winter-december-10": "Rentier auf Rädern",
	"badge.name.winter-january-1": "Frohes Neues",
	"badge.name.winter-january-5": "Eiszapfen",
	"badge.name.winter-january-10": "Schneesturm",
	"badge.name.winter-february-1": "Fasching auf dem Rad",
	"badge.name.winter-february-5": "Zugefroren",
	"badge.name.winter-february-10": "Winter überstanden",
	"badge.name.surprise-new-year": "Prost Neujahr",
	"badge.name.surprise-christmas-eve": "Bescherung auf Rädern",
	"badge.name.surprise-christmas": "Gänsebraten abgestrampelt",
	"badge.name.surprise-night-owl": "Nachteule",
	"badge.name.surprise-early-bird": "Frühaufsteher",
	"badge.name.surprise-rest-day": "Sofaheld",
	"badge.name.surprise-festive-500": "Plätzchen weggestrampelt",
	"badge.name.surprise-stage-rider": "Tour de Rynke",
	"badge.name.surprise-triathlon": "Dreifach-Held",
	"badge.name.surprise-pi-day": "Runde Sache",
	"badge.name.surprise-solstice": "Licht und Schatten",
	"badge.name.surprise-easter": "Osterhase auf Rädern",
	"badge.name.surprise-everesting": "Gipfelstürmer",
	"badge.name.surprise-winter-sleep": "Winterschlaf beendet",
	"badge.name.team-training-rynke-500": "Gemeinsam angerollt",
	"badge.name.team-training-rynke-1000": "Tausend zusammen",
	"badge.name.team-training-rynke-2500": "Volle Truppe",
	"badge.name.team-training-rynke-5000": "Team in Form",
	"badge.name.team-training-rynke-7500": "Läuft im Team",
	"badge.name.team-training-rynke-10000": "Fünfstellig",
	"badge.name.team-training-rynke-15000": "Team auf Kurs",
	"badge.name.team-training-rynke-20000": "Alle bereit",
	"badge.name.team-distance-1000": "Die ersten Tausend",
	"badge.name.team-distance-5000": "Quer durch Europa",
	"badge.name.team-distance-10000": "Bis Kapstadt",
	"badge.name.team-distance-25000": "Halbe Weltreise",
	"badge.name.team-distance-50000": "Einmal um die Erde",
	"badge.name.team-distance-100000": "Zweieinhalbmal um die Erde",
	"badge.name.team-elevation-10000": "Everest als Team",
	"badge.name.team-elevation-50000": "Fünfmal Everest",
	"badge.name.team-elevation-100000": "Kármán-Linie",
	"badge.name.team-elevation-250000": "Im Orbit",
	"badge.name.team-elevation-500000": "Über der ISS",
	"badge.name.team-running-100": "Team in Laufschuhen",
	"badge.name.team-running-500": "Staffel",
	"badge.name.team-running-1000": "Tausend gelaufen",
	"badge.name.team-running-2500": "Lauftreff",
	"badge.name.team-running-5000": "Fünftausend zu Fuß",
	"badge.name.big-training-5": "Kleine Gruppe",
	"badge.name.big-training-10": "Zweierreihe",
	"badge.name.big-training-15": "Ganzes Feld",
	"badge.name.big-training-20": "Peloton",
	"badge.name.big-training-30": "Straße voll",
	"badge.name.attendances-25": "Gut besucht",
	"badge.name.attendances-50": "Volle Termine",
	"badge.name.attendances-100": "Hundertmal dabei",
	"badge.name.attendances-200": "Eingespielt",
	"badge.name.attendances-400": "Alle dabei",
	"badge.name.tour-de-paris-1": "Tour-Tag 1",
	"badge.name.tour-de-paris-2": "Tour-Tag 2",
	"badge.name.tour-de-paris-3": "Tour-Tag 3",
	"badge.name.tour-de-paris-4": "Tour-Tag 4",
	"badge.name.tour-de-paris-5": "Tour-Tag 5",
	"badge.name.tour-de-paris-6": "Tour-Tag 6",
	"badge.name.tour-de-paris-7": "Tour-Tag 7",
	"badge.name.tour-de-paris-8": "Tour-Tag 8",
	"badge.name.team-surprise-day-off": "Kollektiver Couchtag",
	"badge.name.team-surprise-all-out": "Alle Mann an Deck",
	"badge.name.team-surprise-round-the-clock": "Die Nacht durchgefahren",
	"badge.name.team-surprise-relay": "Staffel ohne Ende",
	"badge.name.team-surprise-new-years-eve": "Silvesterknaller",
	"badge.name.team-surprise-sunday-outing": "Sonntagskarawane",
	"badge.name.team-surprise-festive-team": "Festtags-Gang",
} satisfies Record<string, MessageValue>;
