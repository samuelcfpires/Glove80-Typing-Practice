// Common English words, kept short enough for layout drills and wide
// enough that every letter shows up.
export const WORDS = `
the of and to in a is it you that he was for on are with as his they
be at one have this from or had by but not what all were we when your
can said there use an each which she do how their if will up other
about out many then them these so some her would make like him into
time has look two more write go see number no way could people my
than first water been call who oil its now find long down day did get
come made may part over new sound take only little work know place
year live me back give most very after thing our just name good
sentence man think say great where help through much before line
right too mean old any same tell boy follow came want show also
around form three small set put end does another well large must big
even such because turn here why ask went men read need land different
home us move try kind hand picture again change off play spell air
away animal house point page letter mother answer found study still
learn should America world high every near add food between own below
country plant last school father keep tree never start city earth eye
light thought head under story saw left don't few while along might
close something seem next hard open example begin life always those
both paper together got group often run important until children side
feet car mile night walk white sea began grow took river four carry
state once book hear stop without second later miss idea enough eat
face watch far Indian real almost let above girl sometimes mountain
cut young talk soon list song being leave family body music color
stand sun questions fish area mark dog horse birds problem complete
room knew since ever piece told usually didn't friends easy heard
order red door sure become top ship across today during short better
best however low hours black products happened whole measure remember
early waves reached listen wind rock space covered fast several hold
himself toward five step morning passed vowel true hundred against
pattern numeral table north slowly money map farm pulled draw voice
seen cold cried plan notice south sing war ground fall king town I'll
unit figure certain field travel wood fire upon done English road
half ten fly gave box finally wait correct oh quickly person became
shown minutes strong verb stars front feel fact inches street decided
contain course surface produce building ocean class note nothing rest
carefully scientists inside wheels stay green known island week less
machine base ago stood plane system behind ran round boat game force
brought understand warm common bring explain dry though language
shape deep thousands yes clear equation yet government filled heat
full hot check object am rule among noun power cannot able six size
dark ball material special heavy fine pair circle include built can't
matter square syllables perhaps bill felt suddenly test direction
center farmers ready anything divided general energy subject Europe
moon region return believe dance members picked simple cells paint
mind love cause rain exercise eggs train blue wish drop developed
window difference distance heart sit sum summer wall forest probably
legs sat main winter wide written length reason kept interest arms
brother race present beautiful store job edge past sign record
finished discovered wild happy beside gone sky glass million west lay
weather root instruments meet third months paragraph raised represent
soft whether clothes flowers shall teacher held describe drive cross
speak solve appear metal either ice sleep village factors result
jumped snow ride care floor hill pushed baby buy century outside
everything tall already instead phrase soil bed copy free hope spring
case laughed nation quite type themselves temperature bright lead
everyone method section lake consonant within dictionary hair age
amount scale pounds although per broken moment tiny possible gold
milk quiet natural lot stone act build middle speed count cat someone
sail rolled bear wonder smiled angle fraction Africa killed melody
bottom trip hole poor let's fight surprise French died beat exactly
remain dress iron couldn't fingers row least catch climbed wrote
shouted continued itself else plains gas England burning design
joined foot law ears grass you're grew skin valley cents key president
brown trouble cool cloud lost sent symbols wear bad save experiment
engine alone drawing east pay single touch information express mouth
yard equal decimal yourself control practice report straight rise
statement stick party seeds suppose woman coast bank period wire
choose clean visit bit whose received garden please strange caught
fell team God captain direct ring serve child desert increase history
cost maybe business separate break uncle hunting flow lady students
human art feeling supply corner electric insects crops tone hit sand
doctor provide thus won't cook bones tail board modern compound mine
wasn't fit addition belong safe soldiers guess silent trade rather
compare crowd poem enjoy elements indicate except expect flat seven
interesting sense string blow famous value wings movement pole
exciting branches thick blood lie spot bell fun loud consider
suggested thin position entered fruit tied rich dollars send sight
chief Japanese stream planets rhythm eight science major observe tube
necessary weight meat lifted process army hat property particular
swim terms current park sell shoulder industry wash block spread
cattle wife sharp company radio we'll action capital factories
settled yellow isn't southern truck fair printed wouldn't ahead
chance born level triangle molecules France repeated column western
church sister oxygen plural various agreed opposite wrong chart
prepared pretty solution fresh shop suffix especially shoes actually
nose afraid dead sugar adjective fig office huge gun similar death
score forward stretched experience rose allow fear workers Washington
Greek women bought led march northern create British difficult match
win doesn't steel total deal determine evening nor rope cotton apple
details entire corn substances smell tools conditions cows track
arrived located sir seat division effect underline view equal
`.trim().split(/\s+/);

// Relative mix of marks in mixed English (Cook 2013). Parentheses are about
// 2% of all punctuation marks in the Brown corpus (Meyer 1987). These weights
// decide which mark appears, not how often punctuation shows up.
const MARKS_PER_THOUSAND = {
  period: 65.3,
  comma: 61.6,
  quote: 26.7,
  apostrophe: 24.3,
  hyphen: 15.3,
  question: 5.6,
  colon: 3.4,
  exclamation: 3.3,
  semicolon: 3.2,
  parenthesis: 4.2,
};
const SENTENCE_MARKS = [[".", MARKS_PER_THOUSAND.period], ["?", MARKS_PER_THOUSAND.question], ["!", MARKS_PER_THOUSAND.exclamation]];
const CLAUSE_MARKS = [[",", MARKS_PER_THOUSAND.comma], [";", MARKS_PER_THOUSAND.semicolon], [":", MARKS_PER_THOUSAND.colon]];
const CONTRACTIONS = [
  "that's", "it's", "there's", "what's", "let's", "don't", "didn't", "can't",
  "won't", "isn't", "aren't", "wasn't", "weren't", "couldn't", "wouldn't",
  "shouldn't", "doesn't", "haven't", "hasn't", "you're", "we're", "they're",
  "you've", "we've", "they've",
];

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function capitalize(word, charset) {
  const upper = word[0].toUpperCase();
  if (upper === word[0] || !charset.has(upper)) return word;
  return upper + word.slice(1);
}

function availableWeight(pairs, charset) {
  return pairs.reduce((sum, [mark, weight]) => (charset.has(mark) ? sum + weight : sum), 0);
}

function pickWeighted(pairs, charset) {
  const usable = pairs.filter(([mark]) => charset.has(mark));
  let roll = Math.random() * availableWeight(usable, charset);
  for (const [mark, weight] of usable) {
    roll -= weight;
    if (roll <= 0) return mark;
  }
  return usable[usable.length - 1][0];
}

export function generatePassage(count, charset, options) {
  const letters = WORDS.map((word) => word.toLowerCase()).filter((word) => (
    /^[a-z]+$/.test(word) && [...word].every((ch) => charset.has(ch))
  ));
  const pool = letters.length > 0 ? letters : ["a"];
  const digits = "0123456789".split("").filter((digit) => charset.has(digit));
  const contractions = options.punctuation && charset.has("'")
    ? CONTRACTIONS.filter((word) => [...word].every((ch) => charset.has(ch)))
    : [];
  // A word ends a sentence about this often, so a short test still has
  // something to type. Every other mark is scaled to keep the real mix.
  const sentencePracticeRate = 0.14;
  const sentenceWeight = availableWeight(SENTENCE_MARKS, charset);
  const scale = sentenceWeight > 0 ? sentencePracticeRate / (sentenceWeight / 1000) : 0;
  const sentenceRate = sentenceWeight / 1000 * scale;
  const clauseRate = availableWeight(CLAUSE_MARKS, charset) / 1000 * scale;
  const quoteChar = charset.has("\"") ? "\"" : (charset.has("'") ? "'" : "");
  const quoteStart = quoteChar ? (MARKS_PER_THOUSAND.quote / 2 / 1000) * scale * 1.05 : 0;
  const apostropheRate = contractions.length > 0 ? (MARKS_PER_THOUSAND.apostrophe / 1000) * scale : 0;
  const hyphenRate = charset.has("-") ? (MARKS_PER_THOUSAND.hyphen / 1000) * scale : 0;
  const canParen = charset.has("(") && charset.has(")");
  const parenStart = canParen ? (MARKS_PER_THOUSAND.parenthesis / 2 / 1000) * scale * 1.05 : 0;

  const words = [];
  let produced = 0;
  let previous = "";
  // A passage of sentences starts with a capital when that practice is on.
  let capitalizeNext = Boolean(options.capitals && options.punctuation);
  let quote = null;
  let parenLeft = 0;
  let parenOpen = false;
  let tokensSinceSentence = 0;

  while (produced < count) {
    const last = produced === count - 1;
    const room = count - produced;
    const inGroup = Boolean(quote) || parenLeft > 0;

    const useNumber = options.numbers && digits.length > 0 && !capitalizeNext && !inGroup && Math.random() < 0.12;
    let word;
    let wordsInToken = 1;
    if (useNumber) {
      const length = 1 + Math.floor(Math.random() * 3);
      word = Array.from({ length }, () => pick(digits)).join("");
    } else if (contractions.length > 0 && Math.random() < apostropheRate) {
      word = pick(contractions);
      if (word === previous) word = pick(contractions);
    } else {
      word = pick(pool);
      if (word === previous) word = pick(pool);
      if (options.capitals && !options.punctuation && charset.has(word[0].toUpperCase()) && Math.random() < 0.22) {
        word = capitalize(word, charset);
      }
    }

    if (options.punctuation && !useNumber && !inGroup && !last) {
      if (quoteChar && Math.random() < quoteStart) {
        const span = 1 + Math.floor(Math.random() * Math.min(5, room));
        quote = { open: quoteChar, close: quoteChar, remaining: span, opened: false };
      } else if (canParen && Math.random() < parenStart) {
        parenLeft = 1 + Math.floor(Math.random() * Math.min(3, room));
        parenOpen = true;
      }
    }

    const canHyphen = options.punctuation && hyphenRate > 0 && !useNumber && room >= 2
      && (!quote || quote.remaining >= 2) && parenLeft !== 1;
    if (canHyphen && Math.random() < hyphenRate) {
      let other = pick(pool);
      if (other === word) other = pick(pool);
      word = `${word}-${other}`;
      wordsInToken = 2;
    }

    if (capitalizeNext && !useNumber) {
      word = capitalize(word, charset);
      capitalizeNext = false;
    }

    const closingQuote = Boolean(quote) && quote.remaining <= wordsInToken;
    const closingParen = parenLeft > 0 && parenLeft <= wordsInToken;
    const finishesPassage = produced + wordsInToken >= count;
    // A period or exclamation after one word is a stray sentence. Allow it
    // only occasionally; two or more words is the normal case.
    const sentenceLength = tokensSinceSentence + 1;
    const allowSentence = sentenceLength >= 2 || Math.random() < 0.03;
    // A sentence end stays outside a quotation. Commas may still sit inside.
    const quotingInside = Boolean(quote) && !closingQuote;
    let ender = "";
    let endedSentence = false;
    if (options.punctuation && !useNumber && sentenceRate > 0) {
      const sentenceP = allowSentence && !quotingInside ? Math.min(0.9, sentenceRate * wordsInToken) : 0;
      if (sentenceP > 0 && Math.random() < sentenceP) {
        ender = pickWeighted(SENTENCE_MARKS, charset);
        endedSentence = true;
        if (!finishesPassage) capitalizeNext = Boolean(options.capitals);
      } else if (!closingParen && clauseRate > 0 && !finishesPassage) {
        // A comma, semicolon, or colon would leave the passage hanging.
        const clauseP = sentenceP < 1 ? (clauseRate * wordsInToken) / (1 - sentenceP) : 0;
        if (Math.random() < clauseP) ender = pickWeighted(CLAUSE_MARKS, charset);
      }
    }

    let prefix = "";
    if (parenOpen) {
      prefix += "(";
      parenOpen = false;
    }
    if (quote && !quote.opened) {
      prefix += quote.open;
      quote.opened = true;
    }

    let token = prefix + word;
    if (closingQuote) {
      const sentenceEnd = ".!?".includes(ender);
      token += sentenceEnd ? quote.close + ender : ender + quote.close;
    } else if (closingParen) token += ")" + ender;
    else token += ender;

    if (quote) {
      quote.remaining -= wordsInToken;
      if (quote.remaining <= 0) quote = null;
    }
    if (parenLeft > 0) parenLeft = Math.max(0, parenLeft - wordsInToken);

    words.push(token);
    previous = word;
    produced += wordsInToken;
    tokensSinceSentence = endedSentence ? 0 : tokensSinceSentence + 1;
  }

  return words.join(" ");
}
