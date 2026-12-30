export const homelab = {
  title: "The server at home",
  intro:
    "After deploying to other people's servers I wanted one of my own. It runs this site, two web apps I built, a shop's website, DNS for the house and a password manager. This is what happens when someone opens my project management app.",
  consoleTitle: "What runs on it",
  consoleIntro: "Pick a container to see who can reach it, how a request gets there, and why I set it up that way.",
  upkeep: [
    "GitHub Actions builds the images and pushes them to GHCR. The project management app and Eartone also deploy themselves, over SSH through Tailscale.",
    "A Bash script on cron checks container health every 5 minutes and restarts anything that failed.",
    "Another script archives logs older than 7 days and records each cleanup.",
  ],
};
