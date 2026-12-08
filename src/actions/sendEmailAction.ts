"use server";

import { transporterRegister } from "@/lib/mailer";
import {
  registerFormSchema,
  RegisterFormSchema,
} from "@/lib/zod-schema/registerFormSchema";

export async function submitFormAction(data: RegisterFormSchema) {
  const validationResult = registerFormSchema.safeParse(data);

  if (!validationResult.success) {
    return {
      success: false,
      validationErrors: validationResult.error.formErrors.fieldErrors,
    };
  }

  try {
    await transporterRegister.sendMail({
      from: `"FORMY PRACY" <${process.env.GMAIL_USER}>`,
      to: process.env.MAIL_TO,
      replyTo: data.email,
      subject: "REJESTRACJA",
      text: `
        Email: ${data.email}
        Telefon: ${data.phoneNumber || "Brak"}
        Organizacja: ${data.organization}
        Wiadomość: ${data.message || "Brak"}
      `,
    });

    return {
      success: true,
      message: "Czekaj na odpowiedź",
    };
  } catch (err) {
    console.error("Email sending error:", err);

    return {
      success: false,
      message: "Nie udało się wysłać wiadomości. Spróbuj ponownie.",
    };
  }
}
