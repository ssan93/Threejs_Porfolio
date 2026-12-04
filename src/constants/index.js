import {
  sevenweb,
  sfeir,
  selligent,
  luxolis,
  golfn,
  wedlivefront,
  bizkiz,
  lv,
  hecmap,
  lacet,
} from "../assets";

export const navLinks = [
  {
    id: "do",
    title: "What I do",
  },
  {
    id: "projects",
    title: "Projects",
  },
  {
    id: "work",
    title: "Work",
  },
  {
    id: "stack",
    title: "Stack",
  },
  {
    id: "contact",
    title: "Contact",
  },
];

// "What I do": three numbered cards, each tied to the tools used for real.
const services = [
  {
    title: "Web",
    text: "Next.js and React front ends with Node.js APIs and PostgreSQL behind them, deployed on Vercel or AWS.",
    chips: ["React", "Next.js", "TypeScript", "Node.js", "PostgreSQL"],
  },
  {
    title: "Mobile",
    text: "React Native and Expo apps for iOS and Android, from the first screen to the stores. Golfn ships this way.",
    chips: ["React Native", "Expo", "Redis", "RabbitMQ"],
  },
  {
    title: "AI",
    text: "Claude wired into real apps over MCP. It proposes, a person approves.",
    chips: ["Claude", "MCP"],
  },
];

// "The stack" book: one page per technology, each tied to where it was used.
const stack = [
  { name: "React", area: "Web", text: "Interfaces built from components.", usedIn: ["WedLive", "Lacet", "Business Cases"] },
  { name: "Next.js", area: "Web", text: "React sites that load fast and rank.", usedIn: ["WedLive", "Lacet", "Business Cases"] },
  { name: "TypeScript", area: "Web and mobile", text: "Types across the app, the API and the workers.", usedIn: ["Golfn", "Lacet", "WedLive"] },
  { name: "React Native", area: "Mobile", text: "One codebase for iOS and Android.", usedIn: ["Golfn", "Pepper Drills"] },
  { name: "Expo", area: "Mobile", text: "Builds, updates and native modules.", usedIn: ["Golfn", "Pepper Drills"] },
  { name: "Node.js", area: "Backend", text: "APIs and the background workers behind them.", usedIn: ["Golfn", "LV smartwatch"] },
  { name: "PostgreSQL", area: "Data", text: "The main database behind the apps.", usedIn: ["Golfn", "WedLive"] },
  { name: "Redis", area: "Data", text: "Caching and fast shared state.", usedIn: ["Golfn", "Pepper Drills"] },
  { name: "RabbitMQ", area: "Infra", text: "Messages between the API and the workers.", usedIn: ["Golfn"] },
  { name: "AWS", area: "Infra", text: "Hosting, storage and access roles.", usedIn: ["Golfn", "Luxolis"] },
  { name: "Docker", area: "Infra", text: "Every Golfn service ships as a container.", usedIn: ["Golfn"] },
  { name: "Vercel", area: "Infra", text: "Deploys for the web projects.", usedIn: ["HEC MBA map", "7web Consulting"] },
  { name: "Claude", area: "AI", text: "Proposes training sessions; the player accepts or refuses.", usedIn: ["Pepper Drills"] },
  { name: "MCP", area: "AI", text: "A server behind OAuth that Claude connects to.", usedIn: ["Pepper Drills"] },
];

const experiences = [
  {
    title: "Full Stack Engineer",
    company_name: "The Spider · consulting for Golfn",
    icon: golfn,
    iconBg: "#000000",
    date: "Feb 2025 – Present",
    points: [
      "Building Golfn, a golf gaming app, across the stack: React Native and Expo mobile app, Node.js and PostgreSQL API",
      "Background workers on RabbitMQ, Stripe payments and the GHIN golf handicap integration",
    ],
  },
  {
    title: "Freelance Software Engineer",
    company_name: "7web Consulting",
    company_website: "https://www.7webconsulting.com",
    icon: sevenweb,
    iconBg: "#000000",
    date: "Jul 2023 – Present",
    points: [
      "WedLive: a live photo slideshow for weddings, sold to couples",
      "Lacet and the HEC MBA Tournament map: products built end to end, from design to deploy",
      "Websites for small businesses and startups, tuned for speed and search",
    ],
  },
  {
    title: "Full Stack Engineer",
    company_name: "Luxolis",
    icon: luxolis,
    company_website: "https://luxolis.ai/",
    iconBg: "#000000",
    date: "Apr – May 2024",
    points: [
      "Integrated video capture and scene scan functionalities into the 3D Scan App",
      "Optimized web and mobile apps, improving scan quality by 25%",
      "Managed AWS infrastructure, adding roles to improve security and stability",
    ],
  },
  {
    title: "Full Stack Developer",
    company_name: "Sfeir",
    icon: sfeir,
    company_website: "https://www.sfeir.com",
    iconBg: "#000000",
    date: "Sep 2020 – Aug 2023",
    points: [
      "Developing and maintaining web applications using React.js and other related technologies.",
      "Collaborating with cross-functional teams including designers, product managers, and other developers to create high-quality products.",
      "Implementing responsive design and ensuring cross-browser compatibility.",
      "Participating in code reviews and providing constructive feedback to other developers.",
    ],
  },
  {
    title: "Technical Project Manager",
    company_name: "Selligent",
    company_website: "https://www.selligent.com",
    icon: selligent,
    iconBg: "#000000",
    date: "Sep 2019 – Aug 2020",
    points: [
      "Conception and optimization of databases for clients",
      "Technical realization of automated marketing campaign scenarios",
      "Developed a campaign monitoring system to track the performance of marketing campaigns",
    ],
  },
];

const testimonials = [];

const projects = [
  {
    name: "HEC MBA Tournament map",
    description:
      "Interactive 3D map of the HEC Paris campus for the MBA Tournament. Tap a venue to see its match schedule, then follow walking directions. Installs as an app.",
    tags: ["threejs", "openstreetmap", "pwa"],
    image: hecmap,
    project_link: "https://hec-mbat-map.vercel.app",
  },
  {
    name: "Lacet",
    description:
      "Concept brand for a road bike, told as one scroll-driven film: studio, mountain pass, exploded view. In English and French.",
    tags: ["nextjs", "typescript", "scroll-film"],
    image: lacet,
    status: "Not live yet",
  },
  {
    name: "WedLive",
    description:
      "Web application to provide images for a live slideshow during weddings and other events",
    tags: ["react", "firebase", "mui"],
    image: wedlivefront,
    project_link: "https://wedlive.steven-san.com",
  },
  {
    name: "Business Cases",
    description:
      "Tool to centralize business cases and be able to share them easily with clients",
    tags: ["nextjs", "strapi", "mui"],
    image: bizkiz,
    status: "Internal tool",
  },
  {
    name: "Tambour Horizon Light Up",
    description: "Developed Backend services for the LV Smartwatch",
    tags: ["nodejs", "express", "googlecloud"],
    image: lv,
    project_link:
      "https://eu.louisvuitton.com/eng-e1/products/tambour-horizon-light-up-connected-watch-nvprod3420006v/QBB187",
  },
];

export { services, stack, experiences, testimonials, projects };
