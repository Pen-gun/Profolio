export const homelab = {
  title: "The server at home",
  intro:
    "After deploying to other people's servers I wanted one of my own. It runs this site, two web apps I built, DNS for the house and a password manager. This is what happens when someone opens my project management app.",
  consoleTitle: "What runs on it",
  consoleIntro: "These are the main services. Pick one to see who can reach it, how a request gets there, and why I set it up that way.",
  upkeep: [
    "GitHub Actions builds the images and pushes them to GHCR. The project management app and the audiobook app also deploy themselves, over SSH through Tailscale.",
    "A Bash script on cron checks the containers every 5 minutes and restarts anything that failed.",
  ],
};
