import type { SkillArea, Tool } from "../types";

const prod = (...names: string[]): Tool[] => names.map((name) => ({ name, status: "production" }));
const learning = (...names: string[]): Tool[] => names.map((name) => ({ name, status: "learning" }));

/** From my resume. "production" means I have used it at work or in projects (GitLab CI at work; Ansible, AWS and Jenkins in projects). */
export const skills: SkillArea[] = [
  {
    area: "Containers and orchestration",
    tools: [...prod("Docker", "Docker Compose", "Multi-stage builds"), ...learning("Kubernetes", "ArgoCD")],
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
    tools: prod("AWS EC2", "AWS S3", "AWS Lambda", "AWS IAM"),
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
    area: "Web development",
    tools: prod("Next.js", "React", "Node.js", "Express", "Hono", "PostgreSQL", "MongoDB", "Prisma"),
  },
];
