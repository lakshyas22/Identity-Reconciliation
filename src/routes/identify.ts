import { Router, Request, Response } from "express";
import { identifyContact } from "../services/identityService";
import { IdentifyRequest } from "../types";

export const identifyRouter = Router();

identifyRouter.post("/identify", async (req: Request, res: Response) => {
  try {
    const body = req.body as IdentifyRequest;

    const { email, phoneNumber } = body;

    // Validate: at least one of email or phoneNumber must be provided
    if (!email && !phoneNumber) {
      return res.status(400).json({
        error: "At least one of 'email' or 'phoneNumber' must be provided.",
      });
    }

    // Validate email format if provided
    if (email && typeof email !== "string") {
      return res.status(400).json({ error: "'email' must be a string." });
    }

    // phoneNumber can be passed as number or string, normalize to string
    const normalizedPhoneNumber =
      phoneNumber !== undefined && phoneNumber !== null
        ? String(phoneNumber)
        : undefined;

    const result = await identifyContact({
      email: email || undefined,
      phoneNumber: normalizedPhoneNumber,
    });

    return res.status(200).json(result);
  } catch (error) {
    console.error("Error in /identify:", error);
    return res.status(500).json({ error: "Internal server error." });
  }
});
