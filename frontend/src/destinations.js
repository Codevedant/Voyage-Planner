const photo = (id, caption) => ({
  url: `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1400&q=85`,
  caption,
});

// Keep each city's card image and gallery together so their locations cannot drift apart.
export const destinations = [
  {
    city: 'Mumbai', state: 'Maharashtra', country: 'India', theme: 'Sea breezes, street food & iconic landmarks',
    interests: ['food', 'culture', 'coast'],
    photos: [photo('photo-1625731226721-b4d51ae70e20', 'The Gateway of India'), photo('photo-1570168007204-dfb528c6958f', 'The Gateway of India at dusk')],
  },
  {
    city: 'Jaipur', state: 'Rajasthan', country: 'India', theme: 'Pink palaces, vibrant markets & royal stories',
    interests: ['architecture', 'culture', 'shopping'],
    photos: [photo('photo-1590689904998-dee45b24ec83', 'The Hawa Mahal'), photo('photo-1706961121783-4ae6c933983a', 'The Hawa Mahal’s intricate windows')],
  },
  {
    city: 'Delhi', state: 'Delhi', country: 'India', theme: 'Grand monuments, gardens & bustling streets',
    interests: ['architecture', 'food', 'culture'],
    photos: [photo('photo-1705077171489-b5dfcf144676', 'India Gate'), photo('photo-1587474260584-136574528ed5', 'India Gate at twilight')],
  },
  {
    city: 'Agra', state: 'Uttar Pradesh', country: 'India', theme: 'Marble masterpieces & Mughal heritage',
    interests: ['architecture', 'culture', 'gardens'],
    photos: [photo('photo-1672283264421-9aa81563b1e8', 'The Taj Mahal and its reflecting pool'), photo('photo-1526711657229-e7e080ed7aa1', 'Gardens of the Taj Mahal')],
  },
  {
    city: 'Varanasi', state: 'Uttar Pradesh', country: 'India', theme: 'Riverfront ghats & centuries of tradition',
    interests: ['culture', 'food', 'architecture'],
    photos: [photo('photo-1715163134002-c9399e6f74e0', 'Chausath Ghat on the Ganges'), photo('photo-1561359313-0639aad49ca6', 'Boats along the ghats')],
  },
  {
    city: 'Udaipur', state: 'Rajasthan', country: 'India', theme: 'Lakeside palaces & peaceful views',
    interests: ['architecture', 'culture', 'nature'],
    photos: [photo('photo-1650042734238-41eee8bd02fc', 'City Palace by Lake Pichola'), photo('photo-1706961121527-4017856774c7', 'City Palace reflected in the lake')],
  },
  {
    city: 'Amritsar', state: 'Punjab', country: 'India', theme: 'Golden reflections & Punjabi flavours',
    interests: ['culture', 'food', 'architecture'],
    photos: [photo('photo-1730638426417-78cb830aeb32', 'The Golden Temple reflected in the water'), photo('photo-1692782285277-3330ac6f33f8', 'The Golden Temple courtyard')],
  },
  {
    city: 'Kochi', state: 'Kerala', country: 'India', theme: 'Harbour sunsets, heritage & coastal flavours',
    interests: ['coast', 'culture', 'food'],
    photos: [photo('photo-1714931862306-7abe321b6b5f', 'Fishing nets along Kochi’s coast'), photo('photo-1583558257444-cfba032b49ea', 'Sunset at the fishing nets')],
  },
  {
    city: 'Mysuru', state: 'Karnataka', country: 'India', theme: 'Palace domes, gardens & timeless craft',
    interests: ['architecture', 'gardens', 'culture'],
    photos: [photo('photo-1657856855186-7cf4909a4f78', 'The red domes of Mysore Palace'), photo('photo-1600112356915-089abb8fc71a', 'Mysore Palace and its gardens')],
  },
  {
    city: 'Kolkata', state: 'West Bengal', country: 'India', theme: 'Historic landmarks, art & local flavours',
    interests: ['culture', 'food', 'architecture'],
    photos: [photo('photo-1666876419569-bd714131b4c1', 'Victoria Memorial and its gardens'), photo('photo-1767902405355-17547a217838', 'Victoria Memorial reflected in the water')],
  },
  {
    city: 'Hyderabad', state: 'Telangana', country: 'India', theme: 'Old-city bazaars & rich culinary traditions',
    interests: ['food', 'culture', 'shopping'],
    photos: [photo('photo-1711102230980-5f3001c1a07b', 'The market around Charminar'), photo('photo-1576906131787-4921116d8195', 'A street leading to Charminar')],
  },
  {
    city: 'Bengaluru', state: 'Karnataka', country: 'India', theme: 'Leafy avenues, palaces & lively cafés',
    interests: ['gardens', 'food', 'architecture'],
    photos: [photo('photo-1752137857444-07e770e16fb3', 'Bengaluru Palace'), photo('photo-1644779504736-ed346f96a7bf', 'Vidhana Soudha')],
  },
];
