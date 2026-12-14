// Curated Ethiopian recipes. TheMealDB has an "Ethiopian" area but no recipes,
// so these live locally. Shape matches the normalized API recipe format.

const ethiopianRecipes = [
  {
    id: 'eth-1',
    title: 'Doro Wat',
    image: "https://live.staticflickr.com/66/230251590_c9b89fa445.jpg",
    category: 'Ethiopian',
    area: 'Ethiopia',
    tags: 'chicken,spicy,traditional,gluten-free',
    servings: 6,
    readyInMinutes: 90,
    ingredients: [
      { name: 'whole chicken, cut into pieces', measure: '1 (about 1.5 kg)' },
      { name: 'red onions, finely chopped', measure: '4 large' },
      { name: 'berbere spice', measure: '3 tbsp' },
      { name: 'niter kibbeh (spiced butter)', measure: '4 tbsp' },
      { name: 'garlic, minced', measure: '4 cloves' },
      { name: 'fresh ginger, grated', measure: '1 tbsp' },
      { name: 'turmeric', measure: '1 tsp' },
      { name: 'hard-boiled eggs', measure: '4' },
      { name: 'salt', measure: 'to taste' },
    ],
    instructions:
      'Peel and finely chop the onions — they should be minced almost to a pulp.\n' +
      'In a large heavy pot, cook the onions in niter kibbeh over low heat for 30-40 minutes, stirring often, until deep golden and jammy.\n' +
      'Add berbere, turmeric, garlic and ginger. Cook 5 minutes until fragrant.\n' +
      'Add the chicken pieces, turn to coat, and season with salt. Cover and simmer on low for 45-60 minutes, adding a little water if it dries out.\n' +
      'Add the peeled hard-boiled eggs in the last 15 minutes so they absorb the sauce.\n' +
      'Serve hot with injera, making sure plenty of sauce is spooned over everything.',
  },
  {
    id: 'eth-2',
    title: 'Tibs',
    image: "https://live.staticflickr.com/5171/5463800805_49be6fd519_b.jpg",
    category: 'Ethiopian',
    area: 'Ethiopia',
    tags: 'beef,spicy,quick',
    servings: 4,
    readyInMinutes: 30,
    ingredients: [
      { name: 'beef sirloin or tenderloin, cubed', measure: '500 g' },
      { name: 'red onions, thinly sliced', measure: '2' },
      { name: 'niter kibbeh', measure: '3 tbsp' },
      { name: 'berbere spice', measure: '1-2 tbsp' },
      { name: 'fresh rosemary, chopped', measure: '1 tbsp' },
      { name: 'garlic, minced', measure: '3 cloves' },
      { name: 'green bell pepper, sliced (optional)', measure: '1' },
      { name: 'salt and black pepper', measure: 'to taste' },
    ],
    instructions:
      'Cut beef into small bite-sized cubes and season with salt and pepper.\n' +
      'Heat niter kibbeh in a large skillet over high heat until shimmering.\n' +
      'Add beef in a single layer and sear 2-3 minutes without moving, until browned. Remove and set aside.\n' +
      'Lower heat, add onions and cook until softened, about 4 minutes. Add garlic, rosemary and berbere; cook 1 minute.\n' +
      'Return beef to the pan with any juices. Toss to coat and cook 2-3 minutes more for medium-rare.\n' +
      'Serve immediately with injera or rice.',
  },
  {
    id: 'eth-3',
    title: 'Kitfo',
    image: "https://live.staticflickr.com/3331/3232619131_0407de446e_b.jpg",
    category: 'Ethiopian',
    area: 'Ethiopia',
    tags: 'beef,raw,spicy,traditional',
    servings: 2,
    readyInMinutes: 15,
    ingredients: [
      { name: 'very lean ground beef (fillet or tenderloin)', measure: '400 g' },
      { name: 'niter kibbeh, room temperature', measure: '4 tbsp' },
      { name: 'mitmita spice (or berbere + cayenne)', measure: '1-2 tsp' },
      { name: 'fresh ginger, grated', measure: '1 tsp' },
      { name: 'garlic, minced', measure: '1 clove' },
      { name: 'kibbeh (toasted ethiopian spice blend)', measure: 'a pinch' },
      { name: 'salt', measure: 'to taste' },
    ],
    instructions:
      'Chill the ground beef in the freezer for 15 minutes so it stays firm.\n' +
      'Mince the beef very finely with a knife or food processor — it should be almost paste-like.\n' +
      'Warm the niter kibbeh slightly (do not melt it hot) and mix into the beef with mitmita, ginger, garlic, kibbeh and salt.\n' +
      'For "special kitfo" you can briefly sear the outside in a very hot pan for 30 seconds per side.\n' +
      'Serve immediately with fresh injera, rolled into balls with the spiced butter.',
  },
  {
    id: 'eth-4',
    title: 'Alicha',
    image: "https://live.staticflickr.com/3184/2769225277_05a1658112_b.jpg",
    category: 'Ethiopian',
    area: 'Ethiopia',
    tags: 'chicken,mild,comfort',
    servings: 4,
    readyInMinutes: 60,
    ingredients: [
      { name: 'chicken pieces', measure: '1 kg' },
      { name: 'potatoes, peeled and cubed', measure: '3' },
      { name: 'carrots, sliced', measure: '2' },
      { name: 'red onions, chopped', measure: '2 large' },
      { name: 'niter kibbeh', measure: '3 tbsp' },
      { name: 'turmeric', measure: '1 tbsp' },
      { name: 'ginger, minced', measure: '1 tbsp' },
      { name: 'garlic, minced', measure: '3 cloves' },
      { name: 'water or broth', measure: '2 cups' },
      { name: 'salt', measure: 'to taste' },
    ],
    instructions:
      'Cook the onions in niter kibbeh over medium heat until soft and golden, about 10 minutes.\n' +
      'Add turmeric, ginger and garlic; stir 1 minute.\n' +
      'Add chicken pieces and brown lightly, 5 minutes. Season with salt.\n' +
      'Pour in water or broth, cover and simmer 25 minutes.\n' +
      'Add potatoes and carrots, cover and simmer 20-25 minutes more until tender.\n' +
      'The sauce should be light yellow and gently spiced — alicha is the mild counterpart to doro wat. Serve with injera.',
  },
  {
    id: 'eth-5',
    title: 'Dora Wat (Mushroom Stew)',
    image: "https://live.staticflickr.com/7008/6699100637_de60fa8259.jpg",
    category: 'Ethiopian',
    area: 'Ethiopia',
    tags: 'vegetarian,spicy,stew',
    servings: 4,
    readyInMinutes: 45,
    ingredients: [
      { name: 'mushrooms, sliced (or green bell peppers)', measure: '500 g' },
      { name: 'red onions, finely chopped', measure: '3' },
      { name: 'berbere spice', measure: '2 tbsp' },
      { name: 'niter kibbeh or oil', measure: '3 tbsp' },
      { name: 'garlic, minced', measure: '3 cloves' },
      { name: 'fresh ginger, grated', measure: '1 tbsp' },
      { name: 'tomato paste', measure: '1 tbsp' },
      { name: 'water', measure: '1 cup' },
      { name: 'salt', measure: 'to taste' },
    ],
    instructions:
      'Cook the onions in niter kibbeh over low heat for 25-30 minutes until caramelized.\n' +
      'Add berbere and tomato paste; cook 3 minutes.\n' +
      'Add garlic, ginger and mushrooms (or peppers). Stir to coat and cook 5 minutes.\n' +
      'Pour in water, season with salt, cover and simmer 15 minutes until the sauce thickens.\n' +
      'Serve with injera alongside other wat dishes.',
  },
  {
    id: 'eth-6',
    title: 'Gomen (Collard Greens)',
    image: "https://live.staticflickr.com/7354/10832264326_c238bc9fa2.jpg",
    category: 'Ethiopian',
    area: 'Ethiopia',
    tags: 'vegetarian,greens,side',
    servings: 4,
    readyInMinutes: 40,
    ingredients: [
      { name: 'collard greens, stems removed and chopped', measure: '1 large bunch' },
      { name: 'red onions, diced', measure: '1 large' },
      { name: 'niter kibbeh', measure: '3 tbsp' },
      { name: 'garlic, minced', measure: '3 cloves' },
      { name: 'fresh ginger, grated', measure: '1 tbsp' },
      { name: 'green chilies, chopped (optional)', measure: '1-2' },
      { name: 'salt and black pepper', measure: 'to taste' },
    ],
    instructions:
      'Blanch the chopped collard greens in boiling salted water for 3-4 minutes, then drain and roughly chop.\n' +
      'Heat niter kibbeh in a pot and cook the onions until soft, about 8 minutes.\n' +
      'Add garlic, ginger and chilies; cook 1 minute.\n' +
      'Add the greens, season with salt and pepper, and stir to combine.\n' +
      'Cover and simmer on low for 15-20 minutes, stirring occasionally, until very tender.\n' +
      'Serve as a side with injera and wat dishes.',
  },
  {
    id: 'eth-7',
    title: 'Misir Wat (Red Lentil Stew)',
    image: "https://upload.wikimedia.org/wikipedia/commons/a/a8/Misir_Wat_in_Pot.jpg",
    category: 'Ethiopian',
    area: 'Ethiopia',
    tags: 'vegan,spicy,lentils',
    servings: 4,
    readyInMinutes: 45,
    ingredients: [
      { name: 'red lentils, rinsed', measure: '1.5 cups' },
      { name: 'red onions, finely chopped', measure: '2' },
      { name: 'berbere spice', measure: '2 tbsp' },
      { name: 'oil or niter kibbeh', measure: '3 tbsp' },
      { name: 'garlic, minced', measure: '3 cloves' },
      { name: 'fresh ginger, grated', measure: '1 tbsp' },
      { name: 'tomatoes, diced', measure: '2' },
      { name: 'water', measure: '4 cups' },
      { name: 'salt and lemon juice', measure: 'to taste' },
    ],
    instructions:
      'Cook onions in oil over low heat for 20-25 minutes until deeply golden.\n' +
      'Add berbere, garlic and ginger; cook 2 minutes.\n' +
      'Add tomatoes and cook until they break down, about 5 minutes.\n' +
      'Add lentils and water, season with salt, bring to a boil.\n' +
      'Reduce to a simmer and cook 20-25 minutes, stirring occasionally, until lentils are completely soft and the stew is thick.\n' +
      'Finish with a squeeze of lemon. Serve with injera.',
  },
  {
    id: 'eth-8',
    title: 'Shiro Wat',
    image: "https://live.staticflickr.com/3763/11354785095_eacc4c21ba_b.jpg",
    category: 'Ethiopian',
    area: 'Ethiopia',
    tags: 'vegan,spicy,chickpea',
    servings: 4,
    readyInMinutes: 40,
    ingredients: [
      { name: 'chickpea flour (besan)', measure: '1 cup' },
      { name: 'red onions, finely chopped', measure: '2' },
      { name: 'berbere spice', measure: '2 tbsp' },
      { name: 'oil or niter kibbeh', measure: '3 tbsp' },
      { name: 'garlic, minced', measure: '3 cloves' },
      { name: 'fresh ginger, grated', measure: '1 tbsp' },
      { name: 'water', measure: '4 cups' },
      { name: 'salt', measure: 'to taste' },
    ],
    instructions:
      'Cook onions in oil over low heat for 20-25 minutes until caramelized.\n' +
      'Add berbere, garlic and ginger; cook 2 minutes.\n' +
      'Whisk the chickpea flour into 1 cup of water until smooth, then add to the pot along with the remaining water.\n' +
      'Bring to a gentle simmer, whisking constantly for the first few minutes to prevent lumps.\n' +
      'Season with salt and simmer 15-20 minutes, stirring often, until thick and velvety.\n' +
      'Serve with injera.',
  },
  {
    id: 'eth-9',
    title: 'Fosolia (Green Beans & Carrots)',
    image: "https://live.staticflickr.com/5308/5743658598_f6e3588598_b.jpg",
    category: 'Ethiopian',
    area: 'Ethiopia',
    tags: 'vegan,vegetables,side',
    servings: 4,
    readyInMinutes: 35,
    ingredients: [
      { name: 'green beans, trimmed and cut', measure: '400 g' },
      { name: 'carrots, julienned', measure: '3' },
      { name: 'potatoes, cubed', measure: '2' },
      { name: 'onions, chopped', measure: '2' },
      { name: 'niter kibbeh or oil', measure: '3 tbsp' },
      { name: 'berbere spice', measure: '1 tsp' },
      { name: 'garlic, minced', measure: '2 cloves' },
      { name: 'water', measure: '1 cup' },
      { name: 'salt', measure: 'to taste' },
    ],
    instructions:
      'Heat oil in a pot and cook onions until soft, about 8 minutes.\n' +
      'Add garlic and berbere; cook 1 minute.\n' +
      'Add potatoes, carrots and green beans with water and salt.\n' +
      'Cover and simmer 15-20 minutes until vegetables are tender but still colorful.\n' +
      'Serve as a side dish with injera.',
  },
  {
    id: 'eth-10',
    title: 'Kinche (Cracked Wheat Pilaf)',
    image: "https://live.staticflickr.com/7187/6965309849_e10796fbd2_b.jpg",
    category: 'Ethiopian',
    area: 'Ethiopia',
    tags: 'vegan,grain,side',
    servings: 4,
    readyInMinutes: 30,
    ingredients: [
      { name: 'cracked wheat (koroset)', measure: '2 cups' },
      { name: 'onions, diced', measure: '2' },
      { name: 'niter kibbeh', measure: '3 tbsp' },
      { name: 'berbere or curry powder', measure: '1 tsp' },
      { name: 'garlic, minced', measure: '2 cloves' },
      { name: 'vegetable oil', measure: '2 tbsp' },
      { name: 'salt', measure: 'to taste' },
    ],
    instructions:
      'Rinse the cracked wheat and soak in warm water for 10 minutes, then drain.\n' +
      'Heat oil in a pot and cook onions until golden, about 8 minutes.\n' +
      'Add garlic and spice; cook 1 minute.\n' +
      'Add the drained cracked wheat and stir to coat with the oil and onions.\n' +
      'Pour in enough water to cover by 1 cm, season with salt, cover and simmer 15-20 minutes until tender and fluffy.\n' +
      'Fluff with a fork and serve alongside wat dishes.',
  },
  {
    id: 'eth-11',
    title: 'Ful Medames',
    image: "https://upload.wikimedia.org/wikipedia/commons/b/bf/Ful_medames_%28arabic_meal%29.jpg",
    category: 'Ethiopian',
    area: 'Ethiopia',
    tags: 'vegan,beans,breakfast',
    servings: 4,
    readyInMinutes: 60,
    ingredients: [
      { name: 'dried fava beans, soaked overnight', measure: '2 cups' },
      { name: 'onions, finely chopped', measure: '1' },
      { name: 'garlic, minced', measure: '3 cloves' },
      { name: 'cumin', measure: '1 tsp' },
      { name: 'lemon juice', measure: '3 tbsp' },
      { name: 'olive oil', measure: '3 tbsp' },
      { name: 'berbere or chili flakes (optional)', measure: 'a pinch' },
      { name: 'salt', measure: 'to taste' },
    ],
    instructions:
      'Drain the soaked fava beans and simmer in fresh water for 45-60 minutes until very soft.\n' +
      'Drain, reserving some cooking liquid. Mash lightly with a fork, keeping some texture.\n' +
      'Sauté onion in olive oil until soft, add garlic and cumin, cook 1 minute.\n' +
      'Combine beans with the onion mixture, lemon juice, salt and a splash of cooking liquid.\n' +
      'Serve warm with injera, hard-boiled eggs and optionally a drizzle of berbere oil.',
  },
  {
    id: 'eth-12',
    title: 'Azifa (Spiced Lentil Salad)',
    image: "https://upload.wikimedia.org/wikipedia/commons/6/64/Azifa_GFA9.jpg",
    category: 'Ethiopian',
    area: 'Ethiopia',
    tags: 'vegan,spicy,salad,fast',
    servings: 4,
    readyInMinutes: 25,
    ingredients: [
      { name: 'yellow lentils', measure: '1 cup' },
      { name: 'red onions, finely diced', measure: '1' },
      { name: 'berbere spice', measure: '1-2 tbsp' },
      { name: ' dijon mustard', measure: '1 tbsp' },
      { name: 'fresh ginger, grated', measure: '1 tsp' },
      { name: 'lemon juice', measure: '3 tbsp' },
      { name: 'olive oil', measure: '3 tbsp' },
      { name: 'fresh cilantro, chopped', measure: 'a handful' },
      { name: 'salt', measure: 'to taste' },
    ],
    instructions:
      'Rinse lentils and simmer in water for 15-20 minutes until just tender — do not overcook. Drain and let cool.\n' +
      'Whisk lemon juice, olive oil, mustard, berbere, ginger and salt into a dressing.\n' +
      'Toss the cooled lentils with onion, cilantro and the dressing.\n' +
      'Chill 30 minutes to let flavors meld. Serve cold or at room temperature with injera.',
  },
  {
    id: 'eth-13',
    title: 'Niter Kibbeh (Spiced Butter)',
    image: "https://live.staticflickr.com/65535/51995300201_8ea1b8129f_b.jpg",
    category: 'Ethiopian',
    area: 'Ethiopia',
    tags: 'condiment,spiced-butter',
    servings: 8,
    readyInMinutes: 20,
    ingredients: [
      { name: 'unsalted butter', measure: '500 g' },
      { name: 'yellow onions, finely minced', measure: '1' },
      { name: 'garlic, minced', measure: '4 cloves' },
      { name: 'fresh ginger, grated', measure: '1 tbsp' },
      { name: 'berbere spice', measure: '1 tbsp' },
      { name: 'cinnamon stick or ground', measure: '1 tsp' },
      { name: 'cardamom pods, lightly crushed', measure: '4' },
      { name: 'cloves', measure: '3' },
    ],
    instructions:
      'Melt the butter in a heavy pot over medium-low heat.\n' +
      'Add onion, garlic, ginger and whole spices. Simmer gently for 15-20 minutes, stirring often, until the milk solids turn golden brown and the butter is fragrant.\n' +
      'Do not let it burn — low and slow is essential.\n' +
      'Strain through cheesecloth into a jar, pressing solids to extract all the spiced butter.\n' +
      'Store refrigerated for up to 1 month. Use in wat dishes, tibs and kitfo.',
  },
  {
    id: 'eth-14',
    title: 'Injera (Teff Flatbread)',
    image: "https://live.staticflickr.com/2933/14446941543_a29361d63e_b.jpg",
    category: 'Ethiopian',
    area: 'Ethiopia',
    tags: 'vegan,bread,fermented',
    servings: 8,
    readyInMinutes: 2880,
    ingredients: [
      { name: 'teff flour', measure: '2 cups' },
      { name: 'warm water', measure: '3 cups' },
      { name: 'salt', measure: '1/2 tsp' },
    ],
    instructions:
      'Whisk teff flour with 2 cups warm water into a smooth, pourable batter (like heavy cream).\n' +
      'Cover loosely and ferment at room temperature for 2-3 days, stirring twice daily, until bubbly and sour-smelling.\n' +
      'Heat a mitad or non-stick griddle over medium-high until very hot.\n' +
      'Pour a ladleful of batter and swirl to form a thin round. Cook 1-2 minutes until the surface is full of holes and edges lift.\n' +
      'Slide onto a plate — injera is never flipped. Stack cooked injera wrapped in a cloth to keep soft.\n' +
      'Serve as the base for all wat dishes.',
  },
];

export default ethiopianRecipes;
