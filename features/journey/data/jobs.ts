import type { Job } from "../types";

/** Oldest first, matching the order of the stack in the hero. Facts come from my resume. */
export const jobs: Job[] = [
  {
    layer: "screen",
    title: "Frontend Developer Intern",
    org: "Abroad Advise",
    place: "Lalitpur",
    dates: "Feb 2025 to May 2025",
    did: [
      "Built responsive React interfaces out of shared components.",
      "Took code through to a production build for the first time.",
    ],
  },
  {
    layer: "container",
    title: "Full-stack Developer Intern",
    org: "Softech Foundation",
    place: "Kathmandu",
    dates: "Nov 2025 to Jan 2026",
    did: [
      "Built MERN applications, mostly the APIs and the MongoDB side.",
      "Wrote my first Dockerfiles, and Compose configs for apps with several services.",
      "Worked in sprints with Git branches and code review.",
    ],
  },
  {
    layer: "server",
    title: "Junior Full Stack Developer",
    org: "Motion Sewa",
    place: "Bhaktapur",
    dates: "Mar 2026 to Jun 2026",
    did: [
      "Built and deployed full-stack Next.js apps with RPC-based APIs.",
      "Containerised applications and managed their deployments on Linux servers.",
      "Shipped through Git and CI/CD pipelines. This is where I found out I liked the deployment side most.",
    ],
  },
  {
    layer: "server",
    title: "IT Engineer",
    org: "Academia International College",
    dates: "2026 to now",
    did: [
      "Run the college website and its server: updates, deployments over SSH, and security.",
      "Set up CI on GitHub so the heavy React builds run there and the server only pulls the finished image.",
      "Surveyed the college network, inventoried its devices with Nmap and wrote up what to fix first.",
    ],
  },
];
