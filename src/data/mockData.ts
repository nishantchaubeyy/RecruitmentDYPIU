import { Job, Application, Interview, AuditLog, NotificationItem, User, ApplicationDocument } from '../types';

// Seeded Document Center vaults, keyed by user id (demo applicant only).
export const INITIAL_DOCUMENTS: Record<string, ApplicationDocument[]> = {
  'usr-applicant-1': [
    { id: 'doc-101', documentType: 'Curriculum Vitae / Resume', fileName: 'Dr_Rajesh_Sharma_Academic_CV_2026.pdf', fileSize: '1.4 MB', uploadedAt: '2026-08-11 14:10', verified: true },
    { id: 'doc-102', documentType: 'Doctoral Degree & Transcripts', fileName: 'IIT_Bombay_PhD_Degree_Provisional.pdf', fileSize: '2.9 MB', uploadedAt: '2026-08-11 14:15', verified: true },
    { id: 'doc-103', documentType: 'Experience & Relieving Letters', fileName: 'Symbiosis_Experience_Certificates.pdf', fileSize: '1.8 MB', uploadedAt: '2026-08-11 14:20', verified: true }
  ]
};

export const INSTITUTES_AND_DEPARTMENTS: { [key: string]: string[] } = {
  'School of Engineering & Technology': [
    'Computer Science & Engineering',
    'Artificial Intelligence & Data Science',
    'Robotics & Automation',
    'Bio-Engineering',
    'Electrical & Electronics'
  ],
  'School of Liberal Arts & Humanities': [
    'Journalism & Mass Communication',
    'Applied Psychology',
    'Economics & Public Policy',
    'English Studies & Communication'
  ],
  'School of Sciences': [
    'Applied Physics & Nano-materials',
    'Chemistry & Polymer Science',
    'Mathematics & Computational Science',
    'Biotechnology & Bioinformatics'
  ],
  'School of Management & Commerce': [
    'Digital Business & Analytics',
    'Marketing & Financial Technologies',
    'Innovation & Entrepreneurship'
  ],
  'Centre for Innovation & Research': [
    'Advanced Research & Development',
    'Technology Transfer & Incubation',
    'Interdisciplinary Projects'
  ],
  'Central Administration & Support': [
    'Admissions & Student Outreach',
    'Information Technology Services',
    'Human Resources Department',
    'Registrar & Academic Council Office',
    'Examination & Evaluation Division',
    'Library & Information Resources'
  ]
};

// Demo credentials (prototype only). The apparent "hash" is a reversible stub.
// TODO(backend): replace hashPassword/verifyPassword with real server-side hashing.
export const hashPassword = (plain: string): string => `stub$${btoa(unescape(encodeURIComponent(plain)))}`;
export const verifyPassword = (plain: string, hash?: string): boolean =>
  !!hash && hash === hashPassword(plain);

export const INITIAL_USERS: User[] = [
  {
    id: 'usr-admin-1',
    name: 'Dr. Suresh Patil',
    email: 'admin@dypiu.ac.in',
    role: 'super_admin',
    department: 'Registrar & Academic Council Office',
    institute: 'Central Administration & Support',
    status: 'Active',
    createdAt: '2025-01-10',
    lastLogin: '2026-08-25 10:15 AM',
    passwordHash: hashPassword('UniversitySecure@2026'),
    emailVerified: true
  },
  {
    id: 'usr-hr-1',
    name: 'Pooja Kulkarni',
    email: 'hr@dypiu.ac.in',
    role: 'hr_admin',
    department: 'Human Resources Department',
    institute: 'Central Administration & Support',
    status: 'Active',
    createdAt: '2025-02-01',
    lastLogin: '2026-08-25 11:30 AM',
    passwordHash: hashPassword('UniversitySecure@2026'),
    emailVerified: true
  },
  {
    id: 'usr-committee-1',
    name: 'Prof. Arvind Deshmukh',
    email: 'selection.engg@dypiu.ac.in',
    role: 'selection_committee',
    department: 'Computer Science & Engineering',
    institute: 'School of Engineering & Technology',
    status: 'Active',
    createdAt: '2025-03-15',
    lastLogin: '2026-08-24 04:45 PM',
    passwordHash: hashPassword('UniversitySecure@2026'),
    emailVerified: true
  },
  {
    id: 'usr-applicant-1',
    name: 'Dr. Rajesh Sharma',
    email: 'rajesh.sharma@example.com',
    role: 'applicant',
    phone: '+91 98230 45678',
    status: 'Active',
    createdAt: '2026-08-10',
    lastLogin: '2026-08-25 09:00 AM',
    passwordHash: hashPassword('DemoPass@2026'),
    emailVerified: true
  }
];

// Guest / unauthenticated sentinel. Never a Super Admin by default.
export const GUEST_USER: User = {
  id: 'usr-guest',
  name: 'Guest',
  email: '',
  role: 'applicant',
  status: 'Active',
  createdAt: '2026-01-01',
  isGuest: true,
  emailVerified: false
};

export const INITIAL_JOBS: Job[] = [
  {
    id: 'job-101',
    referenceNumber: 'DYPIU/REC/2026/T-01',
    title: 'Assistant Professor (Artificial Intelligence & Machine Learning)',
    category: 'Teaching',
    institute: 'School of Engineering & Technology',
    department: 'Artificial Intelligence & Data Science',
    employmentType: 'Full-time',
    location: 'Akurdi Campus, Pune',
    positions: 3,
    deadline: '2026-09-30',
    postedDate: '2026-08-01',
    status: 'Published',
    minExperience: 2,
    maxExperience: 6,
    minQualification: 'Ph.D. in Computer Science / AI / Data Science with First Class in B.Tech & M.Tech',
    salaryBand: 'UGC 7th CPC Level 10 (₹57,700 – ₹1,82,400) + Allowances',
    overview: 'Dr. D. Y. Patil International University invites applications from passionate academicians and researchers with strong credentials in Artificial Intelligence, Deep Learning, and Generative Systems to educate future engineers and drive high-impact research.',
    responsibilities: [
      'Deliver undergraduate and postgraduate courses in Deep Learning, NLP, and Computer Vision.',
      'Establish and mentor research projects, securing external grants from DST, SERB, or industry sponsors.',
      'Guide B.Tech and M.Tech capstone projects and Ph.D. scholars.',
      'Contribute to curriculum modernization aligned with NEP 2020 guidelines.',
      'Participate in department accreditation (NAAC, NBA) and university governance.'
    ],
    requirements: [
      'Ph.D. degree in AI/ML, Computer Science, or closely related discipline from a recognized University/Institute of National Eminence.',
      'Minimum of 2 high-quality research papers in SCI/Scopus-indexed Q1/Q2 journals.',
      'Demonstrated teaching pedagogy and hands-on lab experience with PyTorch, TensorFlow, and GPU clusters.'
    ],
    skills: ['Deep Learning', 'PyTorch', 'TensorFlow', 'Computer Vision', 'Generative AI', 'Academic Mentorship', 'Curriculum Design'],
    requiredDocuments: ['Curriculum Vitae', 'Ph.D. Degree & Marksheets', 'Experience Certificates', 'Top 3 Research Papers', 'Statement of Teaching & Research Philosophy'],
    applicationsCount: 14,
    isClosingSoon: false
  },
  {
    id: 'job-102',
    referenceNumber: 'DYPIU/REC/2026/T-02',
    title: 'Associate Professor (Bio-Engineering & Synthetic Biology)',
    category: 'Teaching',
    institute: 'School of Engineering & Technology',
    department: 'Bio-Engineering',
    employmentType: 'Full-time',
    location: 'Akurdi Campus, Pune',
    positions: 2,
    deadline: '2026-09-05',
    postedDate: '2026-08-05',
    status: 'Published',
    minExperience: 8,
    maxExperience: 14,
    minQualification: 'Ph.D. in Bio-Engineering / Biotechnology / Biomedical Engineering',
    salaryBand: 'UGC 7th CPC Level 13A (₹1,31,400 – ₹2,17,100) + Allowances',
    overview: 'Seeking an accomplished academic leader to spearhead research in Biomaterials, Tissue Engineering, and Synthetic Biology while building international collaborative laboratories.',
    responsibilities: [
      'Lead research groups in Bio-fabrication and Cellular Therapeutics.',
      'Teach core bio-engineering subjects to UG and PG students.',
      'Secure competitive research funding and file patents.',
      'Supervise doctoral dissertations.'
    ],
    requirements: [
      'Ph.D. with minimum 8 years of post-PhD teaching/research experience.',
      'Minimum 7 publications in peer-reviewed SCI journals.',
      'Evidence of having guided at least one Ph.D. candidate.'
    ],
    skills: ['Biomaterials', 'Synthetic Biology', 'CRISPR Tools', 'Grant Writing', 'Doctoral Supervision'],
    requiredDocuments: ['Curriculum Vitae', 'Doctoral Certificates', 'List of Publications with Impact Factor', 'Research Grant History', 'ID Proof'],
    applicationsCount: 8,
    isClosingSoon: true
  },
  {
    id: 'job-103',
    referenceNumber: 'DYPIU/REC/2026/T-03',
    title: 'Professor & Head of Department (Journalism & Digital Media)',
    category: 'Teaching',
    institute: 'School of Liberal Arts & Humanities',
    department: 'Journalism & Mass Communication',
    employmentType: 'Full-time',
    location: 'Akurdi Campus, Pune',
    positions: 1,
    deadline: '2026-09-15',
    postedDate: '2026-08-02',
    status: 'Published',
    minExperience: 10,
    minQualification: 'Ph.D. in Mass Communication / Journalism / Media Studies',
    salaryBand: 'UGC 7th CPC Level 14 (₹1,44,200 – ₹2,18,200) + Special Academic Allowance',
    overview: 'Visionary leadership role to build a contemporary media school focused on computational journalism, investigative broadcasting, and digital storytelling.',
    responsibilities: [
      'Provide academic and administrative leadership for the Department of Journalism & Mass Communication.',
      'Foster industry partnerships with prominent media houses, broadcasters, and digital publishing studios.',
      'Teach masterclasses in Media Ethics, Digital Broadcasting, and Data Journalism.'
    ],
    requirements: [
      'Ph.D. with minimum 10 years experience in university teaching and/or senior media industry leadership.',
      'Minimum 10 publications in indexed journals or books published by international publishers.'
    ],
    skills: ['Academic Administration', 'Media Production', 'Curriculum Overhaul', 'Industry Partnerships', 'Broadcasting'],
    requiredDocuments: ['Detailed CV', 'Ph.D. Degree Certificate', 'Selected Media Portfolio / Publications', 'Strategic Vision Statement'],
    applicationsCount: 5,
    isClosingSoon: false
  },
  {
    id: 'job-104',
    referenceNumber: 'DYPIU/REC/2026/NT-01',
    title: 'Senior Network & Cloud Infrastructure Engineer',
    category: 'Non-Teaching',
    institute: 'Central Administration & Support',
    department: 'Information Technology Services',
    employmentType: 'Full-time',
    location: 'Akurdi Campus, Pune',
    positions: 2,
    deadline: '2026-09-10',
    postedDate: '2026-08-08',
    status: 'Published',
    minExperience: 5,
    maxExperience: 10,
    minQualification: 'B.E. / B.Tech in IT / Computer Engineering / Electronics or MCA with certifications (CCNP / AWS / Azure)',
    salaryBand: '₹8,50,000 – ₹12,50,000 per annum (Commensurate with experience)',
    overview: 'Responsible for architecting, securing, and maintaining campus-wide multi-gigabit networking, Wi-Fi 6 infrastructure, datacenter servers, and cloud workloads for over 10,000 users.',
    responsibilities: [
      'Manage university core switches, firewalls (Fortinet/Palo Alto), VLANs, and VPN gateways.',
      'Administer on-premises VMware virtualization and hybrid cloud backups on AWS.',
      'Ensure 99.9% uptime for university ERP, LMS, and portal hosting.',
      'Implement cybersecurity protocols, patch management, and periodic vulnerability audits.'
    ],
    requirements: [
      '5+ years managing enterprise campus network and server infrastructure.',
      'Strong proficiency in Linux/Windows server administration, DNS, DHCP, SSL, and Active Directory.',
      'Valid Cisco (CCNP) or Cloud Architect certification preferred.'
    ],
    skills: ['Network Architecture', 'Fortinet Firewalls', 'Cisco Switching', 'AWS/Azure', 'Linux Sysadmin', 'Vulnerability Assessment'],
    requiredDocuments: ['Updated Resume', 'Degree Certificates', 'Professional Certifications (CCNA/CCNP/Cloud)', 'Experience Proof'],
    applicationsCount: 19,
    isClosingSoon: false
  },
  {
    id: 'job-105',
    referenceNumber: 'DYPIU/REC/2026/NT-02',
    title: 'Assistant Director — Admissions & Outreach',
    category: 'Non-Teaching',
    institute: 'Central Administration & Support',
    department: 'Admissions & Student Outreach',
    employmentType: 'Full-time',
    location: 'Akurdi Campus, Pune',
    positions: 1,
    deadline: '2026-08-30',
    postedDate: '2026-08-01',
    status: 'Published',
    minExperience: 6,
    maxExperience: 12,
    minQualification: 'Master’s Degree in Management / Marketing / Public Relations',
    salaryBand: '₹9,00,000 – ₹14,00,000 per annum',
    overview: 'Drive national and international student recruitment strategies, lead the counseling team, and represent DYPIU across educational conclaves and school partnerships.',
    responsibilities: [
      'Formulate and execute student intake campaigns for UG, PG, and Doctoral programs.',
      'Oversee admissions CRM, lead nurturing pipelines, and conversion tracking.',
      'Coordinate campus open days, school outreach webinars, and education fair presence.',
      'Supervise a team of 10+ admissions counselors and tele-callers.'
    ],
    requirements: [
      'Proven track record in university/higher education admissions management.',
      'Exceptional communication, presentation, and analytical skills.',
      'Deep understanding of entrance exams, state counseling norms, and international admissions.'
    ],
    skills: ['Admissions Strategy', 'CRM (Salesforce/LeadSquared)', 'Public Speaking', 'Team Leadership', 'Campaign Analytics'],
    requiredDocuments: ['Curriculum Vitae', 'Master’s Degree Certificate', 'Proof of Previous Leadership Experience'],
    applicationsCount: 12,
    isClosingSoon: true
  },
  {
    id: 'job-106',
    referenceNumber: 'DYPIU/REC/2026/T-04',
    title: 'Assistant Professor (Applied Psychology & Cognitive Science)',
    category: 'Teaching',
    institute: 'School of Liberal Arts & Humanities',
    department: 'Applied Psychology',
    employmentType: 'Full-time',
    location: 'Akurdi Campus, Pune',
    positions: 2,
    deadline: '2026-10-15',
    postedDate: '2026-08-12',
    status: 'Published',
    minExperience: 1,
    minQualification: 'Ph.D. in Psychology / Cognitive Science / Clinical Psychology with UGC-NET',
    salaryBand: 'UGC 7th CPC Level 10 (₹57,700 – ₹1,82,400) + Allowances',
    overview: 'Join the dynamic behavioral sciences faculty to teach experimental psychology, neuroscience of decision making, and counseling practices.',
    responsibilities: [
      'Teach UG/PG modules in Cognitive Psychology, Research Methodologies, and Psychometrics.',
      'Manage the Department Psychometric Assessment & Eye-Tracking Laboratory.',
      'Publish research in peer-reviewed behavioral journals.'
    ],
    requirements: [
      'Ph.D. in relevant discipline with strong quantitative and statistical analysis skills (SPSS/R).',
      'UGC-NET or JRF qualification.'
    ],
    skills: ['Cognitive Psychology', 'Psychometrics', 'SPSS/R Analysis', 'Behavioral Research', 'Student Mentoring'],
    requiredDocuments: ['CV', 'UGC-NET Certificate', 'Ph.D. Degree', 'Research Samples'],
    applicationsCount: 6,
    isClosingSoon: false
  },
  {
    id: 'job-107',
    referenceNumber: 'DYPIU/REC/2026/T-05',
    title: 'Post-Doctoral Research Fellow (Green Chemistry & Polymer Science)',
    category: 'Teaching',
    institute: 'School of Sciences',
    department: 'Chemistry & Polymer Science',
    employmentType: 'Contract',
    location: 'Akurdi Campus, Pune',
    positions: 2,
    deadline: '2026-09-20',
    postedDate: '2026-08-14',
    status: 'Published',
    minExperience: 0,
    maxExperience: 3,
    minQualification: 'Ph.D. in Chemistry / Polymer Science / Materials Chemistry awarded within the last 3 years',
    salaryBand: '₹65,000 – ₹80,000 per month consolidated fellowship + HRA',
    overview: 'Sponsored research fellowship focusing on biodegradable polymers, bioplastics from agricultural waste, and circular catalysis.',
    responsibilities: [
      'Conduct experimental synthesis and characterization (NMR, FTIR, SEM, TGA).',
      'Draft patent applications and publish high-impact journal manuscripts.',
      'Assist in supervising master dissertation students.'
    ],
    requirements: [
      'Proven expertise in polymer synthesis and green chemical processes.',
      'At least 3 first-author papers in SCI Q1 journals.'
    ],
    skills: ['Polymer Synthesis', 'Spectroscopy (NMR/FTIR)', 'Thermal Analysis', 'Scientific Writing'],
    requiredDocuments: ['CV', 'Ph.D. Thesis Summary', 'Reprint of Top 2 Papers', 'Two Letters of Recommendation'],
    applicationsCount: 11,
    isClosingSoon: false
  },
  {
    id: 'job-108',
    referenceNumber: 'DYPIU/REC/2026/NT-03',
    title: 'Laboratory Superintendent (Robotics & Mechatronics Lab)',
    category: 'Non-Teaching',
    institute: 'School of Engineering & Technology',
    department: 'Robotics & Automation',
    employmentType: 'Full-time',
    location: 'Akurdi Campus, Pune',
    positions: 1,
    deadline: '2026-08-20',
    postedDate: '2026-07-20',
    status: 'Closed',
    minExperience: 4,
    minQualification: 'Diploma or B.E./B.Tech in Mechatronics / Instrumentation / Electronics',
    salaryBand: '₹4,50,000 – ₹6,50,000 per annum',
    overview: 'Maintain advanced industrial robotic arms, PLC systems, pneumatic test rigs, and assist faculty in laboratory practical sessions.',
    responsibilities: [
      'Maintain robotic arms (KUKA/Universal Robots), PLC programming stations, and 3D printers.',
      'Ensure laboratory safety protocols, inventory calibration, and consumable procurement.',
      'Support students in prototyping capstone robotics designs.'
    ],
    requirements: [
      '4+ years handling academic or industrial robotics lab setups.',
      'Hands-on experience in PLC ladder logic, Arduino/Raspberry Pi, and sensor integration.'
    ],
    skills: ['Robotics Hardware', 'PLC Programming', 'Lab Safety', 'Inventory Management', 'Soldering & PCB'],
    requiredDocuments: ['Resume', 'Diploma/Degree Certificates', 'Experience Proof'],
    applicationsCount: 22,
    isClosingSoon: false
  }
];

export const INITIAL_APPLICATIONS: Application[] = [
  {
    id: 'app-2026-001',
    referenceNumber: 'APP-2026-000124',
    jobId: 'job-101',
    jobTitle: 'Assistant Professor (Artificial Intelligence & Machine Learning)',
    jobCategory: 'Teaching',
    institute: 'School of Engineering & Technology',
    department: 'Artificial Intelligence & Data Science',
    applicantId: 'usr-applicant-1',
    applicantName: 'Dr. Rajesh Sharma',
    applicantEmail: 'rajesh.sharma@example.com',
    applicantPhone: '+91 98230 45678',
    appliedAt: '2026-08-11 14:32',
    updatedAt: '2026-08-20 16:15',
    status: 'Shortlisted',
    currentStep: 10,
    personalDetails: {
      firstName: 'Rajesh',
      lastName: 'Sharma',
      email: 'rajesh.sharma@example.com',
      phone: '+91 98230 45678',
      alternatePhone: '+91 98230 11223',
      dob: '1990-05-14',
      gender: 'Male',
      nationality: 'Indian',
      categoryQuota: 'General',
      currentAddress: 'B-402, Rohan Viti, Baner, Pune, Maharashtra 411045',
      permanentAddress: 'B-402, Rohan Viti, Baner, Pune, Maharashtra 411045',
      linkedinUrl: 'https://linkedin.com/in/rajesh-sharma-ai',
      googleScholarUrl: 'https://scholar.google.com/citations?user=dypiusharma'
    },
    education: [
      {
        id: 'edu-1',
        degree: 'Ph.D. in Computer Science (Deep Learning)',
        fieldOfStudy: 'Artificial Intelligence & Deep Neural Networks',
        institution: 'Indian Institute of Technology Bombay',
        universityBoard: 'IIT Bombay',
        yearOfPassing: '2021',
        scorePercentageOrCgpa: '9.4 CGPA'
      },
      {
        id: 'edu-2',
        degree: 'M.Tech in Computer Engineering',
        fieldOfStudy: 'Computer Science & Engineering',
        institution: 'College of Engineering Pune (COEP)',
        universityBoard: 'SPPU Pune',
        yearOfPassing: '2016',
        scorePercentageOrCgpa: '8.9 CGPA'
      },
      {
        id: 'edu-3',
        degree: 'B.E. in Information Technology',
        fieldOfStudy: 'Information Technology',
        institution: 'Pune Institute of Computer Technology (PICT)',
        universityBoard: 'SPPU Pune',
        yearOfPassing: '2014',
        scorePercentageOrCgpa: '81.5%'
      }
    ],
    experience: [
      {
        id: 'exp-1',
        designation: 'Assistant Professor (Ad-hoc)',
        organization: 'Symbiosis Institute of Technology, Pune',
        fromDate: '2021-08-01',
        isCurrent: true,
        responsibilitiesSummary: 'Teaching Neural Networks, Natural Language Processing; guiding 4 M.Tech theses; received Department Best Faculty Award 2024.',
        subjectsTaught: 'Deep Learning, NLP, Advanced Algorithms'
      },
      {
        id: 'exp-2',
        designation: 'Senior Research Fellow (SRF)',
        organization: 'IIT Bombay Computer Science Dept',
        fromDate: '2018-07-01',
        toDate: '2021-06-30',
        isCurrent: false,
        responsibilitiesSummary: 'Doctoral research on multi-modal transformer networks for Indic language understanding.'
      }
    ],
    publications: [
      {
        id: 'pub-1',
        title: 'Efficient Multi-modal Attention for Low-resource Indic Dialects',
        journalOrConference: 'IEEE Transactions on Neural Networks and Learning Systems',
        publicationType: 'Journal',
        year: '2023',
        doiOrLink: '10.1109/TNNLS.2023.328911',
        indexedIn: 'SCI / Scopus Q1 (Impact Factor: 10.4)'
      },
      {
        id: 'pub-2',
        title: 'Contrastive Representation Learning for Medical Imaging Classification',
        journalOrConference: 'ACM Transactions on Intelligent Systems and Technology',
        publicationType: 'Journal',
        year: '2022',
        doiOrLink: '10.1145/354992',
        indexedIn: 'Scopus Q1'
      }
    ],
    skills: ['Deep Learning', 'PyTorch', 'Transformers', 'NLP', 'Computer Vision', 'Python', 'CUDA Optimization', 'Academic Advising'],
    certifications: ['AWS Certified Machine Learning Specialist', 'NVIDIA Deep Learning Institute Certified Instructor'],
    references: [
      {
        id: 'ref-1',
        name: 'Prof. Aniruddha Joshi',
        designation: 'Senior Professor & Head',
        organization: 'Department of CSE, IIT Bombay',
        email: 'ajoshi@cse.iitb.ac.in',
        phone: '+91 22 2576 7900',
        relation: 'Ph.D. Dissertation Advisor'
      },
      {
        id: 'ref-2',
        name: 'Dr. Ketan Kotecha',
        designation: 'Director & Professor',
        organization: 'Symbiosis Centre for AI',
        email: 'director@scai.edu.in',
        phone: '+91 20 2811 6000',
        relation: 'Current Academic Supervisor'
      }
    ],
    documents: [
      {
        id: 'doc-1',
        documentType: 'Curriculum Vitae',
        fileName: 'Dr_Rajesh_Sharma_CV_2026.pdf',
        fileSize: '1.2 MB',
        uploadedAt: '2026-08-11 14:10',
        verified: true
      },
      {
        id: 'doc-2',
        documentType: 'Ph.D. Degree & Marksheets',
        fileName: 'IITB_PhD_Degree_Certificate.pdf',
        fileSize: '2.8 MB',
        uploadedAt: '2026-08-11 14:15',
        verified: true
      },
      {
        id: 'doc-3',
        documentType: 'Top 3 Research Papers',
        fileName: 'IEEE_ACM_Selected_Papers_Compilation.pdf',
        fileSize: '4.5 MB',
        uploadedAt: '2026-08-11 14:22',
        verified: true
      }
    ],
    statusHistory: [
      {
        id: 'sh-1',
        fromStatus: 'Draft',
        toStatus: 'Submitted',
        updatedBy: 'usr-applicant-1',
        updatedByName: 'Dr. Rajesh Sharma',
        updatedByRole: 'applicant',
        updatedAt: '2026-08-11 14:32',
        note: 'Application submitted successfully with reference number APP-2026-000124.',
        isCandidateVisible: true
      },
      {
        id: 'sh-2',
        fromStatus: 'Submitted',
        toStatus: 'Under Review',
        updatedBy: 'usr-hr-1',
        updatedByName: 'Pooja Kulkarni',
        updatedByRole: 'hr_admin',
        updatedAt: '2026-08-14 11:20',
        note: 'Dossier passed initial eligibility verification and assigned to School of Engineering Selection Committee.',
        isCandidateVisible: true
      },
      {
        id: 'sh-3',
        fromStatus: 'Under Review',
        toStatus: 'Shortlisted',
        updatedBy: 'usr-committee-1',
        updatedByName: 'Prof. Arvind Deshmukh',
        updatedByRole: 'selection_committee',
        updatedAt: '2026-08-20 16:15',
        note: 'Candidate shortlisted for technical presentation and interview round.',
        isCandidateVisible: true
      }
    ],
    comments: [
      {
        id: 'com-1',
        authorId: 'usr-hr-1',
        authorName: 'Pooja Kulkarni',
        authorRole: 'HR Admin',
        text: 'Qualifications verified against AICTE/UGC 2026 criteria. Ph.D. from IIT Bombay verified via official portal.',
        createdAt: '2026-08-14 11:25',
        isInternal: true
      },
      {
        id: 'com-2',
        authorId: 'usr-committee-1',
        authorName: 'Prof. Arvind Deshmukh',
        authorRole: 'Selection Committee',
        text: 'Strong publication portfolio in Q1 journals. Recommend scheduling technical presentation on Transformers in Indic NLP.',
        createdAt: '2026-08-20 16:18',
        isInternal: true
      }
    ],
    declarationAgreed: true,
    assignedReviewerId: 'usr-committee-1',
    assignedReviewerName: 'Prof. Arvind Deshmukh'
  },
  {
    id: 'app-2026-002',
    referenceNumber: 'APP-2026-000125',
    jobId: 'job-104',
    jobTitle: 'Senior Network & Cloud Infrastructure Engineer',
    jobCategory: 'Non-Teaching',
    institute: 'Central Administration & Support',
    department: 'Information Technology Services',
    applicantId: 'usr-applicant-2',
    applicantName: 'Amit Verma',
    applicantEmail: 'amit.verma.networks@gmail.com',
    applicantPhone: '+91 97112 34567',
    appliedAt: '2026-08-15 10:45',
    updatedAt: '2026-08-18 15:30',
    status: 'Under Review',
    currentStep: 9,
    personalDetails: {
      firstName: 'Amit',
      lastName: 'Verma',
      email: 'amit.verma.networks@gmail.com',
      phone: '+91 97112 34567',
      dob: '1992-11-20',
      gender: 'Male',
      nationality: 'Indian',
      currentAddress: 'Flat 301, Marvel Enclave, Viman Nagar, Pune 411014',
      permanentAddress: 'Flat 301, Marvel Enclave, Viman Nagar, Pune 411014'
    },
    education: [
      {
        id: 'edu-201',
        degree: 'B.Tech in Electronics & Telecommunications',
        fieldOfStudy: 'Networking & Telecommunication',
        institution: 'MIT World Peace University, Pune',
        universityBoard: 'MIT-WPU',
        yearOfPassing: '2014',
        scorePercentageOrCgpa: '76.4%'
      }
    ],
    experience: [
      {
        id: 'exp-201',
        designation: 'Senior Network Administrator',
        organization: 'Infosys Ltd, Hinjawadi Pune',
        fromDate: '2019-03-01',
        isCurrent: true,
        responsibilitiesSummary: 'Managing Cisco nexus core switches, ASA firewalls, VPN tunnels for campus connecting 4000+ employees.'
      },
      {
        id: 'exp-202',
        designation: 'Network Support Specialist',
        organization: 'Wipro Technologies',
        fromDate: '2015-06-01',
        toDate: '2019-02-28',
        isCurrent: false,
        responsibilitiesSummary: 'Layer 2/3 routing, VLAN troubleshooting, Wi-Fi controller provisioning.'
      }
    ],
    skills: ['Cisco CCNP', 'Fortinet Firewalls', 'VLAN/BGP/OSPF', 'VMware ESXi', 'AWS Cloud Networking', 'Wi-Fi 6 Deployment'],
    certifications: ['Cisco Certified Network Professional (CCNP Enterprise)', 'AWS Certified Solutions Architect – Associate'],
    references: [
      {
        id: 'ref-201',
        name: 'Sunil Nair',
        designation: 'Delivery Manager – IT Infrastructure',
        organization: 'Infosys Ltd',
        email: 'sunil_nair@infosys.com',
        phone: '+91 99220 54321',
        relation: 'Reporting Manager'
      }
    ],
    documents: [
      {
        id: 'doc-201',
        documentType: 'Updated Resume',
        fileName: 'Amit_Verma_Senior_Network_Engineer.pdf',
        fileSize: '0.9 MB',
        uploadedAt: '2026-08-15 10:40',
        verified: true
      },
      {
        id: 'doc-202',
        documentType: 'CCNP & AWS Certificates',
        fileName: 'Certifications_CCNP_AWS.pdf',
        fileSize: '1.8 MB',
        uploadedAt: '2026-08-15 10:42',
        verified: true
      }
    ],
    statusHistory: [
      {
        id: 'sh-201',
        fromStatus: 'Draft',
        toStatus: 'Submitted',
        updatedBy: 'usr-applicant-2',
        updatedByName: 'Amit Verma',
        updatedByRole: 'applicant',
        updatedAt: '2026-08-15 10:45',
        note: 'Submitted application for Senior Network Engineer.',
        isCandidateVisible: true
      },
      {
        id: 'sh-202',
        fromStatus: 'Submitted',
        toStatus: 'Under Review',
        updatedBy: 'usr-hr-1',
        updatedByName: 'Pooja Kulkarni',
        updatedByRole: 'hr_admin',
        updatedAt: '2026-08-18 15:30',
        note: 'Experience in campus LAN/WAN matches university requirement.',
        isCandidateVisible: true
      }
    ],
    comments: [
      {
        id: 'com-201',
        authorId: 'usr-hr-1',
        authorName: 'Pooja Kulkarni',
        authorRole: 'HR Admin',
        text: 'Relevant enterprise network background. Awaiting feedback from IT Director.',
        createdAt: '2026-08-18 15:32',
        isInternal: true
      }
    ],
    declarationAgreed: true
  },
  {
    id: 'app-2026-003',
    referenceNumber: 'APP-2026-000126',
    jobId: 'job-102',
    jobTitle: 'Associate Professor (Bio-Engineering & Synthetic Biology)',
    jobCategory: 'Teaching',
    institute: 'School of Engineering & Technology',
    department: 'Bio-Engineering',
    applicantId: 'usr-applicant-3',
    applicantName: 'Dr. Meenakshi Sundaram',
    applicantEmail: 'meenakshi.s@biotechresearch.org',
    applicantPhone: '+91 94440 88990',
    appliedAt: '2026-08-12 09:15',
    updatedAt: '2026-08-22 14:00',
    status: 'Interview Scheduled',
    currentStep: 10,
    personalDetails: {
      firstName: 'Meenakshi',
      lastName: 'Sundaram',
      email: 'meenakshi.s@biotechresearch.org',
      phone: '+91 94440 88990',
      dob: '1984-03-22',
      gender: 'Female',
      nationality: 'Indian',
      currentAddress: 'Plot 45, NCL Innovation Park, Pashan, Pune 411008',
      permanentAddress: 'Plot 45, NCL Innovation Park, Pashan, Pune 411008'
    },
    education: [
      {
        id: 'edu-301',
        degree: 'Ph.D. in Cellular & Molecular Bioengineering',
        fieldOfStudy: 'Biomaterials & Tissue Regeneration',
        institution: 'Indian Institute of Science (IISc), Bangalore',
        universityBoard: 'IISc Bangalore',
        yearOfPassing: '2015',
        scorePercentageOrCgpa: '9.2 CGPA'
      }
    ],
    experience: [
      {
        id: 'exp-301',
        designation: 'Principal Scientist / Associate Professor',
        organization: 'CSIR-National Chemical Laboratory (NCL), Pune',
        fromDate: '2016-01-01',
        isCurrent: true,
        responsibilitiesSummary: 'Heading Biomaterials research group; secured 2 DBT grants totaling ₹1.4 Crore; 12 SCI publications.'
      }
    ],
    skills: ['Biomaterials', 'Hydrogels', 'Tissue Engineering', 'Grant Management', 'Microscopy'],
    references: [],
    documents: [
      {
        id: 'doc-301',
        documentType: 'Curriculum Vitae',
        fileName: 'Dr_Meenakshi_BioEngg_CV.pdf',
        fileSize: '1.7 MB',
        uploadedAt: '2026-08-12 09:00',
        verified: true
      }
    ],
    statusHistory: [
      {
        id: 'sh-301',
        fromStatus: 'Draft',
        toStatus: 'Submitted',
        updatedBy: 'usr-applicant-3',
        updatedByName: 'Dr. Meenakshi Sundaram',
        updatedByRole: 'applicant',
        updatedAt: '2026-08-12 09:15',
        note: 'Submitted application.',
        isCandidateVisible: true
      },
      {
        id: 'sh-302',
        fromStatus: 'Submitted',
        toStatus: 'Shortlisted',
        updatedBy: 'usr-hr-1',
        updatedByName: 'Pooja Kulkarni',
        updatedByRole: 'hr_admin',
        updatedAt: '2026-08-17 10:00',
        note: 'Shortlisted directly based on exemplary CSIR research credentials.',
        isCandidateVisible: true
      },
      {
        id: 'sh-303',
        fromStatus: 'Shortlisted',
        toStatus: 'Interview Scheduled',
        updatedBy: 'usr-hr-1',
        updatedByName: 'Pooja Kulkarni',
        updatedByRole: 'hr_admin',
        updatedAt: '2026-08-22 14:00',
        note: 'Selection Board Interview scheduled for 28 August 2026 at 11:00 AM (Hybrid mode).',
        isCandidateVisible: true
      }
    ],
    comments: [],
    declarationAgreed: true
  }
];

export const INITIAL_INTERVIEWS: Interview[] = [
  {
    id: 'int-001',
    applicationId: 'app-2026-003',
    applicationReferenceNumber: 'APP-2026-000126',
    candidateName: 'Dr. Meenakshi Sundaram',
    candidateEmail: 'meenakshi.s@biotechresearch.org',
    jobId: 'job-102',
    jobTitle: 'Associate Professor (Bio-Engineering & Synthetic Biology)',
    institute: 'School of Engineering & Technology',
    scheduledDate: '2026-08-28',
    startTime: '11:00 AM',
    endTime: '12:00 PM',
    mode: 'Hybrid',
    meetingLinkOrVenue: 'Board Room 2, Central Admin Block & Google Meet (meet.google.com/dypiu-bio-2026)',
    panelMembers: ['Prof. Arvind Deshmukh (Chair)', 'Dr. Suresh Patil (Registrar)', 'External Subject Expert (IIT Bombay)'],
    status: 'Scheduled',
    notes: 'Candidate will give a 20-minute presentation on "Next-Gen Biomaterials for Wound Healing" followed by technical Q&A.',
    evaluations: []
  }
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'aud-101',
    timestamp: '2026-08-25 10:15:30',
    userId: 'usr-admin-1',
    userName: 'Dr. Suresh Patil',
    userRole: 'Super Admin',
    action: 'USER_LOGIN',
    resource: 'AUTH',
    resourceId: 'usr-admin-1',
    ipAddress: '192.168.1.102',
    details: 'Super Admin successfully logged in via administrative portal.'
  },
  {
    id: 'aud-102',
    timestamp: '2026-08-25 09:30:12',
    userId: 'usr-hr-1',
    userName: 'Pooja Kulkarni',
    userRole: 'HR Admin',
    action: 'STATUS_UPDATE',
    resource: 'APPLICATION',
    resourceId: 'APP-2026-000124',
    ipAddress: '192.168.1.108',
    details: 'Transitioned application status from Under Review to Shortlisted.'
  },
  {
    id: 'aud-103',
    timestamp: '2026-08-24 16:45:00',
    userId: 'usr-hr-1',
    userName: 'Pooja Kulkarni',
    userRole: 'HR Admin',
    action: 'DOCUMENT_VIEW',
    resource: 'DOCUMENT',
    resourceId: 'Dr_Rajesh_Sharma_CV_2026.pdf',
    ipAddress: '192.168.1.108',
    details: 'Accessed candidate CV for application APP-2026-000124 for verification.'
  },
  {
    id: 'aud-104',
    timestamp: '2026-08-22 14:00:25',
    userId: 'usr-hr-1',
    userName: 'Pooja Kulkarni',
    userRole: 'HR Admin',
    action: 'INTERVIEW_SCHEDULED',
    resource: 'INTERVIEW',
    resourceId: 'int-001',
    ipAddress: '192.168.1.108',
    details: 'Scheduled hybrid interview for Dr. Meenakshi Sundaram on 2026-08-28.'
  }
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-01',
    userId: 'usr-applicant-1',
    recipientRole: 'applicant',
    title: 'Application Shortlisted',
    message: 'Your application for Assistant Professor (AI & Machine Learning) has been Shortlisted by the Selection Committee.',
    link: '/applicant/applications/app-2026-001',
    type: 'success',
    isRead: false,
    createdAt: '2026-08-20 16:15'
  },
  {
    id: 'notif-02',
    userId: 'all',
    recipientRole: 'hr_admin',
    title: 'New Applications Digest',
    message: '3 new applications received today for School of Engineering & Technology vacancies.',
    link: '/admin/applications',
    type: 'info',
    isRead: false,
    createdAt: '2026-08-25 08:00'
  },
  {
    id: 'notif-03',
    userId: 'all',
    recipientRole: 'hr_admin',
    title: 'Vacancy Deadline Alert',
    message: 'Vacancy "Assistant Director — Admissions & Outreach" closes in 5 days (30 Aug 2026).',
    link: '/admin/jobs/job-105',
    type: 'warning',
    isRead: false,
    createdAt: '2026-08-25 09:00'
  }
];
