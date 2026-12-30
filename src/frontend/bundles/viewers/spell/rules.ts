/* Grammar the engine (Harper) doesn't know, mostly what learners of English write: "The students is", "I am study", "Yesterday I go".
   Every rule is a narrow pattern: it is better to miss a mistake than to mark a sentence that is right.
   tools/spell/check.mjs runs them on right and wrong sentences; add a line to tools/spell/cases.txt with every rule. */
export interface Found { s: number; e: number; k: string; m: string; r: string[] }

/* verb, past, past participle. The first list is never a noun or an adjective where these rules look */
const IRREGULAR = "go went gone,eat ate eaten,see saw seen,write wrote written,take took taken,give gave given,know knew known,speak spoke spoken,choose chose chosen,forget forgot forgotten,begin began begun,become became become,come came come,buy bought bought,bring brought brought,teach taught taught,think thought thought,tell told told,say said said,sell sold sold,send sent sent,meet met met,keep kept kept,lose lost lost,understand understood understood,wear wore worn,sing sang sung,swim swam swum,drink drank drunk,sit sat sat,grow grew grown,hear heard heard,make made made,get got got,have had had,pay paid paid,spend spent spent,learn learned learned".split(",").map((x) => x.split(" "));
const PURE = "explain contain depend require provide produce happen enjoy listen arrive visit finish decide receive believe discuss describe create include consist belong allow absorb convert exist occur reduce agree carry prepare improve continue follow ask wait want remember".split(" ");
/* also nouns or adjectives: only with something after them that shows they are verbs */
const BOTH = "work look study play cook help need live walk talk clean wash travel stay watch love like use start move open call".split(" ");
const PAST = new Map(IRREGULAR.map((x) => [x[0], x[1]])), DONE = new Map(IRREGULAR.map((x) => [x[0], x[2]])), BASE = new Map<string, string>();
const third = (v: string) => v === "have" ? "has" : /(s|sh|ch|x|z|o)$/.test(v) ? v + "es" : /[^aeiou]y$/.test(v) ? v.slice(0, -1) + "ies" : v + "s";
const ing = (v: string) => /^(sit|get|begin|forget|swim|cut|run|put|set)$/.test(v) ? v + v.slice(-1) + "ing" : /[^eoy]e$/.test(v) ? v.slice(0, -1) + "ing" : v + "ing";
const past = (v: string) => PAST.get(v) || (/e$/.test(v) ? v + "d" : /[^aeiou]y$/.test(v) ? v.slice(0, -1) + "ied" : v + "ed");
const ALL = [...IRREGULAR.map((x) => x[0]), ...PURE, ...BOTH]; ALL.forEach((v) => BASE.set(third(v), v)); IRREGULAR.forEach((x) => { if (!BASE.has(x[1])) BASE.set(x[1], x[0]); });
const or = (l: Iterable<string>) => [...l].join("|"), NOUNLESS = ALL.filter((v) => !BOTH.includes(v)), STAYS = /^(become|come)$/;

/* people and things that can be counted, one of each */
const COUNT = "student teacher book friend boy girl car house dog cat school lesson phone computer picture table chair tree bird flower bag pen pencil doctor worker farmer apple banana egg question answer problem exam song word sentence movie film game room city village country".split(" ");
const many = (n: string) => /[^aeiou]y$/.test(n) ? n.slice(0, -1) + "ies" : n + "s", COUNTS = [...COUNT.map(many), "people", "children"];
export const MASS = "homework|information|advice|furniture|equipment|knowledge|luggage|traffic|money", KIN = "brother|sister|mother|father|friend|teacher|son|daughter|uncle|aunt|cousin|grandmother|grandfather|boss|dog|cat";
const JOB = "teacher|student|doctor|nurse|engineer|farmer|lawyer|driver|programmer|developer|designer|scientist|accountant";
/* ends in s, but is not many of something */
const ONE = /(ss|us|is|ics|ous|'s)$|^(news|series|species|lens|gas|bias|atlas|canvas|means|works|times|headquarters|crossroads|always|perhaps|sometimes|besides|towards|whereas|does|has|was|years|months|weeks|days|hours|minutes|seconds|dollars|euros|miles|metres|meters|kilometres|kilometers|pounds|others|yes|address|summons|physics|savings|economics)$/;
const plural = (w: string) => /s$/.test(w) && !ONE.test(w);
const START = "(?<=(?:^|[.!?]\\s|\\n)\\s*)", END = "(?=\\s*(?:[.,;!?]|$))", AFTER = "(?=\\s+(?:in|at|on|for|with|to|a|an|the|my|his|her|our|their|every|very|hard|now|some|more|many|well|english|football)\\b(?!\\s+\\d))";
const TIME = "yesterday|last\\s+(?:night|week|month|year)", as = (w: string, like: string) => /^[A-Z]/.test(like) && like !== "I" ? w[0].toUpperCase() + w.slice(1) : w;

type Fix = string | string[] | null | undefined | false;
const RULES: { k: string; x: RegExp; m: string; f: (g: string[], bad: string) => Fix }[] = [];
/* the part named "bad" is what gets marked. f gives what it could be, or nothing when it is fine after all */
function rule(k: string, x: string, m: string, f: (g: string[], bad: string) => Fix) { RULES.push({ k, x: new RegExp(x, "gid"), m, f }); }
const AGREE = "The verb doesn\u2019t match who or what it is about.";

rule("BePronoun", `(?:${START}|\\b(?:because|but|so|that|when)\\s+)(I|we|you|they|he|she|it)\\s+(?<bad>is|are|was|am)\\b`, AGREE, ([, p, b]) => { p = p.toLowerCase(); b = b.toLowerCase(); const now = p === "i" ? "am" : /^(he|she|it)$/.test(p) ? "is" : "are", was = now === "are" ? "were" : "was", want = b === "was" ? was : now; return want !== b && want; });
rule("BePlural", `${START}(?:the|these|those|my|our|your|his|her|their|many|several|some|all|most|few|both|all\\s+the)\\s+([a-z]+s)\\s+(?<bad>is|was|has)\\b`, AGREE, ([, n, b]) => plural(n) && ({ is: "are", was: "were", has: "have" } as Record<string, string>)[b.toLowerCase()]);
rule("BeSingular", `${START}(?:the|this|that|my|our|your|his|her|their|a|an)\\s+(?:${MASS}|${or(COUNT)}|${KIN})\\s+(?<bad>are|were|have)\\b`, AGREE, ([, b]) => ({ are: "is", were: "was", have: "has" } as Record<string, string>)[b.toLowerCase()]);
rule("ThereIs", `\\bthere\\s+(?<bad>is|was)\\s+(?:many(?!\\s+an?\\b)|several|few|two|three|four|five|six|seven|eight|nine|ten)\\s`, "More than one: use the plural.", ([, b]) => (b === "was" ? "were" : "are"));
rule("ThisAre", `${START}(?<bad>this)\\s+are\\b`, "\u201cThis\u201d is for one thing.", (_, b) => as("these", b));
rule("TheseIs", `${START}(?:these|those)\\s+(?<bad>is|was)\\b`, "\u201cThese\u201d and \u201cthose\u201d are for more than one.", ([, b]) => (b === "was" ? "were" : "are"));
rule("ThisMany", `${START}(?<bad>this|that)\\s+([a-z]+s)\\s+(?:are|were|have)\\b`, "\u201cThis\u201d and \u201cthat\u201d are for one thing.", ([, , n], b) => plural(n) && as(/^this$/i.test(b) ? "these" : "those", b));
rule("ManyOne", `\\b(?:these|those|many|several|two|three|four|five|six|seven|eight|nine|ten)\\s+(?<bad>${or(COUNT)})(?=\\s+(?:is|are|was|were|has|have)\\b|\\s*(?:[.,;!?]|$))`, "More than one: use the plural.", (_, b) => many(b));
rule("EachMany", `\\b(?:each|every)\\s+(?<bad>${or(COUNT.map(many))})\\b`, "\u201cEach\u201d and \u201cevery\u201d go with one.", (_, b) => COUNT.find((n) => many(n) === b.toLowerCase()));
rule("EveryoneAre", `${START}(?:everyone|everybody|everything|someone|somebody|nobody|nothing|anyone)\\s+(?<bad>are|were|have)\\b`, AGREE, ([, b]) => ({ are: "is", were: "was", have: "has" } as Record<string, string>)[b.toLowerCase()]);
rule("ManyMass", `\\b(?<bad>many)\\s+(?:${MASS})\\b(?!\\s+[a-z]+s\\b)`, "This can\u2019t be counted, so it goes with \u201cmuch\u201d.", (_, b) => as("much", b));
rule("MuchCount", `\\b(?<bad>much)\\s+(?:${or(COUNTS)})\\b`, "These can be counted, so they go with \u201cmany\u201d.", (_, b) => as("many", b));
rule("LessCount", `\\b(?<bad>less)\\s+(?:${or(COUNTS)})\\b`, "These can be counted, so they go with \u201cfewer\u201d.", (_, b) => as("fewer", b));
rule("ModalVerb", `\\b(?:I|you|he|she|it|we|they)\\s+(?:can|could|should|would|will|must|may|might|cannot|can['\u2019]t|won['\u2019]t|shouldn['\u2019]t|couldn['\u2019]t|wouldn['\u2019]t)\\s+(?<bad>${or(BASE.keys())})\\b`, "After a word like \u201ccan\u201d or \u201cwill\u201d the verb stays plain.", (_, b) => b.toLowerCase() !== "needs" && BASE.get(b.toLowerCase())); // "must needs" is old, not wrong
rule("DoVerb", `\\b(?:don['\u2019]?t|doesn['\u2019]?t|didn['\u2019]?t|do\\s+not|does\\s+not|did\\s+not)\\s+(?<bad>${or(BASE.keys())})\\b`, "After \u201cdo\u201d, \u201cdoes\u201d or \u201cdid\u201d the verb stays plain.", (_, b) => BASE.get(b.toLowerCase()));
rule("ModalTo", `(?:\\b(?:I|you|he|she|we|they)\\s+(?<bad>(should|must)\\s+to)|${START}(?:I|you|he|she|we|they)\\s+(?<bad2>(can|could|will|would|may|might)\\s+to))\\s+(?:be|do|${or(ALL)})\\b`, "No \u201cto\u201d here.", (_, b) => b.replace(/\s+to$/i, ""));
const BE_V = `(?<bad>${or(NOUNLESS.filter((v) => !STAYS.test(v) && v !== "agree"))}|(?:${or(BOTH.filter((v) => v !== "like" && v !== "open"))})${AFTER})\\b`;
rule("BeVerb", `(?:(?:${START}|\\b(?:and|but|because|so|now)\\s+)(?:I\\s+am|he\\s+is|she\\s+is|we\\s+are|they\\s+are|you\\s+are)|${START}(?:my|his|her|our|their|your)\\s+(?:${KIN})\\s+is)\\s+${BE_V}`, "After \u201cam\u201d, \u201cis\u201d or \u201care\u201d the verb ends in -ing.", (_, b) => ing(b.toLowerCase()));
rule("BeenVerb", `\\b(?:have|has|had)\\s+been\\s+${BE_V}`, "After \u201cbeen\u201d the verb ends in -ing.", (_, b) => ing(b.toLowerCase()));
rule("NoBe", `${START}(I|we|they|he|she|you)\\s+(?<bad>${or(ALL.filter((v) => v !== "have").map(ing))})\\b`, "A word is missing before the verb.", ([, p], b) => (/^i$/i.test(p) ? "am " : /^s?he$/i.test(p) ? "is " : "are ") + b);
rule("HaveVerb", `\\b(?:I|we|they|you|he|she)\\s+(?:have|has|had)\\s+(?<bad>go|eat|see|write|take|give|know|speak|choose|forget|begin|buy|bring|tell|send|meet|lose|understand|hear)\\b`, "After \u201chave\u201d the verb changes.", (_, b) => DONE.get(b.toLowerCase()));
rule("ToPast", `\\b(?:want|wants|wanted|need|needs|needed|have|has|had|going|able|like|likes|try|tried|decided|hope)\\s+to\\s+(?<bad>went|ate|wrote|took|gave|knew|bought|brought|came|drank|forgot|met|said|sold|sang|swam|taught|told|understood)\\b`, "After \u201cto\u201d the verb stays plain.", (_, b) => BASE.get(b.toLowerCase()));
rule("ForwardTo", `\\blook(?:s|ed|ing)?\\s+forward\\s+to\\s+(?<bad>${or(NOUNLESS.filter((v) => v !== "visit"))})\\b`, "After \u201clook forward to\u201d the verb ends in -ing.", (_, b) => ing(b.toLowerCase()));
rule("AskOrder", `${START}(?:what|where|why|how|when)\\s+(?<bad>(you|he|she|they|we|it)\\s+(are|is|was|were|can|will|should))(?!(?:\\s+\\S+)*\\s+(?:is|are|was|were|do|does|did|can|will)\\b)(?:\\s+[\\w'\u2019]+){0,5}\\s*\\?`, "In a question the verb comes first.", (_, b) => b.split(/\s+/).reverse().join(" "));
rule("AskVerb", `${START}(?<bad>do|does|is|are|was|has)\\s+(I|you|we|they|he|she)\\b`, AGREE, ([, , p], b) => { p = p.toLowerCase(); const one = /^s?he$/.test(p), to = ({ do: one && "does", does: !one && "do", is: !one && p !== "i" && "are", are: one && "is", was: !one && p !== "i" && "were", has: !one && "have" } as Record<string, string | false>)[b.toLowerCase()]; return to && as(to, b); });
rule("SaidMe", `\\b(?<bad>said)\\s+(?:me|us|him)\\s+(?:that|the|a|to|about|what|he|she|you|I|we|they)\\b`, "You \u201csay something\u201d, but you \u201ctell someone\u201d.", () => "told");
rule("ExplainMe", `\\b(?<bad>explain(?:ed|s|ing)?)\\s+(?:me|him|us)\\b`, "You explain something \u201cto\u201d someone.", (_, b) => b + " to");
rule("PastTime", `${START}(?:${TIME}),?\\s+(?:I|we|he|she|they|you)\\s+(?<bad>${or(ALL)})\\b`, "This was in the past.", (_, b) => past(b.toLowerCase()));
rule("TimePast", `${START}(?:I|we|they|he|she|you)\\s+(?<bad>goe?s?|eats?|buys?|meets?|visits?|plays?|watch(?:es)?|cooks?)(?:\\s+(?!(?:I|he|she|we|they|you|it|that|what|which|who|where|from|like|since|than|if)\\b)[\\w'\u2019]+){0,7}\\s+(?:${TIME}|\\w+\\s+(?:days|weeks|months|years)\\s+ago)\\b`, "This was in the past.", (_, b) => { b = b.toLowerCase(); return past(BASE.get(b) || b); });
rule("SinceYear", `\\b(?<bad>am|is|are)\\s+(?:living|working|studying|learning|teaching|waiting|playing|staying)\\b(?:\\s+[\\w'\u2019]+){0,4}\\s+since\\s+(?:(?:19|20)\\d\\d|yesterday|last)\\b`, "It started before and still goes on.", (_, b) => (/^is$/i.test(b) ? "has been" : "have been"));
rule("YourWelcome", `${START}(?<bad>your)\\s+(?:welcome|right|wrong|late)${END}`, "Short for \u201cyou are\u201d.", (_, b) => as("you're", b));
rule("ItsVery", `${START}(?<bad>its)\\s+(?:very|not|so|too|really|going|been|because|important|possible|easy|hard\\s+to)\\b`, "Short for \u201cit is\u201d.", (_, b) => as("it's", b));
rule("AmExciting", `\\bI(?:\\s+am|['\u2019]m|\\s+was|\\s+feel|\\s+felt)\\s+(?:(?:very|so|really)\\s+)?(?<bad>exciting(?=\\s+(?:about|to|for)\\b)|interesting(?=\\s+in\\b))`, "This is how you feel, so it ends in -ed.", (_, b) => b.toLowerCase().replace(/ing$/, "ed"));
rule("ManyVerbS", `${START}(?:children|people)\\s+(?<bad>${or([...BASE.keys()].filter((v) => /s$/.test(v)))}|is|was)\\b`, AGREE, (_, b) => ({ is: "are", was: "were" } as Record<string, string>)[b.toLowerCase()] || BASE.get(b.toLowerCase()));
rule("WhoseGoing", `${START}(?<bad>whose)\\s+(?:going|coming)\\b`, "Short for \u201cwho is\u201d.", (_, b) => as("who's", b));
rule("Loose", `\\b(?:I|you|we|they|to|will|can|could|might|don['\u2019]t|didn['\u2019]t|not)\\s+(?<bad>loose)\\s+(?:my|your|his|her|our|their|the|it|weight|money|time)\\b`, "\u201cLoose\u201d means not tight.", () => "lose");
rule("InThePassed", `\\bin\\s+the\\s+(?<bad>passed)\\b`, "The time before now is \u201cthe past\u201d.", () => "past");
rule("Lets", `${START}(?<bad>lets)\\s+(?:${or(ALL)}|be|do|not)\\b`, "Short for \u201clet us\u201d.", (_, b) => as("let's", b));
rule("BetweenI", `\\bbetween\\s+(?:you|him|her|them|he|she)\\s+and\\s+(?<bad>I)\\b`, "After \u201cbetween\u201d it is \u201cme\u201d.", () => "me");
rule("ListenTo", `\\b(?<bad>listen(?:s|ed|ing)?)\\s+(?:music|me|him|them|us|songs|the\\s+(?:music|teacher|radio|song))\\b`, "You listen \u201cto\u201d something.", (_, b) => b + " to");
rule("AlthoughBut", `${START}(?:although|even\\s+though)\\s[^.,;!?\\n]{5,80}(?<bad>,\\s*but)\\s`, "\u201cAlthough\u201d and \u201cbut\u201d say the same thing: keep one.", () => ",");
rule("BecauseSo", `${START}because\\s[^.,;!?\\n]{5,80}(?<bad>,\\s*so)\\s+(?:I|we|you|he|she|they|it)\\b`, "\u201cBecause\u201d and \u201cso\u201d say the same thing: keep one.", () => ",");
rule("AJob", `${START}(?:I\\s+am|he\\s+is|she\\s+is|I['\u2019]m|he['\u2019]s|she['\u2019]s)\\s+(?<bad>${JOB})(?=\\s+(?:in|at|and|from)\\b|\\s*(?:[.,;!?]|$))`, "One of them: it needs \u201ca\u201d or \u201cthe\u201d.", (_, b) => (/^[aeiou]/i.test(b) ? "an " : "a ") + b);
rule("VerbS", `(?:${START}(?:(?:the|this|a|an|my|his|her|our|their|each|every)\\s+(?:${or(COUNT)}|plant|cell|machine|program|system|company|animal|baby|man|woman|${KIN})|it)\\s+)(?<bad>${or(NOUNLESS)}|(?:${or(BOTH)}|cook|need)(?=\\s+(?:a|an|the|my|his|her|water|rice|food|help|to|in|at|on|every|english|football)\\b))\\b`, AGREE, (_, b) => third(b.toLowerCase()));
rule("HimWent", `${START}(?<bad>him|her|them|us)\\s+(?:is|are|was|were|went|goes|has|can|will)\\b`, "Who does it: \u201che\u201d, \u201cshe\u201d, \u201cthey\u201d or \u201cwe\u201d.", (_, b) => as(({ him: "he", her: "she", them: "they", us: "we" } as Record<string, string>)[b.toLowerCase()], b));
rule("MeAnd", `${START}(?<bad>me\\s+and\\s+(him|her|you))\\s+(?!and\\b)[a-z]+`, "Who does it: \u201cI\u201d, not \u201cme\u201d.", (_, b) => as(({ him: "he", her: "she", you: "you" } as Record<string, string>)[b.split(/\s+/)[2].toLowerCase()], b) + " and I");

/* commas. An opening like "In my opinion" is followed by one */
const OPENING = "in\\s+(?:my|our)\\s+(?:opinion|view)|for\\s+(?:example|instance)|in\\s+(?:conclusion|addition|fact|contrast|short|summary|other\\s+words|this\\s+case|general|simple\\s+words)|as\\s+a\\s+(?:result|consequence)|on\\s+the\\s+other\\s+hand|first\\s+of\\s+all|to\\s+sum\\s+up|after\\s+all|by\\s+contrast|at\\s+the\\s+same\\s+time|however|therefore|moreover|furthermore|nevertheless|consequently|unfortunately|fortunately|firstly|secondly|thirdly|lastly|finally|nowadays|second|third|these\\s+days";
const WHO = "(?:I|you|he|she|it|we|they|there|this|that|these|those|the|a|an|my|your|his|her|its|our|their|people|some|many|most|if|when|because|students|children)";
rule("OpeningComma", `${START}(?<bad>(?:(?:so|and|but)\\s+)?(?:${OPENING}))\\s+(?=${WHO}\\s)(?<!however\\s+(?=you\\b))(?!(?:that|this|these|those)\\s+(?:of|year|day|week|month)\\b)`, "A comma goes after this opening.", (_, b) => b + ",");
rule("ThusComma", `${START}(?<bad>besides)\\s+(?=(?:I|you|he|she|it|we|they|there)\\s)`, "A comma goes after this opening.", (_, b) => b + ",");
rule("ForExample", `(?<=[a-z],?\\s)(?<bad>(?:for\\s+(?:example|instance)))\\s+(?=(?:I|you|he|she|we|they|if|when)\\s)`, "A comma goes after this.", (_, b) => b + ",");
rule("ButComma", `(?:\\w+\\s+){5,}(?<bad>[a-z]+\\s+but)\\s+(?:I|you|he|she|it|we|they|there|this)\\s+\\w`, "A comma goes before \u201cbut\u201d when a new sentence part starts.", (_, b) => /^(not|nothing|all|anything|last|never)\s/i.test(b) ? null : b.replace(/\s+but$/i, ", but"));

/* a missing or needless "the" or "a" in set phrases */
rule("TheSame", `(?<!\\b(?:the|this|that|these|those|very|exact|one|much|my|and|or|all|not|of|same)\\s)\\b(?<bad>(?:is|are|was|were|at|in|on|has|have|do|does|did|use|used|get|make|makes|with|for|to)\\s+same)\\b(?!-)`, "\u201cSame\u201d needs \u201cthe\u201d.", (_, b) => b.replace(/\s+same$/i, " the same"));
/* he are, it have, they was. After "if", "did" or "make" they can be right; "and" only after a comma: he and she are */
const JOINS = "(?:^|[.!?;:]\\s+|,\\s+(?:and|but|so|or)\\s+|\\b(?:because|but|that|when|while|since|where|until|after|before|says?|said|think|thinks|believe|believes|know|knows)\\s+)";
rule("ItAre", `(?<=${JOINS}(?:he|she|it)\\s+)(?<bad>are|were|have)\\b(?!\\s+(?:he|she|it|they|we|you|I)\\b)`, "It goes with one person or thing.", (_, b) => ({ are: "is", were: "was", have: "has" } as Record<string, string>)[b.toLowerCase()]);
rule("TheyWas", `(?<=${JOINS}(?:they|we|you)\\s+)(?<bad>is|was|has)\\b(?!\\s+(?:a\\s+word|spelled|written)\\b)`, "It goes with more than one.", (_, b) => ({ is: "are", was: "were", has: "have" } as Record<string, string>)[b.toLowerCase()]);
rule("MassVerb", `(?<!\\b(?:of|and|or|if|with|between|in|on|for|from|to|by|about|wish|though)\\s)\\b(?:the|this|my|our|your|his|her|their)\\s+(?:water|information|news|food|money|weather|homework|knowledge|advice|equipment|furniture|traffic|air|rice|music|evidence)\\s+(?<bad>were|are|have)\\b`, "It is counted as one.", (_, b) => ({ were: "was", are: "is", have: "has" } as Record<string, string>)[b.toLowerCase()]);
rule("HaveA", `\\b(?:have|has|had|get|gets|got|find|need|is|was|it's)\\s+(?<bad>(?:better|good|great|big|bigger|bad|huge|strong|happy|bright|new|different)\\s+(?:chance|idea|job|future|life|impact|effect|reason|opportunity|problem|teacher|student|way|example|place))(?=\\s*(?:[.,;!?]|$)|\\s+(?:to|of|for|in|on|that|because|and|than|if|when|with)\\b)`, "It needs \u201ca\u201d.", (_, b) => "a " + b);
rule("InTheWorld", `\\b(?<bad>(?:in|around|over|across)\\s+world)(?=\\s*(?:[.,;!?]|$)|\\s+(?:and|but|because|that|who|which|is|are|was|we|I|they|today|now)\\b)`, "It needs \u201cthe\u201d.", (_, b) => b.replace(/\s+/, " the "));
rule("OnTheInternet", `\\b(?<bad>(?:on|in|from|through|use|using)\\s+internet)(?=\\s*(?:[.,;!?]|$)|\\s+(?:to|for|and|or|but|because|when|every|is|are|can|we|I|you|they|in|at|as)\\b)`, "It needs \u201cthe\u201d.", (_, b) => /I/.test(b.slice(3)) ? null : b.replace(/^in\b/i, (q) => as("on", q)).replace(/\s+/, " the "));
rule("InThe", `\\b(?<bad>in\\s+(?:morning|evening|afternoon|past|end|beginning|middle|USA|United\\s+States|UK|city|countryside))(?=\\s*[.,;!?]|\\s+(?:I|we|he|she|they|you|of|and|but)\\b|$)`, "It needs \u201cthe\u201d.", (_, b) => b.replace(/\s+/, " the "));
rule("MostOf", `\\b(?<bad>most\\s+of)\\s+(?:people|students|countries|children|teachers|companies|places|things|cases|women|men|parents)\\b`, "Without \u201cof\u201d here.", (_, b) => b.replace(/\s+of$/i, ""));
rule("MostPeople", `\\b(?<bad>(?:the\\s+most(?:\\s+of(?:\\s+the)?)?|almost))\\s+(?:people|students)\\b`, "Without \u201cthe\u201d here.", (_, b) => as("most", b));
rule("AllThe", `\\b(?<bad>in\\s+(?:the\\s+)?nowadays|in\\s+nowadays)\\b`, "It says \u201cnow\u201d on its own.", (_, b) => as("nowadays", b));
rule("ALot", `(?<!\\b(?:a|the|whole|that|this|our|their|his|her|my|quite|parking|each|every|one|job|large|big|by|draw|drew|cast)\\s)\\b(?<bad>lot\\s+of)\\b`, "It is \u201ca lot of\u201d.", (_, b) => (/^L/.test(b) ? "A l" : "a l") + b.slice(1));
rule("CanNot", `\\b(?<bad>can\\s+not)\\b(?!\\s+only)`, "Usually written as one word.", (_, b) => as("cannot", b));
rule("Its", `(?<=(?:^|[,.;]\\s|\\b(?:but|because|so|and|that|think|when|if|sure)\\s))(?<bad>its)\\s+(?:(?:not|too|really|been|also|a|an|the)\\b|(?:very\\s+|so\\s+)?(?:important|possible|easy|difficult|hard|better|time|clear|obvious|good|bad|nice|useful|interesting|expensive|fun)\\s*(?:[.,!?]|$|(?:to|that|for|when|if|because)\\b))`, "Short for \u201cit is\u201d.", (_, b) => as("it's", b));
rule("WantBe", `\\b(?<bad>(?:want|wants|hope|hopes|decide|decided)\\s+(?:be|become|go|buy|learn|have|get|make|see|do|know|study))\\b(?!\\s+(?:of|to)\\b)`, "\u201cTo\u201d is missing.", (_, b) => b.replace(/\s+/, " to "));
rule("Peoples", `\\b(?<!(?:indigenous|native|all|the|of|different|these|two)\\s)(?<bad>peoples)\\b(?!['\u2019])`, "\u201cPeople\u201d is already more than one.", (_, b) => as("people", b));

/* the word that goes with it: depend on, interested in */
const WITH: [string, string, string][] = [
  ["depend(?:s|ed|ing)?", "of|in|to|from", "on"], ["dependent", "of|to|from", "on"], ["interested", "on|about|at|with", "in"], ["consist(?:s|ed|ing)?", "from|on|by|with", "of"], ["(?:is|are|was|were)\\s+composed", "by(?=\\s+(?:\\w+\\s+)?(?:parts|elements|cells|atoms|members|molecules|two|three|four|five|many|several|different|various)\\b)|from", "of"], ["capable", "to|for|in", "of"],
  ["focus(?:es|ed|ing)?", "in|at", "on"], ["concentrate[sd]?", "at", "on"], ["participate[sd]?|participating", "on|to", "in"], ["famous", "of|by|about", "for"], ["responsible", "of|about", "for"],
  ["different", "of|with", "from"], ["similar", "with|of|as|from", "to"], ["married", "with", "to"], ["according", "with|of|for", "to"], ["listen(?:s|ed|ing)?", "at|for(?=\\s+(?:music|the|me|him|her|them))", "to"], ["belong(?:s|ed)?", "for|of", "to"],
  ["deal|deals|dealing|dealt", "about", "with"], ["satisfied", "of|about|for", "with"], ["bored", "about|from", "with"], ["afraid", "from|about|with", "of"], ["(?<!-)aware", "about|for|on", "of"], ["proud", "about|for|with", "of"], ["full", "with", "of"], ["tired", "about|for", "of"], ["lack", "in|for(?=\\s+(?:the|a)\\b)", "of"],
  ["impact", "to", "on"], ["effect", "to|for(?=\\s+(?:the|our|their|people)\\b)", "on"], ["influence", "to", "on"], ["access", "of", "to"], ["addicted", "on|with|of|in", "to"], ["resulted|(?:will|can|may|could|would|might)\\s+result", "to|on", "in"],
  ["prevent(?:s|ed)?\\s+(?:me|him|her|us|them|people|you)", "to|of", "from"], ["pay(?:s|ing)?\\s+attention", "on|at", "to"], ["take(?:s)?\\s+care", "about|for", "of"], ["agree[sd]?", "to(?=\\s+(?:you|him|her|them|this|the\\s+(?:statement|idea|opinion|author))\\b)", "with"], ["arrive[sd]?", "to", "at"], ["good", "in(?=\\s+(?:math|maths|english|sports|science|cooking|singing|drawing|speaking|writing)\\b)", "at"], ["at", "weekend", "the weekend"],
];
for (const [w, no, yes] of WITH) rule("With" + w.replace(/\W.*/, ""), `\\b(?:${w})\\s+(?<bad>${no})\\b${/^(result|success|effect|impact|influence|reason|solution|access|advantage|good|different|similar|full)/.test(w) ? "(?=\\s+(?:the|a|an|my|your|his|her|its|our|their|this|that|these|those|people|students|children|english|math|maths|science|sports|cooking|singing|drawing|speaking|writing)\\b)" : ""}`, `The word that goes here is \u201c${yes}\u201d.`, () => yes);

export function grammar(t: string): Found[] {
  const out: Found[] = [];
  for (const { k, x, m, f } of RULES) for (const g of t.matchAll(x)) {
    const at = (g as RegExpExecArray & { indices: { groups: Record<string, [number, number] | undefined> } }).indices.groups, [s, e] = (at.bad || at.bad2)!, r = f([...g], t.slice(s, e));
    if (r) out.push({ s, e, k, m, r: Array.isArray(r) ? r : [r] });
  }
  return out;
}

/* "i" is the word I, unless it looks like a counter or an index: "each i in", "i = 0", "where i is the index" */
export const isI = (after: string, before: string) => !/^\s*(?:[=<>+*\/^)\]:-]|\d|(?:in|is|th|and\s+j|to|from)\b)|^,\s*[jk]\b/i.test(after) && !/(?:[=<>+*\/^([-]|\b(?:index|element|item|row|column|step|each|every|for|where|let|variable|of|by|to))\s*$/i.test(before) || new RegExp(`^(['\u2019](m|ve|ll|d)\\b|\\s+(am|was|have|had|do|don['\u2019]?t|did|didn['\u2019]?t|can|can['\u2019]?t|could|will|won['\u2019]?t|would|should|must|may|might|also|just|really|never|always|still|already|hope|feel|felt|guess|${or(ALL)}|${or(ALL.map(past))})\\b)`, "i").test(after);

/* right, but not in the engine's dictionary */
export const NAMES = new Set("spacebar chanraksa studyhub khmer kampuchea phnom penh siem reap angkor wat battambang kampot kep sihanoukville kandal takeo pursat kratie sokha raksa rotana chey dara sophea sopheap srey sreymom sreyneang bopha chanthou chan chea kim heng hong sok sothea sovann sovannara vannak veasna vibol visal pisey pich piseth ratha rithy rithya samnang sambath seyha sina sinat sokun sokunthea sophal sothy sreypov thida thyda tola vanna virak kosal kunthea leakena makara malis mealea mony monika narith nary nimol panha phalla phearun ponleu channary chanda chenda davy borey bora arun akara oudom kesor".split(" "));
export const TERMS = new Set("kubectl nginx sqrt async await stdin stdout stderr printf scanf malloc mutex tuple tuples enum enums struct structs regex localhost webpack vite npm config configs params args init auth middleware dropout softmax sigmoid relu numpy pandas matplotlib tensorflow pytorch sklearn jupyter pyodide plaintext ciphertext hostname subnet subnets traceroute dataset datasets hyperparameter hyperparameters overfitting underfitting eigenvector eigenvectors eigenvalue eigenvalues isoelastic monopsony ribulose thylakoid thylakoids stroma photoautotroph photoautotrophs chemoautotroph oxygenic anoxygenic outgassing outgas penetrator penetrators jure facto".split(" "));
