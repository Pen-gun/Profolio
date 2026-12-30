export type Objection = { question: string; answer: string };

export const objections: Objection[] = [
  {
    question: "You're early in your career. What have you run in production?",
    answer:
      "A project management app, an audiobook app, a shop's website and this site, all on my own server. A push to GitHub deploys the two apps through pipelines I built. I also look after the website and server at Academia International College, where I work now.",
  },
  {
    question: "Have you used Kubernetes and Terraform in production?",
    answer: "Not yet. I'm learning both. What I run today uses Docker Compose and shell scripts.",
  },
  {
    question: "Why DevOps, coming from full-stack?",
    answer:
      "Deployment turned out to be the part of the job I liked most. Having been a developer also helps: I know what it's like to wait on a slow pipeline or a manual deploy.",
  },
  {
    question: "Can you work with a remote team?",
    answer:
      "Yes, or on-site in the Kathmandu Valley. Nepal is UTC+5:45, which overlaps with European mornings and the Asia-Pacific working day.",
  },
];
