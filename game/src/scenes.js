// Scene catalogue for Twin Dusk.
// Each difference names the element the painter changes in the right-hand
// picture, plus the fair click target (centre and radius, panel pixels).

export const PANEL_W = 560;
export const PANEL_H = 420;

export const SCENES = [
  {
    id: "harbor",
    name: "Harbor Dawn",
    tagline: "First light over the fishing fleet",
    seconds: 150,
    hints: 3,
    differences: [
      { id: "lamp", x: 472, y: 92, r: 34, label: "lighthouse lamp" },
      { id: "cloud", x: 118, y: 68, r: 38, label: "morning cloud" },
      { id: "sail", x: 176, y: 282, r: 34, label: "sail emblem" },
      { id: "flag", x: 322, y: 200, r: 26, label: "harbour flag" },
      { id: "gull", x: 256, y: 98, r: 30, label: "extra gull" },
    ],
  },
  {
    id: "glasshouse",
    name: "The Glasshouse",
    tagline: "Orchids, mist and one sleepy cat",
    seconds: 180,
    hints: 3,
    differences: [
      { id: "orchid", x: 112, y: 292, r: 36, label: "orchid colour" },
      { id: "butterfly", x: 424, y: 118, r: 30, label: "butterfly" },
      { id: "lanterns", x: 292, y: 76, r: 34, label: "hanging lanterns" },
      { id: "can", x: 468, y: 338, r: 32, label: "watering can" },
      { id: "cat", x: 214, y: 358, r: 34, label: "sleeping cat" },
      { id: "pane", x: 368, y: 186, r: 32, label: "stained pane" },
      { id: "toadstool", x: 66, y: 372, r: 28, label: "toadstool spots" },
    ],
  },
  {
    id: "observatory",
    name: "Mountain Observatory",
    tagline: "A clear night above the pines",
    seconds: 210,
    hints: 3,
    differences: [
      { id: "moon", x: 478, y: 72, r: 34, label: "moon phase" },
      { id: "comet", x: 128, y: 84, r: 36, label: "comet tail" },
      { id: "dome", x: 300, y: 150, r: 38, label: "dome slit" },
      { id: "telescope", x: 300, y: 236, r: 36, label: "telescope" },
      { id: "window", x: 132, y: 306, r: 30, label: "cabin window" },
      { id: "flag", x: 428, y: 214, r: 28, label: "summit flag" },
      { id: "snowpine", x: 66, y: 250, r: 34, label: "snowy pine" },
      { id: "constellation", x: 212, y: 64, r: 34, label: "extra star" },
      { id: "lantern", x: 470, y: 330, r: 30, label: "path lantern" },
    ],
  },
  {
    id: "reef",
    name: "Tidepool Reef",
    tagline: "Everything here is showing off",
    seconds: 240,
    hints: 3,
    differences: [
      { id: "turtle", x: 150, y: 150, r: 40, label: "turtle shell" },
      { id: "clownfish", x: 392, y: 128, r: 34, label: "clownfish stripes" },
      { id: "seahorse", x: 486, y: 238, r: 32, label: "seahorse" },
      { id: "clam", x: 268, y: 352, r: 38, label: "pearl in the clam" },
      { id: "coral", x: 76, y: 330, r: 38, label: "coral colour" },
      { id: "jellyfish", x: 318, y: 84, r: 36, label: "jellyfish" },
      { id: "starfish", x: 452, y: 366, r: 32, label: "starfish" },
      { id: "bubbles", x: 214, y: 238, r: 30, label: "bubble trail" },
      { id: "gem", x: 368, y: 330, r: 30, label: "chest gem" },
      { id: "anemone", x: 150, y: 300, r: 34, label: "anemone" },
      { id: "ray", x: 452, y: 180, r: 38, label: "spotted ray" },
    ],
  },
];

export function totalDifferences() {
  return SCENES.reduce((sum, scene) => sum + scene.differences.length, 0);
}
