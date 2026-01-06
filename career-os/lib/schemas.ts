import { z } from "zod";

export const profileFormSchema = z.object({
    educationLevel: z.enum(["8th Pass", "10th Pass", "12th Pass", "ITI", "Diploma", "Graduate"], {
        required_error: "Please select your education level.",
    }),
    sectorInterest: z.string().min(2, {
        message: "Sector interest must be at least 2 characters.",
    }),
    priorSkills: z.string().optional(),
    location: z.string().min(2, {
        message: "Location must be at least 2 characters.",
    }),
    timeAvailability: z.string().min(2, {
        message: "Please specify your availability.",
    }),
    careerAspiration: z.string().min(5, {
        message: "Please describe your career aspiration.",
    }),
});

export type ProfileFormValues = z.infer<typeof profileFormSchema>;
