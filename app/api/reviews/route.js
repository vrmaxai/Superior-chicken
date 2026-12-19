import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/* =====================================================================
   SETTINGS (Cost Optimized, Fast & Hard-Locked Model)
   ===================================================================== */
const MODEL = 'gemini-3.5-flash-lite'; // Hard-locked: sabse fast aur sasta model
const MAX_ROUNDS = 2;                   // 1 single call; fail hone par sirf 1 retry round
const CALL_TIMEOUT_MS = 12000;          // 12 second timeout
const MAX_OUTPUT_TOKENS = 560;          // 1 to 8 lines ke liye proper token cap
const HISTORY_SIZE = 120;               // Server memory: pichhle 120 reviews track honge
const RECENT_WINDOW = 25;               // Lagatar 25-50 reviews me pattern repeat nahi hoga

/* =====================================================================
   BUSINESS PACK  (Client: Superior Chicken, Loharka Road, Amritsar)
   Verified Address: Opposite Gali No. 3, Rajiv / Ranjit Vihar,
                     Opp. Azad Complex, Loharka Road, Amritsar, Punjab 143008
   Verified Phone: +91 97807 60091 | Rating: 3.8★ (75 Reviews)
   Price Range: ₹200–400 per person | Timings: Open · Closes 10:45 PM
   Category: North Indian, Chinese, Fast Food & Chicken-Focused Spot (Amritsar)
   100% Complete Menu Coverage (All 4 Menu Pages):
   1. Tandoori & Fry Non-Veg Starters:
      - Chicken Tikka, Garlic Chicken Tikka, Chicken Mint Tikka, Chicken Burrah,
        Chicken Malai Tikka, Chicken Achari Tikka, Chicken Tandoori, Chicken Banjara,
        Chicken Afghani, Donali Seekh Kabab, Chicken Seekh Kabab, Kalmi Kabab,
        Stuffed Tangri Kabab, Mutton Seekh Kabab, Tandoori Platter, All Type of Fish
      - Fry Starters: Mutton Champ, Mutton Kabab, Mutton Keema Samosa, Chicken Pakora, Chicken Champ
   2. Indian Non-Veg Main Course & Tawa / Mutton / Fish:
      - Butter Chicken, White Butter Chicken, Karahi Chicken, Cream Chicken,
        Chicken Tikka Masala, Chicken Curry, Chicken Methi Malai, Chicken Tawa Frontier,
        Chicken Handi, Chicken Rahra, Patiala Chicken, Chicken Jungli, Chicken Taka Tak,
        Chicken Kali Mirch, Chicken Seekh Masala, Mutton Rogan Josh, Rahra Ghost,
        Mutton Saag Wala, Punjabi Fish Curry, Fish Tikka Masala
      - Non-Veg Tawa: Mutton Tikka, Tawa Meat, Tawa Chicken, Palak Meat, Palak Tikka,
        Brain Curry, White Brain, Keema Kaleji, Mutton Keema Kaleji, Mutton Champ Gravy, Chicken Champ Gravy
   3. Chinese Non-Veg & Veg (Starters & Mains):
      - Non-Veg Chinese: Chilli Chicken, Lemon Chicken, Chicken Schezwan, Chicken Golden Fried,
        Chicken Manchurian, Chicken 65, Chicken Lollypop, Chicken Crispy, Chicken Salt & Pepper,
        Chicken Garlic Bread, Chicken Spring Roll, Egg/Chicken Noodles, Hakka/Singapori Noodles,
        Chicken American Choupsey, Fish Chilly
      - Veg Chinese: Spring Roll, Noodles, Hakka/Singapori/Chilly Garlic Noodles, Cheese Chilli,
        Chilly Mushroom, Crispy Honey Chilli Potato, Manchurian, Golden Fried Baby Corn,
        Mushroom Salt & Pepper, Cheese Garlic Bread, Cigar Roll, Cheese 65
   4. Tandoori & Indian Veg Main Course:
      - Veg Starters: Mushroom/Veg/Paneer Malai Seekh Kabab, Veg Platter, Paneer Tikka,
        Paneer Malai/Pudina/Achari Tikka, Mushroom Tikka, Tandoori Pineapple
      - Veg Mains: Dal Fry, Dal Makhni, Chana Masala, Chana Palak, Karahi/Shahi/Palak Paneer,
        Paneer Lababdar, Paneer Tikka Masala, Paneer Butter Masala, Paneer Taka Tak,
        Veg Karahi, Mushroom Karahi/Masala/Do Piaza, Veg Champ Masala, Malai Kofta
   5. Rice, Biryani, Pulao & Tandoori Breads:
      - Plain/Zeera/Lemon Rice, Veg/Peas Pulao, Veg/Chicken/Mutton Biryani, Chicken/Egg Fried Rice
      - Plain/Butter/Rumali Roti, Plain/Butter/Garlic/Onion/Cheese/Keema/Chicken Naan,
        Lachha/Pudina/Ajwain/Mirchi Parantha
   6. Sizzlers, Pasta, Soups, Shakes & Beverages:
      - Sizzlers: Veg Cheese Steak, Stick Sizzlers, Superior Special Chicken, Chicken Steak
      - Pasta: Red Sauce, White Sauce, Garlic Chicken, Chicken Mushroom
      - Soups: Sweet Corn, Manchow, Talumein, Hot 'N' Sour, Lemon Coriander, Veg Clear
      - Shakes & Drinks: Cold Coffee, Vanilla/Strawberry/Chocolate/Butter Scotch Shake, Mocktails, Lime Soda, Juices
   ===================================================================== */
const OWNER_NAME = process.env.OWNER_NAME || 'Superior Chicken team';
const SHOP_WORD = 'North Indian, Chinese and tandoori chicken restaurant';
const PRODUCT_WORD = 'Chicken Tandoori, Chicken Tikka, Butter Chicken, Mutton Rogan Josh, Tawa Chicken, Keema Kaleji, Chilli Chicken, Veg & Paneer dishes, Biryani, Keema Naan, Sizzlers, Pasta or Shakes';

// Complete Menu Category groups (MODEL_SERIES):
const MODEL_SERIES = [
  { n: 'tandoori|tikka|burrah|afghani|banjara|kabab|tangri|pakora|champ|platter', w: 10, variants: [['Chicken Tandoori & Chicken Afghani', 5], ['Chicken Malai Tikka & Seekh Kabab', 5], ['Chicken Pakora & Mutton Champ', 4]] },
  { n: 'butter chicken|karahi chicken|rahra|handi|rogan josh|tawa|keema kaleji',   w: 10, variants: [['Butter Chicken & Karahi Chicken', 5], ['Tawa Chicken & Keema Kaleji', 5], ['Mutton Rogan Josh & Rahra Ghost', 4]] },
  { n: 'chilli chicken|manchurian|noodles|spring roll|lollypop|schezwan|fish',     w: 9,  variants: [['Chilli Chicken & Lemon Chicken', 5], ['Chicken Lollypop & Hakka Noodles', 4]] },
  { n: 'paneer|dal makhni|mushroom|malai kofta|veg platter|tandoori pineapple',   w: 8,  variants: [['Dal Makhni & Kadhai Paneer', 5], ['Paneer Malai Tikka & Veg Platter', 4]] },
  { n: 'biryani|pulao|fried rice|naan|keema naan|chicken naan|parantha|rumali',   w: 9,  variants: [['Chicken Biryani & Mutton Biryani', 5], ['Keema Naan & Garlic Naan', 4]] },
  { n: 'sizzler|steak|pasta|soup|manchow|shake|cold coffee|mocktail',             w: 8,  variants: [['Superior Special Chicken Sizzler', 5], ['White Sauce Pasta & Cold Coffee', 4]] },
];

// Dedicated Local SEO Keywords covering Loharka Road, Rajiv/Ranjit Vihar, Azad Complex & Amritsar
const SEO_KEYWORDS = [
  'best chicken restaurant on Loharka Road Amritsar',
  'Superior Chicken Loharka Road Amritsar',
  'best tandoori chicken in Amritsar Punjab',
  'butter chicken and karahi chicken in Amritsar',
  'non veg restaurant near Gali No 3 Rajiv Vihar Amritsar',
  'best chicken tikka and afghani chicken in Amritsar',
  'tawa chicken and keema kaleji in Amritsar 143008',
  'chilli chicken and Chinese food on Loharka Road',
  'mutton rogan josh and seekh kabab in Amritsar',
  'chicken biryani and keema naan in Amritsar Punjab',
  'best sizzlers and pasta on Loharka Road Amritsar',
  'family non veg restaurant near Azad Complex Amritsar',
  'paneer tikka and dal makhni in Loharka Road Amritsar',
  'affordable chicken dinner in Amritsar 143008',
  'best fish curry and pakora on Loharka Road Amritsar',
  'North Indian and Chinese restaurant in Amritsar',
  'top rated chicken spot in Ranjit Vihar Amritsar',
  'casual dining restaurant on Loharka Road Amritsar',
];

const KEYWORD_PLACEMENTS = [
  'in the first half of the review (never as the very first words)',
  'somewhere naturally in the middle of the review',
  'near the end of the review',
  'wherever it blends most naturally into a sentence',
];

// Topics: id, prompt text, aur check regex — covering ALL 4 menu pages
const TOPICS = {
  location: {
    id: 'location',
    text: 'the convenient Amritsar location: easy to spot opposite Gali No. 3 in Rajiv / Ranjit Vihar, opp. Azad Complex on Loharka Road, Amritsar, Punjab 143008',
    must: /amritsar|loharka|rajiv vihar|ranjit vihar|azad complex|gali no|punjab|143008|location|road|spot/i,
  },
  tandoori_nonveg: {
    id: 'tandoori_nonveg',
    text: 'smoky Tandoori & Fry Non-Veg Starters: Chicken Tikka, Garlic/Mint/Malai/Achari Tikka, Chicken Burrah, Chicken Tandoori, Chicken Banjara, Chicken Afghani, Donali & Chicken/Mutton Seekh Kabab, Kalmi/Stuffed Tangri Kabab, Tandoori Platter, Mutton Champ, Mutton Keema Samosa and Chicken Pakora',
    must: /tandoori|tikka|burrah|afghani|banjara|kabab|tangri|kalmi|pakora|champ|samosa|platter|chicken/i,
  },
  indian_nonveg_mains: {
    id: 'indian_nonveg_mains',
    text: 'rich Indian Non-Veg Main Course: Butter Chicken, White Butter Chicken, Karahi Chicken, Cream Chicken, Chicken Tikka Masala, Methi Malai, Tawa Frontier, Handi, Rahra, Patiala Chicken, Chicken Jungli, Chicken Kali Mirch, Mutton Rogan Josh, Rahra Ghost, Mutton Saag Wala and Punjabi Fish Curry',
    must: /butter chicken|karahi chicken|cream chicken|tikka masala|handi|rahra|patiala|kali mirch|rogan josh|saag wala|fish curry|gravy|chicken|mutton/i,
  },
  tawa_mutton_fish: {
    id: 'tawa_mutton_fish',
    text: 'spicy Non-Veg Indian Tawa & Fish: Mutton Tikka, Tawa Meat, Tawa Chicken, Palak Meat, Brain Curry, White Brain, Keema Kaleji, Mutton Keema Kaleji, Mutton/Chicken Champ Gravy and Fish Tikka Masala',
    must: /tawa|meat|palak meat|brain|keema|kaleji|champ gravy|fish|mutton|chicken/i,
  },
  chinese_nonveg: {
    id: 'chinese_nonveg',
    text: 'zesty Chinese Non-Veg: Chilli Chicken, Lemon Chicken, Chicken Schezwan, Golden Fried Chicken, Chicken Manchurian, Chicken 65, Chicken Lollypop, Chicken Crispy, Salt & Pepper, Garlic Bread, Spring Roll, Egg/Chicken Hakka & Singapori Noodles, American Choupsey and Fish Chilly',
    must: /chilli chicken|lemon chicken|schezwan|golden fried|manchurian|chicken 65|lollypop|crispy|noodles|choupsey|fish chilly|spring roll|chinese/i,
  },
  veg_starters_mains: {
    id: 'veg_starters_mains',
    text: 'hearty Veg Starters, Mains & Veg Chinese: Paneer Tikka, Malai/Pudina/Achari Paneer Tikka, Mushroom Seekh Kabab, Veg Platter, Tandoori Pineapple, Dal Fry, Dal Makhni, Karahi/Shahi/Palak/Lababdar/Butter Paneer, Malai Kofta, Veg Chinese Noodles, Cheese Chilli, Honey Chilli Potato and Manchurian',
    must: /veg|paneer|dal makhni|dal fry|mushroom|malai kofta|chana|pineapple|honey chilli|cheese chilli|baby corn|cigar roll/i,
  },
  biryani_rice_breads: {
    id: 'biryani_rice_breads',
    text: 'fragrant Rice, Biryani, Pulao & Tandoori Breads: Chicken Biryani, Mutton Biryani, Veg Biryani, Zeera/Lemon Rice, Veg/Peas Pulao, Chicken/Egg Fried Rice, Plain/Butter/Rumali Roti, Butter/Garlic/Onion/Cheese/Keema/Chicken Naan and Lachha/Pudina/Ajwain/Mirchi Parantha',
    must: /biryani|pulao|fried rice|rice|roti|rumali|naan|keema naan|chicken naan|garlic naan|parantha|paratha/i,
  },
  sizzlers_pasta_drinks: {
    id: 'sizzlers_pasta_drinks',
    text: 'Sizzlers, Pasta, Soups & Drinks: Veg Cheese Steak, Stick Sizzlers, Superior Special Chicken Sizzler, Chicken Steak, Red/White Sauce & Garlic Chicken Pasta, Sweet Corn/Manchow/Hot N Sour/Lemon Coriander Soup, Cold Coffee, Shakes and Mocktails',
    must: /sizzler|steak|pasta|soup|manchow|sweet corn|hot.*sour|cold coffee|shake|mocktail|lime soda|juice/i,
  },
  value_service: {
    id: 'value_service',
    text: 'pocket-friendly ₹200–400 value, dine-in & online ordering convenience, warm hospitality and fresh preparation (do not list exact rupee menu prices)',
    must: /price|pricing|affordable|budget|value|worth|service|staff|fresh|hot|order|delivery|dine/i,
  },
  repeat: {
    id: 'repeat',
    text: 'trusted Loharka Road chicken spot: visited with friends or family and gladly come back for smoky tandoori and rich curries in Amritsar',
    must: /again|regular|always|often|repeat|friends|family|recommend|favourite|favorite/i,
  },
};

// Frontend superior-chicken-amritsar/app/page.js ke exact short chip labels (strict isolation + full menu)
const CHIPS = {
  'All': {
    id: 'chip_all',
    text: 'overall North Indian, Chinese, tandoori chicken and family dining experience at Superior Chicken on Loharka Road, Amritsar',
    must: /chicken|mutton|tandoori|tikka|curry|chinese|biryani|naan|sizzler|pasta|veg|amritsar|loharka/i,
  },
  'Tandoori & Kababs': {
    id: 'chip_tandoori',
    text: 'smoky Chicken Tandoori, Chicken Tikka, Afghani, Burrah, Malai Tikka, Seekh Kabab, Tangri Kabab, Mutton Champ and Chicken Pakora',
    must: /tandoori|tikka|burrah|afghani|banjara|kabab|tangri|kalmi|pakora|champ|platter/i,
    forbid: /pasta|sizzler|milkshake|cold coffee|dal makhni|biryani/i,
    strictRule: 'Focus strictly on Tandoori & Fry Non-Veg Starters (Chicken Tandoori, Tikka, Afghani, Burrah, Malai Tikka, Seekh Kabab, Tangri, Mutton Champ, Chicken Pakora). Do NOT mention Pasta, Sizzlers, Shakes, Dal Makhni, or Biryani.',
    personas: [
      'a tandoori lover on Loharka Road Amritsar who ordered Chicken Tandoori, Afghani and Malai Tikka, thrilled by the smoky char and juicy meat',
      'friends sharing a Tandoori Platter, Seekh Kababs and Chicken Pakora in Amritsar, lively and genuine tone',
    ],
    buyerLines: [
      'You ordered Chicken Tandoori, Chicken Afghani and Malai Tikka right off the grill.',
      'You tried the Tandoori Platter, Seekh Kabab and Chicken Pakora here.',
    ],
    openers: [
      'start with ordering Chicken Tandoori or Chicken Tikka at Superior Chicken on Loharka Road',
      'start with how smoky, juicy and well-marinated the tandoori starters and kababs tasted',
    ],
    middleFlows: [
      'highlight the juicy char on Chicken Burrah, Afghani, Malai Tikka and Seekh Kababs served piping hot with chutney',
    ],
    seoKeywords: [
      'best tandoori chicken in Amritsar Punjab',
      'best chicken tikka and afghani chicken in Amritsar',
      'Superior Chicken Loharka Road Amritsar',
    ],
  },
  'Butter & Karahi Chicken': {
    id: 'chip_chicken_mains',
    text: 'rich Butter Chicken, White Butter Chicken, Karahi Chicken, Cream Chicken, Chicken Rahra, Handi, Patiala and Mutton Rogan Josh',
    must: /butter chicken|karahi chicken|cream chicken|tikka masala|handi|rahra|patiala|kali mirch|rogan josh|saag wala|gravy/i,
    forbid: /pasta|sizzler|milkshake|cold coffee|spring roll|noodles/i,
    strictRule: 'Focus strictly on Indian Non-Veg Main Course curries (Butter Chicken, White Butter Chicken, Karahi Chicken, Cream Chicken, Rahra, Handi, Patiala, Mutton Rogan Josh). Do NOT mention Pasta, Sizzlers, Shakes, or Chinese Noodles.',
    personas: [
      'a family dining on Loharka Road Amritsar who ordered Butter Chicken, Karahi Chicken and Mutton Rogan Josh with Butter Naan, warm and satisfied tone',
    ],
    buyerLines: [
      'You ordered Butter Chicken and Karahi Chicken with Garlic Naan.',
      'You had Mutton Rogan Josh and Cream Chicken for dinner here.',
    ],
    openers: [
      'start with ordering Butter Chicken or Karahi Chicken at Superior Chicken in Amritsar',
      'start with how rich, creamy and flavourful the main course curries tasted',
    ],
    middleFlows: [
      'highlight the velvety gravy of Butter Chicken / White Butter Chicken and bold masala of Karahi Chicken and Mutton Rogan Josh',
    ],
    seoKeywords: [
      'butter chicken and karahi chicken in Amritsar',
      'mutton rogan josh and seekh kabab in Amritsar',
      'Superior Chicken Loharka Road Amritsar',
    ],
  },
  'Tawa, Keema & Fish': {
    id: 'chip_tawa_fish',
    text: 'spicy Tawa Chicken, Tawa Meat, Mutton Keema Kaleji, Brain Curry, Champ Gravy, Punjabi Fish Curry and Fish Tikka Masala',
    must: /tawa|meat|palak meat|brain|keema|kaleji|champ gravy|fish/i,
    forbid: /pasta|sizzler|milkshake|cold coffee|pineapple/i,
    strictRule: 'Focus strictly on Non-Veg Tawa, Keema Kaleji, Brain Curry and Fish dishes. Do NOT mention Pasta, Sizzlers, Shakes, or Tandoori Pineapple.',
    personas: [
      'a hardcore Punjabi foodie in Amritsar who loved the spicy Tawa Chicken, Keema Kaleji and Fish Curry at Superior Chicken, enthusiastic and genuine tone',
    ],
    buyerLines: [
      'You ordered Tawa Chicken and Mutton Keema Kaleji with Rumali Roti.',
      'You tried Punjabi Fish Curry and Tawa Meat here.',
    ],
    openers: [
      'start with trying Tawa Chicken, Keema Kaleji or Fish Curry at Superior Chicken',
      'start with the bold Punjabi spices in their tawa specials and fish dishes',
    ],
    middleFlows: [
      'mention the rich masala on Tawa Chicken, tender Tawa Meat, spicy Keema Kaleji and well-cooked Fish Curry',
    ],
    seoKeywords: [
      'tawa chicken and keema kaleji in Amritsar 143008',
      'best fish curry and pakora on Loharka Road Amritsar',
      'Superior Chicken Loharka Road Amritsar',
    ],
  },
  'Chinese & Noodles': {
    id: 'chip_chinese',
    text: 'zesty Chilli Chicken, Lemon Chicken, Chicken Manchurian, Lollypop, Crispy, Hakka/Singapori Noodles, Spring Roll and Veg Chinese',
    must: /chilli chicken|lemon chicken|schezwan|manchurian|lollypop|crispy|noodles|spring roll|choupsey|cheese chilli|honey chilli|chinese/i,
    forbid: /rogan josh|butter chicken|keema naan|brain curry|dal makhni/i,
    strictRule: 'Focus strictly on Chinese Veg & Non-Veg dishes (Chilli Chicken, Lemon Chicken, Manchurian, Lollypop, Noodles, Spring Roll, Cheese Chilli, Honey Chilli Potato). Do NOT mention Rogan Josh, Butter Chicken, Brain Curry, or Dal Makhni.',
    personas: [
      'a group of friends in Amritsar enjoying Chilli Chicken, Chicken Lollypop and Hakka Noodles, upbeat and casual tone',
    ],
    buyerLines: [
      'You ordered Chilli Chicken, Lemon Chicken and Chicken Hakka Noodles.',
      'You shared Crispy Honey Chilli Potato, Spring Roll and Veg Manchurian.',
    ],
    openers: [
      'start with ordering Chilli Chicken, Lemon Chicken or Noodles at Superior Chicken',
      'start with how fresh, saucy and well-tossed the Chinese starters and noodles tasted',
    ],
    middleFlows: [
      'highlight the crisp coating on Chilli Chicken / Chicken Lollypop and the smoky wok flavour of Hakka Noodles and Manchurian',
    ],
    seoKeywords: [
      'chilli chicken and Chinese food on Loharka Road',
      'North Indian and Chinese restaurant in Amritsar',
      'Superior Chicken Loharka Road Amritsar',
    ],
  },
  'Veg & Paneer Specials': {
    id: 'chip_veg_paneer',
    text: 'pure-veg delights — Paneer Malai/Pudina/Achari Tikka, Veg Platter, Dal Makhni, Karahi/Lababdar/Butter Paneer, Mushroom Masala and Malai Kofta',
    must: /veg|paneer|dal makhni|dal fry|mushroom|malai kofta|chana|pineapple/i,
    forbid: /mutton|brain|kaleji|fish|keema|pork|beef/i,
    strictRule: 'Focus strictly on vegetarian dishes (Paneer Tikka, Veg Platter, Dal Makhni, Karahi/Butter/Lababdar Paneer, Mushroom Masala, Malai Kofta). Do NOT mention mutton, fish, brain, or keema.',
    personas: [
      'a vegetarian family member dining at Superior Chicken on Loharka Road who loved the Dal Makhni, Paneer Lababdar and Paneer Malai Tikka',
    ],
    buyerLines: [
      'You ordered Dal Makhni, Karahi Paneer and Paneer Malai Tikka.',
    ],
    openers: [
      'start with ordering Paneer Tikka, Dal Makhni or Veg mains at Superior Chicken Amritsar',
      'start with how pleasantly good the vegetarian options turned out at this chicken-focused spot',
    ],
    middleFlows: [
      'mention the creamy Dal Makhni, soft Paneer Lababdar / Karahi Paneer and smoky Paneer Malai Tikka',
    ],
    seoKeywords: [
      'paneer tikka and dal makhni in Loharka Road Amritsar',
      'Superior Chicken Loharka Road Amritsar',
      'family non veg restaurant near Azad Complex Amritsar',
    ],
  },
  'Biryani & Pulao': {
    id: 'chip_biryani_rice',
    text: 'aromatic Chicken Biryani, Mutton Biryani, Veg Biryani, Zeera/Lemon Rice, Veg Pulao and Fried Rice',
    must: /biryani|pulao|fried rice|rice/i,
    forbid: /pasta|sizzler|milkshake|cold coffee|brain curry/i,
    strictRule: 'Focus strictly on Biryani, Pulao and Rice dishes. Do NOT mention Pasta, Sizzlers, Shakes, or Brain Curry.',
    personas: [
      'a biryani lover in Amritsar who ordered Chicken Biryani and Mutton Biryani, happy with the aroma and tender meat',
    ],
    buyerLines: [
      'You ordered Chicken Biryani and Mutton Biryani here.',
    ],
    openers: [
      'start with ordering Chicken Biryani or Mutton Biryani at Superior Chicken in Amritsar',
      'start with the fragrant spices and generous portion of their Biryani and Pulao',
    ],
    middleFlows: [
      'highlight the aromatic rice grains, tender spiced meat and filling portion size',
    ],
    seoKeywords: [
      'chicken biryani and keema naan in Amritsar Punjab',
      'Superior Chicken Loharka Road Amritsar',
    ],
  },
  'Tandoori Breads & Naan': {
    id: 'chip_breads',
    text: 'soft Butter/Garlic/Onion/Cheese/Keema/Chicken Naan, Rumali Roti and Lachha/Pudina/Ajwain/Mirchi Parantha',
    must: /naan|keema naan|chicken naan|garlic naan|roti|rumali|parantha|paratha/i,
    forbid: /pasta|sizzler|milkshake|cold coffee/i,
    strictRule: 'Focus strictly on Tandoori Breads (Butter/Garlic/Onion/Cheese/Keema/Chicken Naan, Rumali Roti, Lachha/Pudina/Ajwain/Mirchi Parantha). Do NOT mention Pasta, Sizzlers, or Shakes.',
    personas: [
      'a diner in Amritsar who loved the stuffed Keema Naan with gravy, Garlic Naan and crisp Pudina Parantha',
    ],
    buyerLines: [
      'You ordered Keema Naan with gravy, Garlic Naan and Lachha Parantha.',
    ],
    openers: [
      'start with how fresh, crisp and well-stuffed the Keema Naan, Chicken Naan and Garlic Naan tasted',
    ],
    middleFlows: [
      'mention how nicely the crisp tandoori naans, Rumali Roti and Pudina/Ajwain Paranthas paired with hot gravies',
    ],
    seoKeywords: [
      'chicken biryani and keema naan in Amritsar Punjab',
      'Superior Chicken Loharka Road Amritsar',
    ],
  },
  'Sizzlers, Pasta & Soups': {
    id: 'chip_sizzlers_pasta',
    text: 'Superior Special Chicken Sizzler, Chicken/Veg Cheese Steak, Red/White Sauce & Garlic Chicken Pasta and hot Manchow/Sweet Corn/Lemon Coriander Soups',
    must: /sizzler|steak|pasta|soup|manchow|sweet corn|hot.*sour|lemon coriander/i,
    forbid: /keema kaleji|brain curry|rogan josh|biryani/i,
    strictRule: 'Focus strictly on Sizzlers, Pasta and Soups. Do NOT mention Keema Kaleji, Brain Curry, Rogan Josh, or Biryani.',
    personas: [
      'a young diner on Loharka Road Amritsar surprised by the tasty Superior Special Chicken Sizzler, White Sauce Pasta and hot Manchow Soup',
    ],
    buyerLines: [
      'You ordered the Superior Special Chicken Sizzler and White Sauce Pasta.',
    ],
    openers: [
      'start with trying the Sizzler, Pasta or hot Soup at Superior Chicken in Amritsar',
      'start with how sizzling and flavourful the Chicken Sizzler and creamy pasta arrived',
    ],
    middleFlows: [
      'highlight the hot sizzling plate, creamy Red/White Sauce Pasta and comforting Manchow / Hot N Sour soup',
    ],
    seoKeywords: [
      'best sizzlers and pasta on Loharka Road Amritsar',
      'Superior Chicken Loharka Road Amritsar',
    ],
  },
  'Shakes & Mocktails': {
    id: 'chip_drinks',
    text: 'chilled Cold Coffee, Vanilla/Strawberry/Chocolate/Butter Scotch Shakes, Lime Soda, Mocktails and Fresh Juices',
    must: /cold coffee|shake|vanilla|strawberry|chocolate|butter scotch|mocktail|lime soda|juice/i,
    forbid: /keema kaleji|brain curry|rogan josh|fish curry/i,
    strictRule: 'Focus strictly on Cold Coffee, Shakes, Mocktails, Lime Soda and Juices. Do NOT mention Keema Kaleji, Brain Curry, Rogan Josh, or Fish Curry.',
    personas: [
      'a college student in Amritsar enjoying chilled Cold Coffee, Butter Scotch Shake and refreshing Mocktails at Superior Chicken',
    ],
    buyerLines: [
      'You ordered Cold Coffee and Chocolate / Butter Scotch Shake here.',
    ],
    openers: [
      'start with trying the chilled Cold Coffee, shakes or mocktails at Superior Chicken',
    ],
    middleFlows: [
      'mention how refreshing the Cold Coffee, thick shakes and tangy Lime Soda felt alongside spicy food',
    ],
    seoKeywords: [
      'Superior Chicken Loharka Road Amritsar',
      'casual dining restaurant on Loharka Road Amritsar',
    ],
  },
  'Loharka Rd Amritsar': {
    id: 'chip_location',
    text: 'easy-to-reach spot opposite Gali No. 3 in Rajiv / Ranjit Vihar, opp. Azad Complex on Loharka Road, Amritsar',
    must: /amritsar|loharka|rajiv vihar|ranjit vihar|azad complex|gali no|punjab|location/i,
  },
};

const ALL_TOPICS = [
  'location', 'tandoori_nonveg', 'indian_nonveg_mains', 'tawa_mutton_fish',
  'chinese_nonveg', 'veg_starters_mains', 'biryani_rice_breads',
  'sizzlers_pasta_drinks', 'value_service', 'repeat',
];

const SUPPORTING_TOPICS = [
  'location', 'value_service', 'repeat',
];

// Socio-Economic Class Matrix (Amritsar / Loharka Road / Ranjit Vihar / Punjabi food lovers)
const PERSONAS = [
  { id: 'amritsar_foodie', cls: 'upper', text: 'a Punjabi food lover from Amritsar who came for smoky Chicken Tandoori, Butter Chicken and Keema Naan on Loharka Road, warm and appreciative tone' },
  { id: 'loharka_local', cls: 'mass', text: 'a local resident near Gali No. 3 Rajiv / Ranjit Vihar Amritsar, speaks plain and natural, short sentences, a little loose grammar is fine' },
  { id: 'family_dinner', cls: 'upper', text: 'a family dining out in Amritsar who loved having both veg paneer dishes and non-veg chicken/mutton curries under one roof' },
  { id: 'friends_chinese', cls: 'middle', text: 'friends hanging out over Chilli Chicken, Hakka Noodles, Chicken Pakora and cold shakes, upbeat and casual tone' },
  { id: 'blunt', cls: 'mass', text: 'a straightforward no-nonsense diner, few words, says only what tasted good and felt worth the money' },
  { id: 'regular', cls: 'middle', text: 'a regular guest who visits Superior Chicken on Loharka Road for consistent fresh taste and quick service' },
];

const WRITING_STYLES = [
  'neat spelling and proper grammar',
  'casual WhatsApp-style typing, relaxed',
  'all small letters, casual typing, no capital letters',
  'simple and direct everyday typing',
];

const HINGLISH_LEVELS = [
  'mostly Hindi words, only a few English words like Chicken Tandoori, Butter Chicken, tikka, chilli chicken, biryani, naan, sizzler, pasta',
  'half Hindi, half English words',
  'Hindi grammar but many common English words mixed in',
];

const OPENERS = [
  'start with what you ordered (Chicken Tandoori, Chicken Tikka, Butter Chicken, Tawa Chicken, Keema Kaleji, Chilli Chicken, Biryani or Sizzler)',
  'start with visiting Superior Chicken opposite Gali No. 3 on Loharka Road, Amritsar',
  'start with how wide the menu is across North Indian, Chinese, Sizzlers and Veg/Non-Veg dishes',
  'start with how smoky and juicy the tandoori starters tasted',
  'start in the middle of a thought, casually',
  'start with your plain verdict in your own words',
];

const MIDDLE_FLOWS = [
  'mention the smoky Chicken Tandoori, Afghani, Malai Tikka and Seekh Kababs served piping hot',
  'highlight the rich Butter Chicken, Karahi Chicken, Tawa Chicken, Keema Kaleji or Mutton Rogan Josh with Garlic/Keema Naan',
  'describe the zesty Chilli Chicken, Lemon Chicken, Noodles and crispy veg/non-veg Chinese starters',
  'talk about the variety of Chicken/Mutton Biryani, Sizzlers, Pasta, Soups and chilled Shakes',
];

const ENDINGS = [
  'end with a small heartfelt thanks to the Superior Chicken team',
  'end by saying you would recommend Superior Chicken to chicken lovers in Amritsar',
  'end by saying you will definitely visit or order again soon',
  'end with a short plain remark about leaving full and happy',
  'just stop naturally after your last point, no wrap-up line',
];

const BUYER_LINES = [
  'You ordered Chicken Tandoori, Butter Chicken and Garlic Naan here.',
  'You tried Tawa Chicken, Keema Kaleji and Keema Naan with gravy.',
  'You shared Chilli Chicken, Chicken Lollypop and Hakka Noodles with friends.',
  'You had Dal Makhni, Karahi Paneer and Paneer Malai Tikka with family.',
  'You tried the Superior Special Chicken Sizzler and Cold Coffee.',
];

// 3 length-varied tone samples per language (short, medium, long feel ke liye)
const EXAMPLES = {
  ENGLISH: [
    'Loved the smoky Chicken Tandoori and creamy Butter Chicken at Superior Chicken in Amritsar.',
    'Stopped on Loharka Road near Azad Complex for Chicken Malai Tikka, Chilli Chicken and Keema Naan, fresh taste and great variety.',
    'Visited Superior Chicken opposite Gali No. 3 in Rajiv Vihar on Loharka Road, Amritsar with friends and loved how huge the menu is. We ordered Chicken Afghani, Karahi Chicken, Chilli Chicken and Garlic Naan, and everything came out piping hot. From tandoori kababs and fish curry to veg paneer dishes, sizzlers and cold coffee, there is something for everyone at fair prices.',
  ],
  HINGLISH: [
    'loharka road amritsar me chicken tandoori aur butter chicken ka taste ekdum zabardast mila.',
    'azad complex ke paas Superior Chicken par Malai Tikka, Chilli Chicken aur Keema Naan khaya, taste fresh tha aur rate bhi sahi laga.',
    'rajiv vihar loharka road amritsar me friends ke saath Superior Chicken gaye the aur menu me itni variety dekh kar maza aa gaya. Humne Chicken Afghani, Karahi Chicken, Hakka Noodles aur Garlic Naan order kiya, sab garam aur tasty mila. Non-veg ke saath veg paneer, sizzlers aur shakes bhi available hain, dinner ke liye badhiya jagah hai.',
  ],
};

/* =====================================================================
   ENGINE  (Master Length Rotation + Single-Keyword Selection + Strict Alignment)
   ===================================================================== */
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const chance = (p) => Math.random() < p;
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);
const countWords = (t) => t.trim().split(/\s+/).filter(Boolean).length;

function pickWeighted(items) {
  const total = items.reduce((s, i) => s + i.w, 0);
  let r = Math.random() * total;
  for (const i of items) {
    if ((r -= i.w) <= 0) return i;
  }
  return items[0];
}

function pickModel(recentModels) {
  const flat = [];
  for (const sr of MODEL_SERIES) {
    const total = sr.variants.reduce((a, v) => a + v[1], 0);
    for (const [name, vw] of sr.variants) {
      if (recentModels.includes(name)) continue;
      flat.push({ name, series: sr.n, w: sr.w * (vw / total) });
    }
  }
  return pickWeighted(flat.length ? flat : [{ name: MODEL_SERIES[0].variants[0][0], series: MODEL_SERIES[0].n, w: 1 }]);
}

/* ---- Master Dynamic Length System (1 to 8 Lines · Forced Tier Rotation) ---- */
const LENGTHS = [
  { w: 11, lines: 1, bucket: 'short',  min: 9,  max: 15,  rule: 'STRICTLY ONE short line (1 crisp sentence, 10 to 15 words total). Be super brief and direct.' },
  { w: 20, lines: 2, bucket: 'short',  min: 16, max: 24,  rule: 'STRICTLY TWO short lines (1 to 2 crisp sentences, 17 to 23 words total). Keep it short and punchy.' },
  { w: 15, lines: 3, bucket: 'medium', min: 26, max: 35,  rule: 'THREE lines (2 natural sentences, 27 to 34 words total).' },
  { w: 16, lines: 4, bucket: 'medium', min: 37, max: 47,  rule: 'FOUR lines (3 sentences, 38 to 46 words total).' },
  { w: 11, lines: 5, bucket: 'medium', min: 49, max: 60,  rule: 'FIVE lines (3 to 4 sentences, 50 to 59 words total).' },
  { w: 12, lines: 6, bucket: 'long',   min: 62, max: 74,  rule: 'SIX detailed lines (4 sentences, 63 to 73 words total). Share concrete details about the dishes ordered, smoky flavour, menu variety and value.' },
  { w: 9,  lines: 7, bucket: 'long',   min: 75, max: 88,  rule: 'SEVEN detailed lines (4 to 5 sentences, 76 to 87 words total). Tell the full dining experience on Loharka Road Amritsar from the dishes ordered to taste, portions and service.' },
  { w: 6,  lines: 8, bucket: 'long',   min: 89, max: 105, rule: 'EIGHT rich lines (5 to 6 sentences, 90 to 103 words total). Write a thorough heartfelt dining story covering the visit, exact dishes tried, North Indian/Chinese variety, freshness and value.' },
];

const SERVER_LENGTHS = [];

function chooseLength(recent, minLines = 1) {
  const history = recent.length ? recent : SERVER_LENGTHS;
  const lastEntries = history.filter((r) => r && r.lines).slice(-3);
  const lastLines = lastEntries.map((r) => r.lines);
  const lastBucket = lastEntries.length
    ? lastEntries[lastEntries.length - 1].bucket ||
      (lastEntries[lastEntries.length - 1].lines <= 2
        ? 'short'
        : lastEntries[lastEntries.length - 1].lines <= 5
          ? 'medium'
          : 'long')
    : null;
  const recentBuckets = lastEntries.slice(-2).map(
    (r) => r.bucket || (r.lines <= 2 ? 'short' : r.lines <= 5 ? 'medium' : 'long')
  );

  let pool = LENGTHS.filter((x) => x.lines >= minLines);

  if (lastBucket) {
    const diffBucket = pool.filter((x) => x.bucket !== lastBucket);
    if (diffBucket.length) pool = diffBucket;
  }

  if (recentBuckets.length === 2 && recentBuckets[0] !== recentBuckets[1]) {
    const thirdBucket = pool.filter((x) => !recentBuckets.includes(x.bucket));
    if (thirdBucket.length && chance(0.82)) {
      pool = thirdBucket;
    }
  }

  const freshLines = pool.filter((x) => !lastLines.includes(x.lines));
  if (freshLines.length) pool = freshLines;

  return pickWeighted(pool);
}

function choosePersona(recent) {
  const lastVoices = recent.map((r) => r.voice).filter(Boolean).slice(-12);
  const lastClass = recent.map((r) => r.cls).filter(Boolean).slice(-2);

  let pool = PERSONAS.filter((v) => !lastVoices.includes(v.id));
  if (lastClass.length === 2 && lastClass[0] === lastClass[1]) {
    const diffClass = pool.filter((v) => v.cls !== lastClass[1]);
    if (diffClass.length) pool = diffClass;
  }
  return pick(pool.length ? pool : PERSONAS);
}

function chooseTopic(recent) {
  const last = recent.map((r) => r.topic).filter(Boolean).slice(-12);
  const pool = ALL_TOPICS.filter((t) => !last.includes(t));
  return TOPICS[pick(pool.length ? pool : ALL_TOPICS)];
}

// Single-keyword selection only
function chosenChips(body) {
  const labels = Array.isArray(body.selectedChips) ? body.selectedChips : [];
  const valid = labels.filter((l) => typeof l === 'string' && CHIPS[l]).slice(0, 1);
  return valid.map((l) => ({ label: l, ...CHIPS[l] }));
}

function chooseFrom(list, key, recent, n = 8) {
  const last = recent.map((r) => r[key]).filter((v) => v !== undefined && v !== null).slice(-n);
  const pool = list.filter((x) => !last.includes(x));
  return pick(pool.length ? pool : list);
}

const SERVER_KWS = [];

function chooseKeyword(recent, allowedList = SEO_KEYWORDS) {
  let used = recent.map((r) => r.seo).filter(Boolean).slice(-15);
  if (!used.length) used = SERVER_KWS.slice(-15);
  const pool = allowedList.filter((k) => !used.includes(k));
  return pick(pool.length ? pool : allowedList);
}

const BANNED_OPENINGS = [
  'Great', 'Best', 'Amazing', 'Excellent', 'Highly recommend', 'Bhai', 'Superb', 'Awesome', 'The staff here',
  'Outstanding', 'Fantastic', 'Wonderful', 'Perfect', 'Must visit', 'Trust me',
];

const AI_PHRASES = /seamless|hassle[- ]free|top[- ]notch|look no further|go-to|game[- ]changer|one[- ]stop|unparalleled|exceptional|impeccable|commendable|must[- ]visit|highly recommended|hands down|truly|delighted|kudos|—|–/i;

const DANGLING = new Set([
  'to', 'aur', 'ki', 'ke', 'ka', 'se', 'me', 'mein', 'par', 'pe', 'ko', 'toh',
  'and', 'but', 'the', 'a', 'an', 'of', 'in', 'on', 'for', 'with', 'at', 'that',
  'so', 'if', 'or', 'because', 'jo', 'jab', 'agar', 'lekin', 'ya', 'jaise', 'kyunki',
]);

const HINDI_WORDS = new Set([
  'hai', 'hain', 'nahi', 'nahin', 'bahut', 'bohot', 'bhot', 'mera', 'meri', 'mere', 'mujhe', 'hume',
  'aur', 'ki', 'ke', 'ka', 'ko', 'se', 'par', 'pe', 'tha', 'thi', 'kiya', 'mila', 'mil', 'gaya', 'gayi',
  'liya', 'wala', 'wale', 'jo', 'kaafi', 'accha', 'acha', 'achha', 'sach', 'yahan', 'yaha', 'kar', 'karke', 'raha',
  'rahe', 'rahi', 'laga', 'lagi', 'bilkul', 'ekdum', 'sab', 'kuch', 'koi', 'phir', 'fir', 'bhi', 'toh', 'lekin',
  'isliye', 'abhi', 'dekh', 'dekha', 'diya', 'dikhaya', 'samjhaya', 'sahi', 'khana', 'garam', 'aap', 'aapne',
  'paise', 'kam', 'jyada', 'zyada', 'badhiya', 'mast', 'yaar', 'mein', 'yeh', 'ye', 'woh', 'wo', 'ne', 'hu', 'hun', 'tak', 'wahan', 'sabse',
]);

const KW_STOP_WORDS = new Set([
  'superior', 'chicken', 'amritsar', 'loharka', 'road', 'rajiv', 'ranjit', 'vihar',
  'azad', 'complex', 'punjab', 'best', 'near', 'in', 'and', 'for',
]);

/* ------------------ Memory & 120-Review Anti-Repetition ------------------ */
const HISTORY = [];
const HITS = new Map();

const openingOf = (text) => text.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean).slice(0, 3).join(' ');
const wordSet = (t) =>
  new Set(
    t
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !KW_STOP_WORDS.has(w))
  );

function tooSimilar(text, recentOpenings) {
  const open = openingOf(text);
  if (recentOpenings.includes(open)) return true;
  const ws = wordSet(text);
  for (const h of HISTORY) {
    if (h.open === open) return true;
    if (ws.size < 7 || h.ws.size < 7) continue;
    let inter = 0;
    for (const w of ws) if (h.ws.has(w)) inter++;
    const union = ws.size + h.ws.size - inter || 1;
    if (inter / union > 0.36) return true;
  }
  return false;
}

function remember(text) {
  HISTORY.push({ open: openingOf(text), ws: wordSet(text) });
  while (HISTORY.length > HISTORY_SIZE) HISTORY.shift();
}

function rateLimited(request) {
  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const arr = (HITS.get(ip) || []).filter((t) => now - t < 5 * 60 * 1000);
  arr.push(now);
  HITS.set(ip, arr);
  if (HITS.size > 2000) {
    for (const [k, v] of HITS) if (!v.some((t) => now - t < 5 * 60 * 1000)) HITS.delete(k);
  }
  return arr.length > 35;
}

/* ------------------ Auto-Repair & Cleaning Pipeline ------------------ */
function scrubRobotic(text) {
  const startedUpper = /^[A-Z]/.test(text);
  let t = text
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/\btruly\s+/gi, '')
    .replace(/\bseamless(ly)?\b/gi, (m, ly) => (ly ? 'smoothly' : 'smooth'))
    .replace(/\bhassle[- ]free\b/gi, 'easy')
    .replace(/\btop[- ]notch\b/gi, 'very good')
    .replace(/\bexceptional(ly)?\b/gi, (m, ly) => (ly ? 'very' : 'very good'))
    .replace(/\bimpeccabl(e|y)\b/gi, (m, e) => (e === 'y' ? 'very well' : 'very good'))
    .replace(/\bcommendable\b/gi, 'good')
    .replace(/\bunparalleled\b/gi, 'very good')
    .replace(/\bgo-to\b/gi, 'favourite')
    .replace(/\bgame[- ]changer\b/gi, 'big plus')
    .replace(/\bone[- ]stop\b/gi, 'complete')
    .replace(/\bmust[- ]visit\b/gi, 'worth visiting')
    .replace(/\bhighly recommended\b/gi, 'recommended')
    .replace(/\bhands down,?\s*/gi, '')
    .replace(/\bdelighted\b/gi, 'happy')
    .replace(/\bkudos( to)?\b/gi, (m, to) => (to ? 'thanks to' : 'thanks'));
  t = t.replace(/\s{2,}/g, ' ').replace(/\s+([.,])/g, '$1').trim();
  if (startedUpper && /^[a-z]/.test(t)) t = t[0].toUpperCase() + t.slice(1);
  return t;
}

function cleanReview(text, useFullStop) {
  let t = text
    .replace(/[*#]/g, '')
    .replace(/^["'`\s]+|["'`\s]+$/g, '')
    .replace(/\s*\n+\s*/g, ' ')
    .replace(/[—–]/g, ', ');

  if (useFullStop) {
    t = t
      .replace(/!+/g, '.')
      .replace(/\.{2,}|…/g, '.')
      .replace(/\s+([.,])/g, '$1')
      .replace(/\.(?=[A-Za-z])/g, '. ')
      .replace(/\.\s*\./g, '.')
      .replace(/,\s*\./g, '.');
  } else {
    t = t
      .replace(/!+/g, ',')
      .replace(/\.{2,}|…/g, ' ')
      .replace(/\.\s+/g, ', ')
      .replace(/\.+$/g, '');
  }

  return t
    .replace(/,\s*,/g, ',')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function fixCutOff(text) {
  let parts = text.trim().replace(/[,\-\s]+$/g, '').split(/\s+/);
  while (parts.length > 5) {
    const last = parts[parts.length - 1].toLowerCase().replace(/[^a-z]/g, '');
    if (!DANGLING.has(last)) break;
    parts.pop();
    parts = parts.join(' ').replace(/[,\-\s]+$/g, '').split(/\s+/);
  }
  return parts.join(' ');
}

function trimToLimit(text, maxWords, stillOk) {
  const m = text.match(/^([\s\S]*?)([\s\uFE0F\u200D\p{Extended_Pictographic}]*)$/u);
  const core = m ? m[1].trim() : text;
  const tail = m ? m[2].trim() : '';
  const sentences = core.split(/(?<=[.,])\s+/).filter(Boolean);

  while (countWords(sentences.join(' ')) > maxWords && sentences.length > 2) {
    let removed = false;
    for (let i = sentences.length - 1; i >= 1; i--) {
      const test = sentences.filter((_, j) => j !== i).join(' ');
      if (!stillOk(test)) continue;
      sentences.splice(i, 1);
      removed = true;
      break;
    }
    if (!removed) break;
  }
  const out = sentences.join(' ');
  return tail ? `${out} ${tail}` : out;
}

function finalizeReview(text, useFullStop) {
  const m = text.match(/^([\s\S]*?)([\s\p{Extended_Pictographic}\uFE0F\u200D]*)$/u);
  let core = (m ? m[1] : text).replace(/[,;:\-\s]+$/g, '').trim();
  const tail = (m ? m[2] : '').replace(/\s+/g, '');

  if (useFullStop) {
    if (!/\.$/.test(core)) core += '.';
  } else {
    core = core.replace(/\.+$/g, '').trim();
  }
  return tail ? `${core} ${tail}` : core;
}

function looksCutOff(text) {
  const last = text.split(/\s+/).pop().toLowerCase().replace(/[^a-z]/g, '');
  return DANGLING.has(last) || /[,\-]$/.test(text.trim());
}

function hindiCount(text) {
  return text.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter((w) => HINDI_WORDS.has(w)).length;
}

function languageOk(text, language, words) {
  const h = hindiCount(text);
  if (language === 'HINGLISH') return h >= Math.max(2, Math.floor(words * 0.18));
  return h <= 2;
}

function startsBanned(text) {
  const t = text.trim().toLowerCase();
  return BANNED_OPENINGS.some((b) => t.startsWith(b.toLowerCase()));
}

/* ------------------ Compressed Prompt Builder (Menu-Locked + Length-Aware) ------------------ */
function buildPrompt(body, recent) {
  const language = body.language === 'HINGLISH' ? 'HINGLISH' : 'ENGLISH';
  const businessName = String(body.businessName || 'Superior Chicken').slice(0, 120);
  const category = String(body.category || 'NORTH INDIAN, CHINESE & TANDOORI CHICKEN RESTAURANT IN AMRITSAR').slice(0, 200);
  const description = String(
    body.description ||
      'Casual North Indian, Chinese and chicken-focused restaurant opposite Gali No. 3, Rajiv / Ranjit Vihar, opp. Azad Complex, Loharka Road, Amritsar, Punjab 143008 (open till 10:45 PM), serving Tandoori Chicken, Chicken Tikka, Afghani, Burrah, Seekh Kabab, Butter Chicken, Karahi Chicken, Tawa Chicken, Keema Kaleji, Mutton Rogan Josh, Fish Curry, Chilli Chicken, Noodles, Dal Makhni, Paneer dishes, Biryani, Keema Naan, Sizzlers, Pasta, Soups and Shakes.'
  ).slice(0, 600);
  const city = String(body.city || 'Loharka Road, Amritsar, Punjab').slice(0, 120);

  const recentModels = recent.map((r) => r.model).filter(Boolean).slice(-6);
  const chips = chosenChips(body);
  const activeChip = chips[0] || null;
  const isDishChip = Boolean(activeChip && activeChip.strictRule);

  const length = chooseLength(recent, 1);
  const isShort = length.bucket === 'short';
  const isLong = length.bucket === 'long';

  const picked = !isDishChip && !isShort && chance(0.58) ? pickModel(recentModels) : null;
  const model = picked ? picked.name : null;

  const persona = isDishChip
    ? { id: `chip_${activeChip.id}`, cls: 'middle', text: pick(activeChip.personas) }
    : choosePersona(recent);

  const primaryTopic = activeChip
    ? { id: activeChip.id, text: activeChip.text, must: activeChip.must, forbid: activeChip.forbid || null }
    : chooseTopic(recent);
  const extraChips = [];

  let bonusTopic = null;
  let secondBonusTopic = null;
  if (length.lines >= 4 && (isLong || chance(0.65))) {
    const bonusPool = isDishChip ? SUPPORTING_TOPICS : ALL_TOPICS;
    const recentTopics = recent.map((r) => r.topic).filter(Boolean).slice(-12);
    const freshPool = bonusPool.filter((t) => t !== primaryTopic.id && !recentTopics.includes(t));
    const candidateKey = pick(freshPool.length ? freshPool : bonusPool.filter((t) => t !== primaryTopic.id));
    if (candidateKey && TOPICS[candidateKey]) bonusTopic = TOPICS[candidateKey];

    if (isLong) {
      const secondPool = SUPPORTING_TOPICS.filter(
        (t) => t !== primaryTopic.id && (!bonusTopic || t !== bonusTopic.id)
      );
      const secondKey = pick(secondPool);
      if (secondKey && TOPICS[secondKey]) secondBonusTopic = TOPICS[secondKey];
    }
  }

  const opener = isDishChip
    ? pick(activeChip.openers)
    : chooseFrom(OPENERS, 'opener', recent, 9);
  const middleFlow = isDishChip
    ? pick(activeChip.middleFlows)
    : chooseFrom(MIDDLE_FLOWS, 'mid', recent, 5);
  const ending = chooseFrom(ENDINGS, 'ending', recent, 5);

  const hasSpellingSlip = chance(0.10);
  const style = hasSpellingSlip
    ? 'casual WhatsApp typing with 1 or 2 natural human spelling slips (like real diners typing fast on phone)'
    : pick(WRITING_STYLES);
  const useFullStop = chance(0.80);
  const hinglishLevel = pick(HINGLISH_LEVELS);
  const buyerLine = isShort
    ? ''
    : isDishChip
      ? pick(activeChip.buyerLines) + ' '
      : length.lines >= 3 && chance(0.5)
        ? pick(BUYER_LINES) + ' '
        : '';

  const mentionName = length.lines >= 3 && chance(0.45);
  const mentionStaff = false;
  const useEmoji = chance(0.08);

  const includeSeo = length.lines >= 2;
  const seo = chooseKeyword(recent, isDishChip ? activeChip.seoKeywords : SEO_KEYWORDS);
  const kwPlacement = pick(KEYWORD_PLACEMENTS);

  const languageBlock =
    language === 'HINGLISH'
      ? `LANGUAGE: HINGLISH = Hindi sentences typed in Roman/English letters like an Amritsar / Punjabi foodie on WhatsApp. Level: ${hinglishLevel}. Hindi grammar (hai, tha, kiya, mila, nahi, bahut, aur, ke liye). Dish/menu/SEO words can stay in English. Never write a full English sentence. No Devanagari.`
      : `LANGUAGE: Simple natural Indian English. Do not use Hindi words.`;

  const examples = shuffle(EXAMPLES[language]).map((e) => `- ${e}`).join('\n');

  const punctuationRule = useFullStop
    ? `- FULL STOPS: End every sentence with a full stop (.) and end the review with a full stop (.). No exclamation marks or dashes.`
    : `- NO FULL STOPS: Do NOT use a full stop (.) anywhere. Use commas, "aur"/"and", or natural flow.`;

  const prompt = `${languageBlock}

You are ${persona.text}. ${buyerLine}You ate at or ordered from this ${SHOP_WORD} for ${isDishChip ? activeChip.text : PRODUCT_WORD} and are writing a Google Maps review.
Business: ${businessName} (${city}) | ${category}
About: ${description}

Tone samples (feel only, never copy words/structure):
${examples}

THIS REVIEW:
- TARGET LENGTH (CRITICAL — DO NOT IGNORE): ${length.rule} You MUST stay strictly within ${length.min} to ${length.max} words.
- Main topic: ${primaryTopic.text}.
${isDishChip ? `- STRICT MENU BOUNDARY: ${activeChip.strictRule}` : ''}
${bonusTopic ? `- Also weave in a natural mention of ${bonusTopic.text}.` : '- Keep it focused strictly on the main topic.'}
${secondBonusTopic ? `- Since this is a longer review, also naturally touch on ${secondBonusTopic.text}.` : ''}
- Style: ${style}.
- Opening: ${opener}.
${length.lines >= 4 ? `- Middle flow: ${middleFlow}.` : ''}
${length.lines >= 3 ? `- Ending: ${ending}.` : '- Stop immediately after the short point — no extra wrap-up sentence.'}
${includeSeo ? `- SEO KEYWORD (MANDATORY): Naturally include the phrase "${seo}" ${kwPlacement}.` : '- Keep it ultra-brief; no need to force a long keyword phrase.'}
${mentionName ? `- Mention "Superior Chicken" once naturally.` : '- Do not repeat the full restaurant name.'}
${model ? `- You may mention ${model}.` : ''}
${mentionStaff ? `- Mention "${OWNER_NAME}" once naturally.` : '- Do not name any person.'}
${useEmoji ? '- One emoji at the very end is allowed.' : '- No emojis.'}

RULES:
- ONE single paragraph. No line breaks, bullets, or title.
${punctuationRule}
- Never start with: ${BANNED_OPENINGS.join(', ')}.
- Sound like a real human diner praising from the heart, not an ad. No hashtags, slogans, keyword stuffing, or heavy marketing words.
- MENU ACCURACY: Only mention dishes actually on Superior Chicken's menu (Tandoori/Afghani/Burrah/Malai Tikka/Seekh Kabab/Champ/Pakora, Butter/Karahi/Cream/Rahra/Handi/Patiala Chicken, Mutton Rogan Josh, Tawa Chicken/Meat, Keema Kaleji, Brain Curry, Fish Curry/Tikka, Chilli/Lemon Chicken, Manchurian, Noodles, Spring Roll, Veg & Paneer mains, Dal Makhni, Biryani, Pulao, Keema/Garlic/Butter Naan, Paranthas, Sizzlers, Pasta, Soups, Shakes & Mocktails).
- No fake facts: no other restaurant names, no exact rupee menu prices (like ₹250 or ₹480), no fake discount percentages.
- Complete thought only. Output ONLY the review text.`;

  return { prompt, length, persona, topic: primaryTopic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop };
}

async function callGemini(apiKey, payload, signal) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    }
  );
  const data = await res.json();
  return { res, data };
}

/* ------------------ Single-Shot Attempt + Auto-Repair ------------------ */
async function attempt(apiKey, body, recent, signal, strict = true) {
  const built = buildPrompt(body, recent);
  const { prompt, length, persona, topic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop } = built;

  const payload = {
    contents: [{ role: 'user', parts: [{ text: `Write the review for ${body.businessName || 'Superior Chicken'} now.` }] }],
    systemInstruction: { parts: [{ text: prompt }] },
    generationConfig: {
      temperature: 1.0,
      topP: 0.95,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
    },
  };

  try {
    const { res, data } = await callGemini(apiKey, payload, signal);
    if (!res.ok) return { ok: false, error: data?.error?.message || 'Gemini API request failed.' };

    const candidate = data.candidates?.[0];
    const parts = candidate?.content?.parts || [];
    const raw = parts.filter((p) => !p.thought).map((p) => p.text || '').join('');
    const usage = data.usageMetadata;

    if (!raw.trim()) return { ok: false, error: 'Empty response from Gemini.' };
    if (candidate?.finishReason === 'MAX_TOKENS') return { ok: false, error: 'Response was cut off.' };

    let review = scrubRobotic(raw);
    review = fixCutOff(cleanReview(review, useFullStop));
    if (looksCutOff(review)) return { ok: false, error: 'Review ended mid-sentence.' };

    const stillOk = (t) => topic.must.test(t) && extraChips.every((c) => c.must.test(t));

    let words = countWords(review);
    if (words > length.max + 4) {
      review = trimToLimit(review, length.max + 2, stillOk);
      words = countWords(review);
    }

    review = finalizeReview(review, useFullStop);
    words = countWords(review);

    const maxPad = length.bucket === 'short' ? (strict ? 3 : 6) : (strict ? 7 : 14);
    const minFactor = length.bucket === 'long' ? (strict ? 0.82 : 0.72) : (strict ? 0.78 : 0.68);
    const maxAllowed = length.max + maxPad;
    const minAllowed = Math.max(7, Math.floor(length.min * minFactor));

    if (words > maxAllowed) return { ok: false, error: 'Review too long for target length.' };
    if (words < minAllowed) return { ok: false, error: 'Review too short for target length.' };
    if (/[\u0900-\u097F]/.test(review)) return { ok: false, error: 'Devanagari used.' };
    if (AI_PHRASES.test(review)) return { ok: false, error: 'Robotic phrase used.' };
    if (startsBanned(review)) return { ok: false, error: 'Banned opening used.' };
    if (!languageOk(review, language, words)) return { ok: false, error: 'Wrong language style.' };
    if (!topic.must.test(review)) return { ok: false, error: 'Review missed the selected topic.' };
    if (topic.forbid && topic.forbid.test(review)) return { ok: false, error: 'Review mentioned an unrelated dish.' };
    if (extraChips.some((c) => !c.must.test(review))) return { ok: false, error: 'Review missed a selected keyword.' };

    const recentOpenings = recent.map((r) => r.open).filter(Boolean);
    if (tooSimilar(review, recentOpenings)) return { ok: false, error: 'Too similar to an earlier review.' };

    return {
      ok: true,
      review,
      usage,
      meta: {
        lines: length.lines,
        bucket: length.bucket,
        voice: persona.id,
        cls: persona.cls,
        topic: topic.id,
        opener,
        mid: middleFlow,
        ending,
        seo,
        model: model || null,
        open: openingOf(review),
      },
    };
  } catch (e) {
    return {
      ok: false,
      error: e?.name === 'AbortError' ? 'Request timed out.' : e?.message || 'Request failed.',
    };
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'API Key not configured.' }, { status: 500 });
    }
    if (rateLimited(request)) {
      return NextResponse.json({ error: 'Too many requests. Please wait a minute.' }, { status: 429 });
    }

    const recent = (Array.isArray(body.recentLengths) ? body.recentLengths : [])
      .filter((r) => r && typeof r === 'object')
      .slice(-RECENT_WINDOW);

    let lastError = 'Failed to generate review draft.';

    for (let round = 0; round < MAX_ROUNDS; round++) {
      const strict = round === 0;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), CALL_TIMEOUT_MS);

      const result = await attempt(apiKey, body, recent, controller.signal, strict);
      clearTimeout(timer);

      if (result.ok) {
        remember(result.review);
        SERVER_KWS.push(result.meta.seo);
        while (SERVER_KWS.length > SEO_KEYWORDS.length) SERVER_KWS.shift();
        SERVER_LENGTHS.push({ lines: result.meta.lines, bucket: result.meta.bucket });
        while (SERVER_LENGTHS.length > RECENT_WINDOW) SERVER_LENGTHS.shift();

        if (result.usage) {
          console.log(
            `[API Cost] ${MODEL} | In: ${result.usage.promptTokenCount} | Out: ${result.usage.candidatesTokenCount} | Total: ${result.usage.totalTokenCount}`
          );
        }
        return NextResponse.json({ review: result.review, meta: result.meta });
      }
      lastError = result.error;
    }

    throw new Error(lastError);
  } catch (error) {
    console.error('API Review Generation Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate review draft.' },
      { status: 500 }
    );
  }
}
