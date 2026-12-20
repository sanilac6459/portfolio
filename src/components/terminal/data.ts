// All the words on the terminal portfolio live here.
// Edit this file to change content; the layout reads from it.

export type SectionId =
  | "whoami"
  | "about"
  | "experience"
  | "skills"
  | "projects"
  | "contact";

export type Mood =
  | "wave"
  | "excited"
  | "glance"
  | "coffee"
  | "typing"
  | "thumbsup"
  | "idea"
  | "smile"
  | "wink"
  | "love"
  | "surprised"
  | "thinking"
  | "laugh"
  | "unimpressed"
  | "annoyed"
  | "dizzy";

// Order used when someone clicks the avatar
export const MOODS: Mood[] = [
  "wave",
  "excited",
  "glance",
  "coffee",
  "typing",
  "thumbsup",
  "idea",
  "smile",
  "wink",
  "love",
  "laugh",
  "surprised",
  "thinking",
];

// Avatar expression for each section (and a few commands)
export const MOOD: Record<string, Mood> = {
  whoami: "wave",
  about: "wink",
  experience: "typing",
  skills: "surprised",
  projects: "idea",
  contact: "love",
  ride: "excited",
  help: "smile",
  ls: "smile",
};

// Sidebar menu: id, file name, icon, label
export const FILES: {
  id: SectionId;
  file: string;
  icon: string;
  label: string;
}[] = [
  { id: "whoami", file: "README.md", icon: "◆", label: "Home" },
  { id: "about", file: "about.md", icon: "#", label: "About" },
  { id: "experience", file: "experience.log", icon: "≡", label: "Experience" },
  { id: "skills", file: "skills.json", icon: "{}", label: "Skills" },
  { id: "projects", file: "projects/", icon: "▸", label: "Projects" },
  { id: "contact", file: "contact.txt", icon: "@", label: "Contact" },
];

export const GAME_FILE = "ride-the-s-line.exe";
export const GAME_URL = "/ride-the-s-line/index.html";

export const ROLES = [
  "software engineer",
  "data analyst",
  "full-stack developer",
  "tech enthusiast",
  "woman in tech",
];

export const QUOTE =
  "The best part of every project isn't the finished product. It's who I become in the process. ♡";

export const ABOUT = [
  "I'm a senior at CUNY Hunter College majoring in Computer Science. My journey in tech began in high school through a four-year software engineering program, where learning different technologies and building my own projects made me envision myself as a software engineer. That early curiosity has turned into the career path I want to pursue, because it lets me use my skills and creativity to help people and build things with purpose and impact.",
  "My experience in tech spans cybersecurity, IT, software engineering, and data analytics, which taught me to see problems from different angles. I care most about building technology that's accessible, connected, and equitable, and I want to support others from underrepresented groups as they find their voice in tech.",
];

export const HOBBIES = [
  "cafes & food spots",
  "travel",
  "roller skating",
  "badminton",
  "hiking",
  "rock climbing",
] as const;

export type Job = {
  role: string;
  company: string;
  dates: string;
  current?: boolean;
  tech: string[];
  bullets: string[];
};

export const JOBS: Job[] = [
  {
    role: "Software Engineer Intern",
    company: "Trance4mation Games",
    dates: "August 2026 – Present",
    current: true,
    tech: ["React", "Socket.io"],
    bullets: [
      "Lead a team of 4 developing TRILL, a real-time multiplayer dialogue game for addiction prevention and recovery, by coordinating tasks and driving weekly deliverables",
      "Engineer the frontend architecture in React by developing the Home, Lobby, and Spirit Animal Selection screens and implementing application routing to create a cohesive player flow",
      "Facilitate frontend-backend integration with backend developers on room creation, player lobbies, and game-state syncing using Socket.io, enabling live player interactions",
    ],
  },
  {
    role: "Data Analyst Intern",
    company: "Metropolitan Transportation Authority (MTA)",
    dates: "January 2026 – Present",
    current: true,
    tech: ["Python", "Pandas", "NumPy", "Power BI", "DAX", "Power Query"],
    bullets: [
      "Analyzed the MTA Power Cable Enterprise Asset Management database with 11,000+ manhole inspection records, using Python, Pandas, and NumPy to detect duplicate entries and drive a ~15% increase in maintenance activity",
      "Created a Power BI compliance dashboard using DAX measures and Power Query M to track 18,000+ ELM training records against safety requirements, flagging compliance gaps for the Office of the Vice President, Chief Operations",
      "Built a personnel dashboard consolidating 4 SharePoint lists across 1,200+ employees, using optimized DAX measures to track accident trends and support staffing decisions",
    ],
  },
  {
    role: "Software Engineer Fellow",
    company: "CUNY Tech Prep",
    dates: "July 2025 – May 2026",
    tech: [
      "React",
      "Next.js",
      "Tailwind CSS",
      "Node.js",
      "PostgreSQL",
      "Prisma",
      "Supabase",
    ],
    bullets: [
      "Developed the frontend for CUNY Hunter Marketplace, a student-to-student platform, using React, Next.js, and Tailwind CSS to build a responsive, component-based interface within a collaborative, agile team",
      "Integrated an Azure-hosted PostgreSQL database via Prisma ORM into API endpoints built with Next.js and Node.js, following Git branching workflows and peer code reviews through pull requests",
      "Delivered an item listing dashboard with CRUD functionality using Supabase to enable buying and selling",
    ],
  },
  {
    role: "Tech Lead",
    company: "Computer Science Club at Hunter College",
    dates: "August 2025 – August 2026",
    tech: [],
    bullets: [
      "Drove technical initiatives and club growth by proposing new programs, coordinating events, and supporting strategic planning, increasing engagement and learning opportunities for CS students",
      "Planned and hosted workshops for 30+ computer science students, providing guidance on technical skills, problem-solving strategies, and career development to enhance readiness for internships and software engineering roles",
      "Mentored project leads in the club’s Project Development Program, supporting student teams through semester-long collaborative projects by reviewing proposals, refining technical scopes, and providing guidance to ensure successful and educational outcomes",
    ],
  },
  {
    role: "Web Developer",
    company: "Computer Science Club at Hunter College",
    dates: "January 2025 – August 2025",
    tech: ["Figma"],
    bullets: [
      "Led the planning and design phases of the club website revamp by creating detailed prototypes and layouts using Figma, aiming to enhance the site’s visual appeal and overall user experience",
    ],
  },
  {
    role: "Software Engineer Intern",
    company: "Permanence AI",
    dates: "January 2025",
    tech: ["Python", "OpenAI API"],
    bullets: [
      "Tested OpenAI models across temperature and token configurations and optimized prompt design to reduce token usage by ~15% while improving output quality with fewer queries",
      "Programmed a Pythonic Code Evaluator using Python and the OpenAI API to assess code style, identify non-Pythonic patterns, and generate more Pythonic alternatives with output comparisons",
    ],
  },
  {
    role: "IT Service Management Intern",
    company: "New York City Housing Authority (NYCHA)",
    dates: "July 2024 – August 2024",
    tech: ["ServiceNow", "R Markdown"],
    bullets: [
      "Completed ServiceNow training in IT Service Management, with a focus on Knowledge Base and Incident Management to strengthen expertise in improving user experience and facilitating incident resolution",
      "Reviewed 400+ Knowledge Base articles in ServiceNow, leading to actionable recommendations to keep, flag, review, or update its content",
      "Conducted quality assurance by reviewing and validating 100+ Microsoft account requests from Movaris, ensuring accuracy on Microsoft Teams",
      "Documented project charters and closing reports for key initiatives, recorded outcomes, and next steps with R-markdown to incorporate data visualization of our findings",
    ],
  },
  {
    role: "Cybersecurity Intern",
    company: "The City of New York Office of Labor Relations",
    dates: "July 2022 – August 2022",
    tech: ["Linux"],
    bullets: [
      "Obtained a comprehensive understanding of cybersecurity by engaging in a panel led by the Center for Internet Security",
      "Analyzed data from hardware and detected risk issues on PC through Linux commands",
      "Handled IT Inventory Management by collecting 100+ PC and monitor tags, ensuring accurate asset tracking and organization",
    ],
  },
];

export type Project = {
  name: string;
  tagline: string;
  blurb: string;
  image: string;
  tech: string[];
  live?: string;
  github: string;
};

export const PROJECTS: Project[] = [
  {
    name: "CUNY Marketplace",
    tagline: "Facebook Marketplace, but just for CUNY students.",
    blurb:
      "Verified CUNY students buy and sell textbooks, electronics, and furniture, with messaging, ratings, and reports. Team of 5; I'm co-PM and on the backend.",
    image: "/images/cuny-marketplace.png",
    tech: [
      "React",
      "Supabase",
      "Prisma",
      "Node.js",
      "Express.js",
      "Socket.io",
      "Stripe",
    ],
    github: "https://github.com/farmiha/cuny-marketplace",
  },
  {
    name: "HunterConnect",
    tagline: "Every Hunter club, in one place.",
    blurb:
      "Students discover and join clubs; leaders post announcements and manage members. Built from the database to deployment.",
    image: "/images/hunter-connect.png",
    tech: ["React", "Node.js", "Express.js", "Prisma", "Supabase"],
    live: "https://hunter-connect-psi.vercel.app/",
    github: "https://github.com/sanilac6459/hunter-connect",
  },
  {
    name: "Phil — Job Applier Agent",
    tagline: "Job applications on autopilot, with you in control.",
    blurb:
      "An AI agent that reads your resume, fills application forms, writes short answers, checks its own work, and never submits without your approval.",
    image: "/images/phil-agent.webp",
    tech: ["LangChain", "Gemini API", "ChromaDB", "Jupyter"],
    live: "https://drive.google.com/file/d/1NNQAlaI6GqRZ3moRA5YVlMKBbLKKBzz-/view?usp=sharing",
    github: "https://github.com/sanilac6459/job-agent",
  },
  {
    name: "StyleMe",
    tagline: "Your closet, with a stylist built in.",
    blurb:
      "A virtual wardrobe that stores your clothes and generates outfits from what you already own.",
    image: "/images/styleme.png",
    tech: ["Angular", "Node.js", "Express.js", "REST APIs", "Firebase"],
    live: "https://drive.google.com/file/d/1Hox0GU5vjn6Zmxep-Tz5oX5rOxcfNtbc/view?usp=sharing",
    github: "https://github.com/weijiej2964/Fashion-Project",
  },
  {
    name: "Keysanity Typing Game",
    tagline: "1st place at the SEP Expo, Class of 2023.",
    blurb:
      "Race the clock typing random words while it tracks score and WPM. Built with my team over a full year.",
    image: "/images/sep11-fp.png",
    tech: ["JavaScript", "p5.js"],
    live: "https://sanilac6459.github.io/sep11-freedom-project/intro/",
    github: "https://github.com/sanilac6459/sep11-freedom-project",
  },
];

// Logo for each skill or tech tag (files in public/images)
export const ICONS: Record<string, string> = {
  TypeScript: "/images/typescript.png",
  JavaScript: "/images/js.png",
  Python: "/images/python.png",
  Java: "/images/java.png",
  SQL: "/images/sql.png",
  "C++": "/images/c++.png",
  Swift: "/images/swift.png",
  HTML: "/images/html5.png",
  CSS: "/images/css3.png",
  Git: "/images/git.png",
  GitHub: "/images/github.png",
  Docker: "/images/docker.png",
  npm: "/images/npm.png",
  "VS Code": "/images/vscode.png",
  Jupyter: "/images/jupyter.png",
  "Google Colab": "/images/colab.png",
  Postman: "/images/postman.png",
  Figma: "/images/figma.png",
  Xcode: "/images/xcode.png",
  Vercel: "/images/vercel.svg",
  Render: "/images/render.jpeg",
  OpenRouter: "/images/openrouter.webp",
  React: "/images/react.png",
  Angular: "/images/angular.png",
  "Tailwind CSS": "/images/tailwind-css.png",
  "Node.js": "/images/nodejs.png",
  "Express.js": "/images/express.png",
  "Next.js": "/images/Next.js.png",
  Flask: "/images/flask.png",
  Prisma: "/images/prisma.svg",
  "Socket.io": "/images/socketio.png",
  "OpenAI API": "/images/openai.png",
  "Gemini API": "/images/gemini.png",
  LangChain: "/images/langchain.png",
  Supabase: "/images/supabase.png",
  PostgreSQL: "/images/postgresql.png",
  MySQL: "/images/mysql.png",
  Firebase: "/images/firebase.png",
  ChromaDB: "/images/chromadb.png",
  "Power BI": "/images/powerbi.svg",
  // DAX: "/images/dax.svg",
  "Power Query": "/images/powerquery.png",
  "Power Automate": "/images/powerautomate.png",
  // Pandas: "/images/pandas.svg",
  // NumPy: "/images/numpy.svg",
  Stripe: "/images/stripe.jpeg",
  "p5.js": "/images/p5js.png",
  "REST APIs": "/images/restAPI.png",
};

// Same skills and groups as the old Skills section
export const SKILLS: [string, string[]][] = [
  [
    "languages",
    [
      "TypeScript",
      "JavaScript",
      "Python",
      "Java",
      "SQL",
      "C++",
      "Swift",
      "HTML",
      "CSS",
    ],
  ],
  [
    "tools",
    [
      "Git",
      "GitHub",
      "Docker",
      "npm",
      "VS Code",
      "Jupyter",
      "Google Colab",
      "Postman",
      "Figma",
      "Xcode",
      "Vercel",
      "Render",
      "OpenRouter",
    ],
  ],
  [
    "frameworks & libraries",
    [
      "React",
      "Angular",
      "Tailwind CSS",
      "Node.js",
      "Express.js",
      "Next.js",
      "Flask",
      "Prisma",
      "Socket.io",
      "OpenAI API",
      "Gemini API",
      "LangChain",
    ],
  ],
  [
    "databases & backend",
    ["Supabase", "PostgreSQL", "MySQL", "Firebase", "ChromaDB"],
  ],
  ["data", ["Power BI", "DAX", "Power Query", "Power Automate"]],
];

export const CONTACT = {
  email: "sanilachowdhury@gmail.com",
  linkedin: "https://www.linkedin.com/in/sanilachowdhury/",
  github: "https://github.com/sanilac6459",
};
