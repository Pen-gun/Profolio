export type Exposure = "public" | "internal" | "tailnet" | "lan";

export type Container = {
  /** Container name, as `docker ps` shows it */
  name: string;
  image: string;
  role: string;
  exposure: Exposure;
  /** How a request reaches this container, hop by hop */
  path: string[];
  /** Why it's set up this way: the security decision behind it */
  decision: string;
};
