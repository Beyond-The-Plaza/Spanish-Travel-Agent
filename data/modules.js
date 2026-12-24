/* SOURCE: Splash-draftv3-parrot.html */
export const modules = [
  /* Not a module: Conversation Mode, the meetup cards (conversation-cards.html), free for
     everyone. `code` replaces the "M<n>" label. Its dropdown row and the ‹ › arrows show its
     slide (the La Plaza sketch + culture note, js/app.js), whose button opens `page`.
     The course still opens on M0. */
  { n:"CM", code:"CM", title:"Conversation Mode", track:"La Plaza", level:"A1–B1", access:"free", students:"Pairs · groups · meetups",
    page:"conversation-cards.html" },
  { n:0, title:"Vocal Roots: Sound like Spanish", track:"Beginner", level:"A1", isM0:true, access:"free", students:"All students" },
  { n:1, title:"Who Are You?", track:"Beginner", level:"A1", isM1:true, access:"free", students:"All students",
    hook:"Spanish has two verbs for 'to be' — and choosing wrong makes you sound completely different.",
    c1:"Ser = permanent identity (who you are)", c2:"Estar = temporary state (how you feel)", c3:"Full pronoun conjugation for both verbs",
    v:["soy / eres / es","estoy / estás / está","somos / estamos","elegante · inteligente","cansado · feliz"],
    es:"Nosotros somos carismáticos pero no somos elegantes.", en:"We are charismatic but we are not elegant.",
    drill:"Ser or Estar? Complete: Yo ___ de Canadá. / Ella ___ cansada hoy.",
    culture:"Estoy cansado means you had a long day — not that you're a tired person. Your mood is always temporary in Spanish." },
  /* Step 1 of a paid multi-step module ships static (`preview`); steps 2+ come from the
     protected lesson function. `stepLabels` is static so locked dots and "1 of N" render offline.
     `book` is which purchase unlocks it: 1 = Book 1 (or the full course); 2 / 3 = full course only.
     Give every new paid module a book, or no purchase will unlock it. */
  { n:2, title:"Going Places", track:"Beginner", level:"A1–A2", students:"All students", access:"paid", book:1, slug:"m2-going-places",
    preview:"modules/preview/m2-going-places.html",
    stepLabels:["Overview · 1 of 6","IR · 2 of 6","Near future · 3 of 6","A + el = al · 4 of 6","Where to? · 5 of 6","Practice · 6 of 6"] },
  /* No pre-existing page to preserve here (unlike M2/M4), so step 1 is the spec's own
     first step — no added "Overview" step, matching its own 6-step count. */
  { n:3, title:"What, Where, Why?", track:"Beginner", level:"A1–A2", students:"All students", access:"paid", book:1, slug:"m3-what-where-why",
    preview:"modules/preview/m3-what-where-why.html",
    stepLabels:["Question words · 1 of 6","Why & because · 2 of 6","Make a question · 3 of 6","Tense map · 4 of 6","Answers · 5 of 6","Practice · 6 of 6"] },
  { n:4, title:"A Day in the Life", track:"Beginner", level:"A2", students:"All students", access:"paid", book:1, slug:"m4-day-in-life",
    preview:"modules/preview/m4-day-in-life.html",
    stepLabels:["Overview · 1 of 7","Reflexives · 2 of 7","Morning · 3 of 7","Afternoon · 4 of 7","Evening · 5 of 7","Word families · 6 of 7","Practice · 7 of 7"] },
  /* No pre-existing page to preserve (same as M3), so step 1 is the spec's own
     first step — no added "Overview" step. */
  { n:5, title:"Your First Real Conversations", track:"Beginner", level:"A2", students:"Beginner · Mickey", access:"paid", book:1, slug:"m5-first-conversations",
    preview:"modules/preview/m5-first-conversations.html",
    stepLabels:["Meet & greet · 1 of 6","Want & have · 2 of 6","Signing up · 3 of 6","Numbers · 4 of 6","Market & café · 5 of 6","Break the script · 6 of 6"] },
  /* No pre-existing page to preserve (same as M3/M5), so step 1 is the spec's own
     first step — no added "Overview" step. First Intermediate-track module. */
  { n:6, title:"Verb Conjugation Mastery", track:"Intermediate", level:"B1", students:"Christopher · Mickey · Laura", access:"paid", book:1, slug:"m6-verb-mastery",
    preview:"modules/preview/m6-verb-mastery.html",
    stepLabels:["Families · 1 of 6","Verb forms · 2 of 6","Present · 3 of 6","Future · 4 of 6","Past · 5 of 6","Practice · 6 of 6"] },
  /* Not built yet: `access:"soon"` shows the one-page outline as a free preview with a
     "Coming soon" note and the mailing-list sign-up — no paywall, nothing to buy yet.
     When one is built, switch it to access:"paid" with a preview + stepLabels like M2–M6. */
  { n:8, title:"Para vs Por", track:"Intermediate", level:"B1–B2", students:"Course members", access:"soon", slug:"m8-para-vs-por",
    outline:"modules/m8-para-vs-por.html" },
  { n:12, title:"The Subjunctive", track:"Advanced", level:"B2", students:"Course members", access:"soon", slug:"m12-subjunctive",
    outline:"modules/m12-subjunctive.html" },
  { n:16, title:"Poetry, Song & Culture", track:"Advanced", level:"C1", students:"Course members", access:"soon", slug:"m16-poetry-song-culture",
    outline:"modules/m16-poetry-song-culture.html" }
];

export const drillWords = ["la niña","el niño","la sandía","la ciudad","la grúa","el árbol","la toalla","la jaula","el aire"];

export const stepLabels = ["Vowels · 1 of 6","Consonants · 2 of 6","Tonic Syllable · 3 of 6","Accent Mark · 4 of 6","Diphthongs · 5 of 6","Practice · 6 of 6"];

export const m1StepLabels = ["Who Are You? · 1 of 7","Conjugation Base · 2 of 7","Ser · 3 of 7","Estar · 4 of 7","Ser vs Estar · 5 of 7","Going to be · 6 of 7","Practice · 7 of 7"];
