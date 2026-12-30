export type Exposure = "public" | "internal" | "lan";

export type Container = {
  /** The service: one container, or an app and its containers from one Compose file */
  name: string;
  /** The image, or what the app is made of */
  image: string;
  role: string;
  exposure: Exposure;
  /** How a request reaches this container, hop by hop */
  path: string[];
  /** Why it's set up this way: the security decision behind it */
  decision: string;
};
