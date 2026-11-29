export type Reason = {
  /** The employer's pain, in their words */
  pain: string;
  /** What I deliver instead */
  gain: string;
  proof: { label: string; href: string };
};

/** Three pains, because three is what people remember. Each one links to proof on this site. */
export const reasons: Reason[] = [
  {
    pain: "Releases wait on one person with SSH access.",
    gain: "Push-to-production pipelines. A commit gets built, scanned, deployed and checked without anyone running a checklist.",
    proof: { label: "See the pipeline", href: "/projects/cicd-homelab-deploy" },
  },
  {
    pain: "Security gets checked at the end, if at all.",
    gain: "Security built into the path. Secrets stay out of repos, private services stay off the internet, and I review the code before someone less friendly does.",
    proof: { label: "See what my audit found", href: "/#audit" },
  },
  {
    pain: "Outages are found by users first.",
    gain: "Systems that notice and heal. Health checks, automatic restarts and deploys that only go live once the app reports healthy.",
    proof: { label: "See the self-healing watchdog", href: "/projects/pihole-watchdog" },
  },
];

export type Objection = { question: string; answer: string };

/** The doubts a hiring manager has but won't say out loud, answered before they're asked. */
export const objections: Objection[] = [
  {
    question: "You're early in your career. Why trust you with production?",
    answer:
      "Because I already run production. Two public apps and six supporting services run on my server, deployed by a pipeline I built. I've held three engineering roles since February 2025, and I review my own work like it belongs to someone else.",
  },
  {
    question: "Have you used Kubernetes and Terraform in production?",
    answer:
      "Not yet, and I won't pretend otherwise. I'm learning both now. Everything I run today uses Docker Compose, Ansible and shell automation, which are exactly the problems Kubernetes and Terraform solve, so I know why they matter and what they replace.",
  },
  {
    question: "You came from full-stack. Are you really DevOps?",
    answer:
      "Honestly, it helps. I've been the developer stuck waiting on a slow pipeline and a manual deploy, so I know what people want from the infrastructure I build: fast feedback, and nothing to babysit.",
  },
  {
    question: "Can you work with a remote team?",
    answer:
      "Yes. I'm available for remote roles, or on-site in the Kathmandu Valley. Nepal is UTC+5:45, which overlaps with European mornings and the Asia-Pacific working day.",
  },
];
