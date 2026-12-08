import { z } from "zod";

export const registerFormSchema = z.object({
  organization: z.string().trim().min(1, "Nazwa organizacji jest wymagana"),

  email: z
    .string()
    .trim()
    .min(1, "E-mail jest wymagany")
    .email("Podaj poprawny adres e-mail"),

  phoneNumber: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || /^\+?[\d\s-]{9,20}$/.test(value),
      "Podaj poprawny numer telefonu",
    )
    .optional(),

  message: z.string().optional(),
});

export type RegisterFormSchema = z.infer<typeof registerFormSchema>;
