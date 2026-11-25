import type { SkillArea, Tool } from "../types";

const prod = (...names: string[]): Tool[] => names.map((name) => ({ name, status: "production" }));
const learning = (...names: string[]): Tool[] => names.map((name) => ({ name, status: "learning" }));

/** From my resume. "production" means I run it today, on the homelab or at work. */
export const skills: SkillArea[] = [
  {
    area: "Containers and orchestration",
    tools: [...prod("Docker", "Docker Compose", "Multi-stage builds"), ...learning("Kubernetes")],
  },
  {
    area: "CI/CD",
    tools: prod("GitHub Actions", "GitLab CI", "Jenkins", "GHCR"),
  },
  {
    area: "Networking and security",
    tools: prod("Tailscale", "Cloudflare Tunnel", "Nginx reverse proxy", "SSH", "Pi-hole DNS", "Vaultwarden"),
  },
  {
    area: "Cloud",
    tools: prod("AWS EC2", "AWS S3", "AWS IAM"),
  },
  {
    area: "Infrastructure as code",
    tools: [...prod("Ansible"), ...learning("Terraform")],
  },
  {
    area: "Monitoring and logging",
    tools: [...prod("Dozzle"), ...learning("Prometheus", "Grafana")],
  },
  {
    area: "Linux and scripting",
    tools: prod("Debian / Ubuntu", "Bash", "cron", "systemd"),
  },
  {
    area: "Where I came from: web development",
    tools: prod("Next.js", "React", "Node.js", "Express", "Hono", "PostgreSQL", "MongoDB", "Prisma"),
  },
];
