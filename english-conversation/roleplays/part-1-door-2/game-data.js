window.CoffeeShopGameData = {
  vocabulary: [
    { id: 'water-word', en: 'Water', vi: 'Nước', scenarios: [1], role: 'both', audioAvailable: true },
    { id: 'tea-word', en: 'Tea', vi: 'Trà', scenarios: [1, 2, 3], role: 'both', audioAvailable: true },
    { id: 'coffee-word', en: 'Coffee', vi: 'Cà phê', scenarios: [1, 2, 3], role: 'both', audioAvailable: true },
    { id: 'milk-word', en: 'Milk', vi: 'Sữa', scenarios: [1, 2, 3], role: 'both', audioAvailable: true },
    { id: 'sugar-word', en: 'Sugar', vi: 'Đường', scenarios: [1, 2, 3], role: 'both', audioAvailable: true },
    { id: 'hello', en: 'Hello!', vi: 'Xin chào!', scenarios: [1, 2, 3], role: 'both', audioAvailable: true },
    { id: 'good-morning', en: 'Good morning!', vi: 'Chào buổi sáng!', scenarios: [1, 2], role: 'server', audioAvailable: true },
    { id: 'good-afternoon', en: 'Good afternoon!', vi: 'Chào buổi chiều!', scenarios: [1, 2], role: 'server', audioAvailable: true },
    { id: 'welcome', en: 'Welcome!', vi: 'Chào mừng!', scenarios: [1, 3], role: 'server', audioAvailable: true },
    { id: 'goodbye', en: 'Goodbye!', vi: 'Tạm biệt!', scenarios: [1, 3], role: 'both', audioAvailable: true },
    { id: 'thank-you', en: 'Thank you!', vi: 'Cảm ơn!', scenarios: [1, 2, 3], role: 'both', audioAvailable: true },
    { id: 'youre-welcome', en: "You're welcome!", vi: 'Không có gì!', scenarios: [1, 3], role: 'server', audioAvailable: true },
    { id: 'coffee-or-tea', en: 'Coffee or tea?', vi: 'Cà phê hay trà?', scenarios: [1, 2], role: 'server', audioAvailable: true },
    { id: 'tea-or-coffee', en: 'Tea or coffee?', vi: 'Trà hay cà phê?', scenarios: [1, 3], role: 'server', audioAvailable: true },
    { id: 'milk-or-sugar', en: 'Milk or sugar?', vi: 'Sữa hay đường?', scenarios: [1, 2, 3], role: 'server', audioAvailable: true },
    { id: 'more-milk', en: 'More milk?', vi: 'Thêm sữa không?', scenarios: [2], role: 'server', audioAvailable: true },
    { id: 'water-please', en: 'Water, please.', vi: 'Cho tôi nước, làm ơn.', scenarios: [1], role: 'customer', audioAvailable: true },
    { id: 'coffee-please', en: 'Coffee, please.', vi: 'Cho tôi cà phê, làm ơn.', scenarios: [1, 2], role: 'customer', audioAvailable: true },
    { id: 'tea-please', en: 'Tea, please!', vi: 'Cho tôi trà, làm ơn.', scenarios: [1], role: 'customer', audioAvailable: true },
    { id: 'coffee-and-tea', en: 'Coffee and tea, please.', vi: 'Cho tôi cà phê và trà.', scenarios: [1], role: 'customer', audioAvailable: true },
    { id: 'coffee-with-milk', en: 'Coffee with milk, please.', vi: 'Cho tôi cà phê với sữa.', scenarios: [2], role: 'customer', audioAvailable: true },
    { id: 'coffee-with-sugar', en: 'Coffee with sugar, please.', vi: 'Cho tôi cà phê với đường.', scenarios: [2], role: 'customer', audioAvailable: true },
    { id: 'no-coffee-thank-you', en: 'No coffee, thank you.', vi: 'Không cà phê, cảm ơn.', scenarios: [1, 3], role: 'customer', audioAvailable: true },
    { id: 'no-milk-no-sugar', en: 'No milk and no sugar, please.', vi: 'Không sữa và không đường, làm ơn.', scenarios: [3], role: 'customer', audioAvailable: true },
    { id: 'thank-you-goodbye', en: 'Thank you, goodbye!', vi: 'Cảm ơn, tạm biệt!', scenarios: [3], role: 'customer', audioAvailable: true }
  ],
  menuItems: {
    water: { id: 'water', en: 'Water', vi: 'Nước', icon: '💧' },
    tea: { id: 'tea', en: 'Tea', vi: 'Trà', icon: '🍵' },
    coffee: { id: 'coffee', en: 'Coffee', vi: 'Cà phê', icon: '☕' },
    milk: { id: 'milk', en: 'Milk', vi: 'Sữa', icon: '🥛' },
    sugar: { id: 'sugar', en: 'Sugar', vi: 'Đường', icon: '🧂' },
    orangeJuice: { id: 'orangeJuice', en: 'Orange Juice', vi: 'Nước cam', icon: '🍊' }
  },
  scenarios: [
    {
      id: 'welcome-guest',
      number: 1,
      title: 'Welcome a Guest',
      difficulty: 'Very Easy',
      situation: 'A customer enters a coffee shop. The server welcomes the customer and offers drinks.',
      orderNote: ['One glass of water.', 'One cup of tea.'],
      customerPhrases: ['hello', 'water-please', 'tea-please', 'thank-you'],
      optionalCustomerPhrases: ['tea-please', 'no-coffee-thank-you'],
      serverPhrases: ['hello', 'welcome', 'coffee-or-tea', 'tea-or-coffee', 'milk-or-sugar', 'good-morning', 'good-afternoon', 'youre-welcome', 'goodbye'],
      menu: ['water', 'tea', 'coffee', 'milk', 'orangeJuice'],
      expected: { items: { water: 1, tea: 1 }, milk: 'not-set', sugar: 'not-set' }
    },
    {
      id: 'choose-your-drink',
      number: 2,
      title: 'Choose Your Drink',
      difficulty: 'Easy',
      situation: 'The customer wants coffee with milk and sugar.',
      orderNote: ['One coffee.', 'Milk.', 'Sugar.'],
      customerPhrases: ['hello', 'coffee-please', 'coffee-with-milk', 'coffee-with-sugar', 'thank-you'],
      optionalCustomerPhrases: ['coffee-please'],
      serverPhrases: ['good-morning', 'good-afternoon', 'coffee-or-tea', 'tea-or-coffee', 'milk-or-sugar', 'more-milk', 'thank-you'],
      menu: ['water', 'tea', 'coffee', 'milk', 'sugar'],
      expected: { items: { coffee: 1, milk: 1, sugar: 1 }, milk: 'yes', sugar: 'yes' }
    },
    {
      id: 'special-drink-request',
      number: 3,
      title: 'No Milk and No Sugar',
      difficulty: 'Beginner Challenge',
      situation: 'The customer wants tea with no milk and no sugar.',
      orderNote: ['One tea.', 'No milk.', 'No sugar.'],
      customerPhrases: ['hello', 'tea-please', 'no-milk-no-sugar', 'thank-you-goodbye'],
      optionalCustomerPhrases: ['tea-please', 'no-coffee-thank-you'],
      serverPhrases: ['welcome', 'tea-or-coffee', 'milk-or-sugar', 'thank-you', 'youre-welcome', 'goodbye'],
      menu: ['water', 'tea', 'coffee', 'milk', 'sugar'],
      expected: { items: { tea: 1 }, milk: 'no', sugar: 'no' }
    }
  ]
};
