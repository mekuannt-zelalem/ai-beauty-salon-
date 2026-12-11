export interface Article {
  slug: string;
  title: string;
  excerpt: string;
  category: "Tips" | "Skincare" | "Makeup" | "Technology";
  readMinutes: number;
  image: string;
  publishedLabel: string;
  body: { heading?: string; paragraphs: string[] }[];
}

export const ARTICLES: Article[] = [
  {
    slug: "finding-your-perfect-shade",
    title: "Finding Your Perfect Shade — Without the Guesswork",
    excerpt: "Why shade matching fails in store lighting, and how AI tone analysis removes the trial-and-error from foundation and lipstick shopping.",
    category: "Makeup",
    readMinutes: 6,
    image: "/images/beauty-portrait.png",
    publishedLabel: "Beauty Journal",
    body: [
      {
        paragraphs: [
          "Every beauty lover knows the frustration: a foundation looks flawless in the store's warm lighting, only to oxidize orange on the drive home. Shade matching has always been part science, part luck — until now.",
          "AI-powered tone analysis estimates your skin's undertone and depth from a simple camera capture, then matches it against product shade data. Instead of swatching fifty bottles on your jawline, you get a ranked shortlist calibrated to your actual complexion.",
        ],
      },
      {
        heading: "Why undertone matters more than depth",
        paragraphs: [
          "Two people with identical skin depth can need completely different foundations — one warm, one cool. Traditional shade ranges often ignore undertone entirely, which is why 'the same' shade looks ashy on some and orange on others.",
          "Our analysis classifies undertone as warm, cool, or neutral alongside your skin tone category, so recommendations account for the dimension most brands forget.",
        ],
      },
      {
        heading: "Try before you commit",
        paragraphs: [
          "The best shade match is the one you can see on your own face. Virtual try-on lets you preview lipstick, blush, and eyeshadow in real time — no product purchase required to know if it suits you.",
          "Combined with your analysis, the studio narrows the catalog to shades that complement your features, turning a overwhelming wall of color into a curated edit.",
        ],
      },
    ],
  },
  {
    slug: "skin-analysis-explained",
    title: "What AI Skin Analysis Actually Measures",
    excerpt: "Face shape, skin tone, ITA scoring and why 'skin type' is the most useful number you've never heard of.",
    category: "Skincare",
    readMinutes: 7,
    image: "/images/beauty-smile.png",
    publishedLabel: "Beauty Journal",
    body: [
      {
        paragraphs: [
          "Walk into any skincare counter and you'll be asked the same questions: dry or oily? warm or cool? The answers matter — but they're guesses. AI analysis replaces the guesswork with measurements.",
          "Our on-device model evaluates facial geometry to classify face shape, estimates skin tone depth using the ITA (Individual Typology Angle) standard dermatologists use, and — when you tell it — records your self-assessed skin type and undertone.",
        ],
      },
      {
        heading: "The ITA scale, briefly",
        paragraphs: [
          "ITA measures skin lightness on a numerical scale from very light to deep. It's the same metric used in clinical photography, which means the analysis speaks the same language as professional dermatology rather than vague marketing terms.",
          "Your result maps to one of six tone categories — very light, light, intermediate, tan, brown, or dark — each with a calibrated swatch reference.",
        ],
      },
      {
        heading: "Privacy by design",
        paragraphs: [
          "All analysis runs on your device. Your camera image is never uploaded — only the resulting labels (face shape, tone, type) are stored, and only if you choose to save them to your profile.",
          "You can delete your analysis history at any time from your account settings.",
        ],
      },
    ],
  },
  {
    slug: "virtual-try-on-technology",
    title: "How Virtual Try-On Works — and Why It Feels Like Magic",
    excerpt: "Inside the AR pipeline: 468 facial landmarks, real-time rendering, and what 'on-device' really means for your privacy.",
    category: "Technology",
    readMinutes: 8,
    image: "/images/beauty-portrait.png",
    publishedLabel: "Beauty Journal",
    body: [
      {
        paragraphs: [
          "When you open the try-on studio and see lipstick appear on your lips in real time, you're watching a small computer vision miracle. Here's what's actually happening — and why it all stays on your phone.",
          "The engine uses MediaPipe Face Mesh to track 468 points on your face every frame. Those landmarks tell the renderer exactly where your lips, eyelids, cheeks, and jawline are — even as you move, tilt, or laugh.",
        ],
      },
      {
        heading: "From landmarks to lipstick",
        paragraphs: [
          "Once the face is mapped, each product category renders differently: lipstick fills the lip contour with your chosen shade, blush feathers across the cheekbones, eyeshadow blends across the lid, and glasses or earrings anchor to their physical positions.",
          "Intensity sliders control opacity, so you can preview a whisper of color or full glam before committing.",
        ],
      },
      {
        heading: "Why on-device matters",
        paragraphs: [
          "Because the models run locally in your browser, there is no video stream, no photo upload, and no server-side processing of your face. The 'magic' never leaves your device — which is exactly how beauty tech should work.",
        ],
      },
    ],
  },
  {
    slug: "five-minute-morning-glow",
    title: "The Five-Minute Morning Glow Routine",
    excerpt: "A realistic routine for real mornings — the products that matter and the steps you can actually keep.",
    category: "Tips",
    readMinutes: 4,
    image: "/images/beauty-products.png",
    publishedLabel: "Beauty Journal",
    body: [
      {
        paragraphs: [
          "Not every morning needs a full beat. This routine takes about five minutes and covers the steps that genuinely change how your skin and features look all day.",
          "Start with sunscreen — the single highest-impact step in any routine. Then a tinted moisturizer or light foundation matched to your undertone, a cream blush tapped on the apples of your cheeks, a coat of mascara, and a lip color that flatters your skin tone.",
        ],
      },
      {
        heading: "Match before you swipe",
        paragraphs: [
          "The fastest way to make a five-minute routine look expensive is shade accuracy. A mismatched foundation or lipstick draws more attention than no makeup at all.",
          "Use virtual try-on to test your morning staples before you buy — two minutes in the studio beats a return trip to the store.",
        ],
      },
      {
        heading: "Keep it repeatable",
        paragraphs: [
          "The best routine is the one you'll actually do. Lay out your products the night before, keep shades consistent, and let your skin be the canvas — not the project.",
        ],
      },
    ],
  },
  {
    slug: "choosing-a-salon-you-can-trust",
    title: "How to Choose a Salon You Can Actually Trust",
    excerpt: "Portfolios, pricing transparency, and reviews — what to look for before you book (and what to avoid).",
    category: "Tips",
    readMinutes: 5,
    image: "/images/beauty-products.png",
    publishedLabel: "Beauty Journal",
    body: [
      {
        paragraphs: [
          "Booking a salon appointment is a leap of faith — you're trusting someone with your face, hair, and money. Here's how to make that leap smaller.",
          "Start with the portfolio: real photos of real work, not stock imagery. Then check pricing transparency — a salon that lists service prices upfront respects your time. Finally, read reviews for specifics: mentions of cleanliness, punctuality, and how the artist handled consultations.",
        ],
      },
      {
        heading: "The consultation test",
        paragraphs: [
          "A good salon asks questions before touching your hair or face: what do you want, what have you tried, what are your constraints? If a stylist starts cutting before understanding your goal, leave.",
          "Bring inspiration photos — and bring your saved looks. Showing a stylist a virtual try-on of the shade or style you want removes all ambiguity.",
        ],
      },
      {
        heading: "After the appointment",
        paragraphs: [
          "Leave an honest review. Ratings only work when they're specific — mention the service, the artist, and whether you'd return. Your review is the next client's best tool.",
        ],
      },
    ],
  },
  {
    slug: "blush-placement-guide",
    title: "Blush Placement: The Cheat Sheet That Actually Works",
    excerpt: "Apples of the cheeks is where everyone starts — here's where blush actually belongs for your face shape.",
    category: "Makeup",
    readMinutes: 5,
    image: "/images/beauty-smile.png",
    publishedLabel: "Beauty Journal",
    body: [
      {
        paragraphs: [
          "'Blush on the apples of the cheeks' is the most repeated — and most misapplied — makeup advice in existence. The truth is blush placement depends on your face shape, and getting it right takes ten seconds.",
          "For oval and heart shapes, the classic apple placement works beautifully. Round faces benefit from blush swept slightly higher, toward the temples, to add lift. Square faces should keep blush soft and centered to balance a strong jaw.",
        ],
      },
      {
        heading: "Cream vs powder",
        paragraphs: [
          "Cream blush melts into skin and looks lit-from-within — ideal for dry skin and quick routines. Powder blush sets better and lasts longer on oily skin.",
          "Whichever you choose, blend upward and outward — never downward, which pulls the face visually down.",
        ],
      },
      {
        heading: "Match your undertone",
        paragraphs: [
          "Warm undertones glow in peach, coral, and warm rose. Cool undertones shine in berry, mauve, and cool pink. Neutral undertones can wear almost anything — which is a quiet superpower.",
          "Not sure of your undertone? The analysis page classifies it for you in under a minute.",
        ],
      },
    ],
  },
];

export function getArticle(slug: string): Article | undefined {
  return ARTICLES.find((a) => a.slug === slug);
}

export function relatedArticles(slug: string, count = 3): Article[] {
  const current = getArticle(slug);
  if (!current) return ARTICLES.slice(0, count);
  const same = ARTICLES.filter((a) => a.slug !== slug && a.category === current.category);
  const rest = ARTICLES.filter((a) => a.slug !== slug && a.category !== current.category);
  return [...same, ...rest].slice(0, count);
}
