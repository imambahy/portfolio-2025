// Education timeline (stations on the KRL line below the tech stack), oldest first. Source: CV.
export type EducationStop = {
  id: string;
  code: string; // KRL-style station code shown on the marker
  period: string;
  name: string;
  program: string;
  points: string[];
};

export const education: EducationStop[] = [
  {
    id: "gunadarma",
    code: "GDA",
    period: "Aug 2020 – Aug 2024",
    name: "Universitas Gunadarma",
    program: "Bachelor of Computer Science · GPA 3.51/4.00",
    points: [
      "Focused on web programming, object-oriented programming and database systems.",
      "Also studied data modeling and visualization, and IS project management.",
    ],
  },
  {
    id: "bangkit",
    code: "BKT",
    period: "Feb – Jul 2023",
    name: "Bangkit Academy",
    program: "Cloud Computing path",
    points: [
      "Learned Google Cloud services, JavaScript and Node.js.",
      "Built the API for SMILE, a mental-health chatbot, and deployed it on Google Cloud Run.",
    ],
  },
  {
    id: "certifications",
    code: "GCP",
    period: "2023 – 2024",
    name: "Cloud & web certifications",
    program: "Google Cloud · Dicoding · Coursera · Udemy",
    points: [
      "Google Cloud Computing Foundations and Google Cloud Fundamentals: Core Infrastructure.",
      "Dicoding: Menjadi Google Cloud Engineer, Back-End with Google Cloud, web and JavaScript basics.",
      "Foundations of UX Design (Coursera) and The Ultimate React Course (Udemy).",
    ],
  },
  {
    id: "purwadhika",
    code: "PWD",
    period: "2025",
    name: "Purwadhika",
    program: "Fullstack Web Development",
    points: [
      "Full-stack JavaScript and TypeScript: Next.js, Express, Prisma and PostgreSQL.",
      "Mini project Eventify and final project Nginepin — both on the project map above.",
    ],
  },
];
