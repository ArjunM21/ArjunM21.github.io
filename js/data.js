/*
 * SITE CONTENT — the main file to edit (README.md lists the few lines repeated in index.html).
 *
 * Everything on the page (About, Research, Publications, Projects, CV, Contact)
 * is drawn from the object below. Layout lives in index.html / css / js/render.js.
 *
 * Rules of thumb
 *  - Keep the quotes and commas. Each item is { ... }, and items are separated by commas.
 *  - To hide an item without deleting it, add   show: false,
 *  - Text is plain text (no HTML). Links go in the `links` lists as { label, url }.
 *  - After editing, open index.html in a browser to check, then commit and push.
 */
window.SITE = {

  profile: {
    name: "Arjun M.",
    role: "PhD Research Scholar",
    affiliation: "Department of Chemical Engineering, Indian Institute of Technology Delhi",

    // ── INCOMING POSITION ─────────────────────────────────────────────────────
    // This one line is the only place this appears. Set it to "" to remove the badge.
    incoming: "Incoming postdoctoral researcher, National University of Singapore",
    // ──────────────────────────────────────────────────────────────────────────

    tagline: "Hierarchical reinforcement learning for energy systems and large-scale optimisation.",

    about: [
      "I am a PhD research scholar in the Department of Chemical Engineering at the Indian Institute of Technology Delhi, advised by Dr. Hariprasad Kodamana and Dr. Manojkumar Ramteke. My doctoral research develops adaptive and hierarchical reinforcement learning frameworks for integer programming, energy systems and sustainable computing.",
      "Much of that work teaches reinforcement learning agents to choose cutting planes inside integer programming solvers, with applications in sensor network design. I am now carrying the same hierarchical ideas into energy systems: coordinated control of virtual power plants, and sustainable control of fleets of data centres.",
      "Before Delhi, I completed a Master of Science by Research at the Indian Institute of Technology Tirupati with Dr. Nabil Magbool Jan, on optimal sensor network design via convex optimisation, and a Bachelor of Technology at the National Institute of Technology Calicut."
    ],

    interests: [
      "Reinforcement learning",
      "Integer programming & combinatorial optimisation",
      "Machine learning for optimisation",
      "Sensor network design"
    ],

    // Public profile links shown in the hero and in Contact. No email address on purpose.
    links: [
      { label: "Google Scholar", url: "https://scholar.google.com/citations?user=jWHCwIcAAAAJ&hl=en" },
      { label: "LinkedIn", url: "https://www.linkedin.com/in/arjunm97/" }
    ],

    contactNote: "You can reach me on LinkedIn. My published papers are on Google Scholar.",

    // Path to a CV PDF inside this repo, e.g. "assets/Arjun_M_CV.pdf".
    // Leave empty for no download button. Before adding a PDF, make sure it has no
    // phone number, email or other personal details: everything in this repo is public.
    cvPdf: ""
  },

  /* ── RESEARCH THEMES ─────────────────────────────────────────────────────── */
  research: [
    {
      title: "Hierarchical RL for energy systems and sustainable computing",
      summary: "Extending hierarchical reinforcement learning from solvers to energy and process systems: coordinated control of virtual power plants, and sustainable control of multiple data centres.",
      points: [
        "Hierarchical RL for coordinated control of virtual power plants.",
        "Hierarchical RL for sustainable control of multiple data centres."
      ],
      tags: ["Hierarchical RL", "Virtual power plants", "Data centres"]
    },
    {
      title: "Learning to cut: RL inside integer programming solvers",
      summary: "Developing reinforcement learning methods for accelerating large-scale integer programming through adaptive cut selection, with applications in sensor network design and related combinatorial optimisation problems.",
      points: [
        "Hierarchical and actor-critic RL frameworks for dynamic cut selection.",
        "Multi-agent RL strategies for cutting plane selection.",
        "Imitation-learning-based cut selection (MIRACLE)."
      ],
      tags: ["Cut selection", "Actor-critic", "Multi-agent RL", "Imitation learning"]
    },
    {
      title: "Optimal sensor network design",
      summary: "Information-theoretic formulations for optimal sensor placement in linear steady-state data reconciliation, using entropy and Kullback–Leibler divergence.",
      points: [
        "Sensor selection formulated as an integer semidefinite program.",
        "A branch-and-bound strategy for globally optimal network design."
      ],
      tags: ["Convex optimisation", "Semidefinite programming", "Information theory"]
    },
    {
      title: "Optimisation for process systems",
      summary: "Collaborative, optimisation-focused work on process and energy systems.",
      points: [
        "Methane emission quantification.",
        "Green ammonia production.",
        "CO2-to-methanol conversion."
      ],
      tags: ["Process systems", "Techno-economic assessment"]
    }
  ],

  /* ── PUBLICATIONS ────────────────────────────────────────────────────────────
   * type:   "journal" | "conference"
   * status: "published" | "submitted" | "in-preparation"
   * `me` is the author name to highlight. Order here is the order on the page
   * within each group (published first, then submitted, then in preparation).
   */
  me: "Arjun M.",
  publications: [
    {
      title: "MIRACLE: Model-free Imitation and Reinforcement Learning for Adaptive Cut-Selection",
      authors: "Arjun M., R. Tandon, A. Gupta, H. Kodamana, M. Ramteke",
      venue: "International Conference on Learning Representations (ICLR), 2026",
      type: "conference", status: "published",
      links: [{ label: "Scholar", url: "https://scholar.google.com/citations?view_op=view_citation&hl=en&user=jWHCwIcAAAAJ&citation_for_view=jWHCwIcAAAAJ:Y0pCki6q_DkC" }]
    },
    {
      title: "Hierarchical Reinforcement Learning with Dynamic Meta Agent for Adaptive Cut Selection in Integer Programming with Applications to Sensor Network Design",
      authors: "Arjun M., F. You, M. Ramteke, H. Kodamana",
      venue: "Industrial & Engineering Chemistry Research, 64(44): 21148–21166, 2025",
      type: "journal", status: "published",
      links: [{ label: "Scholar", url: "https://scholar.google.com/citations?view_op=view_citation&hl=en&user=jWHCwIcAAAAJ&citation_for_view=jWHCwIcAAAAJ:UeHWp8X0CEIC" }]
    },
    {
      title: "Comparison of actor-critic reinforcement learning methods for adaptive cut selection for integer programming with applications to sensor network design",
      authors: "Arjun M., M. Ramteke, H. Kodamana",
      venue: "Computers & Chemical Engineering, article 109411",
      type: "journal", status: "published",
      links: [{ label: "Scholar", url: "https://scholar.google.com/citations?view_op=view_citation&hl=en&user=jWHCwIcAAAAJ&citation_for_view=jWHCwIcAAAAJ:2osOgNQ5qMEC" }]
    },
    {
      title: "Benchmarking of Multi-agent Reinforcement Learning Strategies for Optimizing Cutting Plane Selection",
      authors: "Arjun M., H. Kodamana, M. Ramteke",
      venue: "IFAC-PapersOnLine, 59(6): 169–174, 2025",
      type: "conference", status: "published",
      links: [{ label: "Scholar", url: "https://scholar.google.com/citations?view_op=view_citation&hl=en&user=jWHCwIcAAAAJ&citation_for_view=jWHCwIcAAAAJ:9yKSN-GCB0IC" }]
    },
    {
      title: "Convex optimization approach to design sensor networks using information theoretic measures",
      authors: "Arjun M., N. Magbool Jan",
      venue: "AIChE Journal, e18267",
      type: "journal", status: "published",
      links: [{ label: "Scholar", url: "https://scholar.google.com/citations?view_op=view_citation&hl=en&user=jWHCwIcAAAAJ&citation_for_view=jWHCwIcAAAAJ:u-x6o8ySG0sC" }]
    },
    {
      title: "Cover Cut Based Algorithm for Optimal Sensor Network Design",
      authors: "Arjun M., N. Magbool Jan",
      venue: "AIChE Annual Meeting, 2022",
      type: "conference", status: "published",
      links: [{ label: "Scholar", url: "https://scholar.google.com/citations?view_op=view_citation&hl=en&user=jWHCwIcAAAAJ&citation_for_view=jWHCwIcAAAAJ:Tyk-4Ss8FVUC" }]
    },

    {
      title: "Climate-justified Decentralized Green Ammonia Production Optimization",
      authors: "Mehbooba R., Arjun M., H. Kodamana",
      venue: "Manuscript in preparation, 2026",
      type: "journal", status: "in-preparation", links: []
    },
    {
      title: "Multi-Objective Superstructure Optimization and Techno-economic Assessment of Electrified CO2 to Methanol Conversion",
      authors: "S. Mazumder, Arjun M., H. Kodamana, S. Roy, M. A. Haider",
      venue: "Manuscript in preparation, 2026",
      type: "journal", status: "in-preparation", links: []
    }
  ],

  /* ── PROJECTS ────────────────────────────────────────────────────────────── */
  projects: [
    {
      title: "Process Simulation for Methanol Synthesis Optimization",
      where: "NIT Calicut", when: "Jul–Dec 2019",
      summary: "Simulated and optimized a CO2 hydrogenation process using DWSIM; employed Nelder-Mead optimization.",
      tags: ["Process simulation (DWSIM)", "Flowsheet optimization"], links: []
    },
    {
      title: "Modeling of Microcrystalline Diamond Coated Heat Sinks",
      where: "IIT Madras", when: "May–Jul 2019",
      summary: "Developed a 3D FEM model in COMSOL Multiphysics to study heat transfer in diamond-coated heat sinks.",
      tags: ["FEM modeling (COMSOL)", "Heat transfer simulation"], links: []
    },
    {
      title: "Peroxide-Assisted Lignin Extraction from Banana Agro-Waste",
      where: "NIT Calicut", when: "Jun 2018–Apr 2019",
      summary: "Extracted and characterized lignin from banana stalk black liquor using FTIR, DSC and XRD.",
      tags: ["Wet lab chemistry", "Biomass processing", "Material characterization"], links: []
    },
    {
      title: "Vibration Damping Modeling using COMSOL",
      where: "NPOL, DRDO", when: "Dec 2016–Jan 2017",
      summary: "Modeled viscoelastic damping interfaces for underwater sensors using COMSOL Multiphysics.",
      tags: ["FEM simulation (COMSOL)", "Material modeling"], links: []
    },
    {
      title: "Synthesis of Polymers for Solar Cells",
      where: "CUSAT", when: "May–Jul 2016",
      summary: "Synthesized and characterized poly(3-hexylthiophene-co-benzothiadiazole) copolymers for organic solar cell applications.",
      tags: ["Polymer synthesis", "Organic chemistry techniques"], links: []
    }
  ],

  /* ── CV (shown on the page) ──────────────────────────────────────────────── */
  cv: {
    education: [
      { degree: "Doctor of Philosophy", place: "Indian Institute of Technology Delhi", when: "2023 – Present" },
      { degree: "Master of Science by Research", place: "Indian Institute of Technology Tirupati", when: "2020 – 2023" },
      { degree: "Bachelor of Technology", place: "National Institute of Technology Calicut", when: "2015 – 2019" }
    ],
    experience: [
      {
        title: "Doctoral research: Adaptive and Hierarchical Reinforcement Learning Frameworks for Integer Programming, Energy Systems, and Sustainable Computing",
        place: "Indian Institute of Technology Delhi", when: "2023 – Present",
        detail: "Guides: Dr. Hariprasad Kodamana and Dr. Manojkumar Ramteke. Tools: Python, PyTorch, high-performance computing, integer programming solvers, multi-agent and hierarchical reinforcement learning."
      },
      {
        title: "Master's research: Optimal Sensor Network Design via Convex Optimization",
        place: "Indian Institute of Technology Tirupati", when: "2020 – 2023",
        detail: "Guide: Dr. Nabil Magbool Jan. Tools: MATLAB, GAMS, convex optimization, semidefinite programming, mathematical modeling."
      }
    ],
    skills: [
      { group: "Programming", items: "Python, MATLAB, C++, UNIX shell scripting" },
      { group: "Libraries", items: "PyTorch, Scikit-learn, Pandas, NumPy, Matplotlib, PuLP" },
      { group: "Software", items: "GAMS, COMSOL Multiphysics, Overleaf, Git" },
      { group: "Languages", items: "English (fluent), Hindi (proficient), Malayalam (native)" }
    ],
    coursework: [
      "Reinforcement Learning", "Computational Methods in Optimization", "Integer Optimization",
      "Modern Control Theory", "Process Data Analytics", "Multivariate Data Analysis"
    ],
    achievements: [
      "National Talent Search Examination scholar (2011)",
      "Regional Mathematical Olympiad qualifier (2013)",
      "Graduate Aptitude Test in Engineering (GATE) qualifier (2019)"
    ],
    service: [
      "Member of the Research Affairs Council (Jan–Apr 2022): represented research scholars, addressing academic and administrative concerns with the institute authorities."
    ],
    beyond: "International FIDE-rated chess player; badminton, flute and reading fiction."
  }
};
