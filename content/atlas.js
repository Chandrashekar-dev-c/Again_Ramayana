// The atlas (E1): every city explore mode can walk, by age. A city is a row of places, walked left to right; walking
// off an edge cuts to the neighbour. Each age can override the light, the weather and who is about. Residents only
// say lines already approved on the board (here, the chapter hubs' own), so explore mode adds no new dialogue.
// unlock: the unlock-list key that opens the city (Stage 5, K1); 'free' is open from the start.
export const ATLAS = {
  ayodhya: {
    name: 'Ayodhya', unlock: 'free', start: 'gate',
    ages: {
      treta: { time: 10, weather: 'clear' }, // Valmiki's age: the city of the chapter hubs
      kali: { time: 16, weather: 'heat', note: "Today's Ayodhya: the same streets in our light. Its people are still to come." },
    },
    places: [
      { key: 'gate', place: 'ayodhya-gate', name: 'The city gate' },
      { key: 'street', place: 'ayodhya-street', name: 'The palace street',
        people: { treta: [{ key: 'lamp', who: 'lampseller', x: 0.3, lines: ['H4b.1'] }, { key: 'kid', who: 'child', x: 0.4, lines: ['H4b.2'] }, { key: 'maid', who: 'maid', x: 0.7, lines: ['H4c.1', 'H4c.2', 'H4c.3'] }] } },
      { key: 'market', place: 'ayodhya-market', name: 'The market',
        people: { treta: [{ key: 'ghee', who: 'gheeseller', x: 0.3, lines: ['H2Ab.1', 'H2Ab.2'] }, { key: 'milk', who: 'milkman', x: 0.52, lines: ['H2Ac.1', 'H2Ac.2', 'H2Ac.3', 'H2Ac.4'] }, { key: 'old', who: 'oldwoman', x: 0.74, lines: ['H2Ad.1'] }] } },
      { key: 'longstreet', place: 'ayodhya-longstreet', name: 'The long street',
        people: { treta: [{ key: 'flow', who: 'flowerseller', x: 0.6, lines: ['H4d.1'] }] } },
      { key: 'lane', place: 'ayodhya-lane', name: 'A back lane' },
    ],
  },
};
export const cityOf = (id) => ATLAS[id];
export const placeIndex = (city, key) => city.places.findIndex((p) => p.key === key);
