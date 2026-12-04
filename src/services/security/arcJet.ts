import arcjet, {
  detectBot,
  shield,
  slidingWindow,
  request,
} from "@arcjet/next";

export class ArcjetError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "ArcjetError";
  }
}

export const arcjetRules = arcjet({
  key: process.env.ARCJET_KEY!,
  rules: [
    shield({
      mode: "LIVE",
    }),

    detectBot({
      mode: "LIVE",
      allow: [],
    }),

    // 5 req / 10 min
    slidingWindow({
      mode: "LIVE",
      interval: 600,
      max: 2,
      characteristics: ["ip.src"],
    }),
  ],
});

export const checkArcjetRules = async () => {
  if (!process.env.ARCJET_KEY) {
    throw new Error("Missing ARCJET_KEY");
  }

  const req = await request();
  const decision = await arcjetRules.protect(req);

  if (decision.conclusion === "ERROR") {
    console.error("Arcjet error:", decision.reason);
    throw new ArcjetError("Security verification failed", 503);
  }

  if (decision.isDenied()) {
    if (decision.reason.isRateLimit()) {
      throw new ArcjetError("Too many requests", 429);
    }
    throw new ArcjetError("Request denied", 403);
  }
};
