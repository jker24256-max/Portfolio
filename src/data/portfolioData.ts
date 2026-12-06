export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  category: string;
  status: string;
  summary: string;
  paragraphs: string[];
  technologies: string[];
  image: string;
  coordinates: string;
  focalNote: string;
  highlights: { label: string; value: string }[];
}

export interface PrincipleItem {
  index: string;
  title: string;
  description: string;
}

export interface SkillGroup {
  id: string;
  title: string;
  items: string[];
}

export interface JourneyStep {
  index: string;
  title: string;
  description: string;
  epoch: string;
}

export const PORTFOLIO_PROFILE = {
  name: 'Abdul Muhaymin Nawaz',
  handle: 'jker24256.',
  role: 'Developer, Designer & Problem Solver',
  tagline: 'Praemonitus, Praemunitus',
  heroImage: '/src/assets/images/hero_deep_space_nebula_1796578546967.jpg',
  portraitImage: '/assets/aistudio/image_b7e3989c.png',
  soundtrackUrl: '/assets/aistudio/Interstellar_Main_Theme_-_Hans_Zimmer__1__4d6ce0c5.mp3',
  heroHeadline: 'I turn curiosity into creation.',
  heroParagraphs: [
    'I build digital experiences, explore emerging technologies, and experiment with ideas that challenge the boundaries of what I know.',
    'My interests span software development, cybersecurity, artificial intelligence, and hardware experimentation.',
    'I believe the best way to understand technology is to build, break, explore, and improve.',
  ],
  aboutParagraphs: [
    'I’m Abdul Muhaymin Nawaz, also known as jker24256.',
    'I’m a technology enthusiast, developer, and experimental builder who enjoys understanding how things work and discovering what can be created with technology.',
    'My interests span web development, cybersecurity, artificial intelligence, software engineering, and hardware experimentation.',
    'I enjoy approaching problems from different perspectives, exploring unfamiliar technologies, and turning ideas into practical experiments.',
    'As the Founder & CTO of The Technostic Group, I’m interested in building technology-driven solutions and exploring meaningful digital products.',
    'My learning process is hands-on. I learn by experimenting, building projects, troubleshooting problems, and continuously improving my understanding.',
    'For me, technology is not just about writing code. It is about curiosity, problem-solving, creativity, and the freedom to build something that did not exist before.',
  ],
  principles: [
    {
      index: '01',
      title: 'Curiosity',
      description: 'Always asking how things work and what could be improved.',
    },
    {
      index: '02',
      title: 'Experimentation',
      description: 'Learning through practical implementation rather than theory alone.',
    },
    {
      index: '03',
      title: 'Problem Solving',
      description: 'Breaking complex problems into smaller, manageable challenges.',
    },
    {
      index: '04',
      title: 'Continuous Learning',
      description: 'Exploring unfamiliar technologies and developing new capabilities.',
    },
    {
      index: '05',
      title: 'Creative Engineering',
      description: 'Combining technical knowledge with creative thinking.',
    },
    {
      index: '06',
      title: 'Attention to Detail',
      description: 'Valuing thoughtful design, maintainable code, and usability.',
    },
  ] as PrincipleItem[],
  education: {
    degree: 'B.Tech in Computer Science and Engineering (Cyber Security)',
    institution: 'Techno Main Salt Lake',
    description: 'Currently pursuing undergraduate studies in computer science with a focus on cybersecurity.',
    interests: [
      'Computer networks',
      'Operating systems',
      'Programming',
      'Information security',
      'Network security',
      'Software engineering',
      'Digital forensics',
    ],
  },
  skills: [
    {
      id: 'web',
      title: 'Web Development',
      items: ['HTML', 'CSS', 'JavaScript', 'React', 'Responsive Web Design', 'UI Design'],
    },
    {
      id: 'programming',
      title: 'Programming & Development',
      items: ['Python', 'JavaScript', 'Git', 'GitHub'],
    },
    {
      id: 'cybersecurity',
      title: 'Cybersecurity',
      items: [
        'Kali Linux',
        'Parrot OS',
        'Network Security',
        'Penetration Testing',
        'CTF Challenges',
        'Digital Forensics',
      ],
    },
    {
      id: 'ai',
      title: 'Artificial Intelligence',
      items: [
        'Large Language Models',
        'Ollama',
        'AI Agent Development',
        'Local AI Deployment',
        'AI-assisted Development',
      ],
    },
    {
      id: 'hardware',
      title: 'Hardware & IoT',
      items: ['ESP32', 'Raspberry Pi', 'M5Stack', 'MicroPython', 'IoT Experimentation'],
    },
    {
      id: 'cloud',
      title: 'Cloud & Systems',
      items: ['Linux', 'Cloudflare', 'Cloudflare Pages', 'Google Cloud', 'Command-line Workflows'],
    },
  ] as SkillGroup[],
  projects: [
    {
      id: 'sentryops',
      index: '01',
      title: 'SentryOps',
      category: 'Cybersecurity / Network Analysis',
      status: 'Experimental project',
      summary:
        'SentryOps is a cybersecurity-focused project centered around Wi-Fi analysis, network assessment, and security reporting.',
      paragraphs: [
        'SentryOps is a cybersecurity-focused project centered around Wi-Fi analysis, network assessment, and security reporting.',
        'The goal is to create a practical environment for examining network conditions and presenting useful security insights.',
      ],
      technologies: ['Python', 'Networking', 'Cybersecurity'],
      image: '/src/assets/images/project_sentryops_cosmos_1796578546746.jpg',
      coordinates: 'RA 19h 50m 47s · DEC +08° 52′',
      focalNote: 'Signal telemetry & wireless environment diagnostics',
      highlights: [
        { label: 'Focus', value: 'Wi-Fi Analysis & Assessment' },
        { label: 'Output', value: 'Structured Security Reporting' },
        { label: 'Stack', value: 'Python · Networking' },
      ],
    },
    {
      id: 'ctf-companion',
      index: '02',
      title: 'CTF Companion',
      category: 'Cybersecurity / Development / AI',
      status: 'Experimental development',
      summary: 'CTF Companion is a project focused on assisting with Capture The Flag challenges.',
      paragraphs: [
        'CTF Companion is a project focused on assisting with Capture The Flag challenges.',
        'The project explores workflows related to cryptography, digital forensics, web security, reverse engineering, and steganography.',
        'It has been explored as a Python-based tool with a Tkinter GUI direction and possible AI integration.',
      ],
      technologies: ['Python', 'Tkinter', 'AI integration concepts', 'Cybersecurity'],
      image: '/src/assets/images/project_ctf_companion_1796578547070.jpg',
      coordinates: 'RA 05h 55m 10s · DEC +07° 24′',
      focalNote: 'Multi-discipline Capture The Flag workflow workbench',
      highlights: [
        { label: 'Disciplines', value: 'Crypto · Forensics · Reverse Eng.' },
        { label: 'Interface', value: 'Python & Tkinter GUI Direction' },
        { label: 'Exploration', value: 'AI-Assisted Challenge Analysis' },
      ],
    },
    {
      id: 'kali-caelestia',
      index: '03',
      title: 'Kali Caelestia',
      category: 'Linux / Cybersecurity / Operating Systems',
      status: 'Experimental concept',
      summary:
        'Kali Caelestia is an experimental Linux distribution concept exploring cybersecurity tooling, customization, and versatile computing.',
      paragraphs: [
        'Kali Caelestia is an experimental Linux distribution concept exploring cybersecurity tooling, customization, and versatile computing.',
        'The idea is to investigate how a Linux environment can be organized around security-focused workflows and everyday usability.',
      ],
      technologies: ['Linux', 'Kali Linux', 'Shell Scripting'],
      image: '/src/assets/images/project_kali_caelestia_1796578548036.jpg',
      coordinates: 'RA 00h 42m 44s · DEC +41° 16′',
      focalNote: 'Tailored Linux system architecture & security workflow design',
      highlights: [
        { label: 'Foundation', value: 'Linux & Kali Tooling' },
        { label: 'Objective', value: 'Security + Everyday Usability' },
        { label: 'Automation', value: 'Shell Scripting & Environment Design' },
      ],
    },
  ] as ProjectItem[],
  journey: [
    {
      index: '01',
      title: 'Academic Foundation',
      description:
        'Beginning my B.Tech journey in Computer Science and Engineering (Cyber Security) at Techno Main Salt Lake.',
      epoch: 'Foundation',
    },
    {
      index: '02',
      title: 'Exploring Development',
      description:
        'Learning through programming, web development, software projects, and practical experimentation.',
      epoch: 'Software',
    },
    {
      index: '03',
      title: 'Cybersecurity Exploration',
      description:
        'Exploring Linux environments, network security, penetration testing concepts, and CTF challenges.',
      epoch: 'Security',
    },
    {
      index: '04',
      title: 'Hardware Experimentation',
      description:
        'Working with microcontrollers, Raspberry Pi devices, ESP32 boards, and M5Stack hardware.',
      epoch: 'Hardware',
    },
    {
      index: '05',
      title: 'Artificial Intelligence',
      description:
        'Exploring local language models, AI-assisted development, and experimental agent architectures.',
      epoch: 'Intelligence',
    },
    {
      index: '06',
      title: 'Building The Technostic Group',
      description:
        'Developing an interest in building technology-driven solutions and exploring ideas through The Technostic Group.',
      epoch: 'Leadership',
    },
  ] as JourneyStep[],
  contact: {
    intro:
      'I’m always interested in exploring ideas, discussing technology, learning from others, and connecting with people who enjoy building things.',
    subIntro:
      'Whether it’s a technical discussion, a collaboration opportunity, or simply an interesting idea, feel free to reach out.',
    email: 'jker24256@gmail.com',
    github: 'https://github.com/jker24256-max',
    linkedin: 'https://www.linkedin.com/in/abdul-muhaymin-nawaz-6a3a043b3',
    website: 'https://technosticsgroup.com',
  },
  footer: {
    brand: 'jker24256.',
    tagline: 'Praemonitus, Praemunitus.',
    copyright: '© 2026 Abdul Muhaymin Nawaz. Built with curiosity, experimentation, and code.',
  },
};
