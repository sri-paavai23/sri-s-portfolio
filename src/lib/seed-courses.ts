export interface StarterCourse {
  slug: string;
  name: string;
  provider: string;
  certificateUrl: string | null;
  order: number;
}

export const INITIAL_COURSES: StarterCourse[] = [
  {
    slug: "getting-started-with-artificial-intelligence",
    name: "Getting Started With Artificial Intelligence",
    provider: "IBM",
    certificateUrl: null,
    order: 0,
  },
  {
    slug: "aiml-certification",
    name: "AIML Certification",
    provider: "EduSkills",
    certificateUrl: null,
    order: 1,
  },
];
