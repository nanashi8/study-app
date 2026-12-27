// CMU 発音辞書の値を、学習者に見せる発音記号に直す（2026-12-27 に見出し語とほかの品詞の形を全件読んで決めた）。
//
// CMU は綴りごとに代表の発音を1つ持つだけで、強勢や母音の誤りも残っている（insecure・endurance・inventory・circulation など）。
//   1) IPA_CORRECTIONS … 1語ずつ決めた発音記号。品詞で強勢が変わる語は、カードの品詞の発音にする。
//   2) tidyIpa … 型で直せるもの。語頭の in-・im-・en- など弱い音節の副強勢、-ty・-ly の語尾の副強勢、
//      un-・up- の弱い母音（ə ではなく ʌ）、-ntion の tʃ（ʃ が標準）。
// 見出し語（gen-phonetics.mjs）・ほかの品詞の形（word-forms-review-apply.mjs）・テストが同じ関数を使う。
import { arpaToIPA } from './arpa-ipa.mjs'

const table = (text) => Object.fromEntries(text.trim().split('\n').map((line) => {
  const [word, ipa] = line.trim().split(/\s+/)
  return [word, `/${ipa}/`]
}))

// 見出し語
const HEADWORDS = table(`
acceleration ækˌsɛlɚˈeɪʃən
acerbic əˈsɝbɪk
activist ˈæktəvɪst
actually ˈæktʃuəli
additionally əˈdɪʃənəli
alternation ˌɔltɚˈneɪʃən
altruistic ˌæltɹuˈɪstɪk
anybody ˈɛniˌbɑdi
apostate əˈpɑsteɪt
arbitrarily ˌɑɹbəˈtɹɛɹəli
assiduous əˈsɪdʒuəs
atheism ˈeɪθiˌɪzəm
automation ˌɔtəˈmeɪʃən
aver əˈvɝ
cataclysm ˈkætəˌklɪzəm
causality kɔˈzæləti
charismatic ˌkɛɹɪzˈmætɪk
circulation ˌsɝkjəˈleɪʃən
conciliatory kənˈsɪliəˌtɔɹi
cosmology kɑzˈmɑlədʒi
costume ˈkɑstum
cruelly ˈkɹuəli
cruelty ˈkɹuəlti
debatable dɪˈbeɪtəbəl
decade ˈdɛkeɪd
decide dɪˈsaɪd
dedicated ˈdɛdəˌkeɪtəd
denomination dɪˌnɑməˈneɪʃən
departmental ˌdipɑɹtˈmɛntəl
desecrate ˈdɛsəˌkɹeɪt
desiccate ˈdɛsəˌkeɪt
deterioration dɪˌtɪɹiɚˈeɪʃən
detour ˈdiˌtʊɹ
disabuse ˌdɪsəˈbjuz
disadvantageous ˌdɪsˌædvənˈteɪdʒəs
disagree ˌdɪsəˈɡɹi
disagreement ˌdɪsəˈɡɹimənt
disapproval ˌdɪsəˈpɹuvəl
disconnect ˌdɪskəˈnɛkt
discontent ˌdɪskənˈtɛnt
discontinue ˌdɪskənˈtɪnju
disengage ˌdɪsɪnˈɡeɪdʒ
disinformation ˌdɪsˌɪnfɚˈmeɪʃən
divergence dɪˈvɝdʒəns
duplication ˌdupləˈkeɪʃən
duration dʊˈɹeɪʃən
dynamically daɪˈnæmɪkli
ecological ˌikəˈlɑdʒɪkəl
effusive ɪˈfjusɪv
encomium ɛnˈkoʊmiəm
endurance ɛnˈdʊɹəns
endure ɛnˈdʊɹ
enduring ɛnˈdʊɹɪŋ
ennui ˌɑnˈwi
essay ˈɛˌseɪ
evasive ɪˈveɪsɪv
even ˈivən
everyday ˈɛvɹiˌdeɪ
exasperation ɪɡˌzæspɚˈeɪʃən
exculpate ˈɛkskəlˌpeɪt
execrable ˈɛksɪkɹəbəl
exoneration ɪɡˌzɑnɚˈeɪʃən
expiry ɪkˈspaɪɹi
exploit ɪkˈsplɔɪt
exploitation ˌɛksplɔɪˈteɪʃən
expressionless ɪkˈspɹɛʃənləs
faithfulness ˈfeɪθfəlnəs
familiarity fəˌmɪliˈɛɹəti
flummox ˈflʌməks
foment foʊˈmɛnt
goodwill ˌɡʊdˈwɪl
haphazardly hæpˈhæzɚdli
hierarchical ˌhaɪˈɹɑɹkɪkəl
hitherto ˌhɪðɚˈtu
homosexual ˌhoʊmoʊˈsɛkʃuəl
homosexuality ˌhoʊmoʊˌsɛkʃuˈæləti
hospital ˈhɑspɪtəl
idiosyncrasy ˌɪdioʊˈsɪŋkɹəsi
idiot ˈɪdiət
immediate ɪˈmidiət
immediately ɪˈmidiətli
inappropriately ˌɪnəˈpɹoʊpɹiətli
incarnation ˌɪnkɑɹˈneɪʃən
incense ɪnˈsɛns
incensed ɪnˈsɛnst
incongruity ˌɪnkɑŋˈɡɹuəti
incongruous ɪnˈkɑŋɡɹuəs
incontrovertible ˌɪnkɑntɹəˈvɝtəbəl
individuality ˌɪndəˌvɪdʒuˈæləti
indivisible ˌɪndəˈvɪzəbəl
inexperienced ˌɪnɪkˈspɪɹiənst
inhospitable ˌɪnhɑˈspɪtəbəl
insecure ˌɪnsəˈkjʊɹ
insidious ɪnˈsɪdiəs
insignificance ˌɪnsɪɡˈnɪfɪkəns
insignificant ˌɪnsɪɡˈnɪfɪkənt
instantaneous ˌɪnstənˈteɪniəs
intermediary ˌɪntɚˈmidiˌɛɹi
inventory ˈɪnvənˌtɔɹi
jingoism ˈdʒɪŋɡoʊˌɪzəm
labyrinthine ˌlæbɚˈɪnθən
laconic ləˈkɑnɪk
liberal ˈlɪbɚəl
liberally ˈlɪbɚəli
liberate ˈlɪbɚˌeɪt
liberation ˌlɪbɚˈeɪʃən
librarian laɪˈbɹɛɹiən
misconception ˌmɪskənˈsɛpʃən
misinterpret ˌmɪsɪnˈtɝpɹət
mythology mɪˈθɑlədʒi
nanotechnology ˌnænoʊtɛkˈnɑlədʒi
nonlinear nɑnˈlɪniɚ
nonrenewable ˌnɑnɹɪˈnuəbəl
obloquy ˈɑbləkwi
optimization ˌɑptəməˈzeɪʃən
ostracism ˈɑstɹəˌsɪzəm
ostracize ˈɑstɹəˌsaɪz
outdate ˌaʊtˈdeɪt
outdated ˌaʊtˈdeɪtɪd
outweigh ˌaʊtˈweɪ
overcome ˌoʊvɚˈkʌm
overhaul ˌoʊvɚˈhɔl
overlap ˌoʊvɚˈlæp
overlook ˌoʊvɚˈlʊk
override ˌoʊvɚˈɹaɪd
overrun ˌoʊvɚˈɹʌn
overseas ˌoʊvɚˈsiz
oversee ˌoʊvɚˈsi
overtake ˌoʊvɚˈteɪk
overthrow ˌoʊvɚˈθɹoʊ
overturn ˌoʊvɚˈtɝn
perfume ˈpɝˌfjum
persevere ˌpɝsəˈvɪɹ
personal ˈpɝsənəl
perspicacious ˌpɝspəˈkeɪʃəs
pertinent ˈpɝtənənt
polyglot ˈpɑliˌɡlɑt
potato pəˈteɪtoʊ
predominantly pɹɪˈdɑmənəntli
president ˈpɹɛzədənt
prevaricate pɹɪˈvɛɹəˌkeɪt
probably ˈpɹɑbəbli
proficient pɹəˈfɪʃənt
profligacy ˈpɹɑflɪɡəsi
progressively pɹəˈɡɹɛsɪvli
prohibition ˌpɹoʊhəˈbɪʃən
puerile ˈpjʊɹəl
pugnacious pəɡˈneɪʃəs
pusillanimous ˌpjusəˈlænəməs
radiance ˈɹeɪdiəns
radiant ˈɹeɪdiənt
rapacious ɹəˈpeɪʃəs
realism ˈɹiəˌlɪzəm
reality ɹiˈæləti
realization ˌɹiələˈzeɪʃən
reassess ˌɹiəˈsɛs
refugee ˌɹɛfjʊˈdʒi
replace ɹɪˈpleɪs
require ɹɪˈkwaɪɚ
resolutely ˈɹɛzəˌlutli
retort ɹɪˈtɔɹt
returnee ɹɪˌtɝˈni
review ɹɪˈvju
ribald ˈɹɪbəld
solely ˈsoʊlli
sometimes ˈsʌmˌtaɪmz
speedy ˈspidi
spiritual ˈspɪɹɪtʃuəl
staggering ˈstæɡɚɪŋ
statue ˈstætʃu
substantiate səbˈstænʃiˌeɪt
superfluous suˈpɝfluəs
superiority səˌpɪɹiˈɔɹəti
terminal ˈtɝmənəl
termination ˌtɝməˈneɪʃən
thankfulness ˈθæŋkfəlnəs
thirty ˈθɝti
tissue ˈtɪʃu
tomato təˈmeɪtoʊ
tomorrow təˈmɑɹoʊ
tornado tɔɹˈneɪdoʊ
torturous ˈtɔɹtʃɚəs
tourism ˈtʊɹɪzəm
translate ˈtɹænzˌleɪt
translator ˈtɹænzˌleɪtɚ
tuition tuˈɪʃən
uncooperative ˌʌnkoʊˈɑpɚətɪv
undermine ˌʌndɚˈmaɪn
undertake ˌʌndɚˈteɪk
undertaking ˈʌndɚˌteɪkɪŋ
underwater ˌʌndɚˈwɔtɚ
underweight ˌʌndɚˈweɪt
ungodly ʌnˈɡɑdli
unimaginative ˌʌnɪˈmædʒənətɪv
unite juˈnaɪt
unnerve ʌnˈnɝv
unorthodox ʌnˈɔɹθəˌdɑks
unprocessed ʌnˈpɹɑˌsɛst
unreal ʌnˈɹiəl
unresolved ˌʌnɹɪˈzɑlvd
untoward ˌʌntəˈwɔɹd
unusual ʌnˈjuʒuəl
unyielding ʌnˈjildɪŋ
upbraid ʌpˈbɹeɪd
uplift ʌpˈlɪft
upright ˈʌpˌɹaɪt
uprising ˈʌpˌɹaɪzɪŋ
uproar ˈʌpˌɹɔɹ
usurp juˈsɝp
vindicate ˈvɪndəˌkeɪt
vindication ˌvɪndəˈkeɪʃən
violate ˈvaɪəˌleɪt
violation ˌvaɪəˈleɪʃən
violin ˌvaɪəˈlɪn
vociferate voʊˈsɪfɚˌeɪt
wizened ˈwɪzənd
`)

// ほかの品詞の形・つづり注意の語
const FORMS = table(`
capriciously kəˈpɹɪʃəsli
catcher ˈkætʃɚ
cleanness ˈklinnəs
conscientiously ˌkɑnʃiˈɛnʃəsli
decimation ˌdɛsəˈmeɪʃən
deliciously dɪˈlɪʃəsli
deserter dɪˈzɝtɚ
destitution ˌdɛstəˈtuʃən
doer ˈduɚ
ensuing ɪnˈsuɪŋ
excellency ˈɛksələnsi
excoriation ɛkˌskɔɹiˈeɪʃən
extremism ɪkˈstɹimɪzəm
illicitly ɪˈlɪsɪtli
inconclusively ˌɪnkənˈklusɪvli
indecisiveness ˌɪndɪˈsaɪsɪvnəs
inhalation ˌɪnhəˈleɪʃən
intrigued ɪnˈtɹiɡd
judgmental ˌdʒʌdʒˈmɛntəl
liberalism ˈlɪbɚəˌlɪzəm
liberalize ˈlɪbɚəˌlaɪz
maliciously məˈlɪʃəsli
minutely maɪˈnutli
monetarily ˌmɑnəˈtɛɹəli
mortification ˌmɔɹtəfəˈkeɪʃən
nobly ˈnoʊbli
overeat ˌoʊvɚˈit
plaintively ˈpleɪntɪvli
presenter pɹɪˈzɛntɚ
privatize ˈpɹaɪvəˌtaɪz
quantifiable ˈkwɑntəˌfaɪəbəl
seasonality ˌsizəˈnæləti
sensationalize sɛnˈseɪʃənəˌlaɪz
serial ˈsɪɹiəl
servility sɝˈvɪləti
severance ˈsɛvɚəns
skier ˈskiɚ
solemnly ˈsɑləmli
solvency ˈsɑlvənsi
superbly suˈpɝbli
superficially ˌsupɚˈfɪʃəli
transformative tɹænsˈfɔɹmətɪv
treasonous ˈtɹizənəs
truncation tɹʌŋˈkeɪʃən
verbally ˈvɝbəli
wrestler ˈɹɛslɚ
`)

export const IPA_CORRECTIONS = { ...HEADWORDS, ...FORMS }

const V = 'aeiouæɑɔəɛɪʊʌɝɚ'
const WEAK_FIRST = new RegExp(`^/ˌ((?:ɪ|ɛ|i)[^${V}ˈˌ]*)(?=[ˈˌ])`)
const WEAK_LAST = new RegExp(`ˌ([^${V}ˈˌ]{1,2}i)/$`)

export function tidyIpa(ipa, word) {
  const key = word.toLowerCase()
  let out = ipa.replace(WEAK_FIRST, '/$1')
  if (key.endsWith('y')) out = out.replace(WEAK_LAST, '$1/')
  if (/^un(?!til|less)/.test(key)) {
    out = out.replace(/^\/əˈn/, '/ʌnˈ').replace(/^\/ənˈ/, '/ʌnˈ').replace(/^\/ən/, '/ˌʌn').replace(/^\/ˌʌnˈ/, '/ʌnˈ')
  }
  out = out.replace(/^\/ə(p|m)ˈ/, (whole, consonant) => (/^u[pm]/.test(key) ? `/ʌ${consonant}ˈ` : whole))
  if (/n[ts]i(on|ous|ary)/.test(key)) out = out.replace(/ntʃ(?=ən|əs|ɚi)/, 'nʃ')
  return out
}

export function ipaForWord(word, arpa) {
  const key = word.toLowerCase()
  return IPA_CORRECTIONS[key] ?? (arpa ? tidyIpa(arpaToIPA(arpa), key) : '')
}
