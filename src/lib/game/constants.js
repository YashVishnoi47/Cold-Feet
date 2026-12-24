export const variants = [
  { name: "Classic Frosty", scarf: "#ed3444" },
  { name: "Santa Snowman", scarf: "#059573" },
  { name: "Cozy Beanie", scarf: "#ffb325" },
  { name: "Arctic Explorer", scarf: "#ff6926" },
  { name: "Fancy Gent", scarf: "#a62756" },
];

export const physics = {
  launch: 665, rise: 1390, release: 2100, fall: 1820,
  buffer: .1, grace: .07, airTime: .91,
};

// Width and height in simulation units
export const hazards = {
  pine: [52, 70], tree: [64, 98], pair: [92, 72], pile: [78, 47],
  gifts: [68, 64], candy: [60, 68], stump: [54, 48], ice: [65, 53],
  hole: [93, 0], owl: [68, 42], bauble: [42, 48], icicle: [36, 54],
};
export const skies = [
  ["#439fea", "#a2e4ff", "#fff9e5"],
  ["#8376d6", "#ffacca", "#ffe9ad"],
  ["#101b51", "#245594", "#62c6cf"],
];

export const fallDuration = .98;
