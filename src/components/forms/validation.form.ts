import { z } from "zod";

const signUpSchema = z.object({
  firstname: z.string().min(1, "First name is required"),
  lastname: z.string().min(1, "Last name is required"),
  username: z.string().min(4, "Username must include at least 4 characters"),
  email: z.email("Email is not valid"),
  password: z.string().min(6, "Password must include at least 6 characters"),
});

export type SignUpFormValue = z.infer<typeof signUpSchema>;

const signInSchema = z.object({
  email: z.email("Email or password is not valid"),
  password: z.string().min(6, "Email or password is not valid"),
});

export type SignInFormValue = z.infer<typeof signInSchema>;

const profileEditSchema = z.object({
  displayName: z.string().min(1, "Display name is required").max(50, "Display name must be under 50 characters"),
  bio: z.string().max(500, "Bio must be under 500 characters").optional().or(z.literal("")),
  phone: z
    .string()
    .regex(/^[0-9+\-\s()]*$/, "Phone number is not valid")
    .max(20, "Phone number is too long")
    .optional()
    .or(z.literal("")),
});

export type ProfileEditFormValue = z.infer<typeof profileEditSchema>;

export { signUpSchema, signInSchema, profileEditSchema };
