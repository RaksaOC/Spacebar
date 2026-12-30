/* Grammar that needs to know what kind of word each one is: "Greenhouse gases is", "Each table would contains", "one of the reason".
   compromise (MIT) tags the words, on this device. It is sometimes wrong, so a rule asks for more than one sign before it speaks.
   tools/spell/check.mjs has right and wrong sentences for these; tools/spell/README.md says how they were measured. */
import nlp from "compromise/two";
import type { Found } from "./rules.js";

interface Tok { w: string; l: string; s: number; e: number; pre: string; post: string; g: Set<string> }
interface Term { text: string; pre: string; post: string; tags: string[]; offset: { start: number; length: number } }

const set = (s: string) => new Set(s.split(" "));
const MODAL = set("can could will would should must may might shall cannot can't couldn't won't wouldn't shouldn't mustn't can’t couldn’t won’t wouldn’t shouldn’t");
const DET = set("the a an this that these those my your his her its our their each every some any no another one");
const PRON = set("i you he she it we they"), BE: Record<string, string> = { is: "are", was: "were", has: "have", does: "do", are: "is", were: "was", have: "has", do: "does" };
/* one of these is not one thing, or can be either */
const EITHER = set("folk folks percentage proportion people police family team group staff class crowd government public media data majority minority number rest lot couple pair half part percent range variety series species fish sheep deer means crew army audience committee company band club press youth none all some most any more each both what who which that there here bit plenty bunch host handful dozen hundred thousand million billion kind sort type today tomorrow yesterday tonight politics mathematics physics economics news others other same latter former following poor rich young old elderly math maths something anything everything nothing everyone someone anyone everybody somebody anybody nobody");
export const MASS = set("information advice homework furniture equipment knowledge money water music traffic luggage research software hardware rice food weather health education time work air electricity pollution nature society technology transport transportation history science art love life happiness success energy power oil gas gasoline sugar salt milk bread meat coffee tea paper glass wood sand snow rain heat light help fun luck progress evidence behavior behaviour business experience english medicine space land soil dirt trash garbage waste labor labour violence freedom peace war crime trouble damage importance attention interest access content feedback sleep stuff vocabulary grammar cash mail clothing jewelry lack use sunlight oxygen carbon blood hair skin fluoride internet trust unemployment poverty culture communication competition entertainment safety security tourism production consumption agriculture industry literature poetry psychology biology chemistry philosophy religion democracy capitalism marketing advertising shopping travel exercise growth development support care effort pressure stress memory choice fire stone rock metal plastic cotton iron gold silver steel fuel wildlife scenery ocean sea nowadays much little less lots");
const UNIT = set("year month week day hour minute second dollar mile meter metre kilometer kilometre km foot inch pound degree star story storey door bedroom page way part piece point person man woman million billion thousand hundred percent time dozen");
const NOPLURAL = set("pence mews gallows summons millennia bacteria criteria phenomena atria alumni fungi nuclei stimuli media data people children men women feet teeth mice geese fish sheep deer species series aircraft offspring means dozen pair hundred thousand million billion percent much more less most enough such");
const COUNT = set("student teacher book friend boy girl car house dog cat school lesson computer picture table chair tree bird flower bag pen pencil doctor worker farmer question answer problem exam song word sentence movie film game room city village country idea job person child man woman way day week month year reason example thing place company member product subject topic result method effect part system difference advantage disadvantage advertisement student's opinion fact concept skill parent animal plant car bus train plane bicycle vehicle driver customer consumer scientist lawyer engineer artist player leader museum hotel restaurant shop store market bank hospital university college course class test project plan goal dream decision choice mistake solution situation process moment event trip tour guide story article report letter message email website phone machine device tool program application camera television newspaper magazine photo language culture tradition holiday party family team group neighbour neighbor citizen politician president manager boss employee employer owner expert specialist professor lecturer lecture essay statement argument issue factor cause aspect feature area region field step stage level type kind chance opportunity challenge risk benefit resource disease accident building road street bridge park garden beach river lake mountain island planet star body hand eye head heart mind");
const many = (n: string) => ({ person: "people", child: "children", man: "men", woman: "women", life: "lives", foot: "feet", tooth: "teeth" } as Record<string, string>)[n] || (/[^aeiou]y$/.test(n) ? n.slice(0, -1) + "ies" : /(s|sh|ch|x|z)$/.test(n) ? n + "es" : n + "s");
const single = (n: string) => ({ people: "person", children: "child", men: "man", women: "woman", lives: "life" } as Record<string, string>)[n] || (/ies$/.test(n) ? n.slice(0, -3) + "y" : /(ss|sh|ch|x|z)es$/.test(n) ? n.slice(0, -2) : n.replace(/s$/, ""));
const third = (v: string) => v === "have" ? "has" : v === "be" ? "is" : /(s|sh|ch|x|z|o)$/.test(v) ? v + "es" : /[^aeiou]y$/.test(v) ? v.slice(0, -1) + "ies" : v + "s";
const base = (v: string) => v === "has" ? "have" : /[^aeiou]ies$/.test(v) && v.length > 4 ? v.slice(0, -3) + "y" : /(ss|sh|ch|x|zz|o)es$/.test(v) ? v.slice(0, -2) : v.replace(/s$/, "");
interface Verbs { toInfinitive(v: string, model: unknown, tense: string): string; conjugate(v: string, model: unknown): { PastTense: string; Gerund: string; Participle?: string } }
const verb = (nlp as unknown as { methods(): { two: { transform: { verb: Verbs } } } }).methods().two.transform.verb, model = (nlp as unknown as { model(): unknown }).model();
/* the plain form of a past one; the word itself when turning it back doesn't give the same past */
const plain = (v: string) => { if (/(?:cept|empt)$/.test(v)) return v; const p = verb.toInfinitive(v, model, "PastTense"), f = verb.conjugate(p, model); return f.PastTense === v || f.Participle === v ? p : v; }, forms = (v: string) => verb.conjugate(v, model);
const as = (w: string, like: string) => (/^[A-Z]/.test(like) ? w.charAt(0).toUpperCase() + w.slice(1) : w);
const an = (w: string) => (/^([aeio]|u(?!ni|s[ei]|rop|til))/i.test(w) && !/^(one|eu)/i.test(w) || /^(hour|honest|honou?r|heir)/i.test(w) ? "an" : "a");

const AGREE = "The verb doesn\u2019t match who or what it is about.", PLURAL = "More than one: use the plural.", PLAIN = "The verb stays plain here.";
/* looks plain to the tagger, but is a past form or the same in both */
const PASTS = /^(be|lay|cast|burst|set|split|put|cut|let|hit|read|cost|hurt|shut|spread|quit|beat|bid|rid|shed|thrust|last)$|(did|wound|sought|stood|took|held|went|came|gave|built|bent|sent|kept|ran|sat|saw|led|fed|bled)$/;
const OPEN = set("because but so although though while if when whereas since until unless and");
const SAYS = set("say says said think thinks thought believe believes believed know knows knew show shows showed shown mean means meant see fact find found true feel felt hope clear obvious agree sure reason opinion");

export function tagged(t: string): Found[] {
  const out: Found[] = [];
  for (const S of nlp(t).json({ offset: true, terms: { offset: true, tags: true, text: true, pre: true, post: true } } as object) as { terms: Term[] }[]) sentence(t, S.terms, out);
  return out;
}

function sentence(t: string, terms: Term[], out: Found[]) {
  const T: Tok[] = terms.map((x) => { const s = x.offset.start + 0, w = t.slice(s, s + x.offset.length); return { w, l: w.toLowerCase(), s, e: s + w.length, pre: x.pre || "", post: x.post || "", g: new Set(x.tags) }; }).filter((x) => x.w);
  const n = T.length, L = (i: number) => (i >= 0 && i < n ? T[i].l : ""), G = (i: number, g: string) => i >= 0 && i < n && T[i].g.has(g), gap = (i: number) => i < 0 || i >= n || /\S/.test(t.slice(T[i].e, i + 1 < n ? T[i + 1].s : T[i].e)); // something other than a space after word i
  const say = (k: string, i: number, j: number, m: string, ...r: string[]) => { out.push({ s: T[i].s, e: T[j].e, k, m, r: [...new Set(r)] }); };
  const odd = (i: number) => !T[i] || t[T[i].e] === "-" || t[T[i].s - 1] === "-" || !/^[a-z]+$/i.test(T[i].w) || (/^[A-Z]/.test(T[i].w) && i > 0 && !/[.!?]\s*$/.test(T[i - 1].post)); // a name, a number, code
  const manyN = (i: number) => !odd(i) && (NOPLURAL.has(L(i)) && /^(people|children|men|women)$/.test(L(i)) || (G(i, "Plural") && /[^su]s$/.test(L(i)) && !EITHER.has(L(i)) && !/(ics|sis|news|ss|ous)$/.test(L(i))));
  const oneN = (i: number) => !odd(i) && G(i, "Noun") && !G(i, "Plural") && !G(i, "Pronoun") && !G(i, "Verb") && !G(i, "Adjective") && !G(i, "ProperNoun") && !EITHER.has(L(i)) && !NOPLURAL.has(L(i)) && !/s$/.test(L(i)) && L(i).length > 2;
  const thing = (i: number) => oneN(i) || (!odd(i) && COUNT.has(L(i)) && !G(i, "Adjective")); // after "several" or "these" a word like reason or result is a noun, whatever the tagger thinks
  const noun = (i: number) => G(i, "Noun") && !G(i, "Pronoun");
  const isS = (i: number) => /^(is|was|has|does)$/.test(L(i)) || (!odd(i) && G(i, "PresentTense") && /[^su]s$/.test(L(i)) && !G(i, "Noun"));
  const isBase = (i: number) => /^(are|were|have|do)$/.test(L(i)) || (!odd(i) && G(i, "Infinitive") && !G(i, "Noun") && !/s$/.test(L(i)) && !PASTS.test(L(i)) && plain(L(i)) === L(i));
  const flip = (i: number) => BE[L(i)] || (/s$/.test(L(i)) ? base(L(i)) : third(L(i)));
  const intro = n && /^(when|if|although|though|because|while|after|before|since|as|in|on|at|for|however|therefore|moreover|furthermore|today|nowadays|also|first|second|finally|firstly|secondly)$/.test(L(0));
  /* can what starts at word i be who the sentence is about? */
  const starts = (i: number) => i === 0 || (gap(i - 1) ? /[,;:.!?]\s*$/.test(T[i - 1].post) && (!/,\s*$/.test(T[i - 1].post) || (!!intro && T.slice(0, i).filter((x) => /,/.test(x.post)).length === 1)) : (OPEN.has(L(i - 1)) && L(i - 1) !== "and") || (L(i - 1) === "that" && SAYS.has(L(i - 2))));

  for (let i = 0; i < n; i++) {
    const l = L(i), next = i + 1 < n && !gap(i);
    /* can goes, doesn't goes, didn't went */
    if (next && i > 0 && T[i].w !== "May" && (MODAL.has(l) || /^(do|does|did)(n['\u2019]?t)$/.test(l) || (l === "not" && (MODAL.has(L(i - 1)) || /^(do|does|did)$/.test(L(i - 1)))))) {
      const j = /^(also|not|always|never|only|just|really|easily|even|still|often|probably)$/.test(L(i + 1)) && !gap(i + 1) ? i + 2 : i + 1, who = l === "not" ? i - 2 : i - 1;
      if (j < n && !odd(j) && !DET.has(L(who)) && !G(who, "Adjective") && !G(who, "Preposition") && !(G(j, "Noun") && !/^(goes|does|makes|has|gives|takes|comes|gets)$/.test(L(j)))) {
        if (isS(j) && L(j) !== "needs" && L(j) !== "is" && L(j) !== "was") say("AfterModal", j, j, PLAIN, base(L(j)));
        else if (G(j, "PastTense") && !G(j, "Adjective") && !/^(put|cut|set|let|hit|read|cost|hurt|shut|spread|quit|bet|better|found|born|have|be)$/.test(L(j))) { const p = plain(L(j)); if (p !== L(j)) say("AfterModal", j, j, PLAIN, p); }
      }
    }
    /* to makes, to went */
    if (l === "to" && next && !odd(i + 1) && !G(i + 1, "Noun") && !gap(i + 1) && ((DET.has(L(i + 2)) && L(i + 2) !== "that") || /^(me|him|us|them|you)$/.test(L(i + 2)))) {
      if (isS(i + 1) && L(i + 1) !== "is" && L(i + 1) !== "was") say("AfterTo", i + 1, i + 1, PLAIN, base(L(i + 1)));
      else if (G(i + 1, "PastTense") && !G(i + 1, "Adjective") && !/^(put|cut|set|let|hit|read|cost|hurt|found|left|given|united)$/.test(L(i + 1))) { const p = plain(L(i + 1)); if (p !== L(i + 1)) say("AfterTo", i + 1, i + 1, PLAIN, p); }
    }
    /* he have see, they has go */
    if (/^(have|has|had)$/.test(l) && next && PRON.has(L(i - 1)) && !odd(i + 1) && G(i + 1, "Infinitive") && !G(i + 1, "Noun") && !/^(to|come|become|run|put|cut|set|let|hit|read|need|use|work|help|fun|plan|control|access|respect|experience|love|trust|question|become|overcome)$/.test(L(i + 1)) && (DET.has(L(i + 2)) || G(i + 2, "Pronoun") || G(i + 2, "Preposition") || /^(to|that|how)$/.test(L(i + 2)))) { const f = forms(L(i + 1)), p = f.Participle || f.PastTense; if (p && p !== L(i + 1)) say("AfterHave", i + 1, i + 1, "After \u201chave\u201d the verb changes.", p); }
    /* people who has, a man who have */
    if (/^(who|which|that)$/.test(l) && next && i > 0 && (!gap(i - 1) || (l === "who" && /^,\s+$/.test(t.slice(T[i - 1].e, T[i].s)))) && !(l === "that" && SAYS.has(L(i - 1)))) {
      const far1 = T.slice(Math.max(0, i - 6), i - 1).some((x) => /^(of|one|and|or)$/.test(x.l)), v = /^(also|always|often|never|usually|really|only)$/.test(L(i + 1)) ? i + 2 : i + 1;
      if (manyN(i - 1) && isS(v) && (BE[L(v)] || l === "who" && !(G(v + 1, "Verb") || G(v + 1, "Auxiliary") || /(ists|ians|ers|ors)$/.test(L(v)))) && !T.slice(Math.max(0, i - 6), i).some((x) => x.l === "one" || x.l === "of") ) say("WhoHas", v, v, AGREE, flip(v));
      else if (l !== "that" && oneN(i - 1) && !far1 && /^(are|were|have|do)$/.test(L(v)) && (DET.has(L(i - 2)) || G(i - 2, "Adjective"))) say("WhoHas", v, v, AGREE, flip(v));
    }
    /* one of the reason */
    if (l === "one" && L(i + 1) === "of" && /^(the|my|his|her|our|their|your|its|these|those)$/.test(L(i + 2))) { let j = i + 3; while (j < n && !gap(j) && (G(j, "Adjective") || G(j, "Superlative") || L(j) === "most" || G(j, "Adverb") || (noun(j) && noun(j + 1) && !manyN(j)))) j++; if (thing(j) && (COUNT.has(L(j)) || /(er|or|ion|ment|ity|ist)$/.test(L(j))) && !/^(family|party|team|group|class)$/.test(L(j)) && !G(j, "Adjective") && !(noun(j + 1) && !gap(j)) && !MASS.has(L(j)) && j - i < 8) say("OneOfThe", j, j, PLURAL, many(L(j))); }
    /* many problem, several reason, these subject, other country */
    const lot = /^(of)$/.test(l) && /^(lot|lots|plenty|number|variety|kinds|types|thousands|hundreds|millions)$/.test(L(i - 1)) && !(L(i - 1) === "lot" && L(i - 2) !== "a"), few = /^(many|several|various|numerous|these|those|few|two|three|four|five|six|seven|eight|nine|ten)$/.test(l), other = /^(other|different)$/.test(l) && !(DET.has(L(i - 1)) && !/^(my|your|his|her|its|our|their)$/.test(L(i - 1))) && !/^(is|are|was|were|be|each|very|far|quite|many|or|and|some|any|no|way|a|so|completely|totally|in)$/.test(L(i - 1)) && i > 0;
    if ((lot || few || other) && next) {
      let j = i + 1; while (j < n - 1 && !gap(j) && !DET.has(L(j)) && (G(j, "Adjective") || (noun(j) && noun(j + 1) && !manyN(j)))) j++;
      const after = L(j + 1), safe = j === n - 1 || G(j + 1, "Adverb") || gap(j) || G(j + 1, "Preposition") || G(j + 1, "Conjunction") || G(j + 1, "Copula") || G(j + 1, "Auxiliary") || G(j + 1, "Modal") || G(j + 1, "Pronoun") || DET.has(after) || /^(that|who|which|to|and|or|in|of|for|such|than|when|where)$/.test(after);
      if (thing(j) && safe && !MASS.has(L(j)) && (COUNT.has(L(j)) || (few && !/ing$/.test(L(j)) && !/^(these|those)$/.test(l) && L(j).length > 3)) && !(other && !COUNT.has(L(j))) && j - i < 4 && !(UNIT.has(L(j)) && G(i, "Value") && /^(old|long|high|tall|and|or)$/.test(after)) && !(l === "many" && /^(a|an)$/.test(L(i + 1))) && !(L(j) === "subject" && after === "to")) say("ManyOne", j, j, PLURAL, many(L(j)));
    }
    /* some driver make, any problem with; every few year */
    if (/^some$/.test(l) && next && COUNT.has(L(i + 1)) && !/^(day|way|time|part|place|group|person|one|reason|point|idea|man|woman|child|language)$/.test(L(i + 1)) && (G(i + 2, "Infinitive") || /^(are|were|have|who)$/.test(L(i + 2))) && !gap(i + 1)) say("ManyOne", i + 1, i + 1, PLURAL, many(L(i + 1)));
    if (l === "few" && /^(year|day|week|month|hour|minute)$/.test(L(i + 1))) say("ManyOne", i + 1, i + 1, PLURAL, many(L(i + 1)));
    /* by car, not "number of car" */
    /* a cars, every students, another problems */
    if (/^(a|an|another|every|each)$/.test(l) && next) { let j = i + 1; if (G(j, "Adjective") && !gap(j) && !/^(few|many|great|good|lot)$/.test(L(j))) j++; const nx = j + 1; if (manyN(j) && !/^(people|men|women|years|days|weeks|months|hours|minutes|sports|mews|gallows|sideways|miners|savings|sales|goods|arms|customs|lots|dollars|hundreds|thousands|millions|times|times|others|does|has|was|is)$/.test(L(j)) && !(j === i + 1 && G(j, "Verb")) && (COUNT.has(single(L(j))) || nx >= n || gap(j) || G(nx, "Preposition")) && !/^(communications|armaments|hosts|resources|systems)$/.test(L(j)) && !(noun(nx) && !gap(j)) && !/^(old|long|and|or)$/.test(L(nx))) { say("OneMany", j, j, "Only one: no -s here.", single(L(j))); } }
    /* a information */
    if (/^an?$/.test(l) && next && /^(information|advice|homework|furniture|equipment|evidence|research|software|hardware|luggage|traffic|pollution|electricity|transportation|progress|clothing)$/.test(L(i + 1)) && !(noun(i + 2) && !gap(i + 1))) say("NoA", i, i + 1, "This can\u2019t be counted, so no \u201ca\u201d.", T[i + 1].w, "some " + T[i + 1].w);
    /* there is many people, there are a problem */
    if (l === "there" && next && /^(is|was)$/.test(L(i + 1)) && !gap(i + 1)) { let j = i + 2; while (j < n - 1 && !gap(j) && (G(j, "Adjective") || /^(also|many|several|some|so|two|three|few|other|still|always)$/.test(L(j))) && !manyN(j)) j++; if ((manyN(j) && j - i < 6 && !(noun(j + 1) && !gap(j))) && !T.slice(i + 2, j).some((x) => /^(a|an|the|no|one)$/.test(x.l))) say("ThereIs", i + 1, i + 1, PLURAL, flip(i + 1)); }
    if (l === "there" && next && /^(are|were)$/.test(L(i + 1)) && /^(a|an|another)$/.test(L(i + 2))) { const j = G(i + 3, "Adjective") ? i + 4 : i + 3; if (COUNT.has(L(j)) && !/^(group|part|family|team|class|kind|type|level)$/.test(L(j)) && L(j + 1) !== "of" && L(j + 1) !== "and" && !(noun(j + 1) && !gap(j))) say("ThereIs", i + 1, i + 1, "Only one thing.", flip(i + 1)); }
    /* he is member, it is good idea, as result */
    if (/^(is|was|became|become|as)$/.test(l) && next && L(i - 1) !== "such" && L(i - 1) !== "same" && L(i - 1) !== "well") {
      let j = i + 1; if (/^(very|really|not|also|only|always)$/.test(L(j))) j++; const from = j; if (G(j, "Adjective") && !gap(j) && !/^(same|first|second|last|next|only|own|such|enough|many|much|more|most|other|another|no|worth|part|common|due|able|like|less|top|main|former|good|bad|best|worst)$/.test(L(j)) || (/^(good|bad|common|big|great)$/.test(L(j)) && COUNT.has(L(j + 1)))) j++;
      if (COUNT.has(L(j)) && !G(j, "Verb") && !gap(j - 1) && !/^(room|man|woman|star|chance|evidence|part|head|hand|kind|class|type|way|car|bus|train|plane|bicycle|school|university|college|hospital|president|manager|television|phone|email|risk|president|professor|course|cause|test|leader|owner|body|language|culture|tradition|system|mind|heart|day|year)$/.test(L(j)) && (j === n - 1 || gap(j) || /^(in|of|for|to|that|who|which|because|and|at|from|with|when|but|or)$/.test(L(j + 1))) && !(l === "as" && (L(i - 1) === "as" || L(j + 1) === "and"))) say("NoArticle", from, j, "One of them: it needs \u201ca\u201d or \u201cthe\u201d.", an(L(from)) + " " + t.slice(T[from].s, T[j].e), "the " + t.slice(T[from].s, T[j].e));
    }

    /* who the sentence is about, then the verb right after: [the big] gases is */
    if (starts(i)) {
      let j = i; const first = L(i);
      if (PRON.has(first) && next) {
        const v = /^(also|always|often|never|usually|really|only|still|just|now)$/.test(L(i + 1)) ? i + 2 : i + 1; if (v < n && !gap(v - 1)) {
          const one = /^(he|she|it)$/.test(first), unreal = /^(if|though|wish|that)$/.test(L(i - 1));
          if (one && isBase(v) && !(unreal && /^(were|have|do)$/.test(L(v))) && !(L(i - 1) === "that") && !(G(v, "PastTense")) && !/^(put|cut|set|let|hit|read|cost|hurt|shut|spread|come|become|run|beat)$/.test(L(v))) say("Subject", v, v, AGREE, flip(v));
          else if (!one && first !== "i" && isS(v)) say("Subject", v, v, AGREE, flip(v));
          else if (first === "i" && isS(v) && !/^(was)$/.test(L(v)) && !G(v, "Copula")) say("Subject", v, v, AGREE, flip(v));
        }
      } else {
        const det = DET.has(first); if (det) j++;
        while (j < n && !gap(j) && (G(j, "Adjective") || G(j, "Possessive") || (G(j, "Adverb") && G(j + 1, "Adjective"))) && !G(j + 1, "Verb") && !noun(j)) j++;
        while (j < n - 1 && !gap(j) && noun(j) && !G(j, "Pronoun") && (noun(j + 1) && !G(j + 1, "Pronoun"))) j++;
        let head = j; const single1 = /^(each|every|another|a|an|this|that|one)$/.test(first), plural1 = /^(these|those)$/.test(first);
        if (j < n - 1 && noun(j) && !G(j, "Pronoun") && !gap(j)) {
          let v = j + 1;
          /* the results of the study was: "results" counts, not "study" */
          if (L(v) === "of" && !EITHER.has(L(head))) { let q = v + 1; if (DET.has(L(q))) q++; while (q < n && !gap(q) && G(q, "Adjective")) q++; while (q < n - 1 && !gap(q) && noun(q) && noun(q + 1)) q++; if (noun(q) && !gap(q)) v = q + 1; else v = n; }
          if (/^(also|always|often|never|usually|really|only|still)$/.test(L(v))) v++;
          if (v < n) {
            const sum = L(v - 1) === "and" || L(head - 1) === "and", before = L(i - 1);
            if (manyN(head) && !sum && isS(v) && !single1 && (head > 0 || COUNT.has(single(L(0))) || /(tions|ments|ities|ers|ors|ists|ices|ges|ses)$/.test(L(0))) && (BE[L(v)] || !G(v + 1, "Verb"))) say("Subject", v, v, AGREE, flip(v));
            else if (oneN(head) && !sum && !plural1 && (det || MASS.has(L(head)) || /^(teacher|professor|student|author|writer|speaker|lecturer|history)$/.test(L(head))) && !/^(set|split|put|cut|let|hit|read|cost|hurt|shut|spread|quit)$/.test(L(v)) && !(G(v + 1, "Verb") && !BE[L(v)]) && first !== "no" && first !== "any" && first !== "some" && isBase(v) && !G(v, "PastTense") === !/^were$/.test(L(v)) && !(/^(were|have|do)$/.test(L(v)) && /^(if|that|though)$/.test(before)) && (/^(are|were|have|do)$/.test(L(v)) || (head === v - 1 && (DET.has(L(v + 1)) || G(v + 1, "Preposition") || G(v + 1, "Pronoun") || /^(to|that|how|more|many|very|people|us)$/.test(L(v + 1)))))) say("Subject", v, v, AGREE, flip(v));
          }
        }
      }
    }
  }
}
