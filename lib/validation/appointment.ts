import { z } from "zod";
import { phoneSchema } from "@/lib/validation/phone";

export const appointmentSchema = z.object({
  name: z.string().trim().min(2, "Ім'я повинно містити мінімум 2 символи"),

  phone: phoneSchema,

  date: z.string().optional(),

  time: z.string().optional(),
  dressName: z.string().optional(),
  sizes: z.array(z.string()).optional(),
  message: z.string().max(500).optional(),

  privacy: z.boolean().refine((value) => value, {
    message: "Потрібно погодитися з Політикою конфіденційності",
  }),
});

export type AppointmentFormData = z.infer<typeof appointmentSchema>;
