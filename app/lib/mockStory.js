const SLIDE_TEXTS = [
  "Once upon a moonlit evening, a little fox poked her nose out of her burrow and looked up at the velvet sky. The stars, like tiny silver bells, hung soft and quiet above the meadow. A warm breeze brushed her whiskers, smelling of clover and sleep. She blinked once, twice, and decided that tonight she would go to meet the moon.",
  "She padded across the grass, paws barely whispering against the dew. The moon, patient and round, leaned a little closer. The crickets paused their tiny songs to watch. From the old willow tree, an owl tipped his head and smiled with his eyes. The fox felt her heart slow into the long, gentle rhythm of the night.",
  "At the edge of the meadow, a silver pond reflected the moon so perfectly that the moon seemed to live underwater. The fox dipped one paw and ripples spread out like wishes. She whispered a soft hello, and the moon — being a kind and ancient sort — whispered back in the language of warm light.",
  "Curled at last beneath the willow, the fox felt her eyelids grow heavy as feathers. The owl hummed a lullaby older than the river. The stars wrapped themselves in clouds the color of warm milk. And the moon, satisfied that all was well, stayed nearby until the little fox was deeply, sweetly asleep.",
];

function placeholderSvg(n) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800">
    <defs>
      <radialGradient id="bg${n}" cx="50%" cy="50%" r="80%">
        <stop offset="0%" stop-color="#1c2657"/>
        <stop offset="100%" stop-color="#0a1230"/>
      </radialGradient>
      <radialGradient id="moon${n}" cx="40%" cy="40%" r="60%">
        <stop offset="0%" stop-color="#fffbe6"/>
        <stop offset="80%" stop-color="#fde68a"/>
        <stop offset="100%" stop-color="#b59462"/>
      </radialGradient>
    </defs>
    <rect width="800" height="800" fill="url(#bg${n})"/>
    <g opacity="0.95">
      <circle cx="600" cy="200" r="78" fill="url(#moon${n})"/>
      <circle cx="615" cy="190" r="78" fill="#0a1230"/>
    </g>
    <g fill="#fff">
      <circle cx="120" cy="120" r="2"/>
      <circle cx="220" cy="80"  r="1.5"/>
      <circle cx="350" cy="150" r="2.5"/>
      <circle cx="450" cy="60"  r="1.5"/>
      <circle cx="700" cy="350" r="2"/>
      <circle cx="160" cy="280" r="1.5"/>
      <circle cx="380" cy="320" r="2"/>
      <circle cx="550" cy="450" r="1.5"/>
      <circle cx="100" cy="500" r="2.5"/>
      <circle cx="700" cy="600" r="2"/>
      <circle cx="240" cy="640" r="1.5"/>
      <circle cx="430" cy="700" r="2"/>
    </g>
    <text x="50%" y="58%" text-anchor="middle" font-family="Georgia, serif" font-size="44" fill="#fff" opacity="0.45">mock slide ${n}</text>
  </svg>`;
  const b64 = Buffer.from(svg).toString('base64');
  return `data:image/svg+xml;base64,${b64}`;
}

export function getMockStory() {
  return {
    slides: SLIDE_TEXTS.map((text, i) => ({
      text,
      imagePrompt: `mock — slide ${i + 1}`,
      image: { dataUrl: placeholderSvg(i + 1) },
    })),
  };
}
