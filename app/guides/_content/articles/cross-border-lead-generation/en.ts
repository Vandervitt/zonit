import type { GuideArticle } from "../../types";

export const crossBorderLeadGeneration: GuideArticle = {
  slug: "cross-border-lead-generation",
  title: "Cross-border lead generation: what changes when the buyer is in another country",
  seoTitle: "Cross-Border Lead-Gen Landing Page Checklist",
  description:
    "Selling into another market changes what a landing page has to do. This covers the four things that break across a border — channel, trust, compliance, and time zones — and how to structure a page that survives all four.",
  keywords: [
    "cross-border lead generation",
    "overseas lead generation",
    "international landing page",
    "cross-border landing page",
  ],
  datePublished: "2026-08-02",
  intro:
    "Most landing page advice quietly assumes the buyer is local: they can call you, they recognise your certifications, they measure in the units you use, and they are awake when you are. Remove those assumptions and a page that converts well at home starts leaking in ways that are hard to see in the analytics. This covers the four things that actually break across a border, and how to structure a page so they do not.",
  sections: [
    {
      id: "what-breaks",
      heading: "Four things that break across a border",
      blocks: [
        {
          t: "p",
          text: "Cross-border is not one problem, it is four, and they fail independently. A page can be excellent on three and still convert badly because of the fourth.",
        },
        {
          t: "table",
          head: ["What breaks", "How it shows up", "What fixes it"],
          rows: [
            [
              "Channel",
              "Your phone number is unusable and your email goes unanswered",
              "Lead with the channel that market actually uses — often WhatsApp, sometimes Telegram or LINE",
            ],
            [
              "Trust",
              "Your certifications, awards, and client names mean nothing to the visitor",
              "Show proof the visitor's own market recognises, and state which standard applies where",
            ],
            [
              "Units and conventions",
              "Sizes, dimensions, voltage, and plug standards do not match",
              "State both, or convert the question into a conversation that resolves it",
            ],
            [
              "Time zones",
              "Every clarification costs a day, and multi-round exchanges quietly die",
              "Collect everything in one pass, or move to a channel where async is normal",
            ],
          ],
        },
      ],
    },
    {
      id: "channel",
      heading: "The channel decision is the whole game",
      blocks: [
        {
          t: "p",
          text: "Domestically, channel choice is a preference. Across a border it is a constraint: a local phone number you do not have, an email culture that does not exist in that market, or a chat app everyone defaults to and you have not enabled. Getting this wrong does not produce bad leads, it produces no leads, and the page looks fine the whole time.",
        },
        {
          t: "list",
          items: [
            "WhatsApp dominates lead capture across the Middle East, Southeast Asia, Latin America, and much of Europe and Africa",
            "Telegram carries specific markets and communities, particularly in Eastern Europe and Central Asia",
            "Forms travel best when the buyer needs to state a specification anyway — most B2B enquiries qualify",
            "Phone works least well across borders, and a number without a country code is worse than no number",
          ],
        },
        {
          t: "callout",
          tone: "info",
          text: "The channel is a page-level setting, not a property of the template — pick your main channel in the editor's contact panel and every CTA on the page follows it. That means you can run the same page structure into two markets on two different channels.",
        },
      ],
    },
    {
      id: "trust",
      heading: "Proof has to be legible in the buyer's market",
      blocks: [
        {
          t: "p",
          text: "Trust signals are local by nature. A certification number that reassures a buyer in one country is an unfamiliar acronym in another, and a list of clients nobody there has heard of does less work than one recognisable name. This is the failure mode that looks most like a design problem and is actually a research problem.",
        },
        {
          t: "steps",
          items: [
            {
              title: "Name the standard, then the market it applies to",
              desc: "'CE marked (EU)' does more than a badge, because it tells the visitor whether it covers them.",
            },
            {
              title: "Prefer proof the visitor can verify",
              desc: "Certification numbers, testable claims, and dated cases beat adjectives — especially where the buyer cannot visit you.",
            },
            {
              title: "Show reach, not just quality",
              desc: "Markets served, shipping destinations, and existing customers in their region answer 'do you deal with people like me' before it is asked.",
            },
          ],
        },
      ],
    },
    {
      id: "compliance",
      heading: "Compliant at home can be unlawful one border away",
      blocks: [
        {
          t: "p",
          text: "Advertising rules, permitted claims, labelling, and privacy obligations all differ by jurisdiction, and the landing page is where the difference gets noticed. This matters most in health, supplements, medical, financial, and legal categories, where the same sentence can be routine in one market and a violation in another.",
        },
        {
          t: "callout",
          tone: "warning",
          text: "Ad reviewers read the landing page, not just the creative. A compliant ad pointing at a page that overclaims still gets rejected — and the account, not the page, takes the damage.",
        },
        {
          t: "p",
          text: "A consultation or assessment structure helps here for a practical reason rather than a legal loophole: it keeps the specific claims in a private reply you control, rather than on a public page that a regulator in another country may read. It is not a substitute for knowing the rules of the market you are advertising into.",
        },
      ],
    },
    {
      id: "time-zones",
      heading: "Design for one pass, not three rounds",
      blocks: [
        {
          t: "p",
          text: "With eight hours between you and the buyer, every question you forgot to ask costs a day. Two rounds of clarification is a week, and most enquiries do not survive a week. This changes what a good form looks like: domestically the advice is to ask for less, across time zones it is often to ask for everything you will need.",
        },
        {
          t: "list",
          items: [
            "B2B: collect specification, volume, destination, and timeline in the first pass so the first reply can be a quote",
            "Consumer: prefer chat, where async back-and-forth is normal and a photo replaces three questions",
            "Either way, say when you will reply and in which time zone — an unanswered message reads as abandonment",
            "Route leads into a CRM rather than an inbox if replies are handled by whoever is awake",
          ],
        },
      ],
    },
    {
      id: "both-directions",
      heading: "Cross-border runs in both directions",
      blocks: [
        {
          t: "p",
          text: "Most advice on this subject assumes a seller shipping outward. Just as many businesses have the opposite problem: the customer is abroad and the service is at home. Study abroad consultancies, medical travel, immigration practices, and language schools are all cross-border businesses where nothing is being exported at all.",
        },
        {
          t: "list",
          items: [
            "Study abroad and online education: intake dates, class time zones, and whether qualifications are recognised locally become conversion questions",
            "Medical travel: how many days the trip takes, how many visits, and what happens if a revision is needed after the patient flies home",
            "Immigration and legal: the client cannot walk in, phone intake is unreliable across a time difference, and case facts arrive as documents",
          ],
        },
        {
          t: "p",
          text: "The structural answer is the same in both directions: pick the channel the other side actually uses, prove yourself in terms they recognise, and collect enough in one pass that the conversation can start rather than stall.",
        },
      ],
    },
    {
      id: "faq",
      heading: "Common questions",
      blocks: [
        {
          t: "faq",
          items: [
            {
              q: "Do I need a separate page per market?",
              a: "Usually yes, once the channel or the proof differs — which is most of the time. A page per market lets you match the contact channel, the certifications you cite, and the units you use, and it lets you compare cost per lead between markets. Paid plans let several pages live at different paths under one domain, so a page per market does not mean a domain per market.",
            },
            {
              q: "Should the page be translated or rewritten?",
              a: "Rewritten, where the argument changes. Translation carries the words but not the objections — the doubt that stops a purchase in one market is often not the one that stops it in another, and a literally translated page answers the wrong question fluently.",
            },
            {
              q: "Is WhatsApp always the right channel abroad?",
              a: "It is the safest default in a lot of markets, but not all of them. Check what the market actually uses before committing, and remember the channel is a page-level setting you can change in one click — testing two channels against the same page structure is cheap.",
            },
            {
              q: "What is the most common cross-border mistake?",
              a: "Leaving a contact method on the page that the visitor cannot use — a domestic phone number, or a form promising a callback that never fits their working hours. It costs you the leads that were most ready to convert, and it is invisible in the analytics because the visitor simply leaves.",
            },
          ],
        },
      ],
    },
  ],
  references: [
    {
      label: "Meta — Advertising Standards",
      url: "https://transparency.meta.com/policies/ad-standards/",
    },
    {
      label: "Google Ads — Advertising policies: destination requirements",
      url: "https://support.google.com/adspolicy/answer/6368661",
    },
    {
      label: "WhatsApp Business — Click to WhatsApp",
      url: "https://business.whatsapp.com/products/click-to-whatsapp-ads",
    },
  ],
};
