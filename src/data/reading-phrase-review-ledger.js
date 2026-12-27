// 人手で本文を読んだ範囲と、機械的に生成できる状態を分離する台帳。
// passage/guide の原文が1字でも変わった場合、または文が追加された場合は、
// 台帳を明示的に更新するまで review-needed へ戻す。

import { READING_FOCUS_ROLE_REVIEW_FINGERPRINTS } from './reading-focus-role-review-fingerprints.js'

export function reviewSourceFingerprint(value = '') {
  let hash = 2166136261
  for (const char of `${value}`.normalize('NFKC')) {
    hash ^= char.codePointAt(0)
    hash = Math.imul(hash, 16777619)
  }
  return (hash >>> 0).toString(16).padStart(8, '0')
}

export function reviewedPhraseFingerprint(phrases = []) {
  const payload = phrases.map((phrase) => ({
    en: phrase.en,
    role: phrase.role,
    ja: phrase.ja,
    displayEn: phrase.displayEn ?? phrase.en,
    spokenEn: phrase.spokenEn ?? phrase.en,
    explanation: phrase.explanation ?? phrase.grammarNote ?? phrase.note ?? '',
  }))
  return reviewSourceFingerprint(JSON.stringify(payload))
}

export function reviewedBlockFingerprint(blocks = []) {
  const payload = blocks.map((block) => ({
    id: block.id,
    en: block.en,
    label: block.label,
    kind: block.kind,
    role: block.role,
    note: block.note,
    translationGuide: block.translationGuide,
    phraseIds: block.phrasePairs.map((phrase) => phrase.id),
  }))
  return reviewSourceFingerprint(JSON.stringify(payload))
}

const reviewedPassage = (passageId, sourceFingerprint, phraseFingerprints) =>
  Object.freeze({
    passageId,
    sentenceCount: phraseFingerprints.length,
    sourceFingerprint,
    phraseFingerprints: Object.freeze(phraseFingerprints),
  })

// passageId＋文番号が全567文の安定ID。sourceFingerprint は、その順序と原文を
// まとめて固定する。実出力から監査時に生成せず、本文読了時点の値を記録する。
export const READING_MANUAL_REVIEW_CORPUS = Object.freeze([
  reviewedPassage('p_5_lost_notebook', '6f1e947f', ['ffffd35c', 'd846133c', '199393cd', 'e45bb49a', 'd0d61839', '89a720c2', 'a91f22be', '19eca780', 'ce6ae5dc']),
  reviewedPassage('p_4_library_event', 'b314a14f', ['0a0f1217', '89f2999f', '2db54df2', 'c6245d29', 'c1daec34', '2796088c', 'cbab0e08', 'f4e69e10', 'b9c4fd80', '45544b0f', '9c183cff', '2cb0fe78', '61ce192c']),
  reviewedPassage('p_3_school_garden', '30f53803', ['4fc62807', 'cfc59a12', '99bf5fc0', 'de6667ae', '71b04a94', 'a952ac48', '46669c3d', '06bb78f6', 'fdfd5b3a', '391d5267', '4b38481c', '33f5aa8f', '1ebd3dd3', '97b8eeb9', '84315e79', '84fea83a', '08474e9c', '63576668']),
  reviewedPassage('p_pre2_museum_volunteers', '6f4d22a8', ['f5124d34', '1538e6bd', '913492e9', '113129b3', '52196d7e', '0da12600', 'b9cc80ca', '078d860e', 'aa608bb6', 'efde4b4e', 'a8b67fdb', 'e6e97e3e', '2e012c85', '6fa36697', 'e60b05f5', '44272138', 'd4748113', 'c2a9f7f4', '533471a9']),
  reviewedPassage('p_pre2plus_repair_cafes', '8c2ab1b7', ['eaf1f195', '8cf0cb56', 'a64d9290', '194f8baa', 'bc90222e', '4dd0d01a', '7bc8b74d', 'fa291157', 'e3fed390', '77cbbc87', '18463b02', '71269846', '991ff924', 'fe5890a9', '4759e8fa', '13c8be36', 'a29af2bb', '1c34cabb', 'f4f0bdd3', '865a126a', '135b5dfc', 'e5913a42', '26069f22']),
  reviewedPassage('p_2_quiet_technology', 'a83ce6bb', ['e9593ca7', 'eed39837', '1baf8ab4', '2f84387f', 'f1f660c5', '4aeb9bb9', '466d1c59', '89afcf19', 'c7552db4', '2330bbd2', 'd9ca7968', '67aecdc2', 'b3113cbc', '8dc820f1', '1d492728', 'fc8ea965', 'c82afea5', '9f8366ed', '3dfcfdcb', '86e3b6b6', '1c8e2b13', '54caeb45']),
  reviewedPassage('p_pre1_resilient_cities', 'af32d9ab', ['9ab4b1b4', '7e3e998b', '086076c5', '7d68e553', '8c485f44', 'a96f930f', '4aef0508', '946160b2', '61136649', 'fded1a81', 'c5eb7fcb', 'c0dc4465', 'aa2d214e', 'e3febf77', '54401c92', '7eecae90', '7f8eeade', 'c5c1d5ec', '8b442e62', '94ffc451', '15e685a3', 'd32c276f', '15f01588', '816e2348', '4b476eb5', '1477aba6', 'c1cd72dd', '475b554c', '31ec8417', '293fccc8']),
  reviewedPassage('p_1_collective_memory', 'b3d01518', ['93967815', '9b5aa1bf', '421803f9', '35bbd59c', '098a529c', 'fdbffaa9', '76e33f40', '478fb382', '40962d0e', '7e6ab69f', 'b3822850', '435cda59', '9d5827fb', '582f0c42', '6c754bc8', 'ef1f9493', 'c3a3fb72', '392b3007', '2b7a9dcc', 'd735d59d', 'aaf9e207', '509b31e3', '5745b702', 'd0de0405', '91845694', '78020ff9', '809af77c', 'c0f3d36b', '1ef47eab', 'cee7b465', 'fdb6d32a', '895291e7', 'bd2ac4f5', '83560866', '21eb5dd7', '6a0df155', '33f260da', '0e356959', '1ff0cdf8', 'c9280125', 'e8c6bdee', 'f58aee30', 'f5e91a82', '866972aa', '96d70d97', '059eb1c5']),
  reviewedPassage('p_5_school_open_day', '4e83ee4b', ['a38cd912', 'fdb701b0', '383eb659', 'e9994dcf', '02f78543', '9bdd75b8', 'a1b7b410', '602fe6b4', '90b98b69', '3e153037']),
  reviewedPassage('p_4_bicycle_safety', 'a72726c1', ['ca6cc7a6', 'b90a0014', '521dcff2', '61a28ad5', 'fc8f6968', '57bd168a', '61462b13', '30d7c6a6', '26e468b9', '2d74e15b', '5b85073a', '4f583554', '6404f766']),
  reviewedPassage('p_3_lunch_food_waste', '15dd5fe2', ['27f48e7f', '702714a3', 'e35bbdd6', '958df0bc', '5a03c743', 'e400c2e6', '6b716dfc', 'ee2f44b0', '4ab23199', '546cde9b', '03ba80b9', '4970a8b4', '588223a7', 'd9eb69c7', 'a24ce964', 'b3bca0d6', '68c6d944']),
  reviewedPassage('p_pre2_later_school_start', '41942a94', ['94e00632', '2e25f35e', '890df80d', '1ecc1a89', '04358cbc', '03c2d424', '7e9545b6', 'adb57504', 'dbf4ef75', '84d04b18', '99784591', 'd3c43c30', 'fb083e75', '5be76bf1', '30571896', 'b889083f', 'd4400bb0', 'cec8017a', '1653366e', '420054d4']),
  reviewedPassage('p_pre2plus_city_bird_count', '513ba757', ['d407675a', '6f35c816', '40da3020', '016d1bfd', 'ba8bcff7', '007a0c54', '202382fe', '575870de', '32890dbb', '45e8216c', '576b48a8', 'ebe083d7', '2506bd97', '466a47e2', 'b5c1df7c', 'ce91b047', '9154fec7', 'edb2a500', 'dfb2d599', '05ed84b2', '352b140b', '329eea1c']),
  reviewedPassage('p_2_online_health_claims', '7c4083f6', ['53873212', '5ee6306e', '743334ef', 'c0753d66', '6552d1a2', '39173941', 'b7b6a5ca', 'f92bdf9e', '802653cd', 'c2852b8c', 'cea4b0ff', 'fb87d3f8', 'b8e03c5b', '546bf5e9', '3b90d4fa', '7c7f212c', '52428442', '0318b04c', '6c6adbc2', '53a2ce56', '148c0854', '342a0a41', '34a7db1b', '13346d65']),
  reviewedPassage('p_pre1_cashless_inclusion', 'a928e4ab', ['5dd9cdb3', 'dcff966b', 'a2b4de61', 'e858281c', '6c4501d4', '1d97367b', '71fb69cf', '0808c527', '1a77f019', '9a1c43fb', 'ee607d61', 'c36d36e3', '593d5485', 'df8c925e', 'ee2ea9d2', 'd0541b61', '41821e96', 'e5a422af', '158c688c', '86cd21c5', 'd6efa9ce', 'e9b72cce', '75572ac7', 'fe799530', '4a717a06', 'a3a907b9', 'c6918b7c', 'f574bb1c', '5b1b4eb8']),
  reviewedPassage('p_1_metric_fixation', '2d7c09c4', ['3a6de927', '2df6ad58', 'b627aba6', '4c5f97bf', '0e098fe0', '5b0fd49e', 'abb9e9f2', '9942d692', 'a671b02a', 'd52f2b8d', '8de90655', '68fab71c', 'ae01269a', '1f22ff4d', 'b7a4af47', 'ed1c4b24', 'bbc45bb0', '64dcf60a', '9ad1ec05', 'e9d99ecf', '502b8cc2', '171f4a7c', '99ca655e', '9054233c', '5f3da7a5', '1d18e850', '3b665ef8', '59b8174b', '6ddcad23', '54e175fd', '97e0aa63', '41c9cb55', '703f3180', 'd7dd1e7c', '3cfa3dc2', '1501308a', 'a1f34623', '8898cdd2', '7db3186d', 'da46bcd6', '791f8437', 'e41bf836', 'df44eb5d', '49ba75f9', '4a5ee950', 'b633d153', '88584ccc', '6c9f01eb']),
  reviewedPassage('p_5_weather_field_trip', 'e80837a4', ['710a0610', '7f0e03fa', '08093da1', '23942a26', 'b83447f2', '45e683bd', 'b1d6e298', '48c7d045', '5db3dd6b', '30ee0308']),
  reviewedPassage('p_4_emergency_map', '1983426c', ['c7fc0c4a', '5b104fba', 'c73b42be', '898a828e', '9b0afe97', '5cfa95e7', '485c4dc0', 'e2f80106', 'ef063c3c', 'a162fbb7', 'f6a3ad69', 'f428bfa7', '0ad8bf1e', 'd19f1816']),
  reviewedPassage('p_3_multilingual_town_guide', '1acdeae5', ['8ee3da2f', '3a5331e5', 'ddffb742', '668a769f', '49bacca7', 'f5cac8a6', 'f143aa06', 'aceed263', 'e52d8087', '0fc738fa', 'a7266eb1', '2b2cdcf7', '1cd5372b', 'd90b34da', 'bc0eb26c', 'ba83d700', '531c105d', '46c651ca', '20fe2126', 'cc816eb1', '9f5198e2']),
  reviewedPassage('p_pre2_phone_free_focus', 'e85c4441', ['3084f7c7', '58cf7249', '3485cd77', '94bafe8c', '2c331662', '74148810', 'c6671a2d', 'd3fc20a8', 'dca4b092', '17a912db', 'dbb81107', 'fc2d2185', '851efba8', '4545f08e', 'b202433e', 'f162b793', '52ee3200', 'a640106f', '7ea18a0f', '036bf870', 'c3a0932f', 'ddc92285', '77c27056', 'fe98a553']),
  reviewedPassage('p_pre2plus_clothing_second_life', '561cac70', ['86421bda', '83f1b7ee', '314ef296', 'ce1ddeaa', '45cec187', 'fd1e02ef', '2483d718', '317d1f4e', 'ade9b273', 'c3a05d72', 'ed8eee7c', '23698cf0', '779a9072', 'a03e5296', 'd9191b31', 'f18c41fd', 'cbcf26d5', 'f78236b9', 'de534964', '7bb76d35', '9f25eae0', '62901107', 'cf09f5ae', '1484e977', 'cca9fdea', 'a0660163']),
  reviewedPassage('p_2_vertical_farming', '49347aed', ['121b03b8', '9b2fcada', 'f9f6324f', '09d3cb64', '29c1cd78', 'd3c7d479', '69fb2c53', '50a99477', 'bbbd76d4', 'b406f6ba', 'e609af80', 'a1744e25', 'b6724855', '28eb7517', '4f66ba8e', '9aceb56a', 'ced82845', '64769c9a', 'bdfaf40f', '1e0a62ca', '50598878', '43e257ca', 'c20b907b', '091c6ee8', '2feb99b0', '64861fee']),
  reviewedPassage('p_pre1_dark_sky_policy', '5da95ae0', ['f656f442', 'a6b95ba1', '29e289df', '335d8d23', 'e01fd9bc', '1ea1d6fc', 'f4ef9d51', '4b6f3d70', 'eadce7ca', '3a33b0bc', '407626f5', '43ba6398', 'f86d50a4', 'b33b39a4', '8637b27b', 'cde7f248', '9ca4e086', '0f94d13b', 'c8fd4533', '3f866333', 'f64c47d6', '90427654', '2f78aee4', '7fbffd98', '1dfe9fd5', 'b80be584', 'e05bf710', '33e0b2bd', '752fbef8', 'a5844e9a', '9c6a4edf', 'b298e087', 'afb00cb3', '56b9bd5d', '206d1cba']),
  reviewedPassage('p_1_choice_architecture', '34f30dad', ['309bbafd', 'e45011a2', '19f6f720', 'fd0dc320', '2c131413', '6d57edff', '3885fa6e', 'b4e5c6ae', '9ba7614c', 'af03fd83', 'ebc82191', '9c2bfc28', 'f05102f1', 'bcab2c81', 'bcc1db58', '682d7b37', '932145b3', '90eb4aaf', '3a2da142', '18b740ef', '120b9176', 'c6ed2788', '782f4495', 'bb502a52', 'f7897d5b', '56659b25', 'd8092c37', 'fc8a9cc4', 'b0e3b165', '167347cd', '68a7bfa1', '7c49d714', '4205c9d6', '507fccee', '10d053bb', 'a4f4bfe1', '43bb9223', '1197b487', 'aac5cb4e', 'd0644b8b', '0988532f', '34de3741', '45bccd81', '782aae18', '9a757f61', 'e078ee92', '01ea6e8d', '02c875f5']),
  reviewedPassage('p_5_hot_summer_school', '6680194f', ['60b15bce', '93ec0d63', '6ae1587d', '3c9fb273', '5cd37565', 'd4fc8980', '4a183572', '6ca373ad', 'fd8ed364', '98821fb1']),
  reviewedPassage('p_4_school_solar_roof', 'b18fa826', ['7609ba62', '8a40b7a2', '33aef1e6', '1e3a244f', '4b04644d', 'f09a647d', '82a93ec2', '63c6569b', '4b3c1516', 'ed66189a', '0a12e8a5', '762e22b8', 'a7b7f610', '6e033a39', '24564499']),
  reviewedPassage('p_3_ai_class_rules', '3df3ad93', ['4a9fe2d5', '5f44bdba', 'dbd96bd3', '9b07a326', 'ee36ef26', 'd7796ad6', 'bfc20784', 'fd6199f6', 'd7cb2829', 'd5d0c57b', 'c2ffc069', '1ccaf8a8', '821d271a', '60ffacd4', 'e6c1eb12', '7e02c3a8', 'c839d238', 'c77d4353', '35378c2d', 'a443c195', 'b27544cb', '77c8c3ed', 'fe1e8c80', '1e1dc680', '2e97a452']),
  reviewedPassage('p_pre2_crowded_town_tourism', 'e10db007', ['c518aa1a', 'b2bbd97b', '6c4673c1', 'a8f98065', '2c3bda19', 'e1dc36b1', 'd5cb948b', '0bcba9aa', 'ea58adbe', 'e7a7a215', '4cc0ccbd', 'f76c4d74', '0032a6a0', 'd278816e', '7f777e01', 'db639060', 'b1f563d7', '804cb1d5', '8f597906', 'bd8fd0d6', '9d605a7a', '631d9539', '59a2b932', '16159b31']),
  reviewedPassage('p_pre2plus_rural_bus_future', '34619975', ['39d17404', '17962e77', 'ccf21418', '6b63a222', '0ac9e897', '1473b68c', 'bd1957b4', 'b83ca440', 'f7df3e77', 'f7c2878a', 'c49811c5', '23ac2c5c', '994c85c0', '449cd36f', '012191fd', 'b8544b26', '062df0b1', '779877f8', '394fede6', '44334903', '44a958d5', 'bf7d4955', 'a0b778c1', 'fce94056', 'bea94046']),
  reviewedPassage('p_2_space_debris', '46a07576', ['2a76b34a', '460ea25f', '8ee474f2', '2bd6f5e0', 'fe31a6e5', 'a4c4cbc1', 'b2a98186', '1bddc33f', '25de5e9c', '1e2d3749', '9fda0510', 'fb165192', '68947271', 'b3495e4c', 'a5d15fcd', 'ec8704a3', 'eb0b588e', 'f96ce241', 'f1860ac5', '6a16a3b6', 'ff986f7e', '375518a3', 'b62901c3', '47fc70bf', '8f8b6ba1', '7faef47c', '657e92e6', 'b7d4c85a', '8659cbae', '6d757c53']),
  reviewedPassage('p_pre1_ai_and_work', 'b32bb60d', ['501159fe', 'f349fa0d', '57850043', 'db1ccde6', '3fad84a7', '887d0d6f', '428542df', '67a2119b', '0906e203', '05230718', 'cb65a076', '6c59b190', '7e6a4df8', 'e64fd487', 'fdf37dfd', '068d247e', '62f0519e', '7e8dcc4b', '9d529628', '60a08ba7', 'a29c0eac', 'e8113718', '59a85e69', 'bc90fb6c', '8ccb4b39', '9a095a8e', '07fb16e4', '80dcbf26', '1c7276f7', 'b600acc7', 'ef1205a6', '0e49496b', '250f5eff', 'f6e92998', 'e6845d6d', '332176dc', 'a79b21e8', '737a27cf', '73e0cbdd', '77ee046f', '3ec23419', '178bc504']),
  reviewedPassage('p_1_synthetic_media_trust', '37a79c46', ['92a3bec1', '6a7aa7a7', '8534ee77', '407c9200', '8523d1e4', '7af2ecbb', 'd7095fc0', '83048fed', '365d2b63', '6f3f4deb', '7262598b', 'cdd483e9', '18d4374d', '19baed89', '07234e79', 'b111d840', '710008c6', '2a3a0c54', 'a129d147', '7edcab9b', 'f3838d16', '84bdb9c9', '841f16aa', '0c85c16a', '4c7af13f', 'b8699277', '54c0c657', 'c55edfd6', '9c1ae995', '3a4bc76d', '0101eeb0', '5f0563ed', '07e1d4d8', 'eca4899e', '7784c544', 'f0f89556', 'f3952372', '2ad3efb6', 'f81cdb51', '1d796cad', 'cd262e7f', '8c5e5bd6', '978b125d', '7d3e865a', '3e9261a3', '3e808d76', 'a856c7c1', '9cf3468c', '000826f0', '62798bb8', '9e817b56', '69fe0253', '1f863937', 'c40ebe57', '38aad81b', 'ddbe88d3']),
  reviewedPassage('p_pre2_pond_comeback', '8ff0aafc', ['8837be96', 'a0f7c1f2', '01fdfb13', '6f804eeb', '4292fcd6', '3663f989', '154c410e', '6b2c6a0c', 'aa07fa02', '36c11800', 'dc99d0fb', 'b90bd9cc', 'a300d38a', '0a6ea3b3', '088a9aaf', '4de7c433', 'a4bf76d7', '5544e076', '11f98897', '7ceef6db', '6f219569', '7452ec0f', '6d288614', '101a05c9', '5ff5516f']),
  reviewedPassage('p_pre2_morning_market', '004bf0cb', ['34386b3f', '9016f4e0', 'daa69ab1', '2b3e4a76', 'e7c32f5b', 'd433f9c7', '62904b17', 'b67bb979', 'e0c304a1', 'fe9cbcab', '3424b365', 'c6180e27', 'a9cf79f9', 'f4a053b3', '15efe081', '8269a75b', 'af6a68f1', 'd2e41a53', '25ee6bf6', 'f75e2bed', '43377cb5', 'a351a1db', 'd084c841', 'bc83d337', 'ba9572b0', '24ef2440', 'a18d0fcb', '3a141083', '11dc2c23']),
  reviewedPassage('p_2_injury_free_practice', '41fbabc2', ['c0634d99', 'a4928aa5', '4dd29d10', '7cbf0eeb', '79196467', '1c7fa95e', 'd2cbf3fd', '4825ac97', '7935e63d', '0e7b540f', 'ce8b8479', '00903d5b', '4ddf5fce', '581e565a', '5b589d34', '923f69bb', '1e22d759', 'af277b3b', 'e305b24b', '7e49c6ab', '8781628e', '7aea1475', '78aba72f', 'f143b5a4', '51109f1d', '38991bc2', '1006612b', 'cecfee96', 'a08d4ce9', '357ed0b5', 'd44f2a96', '63015632', '1b9058e0', '80830c2d', 'c528ad45', 'e3d89217']),
  reviewedPassage('p_2_factory_museum', '29038822', ['1c5fd0d5', 'afff3b60', 'c665030c', 'b89b0f0a', '6f6608b2', '119633c2', '01a702ae', 'e17b5475', '3d00a212', '25b8859e', '228514d6', '32e4ee56', '9033c046', 'eaa56bdd', '25f5d567', '8da618e2', '0129908f', '6a4facd0', '54fb7e5a', '21399d86', '766c0701', '4856eb9a', 'f5a024af', '32334886', '63a90b46', '1ba198c7', 'c186cc4f', '00ec6ce2', 'b38c3f94', '84957799', '6e570c55', '3c099ef4', '80b3ff4f', '59847d10', 'a115a1ae', '0061de31', '7eee4635']),
  reviewedPassage('p_pre2_school_radio', 'ef04d1de', ['9d99ef99', '66e50e48', '9096b87c', '84f67d7a', '4119d0f8', 'b5b81f70', 'ec701b3d', '4bd78afc', 'f6803c0d', '7f0aec56', '6f621cbd', '430d2985', 'd5001cef', 'a80ea639', '11578e0f', 'd752285d', 'a97b084f', '8117b1a6', '66c21d80', '438ddc94', '8437333b', 'c311b5a4', '757f8029', 'bd91f752', '8e1d68cb', '501e4461', 'da5012af', '4f69d487', '3edbd19f', '921bb554', '3cca3239']),
  reviewedPassage('p_2_disaster_translators', 'ee700cfa', ['2fe232be', '37a2b1f9', 'ab2cfd95', '42c4884c', '90e07598', '04d91a41', '91b9ce2f', 'f3680954', 'a32ae88d', 'b0bce347', 'a5ea806e', '371bfe48', 'cb8456e9', 'ddedc608', '78b98af4', '0645a718', '503b9332', '9e9e5000', 'e7c63d48', 'ee3429f5', '4c1c3ea8', 'ba51e7df', '20206ca7', 'eff01c69', '3738020c', 'd8c42a27', '2d507971', 'f5b188ea', '2a368c12', 'd4e70e4b', '7953757d', '62c104d0', 'ce3db8de', 'd6d637bb', '1f59626f', '172802ef', '2f13cae6', 'fd2d0e26']),
  reviewedPassage('p_pre2_green_umbrella', 'b9315155', ['3d54f625', '778e1ce0', '3d3262f8', '43e0ec57', '8e9b035d', 'e17af150', '04b5d335', 'a43512aa', '8e47e3cb', '9781d623', '7575f1b7', '59ebfcef', '503f7dfb', '9afdcf3f', 'c205d595', 'd83adc9f', '33025f62', '30844948', '2d21774b', '441ea9d2', '6997f1ef', 'e5dc58a3', '2038828d', 'e81a1777', '5f2ef5fc', 'a3a9d4ad', '72ead7af', '1a859229']),
  reviewedPassage('p_2_river_day_messages', 'eba95039', ['4ce8626d', 'd1e2e7a1', '281a081b', 'baba8e2c', '85ab2e6a', '3f7570e7', 'bd9644a1', '473e1365', 'a33aca7a', '81ad3079', 'c424123d', '8db40a60', '64a222a1', 'e8ddf1c7', '7b16ab70', '08adbe99', '669a30c5', 'f12b50ff', '8d52b572', 'c22b0aed', '4de38802', '30f19e4e', '5d8cc1fa', '9fd524b3', '1d56846f', 'c3adaddf', 'c05c8fb8', '16c2d526']),
  reviewedPassage('p_pre2plus_library_draft', '510868d6', ['19786eb1', '8f55b5ea', '92738802', 'dede99a0', 'e6303297', '9fb62f68', '69fe3354', '7af40d0c', '838dd7e3', '8be38b9a', 'd178bd87', 'ba0c9e29', 'b2a88240', 'ff50717f', '2c4edc56', '81ca0899', '3860d819', '36e24f2a', '17aae371', 'bc07a560', '8c1d319b', '47b5c728', '3c690330', 'd2777dc8', 'ef70d5d5', 'cc94c992']),
  reviewedPassage('p_pre2plus_homework_views', 'e783f39a', ['4cd999ad', '4219bcf1', 'bb35d731', 'fe1be06e', 'a7f0deb3', '0387fdc9', '0d7701d4', '457be3a6', '1ecd1b07', '621c07d2', 'f12e5429', '6b3057e4', 'a2c0373a', 'a6a53825', '215d1a76', 'e5a7d040', 'bd7b0a4b', 'cffdb012', '1c49415b', 'e5b1b18e', 'af751859', '24e602d5', '4e589ff1', 'e4fb235f', 'ff32a198', '3b7ea317', '448df3ef']),
])

// 投影後の全文法ブロックを、文ごとに独立して固定する。
// フレーズ列が同じでも、block境界・label・kind・role・note・translationGuide・
// 収容するphrase ID列のいずれかが変われば、その文はreview-neededへ戻る。
export const READING_MANUAL_BLOCK_FINGERPRINTS = Object.freeze({
  p_5_lost_notebook: Object.freeze(['cb02e4a1', '2a778a6a', 'be2a8d7b', '0339c2df', '0936f7b4', '4a12fa77', 'd8d7fbd6', '325d45fb', '89ae8946']),
  p_4_library_event: Object.freeze(['261ad68a', 'a88e5640', '38bc1f60', 'e84c602e', '21c12d1a', '90be93eb', '688537a2', '50e1c82f', '181763f7', 'b0b2a80b', '55054de1', '64225e4f', '4c99f19e']),
  p_3_school_garden: Object.freeze(['c6a84bd6', '1bf87b74', '0e59dce8', 'e0af38c1', '00d82025', 'a3055457', '63944884', 'f3ac1a04', '123ab4fa', '8dbb6400', '38381697', '8c2d14bf', 'bdc68207', '710ed402', '798346ff', 'b6972131', 'd1889b6b', 'f571ec73']),
  p_pre2_museum_volunteers: Object.freeze(['6667e27b', '407f589f', 'd93c8c9c', '3ba281fa', '48cf9fff', '54ad136b', '1c8ababd', '2eec7353', '3082325a', '3e432270', '613f6539', '94e6ab96', '857656e8', '9d3e4795', 'f7eb1d84', '70e36685', '21e0b37e', '1172749c', 'a779915f']),
  p_pre2plus_repair_cafes: Object.freeze(['db2bd578', '6c14afe8', '8981ed5b', '687d8dc5', '12f552a9', '2fefb4e7', 'f5c3d613', '7935b358', '381b6fac', '1060bf1b', '88fe33aa', '94b34e82', '6b21cbc0', '12398738', 'c0d4ffe9', 'a6e64724', 'c717b2ac', '40ff88c1', 'f0451ccf', '1791a2fd', '9c80417c', '48b68d1d', 'b5552abf']),
  p_2_quiet_technology: Object.freeze(['0afce33e', '2ec4a638', 'b0e94099', 'edc24e26', '3aedbd58', 'f6c03d4a', '9eeec9d1', '3aaebdfc', 'a80da105', '4ec3ef32', 'a22da807', '0cf4eddf', 'd941ea42', 'dbac41f7', 'a654e9dd', '377413d5', '1579603f', '4cfb6692', '278b955d', 'e3a66e7c', 'bd31f2c6', '80a0311d']),
  p_pre1_resilient_cities: Object.freeze(['ed519bb1', 'b25bc2f0', 'f158ac26', 'd90d6dcb', '87aefc2c', '633af1f0', '919b414e', '4f43538e', '22d76a77', 'e3e73024', 'e233d9c8', 'd69a0bee', '7c556878', '850f1432', '82d73e76', '5c0aa2eb', '80fdadf8', '95bd9799', 'ae37b19f', 'fa8b2bd0', '12a9b618', 'f8a38496', 'fd39d77e', '8c46bfdf', '5443a4a4', '2011a65d', 'f9eb84d1', 'fa181a85', '8ee8cdef', 'e531a27e']),
  p_1_collective_memory: Object.freeze(['953c2280', 'bc577ee4', 'cbe87eff', '13ee4a91', 'e866475b', '27554351', 'dab50f69', '3be233d3', '25a2a424', '7c41cec8', '4986125c', '4a2e3b38', '4e155c8b', '5b9089be', '92f3a34b', '69741787', 'c932468c', '91670d9c', '6a486ba7', 'e17eddd7', '35104a18', 'ebd39ecb', 'e6b3be7d', '566b603b', '8afae606', 'f543c16b', 'b4bcdfa9', 'cbd19d57', '5516093f', '1472add1', '1ec146e1', '3eab9502', '3d9db578', 'a0419bd2', '0684c583', '0dfdcd6a', '65b29735', '7fce51b0', '07986849', '26bef983', '5b25235b', 'e37283d6', '112f0869', '1e5319af', 'e63b6f4b', '81fe6038']),
  p_5_school_open_day: Object.freeze(['4e59d4c5', '48e02a3a', 'ada0cece', 'b8d353d2', 'a20142c2', '52dd781c', '66970d97', 'b1ef5a8d', 'c477d005', 'ce5d7d9f']),
  p_4_bicycle_safety: Object.freeze(['c0f54c84', '7325477d', 'dd06fab9', 'd619a51f', '117f6cd5', 'bf35eb30', 'cfd144cf', 'ec8a6068', '721a1b75', 'da3fbab7', '58f73f07', '3139bc98', '57a31740']),
  p_3_lunch_food_waste: Object.freeze(['b0add882', '355ea5b4', '0c3b290c', 'd1da8e29', '2489c61c', '1e8eb262', '7c8353bc', 'b1b61950', '4da64f30', '91625811', '0ae0bbf9', 'b7119b3c', '05dbe5ed', 'a980fd26', 'e7a8e86b', '3cb11fb5', '74d30a29']),
  p_pre2_later_school_start: Object.freeze(['5afe3229', 'aff7bbd8', 'aa95a14b', '413787be', '33255788', 'ae93c1e3', 'dd504be8', 'a2f6400f', '3f792a02', 'f7875b83', '4f22b1cb', 'c3cee8bc', '59e69e05', '7f1e6414', '9df17063', '8487446b', '9e2b0c88', '6ccbb3d7', '41c29741', 'f33f6b70']),
  p_pre2plus_city_bird_count: Object.freeze(['2dcb720b', '929f8f85', '94aa7ec2', '25ce45c7', 'cb22c8de', 'aea6790c', 'f622779f', '6155c11f', '20506aa5', '89ea4180', 'd53403ad', '5eac09fb', 'f1909165', 'cddf4ecf', '9852099b', '038eb47b', '41386f18', '5d92d4a4', 'd9d753de', '5159fb34', 'e35fb657', '1390b0b3']),
  p_2_online_health_claims: Object.freeze(['24f074f4', 'e614bd25', '2cb65081', '6c670e06', '32779c26', '0036ab77', '4bb2d7b8', '5db20e24', '637c85ab', '2ac2a772', '9fbe4070', '7e5d2351', 'cb54105b', '9c0f69d3', 'f0f1ace8', '3fe2ef1a', 'e95d6b93', 'b93bdf41', 'c619f1b8', '40190859', '66c94383', '27d269c4', 'c375b70a', '6b6967bd']),
  p_pre1_cashless_inclusion: Object.freeze(['5c0f0a3b', '231b9c4d', 'a57b48ba', 'fd435b1e', '706f63f9', '76699aff', 'ad22e37d', '66b99178', 'c04bae88', '91fccf25', 'dce709d4', '3028537f', '62f7f9cf', 'dfc2fc78', '20e8c28f', 'ceb756c6', 'c86f1d2b', 'a918790b', 'ec8bb84a', '9b08ec32', 'f193b51b', '001ca78b', '4aa39c38', '06f3c270', '64a26539', '72f07064', 'b6f5063f', '9a614e75', '2e0edd43']),
  p_1_metric_fixation: Object.freeze(['6c0371ad', '134255e3', '4b26b7f9', '9655d948', '679b92fa', 'd75df070', '6cdbf6ad', 'ffd312e6', '4d3fa3af', '4722e241', '4ca930e1', 'f1cce24a', '3f5442db', 'df7dd9e5', '9a94ae55', 'b7296b0c', '8405dac5', '80c48835', '9e756c2e', '55f7ee6c', '9ce37dff', 'c79fa83a', '9b44bae4', 'e9fe623f', '9eb1b713', '98861118', 'aee5c80d', '9d4b2f9b', 'd7684ae6', '3c57e112', '75d87cd4', 'b7087de3', 'd6680981', '9034d0dc', '0e19e8d4', '132154a0', '2081bcd1', '43b4a09b', 'b9869f9b', 'a7f10dc1', '22d6f8d8', 'f2ddfd78', 'ee44a25e', '6415f7b2', 'f32ad462', 'c62810bd', '6f5c72ba', '44158a65']),
  p_5_weather_field_trip: Object.freeze(['3ac44087', '9f680d91', 'c91b6c56', '472b8a09', '81423a87', 'e6abeead', '91eacdf5', '9114a8b1', '0d1cb208', '02340141']),
  p_4_emergency_map: Object.freeze(['60e2ff98', 'fe1fc8fa', 'f00039d5', '0e557c65', 'e5139ef0', '84905b2d', '0cb030ec', '0c61f1cf', '919cb16c', '394f2b72', '47f8e0f8', '569e25a8', 'eb721c81', 'd39f1ab4']),
  p_3_multilingual_town_guide: Object.freeze(['b18fd6b6', '06320618', '2bc7d7f5', '7d687bda', '7ac4dc0a', 'd14616df', 'aaaf4c0f', 'c4585721', 'ee802509', '5924401e', '37d85898', '8ccb8c74', '09c7a4b3', '98cfbcc1', 'b27b57fc', '431be473', '78a90fee', '2c70e78e', 'de7b872a', '426cbcdf', 'c26f3999']),
  p_pre2_phone_free_focus: Object.freeze(['bc743ab1', '2af8b9c3', 'f70dfd63', '0a97e7eb', '1ec251bb', 'c48e1a6d', '6b16344f', '6f641e22', 'b84bc6f2', '5b52153b', '86ccbf36', 'd430b1c4', 'a3514355', 'a931a9ae', '476bc914', 'bc5bd0cc', 'b260c430', 'cb4b5570', '194d47f3', '999cfdd4', '44cd403f', '4ed5d207', 'ab192c84', '92c8a568']),
  p_pre2plus_clothing_second_life: Object.freeze(['8fa26fc6', '7a86d09a', 'eedaf070', 'f3a6fa9a', 'f1addfde', 'be504da4', '10a2d470', '92302e3d', '3b6bf28a', 'bd9f55ba', 'f05914b2', 'f9a16e19', '3b7bf46f', '4216587b', 'e8e055a5', '4f5cabac', '5f8e8bcb', '4b9d1889', 'abf8200a', 'c684dd7c', 'cd50f151', 'fdd64b10', 'a96ca905', '4f624335', '23fb9b83', 'c56a8e07']),
  p_2_vertical_farming: Object.freeze(['8cf66a75', 'd71b3658', 'baabbfd8', 'ef168c01', '3b53ac88', '75ed9385', 'a1f4612c', '9bfe905f', 'f6b3b97e', '93b4af8b', 'e9292f28', '5599a6ac', '39d794bc', '926c17f6', '9ccf795b', 'a1fb16f2', 'bf71d137', 'e744fdf4', 'b66f3507', '2f9baada', '8f9894e9', '0b1d6e63', '667dc351', '9311c21e', 'ae125760', 'f3b7ecb4']),
  p_pre1_dark_sky_policy: Object.freeze(['8a84ccc2', 'f82dc28b', '017242c7', 'b0f3c38e', '94a8ca7c', 'f0c3eddf', '7ed10ff2', '1c552144', '9fcd9279', '8a4f733b', 'ffbc060e', '58aedc1b', '026712be', '3854c9cf', '6e51196f', 'dc46d3b6', '61058127', 'b8cfb239', '99cbcdd7', '124f162b', '405c9089', '1922cb19', '38817f9d', 'be262eba', '2055b5d0', '3bfaa1ee', 'af5fb609', '5fa896a8', 'ff719559', 'cc203793', 'c80fc176', '5a970451', 'fc1c8dd7', '8935885b', '2e43e19d']),
  p_1_choice_architecture: Object.freeze(['d4dc1e65', '92381730', '492c2c04', '402647dd', '090b5db3', 'efcedce9', '1bd8cc6b', '3bd1c353', '9877e63e', '374b4c59', 'aa2e2094', '434cdf69', 'a509d6d0', 'b90d1256', 'd2c4f62d', '744d68cb', '5a0d1865', 'a5fd6699', '32668f58', '07ea856a', 'accab71d', '434b52f3', '62f32f4b', 'ca753b71', '8e2cb862', 'a7e61e71', '2138f45c', '5a2dd53e', '767e1556', '4ddc557b', '82ae4d9f', 'de23aec9', 'db786c32', '84cd4f1d', 'a91763d4', '20931511', '6869ae27', 'd4773df7', '3e95b85b', 'e9856de9', '31cfb81a', 'ebbf934c', '47b3cccb', 'f714b9b5', '4f11558b', 'dab548d3', '2b1c1d5b', '49a9a7f1']),
  p_5_hot_summer_school: Object.freeze(['aee85b2b', '441990d0', 'b3e1ed83', '5a536699', '35081540', '625a9814', '9a2c5a2b', '0d553f3a', '7d19e5a5', 'e6daee3e']),
  p_4_school_solar_roof: Object.freeze(['3ca06c51', 'd98db0ca', '8f0b7796', '5a1ff0e4', '79cbe07d', 'bbad1204', '380145a6', 'b7107d5f', '0207ff7a', '98ffa9c3', '13e109bc', 'd2c8a7cf', 'a0e5de25', '0f0943a6', 'a8afd5b3']),
  p_3_ai_class_rules: Object.freeze(['746bd0b8', '3385234f', 'ea32588c', 'd04ab603', '79e90f23', '39eaab8a', 'ad7fe02b', 'd4fd2f7a', '815f6f82', 'db36426c', '6cc015dd', 'f5f7e197', '8b47ea0d', '64146d1b', '73564e1f', '235d80a8', '2e26ad0a', '44a230f4', 'f11f196d', '7be6aaae', '247dae70', '919466a8', 'c25f28fc', '343f0ba9', '455befb0']),
  p_pre2_crowded_town_tourism: Object.freeze(['67f42822', 'f4421b6d', '0f759d7f', '113ea6c4', '49b30b6f', 'e304bcfe', '11ee0c77', '1613b39e', 'e3e85aa5', 'f4775bfa', '1cd22c0c', '1de7b9ca', '42320622', 'a3be6056', 'f5568660', 'cd0045f0', '96f2601d', '38c7500b', '8efb8142', '32cdb1fa', '814048d0', '16c4cea7', '1ca6949c', '7b62acc1']),
  p_pre2plus_rural_bus_future: Object.freeze(['b8729864', '7509416d', '98a5b290', '684bcefe', 'aaa9a7bb', '1c7daa17', '208ad380', '53f295bf', '80299b98', 'ea794812', '4d1f934e', '309d5afb', 'c51315d1', '9ca205d3', 'f8a2ff25', '3e8dd6e8', '5b9959a8', '808e6040', '5a531981', 'ec3b059f', 'e32f9152', '4ada247d', '0ba8a859', '8e86cef5', 'e2d51848']),
  p_2_space_debris: Object.freeze(['a7187219', 'bd22c9e9', '2c605f95', '79f5850e', '201cde51', '813f0be7', '3b6ed73d', '8d5aecfd', '09f7a620', '28e419cd', 'eddfe6ce', '6e491667', '6fbd9cd9', 'ec8e879a', '563ff37a', '547f3fff', '228dedc5', '44288a81', '8c8b98f2', 'd7b2b8ff', '6b2e917b', 'dbd10780', '574e031a', '378ab225', '7035c166', '5fa9d429', 'bd9d059f', '7b4f98b5', 'ee02ded5', 'f452eede']),
  p_pre1_ai_and_work: Object.freeze(['2cbee151', '8e7c60d4', '746bc7ca', 'b2b1f9c3', '24d998dd', '099482e4', 'ddf877ae', '143f75e6', 'bc67d3de', '0f464849', 'd1545d72', '5175af1a', 'e4bb8eab', 'cd4d0b2b', '7ec1df60', '4f793c83', '9f042a36', 'a6f820b6', '9bdeaa93', '739dfe53', '3cfba091', '0dcaabe6', 'c2286e18', 'c25b9d75', 'c3ad1113', '9536de74', 'fa3851b4', '9d173767', '655e640d', '4f382b72', 'ccd9dd85', '8246c82a', '498ef2a5', 'f5d93fc6', 'b5e68189', 'ab14bbf5', 'a49473bf', '174c920e', '04b14075', 'ba048d06', '19fcb286', 'e29efbb9']),
  p_1_synthetic_media_trust: Object.freeze(['d9c8a041', '80eb9458', '30c1ed2a', '73fe7f58', '42407457', 'fe038694', 'f6139f2d', '3961e9e4', 'd6d40fca', '75234e17', '54e362bf', 'cc6e113e', 'e80fa8ba', 'aa9dd93e', 'e36af94e', '6477a66d', '9a999537', '3b3dc7ea', '47c93e07', '54a44099', '437387ca', '790d5b4e', '9edd624b', '6d26946c', '3534ac48', 'dfafceed', '78b0f0da', '2e960235', '87196898', '657a95bc', 'f77b4c89', 'f7aeb020', 'd8c21112', '8a0c2e99', '4f37d0da', 'c8ddaf45', '528f0f33', 'aa309213', '09aa12ec', '8be445bf', 'f2320280', '5af9efe1', '085302ef', '463ba7ab', '499552f9', 'ac8f4e55', '639ee285', 'e7bbf2a3', 'fcf3aa04', '0d9cfaad', 'd1257679', 'b3947a41', '9f73368a', '44d10eeb', '116085b7', '95a61509']),
  p_pre2_pond_comeback: Object.freeze(['d1e89bc2', 'bf034878', '3b5a3633', '4a1514ed', '050d6936', '59fbe500', 'b220b352', 'd9813c65', '72ccf127', '49405e57', '82c1053f', 'bdf62578', 'ecb396ea', 'eae116f8', '709d7d9f', 'f612eefc', 'a91e523c', '839f6396', '3015e9dd', '2ce4b493', 'f7660b35', 'c435cac8', '48d5f19b', '798287fd', '7f89d3b9']),
  p_pre2_morning_market: Object.freeze(['2d316581', 'bb4be228', '2e55dc7a', 'cf95a5b8', 'f498e2e7', '935289fe', '9a3862f7', 'a85098e4', '822abaed', 'f113b1a6', 'cfbfd8dd', 'd2312a90', '18d31b34', '07260fe4', '504e74ad', '44fb613f', '7217ddfa', 'f2a8f59a', 'd3ca43dd', 'fb15ca2b', '3fea7dd6', 'd6281d63', 'f4829f3c', '95ea25eb', '12462527', '738edbf2', 'ee98002e', '2f95aca5', '0037228e']),
  p_2_injury_free_practice: Object.freeze(['e655e54f', '24e2b1cc', '876b76b1', '27a00946', '6451e6bf', '540f677e', 'e31bfe18', 'da49be81', 'd919c483', '6e550be1', '2f8426a9', '0797e71b', '21ef5b91', 'c159253e', '9a3c2fe6', '441d7ec2', '6c7620d6', '0d8d6f94', '1853b778', '240e8b76', '1a1ecd70', '7625307a', '422fb164', 'f582ec64', 'b7b166ba', '0e0bb669', '127b4a51', 'f855b5f2', 'e50c6d1d', 'd658961a', 'e9d051b3', '3d3f6851', '7a39d797', '7c22f1f2', '0fe8049d', '3dc8525e']),
  p_2_factory_museum: Object.freeze(['85c52ff7', '17cde895', 'f2578ec8', '85694fa8', '3b0bb58f', '86aebf75', '92e84d47', 'fa27bc87', '19e600b7', 'adc082fc', 'b2846891', '735e921b', '96a5e5f4', '663effcb', '95eb6e41', '0b29af9b', '04e13da4', '72384903', '2083e45b', '7e5c93e1', 'b688fb7a', '7b7509c4', 'c9512896', 'c09c603a', '27d25412', '2ca6df3e', 'e3c3cd84', 'c161201b', '92e45dca', '1ff77ae2', '2d655960', '19446b33', '59e4e443', '8b654a18', 'a8c90cdd', 'd2968fe2', 'e2f3756e']),
  p_pre2_school_radio: Object.freeze(['b32e7391', 'd57574b7', 'ee4e8590', '9cf40353', '994abc9f', 'c8368a18', '180c27ca', '79cc0b5c', '3a681a36', '0a15aa6b', '5df6f1fa', '168a0bb1', '2c4c9506', 'b17690f2', '9d46ee84', '6240044c', '704375fb', 'fc246c40', 'ccc8d1b5', '23053fb6', 'd8bed378', 'c0182651', 'd2e334be', 'cd8663b4', '4f7fa877', '7317e83a', '81226271', '6289aaac', 'ff26c447', '60b0c04a', '72e7bfcc']),
  p_2_disaster_translators: Object.freeze(['562e5152', 'cfaa15f5', '194bb5a7', 'f19698b1', '17c3052c', '7273f5c0', 'f191d779', 'd999b912', '90af841c', 'a37cbccf', 'bca9f1a7', '98164028', 'ceabc3a5', '8405cb07', 'ab20496e', '4fa16855', 'c1cf7c2d', '7b90b327', 'dc03a4e0', 'c7b9846f', 'cf2c383b', 'c5f90645', '0bc3a865', 'b28feed5', '96343957', '764c19dd', '7a70759a', '8994b529', '15880f24', 'a81b32d0', '6b19973b', 'd42a3ffd', 'a1a8044a', 'aec1080a', '4026f7b2', '2bf45996', 'ed5cfeca', '592edead']),
  p_pre2_green_umbrella: Object.freeze(['565c8f0c', '7a56d7dd', '88391589', '6fbe5047', '660ca028', '6508ff58', '970847c9', 'eb78a4b1', '9ddfca5b', '9888825d', 'd953316a', '671d5401', 'f82d44ee', 'd77d8349', '83042dd2', 'd2e7cb27', 'e88c1431', 'e39a95c1', '36959fdb', 'f902e349', 'd2222cad', 'e3887408', '425d223b', '4c777c6e', '90acb495', '244f2981', '95d75a04', 'c40fdccf']),
  p_2_river_day_messages: Object.freeze(['e364c6be', 'dfbf4e61', '043202ad', 'a8a7859f', '0ee0bc75', '85d2041b', '1e1db639', '377df445', '1a92a272', '7f0058d8', 'a5d59408', 'ae63b423', '1fa65753', '26c768a5', '02e7a5ef', '4f8b3a67', 'fdc11e2b', 'dbcd7bf0', 'd6db8802', '7e30fab5', '09a71cdf', '8f4a300e', '1757a4ee', '7a35d7ac', '099629f5', '27f5c463', '7e70ff1b', '375964da']),
  p_pre2plus_library_draft: Object.freeze(['52b14ecb', 'd195853c', '895b4cdf', '95a8b474', '26434fbd', 'c6be9d8f', '7293a285', 'e6f6bd14', '49bd1167', '1e0ecaf7', '2526f720', 'c49549e0', 'e2c48040', '8693287e', '5596150e', '5e679565', 'c3e061d5', 'e5ac6aec', 'dccfeaa0', '9e24237f', '3421cc78', '48c03a4f', '4133500c', 'df4ad0a2', '7a84f2ae', '739642b8']),
  p_pre2plus_homework_views: Object.freeze(['cb8fd15f', 'a24a0bd6', '12ce49fb', 'd1100660', '802b0e7b', '4cda368d', 'e203aff8', '6671c32c', 'cce4e1b5', 'a80b1073', '5f9729b6', '67694228', '7444b941', '72fb093c', '8c35fefd', '964f074e', '05ebf862', '5d3c7134', '20720316', '1d24aaea', '88581712', 'a953f024', 'f1d9b4e1', '251bc024', '7ef26d8d', 'd60183cb', '41c3529b']),
})

const readingCorpusByPassage = new Map(
  READING_MANUAL_REVIEW_CORPUS.map((entry) => [entry.passageId, entry]),
)

export const READING_MANUAL_REVIEW_LEDGER = Object.freeze(Object.fromEntries(
  READING_MANUAL_REVIEW_CORPUS.flatMap((entry) =>
    Array.from({ length: entry.sentenceCount }, (_, offset) => {
      const reviewId = `${entry.passageId}#${offset + 1}`
      const focusRoleReview = READING_FOCUS_ROLE_REVIEW_FINGERPRINTS[reviewId]
      return [reviewId, Object.freeze({
        reviewId,
        passageId: entry.passageId,
        sentenceIndex: offset,
        sourceFingerprint: entry.sourceFingerprint,
        phraseFingerprint: focusRoleReview?.phrase ?? entry.phraseFingerprints[offset],
        blockFingerprint: focusRoleReview?.block ?? READING_MANUAL_BLOCK_FINGERPRINTS[entry.passageId]?.[offset] ?? '',
        reviewState: 'audit-confirmed',
        status: 'confirmed',
      })]
    })),
))

export function readingManualReviewEvidence(sentence, phrases, blocks) {
  const reviewId = `${sentence?.reviewId ?? ''}`
  const evidence = READING_MANUAL_REVIEW_LEDGER[reviewId]
  if (!evidence) return null
  const passage = readingCorpusByPassage.get(evidence.passageId)
  if (!passage || sentence?.reviewPassageFingerprint !== passage.sourceFingerprint) return null
  if (reviewedPhraseFingerprint(phrases) !== evidence.phraseFingerprint) return null
  if (reviewedBlockFingerprint(blocks) !== evidence.blockFingerprint) return null
  return evidence
}

const reviewedLong = (id, sourceFingerprint, phraseFingerprint) => Object.freeze({
  id,
  sourceFingerprint,
  phraseFingerprint,
  reviewState: 'audit-confirmed',
  status: 'confirmed',
})

// 12語以上の長い一文33件はIDと原文を個別に固定する。
export const LONG_MANUAL_REVIEW_LEDGER = Object.freeze(Object.fromEntries([
  reviewedLong('exam_syn_as_long_as', '850a2d74', 'dbb2b908'),
  reviewedLong('curr_syn_gr_more_1_tense_01', '55867ab7', '255c1467'),
  reviewedLong('curr_syn_gr_auto_1_agreement_neither_001', 'ba11e5fa', 'f08bad1d'),
  reviewedLong('curr_syn_gr_auto_1_all_the_more_001', '8e4859fd', '3eab7c11'),
  reviewedLong('curr_syn_gr_auto_1_future_perfect_progressive_001', '62cf7d81', 'e4d2ed82'),
  reviewedLong('curr_syn_gr_auto_1_no_sooner_001', '967d8cb2', '5db0b6a7'),
  reviewedLong('curr_syn_gr_auto_1_provided_that_001', '76bdd39f', 'd56889ec'),
  reviewedLong('curr_syn_gr_auto_1_superior_to_001', '1d63c464', '2b4047cd'),
  reviewedLong('curr_syn_gr_auto_1_were_to_001', 'f96d1735', '564a0612'),
  reviewedLong('curr_syn_gr_exam_university_1_degree_adverb_001', '15c6b4b4', '39bfa65a'),
  reviewedLong('curr_syn_gr_more_1_modal_02', 'f6c5e6fa', '9c4e0657'),
  reviewedLong('curr_syn_gr_more_1_emph_01', '78b70442', '305a4e8c'),
  reviewedLong('curr_syn_gr_auto_1_agreement_neither_002', 'e99da969', 'e62332d9'),
  reviewedLong('curr_syn_gr_auto_1_all_the_more_002', '34a66316', '200d779d'),
  reviewedLong('curr_syn_gr_auto_1_extent_to_which_002', '01a59ebb', '01737079'),
  reviewedLong('curr_syn_gr_auto_1_future_perfect_progressive_002', '5724eac6', 'b4144239'),
  reviewedLong('curr_syn_gr_auto_1_lest_002', '47735b7a', '28714336'),
  reviewedLong('curr_syn_gr_auto_2_gerund_idiom_001', '8921790c', '38b09581'),
  reviewedLong('curr_syn_gr_auto_2_inanimate_subject_001', 'bbfe6fdd', '5dbd64c5'),
  reviewedLong('curr_syn_gr_auto_2_past_subjunctive_001', '5590e2f3', 'c3dd5aca'),
  reviewedLong('curr_syn_gr_auto_pre2_correlative_001', 'bc48c2bd', '523151a8'),
  reviewedLong('curr_syn_gr_pre2_pron_3', 'b053f4a4', '69c050c7'),
  reviewedLong('curr_syn_gr_auto_pre1_agreement_001', '3b7dadc7', '1875b213'),
  reviewedLong('curr_syn_gr_auto_pre1_be_to_001', '3f8d5c0d', 'dbfc8372'),
  reviewedLong('curr_syn_gr_auto_pre1_conditional_inversion_001', 'c8954612', '8bbed689'),
  reviewedLong('curr_syn_gr_auto_pre1_whale_001', '40b9109f', 'c1608ac4'),
  reviewedLong('curr_syn_gr_auto_pre1_agreement_002', '3ec2f9b9', '95e95bb2'),
  reviewedLong('curr_syn_gr_auto_pre1_appositive_that_002', '134b8538', 'ad302d71'),
  reviewedLong('curr_syn_gr_auto_pre1_be_to_002', '52eb99ee', 'c6bff82d'),
  reviewedLong('curr_syn_gr_auto_pre1_comparison_002', '75356b2d', 'b77a3ea7'),
  reviewedLong('curr_syn_gr_auto_pre1_conditional_inversion_002', '2f8ac8fa', '8ae63a4b'),
  reviewedLong('curr_syn_gr_auto_pre1_ellipsis_002', '2ff92c95', '05de00fa'),
  reviewedLong('curr_syn_gr_exam_eiken_2_past_perfect_progressive_2_001', 'b8c1a1c9', '3314a006'),
].map((entry) => [entry.id, entry])))

export function longManualReviewEvidence(id, sourceEnglish, phrases) {
  const evidence = LONG_MANUAL_REVIEW_LEDGER[id]
  if (!evidence || reviewSourceFingerprint(sourceEnglish) !== evidence.sourceFingerprint) return null
  if (reviewedPhraseFingerprint(phrases) !== evidence.phraseFingerprint) return null
  return evidence
}

// therefore / consequently が介在する6述語も、短い助動詞＋本動詞の
// 一つのVとして確定したため、現在の未決規則はない。
export function pendingVerbGroupRule() {
  return ''
}
