import type { PipelineStage } from "../types";

/**
 * My career so far, as a pipeline. Each stage had to pass before the next one ran.
 * Facts come from my resume and git history. The `lesson` lines are mine to keep honest.
 * Bullets start with "Lead: " so the keyword is bolded for scanning.
 */
export const stages: PipelineStage[] = [
  {
    job: "build",
    layer: "screen",
    status: "passed",
    title: "Frontend Developer Intern",
    org: "Abroad Advise",
    place: "Lalitpur",
    dates: "Feb 2025 to May 2025",
    did: [
      "React interfaces: built responsive screens with a component-based architecture.",
      "Production builds: saw for the first time how source code becomes something people load.",
    ],
    lesson: "Code isn't finished when it works on my laptop. It's finished when it's built, served and someone can use it.",
  },
  {
    job: "test",
    layer: "container",
    status: "passed",
    title: "Full-stack Developer Intern",
    org: "Softech Foundation",
    place: "Kathmandu",
    dates: "Nov 2025 to Jan 2026",
    did: [
      "Backend APIs: built MERN applications and worked on API development and MongoDB integration.",
      "First Dockerfiles: wrote Dockerfiles and Docker Compose configs for multi-service apps.",
      "Team workflow: Git branching, code reviews and agile sprints.",
    ],
    lesson: "A Dockerfile forced me to write down everything an app needs to run. That's when infrastructure stopped being someone else's problem.",
  },
  {
    job: "package",
    layer: "server",
    status: "passed",
    title: "Junior Full Stack Developer",
    org: "Motion Sewa",
    place: "Bhaktapur",
    dates: "Mar 2026 to Jun 2026",
    did: [
      "Shipped apps: built and deployed full-stack Next.js apps with RPC-based APIs.",
      "Linux servers: containerised applications and managed their deployments.",
      "CI/CD: shipped through Git and CI/CD pipelines in an agile team.",
    ],
    lesson: "Deploying to real servers showed me the part of the job I wanted most: keeping things running after the merge.",
  },
  {
    job: "deploy",
    layer: "network",
    status: "running",
    title: "Homelab in production",
    org: "Self-hosted",
    place: "Lalitpur",
    dates: "2026 to now",
    did: [
      "8+ containers: two live web apps, PostgreSQL, Nginx, Pi-hole, Vaultwarden, Dozzle and Cloudflare Tunnel on one Linux server.",
      "Push to deploy: GitHub Actions builds multi-stage images, pushes them to GHCR and deploys over SSH through Tailscale.",
      "Self-healing: a Bash watchdog on cron checks container health every 5 minutes and restarts anything that failed.",
      "Log rotation: a script archives logs older than 7 days and keeps an audit trail of each cleanup.",
    ],
    lesson: "When you own the whole stack, nobody else catches your mistakes. So I automated catching them.",
  },
  {
    job: "harden",
    layer: "security",
    status: "passed",
    title: "Security audit of my own app",
    org: "project-management-inspired-by-jira",
    dates: "Nov 2026",
    did: [
      "Password storage: replaced plaintext passwords with scrypt hashing.",
      "Brute force: rate-limited login and registration.",
      "Uploads: the endpoint now accepts only keys issued to the caller, and raster images only.",
      "Privacy: stopped writing email addresses to logs.",
    ],
    lesson: "The most useful security review I've done was of my own code. That's the habit I want to bring to a team: assume it's broken, then prove it isn't.",
  },
  {
    job: "scale",
    layer: "cluster",
    status: "queued",
    title: "Learning now",
    org: "Kubernetes, Terraform, Prometheus and Grafana",
    dates: "Next",
    did: [
      "Kubernetes: to run what Docker Compose runs today, with self-healing and rollouts built in.",
      "Terraform: so infrastructure is reviewed in a pull request like any other code.",
      "Prometheus and Grafana: to alert on metrics instead of reading logs after something breaks.",
    ],
    lesson: "The goal is a setup where the next engineer can rebuild everything from the repo alone.",
  },
];

export function getStage(job: PipelineStage["job"]) {
  const stage = stages.find((s) => s.job === job);
  if (!stage) throw new Error(`No stage "${job}"`);
  return stage;
}

/** Chapters 1 to 3: the jobs that took me from the screen down to the server. */
export const descentStages = stages.slice(0, 3);
