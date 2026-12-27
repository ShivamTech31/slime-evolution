// Story levels are sequential. Each row sets an action, a location on the
// local map, a visible subject, and an optional persistent consequence.
export const chapters = []
export const levels = []
let arc
function chapter(title, area, story, zone = 'forest') {
  arc = { title, area, story, zone, number: chapters.length + 1, start: levels.length + 1 }
  chapters.push(arc)
}
function step(title, verb, x, z, model = 'relic', effect = '', detail = '') {
  levels.push({ arc, title, verb, x, z, model, effect, detail })
  arc.end = levels.length
}
function fight(title, model, spell, x, z, count = 1, boss = false, spare = false) {
  step(title, spare ? 'Spare' : 'Absorb', x, z, model)
  Object.assign(levels.at(-1), { count, boss, spell, spare })
}
const meet = (title, x, z, effect = '', model = 'human') => step(title, 'Talk', x, z, model, effect)
const rune = (title, x, z, effect = '') => step(title, 'Decode', x, z, 'relic', effect)
const build = (i) =>
  step(
    ['Light the camp', 'Raise a cottage', 'Plant the farm', 'Build the forge', 'Raise the tower'][i],
    'Build',
    [-3.5, 6, -7, 7, -7.5][i],
    [8.5, 12, 14, 6.5, 5.8][i],
    'site',
    'build',
  )
chapter(
  'Rebirth',
  'Birth Cave',
  'जापान में हमले के बाद सातोरु की आख़िरी याद धुंधली पड़ गई। अब न आँखें हैं, न हाथ। चट्टान पर पानी की हर बूँद अपने नए शरीर में महसूस करो।',
  'cave',
)
step(
  'Awaken as a slime',
  'Awaken',
  0,
  10.4,
  'light',
  'birth',
  'सातोरु की यादों को थामो। अब Predator और Great Sage तुम्हारे साथ हैं।',
)
step('Leap across the trail', 'Jump', 0, 6.7, 'light')
chapter(
  'Instinct',
  'Birth Cave',
  'Great Sage ने गुफा में औषधीय पत्तियाँ खोजी हैं। उनकी बनावट समझकर घाव भरना सीखो। पानी का दबाव तुम्हारा पहला हथियार बनेगा।',
  'cave',
)
step('Hipokute herb', 'Absorb', -3.8, 2, 'plant', 'heal')
step('Brew a potion', 'Brew', 2.6, 6, 'light', 'potion')
step('Magic ore', 'Absorb', 4.4, -3, 'ore', 'ore')
step('Crystal vein', 'Absorb', -3.3, -5, 'relic', 'crystal')
step('Store spring water', 'Absorb', 2, 1, 'spring', 'water')
step('Water pressure', 'Dash', 0, -5, 'light')
chapter(
  'A name in the dark',
  'Storm Vault',
  'तीन सौ साल से एक आवाज़ इस क़ैद में गूँज रही है। वेल्डोरा तुम्हें बिना आँखों के देखना सिखाना चाहता है। उसकी मुहर समझो और दोस्ती का वचन दो।',
  'cave',
)
meet('Veldora', 0, -9, 'sense', 'dragon')
rune('Unlimited Imprisonment', -2.7, -9)
step(
  'Rimuru Tempest',
  'Pledge',
  0,
  -9,
  'dragon',
  'name',
  'हम दोनों का नाम टेम्पेस्ट होगा। मैं तुम्हें रिमुरू बुलाऊँगा। क्या तुम इस क़ैद को मेरे साथ ले चलोगे?',
)
step(
  'Shelter Veldora',
  'Absorb',
  0,
  -9,
  'dragon',
  'store',
  'ड्रैगन और उसकी पूरी मुहर को ज़िंदा अपने भीतर रखो। Great Sage इसे खोलने की खोज जारी रखेगी।',
)
chapter(
  'Predator',
  'Cavern Passage',
  'अब बाहर जाने का रास्ता खुला है। हर जीव को हराकर उसका क्रिस्टल सोखो। उसकी शक्ति तुरंत Magic में और उसका रूप Mimicry में मिलेगा।',
  'cave',
)
fight('Black Serpent', 'serpent', 'venom', 2, -13)
fight('Giant Bat', 'bat', 'sonic', -3, -15)
fight('Evil Centipede', 'centipede', 'paralyze', 3, -11)
fight('Black Spider', 'spider', 'thread', -2, -16)
fight('Armorsaurus', 'lizard', 'plate', 1, -20, 1, true)
step('Leave the cave', 'Travel', 0, -23, 'gate')
chapter(
  'The first pack',
  'Jura Forest',
  'एक घायल गोब्लिन की बात सुनो। भेड़ियों का झुंड गाँव की ओर बढ़ रहा है। मुखिया को हराकर बाकी झुंड को साथ रहने का मौका दो।',
)
meet('Goblin elder', 1, 7, '', 'goblin')
step('Treat the wounded', 'Heal', -2, 3, 'goblin', 'treat')
fight('Defend the village', 'dire', 'fang', 0, -1, 2)
fight('Direwolf chief', 'dire', 'blackbolt', 1, -9, 1, true)
step(
  'Accept the pack',
  'Pledge',
  -2,
  -4,
  'dire',
  'pack',
  'हारे हुए झुंड ने हथियार डाल दिए हैं। गाँव की रक्षा में उन्हें साथ लो।',
)
step('Name Ranga', 'Name', 0, 0, 'dire', 'Ranga')
step('Name Rigurd', 'Name', 2, 4, 'goblin', 'Rigurd')
step('Name Gobta', 'Name', -1, 7, 'goblin', 'Gobta')
step('Salvage timber', 'Gather', 3, 9, 'wood', 'wood')
step('Quarry stone', 'Gather', -2, 12, 'ore', 'stone')
step('Mark the village', 'Survey', 0, 10, 'site')
build(0)
chapter(
  'The smiths',
  'Dwargon',
  'गाँव को औज़ार और घर चाहिए। काइजिन को तलवारें बनाने के लिए धातु की ज़रूरत है। गुफा में इकट्ठा किया अयस्क काम आएगा।',
  'cave',
)
meet('Kaijin', -3, 5)
step('Smelt magic ore', 'Forge', 2, 1, 'ore', 'forge')
rune('Copy the blade', -2, -4)
meet('Recruit the smiths', 2, -8, 'Kaijin')
step('Gazel Dwargo', 'Treaty', 0, -14, 'human', 'Gazel')
chapter(
  'Last wish',
  'Jura Forest',
  'शिज़ु भी जापान से आई है। उसके भीतर का अग्नि तत्व नियंत्रण से बाहर है। पानी से इफ्रीट को रोको और फिर शिज़ु की अपनी इच्छा सुनो।',
)
build(1)
meet('Shizue Izawa', 1, 4)
fight('Ifrit', 'inferno', 'flame', 0, -6, 1, true)
step(
  'Shizu’s last wish',
  'Accept',
  -2,
  -3,
  'human',
  'human',
  'मैं चाहती हूँ कि मेरी यादें तुम्हारे साथ रहें। मेरे छात्रों का ख़याल रखना। मेरी अनुमति से मेरा रूप अपना लो।',
)
step('Take human form', 'Shift', -2, -3, 'light', 'shift')
chapter(
  'Six survivors',
  'Jura Forest',
  'ऑर्क सेना ने ओगर बस्ती उजाड़ दी है। इन छह बचे हुए साथियों का भरोसा जीतो। हर नाम में अपनी जादुई ऊर्जा बाँटो।',
)
for (const [i, name] of ['Benimaru', 'Shuna', 'Shion', 'Souei', 'Hakurou', 'Kurobe'].entries())
  step('Name ' + name, 'Name', i % 2 ? 3 : -3, 6 - i * 3, 'kijin', name)
build(2)
build(3)
chapter(
  'The hungry army',
  'Jura Frontier',
  'गबीरू और लिज़र्डमेन के साथ मोर्चा सँभालो। ऑर्क सेना की भूख उसके स्वामी से जुड़ी है। उसे रोकने के बाद बचे लोगों को शरण दो।',
)
meet('Gabiru', 0, 1, 'Gabiru', 'kijin')
fight('Orc vanguard', 'orc', 'armor', 0, -5, 3)
fight('Orc Disaster', 'orc', 'hunger', 0, -13, 1, true)
step('Shelter Geld', 'Pledge', 2, -7, 'orc', 'Geld')
chapter(
  'One nation',
  'Tempest',
  'गोब्लिन, भेड़िये, किजिन, ऑर्क और लिज़र्डमेन ने मिलकर एक नगर बनाया है। सीमा खोलने से पहले सुरक्षा और व्यापार के नियम तय करो।',
)
build(4)
step('Jura Federation', 'Found', 0, 9, 'site', 'nation')
step('Dwargon trade', 'Treaty', 3, 2, 'human', 'Dwargon')
chapter(
  'An unexpected guest',
  'Tempest',
  'मिलिम नावा को तुम्हारी शक्ति की ख़बर लगी है। उसे दुश्मन बनाने की ज़रूरत नहीं। जंगल से शहद लाकर उसका स्वागत करो।',
)
step('Wild honey', 'Gather', -3, -5, 'plant', 'honey')
step('Befriend Milim', 'Offer', 1, 2, 'human', 'Milim')
chapter(
  'The flying calamity',
  'Jura Frontier',
  'आसमान से कैरिब्डिस की परछाई बढ़ रही है। मिलिम की मदद से उसके कवच को तोड़ो। भीतर फँसे फ़ोबियो को बचाना है।',
)
fight('Sky swarm', 'bat', 'sonic', 0, -4, 3)
fight('Charybdis', 'drake', 'storm', 0, -12, 1, true, true)
step('Rescue Phobio', 'Rescue', 0, -12, 'human', 'Phobio')
chapter(
  'The spirit school',
  'Spirit Sanctum',
  'शिज़ु के छात्रों में बहुत ज़्यादा ऊर्जा है। रामिरिस के पास जाओ। हर आत्मा को सही क्रम में जोड़कर बच्चों की ऊर्जा स्थिर करो। क्लो के पास समय की एक अनोखी छाप मिलेगी।',
  'cave',
)
meet('Shizu’s students', 0, 6)
meet('Ramiris', 3, 0, 'Ramiris', 'fairy')
rune('Wind and earth', -2, -5)
rune('Water and fire', 2, -11)
step('Protect Chloe', 'Bind', 0, -16, 'fairy', 'spirit')
chapter(
  'A mistaken enemy',
  'Western Pass',
  'हिनाता को शिज़ु की मौत की गलत कहानी सुनाई गई है। उसका सामना करो और उसके घेरे से निकलने के लिए एक प्रतिरूप छोड़ो।',
)
fight('Hinata', 'knight', 'veil', 0, 2, 1, true, true)
step('Leave a decoy', 'Escape', -3, -6, 'light', 'decoy')
chapter(
  'A city silenced',
  'Tempest',
  'फ़ालमुथ ने टेम्पेस्ट पर जादुई घेरा डाल दिया है। शिऑन और कई साथी गिर चुके हैं। उनकी आत्माओं को यहीं रोके रखो।',
)
rune('Break the barrier', 2, 7, 'barrier')
fight('Falmuth guards', 'knight', 'plate', 0, 1, 3)
step('Gather lost souls', 'Bind', -2, 5, 'light', 'souls')
chapter(
  'Harvest Festival',
  'Western Pass',
  'साथियों को लौटाने के लिए नई शक्ति चाहिए। रोशनी को पानी की बूँदों में केंद्रित करो। सेना को हराकर अपनी अगली अवस्था जगाओ।',
)
step('Focus sunlight', 'Focus', 0, -1, 'relic', 'sun')
fight('Falmuth legion', 'knight', 'sun', 0, -9, 4)
step('Demon Slime', 'Awaken', 0, -12, 'light', 'awaken')
chapter(
  'Return to life',
  'Tempest',
  'Great Sage अब राफ़ाएल है। नई शक्ति से पुराने साथियों की आत्माएँ पहचानो और उन्हें वापस लाओ।',
)
rune('Raphael’s analysis', 0, 7)
step('Revive Shion', 'Revive', -2, 3, 'kijin', 'revive')
chapter(
  'The black envoy',
  'Tempest',
  'एक प्राचीन दानव तुम्हारी पुकार सुन रहा है। उसे नाम देकर अपने राष्ट्र का दूत बनाओ।',
)
step('Summon a demon', 'Summon', 2, -3, 'relic', 'summon')
step('Name Diablo', 'Name', 2, -3, 'demon', 'Diablo')
chapter(
  'A promise kept',
  'Storm Vault',
  'राफ़ाएल ने उस पहली मुहर की गुत्थी सुलझा ली है। अब अपने पुराने दोस्त को आज़ाद करके आत्माओं का पुल बनाओ।',
  'cave',
)
rune('Undo the prison', 0, -4, 'unlock')
step('Release Veldora', 'Release', 0, -9, 'dragon', 'release')
meet('Soul Corridor', 0, -9, 'Veldora')
chapter(
  'Walpurgis',
  'Obsidian Hall',
  'क्लेमैन की चाल का सबूत जुटाओ। सभा में उसे हराकर आठ शासकों के बीच अपनी जगह बनाओ।',
  'cave',
)
rune('Clayman’s plot', 2, -2)
fight('Clayman', 'demon', 'eclipse', 0, -11, 1, true)
step('Join Octagram', 'Pledge', -2, -15, 'site', 'octagram')
chapter(
  'A new crown',
  'Falmuth',
  'डियाब्लो के साथ पड़ोसी राज्य की व्यवस्था बदलो। योम के राज में व्यापार या संयुक्त सुरक्षा को प्राथमिकता दो।',
)
meet('Diablo’s plan', -3, 5, '', 'demon')
step('Crown Youm', 'Treaty', 0, -3, 'human', 'Youm')
chapter(
  'Truth and truce',
  'Western Pass',
  'हिनाता फिर सामने है। राफ़ाएल से उसके हमले समझो। सात षड्यंत्रकारियों का सच उजागर करके गलतफ़हमी दूर करो।',
)
fight('Hinata’s rematch', 'knight', 'barrier', 0, -10, 1, true, true)
rune('Seven Luminaries', 2, -5)
meet('Luminous Valentine', -2, 0)
step('Peace with Hinata', 'Treaty', 0, 5, 'knight', 'Hinata')
chapter(
  'Founding festival',
  'Tempest',
  'टेम्पेस्ट में राजाओं और व्यापारियों का स्वागत करो। प्रतियोगिता के विजेता को भूलभुलैया के उद्घाटन का सम्मान मिलेगा।',
)
step('Open the market', 'Trade', 0, 10, 'site', 'market')
fight('Tournament', 'kijin', 'spark', 0, -3, 2, false, true)
meet('Plan the labyrinth', 2, 1, '', 'fairy')
chapter(
  'The hundred gates',
  'Labyrinth',
  'रामिरिस और वेल्डोरा ने सौ मंज़िलों की परीक्षा बनाई है। हर दसवीं पर रक्षक है। लाल जालों से बचो। वापसी का कंगन तुम्हारी मंज़िल सुरक्षित रखेगा।',
  'cave',
)
const floors = [
  ['Thicket', 'dire', 'fang'],
  ['Venom', 'serpent', 'venom'],
  ['Embers', 'inferno', 'flame'],
  ['Frost', 'icewolf', 'ice'],
  ['Shade', 'shadow', 'shadow'],
  ['Basalt', 'golem', 'armor'],
  ['Gale', 'bat', 'sonic'],
  ['Abyss', 'demon', 'eclipse'],
  ['Thunder', 'lizard', 'blackbolt'],
  ['Sanctum', 'knight', 'barrier'],
]
export function floor(n) {
  const [theme, model, spell] = floors[Math.floor((n - 1) / 10) % 10]
  const boss = n % 10 === 0,
    final = n % 100 === 0
  return {
    arc: chapters[23],
    floor: n,
    title: final ? 'Veldora' : theme + (boss ? ' guardian' : ' trial'),
    x: Math.sin(n * 4) * 2.8,
    z: 2 - ((n * 7) % 15),
    verb: 'Claim',
    model: final ? 'dragon' : model,
    spell,
    count: boss ? 1 : (n % 3) + 1,
    boss,
    spare: true,
    theme,
  }
}
for (let n = 1; n <= 100; n++) levels.push(floor(n))
arc.end = levels.length
chapter(
  'The Western Council',
  'Ancient Ruins',
  'ग्रैनबेल और मारियाबेल ने व्यापार की राह में जाल बिछाया है। प्राचीन खंडहरों में लालच की मुहर का सुराग ढूँढो।',
  'cave',
)
meet('Council testimony', 2, 3)
rune('Rosso records', -2, -4)
fight('Mariabell', 'human', 'drain', 0, -12, 1, true, true)
chapter(
  'The chaos dragon',
  'Ancient Ruins',
  'मिलिम के पुराने साथी के भीतर अब भी एक आत्मा है। उसके शरीर को काबू में करके वह आत्मा अलग करो।',
  'cave',
)
fight('Chaos Dragon', 'dragon', 'nature', 0, -6, 1, true, true)
rune('Separate the soul', 0, -6)
step('Return the soul', 'Release', -2, 0, 'fairy', 'soul')
chapter(
  'Primordials',
  'Tempest',
  'डियाब्लो तीन दूत लाया है। उन्हें नाम देकर नगर की सुरक्षा, न्याय और कूटनीति की ज़िम्मेदारी बाँटो।',
)
for (const [i, name] of ['Testarossa', 'Ultima', 'Carrera'].entries())
  step('Name ' + name, 'Name', i * 3 - 3, 5 - i * 4, 'demon', name)
chapter(
  'Time remembered',
  'Time Rift',
  'क्लो की स्मृतियों में हिनाता और क्रोनोआ की आवाज़ें उलझी हैं। वेल्डोरा की पुरानी क़ैद के निशान फिर से पहचानो।',
  'cave',
)
rune('Chloe’s memory', -2, 6)
rune('Hinata’s soul', 2, -2)
rune('The first seal', 0, -9)
chapter(
  'Hero awakening',
  'Time Rift',
  'राफ़ाएल की मदद से क्रोनोआ को स्थिर करो। क्लो और हिनाता को उनके समय में लौटाओ। टेम्पेस्ट में तुम्हारे साथी तुम्हारी राह देख रहे हैं।',
  'cave',
)
fight('Chronoa', 'knight', 'rift', 0, -15, 1, true, true)
rune('Unravel time', 2, -10)
step('Save Chloe and Hinata', 'Rescue', 0, -5, 'human', 'finish')
