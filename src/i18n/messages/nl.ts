import type { Catalog } from "../catalogs";

// Dutch catalog, translated from en.ts (the reference wording) per
// ../GLOSSARY.md. Not reviewed by a native speaker (feature 026 FR-028).

export const nl: Catalog = {
	"meta.languageName": "Nederlands",
	"meta.intlLocale": "nl-NL",
	"app.name": "RynkePoints",
	"brand.connectWithStrava.src": "/strava/en/connect-with-strava.svg",
	"brand.connectWithStrava.alt": "Verbinden met Strava",
	"brand.poweredByStrava.src": "/strava/en/powered-by-strava.svg",
	"brand.poweredByStrava.alt": "Powered by Strava",
	"brand.viewOnStrava": "View on Strava",

	"layout.switcher.label": "Taal",
	"layout.logout": "Afmelden",
	"layout.loading": "Pagina wordt geladen",

	"landing.title": "Verbinden met Strava",
	"landing.intro":
		"Verbind je Strava-account en elke fietsrit levert je Rynke op, de punten van ons team. Je verzamelt ook badges en ziet hoe ver je bent en hoe het team ervoor staat.",
	"landing.club.heading": "Word lid van onze teamclub op Strava",
	"landing.club.text":
		"RynkePoints is *alleen voor leden* van onze teamclub. Nog geen lid? *Vraag op Strava om lid te worden*. Een clubbeheerder moet je eerst toelaten. *Kom hier terug zodra je lid bent.*",
	"landing.club.button": "Open de club op Strava",
	"landing.club.next": "Ik ben lid van de club",
	"landing.step.agree.text":
		"Daarmee sta je RynkePoints toe je activiteiten op Strava te lezen en je Rynke en dagtotalen te delen zoals hierboven beschreven. Zonder dat kun je niet meedoen.",
	"landing.step.connect.heading": "Tik op ‘Connect with Strava’",
	"landing.wizard.progress": "Stap {step} van {total}",
	"landing.wizard.next": "Volgende",
	"landing.wizard.back": "Terug",
	"landing.wizard.tickFirst": "Vink het vakje aan om verder te gaan.",
	"landing.strava.heading": "Op de pagina van Strava",
	"landing.strava.signIn": "*Log in* met je Strava-account.",
	"landing.strava.noApp": "*Je hoeft de app niet te downloaden.*",
	"landing.strava.authorize": "*Geef RynkePoints toegang* tot je activiteiten.",
	"landing.strava.back": "Strava *stuurt je vanzelf hierheen terug*.",
	"landing.strava.ok": "OK",
	"club.linkText": "onze teamclub op Strava",
	"landing.dataRead":
		"Van elke rit lezen we alleen de naam, het sporttype, de starttijd, de afstand, de bewegingstijd, de totale tijd inclusief pauzes, de hoogtemeters, of hij handmatig is ingevoerd of op een fietstrainer is gereden, en of Strava hem heeft gemarkeerd.",
	"landing.private":
		"Privéritten (“Alleen jij”) tellen alleen mee als je toegang tot je privéactiviteiten op Strava toestaat.",
	"landing.purpose":
		"We gebruiken de gegevens alleen voor Rynke en teamevenementen. Alleen jij ziet je losse ritten en hun namen.",
	"landing.purpose.noEvents":
		"We gebruiken de gegevens alleen voor Rynke en badges. Alleen jij ziet je losse ritten en hun namen.",
	"landing.leave":
		"Je kunt altijd stoppen: in Instellingen, of door RynkePoints op Strava te verwijderen. Dan wissen we alle gegevens over jou, ook je Rynke. Als je de club verlaat, wissen we ze binnen 24 uur. Alleen als een beheerder je verwijdert, bewaren we je Strava-ID, zodat je niet opnieuw kunt verbinden.",
	"landing.backups":
		"Gewiste gegevens blijven nog tot 7 dagen in de back-ups van onze hostingprovider.",
	"landing.cookies":
		"We plaatsen alleen noodzakelijke cookies: om in te loggen en voor je taalkeuze.",
	"landing.notifications":
		"Meldingen zijn optioneel, per apparaat, en laten alleen jou zien hoeveel Rynke er nieuw zijn en wat je nog nodig hebt. Ze lopen via de pushdienst van de maker van je apparaat of browser (bijv. Google, Apple, Mozilla, Microsoft). Daarvoor bewaren we alleen het adres dat die dienst je apparaat geeft, en wissen het als je ze uitzet, je afmeldt of stopt.",

	"consent.heading": "Deel je Strava-gegevens met RynkePoints",
	"consent.short.notRead":
		"We lezen geen GPS-tracks, kaarten, foto's of gezondheidsgegevens.",
	"consent.short.read":
		"We lezen alleen de kerncijfers van je ritten, hardlooprondes en zwemsessies, zoals afstand, tijd en hoogtemeters. Alleen fietsritten leveren Rynke op; hardlooprondes en zwemsessies tellen alleen voor badges.",
	"consent.short.shown":
		"Het team ziet je Rynke en, in het klassement, je sessies, kilometers en hoogtemeters, zonder je naam. De organisatoren zien ze met je voornaam, plus je kilometers en hoogtemeters per dag. Beheerders zien je voornaam en verbindingsstatus.",
	"consent.details": "Alle details",
	"consent.organisers":
		"De organisatoren zien je voornaam van Strava, je Rynke en waar ze vandaan komen, wat je nog nodig hebt, of je je trainingsdoel hebt gehaald, je teamevenementen en correcties, en bij welke teamevenementen je hebt gemeld dat je komt of er was.",
	"consent.organisers.noEvents":
		"De organisatoren zien je voornaam van Strava, je Rynke en waar ze vandaan komen, wat je nog nodig hebt, of je je trainingsdoel hebt gehaald, en hun correcties.",
	"consent.dailyFigures":
		"De organisatoren zien ook, met je voornaam, hoeveel kilometer je buiten en virtueel hebt gereden en hoeveel hoogtemeters je hebt geklommen, als totaal per dag, over het hele seizoen. Ook privéritten die meetellen horen erbij. Ze zien je losse ritten, hun namen, tijden of routes niet.",
	"consent.rideFigures":
		"In het klassement van het team ziet iedereen je aantal tellende ritten, je kilometers en hoogtemeters per seizoen, maand en week, zonder je naam. De organisatoren zien, met je voornaam, je sessies per seizoen en per dag en je typische rit: de lengte waarboven de helft van je ritten ligt en waaronder de andere helft. Wat we van Strava lezen, verandert niet.",
	"consent.team":
		"Iedereen anders in het team ziet je Rynke, in totaal en per week, zonder je naam. Je kilometers en hoogtemeters tellen mee voor de teamsommen van de teambadges, zonder je naam. Op welke dagen en op welk uur je fietst, loopt of zwemt, telt mee voor de teamverrassingen, zonder je naam.",
	"consent.required": "Lezen en delen zijn nodig om mee te doen.",
	"consent.agree":
		"Akkoord: RynkePoints leest je ritten en deelt je Rynke en dagtotalen zoals beschreven.",
	"consent.referenceNote": "De {englishLink} van deze tekst is bindend.",
	"consent.referenceNote.link": "Engelse versie",

	"me.title": "Jouw RynkePoints",
	"me.greeting": "Hoi {firstName}!",
	"me.status.connected": "Verbonden met Strava",
	"me.status.needsReconnect": "Je Strava-verbinding moet worden vernieuwd.",
	"me.reconnect": "Opnieuw verbinden",
	"me.scope.readAll": "Privéactiviteiten tellen ook mee.",
	"me.scope.sharedOnly": "Privéactiviteiten (“Alleen jij”) tellen niet mee.",
	"me.changePermissions": "Rechten wijzigen op Strava",
	"me.consent.heading": "Je toestemming",
	"me.consent.accepted": "Akkoord gegaan op {date} (versie {version}).",
	"me.consent.none":
		"Ga akkoord, dan kunnen we je ritten tellen. Strava vraagt dan opnieuw om de rechten. Tot die tijd ziet het team niets van jou.",
	"me.consent.renew.heading": "Ga opnieuw akkoord",
	"me.consent.renew.older":
		"Je ging op {date} akkoord met versie {accepted}. Versie {version} verandert dit:",
	"me.consent.renew.strava":
		"RynkePoints heeft hiervoor nog een recht nodig; Strava vraagt je erom.",
	"me.consent.renew.button": "Akkoord en verder",
	"me.consent.renew.leave":
		"Wil je niet akkoord gaan? Verbreek dan de verbinding; we wissen al je gegevens.",
	"me.recent.heading": "Je ritten",
	"me.recent.none": "Nog geen ritten dit seizoen.",
	"me.recent.col.distance": "Afstand",
	"me.disconnect.button": "Verbinding verbreken en gegevens wissen",

	"units.km": "{value} km",
	"units.m": "{value} m",
	"units.percent": "{value}%",
	"units.kmh": "{value} km/u",
	"units.mPerH": "{value} m/u",
	"units.duration": "{h} u {min} min",
	"units.durationMin": "{min} min",
	"sport.Ride": "Fietsrit",
	"sport.MountainBikeRide": "Mountainbikerit",
	"sport.GravelRide": "Gravelrit",
	"sport.EBikeRide": "E-bikerit",
	"sport.EMountainBikeRide": "E-mountainbikerit",
	"sport.VirtualRide": "Virtuele rit",

	"rynke.training": "Trainings-Rynke",
	"rynke.team": "Team-Rynke",
	"rynke.withoutVirtual": "Trainings-Rynke buiten",
	"waiting.heading": "Verbonden met Strava ✅",
	"waiting.body":
		"We halen nu je ritten sinds {date} één keer op. Dat duurt ongeveer 5\u00a0minuten; deze pagina werkt zichzelf bij.",
	"fetching.events": "{done} van {total} activiteiten opgehaald",
	"fetching.import": {
		one: "Importeren uit Strava: tot nu toe {n} activiteit, er komen er meer",
		other:
			"Importeren uit Strava: tot nu toe {n} activiteiten, er komen er meer",
	},
	"fetching.done": "Al je ritten sinds {date} zijn binnen ✅",
	"rynke.verdict.in": "Gekwalificeerd voor Parijs! 🗼",
	"rynke.verdict.missing": "Je hebt nog nodig:",
	"rynke.deadline.date": "Kwalificatiedeadline · {date}",
	"rynke.deadline.daysLeft": "Nog {n} dagen ⏳",
	"rynke.deadline.ended": "De kwalificatie eindigde op {date}.",
	"rynke.deadline.reached": "Toen had je je voor Parijs gekwalificeerd. 🗼",
	"rynke.deadline.notReached":
		"Toen was nog niet aan de voorwaarden voor Parijs voldaan.",
	"rynke.deadline.badgesUntil":
		"Je ritten leveren tot {date} nog badges op. 🏅",
	"rynke.deadline.notStarted":
		"De kwalificatie begint op {date}. Tot dan tellen je ritten nog niet mee voor de kwalificatie, maar badges kun je nu al verdienen. 🏅",
	"rynke.status.push": "Je loopt achter op schema.",
	"rynke.status.onTrack": "Je ligt op schema.",
	"rynke.status.in": "Voor op schema: trainingsdoel gehaald.",
	"rynke.missing.training": "{n} Trainings-Rynke",
	"rynke.missing.team": "{n} Team-Rynke",
	"rynke.missing.withoutVirtual": "{n} Trainings-Rynke buiten",
	"rynke.rides.col.elevationTotal": "Getelde hoogtemeters",
	"rynke.rides.total": "Ritten dit seizoen: {total}",
	"rynke.rides.newest": "Naar je nieuwste ritten",
	"rynke.rides.loading": "Oudere ritten laden …",
	"rynke.rides.failed": "Oudere ritten konden niet worden geladen.",
	"rynke.rides.retry": "Opnieuw proberen",
	"rynke.rides.added": "Meer ritten geladen",
	"rynke.notice.updating":
		"Sinds {date} gelden nieuwe regels. Je Rynke worden opnieuw berekend; tot die tijd zie je ze volgens regelversie {version}.",
	"rynke.rules.heading": "Regels",
	"rynke.rules.version": "Regelversie {version}, geldig sinds {date}.",
	"rynke.rules.windowDeadline": "Alles van {start} tot {deadline} telt mee.",
	"rynke.rules.minRide": "Ritten van {limit} of meer tellen mee.",
	"rynke.rules.distanceMin":
		"Kilometers leveren Rynke op bij ritten buiten vanaf {outdoor} en bij virtuele ritten vanaf {virtual}. Kortere ritten tellen mee met hun hoogtemeters.",
	"rynke.rules.handout": "De regels als pdf (in het Duits)",
	"rynke.rules.handoutEnglish": "De regels als pdf (in het Engels)",
	"rynke.ride.counts": "telt 🪙",
	"rynke.ride.countsWithoutRynke": "telt",
	"rynke.ride.belowMinimum.outdoor":
		"Minder dan {limit} buiten: geen Rynke voor de kilometers. De hoogtemeters tellen wel.",
	"rynke.ride.belowMinimum.virtual":
		"Virtuele rit onder {limit}: geen Rynke voor de kilometers. De hoogtemeters tellen wel.",
	"rynke.ride.doesNotCount": "telt niet",
	"rynke.ride.notYet": "telt nog niet",
	"rynke.ride.noLonger": "telt niet meer",
	"rynke.ride.beingEvaluated": "Wordt beoordeeld",
	"rynke.ride.virtual": "virtueel",
	"rynke.ride.fixHint":
		"Je kunt de rit op Strava corrigeren of een organisator vragen.",
	"rynke.ride.fix.summary": "Zo doe je het",
	"rynke.ride.fix.crop":
		"Corrigeer de rit op Strava: knip weg wat er niet bij hoort, bijvoorbeeld de lange pauze, een stuk met trein of auto of een opname die na de rit doorliep.",
	"rynke.ride.fix.wait_recheck":
		"Daarna hoef je niets meer te doen. De app kijkt regelmatig op Strava en neemt de wijziging vanzelf over, meestal na een paar uur en uiterlijk na 24 uur. Verandert er dan niets, vraag dan een organisator.",
	"rynke.ride.fix.manual":
		"Heb je de rit opgenomen, upload de opname dan naar Strava en verwijder de handmatige invoer.",
	"rynke.ride.fix.wait":
		"Na een paar minuten is de rit hier opnieuw beoordeeld. Verandert er niets, vraag dan een organisator.",
	"rynke.reason.flagged":
		"Strava heeft deze rit gemarkeerd. Ben je het er niet mee eens, regel het dan met Strava.",
	"rynke.reason.pause":
		"Te lang gepauzeerd: {paused} pauze bij {moving} bewegingstijd; meer dan de helft mag niet.",
	"rynke.reason.pause.moving":
		"Te lang gepauzeerd: {paused} pauze bij {moving} bewegingstijd; langer pauzeren dan bewegen mag niet.",
	"rynke.reason.pause.longRide":
		"Vanaf {km} km mag een rit tot {factor} keer de bewegingstijd pauzeren als het gemiddelde in beweging minstens {speed} is; elke {climb} hoogtemeter telt als 1 km.",
	"rynke.reason.pause.share":
		"Te lang gepauzeerd: {paused} pauze bij {moving} bewegingstijd; meer dan {share} mag niet.",
	"rynke.reason.pause.noLimit":
		"Te lang gepauzeerd: {paused} pauze bij {moving} bewegingstijd.",
	"rynke.reason.pause.noMovingTime":
		"Geen bewegingstijd: de rit geldt als volledig gepauzeerd.",
	"rynke.reason.manual": "Handmatig ingevoerd op Strava.",
	"rynke.reason.too_short": "Te kort: {distance}, minstens {limit} nodig.",
	"rynke.reason.too_short.noLimit": "Te kort: {distance}.",
	"rynke.reason.too_slow":
		"Te langzaam: gemiddeld {speed}, minstens {limit} nodig.",
	"rynke.reason.too_slow.noLimit": "Te langzaam: gemiddeld {speed}.",
	"rynke.reason.too_fast":
		"Te snel voor een fietsrit: gemiddeld {speed}, hoogstens {limit} toegestaan.",
	"rynke.reason.too_fast.noLimit":
		"Te snel voor een fietsrit: gemiddeld {speed}.",
	"rynke.reason.climbing_rate":
		"Te veel klimmen voor de tijd: {rate} omhoog, hoogstens {limit} toegestaan.",
	"rynke.reason.climbing_rate.noLimit":
		"Te veel klimmen voor de tijd: {rate} omhoog.",
	"rynke.reason.excluded_sport_type": "{sport} telt niet voor Rynke.",
	"rynke.reason.outside_window": "Voor de seizoensstart op {date}.",
	"rynke.reason.outside_window.afterDeadline": "Na de deadline op {date}.",
	"rynke.reason.before_window":
		"De kwalificatie begint op {date}. Vanaf dan tellen ritten zoals deze mee.",
	"rynke.reason.after_deadline":
		"De kwalificatie eindigde op {date}. Voor badges telt de rit nog mee.",
	"rynke.reason.overlap":
		"Dubbel opgenomen: je rit van {date}, {time}, {distance} telt in plaats daarvan.",
	"rynke.reason.overlap.noRide":
		"Dubbel opgenomen: een andere rit van je telt in plaats daarvan.",
	"rynke.reason.unknown": "Telt niet volgens de huidige regels.",
	"rynke.unknown.elapsed_time":
		"De totale tijd inclusief pauzes ontbreekt nog, dus de pauzeregel is nog niet gecontroleerd.",
	"rynke.unknown.manual":
		"Of de rit handmatig is ingevoerd, is nog niet bekend.",
	"rynke.unknown.trainer":
		"Of de rit op een fietstrainer was, is nog niet bekend.",
	"rynke.unknown.flagged":
		"Of Strava de rit heeft gemarkeerd, is nog niet bekend.",
	"rynke.unknown.mayChange": "De uitkomst kan nog veranderen.",
	"rynke.gauges.heading": "Je voortgang 🪙",
	"rynke.gauges.atDeadline": "Stand op de deadline 🪙",
	"rynke.gauge.caption": "{label}: {value} van {target} · {percent}",
	"rynke.gauge.elevation":
		"Hoogtemeters: {value} van {target}, nog {missing} voor {step}",
	"rynke.gauge.step": "+{n}",
	"rynke.source.distance": "Afstand",
	"rynke.source.elevation": "Hoogtemeters",
	"rynke.source.team_training": "Teamtraining",
	"rynke.source.training_weekend_day": "Dag van het trainingsweekend",
	"rynke.source.technique_training": "Techniektraining",
	"rynke.source.tour_de_paris": "Tour de Paris",
	"rynke.breakdown.heading": "Waar je Rynke vandaan komen",
	"rynke.breakdown.attended": "{count}× aanwezig",
	"rynke.events.heading": "Je teamevenementen",
	"rynke.events.none": "Er is nog geen teamevenement voor je geregistreerd.",
	"rynke.events.notCounting": "telt niet: buiten de telperiode",

	"disconnect.title": "Je gegevens wissen?",
	"disconnect.explain":
		"RynkePoints geeft zijn toegang tot je Strava-account op en wist meteen alle gegevens over jou. Je activiteiten op Strava blijven zoals ze zijn.",
	"disconnect.explain.guest":
		"RynkePoints wist meteen alle gegevens over jou bij dit team. De toegang tot je Strava-account blijft, omdat je eigen team die nodig heeft. Je activiteiten op Strava blijven zoals ze zijn.",
	"disconnect.confirm": "Ja, alles wissen",
	"disconnect.cancel": "Annuleren",

	"notice.retry": "Opnieuw proberen",
	"notice.backToStart": "Terug naar de startpagina",
	"notice.expired.title": "Aanmelding verlopen",
	"notice.expired.body": "Je aanmelding is verlopen. Probeer het opnieuw.",
	"notice.denied.title":
		"RynkePoints heeft leestoegang tot je activiteiten nodig",
	"notice.denied.body": "Zonder dit recht werkt RynkePoints niet.",
	"notice.consentRequired.title": "Ga eerst akkoord",
	"notice.consentRequired.body":
		"Zonder je akkoord kunnen we je niet verbinden. Vink het vakje aan op de startpagina.",
	"notice.teamFull.title": "Het team is voorlopig vol",
	"notice.teamFull.body":
		"Strava staat RynkePoints op dit moment geen extra renners toe. We laten het je weten als er weer plek is.",
	"notice.failed.title": "Verbinden mislukt",
	"notice.failed.body":
		"Verbinden met Strava is niet gelukt. Probeer het opnieuw.",
	"notice.notMember.title": "Alleen voor clubleden",
	"notice.notMember.body":
		"Alleen leden van {clubLink} kunnen meedoen. Word lid van de club en probeer het dan opnieuw.",
	"notice.nothingStored":
		"We hebben geen account voor je aangemaakt en je Strava-toegang of activiteiten niet opgeslagen.",
	"notice.stravaBusy.title": "Strava heeft het druk",
	"notice.stravaBusy.body": "Probeer het over een paar minuten opnieuw.",
	"notice.deleted.title": "Je gegevens zijn gewist",
	"notice.deleted.body":
		"We hebben alle gegevens over jou gewist. Kopieën in de back-ups van onze hostingprovider verdwijnen uiterlijk na 7 dagen.",

	"install.button": "Installeren als app",
	"install.wait":
		"Op Android kan het tot 2 minuten duren voordat de app op je beginscherm verschijnt.",
	"install.ios":
		"Als app op je iPhone: tik in Safari op “Deel” en dan op “Zet op beginscherm”.",
	"install.firefox":
		"Als app met Firefox: tik op het menu ⋮ en dan op “Installeren” of “Toevoegen aan startscherm”.",
	"install.macSafari":
		"Als app op je Mac: kies in Safari “Archief” > “Voeg toe aan Dock”.",
	"prompt.install.text": "Zet RynkePoints als app op je beginscherm.",
	"prompt.notify.text": "Zullen we je laten weten als je nieuwe Rynke krijgt?",
	"prompt.notify.accept": "Meldingen aanzetten",
	"prompt.notify.decline": "Niet nu",
	"prompt.close": "Sluiten",

	"tour.label": "Aan de slag",
	"tour.progress": "{step} van {total}",
	"tour.next": "Volgende",
	"tour.done": "Begrepen",
	"tour.skip": "Overslaan",
	"tour.start": "Laat zien",
	"tour.example":
		"Voorbeeldgegevens: zo ziet het eruit als er een paar ritten zijn. Na de rondleiding zie je je eigen cijfers.",
	"tour.rider.intro": "Nieuw hier? We laten je zien waar alles staat.",
	"tour.rider.team":
		"Team: hoe het hele team ervoor staat en waar jij staat in het klassement.",
	"tour.rider.team.rides":
		"Het klassement kan ook op sessies, km en hoogtemeters, over het seizoen, de maand of de week.",
	"tour.rider.peloton":
		"Het peloton: iedereen in het team op Trainings-Rynke, zonder namen; jouw munt is gemarkeerd. Hoe verder naar rechts, hoe meer Rynke. Wie ver voor de rest ligt, zit in de breakaway.",
	"tour.rider.you":
		"Jij: je Rynke en wat je nog nodig hebt om je te kwalificeren.",
	"tour.rider.elevation":
		"De hoogtemeter: elke {elevationM} meter klimmen levert je {elevationRynke} Trainings-Rynke op. Hij laat zien hoeveel meter je nog nodig hebt voor de volgende.",
	"tour.rider.teamRynke":
		"Team-Rynke komen alleen van teamevenementen waar de organisatoren je aan hebben toegevoegd: {teamTraining} voor een teamtraining, {weekendDay} voor een dag van het trainingsweekend, {technique} voor een techniektraining. Voor Parijs heb je er {teamThreshold} nodig.",
	"tour.rider.outdoor":
		"Deze balk telt alles behalve virtuele ritten: minstens {outside} van {trainingThreshold} Trainings-Rynke moeten van buiten fietsen komen, teamevenementen inbegrepen.",
	"tour.rider.outdoor.noEvents":
		"Deze balk telt alles behalve virtuele ritten: minstens {outside} van {trainingThreshold} Trainings-Rynke moeten van buiten fietsen komen.",
	"tour.rider.rides":
		"Ritten: elke rit en wat hij opleverde. Deze telt niet. “Waarom?” zegt wat er misging en wat je kunt doen.",
	"tour.rider.shortRide":
		"Elke volle {distanceKm} km van een rit levert {distanceRynke} Trainings-Rynke op. Deze rit was korter: hij telt, maar levert geen Rynke op voor zijn afstand. Zijn hoogtemeters gaan wel op de teller.",
	"tour.rider.shortRide.minimum":
		"Kilometers leveren buiten Rynke op vanaf {outdoorMinKm}\u00a0km en bij virtuele ritten vanaf {virtualMinKm}\u00a0km; daarna levert elke volle {distanceKm}\u00a0km {distanceRynke}\u00a0trainings-Rynke op. Deze rit was korter: hij telt, maar levert voor de afstand geen Rynke op. De hoogtemeters gaan wel op de teller, vanaf de eerste meter.",
	"tour.rider.badges":
		"Badges: die van jou en van het team, en hoe ver het nog is tot de volgende.",
	"tour.rider.events":
		"Evenementen: de teamevenementen. Zeg vooraf of je komt, en meld achteraf dat je er was. Zodra de organisatoren je hebben toegevoegd, krijg je Team-Rynke.",
	"tour.rider.settings":
		"Instellingen: taal, meldingen, je Strava-verbinding, de regels, en deze rondleiding nog eens.",
	"tour.rider.theme":
		"Kies hierboven het kleurenschema, voor dit apparaat. Confetti en Disco vieren elke wissel tussen onderdelen; in Instellingen kun je dat uitzetten.",
	"tour.organiser.intro":
		"Je bent nu organisator: het tabblad Orga is nieuw. We laten je rondkijken.",
	"tour.organiser.riders":
		"Renners: iedereen in het team met zijn Trainings- en Team-Rynke en wat hij nog nodig heeft.",
	"tour.organiser.riders.noEvents":
		"Renners: iedereen in het team met zijn Trainings-Rynke en wat hij nog nodig heeft.",
	"tour.organiser.riders.rides":
		"Daarbij hoeveel van hun ritten dit seizoen hebben geteld en hoe lang een typische rit is.",
	"tour.organiser.example":
		"Voorbeeldteam: zo ziet Orga eruit als het seizoen loopt. Hier kun je nergens op klikken; na de rondleiding zie je het echte team.",
	"tour.organiser.groups":
		"De groepen: “Duwtje nodig” loopt achter op het tempo, “Op koers” ligt op schema, “Trainingsdoel gehaald” heeft alles. Tik op een tegel om alleen die renners te zien. Eerst: iedereen met een open melding.",
	"tour.organiser.groups.noEvents":
		"De groepen: “Duwtje nodig” loopt achter op het tempo, “Op koers” ligt op schema, “Trainingsdoel gehaald” heeft alles. Tik op een tegel om alleen die renners te zien.",
	"tour.organiser.pace":
		"Het streepje op elke balk is het gelijkmatige tempo tot de deadline. Renners links ervan hebben een duwtje nodig. Tik op een naam om het profiel op Strava te zien. Het potlood of ‘Rynke corrigeren’ opent de correcties: Rynke erbij of eraf, met een reden.",
	"tour.organiser.graphs":
		"Voortgang: kilometers en hoogtemeters over het seizoen, per renner en voor het hele team. Alleen renners die akkoord zijn met het tonen van dagcijfers hebben een lijn. Op een telefoon wissel je bovenaan tussen renners en grafieken.",
	"tour.organiser.requests":
		"Meldingen: renners laten weten dat ze bij een teamevenement waren. “Toevoegen” geeft ze de Rynke van het evenement, ✕ wijst af. Beide kun je even ongedaan maken.",
	"tour.organiser.newEvent":
		"Voeg hier teamevenementen toe: soort, datum, en als je wilt een naam. Een teamtraining levert {teamTraining} Team-Rynke op, een dag van het trainingsweekend {weekendDay}, een techniektraining {technique}.",
	"tour.organiser.newEvent.tourDays":
		"De dagen van de Tour de Paris voeg je hier ook toe. Ze leveren geen Rynke op, maar iedereen die je aanvinkt krijgt de badge van die dag.",
	"tour.organiser.upcoming":
		"Een komend evenement: renners zeggen vooraf of ze komen. Het getal laat zien hoeveel ja zeiden.",
	"tour.organiser.past":
		"Een voorbij evenement: open het en vink aan wie er was; pas dan tellen de Rynke. Grijze vakjes zijn open meldingen. Was je er zelf bij, tik dan op “Ik was er ook”.",
	"offline.title": "Geen verbinding",
	"offline.body":
		"RynkePoints heeft een internetverbinding nodig. Probeer het zo opnieuw.",
	"push.body": "Nieuwe Rynke – tik om te bekijken",
	"push.body.rise": "Nieuwe Rynke: {rise}.",
	"push.body.riseMissing": "Nieuwe Rynke: {rise}. Je hebt nog {missing} nodig.",
	"push.rise.training": "+{n} Trainings-Rynke",
	"push.rise.team": "+{n} Team-Rynke",
	"notifications.heading": "Meldingen",
	"notifications.explain":
		"Je apparaat laat het je weten zodra je nieuwe Rynke of badges krijgt, ook als de app dicht is.",
	"notifications.blocked":
		"Je apparaat blokkeert meldingen van RynkePoints. Je kunt ze toestaan in de instellingen van je browser of apparaat.",
	"notifications.needsHomeScreen":
		"Op een iPhone werken meldingen pas als RynkePoints op je beginscherm staat. Open het dan vanaf daar.",
	"notifications.unsupported": "Deze browser kan geen meldingen tonen.",
	"notifications.failed": "Dat is niet gelukt. Probeer het opnieuw.",

	// Feature 011: the app shell's sections, navigation and Settings groups.
	// Strava ships its white assets in English only, as with the others.
	"nav.label": "Onderdelen",
	"nav.you": "Jij",
	"nav.rides": "Ritten",
	"nav.team": "Team",
	"nav.badges": "Badges",
	"nav.organiser": "Orga",
	"nav.settings": "Instellingen",
	"nav.settings.short": "Instellingen",
	"shell.refresh": "Vernieuwen",
	"shell.title": "{section} – RynkePoints",
	"hero.training": "{n} Trainings-Rynke",
	"hero.team": "{n} Team-Rynke",
	"celebrate.training": "+{n} Trainings-Rynke sinds je laatste bezoek 🎉",
	"celebrate.team": "+{n} Team-Rynke sinds je laatste bezoek 🎉",
	"celebrate.both":
		"+{training} Trainings-Rynke en +{team} Team-Rynke sinds je laatste bezoek 🎉",
	"settings.language": "Taal",
	"theme.button": "Kleurenschema",
	"theme.menu.title": "Kleurenschema",
	"theme.menu.close": "Sluiten",
	"theme.menu.note": "Geldt alleen voor dit apparaat.",
	"theme.auto": "Automatisch",
	"theme.auto.hint": "Zoals het apparaat: Rynke Day of Night",
	"theme.group.light": "Licht",
	"theme.group.dark": "Donker",
	"theme.group.contrast": "Hoog contrast",
	"theme.sparkle": "Glitter",
	"theme.name.rynke-day": "Rynke Day",
	"theme.name.baltic": "Oostzee",
	"theme.name.paris": "Paris",
	"theme.name.lilac": "Sering",
	"theme.name.confetti": "Confetti",
	"theme.name.rynke-night": "Rynke Night",
	"theme.name.night-ride": "Nachtrit",
	"theme.name.forest": "Bos",
	"theme.name.plum": "Pruim",
	"theme.name.disco": "Disco",
	"theme.name.contrast-light": "Hoog contrast licht",
	"theme.name.contrast-dark": "Hoog contrast donker",
	"settings.account": "Account",
	"settings.device": "Dit apparaat",
	"settings.data": "Rynke en je gegevens",
	"settings.strava.broken": "Verbinding verbroken",
	"settings.logout.here": "Op dit apparaat",
	"settings.logoutEverywhere": "Overal afmelden",
	"settings.logoutEverywhere.sub": "Op al je apparaten, ook dit",
	"settings.shows": "Animaties",
	"settings.tour.rider": "Rondleiding opnieuw tonen",
	"settings.tour.organiser": "Orga-rondleiding opnieuw tonen",
	"settings.about": "Over de app",
	"changelog.version": "Versie {version}",
	"changelog.title": "Wat is er nieuw",
	"changelog.intro":
		"Wat er in elke versie is veranderd. De items zijn in het Engels.",
	"rynke.ride.why": "Waarom?",
	"notifications.switch": "Meldingen op dit apparaat",
	"brand.poweredByStrava.srcDark": "/strava/en/powered-by-strava-white.svg",
	"brand.connectWithStrava.srcDark": "/strava/en/connect-with-strava-white.svg",

	"error.notFound.title": "Pagina niet gevonden",
	"error.notFound.body": "Deze pagina bestaat niet.",
	"error.forbidden.title": "Verzoek geweigerd",
	"error.forbidden.body": "Laad de pagina opnieuw en probeer het nog eens.",

	"organiser.title": "Organisator",
	"organiser.back": "Terug naar de evenementen",
	"organiser.switch.label": "Orga-weergaven",
	"organiser.switch.riders": "Renners",
	"organiser.switch.events": "Evenementen",
	"organiser.formerOrganiser": "een voormalige organisator",
	"organiser.changedBy": "Laatst gewijzigd door {name} op {date}",
	"organiser.error.unknown_kind": "Kies een soort evenement.",
	"organiser.error.invalid_date": "Vul een geldige datum in.",
	"organiser.error.invalid_name": "De naam mag hoogstens 100 tekens hebben.",
	"organiser.error.event_missing": "Dit evenement bestaat niet meer.",
	"organiser.error.rider_not_connected":
		"Een renner is gestopt of moet eerst opnieuw verbinden.",
	"organiser.error.outside_season": "De datum valt buiten het seizoen.",
	"organiser.error.outside_window":
		"De datum valt buiten de kwalificatieperiode.",
	"organiser.error.future_event":
		"Aanwezigheid kan worden geregistreerd zodra het evenement heeft plaatsgevonden.",
	"organiser.error.rider_not_listed":
		"De lijst met renners is veranderd. Controleer hem en sla opnieuw op.",
	"organiser.error.invalid_amount":
		"Vul hele getallen in; minstens één mag geen 0 zijn.",
	"organiser.error.invalid_reason": "Geef een reden van hoogstens 200 tekens.",
	"organiser.error.correction_missing": "Deze correctie bestaat niet meer.",
	"organiser.done.created": "Evenement toegevoegd.",
	"organiser.done.saved": "Opgeslagen.",
	"organiser.done.deleted": "Evenement verwijderd.",
	"organiser.done.attendance": "Aanwezigheid opgeslagen.",
	"organiser.done.added": "Correctie toegevoegd.",
	"organiser.done.removed": "Correctie verwijderd.",
	"organiser.tourDay.heading": "Etappe {n} · Tour de Paris",
	"organiser.tourDay.lock":
		"De tourdagen van dit seizoen liggen vast: datum en soort veranderen niet en een tourdag kan niet worden verwijderd.",
	"organiser.stage.label": "Etappe",
	"organiser.stage.town": "Etappe eindigt in",
	"organiser.stage.km": "Kilometers",
	"organiser.stage.startFirst": "Start: {town}",
	"organiser.stage.startAfter": "Start: {town}, waar etappe {n} eindigt",
	"organiser.stage.finish": "Finish van de tour: de velodroom",
	"organiser.stage.kmHint": "Hele kilometers, zoals in het tourplan",
	"organiser.stage.preview": "Zo staat de etappe op de Team-pagina",
	"organiser.stage.previewNote":
		"De naam komt van de plaats van de etappe ervoor en van deze plaats.",
	"organiser.stage.previewNoKm":
		"Zolang een etappe geen kilometers heeft, toont de kaart geen kilometertotalen.",
	"organiser.stage.previewCity":
		"Eindigt waar hij begint: een rondje door {town}.",
	"organiser.stage.readonly":
		"Beheerders vullen plaats en kilometers van de etappes in.",
	"organiser.kind.tourDays": "De app maakt de tourdagen zelf aan.",
	"organiser.error.tour_day":
		"De app maakt de tourdagen zelf aan. Ze kunnen niet worden toegevoegd, gewijzigd of verwijderd.",
	"organiser.error.invalid_stage":
		"Vul een plaats in van hooguit 60 tekens en hele kilometers boven 0.",
	"organiser.events.heading": "Teamevenementen dit seizoen",
	"organiser.events.none": "Nog geen teamevenementen dit seizoen.",
	"organiser.events.attendees": "Personen: {count}",
	"organiser.events.new": "Nieuw evenement",
	"organiser.event.heading": "Evenement bewerken",
	"organiser.field.kind": "Soort",
	"organiser.field.date": "Datum",
	"organiser.field.name": "Naam (optioneel)",
	"organiser.add": "Toevoegen",
	"organiser.save": "Opslaan",
	"organiser.event.delete": "Evenement verwijderen…",
	"organiser.event.deleteWarning":
		"Dit verwijdert het evenement en de aanwezigheid; de Rynke van de renners passen zich aan.",
	"organiser.event.deleteConfirm": "Ja, verwijderen",
	"organiser.attendance.heading": "Wie was er?",
	"organiser.attendance.save": "Aanwezigheid opslaan",
	"organiser.attendance.profile": "View on Strava",
	"organiser.attendance.future":
		"Aanwezigheid kan worden geregistreerd zodra het evenement heeft plaatsgevonden.",
	"organiser.attendance.none":
		"Er is nog niemand verbonden die zijn gegevens met het team deelt.",
	"organiser.riders.back": "Terug naar het teamoverzicht",
	"organiser.corrections.heading": "Correcties voor {name}",
	"organiser.corrections.none": "Nog geen correcties.",
	"organiser.corrections.new": "Nieuwe correctie",
	"organiser.corrections.training": "{amount} Trainings-Rynke",
	"organiser.corrections.team": "{amount} Team-Rynke",
	"organiser.field.training": "Trainings-Rynke (+ of −, leeg is 0)",
	"organiser.field.team": "Team-Rynke (+ of −, leeg is 0)",
	"organiser.field.reason": "Reden",
	"organiser.corrections.remove": "Verwijderen…",
	"organiser.corrections.removeWarning":
		"Dit verwijdert de correctie; de Rynke van de renner passen zich aan.",
	"organiser.corrections.removeConfirm": "Ja, verwijderen",
	"organiser.corrections.outside":
		"Telt niet mee: datum buiten de kwalificatieperiode",

	// Feature 016: the Team page (contracts/messages.md "Team page").
	"team.heading": "Team",
	"team.beforeWindow":
		"Rynke tellen mee vanaf {date}. Dit vult zich zodra de kwalificatie begint.",
	"team.total.beforeWindow": "Rynke tellen mee vanaf {date}",
	"team.afterDeadline":
		"Rynke telden tot {date}. In het nieuwe seizoen loopt dit weer vol.",
	"team.total.afterDeadline": "Stand op de deadline, {date}",
	"rtp.title.before": "Op naar Parijs",
	"rtp.title.during": "Onderweg naar Parijs",
	"rtp.title.after": "Aangekomen in Parijs",
	"rtp.list.title": "De etappes",
	"rtp.sub.toVelodrom": "tot de velodroom",
	"rtp.sub.done": "gereden",
	"rtp.sub.left": "nog tot de velodroom",
	"rtp.sub.starts": "dan gaan we",
	"rtp.sub.arrived": "aangekomen",
	"rtp.sub.today": "vandaag {km}",
	"rtp.stages": {
		one: "{n} etappe",
		other: "{n} etappes",
	},
	"rtp.in": {
		one: "over {n} dag",
		other: "over {n} dagen",
	},
	"rtp.dayOf": "Dag {i} van {n}",
	"rtp.day": "Dag {n}",
	"rtp.today": "vandaag",
	"stage.unnamed": "Etappe {n}",
	"tour.velodrom": "Velodroom",
	"rtp.road.start": "Start {date}",
	"rtp.road.label": "{done} van {total} tot de velodroom",
	"rtp.road.labelNoKm": "Van {town} naar de velodroom",
	"rtp.check.done": "gereden",
	"rtp.you.before":
		"Geef in het tabblad {events} door op welke dagen je meerijdt.",
	"rtp.you.days": {
		one: "Je was erbij op {n} dag: {km}.",
		other: "Je was erbij op {n} dagen: {km}.",
	},
	"rtp.you.daysNoKm": {
		one: "Je was erbij op {n} dag.",
		other: "Je was erbij op {n} dagen.",
	},
	"rtp.you.badges": "Je tourbadges",
	"team.total.label": "{team}",
	"team.total.training": "{n} Trainings-Rynke",
	"team.total.team": "{n} Team-Rynke",
	"team.total.kind": "samen verzameld",
	"team.total.thisWeek": "+{n} deze week 🔥",
	"team.kind.label": "Welke Rynke",
	"team.kind.training": "Training",
	"team.kind.team": "Team",
	"team.place": "Plaats {place} van {count} renners 🚴",
	"team.place.next": "{n} Rynke om de volgende plaats in te halen",
	"team.place.lead": "Jij ligt voorop. Neem de anderen mee!",
	"team.peloton.heading": "Het peloton 🚴",
	"team.peloton.hint": "Elke munt is een renner. De kop rijdt rechts.",
	"team.peloton.back": "Achteraan in het peloton",
	"team.peloton.front": "Kop 🏁",
	"team.peloton.label":
		"{count} renners tussen {min} en {max} Rynke; jij hebt er {own}",
	"team.peloton.label.guest": "{count} renners tussen {min} en {max} Rynke.",
	"team.peloton.you": "Jij",
	"team.peloton.total": "{n} Rynke",
	"team.peloton.breakaway": "Breakaway 🏁",
	"team.peloton.hint.breakaway":
		"Elke munt is een renner. Helemaal rechts, voorbij het gat, rijdt de breakaway.",
	"team.peloton.label.breakaway":
		"{count} renners tussen {min} en {max} Rynke, van wie {away} in de breakaway; jij hebt er {own}",
	"team.peloton.label.breakaway.guest":
		"{count} renners tussen {min} en {max} Rynke, van wie {away} in de breakaway.",
	"team.list.heading": "Klassement",
	"team.list.count": "Renners in de lijst: {n}",
	"team.list.hint": "Geen namen. De lijn toont het seizoen tot nu toe.",
	"team.list.scope": "Toon",
	"team.list.around": "Rond jou",
	"team.list.everyone": "Iedereen",
	"team.list.ahead": "· · · {n} voor je · · ·",
	"team.list.behind": "· · · {n} achter je · · ·",
	"team.list.you": "Jij",
	"team.list.weeks": "Week voor week: {values}",
	"team.chart.heading": "Het team, week voor week",
	"team.chart.hint":
		"De balken tonen wat het team elke week verzamelde, de lijn alles bij elkaar opgeteld.",
	"team.chart.now": "deze week",
	"team.chart.label":
		"De {kind} van het team per week en opgeteld, {weeks} weken, nu {total}",
	"team.chart.best": "Beste teamweek tot nu toe: +{n} in de week tot {date} 🔥",
	"team.chart.table": "Alle weken",
	"team.chart.week": "Week tot",
	"team.chart.total": "Totaal",
	"team.chart.gain": "Erbij",

	// Feature 032: the ride figures on /team (contracts/messages.md).
	"team.rankBy.label": "Rangschikken op",
	"team.rankBy.rynke": "Rynke",
	"team.rankBy.sessions": "Sessies",
	"team.rankBy.km": "km",
	"team.rankBy.elevation": "Hoogtemeters",
	"team.period.label": "Periode",
	"team.period.season": "Seizoen",
	"team.period.month": "Maand",
	"team.period.week": "Week",
	"team.ride.hint": "Geen namen. Dezelfde ritten tellen als voor Rynke.",
	"team.ride.session": "{n} sessie",
	"team.ride.sessions": "{n} sessies",
	"team.ride.km": "{n} km",
	"team.ride.elevation": "{n} m",
	"team.ride.by.sessions": "op sessies",
	"team.ride.by.km": "op kilometers",
	"team.ride.by.elevation": "op hoogtemeters",
	"team.ride.place.by": "{figure}, {period}",
	"team.ride.place.next": "nog {n} tot de volgende plaats",
	"team.ride.place.lead": "Jij ligt voorop.",
	"team.ride.yours": "Jouw cijfers, {period}: {sessions} · {km} · {elevation}",
	"team.ride.typical": "Typische rit: {n}",
	"team.ride.typical.hint":
		"De helft van de ritten is langer, de helft korter.",
	"team.ride.row.typical": "meestal {n}",
	"team.ride.teamLine":
		"Het team, {period}: {km} · {sessions} · {elevation} · typische rit {typical}",
	"team.ride.nobodyYet": "In deze periode heeft nog niemand gereden.",
	"team.ride.bar": "{value} van de {lead} van de koploper",
	"team.ride.total.heading": "De kilometers van het team",
	"team.ride.total.kind": "samen gereden",
	"team.ride.total.thisWeek": "+{n} km deze week 🔥",
	"team.ride.chart.heading": "Kilometers, week voor week",
	"team.ride.chart.hint":
		"De balken tonen de kilometers van het team per week, de lijn alles bij elkaar opgeteld.",
	"team.ride.chart.label":
		"De kilometers van het team per week en opgeteld, {weeks} weken, nu {total}",

	// Feature 016: the organiser overview (contracts/messages.md "Organiser overview").
	"organiser.overview.heading": "Teamoverzicht",
	"organiser.overview.deadline": "Kwalificatiedeadline · {date}",
	"organiser.overview.daysLeft": "Nog {n} dagen ⏳",
	"organiser.overview.deadlinePassed": "De deadline is voorbij",
	"organiser.overview.beforeWindow":
		"De kwalificatie begint op {date}. Tot dan kan niemand achterlopen, dus iedereen is op koers.",
	"organiser.overview.qualified":
		"{n} van {count} hebben hun trainingsdoel gehaald 🎯",
	"organiser.overview.groups": "Groepen",
	"organiser.overview.group.push": "Duwtje nodig",
	"organiser.overview.group.notYet": "Trainingsdoel nog niet gehaald",
	"organiser.overview.group.onTrack": "Op koers",
	"organiser.overview.group.in": "Trainingsdoel gehaald",
	"organiser.overview.group.all": "Iedereen",
	"organiser.overview.showing": "Getoond: {group}",
	"organiser.overview.hint":
		"Het streepje op elke balk markeert het gelijkmatige tempo tot de deadline: vandaag {training} Training en {team} Team.",
	"organiser.overview.hint.noEvents":
		"Het streepje op elke balk markeert het gelijkmatige tempo tot de deadline: vandaag {training} Training.",
	"organiser.overview.hint.percent":
		"Het streepje op elke balk markeert het gelijkmatige tempo tot de deadline: vandaag {training} van Training en {team} van Team.",
	"organiser.overview.hint.percent.noEvents":
		"Het streepje op elke balk markeert het gelijkmatige tempo tot de deadline: vandaag {training} van Training.",
	"organiser.overview.training.percent": "Training {n}",
	"organiser.overview.team.percent": "Team {n}",
	"organiser.overview.behind.training": "Training achter op tempo",
	"organiser.overview.behind.team": "Team achter op tempo",
	"organiser.overview.reason.outdoor": "Nog niet genoeg Training buiten",
	"organiser.overview.training": "Training {n} van {threshold}",
	"organiser.overview.team": "Team {n} van {threshold}",
	"organiser.overview.outdoor": "Training buiten {n} van {required}",
	"organiser.overview.toGo.training": "Nog {n} Training",
	"organiser.overview.toGo.team": "Nog {n} Team",
	"organiser.overview.toGo.outdoor": "Nog {n} Training buiten",
	"organiser.overview.toGo.short": "nog {n}",
	"organiser.overview.behind": "achter op tempo",
	"organiser.overview.breakdown": "Waar de Rynke vandaan komen",
	"organiser.overview.correct": "Rynke corrigeren",
	"organiser.overview.correct.label": "Rynke corrigeren voor {name}",
	"organiser.overview.profile.opens": "(op Strava, opent in een nieuw venster)",
	"organiser.overview.importing": "Import loopt nog",
	"organiser.overview.distance": "Afstand {n}",
	"organiser.overview.elevation": "Hoogtemeters {n}",
	"organiser.overview.event":
		"{kind}: {attended}× → {training} Training, {team} Team",
	"organiser.overview.corrections":
		"Correcties {training} Training, {team} Team",
	"organiser.overview.corrections.noEvents": "Correcties {training} Training",
	"organiser.overview.virtual": "Virtuele ritten {n} % van Training",
	"organiser.overview.amounts": "{training} Training, {team} Team",
	"organiser.overview.amounts.noEvents": "{training} Training",
	"organiser.overview.percent": "{n}%",
	"organiser.overview.qualifiedList": "Trainingsdoel gehaald 🎯",
	"organiser.overview.qualifiedHint":
		"Beide drempels en het aandeel buiten gehaald.",
	"organiser.overview.qualifiedHint.noEvents":
		"De trainingsdrempel en het aandeel buiten gehaald.",
	"organiser.overview.nobodyYet":
		"Nog niemand heeft het trainingsdoel gehaald.",
	"organiser.overview.deadlineList":
		"Trainingsdoel gehaald op de deadline · {date}",
	"organiser.overview.deadlineNobody":
		"Niemand had het trainingsdoel gehaald op de deadline.",
	"organiser.overview.deadlineChanged": "Veranderd sinds de deadline",
	"organiser.overview.deadlineLost": "Niet meer gehaald",
	"organiser.overview.deadlineGained": "Sindsdien gehaald",
	"organiser.overview.deadlineTraining": "Training {was} → {now}",
	"organiser.overview.deadlineTeam": "Team {was} → {now}",
	"organiser.overview.none": "Nog geen renners delen hun Rynke.",
	"organiser.overview.column.name": "Renner",
	"organiser.overview.column.group": "Groep",
	"organiser.overview.column.training": "Training",
	"organiser.overview.column.team": "Team",
	"organiser.overview.column.distance": "Afstand",
	"organiser.overview.column.elevation": "Hoogtemeters",
	"organiser.overview.column.corrections": "Correcties",
	"organiser.overview.column.rynke": "Rynke",
	"organiser.overview.column.virtual": "Virtueel",
	"organiser.overview.column.sessions": "Sessies",
	"organiser.overview.column.typical": "typisch",
	"organiser.overview.column.typical.hint":
		"Typische rit: de helft van de ritten is langer, de helft korter",
	"organiser.overview.typical": "typisch {n} km",
	"organiser.overview.sessions": "Sessies {n}",
	"organiser.overview.sessions.typical": "Sessies {n}, typisch {typical} km",

	// Feature 013: the Abzeichen section (contracts/badge-messages.md). Badge
	// names of a team with its own are in teams/<id>/badge-names.<locale>.ts; the
	// common ones are the badge.name.<id> messages at the end.
	"badges.heading": "Badges",
	"badges.personal.newest": "Je badges",
	"badges.personal.all": "Al je badges ({n})",
	"badges.team.newest": "Teambadges",
	"badges.team.all": "Alle teambadges ({n})",
	"badges.switch.group": "Wiens badges",
	"badges.switch.personal": "Van jou",
	"badges.switch.team": "Team",
	"badges.switch.scope": "Toon",
	"badges.switch.newest": "Nieuwste",
	"badges.switch.all": "Alle",
	"badges.empty": "Nog geen badge – je eerste rit brengt je dichterbij.",
	"badges.missing": "nog {value}",
	"badges.at": "vanaf {value}",
	"badges.next": "Volgende badge",
	"badges.first": "Eerste badge",
	"badges.earnedOn": "verdiend op {date}",
	"badges.close": "Sluiten",
	"badges.share.button": "Delen",
	"badges.share.title": "Badge delen",
	"badges.share.label": "“{name}” delen",
	"badges.share.formatLegend": "Als",
	"badges.share.format.story": "Story",
	"badges.share.format.gif": "GIF",
	"badges.share.format.image": "Afbeelding",
	"badges.share.shiny": "Glinsterend",
	"badges.share.pickPhoto": "Foto kiezen",
	"badges.share.photoPrivate": "Je foto blijft op je apparaat.",
	"badges.share.photoUnreadable":
		"Je browser kan deze foto niet openen. Kies een andere.",
	"badges.share.hintTouch":
		"Versleep de badge met één vinger, draai of knijp met twee om hem te draaien of het formaat te wijzigen.",
	"badges.share.hintMouse":
		"Versleep de badge met de muis, sleep het puntje in de hoek om hem te draaien of het formaat te wijzigen.",
	"badges.share.turn": "De badge draaien of het formaat wijzigen",
	"badges.share.recording": "Wordt gerenderd …",
	"badges.share.send": "Delen …",
	"badges.share.save": "Opslaan",
	"badges.share.copy": "Kopiëren",
	"badges.share.saved": "Opgeslagen.",
	"badges.share.copied": "Gekopieerd: klaar om te plakken.",
	"badges.share.failed": "Dat lukte hier niet. Opslaan lukt altijd.",
	"badges.share.text": "Nieuwe badge: {name} ({value}) 🐒",
	"badges.label": "{name}, {value}",
	"badges.reveal.one": "Nieuwe badge: {name}",
	"badges.reveal.many": "{n} nieuwe badges",
	"badges.category.distance": "Afstand",
	"badges.category.elevation": "Hoogtemeters",
	"badges.category.team_events": "Teamevenementen",
	"badges.category.technique": "Techniektraining",
	"badges.category.training_rynke": "Trainings-Rynke",
	"badges.category.run_length": "Langste looprun",
	"badges.category.running": "Hardlopen totaal",
	"badges.category.ride_length": "Langste rit",
	"badges.category.virtual_rides": "Virtueel",
	"badges.category.swim_length": "Langste zwemsessie",
	"badges.category.swimming": "Zwemmen totaal",
	"badges.category.winter_november": "Winter: november",
	"badges.category.winter_december": "Winter: december",
	"badges.category.winter_january": "Winter: januari",
	"badges.category.winter_february": "Winter: februari",
	"badges.category.surprise": "Verrassingen",
	"badges.category.team_training_rynke": "Trainings-Rynke samen",
	"badges.category.team_distance": "Afstand samen",
	"badges.category.team_elevation": "Hoogtemeters samen",
	"badges.category.team_running": "Samen hardlopen",
	"badges.category.big_training": "Grote training",
	"badges.category.attendances": "Aanwezigheden",
	"badges.category.tour_de_paris": "Tour de Paris",
	"badges.category.team_surprise": "Teamverrassingen",
	"badges.about.distance": "Kilometers op ritten met Trainings-Rynke.",
	"badges.about.elevation": "Hoogtemeters op ritten met Trainings-Rynke.",
	"badges.about.team_events": "Elk teamevenement waar je bij was.",
	"badges.about.technique": "Eén voor de eerste, één voor allebei.",
	"badges.about.training_rynke": "Alle Trainings-Rynke die je verzamelde.",
	"badges.about.run_length": "Je langste looprun in één keer, buiten.",
	"badges.about.running": "Alle kilometers die je buiten hebt gelopen.",
	"badges.about.ride_length": "Langste rit met Trainings-Rynke.",
	"badges.about.virtual_rides": "Kilometers op de trainer en virtueel.",
	"badges.about.swim_length":
		"Je langste zwemsessie in één keer, waar dan ook.",
	"badges.about.swimming": "Alle kilometers die je hebt gezwommen.",
	"badges.about.winter_november":
		"Dagen in november met een rit buiten van minstens 2 km.",
	"badges.about.winter_december":
		"Dagen in december met een rit buiten van minstens 2 km.",
	"badges.about.winter_january":
		"Dagen in januari met een rit buiten van minstens 2 km.",
	"badges.about.winter_february":
		"Dagen in februari met een rit buiten van minstens 2 km.",
	"badges.about.surprise": "?",
	"badges.about.team_training_rynke":
		"De Trainings-Rynke van alle renners samen.",
	"badges.about.team_distance": "De ritkilometers van het hele team.",
	"badges.about.team_elevation":
		"De hoogtemeters van het hele team op de fiets.",
	"badges.about.team_running": "De loopkilometers van het hele team.",
	"badges.about.big_training": "De meeste renners bij één teamevenement.",
	"badges.about.attendances": "Alle aanwezigheden bij teamevenementen.",
	"badges.about.tour_de_paris": "Elke dag van de tour die je reed.",
	"badges.about.team_surprise": "?",
	"badges.for.distance": "Je fietste dit seizoen {value}.",
	"badges.for.elevation": "Je klom dit seizoen {value} op de fiets.",
	"badges.for.team_events": "Je deed dit seizoen mee aan {value}.",
	"badges.for.technique": "Je volgde dit seizoen {value}.",
	"badges.for.training_rynke": "Je verzamelde dit seizoen {value} in training.",
	"badges.for.run_length":
		"Je langste looprun dit seizoen: {value} in één keer.",
	"badges.for.running": "Je liep dit seizoen {value}.",
	"badges.for.ride_length": "Je langste rit dit seizoen: {value} in één keer.",
	"badges.for.virtual_rides": "Je reed dit seizoen {value} virtueel.",
	"badges.for.swim_length":
		"Je langste zwemsessie dit seizoen: {value} in één keer.",
	"badges.for.swimming": "Je zwom dit seizoen {value}.",
	"badges.for.winter_november": "In november: {value} buiten op de fiets.",
	"badges.for.winter_december": "In december: {value} buiten op de fiets.",
	"badges.for.winter_january": "In januari: {value} buiten op de fiets.",
	"badges.for.winter_february": "In februari: {value} buiten op de fiets.",
	"badges.for.team_training_rynke":
		"Alle renners samen verzamelden dit seizoen {value} in training.",
	"badges.for.team_distance": "Alle renners samen reden dit seizoen {value}.",
	"badges.for.team_elevation":
		"Alle renners samen klommen dit seizoen {value} op de fiets.",
	"badges.for.team_running": "Alle renners samen liepen dit seizoen {value}.",
	"badges.for.big_training": "{value} kwamen samen naar één teamevenement.",
	"badges.for.attendances":
		"Alle teamevenementen dit seizoen hadden samen {value}: elke renner bij elk evenement telt één keer.",
	"badges.tourDay.for": "Dag {day} van de Tour de Paris – de plaats volgt.",
	"badges.value.km": "{n} km",
	"badges.value.m": "{n} m",
	"badges.value.rynke": "{n} Rynke",
	"badges.value.events": {
		one: "{n} evenement",
		other: "{n} evenementen",
	},
	"badges.value.trainings": {
		one: "{n} training",
		other: "{n} trainingen",
	},
	"badges.value.riders": {
		one: "{n} renner",
		other: "{n} renners",
	},
	"badges.value.attendances": {
		one: "{n} bezoek",
		other: "{n} bezoeken",
	},
	"badges.value.days": { one: "{n} dag", other: "{n} dagen" },
	"badges.value.tourDay": "Dag {n}",
	"badges.surprise.new-year": "Nieuwjaar",
	"badges.surprise.new-year.for": "Je was op nieuwjaarsdag onderweg.",
	"badges.surprise.christmas-eve": "Kerstavond",
	"badges.surprise.christmas-eve.for": "Je was op kerstavond onderweg.",
	"badges.surprise.christmas": "Kerst",
	"badges.surprise.christmas.for": "Je was in de kerstdagen onderweg.",
	"badges.surprise.night-owl": "Nachtuil",
	"badges.surprise.night-owl.for":
		"Je vertrok tussen 21.30 uur en 3 uur 's nachts.",
	"badges.surprise.early-bird": "Vroege vogel",
	"badges.surprise.early-bird.for": "Je vertrok tussen 3 en 6 uur 's ochtends.",
	"badges.surprise.rest-day": "Rustdag",
	"badges.surprise.rest-day.for":
		"Een week lang elke dag actief – en dan een dag vrij. Dik verdiend!",
	"badges.surprise.day-off": "Teampauze",
	"badges.surprise.day-off.for":
		"Een dag waarop het hele team de benen omhoog legde.",
	"badges.surprise.all-out": "Iedereen op pad",
	"badges.surprise.all-out.for": "Een dag waarop echt iedereen onderweg was.",
	"badges.surprise.round-the-clock": "De klok rond",
	"badges.surprise.round-the-clock.for":
		"Iemand van het team was op één dag in elk uur onderweg.",
	"badges.surprise.relay": "Estafette",
	"badges.surprise.relay.for":
		"30 dagen op rij was er elke dag iemand van het team actief.",
	"badges.surprise.new-years-eve": "Oudejaarsavond",
	"badges.surprise.new-years-eve.for":
		"Minstens vijf van het team waren op oudejaarsavond onderweg.",
	"badges.surprise.sunday-outing": "Zondagsrit",
	"badges.surprise.sunday-outing.for":
		"Minstens tien van het team onderweg op een zondag zonder teamevenement.",
	"badges.surprise.sunday-outing.for.noEvents":
		"Minstens tien van het team onderweg op dezelfde zondag.",
	"badges.surprise.festive-500": "Festive 500",
	"badges.surprise.festive-500.for":
		"500 kilometer gereden tussen kerstavond en oudejaarsavond.",
	"badges.surprise.stage-rider": "Etappe-renner",
	"badges.surprise.stage-rider.for":
		"Drie dagen op rij elke dag 100 kilometer – net als op de tour.",
	"badges.surprise.triathlon": "Triatlon",
	"badges.surprise.triathlon.for": "Fietsen, hardlopen en zwemmen op één dag.",
	"badges.surprise.pi-day": "Pi-dag",
	"badges.surprise.pi-day.for":
		"Op Pi-dag, 14 maart, minstens 31,4 kilometer in één keer gereden.",
	"badges.surprise.solstice": "Zonnewende",
	"badges.surprise.solstice.for":
		"Buiten gereden op de kortste of de langste dag van het jaar.",
	"badges.surprise.easter": "Pasen",
	"badges.surprise.easter.for": "Met Pasen onderweg.",
	"badges.surprise.everesting": "Everesting",
	"badges.surprise.everesting.for":
		"8.848 meter geklommen in één maand – één keer de Mount Everest op.",
	"badges.surprise.winter-sleep": "Winterslaap",
	"badges.surprise.winter-sleep.for":
		"Je eerste rit buiten van het nieuwe jaar.",
	"badges.surprise.festive-team": "Feestelijk team",
	"badges.surprise.festive-team.for":
		"Het hele team reed tussen kerstavond en oudejaarsavond.",
	"badges.value.half": "Halve marathon",
	"badges.value.piRun": "Pi-run",
	"badges.value.marathon": "Marathon",
	"notification.badge": "Nieuwe badge: {name} 🏅",
	"notification.badges": "{n} nieuwe badges 🏅",
	"notification.teamBadge": "Nieuwe teambadge: {name} 🏅",
	"notification.teamBadges": "{n} nieuwe teambadges 🏅",

	"privacy.link": "Privacy en contact",
	"privacy.title": "Privacy",
	"privacy.updated": "Laatst bijgewerkt: {date}",
	"privacy.intro":
		"Hier staat welke gegevens RynkePoints verwerkt, waarvoor, wie ze ziet, hoe lang ze worden bewaard en wat je rechten zijn.",
	"privacy.controller.heading":
		"Wie verantwoordelijk is, en hoe je ons bereikt",
	"privacy.controller.body":
		"Verantwoordelijk voor de verwerking van gegevens in RynkePoints is:",
	"privacy.contact.body":
		"Voor vragen, hulp, een kopie van je gegevens of het wissen ervan, schrijf naar {email}.",
	"privacy.purpose.heading": "Waarvoor RynkePoints gegevens verwerkt",
	"privacy.purpose.body":
		"RynkePoints is de trainingsapp van {team}. Hij leest de kerncijfers van je activiteiten van Strava, maakt er Rynke (trainingspunten) en badges van, en toont ze aan jou, het team en de organisatoren. Er zijn geen advertenties, geen betalingen, geen tracking en geen analysetools. Gegevens worden nooit verkocht of doorgegeven, en nooit gebruikt voor AI of machine learning.",
	"privacy.strava.heading": "Gegevens van Strava",
	"privacy.strava.rider":
		"Over jou: je Strava-atleet-ID, je voornaam, de rechten die je gaf, en de toegangssleutels (tokens), versleuteld opgeslagen.",
	"privacy.strava.rides":
		"Per rit: activiteit-ID, titel, sporttype, starttijd en tijdzone, afstand, bewegings- en totale tijd, hoogtemeters, en of hij handmatig is ingevoerd, op een fietstrainer is gereden, privé is of door Strava is gemarkeerd.",
	"privacy.strava.runsSwims":
		"Per looprun en per zwemsessie alleen de activiteit-ID, starttijd, afstand en of hij privé is, voor de loop- en zwembadges.",
	"privacy.strava.private":
		"Alleen activiteiten vanaf de seizoensstart worden opgeslagen, en privéactiviteiten (“Alleen jij”) alleen als je daar het recht voor gaf.",
	"privacy.strava.never":
		"Nooit gelezen of opgeslagen: GPS-tracks, kaarten, routes, segmenten, foto's, beschrijvingen, hartslag, vermogen, cadans, calorieën of andere gezondheidsgegevens, je volgers, en gegevens van andere atleten.",
	"privacy.strava.how":
		"Strava meldt nieuwe, gewijzigde en verwijderde activiteiten zelf; RynkePoints vraagt er niet steeds naar. Eén keer per dag controleert RynkePoints of je nog lid bent van de Strava-club van het team.",
	"privacy.team.heading":
		"Gegevens van het team, en wat daaruit wordt berekend",
	"privacy.team.body":
		"De organisatoren registreren bij welke teamevenementen je aanwezig was, en kunnen je Rynke corrigeren met een reden en een datum. Je kunt zelf melden bij welke teamevenementen je komt of was; de organisatoren zien dat en beslissen of ze het registreren. Wie wat wanneer heeft gewijzigd, wordt ook opgeslagen.",
	"privacy.team.body.noEvents":
		"De organisatoren kunnen je Rynke corrigeren met een reden en een datum. Wie wat wanneer heeft gewijzigd, wordt ook opgeslagen.",
	"privacy.team.derived":
		"Hieruit berekent RynkePoints je Rynke, je badges en welke ritten meetellen, en waarom.",
	"privacy.team.deadline":
		"Na de kwalificatiedeadline bewaart RynkePoints voor de organisatoren of je het trainingsdoel had gehaald en hoeveel Rynke je toen had. Dit wordt verwijderd zodra het volgende seizoen begint.",
	"privacy.team.rideFigures":
		"Uit je tellende ritten telt RynkePoints sessies, kilometers en hoogtemeters per seizoen, maand en week voor het klassement zonder namen, en je typische rit, die alleen jij en de organisatoren zien. De organisatoren zien je sessies per seizoen en per dag met je voornaam.",
	"privacy.technical.heading":
		"Gegevens die nodig zijn om de app te laten werken",
	"privacy.technical.cookies":
		"Cookies: “rp_session” houdt je aangemeld, tot 180 dagen na je laatste bezoek; “rp_oauth_state” beschermt het aanmelden met Strava gedurende 10 minuten; “rp_lang” onthoudt een gekozen taal een jaar lang. Er zijn geen andere cookies en geen trackers.",
	"privacy.technical.push":
		"Meldingen zijn optioneel en per apparaat. Alleen het adres dat de pushdienst van je apparaat of browser het geeft, wordt opgeslagen. De melding zelf is leeg: wat ze toont, haalt je apparaat rechtstreeks bij RynkePoints op. Het adres wordt gewist als je meldingen uitzet, je op dat apparaat afmeldt of stopt.",
	"privacy.technical.logs":
		"Serverlogs bevatten alleen kenmerken zoals atleet- en activiteit-ID's en het soort fout, nooit toegangssleutels of activiteitsgegevens. RynkePoints slaat geen IP-adressen op.",
	"privacy.technical.oneTeam":
		"Op RynkePoints rijd je voor één team tegelijk. Daarom vraagt een team bij het koppelen aan de andere teams of je al voor een van hen rijdt. Het hoort alleen ja of nee, nooit welk team, en bewaart het antwoord niet. Stap je over naar een ander team, dan wist het team dat je verlaat alles over je.",
	// What the shared gateway keeps for routing (feature 046 FR-014).
	"privacy.technical.gateway":
		"Alle teams delen één verbinding met Strava, en Strava stuurt zijn berichten over je activiteiten naar één gedeeld adres. Dat geeft elk bericht alleen door aan het team of de teams waar je bij hoort. Daarvoor bewaart het je Strava-atleet-ID samen met die teams, en verder niets. Dit wordt in de EU opgeslagen, alleen de mensen die RynkePoints onderhouden kunnen het zien, en het wordt verwijderd als je vertrekt, uiterlijk een dag later.",
	"privacy.visibility.heading": "Wie wat ziet",
	"privacy.visibility.you":
		"Jij ziet je eigen activiteiten met hun titels, je Rynke en je badges. Niemand anders ziet de titels.",
	"privacy.visibility.team":
		"Iedereen anders in het team ziet je Rynke, in totaal en per week, zonder je naam. Je kilometers en hoogtemeters, en op welke dagen en op welk uur je actief bent, tellen mee voor de teamsommen en teambadges, zonder je naam.",
	"privacy.visibility.organisers":
		"De organisatoren zien je voornaam, je Rynke en waar ze vandaan komen, wat je nog nodig hebt, of je je trainingsdoel hebt gehaald, je teamevenementen en correcties, bij welke teamevenementen je hebt gemeld dat je komt of er was, en je kilometers buiten en virtueel en je hoogtemeters als totalen per dag, maar geen losse activiteiten.",
	"privacy.visibility.organisers.noEvents":
		"De organisatoren zien je voornaam, je Rynke en waar ze vandaan komen, wat je nog nodig hebt, of je je trainingsdoel hebt gehaald, hun correcties, en je kilometers buiten en virtueel en je hoogtemeters als totalen per dag, maar geen losse activiteiten.",
	"privacy.visibility.public":
		"Niets ervan is openbaar: voor elke pagina met deze gegevens moet je je aanmelden met Strava.",
	"privacy.legal.heading": "Rechtsgrond",
	"privacy.legal.body":
		"Het lezen van je Strava-gegevens en het delen van je Rynke zoals beschreven berusten op je toestemming, gegeven voordat je verbindt (art. 6 lid 1 sub a AVG). Teamevenementen, correcties, de noodzakelijke cookies en de logs berusten op het gerechtvaardigd belang bij het organiseren van de teamtraining en het veilig laten werken van de app (art. 6 lid 1 sub f AVG; voor cookies § 25 lid 2 TDDDG).",
	"privacy.legal.body.noEvents":
		"Het lezen van je Strava-gegevens en het delen van je Rynke zoals beschreven berusten op je toestemming, gegeven voordat je verbindt (art.\u00a06 lid 1 sub a AVG). Correcties, de noodzakelijke cookies en de logs berusten op het gerechtvaardigd belang bij het organiseren van de teamtraining en het veilig laten werken van de app (art.\u00a06 lid 1 sub f AVG; voor cookies §\u00a025 lid 2 TDDDG).",
	"privacy.retention.heading": "Hoe lang gegevens worden bewaard",
	"privacy.retention.body":
		"Je gegevens worden bewaard zolang je verbonden bent, en volgen Strava: als je een activiteit op Strava verwijdert, of privé maakt zonder daarvoor het recht te hebben gegeven, verdwijnt ze hier ook zodra Strava dat meldt, meestal binnen enkele minuten. Activiteiten van voor de seizoensstart worden gewist.",
	"privacy.retention.deletion":
		"Alle gegevens over jou worden meteen gewist, en de toegang op Strava wordt ingetrokken waar dat nog werkt, als je in de app de verbinding verbreekt, RynkePoints in je Strava-instellingen verwijdert, de Strava-club van het team verlaat (binnen 24 uur), of een verbroken verbinding niet binnen 7 dagen vernieuwt.",
	"privacy.retention.backups":
		"Daarna blijven de gegevens hoogstens 7 dagen in de automatische back-ups van de database, dan zijn ze weg. Cloudflare wist serverlogs na hoogstens 7 dagen.",
	"privacy.album":
		"Aan het eind van elk seizoen maken we voor iedereen in het team een seizoensalbum als pdf – uit de gegevens die je in de app ziet en sommen over het hele team. Dat gebeurt op de computer van de verantwoordelijke, niet bij Cloudflare. Alleen jij krijgt je album, en daarna wordt het gewist.",
	"privacy.recipients.heading": "Wie de gegevens verwerkt",
	"privacy.recipients.cloudflare":
		"RynkePoints draait bij Cloudflare, Inc. als verwerker: webserver, werkwachtrij en database. Om de pagina's te leveren en tegen aanvallen te beschermen, verwerkt Cloudflare noodzakelijkerwijs je IP-adres. Cloudflare heeft datacenters over de hele wereld, ook in de VS; voor doorgifte daarheen is Cloudflare gecertificeerd onder het EU-VS Data Privacy Framework, en gelden de EU-modelcontractbepalingen.",
	"privacy.recipients.push":
		"De pushdiensten van de makers van apparaten en browsers (zoals Google, Apple, Mozilla, Microsoft) krijgen alleen lege meldingen voor het adres van je apparaat.",
	"privacy.recipients.strava":
		"Strava is zelf verantwoordelijk voor de gegevens in je Strava-account. Het {stravaPrivacy} geldt, en gaat voor waar het met deze verklaring in strijd is.",
	"privacy.recipients.stravaPrivacy": "privacybeleid van Strava",
	"privacy.recipients.usage":
		"Strava kan gebruiksgegevens verzamelen over hoe RynkePoints de Strava-API gebruikt, en die voor elk zakelijk doel gebruiken, zoals het verbeteren van de API en het Strava-platform, het bieden van ondersteuning, of het controleren of zijn voorwaarden worden nageleefd.",
	"privacy.links.heading": "Links naar Strava",
	"privacy.links.body":
		"Links naar Strava leiden naar pagina's van Strava, dat als enige verantwoordelijk is voor de inhoud ervan. RynkePoints neemt die inhoud niet over als de zijne en heeft er geen invloed op. Horen we van onrechtmatige inhoud op een gelinkte pagina, dan verwijderen we de link.",
	"privacy.rights.heading": "Je rechten",
	"privacy.rights.body":
		"Je hebt recht op inzage, rectificatie, wissing, beperking van de verwerking, overdraagbaarheid van gegevens en bezwaar (art. 15 tot 21 AVG). Je kunt je toestemming altijd intrekken, het eenvoudigst door in de app de verbinding te verbreken; wat daarvoor gebeurde, blijft rechtmatig. Je kunt ook een klacht indienen bij een toezichthouder voor gegevensbescherming, vooral waar je woont. Voor alles bereik je ons via {email}.",
	"privacy.changes.heading": "Wijzigingen",
	"privacy.changes.body":
		"Als verandert wat RynkePoints leest, of wie het ziet, vragen we opnieuw om je toestemming voordat de app je iets laat zien.",
	// Feature 019: team-event reports (contracts/messages.md).
	"nav.events": "Evenementen",
	"nav.organiser.open": "Orga, open meldingen: {n}",
	"events.heading": "Teamevenementen 📅",
	"events.until": "tot {date}",
	"events.note.title": "Meld het hier zelf",
	"events.note.body":
		"We kunnen je deelname aan teamevenementen nog niet uit Spond of Strava halen. Laat ons hier weten bij welke evenementen je komt of was.",
	"events.upcoming": "Binnenkort",
	"events.upcoming.hint":
		"“Ik doe mee” laat het alleen de organisatoren weten. Je krijgt Rynke zodra het evenement voorbij is en de organisatoren je hebben toegevoegd. Tot die tijd kun je je altijd bedenken.",
	"events.upcoming.none": "Nog geen teamevenementen gepland.",
	"events.past": "Voorbij",
	"events.past.none": "Nog geen teamevenementen dit seizoen.",
	"events.past.all": "Alles tonen",
	"events.amount.team": "+{n} Team",
	"events.amount.training": "+{n} Training",
	"events.join": "Ik doe mee",
	"events.joined.label": "Ik doe mee. Tik om af te zeggen.",
	"events.report": "Ik was erbij",
	"events.reported.label": "Ik was erbij, gemeld. Tik om in te trekken.",
	"events.attended": "Je was erbij",
	"events.caption.open": "Erbij?",
	"events.caption.joined": "Erbij",
	"events.caption.reported": "Gemeld",
	"events.caption.attended": "Genoteerd",
	"events.error.already_attending": "Je bent al aan dit evenement toegevoegd.",
	"events.error.event_missing": "Dit evenement bestaat niet meer.",
	"organiser.switch.events.open": "Evenementen, open meldingen: {n}",
	"organiser.requests.heading": {
		one: "{n} open melding ⏳",
		other: "{n} open meldingen ⏳",
	},
	"organiser.requests.intro": {
		one: "Renners zeggen dat ze erbij waren – bij {n} evenement.",
		other: "Renners zeggen dat ze erbij waren – bij {n} evenementen.",
	},
	"organiser.requests.open": "Evenement openen",
	"organiser.requests.confirm": "Toevoegen",
	"organiser.requests.confirm.label": "{name} toevoegen aan {event}",
	"organiser.requests.deny": "Afwijzen",
	"organiser.requests.deny.label": "Melding van {name} voor {event} afwijzen",
	"organiser.requests.confirmAll": "Alle {n} toevoegen",
	"organiser.requests.wants": "⏳ Wil worden toegevoegd: {event}",
	"organiser.done.confirmed": "{names} toegevoegd.",
	"organiser.done.denied": "Melding van {names} afgewezen.",
	"organiser.done.undone": "Ongedaan gemaakt.",
	"organiser.done.attendance.reports":
		"Opgeslagen: {yes} toegevoegd, {no} afgewezen, {open} open.",
	"organiser.undo": "Ongedaan maken",
	"organiser.error.request_settled":
		"Iemand anders heeft deze melding al afgehandeld.",
	"organiser.error.undo_expired": "Dat kan niet meer ongedaan worden gemaakt.",
	"organiser.events.attendees.you": "Personen: {count}, jij ook",
	"organiser.events.intents": "Komen: {count}",
	"organiser.events.open": "⏳ {count} open",
	"organiser.events.self": "Ik was er ook",
	"organiser.events.upcoming": "Binnenkort",
	"organiser.events.past": "Voorbij",
	"organiser.attendance.headingFuture": "Wie komt er?",
	"organiser.attendance.count": "Aanwezig: {count}",
	"organiser.attendance.countFuture": "Komen: {count}",
	"organiser.attendance.legend": "Wat de vakjes tonen",
	"organiser.attendance.legend.empty": "Leeg – niet aanwezig",
	"organiser.attendance.legend.grey": "Grijs – melding, nog open",
	"organiser.attendance.legend.greyFuture": "Grijs – komt",
	"organiser.attendance.legend.checked": "Vinkje – aanwezig, levert Rynke op",
	"organiser.attendance.confirmAll": "Alle {n} meldingen toevoegen",
	"organiser.attendance.tag.open": "Melding open",
	"organiser.attendance.tag.yes": "wordt toegevoegd",
	"organiser.attendance.tag.no": "wordt afgewezen",
	"organiser.attendance.tag.intent": "komt",
	"organiser.attendance.summary":
		"Meldingen: {yes} worden toegevoegd, {no} afgewezen, {open} open",
	"organiser.overview.group.requests": "Renners met een open melding",
	"organiser.overview.column.requests": "Melding",
	// The Overview's progress charts (feature 009 contracts/messages.md).
	"progress.heading": "Je seizoen tot nu toe",
	"progress.rules":
		"Berekend met regelversie {version}, voor het hele seizoen.",
	"progress.nothingYet": "Je hebt dit seizoen nog geen Rynke verdiend.",
	"progress.periods.label": "Periode",
	"progress.period.season": "Heel seizoen",
	"progress.period.3m": "Laatste 3 maanden",
	"progress.period.4w": "Laatste 4 weken",
	"progress.chart.training":
		"Trainings-Rynke van {from} tot {to}: {value} aan het eind, doel {threshold}",
	"progress.chart.team":
		"Team-Rynke van {from} tot {to}: {value} aan het eind, doel {threshold}",
	"progress.legend.threshold": "Doel ({value})",
	"progress.help":
		"Pijltjestoetsen kiezen een dag, + en − zoomen, Page Up/Down verschuiven, 0 toont het hele seizoen.",
	"progress.day": "{date} · {training} Trainings-Rynke · {team} Team-Rynke",
	"progress.day.noEvents": "{date} · {training} Trainings-Rynke",
	"progress.table.summary": "Cijfers als tabel",
	"progress.table.week": "Week vanaf",
	"progress.table.total": "Totaal",
	"progress.legend.pace": "Gelijkmatig tempo tot de deadline",
	"progress.legend.needed": "Nodig buiten ({value})",
	"progress.day.ahead": "{n} voor op tempo ({pace})",
	"progress.day.behind": "{n} achter op tempo ({pace})",
	"progress.day.onPace": "precies op tempo ({pace})",
	"progress.day.series": "{series}: {text}",
	"progress.day.outside": "waarvan buiten: {value}",

	"album.title": "Rynke-album",
	"album.team.name": "{team}",
	"album.season": "Seizoen {season}",
	"album.owner": "Dit album is van",
	"album.coin": "De Rynke-munt",
	"album.rider.training": "Trainings-Rynke",
	"album.rider.team": "Team-Rynke",
	"album.rider.events": "Bezochte teamevenementen",
	"album.team.heading": "Het seizoen van het team",
	"album.team.training": "{count} Trainings-Rynke samen",
	"album.events.date": "Datum",
	"album.events.kind": "Soort",
	"album.events.name": "Naam",
	"album.events.riders": "Renners",
	"album.events.you": "Jij",
	"album.events.attended": "aanwezig",
	"album.events.none": "Nog geen teamevenementen.",
	"album.events.count":
		"Teamevenementen: {count}, waarvan {tour} dagen van de Tour de Paris",
	"album.events.noTour": "Teamevenementen: {count}, nog geen tourdagen",
	"album.events.yours": "je was erbij ({count})",
	"album.continued": "{title} (vervolg)",
	"album.stickers.mine": "Mijn badges",
	"album.stickers.team": "Teambadges",
	"album.stickers.count": "{earned} van {total}",
	"album.stickers.secret": "?",
	"album.cutoff": "Stand van {date}",

	// Feature 025: the admin view.
	"nav.admin": "Beheer",
	"nav.admin.marks": {
		one: "Beheer, {n} vraagt je aandacht",
		other: "Beheer, {n} vragen je aandacht",
	},
	"admin.switch.label": "Beheerweergaven",
	"admin.switch.usage": "Gebruik",
	"admin.switch.riders": "Renners en rollen",
	"admin.roles.hint":
		"De Orga ziet de trainingscijfers en Rynke van alle renners. Admins zitten altijd ook in de Orga en beheren daarnaast de app: gebruik, renners en rollen.",
	"admin.roles.hint.events":
		"De Orga ziet de trainingscijfers en Rynke van alle renners, maakt evenementen aan en noteert wie er was. Admins zitten altijd ook in de Orga en beheren daarnaast de app: gebruik, renners en rollen.",
	"admin.roles.admins": "Admins",
	"admin.roles.orga": "Orga",
	"admin.roles.you": "Jij",
	"admin.roles.change": "Wijzigen",
	"admin.roles.adminSince": "Admin sinds {date}",
	"admin.roles.orgaSince": "In de Orga sinds {date}",
	"admin.roles.ownNote": "Alleen een andere admin kan je eigen rol wijzigen.",
	"admin.roles.onlyAdmin":
		"Behalve jij is niemand admin. Alleen een andere admin kan je eigen rol wijzigen.",
	"admin.roles.orgaNote": "Admins hebben ook Orga-rechten.",
	"admin.roles.orgaNone": "Niemand behalve de admins.",
	"admin.roles.without.heading": "Zonder rol",
	"admin.roles.without.note":
		"Hier staan alleen renners die hun gegevens met het team delen: {listed}. Akkoord nog niet gegeven: {waiting}. Geblokkeerd: {blocked}.",
	"admin.roles.without.empty": "Iedereen hier heeft al een rol.",
	"admin.roles.search": "Renner zoeken",
	"admin.roles.searchNone": "Niemand gevonden.",
	"admin.roles.sheet.note":
		"{name} krijgt een bericht bij het volgende openen van de app.",
	"admin.roles.sheet.role": "Rol",
	"admin.roles.choice.none": "Geen",
	"admin.roles.choice.none.text": "Ziet wat alle renners zien.",
	"admin.roles.choice.orga": "Orga",
	"admin.roles.choice.orga.text":
		"Ziet de trainingscijfers en Rynke van alle renners.",
	"admin.roles.choice.orga.text.events":
		"Ziet de trainingscijfers en Rynke van alle renners, maakt evenementen aan en noteert wie er was.",
	"admin.roles.choice.admin": "Admin",
	"admin.roles.choice.admin.text":
		"Alles wat de Orga heeft, plus het gebruik van de app, renners verwijderen en rollen wijzigen.",
	"admin.roles.cancel": "Annuleren",
	"admin.roles.save": "Opslaan",
	"admin.roles.done.orga": "{name} zit nu in de Orga.",
	"admin.roles.done.admin": "{name} is nu admin.",
	"admin.roles.done.notAdmin": "{name} is geen admin meer.",
	"admin.roles.done.none": "{name} zit niet meer in de Orga.",
	"admin.roles.undo": "Ongedaan maken",
	"admin.roles.error.self":
		"Alleen een andere admin kan je eigen rol wijzigen.",
	"admin.roles.error.unknown":
		"Deze persoon is hier niet meer. Er is niets gewijzigd.",
	"admin.remove.error.lastAdmin":
		"Dit is de enige admin van het team. Eerst moet iemand anders admin worden.",
	"role.card.orga.title": "Je zit nu in de Orga",
	"role.card.orga.body":
		"{by} heeft je op {date} aan de Orga toegevoegd. Het Orga-tabblad is nieuw; de rondleiding laat zien wat erin zit.",
	"role.card.orga.consent":
		"De renners hebben ermee ingestemd dat de Orga hun gegevens ziet. Doorgeven hoort daar niet bij.",
	"role.card.admin.title": "Je bent nu admin",
	"role.card.admin.body":
		"{by} heeft je op {date} admin gemaakt. Onder Admin zie je het gebruik van de app en alle renners met hun koppeling, en geef je de rollen. Daarmee zit je ook in de Orga.",
	"role.card.notAdmin.title": "Je bent geen admin meer",
	"role.card.notAdmin.body":
		"{by} heeft je op {date} de adminrol afgenomen. Je zit nog steeds in de Orga.",
	"role.card.none.title": "Je zit niet meer in de Orga",
	"role.card.none.body":
		"{by} heeft je op {date} uit de Orga gehaald. Je ziet renners niet meer met naam.",
	"role.card.none.events": "Je evenementen vind je weer onder Evenementen.",
	"role.card.tour": "Rondleiding starten",
	"role.card.orgaTour": "Orga-rondleiding starten",
	"role.card.later": "Later",
	"role.card.ok": "Begrepen",
	"settings.orga.title": "Wie zit er in de Orga",
	"settings.orga.admin": "{name} (admin)",
	"settings.orga.text":
		"Zij zien je Rynke, kilometers en hoogtemeters met je voornaam. Admins beheren daarnaast de app. Komt er iemand bij, dan staat dat hier.",
	"settings.orga.link": "Leden wijzigen",
	"admin.allowance.strava_read_15m": "Strava-leesverzoeken per 15 minuten",
	"admin.allowance.strava_all_15m": "Strava-verzoeken per 15 minuten",
	"admin.allowance.strava_read_daily": "Strava-leesverzoeken per dag",
	"admin.allowance.strava_all_daily": "Strava-verzoeken per dag",
	"admin.allowance.riders_connected": "Verbonden renners",
	"admin.allowance.cf_worker_requests": "Worker-verzoeken per dag",
	"admin.allowance.cf_queue_operations": "Wachtrijbewerkingen per dag",
	"admin.allowance.cf_d1_rows_read": "Gelezen databaserijen per dag",
	"admin.allowance.cf_d1_rows_written": "Geschreven databaserijen per dag",
	"admin.allowance.cf_d1_storage_bytes": "Databaseopslag",
	"admin.gigabytes": "{n} GB",
	"admin.level.warning": "Waarschuwing",
	"admin.level.early": "Let op",
	"admin.level.critical": "Kritiek",
	"admin.figure.numbers": "{used} van {limit} · {percent} %",
	"admin.figure.split": "Dit team: {team} · Niet toegewezen: {rest}",
	"admin.figure.teamCount": "{team}: {n} ({percent}\u00a0%)",
	"admin.figure.teamNone": "{team}: nog geen cijfers",
	"admin.figure.rest": "Niet toegewezen: {n}",
	"admin.figure.notSplit": "Dit cijfer kan nog niet per team worden verdeeld.",
	"admin.teams.other": "Ander team",
	"admin.teams.otherN": "Ander team {n}",
	"admin.teams.shared": "Gedeeld (gateway)",
	"admin.figure.seen": "Stand van {time} UTC",
	"admin.figure.notSeen": "Nog niet waargenomen",
	"admin.figure.noValue": "Nog geen waarde · limiet {limit}",
	"admin.strava.heading": "Strava",
	"admin.cloudflare.heading": "Cloudflare",
	"admin.cloudflare.note":
		"Voor het hele account, en bij benadering: de analyses van Cloudflare lopen achter en zijn geen factuurmaat.",
	"admin.cloudflare.unavailable":
		"De cijfers van Cloudflare zijn nu niet beschikbaar. Dit zijn de laatst bekende waarden.",
	"admin.refresh": "Nu bijwerken",
	"admin.strava.figure.strava_read_daily": "Leesverzoeken per dag",
	"admin.strava.figure.strava_all_daily": "Verzoeken per dag",
	"admin.strava.figure.strava_read_15m": "Leesverzoeken per 15 minuten",
	"admin.strava.figure.strava_all_15m": "Verzoeken per 15 minuten",
	"admin.betrieb.heading": "Bedrijf",
	"admin.betrieb.when": "laatste 30 dagen",
	"admin.betrieb.noFigures": "Nog geen cijfers",
	"admin.waiting.none": "Er wacht niets.",
	"admin.waiting.note":
		"Werk dat het Strava-budget tegenhoudt, probeert het later opnieuw.",
	"admin.calls.today": {
		one: "Vandaag {n} aanroep van dit team",
		other: "Vandaag {n} aanroepen van dit team",
	},
	"admin.calls.heldToday": "{n} tegengehouden",
	"admin.calls.heldNone": "niets tegengehouden",
	"admin.recheck.line":
		"{allowance} controles per dag · {riders} actieve renners · {last}",
	"admin.recheck.lastRun": "laatst op {date}",
	"admin.recheck.notRun": "nog niet gedraaid",
	"admin.routing.today": "Vandaag {n} doorgegeven",
	"admin.routing.todayCalm": "Vandaag {n} doorgegeven, niets bijzonders",
	"admin.cpu.lineNone": "Nog geen cijfers · limiet {limit} per run",
	"admin.cpu.line": "Vandaag {cut} van {runs} runs afgebroken",
	"admin.switch.usage.marks": {
		one: "Gebruik, {n} vraagt je aandacht",
		other: "Gebruik, {n} vragen je aandacht",
	},
	"admin.lage.heading": "Dit vraagt je aandacht",
	"admin.lage.calm": "Alles binnen de grenzen",
	"admin.lage.calmLine":
		"Geen cijfer heeft zijn let-op-grens bereikt, alle teams hebben geantwoord, er wacht niets. Stand van {time} UTC.",
	"admin.lage.calmLineWaiting":
		"Geen cijfer heeft zijn let-op-grens bereikt en alle teams hebben geantwoord. Stand van {time} UTC.",
	"admin.lage.critical": {
		one: "{n} kritiek",
		other: "{n} kritiek",
	},
	"admin.lage.warning": {
		one: "{n} waarschuwing",
		other: "{n} waarschuwingen",
	},
	"admin.lage.early": {
		one: "{n} let op",
		other: "{n} let op",
	},
	"admin.lage.strava": "Strava, vandaag",
	"admin.lage.cloudflare": "Cloudflare, stand van {date}",
	"admin.lage.earlyLine": "boven de let-op-grens van {n}\u00a0%",
	"admin.lage.day": "{table}: {date}",
	"admin.lage.recheck.over24h": "Renners hebben langer dan 24 uur gewacht",
	"admin.lage.recheck.order": "Lijst in de verkeerde volgorde",
	"admin.lage.routing.missed": "Dreigend verlies",
	"admin.lage.routing.possible": "Mogelijk verlies",
	"admin.lage.routing.everyone": "Te veel naar alle teams gestuurd",
	"admin.lage.calls": "De aanroepen kloppen niet",
	"admin.lage.dismiss": "Gezien",
	"admin.lage.dismissLabel": "Gezien: {title}",
	"admin.lage.cpu": "{owner}: runs afgebroken",
	"admin.lage.cpuLine": "{cut} van {runs} vandaag",
	"admin.lage.team.stale": "{team} heeft niet geantwoord",
	"admin.lage.team.staleLine":
		"Zijn nieuwe cijfers ontbreken tot het weer antwoordt. Laatste antwoord: {time} UTC.",
	"admin.lage.team.never": "{team} heeft nog nooit geantwoord",
	"admin.lage.team.neverLine":
		"Zijn cijfers ontbreken in alle waarden tot het antwoordt.",
	"admin.lage.device": "Je krijgt geen gebruiksmeldingen",
	"admin.lage.deviceLine": "Op geen van je apparaten staan meldingen aan.",
	"admin.figure.of": "{used} van {limit}",
	"admin.figure.levels":
		"Let op vanaf {early}\u00a0%, waarschuwing vanaf {warning}\u00a0%, kritiek vanaf {critical}\u00a0%.",
	"admin.figure.levelsNoEarly":
		"Waarschuwing vanaf {warning}\u00a0%, kritiek vanaf {critical}\u00a0%.",
	"admin.figure.whose.team": "{team} {n}",
	"admin.figure.whose.none": "{team}: geen cijfers",
	"admin.figure.whose.window": "alleen dit team",
	"admin.figure.whose.account": "hele account",
	"admin.strava.when": "vandaag, UTC",
	"admin.cloudflare.when": "stand van {time} UTC",
	"admin.strava.note":
		"Bij de 15-minutencijfers tellen verzoeken van andere teams als niet toegewezen: de teams wisselen deze cijfers niet uit.",
	"admin.strava.quiet": "15-minutencijfers op 0\u00a0% zijn verborgen.",
	"admin.recheck.heading": "Hercontrole van ritten",
	"admin.recheck.allowance":
		"{allowance} controles per dag voor dit team · {riders} actieve renners (met een activiteit in de laatste 30 dagen)",
	"admin.recheck.none": "Er is nog geen controle uitgevoerd.",
	"admin.recheck.made": "Gecontroleerd",
	"admin.recheck.skipped": "Uitgesteld",
	"admin.recheck.failed": "Mislukt",
	"admin.recheck.over24h": "Langer dan 24\u00a0uur gewacht",
	"admin.recheck.runsHeld": {
		one: "{n} ronde aangehouden",
		other: "{n} rondes aangehouden",
	},
	"admin.recheck.listOrder": "volgorde van de lijst",
	"admin.cpu.heading": "CPU-tijd van de Workers",
	"admin.cpu.intro":
		"Elke run van een Worker mag {limit} CPU-tijd gebruiken. Afgebroken runs zijn fouten; Cloudflare vergeeft een enkele overschrijding. Mediaan: de helft van de runs van een dag bleef eronder. Traagste: de traagste 1 op 100 runs.",
	"admin.cpu.ms": "{n}\u00a0ms",
	"admin.cpu.pair": "{median} / {slowest}\u00a0ms",
	"admin.cpu.cutOff": "{cut} van {runs} afgebroken",
	"admin.cpu.pairHead": "Mediaan / traagste",
	"admin.cpu.chart": "Mediane CPU-tijd per week, seizoen {season}: {names}",
	"admin.cpu.months": "sep|okt|nov|dec|jan|feb|mrt|apr|mei|jun|jul|aug",
	"admin.cpu.under":
		"Per week de hoogste dagmediaan; de gestippelde lijn is vandaag. De limiet van {limit} per run ligt ver boven dit bereik.",
	"admin.cpu.underLimit":
		"Per week de hoogste dagmediaan; de gestippelde lijn is vandaag, de rode gestreepte de limiet van {limit} per run.",
	"admin.cpu.seasonNone":
		"Voor dit seizoen is nog geen mediaan geregistreerd. De grafiek vult zich vanaf de eerste geregistreerde dag.",
	"admin.cpu.none": "Nog geen CPU-cijfers vastgelegd.",
	"admin.cpu.unavailable":
		"De CPU-cijfers van Cloudflare konden de laatste keer niet worden opgehaald. De tabel toont de dagen die tot nu toe zijn vastgelegd.",
	// Feature 046: gateway routing in the usage view (contracts/usage-view.md).
	"admin.routing.heading": "Gateway-routering",
	"admin.routing.note":
		"De laatste 30 dagen. Tijdens de proef krijgt elk team nog elk bericht; een dreigend verlies is een bericht over iemand van het team dat de routering hier niet had bezorgd. Verworpen: berichten over iemand die het team niet heeft. Een dag wordt gemarkeerd bij een dreigend of mogelijk verlies, of als meer dan 1\u00a0% van de berichten naar alle teams ging terwijl alle teams routeerden.",
	"admin.routing.none": "Nog geen cijfers.",
	"admin.routing.copy": "Bezorgd via de kopie",
	"admin.routing.everyone": "Naar alle teams",
	"admin.routing.missed": "Dreigende verliezen",
	"admin.routing.wasted": "Onnodig bezorgd",
	"admin.routing.dropped": "Verworpen",
	"admin.routing.corrections": "Correcties door de lijst",
	"admin.routing.possible": "Mogelijke verliezen",
	"admin.routing.found": "Gevonden door de hercontrole",
	"admin.routing.others": "Andere teams",
	"admin.calls.heading": "Aanroepen naar Strava",
	"admin.calls.intro":
		"De laatste 30 dagen volgens UTC: elke aanroep van dit team naar Strava, en de aanroepen die het budget tegenhield. Tegengehouden werk probeert het later opnieuw. Onder de tabel staat waarvoor de aanroepen van de gekozen dag waren.",
	"admin.calls.none": "Nog geen aanroep geteld.",
	"admin.calls.heldBack": "Tegengehouden",
	"admin.calls.day": "Aanroepen op {date}",
	"admin.calls.dayNone": "Geen aanroepen die dag.",
	"admin.calls.for": "Waarvoor",
	"admin.calls.total": "Totaal",
	"admin.calls.action.connect": "Verbinden",
	"admin.calls.action.import": "Seizoensimport",
	"admin.calls.action.ride-event": "Gemelde rit",
	"admin.calls.action.club-check": "Dagelijkse clubcontrole",
	"admin.calls.action.recheck": "Hercontrole van ritten",
	"admin.calls.action.reread": "Eenmalig opnieuw lezen",
	"admin.calls.action.leave": "Toegang teruggeven",
	"admin.calls.action.disconnect": "Ontkoppeling gemeld door Strava",
	"admin.calls.action.unassigned": "Niet toegewezen",
	"admin.calls.endpoint.clubs": "Clubs",
	"admin.calls.endpoint.activity": "Eén activiteit",
	"admin.calls.endpoint.activities": "Activiteitenlijst",
	"admin.calls.endpoint.token": "Token ophalen of vernieuwen",
	"admin.calls.endpoint.revoke": "Token intrekken",
	"admin.calls.all": "Alle teams",
	"admin.calls.strava": "Strava",
	"admin.calls.missing": "ontbreekt",
	"admin.waiting.heading": "Wachten op het Strava-budget",
	"admin.waiting.body": {
		one: "{n} item wacht, klaar over ongeveer {time}.",
		other: "{n} items wachten, klaar over ongeveer {time}.",
	},
	"admin.waiting.minutes": { one: "{n} minuut", other: "{n} minuten" },
	"admin.waiting.hours": { one: "{n} uur", other: "{n} uur" },
	"admin.waiting.days": { one: "{n} dag", other: "{n} dagen" },
	"admin.alerts.heading": "Gebruiksmeldingen",
	"admin.alerts.title": "Meldingen: let op, waarschuwing en kritiek",
	"admin.alerts.levels":
		"Eén keer per cijfer en niveau: vanaf de let-op-grens, bij 80 % en bij 95 %.",
	"admin.alerts.off":
		"Je krijgt geen meldingen over het gebruik. Deze pagina markeert de cijfers wel.",
	"admin.history.days": "Elke dag",
	"admin.history.hideDays": "Dagen verbergen",
	"admin.history.none":
		"Nog niets geregistreerd. Er wordt één keer per uur geregistreerd.",
	"admin.history.since": "Registratie begon op {date}.",
	"admin.history.chart":
		"{name}: elke dag als aandeel van de limiet, van {first} tot {last}. De tabel heeft de cijfers.",
	"admin.history.day": "Dag",
	"admin.history.used": "Gebruikt",
	"admin.history.limit": "Limiet",
	"admin.history.share": "Aandeel",
	"admin.history.team": "Dit team",
	"admin.history.peak": "Hoogste 15 min",
	"admin.history.percent": "{n} %",
	"admin.history.gap": "Niets geregistreerd",
	"admin.history.ridersNote":
		"Verbonden renners zijn van dit team zelf, dus het hele cijfer is zijn aantal.",
	"admin.riders.none": "Nog geen renner is akkoord gegaan.",
	"admin.riders.status": "Verbinding",
	"admin.riders.status.connected": "Verbonden",
	"admin.riders.status.needs_reconnect": "Moet opnieuw verbinden",
	"admin.riders.connected": "Verbonden op",
	"admin.riders.checked": "Lidmaatschap laatst gecontroleerd",
	"admin.riders.import": "Import",
	"admin.riders.import.waiting": "Wacht op start",
	"admin.riders.import.running": "Loopt",
	"admin.riders.import.stuck": "Vastgelopen",
	"admin.riders.import.done": "Klaar",
	"admin.riders.remove": "Verwijderen",
	"admin.riders.guests.heading": "Gasten",
	"admin.riders.guest": "Gast",
	"admin.riders.attention.import": "Import loopt nog",
	"admin.riders.attention.importStuck":
		"Import vastgelopen – opnieuw verbinden start hem opnieuw",
	"admin.riders.guest.since": "Verbonden op {date}",
	"admin.riders.guests.note":
		"Gasten krijgen hier geen rol; Wijzigen toont hun verbinding en Verwijderen.",
	"admin.remove.title": "{name} verwijderen?",
	"admin.remove.explain":
		"Dit kan niet ongedaan worden gemaakt. Al hun gegevens worden gewist en hun Strava-toegang ingetrokken. Ze kunnen niet meer met dit team verbinden, ook niet zolang ze in de club zitten: hun Strava-ID blijft op de blokkeerlijst.",
	"admin.remove.explain.guest":
		"Dit kan niet ongedaan worden gemaakt. Alle gegevens van de gast bij dit team worden gewist; de Strava-toegang blijft, omdat het eigen team van de gast die nodig heeft. Hun Strava-ID blijft op de blokkeerlijst, ook als het op de gastenlijst staat.",
	"admin.remove.confirm": "Verwijderen en blokkeren",
	"admin.remove.cancel": "Annuleren",
	"admin.remove.done.removed": "De renner is verwijderd en geblokkeerd.",
	"admin.remove.error.self":
		"Je kunt jezelf niet verwijderen. Wil je stoppen, gebruik dan {leave}.",
	"admin.remove.error.unknown":
		"Dat is geen renner uit deze lijst. Er is niets veranderd.",
	"admin.remove.leaveLink": "Mijn gegevens wissen",
	"notification.usage.warning": "{allowance}: {percent} %",
	"notification.usage.early": "Let op: {allowance} op {percent} %",
	"notification.usage.critical": "Kritiek: {allowance} op {percent} %",
	"notification.usage.cpuWarning":
		"Cloudflare heeft vandaag runs afgebroken, meestal door te veel CPU-tijd.",
	"notification.usage.cpuCritical":
		"Kritiek: Cloudflare heeft vandaag meer dan 1 op 100 runs afgebroken.",
	"notice.blocked.title": "Je kunt niet meedoen in dit team",
	"notice.blocked.body":
		"Een beheerder heeft je uit dit team verwijderd. We bewaren alleen je Strava-ID, zodat je niet opnieuw kunt verbinden.",
	"switchTeam.title": "Je rijdt al voor een ander team",
	"switchTeam.body":
		"Op RynkePoints rijd je voor één team tegelijk, en je rijdt hier al voor een ander team. Bij dit team is nog niets van je opgeslagen.",
	"switchTeam.cost":
		"Stap je over naar dit team, dan wist het andere team daar je ritten, Rynke en badges. Dit team telt de ritten van je seizoen opnieuw, volgens zijn eigen regels.",
	"switchTeam.switch": "Overstappen naar dit team",
	"switchTeam.stay": "Bij mijn team blijven",
	"organiser.graphs.heading": "Voortgang",
	"organiser.graphs.title.outdoor": "Kilometers buiten (km)",
	"organiser.graphs.title.virtual": "Virtuele kilometers (km)",
	"organiser.graphs.title.elevation": "Hoogtemeters (m)",
	"organiser.graphs.title.sessions": "Sessies",
	"organiser.graphs.tabs.label": "Grafiek",
	"organiser.graphs.tab.outdoor": "Buiten",
	"organiser.graphs.tab.virtual": "Virtueel",
	"organiser.graphs.tab.elevation": "Hoogtemeters",
	"organiser.graphs.tab.sessions": "Sessies",
	"organiser.graphs.picker.label": "Getoond in de grafieken",
	"organiser.graphs.picker.find": "Zoek een renner",
	"organiser.graphs.picker.clear": "Alles wissen",
	"organiser.graphs.picker.done": "Klaar",
	"organiser.graphs.picker.notAgreed": "Nog geen lijn, niet akkoord: {names}",
	"organiser.graphs.picker.noMatch": "Geen renner past bij “{query}”.",
	"organiser.graphs.summary.riders": "Getoonde renners: {n}",
	"organiser.graphs.summary.average": "teamgemiddelde",
	"organiser.graphs.summary.total": "teamtotaal",
	"organiser.graphs.summary.none": "Niets geselecteerd",
	"organiser.graphs.average": "Teamgemiddelde",
	"organiser.graphs.total": "Teamtotaal",
	"organiser.graphs.from": "Van",
	"organiser.graphs.to": "Tot",
	"organiser.graphs.range.label": "Snelle perioden",
	"organiser.graphs.range.season": "Seizoen",
	"organiser.graphs.range.3m": "3 maanden",
	"organiser.graphs.range.4w": "4 weken",
	"organiser.graphs.range.custom": "Aangepast",
	"organiser.graphs.mode.label": "Wat elk punt toont",
	"organiser.graphs.mode.running": "Lopend totaal",
	"organiser.graphs.mode.daily": "Per dag",
	"organiser.graphs.hint.mouse":
		"Sleep over een grafiek om datums te kiezen. “Seizoen” toont weer alles.",
	"organiser.graphs.hint.touch":
		"Knijp om te zoomen, sleep opzij om te verschuiven, tik voor een dag. “Seizoen” toont weer alles.",
	"organiser.graphs.windowStart": "Kwalificatie begint",
	"organiser.graphs.windowStart.hint":
		"De stippellijn markeert het begin van de kwalificatie op {date}. Ritten daarvoor leveren geen Rynke op.",
	"organiser.graphs.note.one":
		"1 renner heeft geen lijn, nog niet akkoord met het tonen van dagcijfers.",
	"organiser.graphs.note.other":
		"{n} renners hebben geen lijn, nog niet akkoord met het tonen van dagcijfers.",
	"organiser.graphs.note.nobody":
		"Renners wordt nog om akkoord gevraagd. Nog geen lijnen.",
	"organiser.graphs.value.km": "{n} km",
	"organiser.graphs.value.m": "{n} m",
	"organiser.graphs.value.sessions": "Sessies: {n}",
	"organiser.graphs.readout.range": "{from} – {to}, totaal",
	"organiser.graphs.aria": "{title} van {from} tot {to}: {lines}",
	"organiser.graphs.view.label": "Wat tonen",
	"organiser.graphs.view.graphs": "Grafieken",
	"organiser.graphs.view.riders": "Renners ({n})",
	"organiser.graphs.reports": {
		one: "{n} open melding",
		other: "{n} open meldingen",
	},
	"organiser.graphs.reports.showAll": "Alle {n} tonen",
	"organiser.graphs.rows.noMatch": "Geen renner past bij “{query}”.",
	"organiser.graphs.rows.report": "Melding",
	"consent.admins":
		"Beheerders laten de app draaien voor het team. Ze zien je voornaam, of je verbonden bent en sinds wanneer, wanneer je clublidmaatschap laatst is gecontroleerd en of je import nog loopt, maar geen ritten of Rynke. Ze kunnen je uit het team verwijderen: je gegevens worden dan gewist, en alleen je Strava-ID blijft op een blokkeerlijst, zodat je niet opnieuw met dit team kunt verbinden.",
	"privacy.visibility.admins":
		"De beheerders, die de app voor het team laten draaien, zien je voornaam, of je verbonden bent en sinds wanneer, wanneer je clublidmaatschap laatst is gecontroleerd en of je import nog loopt, maar geen activiteiten of Rynke.",
	"privacy.legal.blocklist":
		"De blokkeerlijst berust op het gerechtvaardigd belang van het team om iemand die het heeft verwijderd buiten te houden (art. 6 lid 1 sub f AVG), niet op toestemming. Om wissing ervan te vragen, schrijf je naar de hierboven genoemde verantwoordelijke.",
	"privacy.retention.blocklist":
		"De enige uitzondering: als een beheerder je verwijdert, blijft je Strava-ID op de blokkeerlijst van het team zolang het team de app gebruikt, zonder naam, datum of reden, zodat je niet opnieuw kunt verbinden. Al het andere wordt gewist.",

	// Common badge names, for teams without their own (feature 026 FR-052).
	"badge.name.distance-100": "De eerste honderd",
	"badge.name.distance-500": "Halve duizend",
	"badge.name.distance-1000": "Vier cijfers",
	"badge.name.distance-2500": "Tijd voor een nieuwe ketting",
	"badge.name.distance-5000": "De lange weg",
	"badge.name.elevation-1000": "Eerste verticale kilometer",
	"badge.name.elevation-5000": "Voorbij de Mont Blanc",
	"badge.name.elevation-10000": "Everest afgevinkt",
	"badge.name.elevation-25000": "Stratosfeer",
	"badge.name.team-events-1": "Eerste teamtreffen",
	"badge.name.team-events-5": "Bekend gezicht",
	"badge.name.team-events-10": "Vaste klant",
	"badge.name.team-events-20": "Hoort bij het meubilair",
	"badge.name.technique-1": "Eerste technieklesje",
	"badge.name.technique-2": "Technisch in orde",
	"badge.name.training-rynke-1": "De eerste Rynke",
	"badge.name.training-rynke-25": "Opgewarmd",
	"badge.name.training-rynke-50": "Halve honderd",
	"badge.name.training-rynke-100": "Drie cijfers",
	"badge.name.training-rynke-150": "Zadelvast",
	"badge.name.training-rynke-200": "Tweehonderd",
	"badge.name.training-rynke-250": "Lekker bezig",
	"badge.name.training-rynke-300": "Nog steeds bezig",
	"badge.name.training-rynke-400": "Niet te stoppen",
	"badge.name.training-rynke-500": "Klaar voor de tour",
	"badge.name.run-length-5": "Vijf in één keer",
	"badge.name.run-length-10": "Tien in één keer",
	"badge.name.run-length-15": "Vijftien in één keer",
	"badge.name.run-length-half": "Halve marathon",
	"badge.name.run-length-pi-run": "Pi-run",
	"badge.name.run-length-marathon": "Marathon",
	"badge.name.running-10": "Hardloopschoenen gevonden",
	"badge.name.running-25": "Tweede sport",
	"badge.name.running-50": "Ook te voet",
	"badge.name.running-100": "Honderd te voet",
	"badge.name.running-250": "Dubbelleven",
	"badge.name.running-500": "Tijd voor nieuwe zolen",
	"badge.name.ride-length-50": "Boterham mee",
	"badge.name.ride-length-100": "Honderd in één keer",
	"badge.name.ride-length-150": "Dagje zadel",
	"badge.name.ride-length-200": "Van zonsopgang tot zonsondergang",
	"badge.name.ride-length-250": "De nacht door",
	"badge.name.ride-length-300": "Alles gegeven",
	"badge.name.virtual-rides-50": "Trainerheld",
	"badge.name.virtual-rides-100": "Tegenwind van de ventilator",
	"badge.name.virtual-rides-250": "Racen tegen jezelf",
	"badge.name.virtual-rides-500": "Dagdromer",
	"badge.name.virtual-rides-1000": "Huiskamerheelal",
	"badge.name.swim-length-500": "Waterrat",
	"badge.name.swim-length-1000": "Het diepe in",
	"badge.name.swim-length-1900": "Halve lange afstand",
	"badge.name.swim-length-3800": "Lange afstand",
	"badge.name.swimming-5": "Bommetje",
	"badge.name.swimming-10": "Badeendje",
	"badge.name.swimming-25": "Baantjes trekken",
	"badge.name.swimming-50": "Zeehondmodus",
	"badge.name.swimming-100": "Walvis in zicht",
	"badge.name.winter-november-1": "Herfstbladeren",
	"badge.name.winter-november-5": "Hondenweer",
	"badge.name.winter-november-10": "Mistrijder",
	"badge.name.winter-december-1": "Eerste sneeuw",
	"badge.name.winter-december-5": "Chocomelpauze",
	"badge.name.winter-december-10": "Rendier op wielen",
	"badge.name.winter-january-1": "Gelukkig nieuwjaar",
	"badge.name.winter-january-5": "IJspegel",
	"badge.name.winter-january-10": "Sneeuwstorm",
	"badge.name.winter-february-1": "Carnaval op wielen",
	"badge.name.winter-february-5": "Dichtgevroren",
	"badge.name.winter-february-10": "Winter overleefd",
	"badge.name.surprise-new-year": "Proost op het nieuwe jaar",
	"badge.name.surprise-christmas-eve": "Cadeautjes op wielen",
	"badge.name.surprise-christmas": "Kerstdiner eraf gefietst",
	"badge.name.surprise-night-owl": "Nachtuil",
	"badge.name.surprise-early-bird": "Vroege vogel",
	"badge.name.surprise-rest-day": "Bankheld",
	"badge.name.surprise-festive-500": "Oliebollen eraf gefietst",
	"badge.name.surprise-stage-rider": "Etappekoers",
	"badge.name.surprise-triathlon": "Drievoudige held",
	"badge.name.surprise-pi-day": "Mooi rond",
	"badge.name.surprise-solstice": "Licht en schaduw",
	"badge.name.surprise-easter": "Paashaas op wielen",
	"badge.name.surprise-everesting": "Toppenjager",
	"badge.name.surprise-winter-sleep": "Winterslaap voorbij",
	"badge.name.team-training-rynke-500": "Samen rollen",
	"badge.name.team-training-rynke-1000": "Duizend samen",
	"badge.name.team-training-rynke-2500": "Voltallige ploeg",
	"badge.name.team-training-rynke-5000": "Team in vorm",
	"badge.name.team-training-rynke-7500": "Team op dreef",
	"badge.name.team-training-rynke-10000": "Vijf cijfers",
	"badge.name.team-training-rynke-15000": "Team op koers",
	"badge.name.team-training-rynke-20000": "Helemaal klaar",
	"badge.name.team-distance-1000": "De eerste duizend",
	"badge.name.team-distance-5000": "Dwars door Europa",
	"badge.name.team-distance-10000": "Tot aan Kaapstad",
	"badge.name.team-distance-25000": "Halverwege de wereld rond",
	"badge.name.team-distance-50000": "Eén keer de aarde rond",
	"badge.name.team-distance-100000": "Tweeënhalf keer de aarde rond",
	"badge.name.team-elevation-10000": "Everest als team",
	"badge.name.team-elevation-50000": "Vijf keer Everest",
	"badge.name.team-elevation-100000": "Kármánlijn",
	"badge.name.team-elevation-250000": "In een baan om de aarde",
	"badge.name.team-elevation-500000": "Boven het ISS",
	"badge.name.team-running-100": "Team op hardloopschoenen",
	"badge.name.team-running-500": "Estafette",
	"badge.name.team-running-1000": "Duizend gelopen",
	"badge.name.team-running-2500": "Hardloopclub",
	"badge.name.team-running-5000": "Vijfduizend te voet",
	"badge.name.big-training-5": "Kleine groep",
	"badge.name.big-training-10": "Twee aan twee",
	"badge.name.big-training-15": "Vol veld",
	"badge.name.big-training-20": "Peloton",
	"badge.name.big-training-30": "Weg vol",
	"badge.name.attendances-25": "Goed bezocht",
	"badge.name.attendances-50": "Volle bak",
	"badge.name.attendances-100": "Honderd keer erbij",
	"badge.name.attendances-200": "Goed ingespeeld",
	"badge.name.attendances-400": "Iedereen is er",
	"badge.name.tour-de-paris-1": "Tourdag 1",
	"badge.name.tour-de-paris-2": "Tourdag 2",
	"badge.name.tour-de-paris-3": "Tourdag 3",
	"badge.name.tour-de-paris-4": "Tourdag 4",
	"badge.name.tour-de-paris-5": "Tourdag 5",
	"badge.name.tour-de-paris-6": "Tourdag 6",
	"badge.name.tour-de-paris-7": "Tourdag 7",
	"badge.name.tour-de-paris-8": "Tourdag 8",
	"badge.name.team-surprise-day-off": "Collectieve bankdag",
	"badge.name.team-surprise-all-out": "Alle hens aan dek",
	"badge.name.team-surprise-round-the-clock": "De klok rond",
	"badge.name.team-surprise-relay": "Eindeloze estafette",
	"badge.name.team-surprise-new-years-eve": "Oudejaarssterretje",
	"badge.name.team-surprise-sunday-outing": "Zondagskaravaan",
	"badge.name.team-surprise-festive-team": "Feestploeg",
};
