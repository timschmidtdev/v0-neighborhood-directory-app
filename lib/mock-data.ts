import type { Household, PendingSignup } from "./types";

export const MOCK_HOUSEHOLDS: Household[] = [
  {
    id: "h1",
    address: "42 Rustic Lodge",
    phone: "(555) 234-5678",
    notes: "Two dogs: Biscuit & Mochi. Kids: Emma (8), Jack (5).",
    bookClubMember: true,
    people: [
      { id: "p1", name: "Sarah Chen", email: "sarah@rustic42.com", cell: "(555) 234-5679" },
      { id: "p2", name: "David Chen", email: "david@rustic42.com", cell: "(555) 234-5680" },
    ],
    sharedItems: [
      {
        id: "si1",
        householdId: "h1",
        title: "Extension Ladder (24 ft)",
        description: "Aluminum extension ladder, great condition. Happy to lend for weekend projects.",
        category: "Home Improvement",
        photos: ["/placeholder.svg"],
      },
      {
        id: "si2",
        householdId: "h1",
        title: "Kids' Bicycle (16\")",
        description: "Pink bike with training wheels, fits ages 4–6. No longer needed!",
        category: "Toys",
        photos: ["/placeholder.svg"],
      },
    ],
    recommendations: [
      {
        id: "r1",
        householdId: "h1",
        name: "Tony's Tiling & Grout",
        description: "Tony redid our bathroom — meticulous work, reasonable price, and he cleaned up perfectly.",
        category: "Contractors",
      },
      {
        id: "r2",
        householdId: "h1",
        name: "Pho Saigon Garden",
        description: "Best pho in town. The No. 9 special with extra basil is a must-try.",
        category: "Restaurants",
      },
    ],
    recipes: [
      {
        id: "rec1",
        householdId: "h1",
        title: "Grandma's Banana Bread",
        category: "Baking",
        ingredients: ["3 ripe bananas", "1/3 cup melted butter", "3/4 cup sugar", "1 egg", "1 tsp vanilla", "1 tsp baking soda", "pinch of salt", "1.5 cups flour"],
        instructions: "Preheat oven to 350°F. Mash bananas in a bowl. Mix in butter, sugar, egg, and vanilla. Stir in baking soda and salt. Fold in flour until just combined. Pour into a greased loaf pan. Bake 55–60 minutes until a toothpick comes out clean.",
        photo: "/placeholder.svg",
      },
    ],
  },
  {
    id: "h2",
    address: "17 Oak Lane",
    phone: "(555) 345-6789",
    notes: "Cat named Pepper. We travel often — happy to water plants in exchange!",
    bookClubMember: false,
    people: [
      { id: "p3", name: "Marcus Williams", email: "marcus@oak17.com", cell: "(555) 345-6790" },
      { id: "p4", name: "Priya Williams", email: "priya@oak17.com", cell: "(555) 345-6791" },
    ],
    sharedItems: [
      {
        id: "si3",
        householdId: "h2",
        title: "Stand Mixer",
        description: "KitchenAid 5-qt. Available to borrow for big baking days.",
        category: "Home Improvement",
        photos: ["/placeholder.svg"],
      },
      {
        id: "si4",
        householdId: "h2",
        title: "Crafting Supplies Box",
        description: "Yarn, fabric scraps, buttons, ribbons — all free to a good home.",
        category: "Craft",
        photos: [],
      },
    ],
    recommendations: [
      {
        id: "r3",
        householdId: "h2",
        name: "Green Thumb Landscaping",
        description: "Mike and his crew completely transformed our backyard. Reliable, communicative, and fair pricing.",
        category: "Home Services",
      },
    ],
    recipes: [
      {
        id: "rec2",
        householdId: "h2",
        title: "Mango Lassi",
        category: "Drinks",
        ingredients: ["2 cups plain yogurt", "1 cup mango pulp", "1/4 cup milk", "2 tbsp sugar", "pinch of cardamom", "ice"],
        instructions: "Blend all ingredients together until smooth. Taste and adjust sweetness. Serve immediately over ice. Garnish with a sprinkle of cardamom.",
        photo: "/placeholder.svg",
      },
      {
        id: "rec3",
        householdId: "h2",
        title: "Spiced Chickpea Appetizer",
        category: "Appetizers",
        ingredients: ["2 cans chickpeas (drained)", "2 tbsp olive oil", "1 tsp cumin", "1 tsp smoked paprika", "1/2 tsp turmeric", "salt & pepper"],
        instructions: "Toss chickpeas with oil and spices. Spread on a baking sheet. Roast at 400°F for 25–30 minutes, shaking halfway, until crispy.",
      },
    ],
  },
  {
    id: "h3",
    address: "8 Birch Court",
    phone: "(555) 456-7890",
    notes: "Beehives in backyard — local honey available in season! Quiet hours after 9pm please.",
    bookClubMember: true,
    people: [
      { id: "p5", name: "Linda Okafor", email: "linda@birch8.com", cell: "(555) 456-7891" },
    ],
    sharedItems: [
      {
        id: "si5",
        householdId: "h3",
        title: "Electric Tiller",
        description: "Great for garden beds. Requires a heavy-duty extension cord (not included).",
        category: "Yard",
        photos: ["/placeholder.svg"],
      },
    ],
    recommendations: [
      {
        id: "r4",
        householdId: "h3",
        name: "Rivera's Roofing",
        description: "Fixed our roof after the big storm last fall. Showed up on time, no surprises on the bill.",
        category: "Contractors",
      },
      {
        id: "r5",
        householdId: "h3",
        name: "The Cozy Kettle Café",
        description: "Perfect for a quiet morning. The lavender latte and scones are heavenly.",
        category: "Restaurants",
      },
    ],
    recipes: [
      {
        id: "rec4",
        householdId: "h3",
        title: "Honey Glazed Carrots",
        category: "Mains",
        ingredients: ["1 lb carrots", "2 tbsp local honey", "1 tbsp butter", "salt", "fresh thyme"],
        instructions: "Peel and slice carrots on the diagonal. Sauté in butter over medium heat for 5 min. Add honey and a splash of water. Cook 5 more minutes until glazed. Season and top with thyme.",
      },
      {
        id: "rec5",
        householdId: "h3",
        title: "Lemon Ricotta Cookies",
        category: "Desserts",
        ingredients: ["2.5 cups flour", "1 tsp baking powder", "1 tsp salt", "1 stick butter", "2 cups sugar", "2 eggs", "15 oz ricotta", "3 tbsp lemon juice", "1 lemon zest"],
        instructions: "Cream butter and sugar. Beat in eggs, ricotta, lemon juice, and zest. Fold in dry ingredients. Drop by tablespoon onto parchment-lined sheets. Bake at 375°F for 15 min. Drizzle with lemon glaze when cool.",
        photo: "/placeholder.svg",
      },
    ],
  },
  {
    id: "h4",
    address: "31 Elm Drive",
    phone: "(555) 567-8901",
    notes: "Three kids (ages 3, 7, 10). We have a backyard pool — neighbors welcome in summer!",
    bookClubMember: false,
    people: [
      { id: "p6", name: "Tom Reyes", email: "tom@elm31.com", cell: "(555) 567-8902" },
      { id: "p7", name: "Angela Reyes", email: "angela@elm31.com", cell: "(555) 567-8903" },
      { id: "p8", name: "Carlos Reyes", email: "carlos@elm31.com", cell: "(555) 567-8904" },
    ],
    sharedItems: [
      {
        id: "si6",
        householdId: "h4",
        title: "Bounce House (blower incl.)",
        description: "Perfect for birthday parties. Fits kids up to age 8. Includes blower and stakes.",
        category: "Toys",
        photos: ["/placeholder.svg"],
      },
      {
        id: "si7",
        householdId: "h4",
        title: "Hedge Trimmer",
        description: "Corded electric, works great. We only need it a couple times a year.",
        category: "Yard",
        photos: [],
      },
    ],
    recommendations: [
      {
        id: "r6",
        householdId: "h4",
        name: "Bella's Cleaning Service",
        description: "Bella and her team are thorough, trustworthy, and very reasonably priced.",
        category: "Home Services",
      },
    ],
    recipes: [
      {
        id: "rec6",
        householdId: "h4",
        title: "Slow Cooker Pozole",
        category: "Mains",
        ingredients: ["2 lbs pork shoulder", "2 cans hominy", "4 cups chicken broth", "1 can green chiles", "1 onion (diced)", "4 garlic cloves", "1 tbsp cumin", "1 tsp oregano", "salt"],
        instructions: "Combine all ingredients in a slow cooker. Cook on low 8 hours or high 4 hours. Shred pork with forks. Serve with shredded cabbage, lime, radish, and tortillas.",
        photo: "/placeholder.svg",
      },
    ],
  },
  // h5 = current user's household
  {
    id: "h5",
    address: "15 Willow Way",
    phone: "(555) 678-9012",
    notes: "Friendly corgi named Pretzel. We compost — happy to take your kitchen scraps!",
    bookClubMember: false,
    people: [
      { id: "p9", name: "Jordan Park", email: "jordan@willow15.com", cell: "(555) 678-9013" },
      { id: "p10", name: "Sam Park", email: "sam@willow15.com", cell: "(555) 678-9014" },
    ],
    sharedItems: [
      {
        id: "si8",
        householdId: "h5",
        title: "Folding Tables (2x)",
        description: "6-foot folding tables, great for parties or garage sales.",
        category: "Home Improvement",
        photos: [],
      },
    ],
    recommendations: [
      {
        id: "r7",
        householdId: "h5",
        name: "Park & Sons Painting",
        description: "Painted our entire interior in 3 days — no runs, no mess, and the color matching was perfect.",
        category: "Contractors",
      },
      {
        id: "r8",
        householdId: "h5",
        name: "Sophie M.",
        description: "Wonderful with kids of all ages. CPR certified, very responsible, and the kids adore her.",
        category: "Baby Sitters",
      },
    ],
    recipes: [
      {
        id: "rec7",
        householdId: "h5",
        title: "Quick Kimchi Pancakes",
        category: "Appetizers",
        ingredients: ["1 cup flour", "1 cup kimchi (chopped)", "1/2 cup kimchi brine", "1 egg", "2 green onions", "oil for frying"],
        instructions: "Mix flour, kimchi brine, and egg into a batter. Fold in kimchi and green onions. Heat oil in a skillet. Pour in batter for each pancake. Cook 3 min per side until golden. Serve with soy dipping sauce.",
      },
    ],
  },
];

export const MOCK_PENDING_SIGNUPS: PendingSignup[] = [
  { id: "ps1", name: "Robert Kim", email: "robert@example.com", requestedAt: "2024-05-10", status: "pending" },
  { id: "ps2", name: "Fatima Hassan", email: "fatima@example.com", requestedAt: "2024-05-12", status: "pending" },
  { id: "ps3", name: "George Tremblay", email: "george@example.com", requestedAt: "2024-05-14", status: "pending" },
];

export const CURRENT_USER_ID = "u1";
export const CURRENT_USER_HOUSEHOLD_ID = "h5";
