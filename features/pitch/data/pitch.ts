export type Objection = { question: string; answer: string };

export const objections: Objection[] = [
  {
    question: "You're early in your career. What have you run in production?",
    answer:
      "Two public apps and six supporting services, on my own server. A push to master deploys the main one through a pipeline I built. Before that I had three developer jobs, and in the last one I managed deployments on Linux servers.",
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
