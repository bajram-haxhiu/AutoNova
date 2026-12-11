'use strict';
// Independent categories: a vehicle can match several rules at once.
window.CATEGORIES = [
    { key: 'Premium', en: 'Luxury & Premium', sq: 'Luksoze dhe premium', coverId: '12', description: ['Refined comfort and quality', 'Komoditet dhe cilësi e rafinuar'], matches: c => c.premium === true },
    { key: 'Family', en: 'Family cars', sq: 'Automjete familjare', coverId: '10', description: ['Space and practicality for everyday journeys', 'Hapësirë dhe prakticitet për udhëtimet e përditshme'], matches: c => c.seats >= 5 && ['SUV', 'Sedan', 'Hatchback'].includes(c.category) },
    { key: 'Sports', en: 'Sports cars', sq: 'Automjete sportive', coverId: '17', description: ['Performance-focused driving', 'Drejtim me fokus te performanca'], matches: c => c.category === 'Sports' },
    { key: 'SUV', en: 'SUV & Crossover', sq: 'SUV dhe Crossover', coverId: '4', description: ['Space for every journey', 'Hapësirë për çdo udhëtim'], matches: c => c.category === 'SUV' },
    { key: 'Electric', en: 'Electric cars', sq: 'Automjete elektrike', coverId: '14', description: ['Fully electric driving', 'Udhëtime me motor plotësisht elektrik'], matches: c => c.fuel === 'Electric' },
    { key: 'Eco', en: 'Electric & Hybrid', sq: 'Elektrike dhe hibride', coverId: '13', description: ['Alternative powertrains', 'Sisteme alternative të lëvizjes'], matches: c => ['Electric', 'Hybrid', 'Plug-in hybrid'].includes(c.fuel) },
    { key: 'Sedan', en: 'Sedan', sq: 'Sedan', coverId: '1', description: ['Comfort for everyday driving', 'Komoditet për drejtimin e përditshëm'], matches: c => c.category === 'Sedan' },
    { key: 'Wagon', en: 'Estate cars', sq: 'Automjete karavan', coverId: '128', description: ['Versatile luggage space', 'Hapësirë praktike për bagazhe'], matches: c => c.category === 'Wagon' },
    { key: 'Budget', en: 'Under €10,000', sq: 'Nën 10 000 €', coverId: '24', description: ['Affordable used vehicles', 'Automjete të përdorura ekonomike'], matches: c => c.price < 10000 },
    { key: 'Hybrid', en: 'Hybrid cars', sq: 'Automjete hibride', coverId: '50', description: ['Conventional hybrid powertrains', 'Motorë hibridë konvencionalë'], matches: c => c.fuel === 'Hybrid' },
    { key: 'PHEV', en: 'Plug-in hybrid cars', sq: 'Hibride me karikim', coverId: '18', description: ['Rechargeable hybrid powertrains', 'Sisteme hibride me karikim'], matches: c => c.fuel === 'Plug-in hybrid' },
    { key: 'Hatchback', en: 'City Cars & Hatchback', sq: 'Makina qyteti', coverId: '7', description: ['Compact city mobility', 'Lëvizje kompakte në qytet'], matches: c => c.category === 'Hatchback' }
];
window.NovaCategories = {
    keysFor: car => window.CATEGORIES.filter(category => category.matches(car)).map(category => category.key),
    matches: (car, key) => !key || window.CATEGORIES.some(category => category.key === key && category.matches(car))
};
