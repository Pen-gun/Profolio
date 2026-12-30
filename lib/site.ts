/**
 * Single source of truth for identity, links and navigation.
 * Edit this file first when anything about you changes.
 */
export const site = {
  name: "Paras Limbu",
  role: "DevOps & DevSecOps engineer",
  location: "Lalitpur, Nepal",
  url: "https://paraslimbu.com.np",
  description:
    "DevOps and DevSecOps engineer in Lalitpur, Nepal. I build web apps and run the home server they live on.",
  email: "paraslimbu7115@gmail.com",
  availability: "Available now for DevOps and DevSecOps roles, remote or on-site in the Kathmandu Valley.",
  /** Put your PDF in /public and set the path, e.g. "/Paras_Limbu_Resume.pdf". Hidden while null. */
  resumeUrl: "/Paras_Limbu_Resume.pdf" as string | null,
  links: {
    github: "https://github.com/Pen-gun",
    gitlab: "https://gitlab.com/pen-gun",
    linkedin: "https://www.linkedin.com/in/paras-limbu-8bb433289",
  },
} as const;

export type NavItem = { label: string; href: string };

export const navItems: NavItem[] = [
  { label: "Experience", href: "/#pipeline" },
  { label: "Homelab", href: "/#homelab" },
  { label: "Audit", href: "/#audit" },
  { label: "Projects", href: "/#work" },
  { label: "Tools", href: "/#stack" },
];

/** The phone menu has room for every section. */
export const menuItems: NavItem[] = [
  ...navItems,
  { label: "Questions", href: "/#questions" },
  { label: "Contact", href: "/#contact" },
];
