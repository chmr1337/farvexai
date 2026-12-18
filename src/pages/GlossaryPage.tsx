import '../styles/pages/glossary.css';
import { useT } from '../context/AppContext';
import { Page } from '../site/Shell';
import { Closing, ARROW } from '../site/Closing';
import { Html, v } from '../site/Html';
import { useRouteMeta } from '../site/usePageMeta';
import { ORIGIN } from '../site/meta';
import { apiNotify, confidenceCode, glossaryWindow, threeWayChecks } from '../site/frags-d';

/*
  /glossary. Dealt: hero centred (the archive search answering a term from the client's own handbook in the lit
  frame), moment pinned-chapters (one invoice past the terms: read, check, book), then the 19 terms as one
  document section (data-screen="free": a reference text is as long as it is), the five groups in a sticky
  contents list on a wide screen. The definitions are the old page's, lightly edited; every term keeps its
  old anchor (#ocr, #three-way-matching, ...) so links from elsewhere still land.
*/

type Term = { id: string; title: string; text: string; see: Array<[string, string]> };
type Group = { id: string; title: string; terms: Term[] };

/** a term's short name for the contents list: its abbreviation when it has one (IDP, STP), else the name
    without the part in brackets (OCR, Three-way match) */
function short(title: string) {
  const abbr = /^.* \(([A-Z]{2,5})\)$/.exec(title);
  return abbr ? abbr[1] : title.replace(/ \(.*\)$/, '');
}

export function GlossaryPage() {
  const { t } = useT();
  useRouteMeta('/glossary');

  // where each term comes up on the site (every target id exists on its page, and the page names the term;
  // a term no page names yet gets no line)
  const L = {
    reading: ['/solutions#reading', t('Document reading', 'Documenten lezen')] as [string, string],
    formats: ['/#formats', t('Documents Farvex reads', 'Documenten die Farvex leest')] as [string, string],
    guarded: ['/solutions#guarded', t('Guarded agents', 'Bewaakte agents')] as [string, string],
    search: ['/solutions#search', t('Archive search', 'Archief doorzoeken')] as [string, string],
    monitoring: ['/solutions#monitoring', t('Monitoring', 'Monitoring')] as [string, string],
    layers: ['/architecture#layers', t('The five layers', 'De vijf lagen')] as [string, string],
    calc: ['/invoice-cost-calculator', t('Cost calculator', 'Kostencalculator')] as [string, string],
    hosting: ['/security#hosting', t('Where your data lives', 'Waar uw data staat')] as [string, string],
    privacy: ['/privacy', t('Privacy statement', 'Privacyverklaring')] as [string, string],
  };

  const groups: Group[] = [
    {
      id: 'reading',
      title: t('Reading documents', 'Documenten lezen'),
      terms: [
        {
          id: 'ocr',
          title: t('OCR (optical character recognition)', 'OCR (optische tekenherkenning)'),
          text: t(
            'Optical character recognition turns the pixels of a scanned page or photo into machine-readable text. On its own it returns characters and where they sit on the page. It can read “21%” but does not know that it is the VAT rate. Interpreting the text is the step that intelligent document processing adds on top.',
            'Optische tekenherkenning zet de pixels van een gescande pagina of foto om in machineleesbare tekst. Op zichzelf levert OCR tekens en hun plek op de pagina op. Het kan “21%” lezen, maar weet niet dat dat het btw-tarief is. Die interpretatie is de stap die intelligente documentverwerking daaraan toevoegt.'
          ),
          see: [L.reading],
        },
        {
          id: 'idp',
          title: t('Intelligent document processing (IDP)', 'Intelligente documentverwerking (IDP)'),
          text: t(
            'Intelligent document processing combines OCR with layout analysis and language models to pull specific fields, such as supplier, invoice number, line items and totals, out of documents whose layout differs from sender to sender. The result is structured data, usually JSON, that another system can check and book without anyone retyping it. A good IDP system also reports how sure it is of each field.',
            'Intelligente documentverwerking combineert OCR met lay-outanalyse en taalmodellen om specifieke velden, zoals leverancier, factuurnummer, factuurregels en totalen, uit documenten te halen waarvan de opmaak per afzender verschilt. Het resultaat is gestructureerde data, meestal JSON, die een ander systeem kan controleren en boeken zonder dat iemand iets overtypt. Een goed IDP-systeem geeft ook per veld aan hoe zeker het is.'
          ),
          see: [L.reading],
        },
        {
          id: 'confidence-score',
          title: t('Confidence score', 'Betrouwbaarheidsscore (confidence score)'),
          text: t(
            'A confidence score is the model’s own estimate, per extracted field, of how likely the value is to be right. The pipeline compares it with a threshold: values above it pass straight through, values below it go to a person. Where you set the threshold is a trade-off between how much runs unattended and how many errors slip through.',
            'Een betrouwbaarheidsscore is de eigen inschatting van het model, per uitgelezen veld, van hoe waarschijnlijk het is dat de waarde klopt. De pipeline vergelijkt die met een drempelwaarde: waarden erboven gaan direct door, waarden eronder gaan naar een medewerker. Waar u die drempel legt, is een afweging tussen hoeveel er zonder toezicht doorloopt en hoeveel fouten erdoor glippen.'
          ),
          see: [L.layers],
        },
        {
          id: 'human-in-the-loop',
          title: t('Human-in-the-loop', 'Human-in-the-loop (mens in de lus)'),
          text: t(
            'A design in which an automated process hands specific cases to a person: fields with low confidence, amounts above a limit, or a supplier it has not seen before. The correction the person makes is recorded and can be used to improve the rules or the model. It is what makes automation safe in processes where a mistake costs real money.',
            'Een opzet waarin een geautomatiseerd proces bepaalde gevallen aan een mens voorlegt: velden met een lage betrouwbaarheid, bedragen boven een limiet of een leverancier die het nog niet kent. De correctie van de medewerker wordt vastgelegd en kan worden gebruikt om de regels of het model te verbeteren. Zo blijft automatisering veilig in processen waar een fout echt geld kost.'
          ),
          see: [L.layers],
        },
        {
          id: 'straight-through-processing',
          title: t('Straight-through processing (STP)', 'Straight-through processing (STP)'),
          text: t(
            'Straight-through processing is the share of documents or transactions that go from arrival to booking without anyone touching them. It is the clearest single measure of how well an automation works, because every exception that needs a person counts against it. A high rate only means something alongside the error rate of what went through unchecked.',
            'Straight-through processing is het aandeel documenten of transacties dat van binnenkomst tot boeking loopt zonder dat iemand ernaar hoeft te kijken. Het is de duidelijkste enkele maatstaf voor hoe goed een automatisering werkt, omdat elke uitzondering die een mens nodig heeft meetelt. Een hoog percentage zegt pas iets naast het foutpercentage van wat er ongecontroleerd doorheen ging.'
          ),
          see: [L.calc],
        },
      ],
    },
    {
      id: 'invoices',
      title: t('Invoices and e-invoicing', 'Facturen en e-facturatie'),
      terms: [
        {
          id: 'three-way-matching',
          title: t('Three-way matching', 'Three-way match (drieweg-matching)'),
          text: t(
            'Three-way matching checks a supplier invoice against the purchase order and the goods receipt before it is approved for payment: was this ordered, was it delivered, and do the quantity and price on the invoice agree with both? Differences outside an agreed tolerance are held for review. It is one of the most common accounts-payable checks to automate.',
            'Bij een three-way match wordt een inkoopfactuur vergeleken met de inkooporder en de ontvangstregistratie voordat de betaling wordt goedgekeurd: is dit besteld, is het geleverd, en kloppen aantal en prijs op de factuur met allebei? Verschillen buiten een afgesproken tolerantie worden vastgehouden voor controle. Het is een van de crediteurencontroles die het vaakst worden geautomatiseerd.'
          ),
          see: [L.calc],
        },
        {
          id: 'e-invoicing',
          title: t('E-invoicing', 'E-facturatie'),
          text: t(
            'An e-invoice is an invoice issued, sent and received in a structured format that software can process directly, such as UBL. A PDF attached to an email is not an e-invoice in this sense: it is a picture of one, and someone or something still has to read it. Governments across the EU are moving towards mandatory structured e-invoicing between businesses.',
            'Een e-factuur is een factuur die in een gestructureerd formaat, zoals UBL, wordt opgesteld, verstuurd en ontvangen, zodat software hem direct kan verwerken. Een pdf als bijlage bij een e-mail is in die zin geen e-factuur: het is een afbeelding van een factuur, en iemand of iets moet hem nog steeds lezen. Overheden in de hele EU werken toe naar verplichte gestructureerde e-facturatie tussen bedrijven.'
          ),
          see: [L.formats],
        },
        {
          id: 'ubl',
          title: t('UBL (Universal Business Language)', 'UBL (Universal Business Language)'),
          text: t(
            'UBL is an open XML standard, maintained by OASIS, for business documents such as invoices, credit notes and orders. Because every field has a defined place, accounting software can read a UBL invoice without OCR. UBL is one of the two syntaxes for the European e-invoicing standard EN 16931 and the format used most on the Peppol network.',
            'UBL is een open XML-standaard, beheerd door OASIS, voor zakelijke documenten zoals facturen, creditnota’s en orders. Omdat elk veld een vaste plek heeft, kan boekhoudsoftware een UBL-factuur lezen zonder OCR. UBL is een van de twee syntaxen voor de Europese e-factuurnorm EN 16931 en het formaat dat op het Peppol-netwerk het meest wordt gebruikt.'
          ),
          see: [L.formats],
        },
        {
          id: 'peppol',
          title: 'Peppol',
          text: t(
            'Peppol is an international network and set of specifications for exchanging e-invoices and other procurement documents between organizations. Sender and receiver each connect through a certified access point, so they need no direct link with each other, much as email works across different providers. The Dutch government is among the organizations that receive e-invoices this way.',
            'Peppol is een internationaal netwerk met bijbehorende specificaties voor het uitwisselen van e-facturen en andere inkoopdocumenten tussen organisaties. Verzender en ontvanger zijn elk aangesloten via een gecertificeerd access point, zodat ze geen rechtstreekse koppeling met elkaar nodig hebben, vergelijkbaar met hoe e-mail tussen verschillende providers werkt. De Nederlandse overheid is een van de organisaties die e-facturen op deze manier ontvangt.'
          ),
          see: [],
        },
      ],
    },
    {
      id: 'ai',
      title: t('Language models and agents', 'Taalmodellen en agents'),
      terms: [
        {
          id: 'llm',
          title: t('Large language model (LLM)', 'Groot taalmodel (LLM)'),
          text: t(
            'A large language model is a neural network trained on very large amounts of text to predict and generate language. In automation it is useful for reading unstructured input, such as an email, a contract clause or a free-text note, and turning it into a decision or a structured record. It can be confidently wrong, so production systems check its output against rules and source data.',
            'Een groot taalmodel is een neuraal netwerk dat op zeer grote hoeveelheden tekst is getraind om taal te voorspellen en te genereren. In automatisering is het nuttig om ongestructureerde invoer te lezen, zoals een e-mail, een contractbepaling of een vrije notitie, en die om te zetten in een beslissing of een gestructureerd record. Het kan er met grote stelligheid naast zitten, dus productiesystemen toetsen de uitvoer aan regels en brongegevens.'
          ),
          see: [L.guarded],
        },
        {
          id: 'ai-agent',
          title: t('AI agent', 'AI-agent'),
          text: t(
            'An AI agent uses a language model to decide which steps to take towards a goal and then carries them out through tools: looking up an order, drafting a reply, updating a record. What separates a useful agent from a demo is its boundaries: which tools it may use, what it must hand to a person, and a log of every action it took.',
            'Een AI-agent gebruikt een taalmodel om te bepalen welke stappen nodig zijn om een doel te bereiken, en voert die vervolgens uit via tools: een order opzoeken, een antwoord opstellen, een record bijwerken. Wat een bruikbare agent onderscheidt van een demo, zijn de grenzen: welke tools hij mag gebruiken, wat hij aan een mens moet voorleggen, en een logboek van elke actie die hij heeft uitgevoerd.'
          ),
          see: [L.guarded],
        },
        {
          id: 'rag',
          title: t('Retrieval-augmented generation (RAG)', 'Retrieval-augmented generation (RAG)'),
          text: t(
            'Retrieval-augmented generation lets a language model answer from your own documents. A question first retrieves the most relevant passages from an index of manuals, contracts or tickets, and the model then answers from those passages and can cite them. Answers stay current and checkable without training a model on company data.',
            'Met retrieval-augmented generation beantwoordt een taalmodel vragen op basis van uw eigen documenten. Bij een vraag worden eerst de meest relevante passages opgehaald uit een index van handleidingen, contracten of tickets; het model antwoordt vervolgens op basis van die passages en kan ze als bron noemen. Zo blijven antwoorden actueel en controleerbaar, zonder dat er een model op bedrijfsdata getraind hoeft te worden.'
          ),
          see: [L.search],
        },
        {
          id: 'hallucination',
          title: t('Hallucination', 'Hallucinatie'),
          text: t(
            'A hallucination is output from a language model that reads as plausible but is not supported by its input or by fact, such as an invented invoice number or a policy that does not exist. The usual defences are grounding answers in retrieved sources, validating extracted values against business rules, and routing doubtful cases to a person.',
            'Een hallucinatie is uitvoer van een taalmodel die geloofwaardig klinkt, maar niet wordt gedragen door de invoer of door de feiten, zoals een verzonnen factuurnummer of een beleidsregel die niet bestaat. De gebruikelijke verdediging: antwoorden baseren op opgehaalde bronnen, uitgelezen waarden toetsen aan bedrijfsregels en twijfelgevallen naar een mens sturen.'
          ),
          see: [L.layers],
        },
        {
          id: 'model-drift',
          title: t('Model drift', 'Modeldrift'),
          text: t(
            'Model drift is the gradual loss of accuracy as the input a model sees moves away from what it was built on: new suppliers, redesigned invoice layouts, a new product range. Nothing breaks visibly; the error rate creeps up. Tracking accuracy and exception rates after launch is how it is caught before it shows up in the books.',
            'Modeldrift is het geleidelijke verlies aan nauwkeurigheid wanneer de invoer van een model afwijkt van waarop het is gebouwd: nieuwe leveranciers, vernieuwde factuurlay-outs, een nieuw assortiment. Er gaat niets zichtbaar kapot; het foutpercentage kruipt omhoog. Door na livegang de nauwkeurigheid en het aantal uitzonderingen te blijven meten, vangt u het op voordat het in de boekhouding zichtbaar wordt.'
          ),
          see: [L.monitoring],
        },
      ],
    },
    {
      id: 'systems',
      title: t('Connecting systems', 'Systemen koppelen'),
      terms: [
        {
          id: 'api',
          title: t('API (application programming interface)', 'API (application programming interface)'),
          text: t(
            'An API is a defined way for one program to read from or write to another. Most current business software, including accounting packages such as Exact Online, offers one, which lets an automation book a transaction directly instead of typing it into a screen. Where no API exists, the fallbacks are file exchange or, as a last resort, operating the user interface.',
            'Een API is een vastgelegde manier waarop het ene programma gegevens uit een ander programma kan lezen of erin kan schrijven. De meeste hedendaagse bedrijfssoftware, waaronder boekhoudpakketten als Exact Online, biedt er een, zodat een automatisering een boeking direct kan aanmaken in plaats van die in een scherm te typen. Waar geen API is, zijn bestandsuitwisseling of, als laatste redmiddel, het bedienen van de gebruikersinterface de alternatieven.'
          ),
          see: [L.layers],
        },
        {
          id: 'webhook',
          title: 'Webhook',
          text: t(
            'A webhook is a message one system sends to another the moment something happens, such as a new order, a payment or a signed document. The second system no longer has to ask every few minutes whether anything has changed, so automations react within seconds and needless polling stops.',
            'Een webhook is een bericht dat het ene systeem naar het andere stuurt op het moment dat er iets gebeurt, zoals een nieuwe order, een betaling of een ondertekend document. Het tweede systeem hoeft dan niet meer om de paar minuten te vragen of er iets is veranderd, dus automatiseringen reageren binnen enkele seconden en het steeds opnieuw opvragen (pollen) vervalt.'
          ),
          see: [],
        },
        {
          id: 'rpa',
          title: t('RPA (robotic process automation)', 'RPA (robotic process automation)'),
          text: t(
            'Robotic process automation uses software robots that click and type through user interfaces the way a person would. It is quick to set up on systems without an API, but brittle: a moved button or a changed screen can stop it. Where an API or a structured file exchange is available, integrating through it is usually more reliable.',
            'Robotic process automation gebruikt softwarerobots die klikken en typen in gebruikersinterfaces zoals een mens dat zou doen. Het is snel op te zetten bij systemen zonder API, maar kwetsbaar: een verplaatste knop of een gewijzigd scherm kan de robot laten vastlopen. Waar een API of een gestructureerde bestandsuitwisseling beschikbaar is, is koppelen daarlangs meestal betrouwbaarder.'
          ),
          see: [],
        },
      ],
    },
    {
      id: 'data-protection',
      title: t('Data protection', 'Gegevensbescherming'),
      terms: [
        {
          id: 'data-residency',
          title: t('Data residency', 'Dataresidentie'),
          text: t(
            'Data residency is the physical and legal location where data is stored and processed. For European companies it determines which laws apply to the data and whether a transfer outside the EU needs extra safeguards under the GDPR. Contracts and security reviews usually ask for it per system, including backups and subprocessors.',
            'Dataresidentie is de fysieke en juridische locatie waar gegevens worden opgeslagen en verwerkt. Voor Europese bedrijven bepaalt die welke wetgeving op de gegevens van toepassing is en of een doorgifte buiten de EU onder de AVG extra waarborgen vereist. Contracten en securityreviews vragen er meestal per systeem naar, inclusief back-ups en subverwerkers.'
          ),
          see: [L.hosting],
        },
        {
          id: 'data-processing-agreement',
          title: t('Data processing agreement (DPA)', 'Verwerkersovereenkomst'),
          text: t(
            'Under the GDPR, an organization that has another company process personal data on its behalf must have a contract that sets out what may be done with the data, how it is secured and what happens to it when the work ends. In Dutch it is called a verwerkersovereenkomst. Any automation that reads invoices, emails or tickets containing personal data falls under one.',
            'Volgens de AVG moet een organisatie die een ander bedrijf persoonsgegevens laat verwerken een overeenkomst sluiten waarin staat wat er met de gegevens mag gebeuren, hoe ze worden beveiligd en wat ermee gebeurt als de opdracht eindigt. In het Engels heet dit een data processing agreement (DPA). Elke automatisering die facturen, e-mails of tickets met persoonsgegevens leest, valt eronder.'
          ),
          see: [L.privacy],
        },
      ],
    },
  ];

  const count = groups.reduce((n, g) => n + g.terms.length, 0);

  // the terms as a DefinedTermSet for search engines (read from the rendered page)
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'DefinedTermSet',
    name: t('Farvex automation glossary', 'Farvex-begrippenlijst automatisering'),
    url: `${ORIGIN}/glossary`,
    hasDefinedTerm: groups.flatMap((g) =>
      g.terms.map((term) => ({ '@type': 'DefinedTerm', name: term.title, description: term.text, url: `${ORIGIN}/glossary#${term.id}` }))
    ),
  }).replace(/</g, '\\u003c');

  return (
    <Page closing={<Closing />}>
      {/* ---------------------------------------------------------------- hero: centred, the archive search answering a term in the lit frame */}
      <section className="hero hero--centred fg" id="fg-hero" data-enter aria-labelledby="hero-h">
        <div className="wrap">
          <div className="hero-text">
            <div className="hero__c">
              <a className="pill" href="/invoice-cost-calculator">
                <span>{t('Cost calculator', 'Kostencalculator')}</span>
                <span className="muted">{t('Price one invoice', 'Reken één factuur door')}</span>
              </a>
              <h1 id="hero-h">{t('Automation terms for finance teams', 'Begrippenlijst voor finance en logistiek')}</h1>
              <p className="hero__lead">
                {t(
                  `${count} terms finance and logistics teams meet when invoices, scans and ledgers get automated, each in plain words and linked to where it shows up in Farvex.`,
                  `${count} automatiseringsbegrippen die u tegenkomt als facturen, scans en grootboeken worden geautomatiseerd, elk in gewone taal en gekoppeld aan waar het in Farvex terugkomt.`
                )}
              </p>
              <div className="btn-row">
                <a className="btn btn--primary" href="/book">
                  {t('Book a briefing', 'Plan een briefing')}
                </a>
                <a className="btn btn--secondary" href="#terms">
                  {t(`Browse the ${count} terms`, `Bekijk de ${count} begrippen`)}
                </a>
              </div>
            </div>
            <div
              className="hero__window"
              data-fx="gradient-mesh"
              data-fx-seed="47"
              role="img"
              aria-label={t(
                'Farvex archive search answers what counts as a three-way match: an invoice that agrees with the purchase order and the goods receipt within 2% on price, from page 9 of the AP handbook.',
                'Farvex-archiefonderzoek beantwoordt wat een three-way match is: een factuur die binnen 2% op de prijs klopt met de inkooporder en de ontvangstregistratie, volgens pagina 9 van het crediteurenhandboek.'
              )}
            >
              <Html className="ly-piece ui ui-panel fg-win" aria-hidden="true" data-ui="chat" html={glossaryWindow(t)} />
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- lifecycle: the pinned-chapters moment, one invoice past the terms */}
      <section className="section fg" id="lifecycle" style={v({ '--h': 2 })} data-moment="pinned-chapters" aria-labelledby="lifecycle-h">
        <div className="wrap mo-pc__grid">
          <div className="mo-pc__text">
            <h2 id="lifecycle-h">{t('One invoice, past eight of the terms', 'Eén factuur langs acht begrippen')}</h2>
            <ol className="mo-pc__steps">
              <li className="mo-pc__step">
                <h3>{t('OCR, IDP and confidence scores read the invoice', 'OCR, IDP en betrouwbaarheidsscores lezen de factuur')}</h3>
                <p>
                  {t(
                    'OCR turns the scan into text and IDP lifts the fields. Every field carries a confidence score, and anything under your threshold goes to a person: human-in-the-loop.',
                    'OCR maakt van de scan tekst en IDP haalt de velden eruit. Elk veld krijgt een betrouwbaarheidsscore, en alles onder uw drempel gaat naar een mens: human-in-the-loop.'
                  )}
                </p>
                <figure className="mo-pc__visual" aria-label={t('The fields read from invoice VW-2291, each with its confidence; the handwritten pallet count goes to a person', 'De velden uit factuur VW-2291, elk met een betrouwbaarheidsscore; het handgeschreven aantal pallets gaat naar een mens')}>
                  <div className="stage">
                    <Html className="at-rise fit" style={v({ '--w': '500px', '--ay': '24px' })} html={confidenceCode(t)} />
                  </div>
                </figure>
              </li>
              <li className="mo-pc__step">
                <h3>{t('A three-way match checks it', 'Een three-way match controleert hem')}</h3>
                <p>
                  {t(
                    'The invoice is held against the purchase order and the goods receipt. A difference outside your tolerance waits for a reviewer to decide.',
                    'De factuur wordt naast de inkooporder en de ontvangstregistratie gelegd. Een verschil buiten uw tolerantie wacht op het oordeel van een reviewer.'
                  )}
                </p>
                <figure className="mo-pc__visual" aria-label={t('The three-way match on VW-2291: ordered, received and price agree, the pallet count is confirmed', 'De three-way match op VW-2291: besteld, ontvangen en prijs kloppen, het aantal pallets is bevestigd')}>
                  <div className="stage">
                    <Html className="at-rise fit" style={v({ '--w': '440px', '--ay': '20px' })} html={threeWayChecks(t)} />
                  </div>
                </figure>
              </li>
              <li className="mo-pc__step">
                <h3>{t('An API call and a webhook book it', 'Een API-aanroep en een webhook boeken hem')}</h3>
                <p>
                  {t(
                    'The entry goes into Exact Online through its API, and a webhook tells the payment run. Invoices nobody touched count as straight-through processing.',
                    'De boeking gaat via de API in Exact Online, en een webhook seint de betaalrun in. Facturen waar niemand aan kwam, tellen als straight-through processing.'
                  )}
                </p>
                <figure className="mo-pc__visual" aria-label={t('VW-2291 posted in Exact Online through the API, then a webhook to the payment run', 'VW-2291 via de API geboekt in Exact Online, daarna een webhook naar de betaalrun')}>
                  <div className="stage">
                    <Html className="at-rise fit" style={v({ '--w': '440px', '--ay': '24px' })} html={apiNotify(t)} />
                  </div>
                </figure>
              </li>
            </ol>
            <a className="link" href="#terms">
              {t(`Read all ${count} terms`, `Lees alle ${count} begrippen`)}
              {ARROW}
            </a>
          </div>
          <div className="mo-pc__visuals frame"></div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- terms: the document, five groups, contents sticky on a wide screen */}
      <section className="section fg fg-doc" id="terms" data-screen="free" aria-labelledby="terms-h">
        <div className="wrap">
          <div className="grid fg-doc__head">
            <h2 id="terms-h" className="span-6">
              {t(`The ${count} terms, in five groups`, `De ${count} begrippen, in vijf groepen`)}
            </h2>
            <p className="span-5 start-8 muted">
              {t(
                'Each definition says what the term means in practice and where it comes up in Farvex. Reviewed December 2026.',
                'Elke definitie zegt wat het begrip in de praktijk betekent en waar het in Farvex terugkomt. Bijgewerkt december 2026.'
              )}
            </p>
          </div>
          <div className="grid">
            <nav className="span-3 fg-toc" aria-label={t('Term groups', 'Groepen begrippen')}>
              <p className="t-label">{t('Groups', 'Groepen')}</p>
              <ol>
                {groups.map((g, i) => (
                  <li key={g.id}>
                    <a href={`#${g.id}`}>
                      <span className="fg-toc__num" aria-hidden="true">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="fg-toc__name">{g.title}</span>
                      <span className="fg-toc__terms">{g.terms.map((term) => short(term.title)).join(', ')}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
            <div className="span-8 start-5 fg-groups">
              {groups.map((g) => (
                <section key={g.id} id={g.id} className="fg-group" aria-labelledby={`${g.id}-h`}>
                  <h3 id={`${g.id}-h`} className="fg-group__h">
                    {g.title}
                  </h3>
                  <dl className="fg-terms">
                    {g.terms.map((term) => (
                      <div className="fg-term" id={term.id} key={term.id}>
                        <dt>{term.title}</dt>
                        <dd>
                          <p>{term.text}</p>
                          {term.see.length > 0 && (
                            <p className="fg-term__see">
                              <span>{t('Where it comes up:', 'Waar het terugkomt:')}</span>
                              {term.see.map(([href, label]) => (
                                <a className="link" href={href} key={href}>
                                  {label}
                                  {ARROW}
                                </a>
                              ))}
                            </p>
                          )}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </section>
              ))}
            </div>
          </div>
        </div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      </section>
    </Page>
  );
}
