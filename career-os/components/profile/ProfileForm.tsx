"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { profileFormSchema, ProfileFormValues } from "@/lib/schemas";
import { Button } from "@/components/ui/button";
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { RPLUpload } from "./RPLUpload";
import { ProfilePreferences } from "./ProfilePreferences";

export function ProfileForm() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    const form = useForm<ProfileFormValues>({
        resolver: zodResolver(profileFormSchema),
        defaultValues: {
            educationLevel: "10th Pass",
            sectorInterest: "",
            priorSkills: "",
            location: "",
            timeAvailability: "",
            careerAspiration: "",
        },
    });

    async function onSubmit(data: ProfileFormValues) {
        setLoading(true);
        try {
            // Initialize Supabase client
            const { createClient } = await import("@supabase/supabase-js");
            const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
            const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

            if (!supabaseUrl || !supabaseKey) {
                console.warn("Supabase credentials missing, falling back to local storage.");
                throw new Error("Supabase credentials missing");
            }

            const supabase = createClient(supabaseUrl, supabaseKey);

            // Get current user
            const { data: { user } } = await supabase.auth.getUser();

            if (user) {
                // Save to Supabase
                const { error } = await supabase
                    .from('profiles')
                    .upsert({
                        id: user.id,
                        email: user.email,
                        ...data,
                        updated_at: new Date().toISOString(),
                    });

                if (error) throw error;
            }

            // Also store in localStorage (hybrid approach for demo robustness)
            localStorage.setItem("careerProfile", JSON.stringify(data));

            router.push("/dashboard");
        } catch (error: any) {
            if (error.message === "Supabase credentials missing") {
                console.warn("Demo Mode: Supabase credentials missing. using local storage.");
            } else {
                console.error("Error saving profile:", error);
            }
            // Fallback to local storage flow
            localStorage.setItem("careerProfile", JSON.stringify(data));
            router.push("/dashboard");
        } finally {
            setLoading(false);
        }
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="space-y-6">
                    <RPLUpload />
                    <ProfilePreferences />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                            control={form.control}
                            name="educationLevel"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Education Level</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select level" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            <SelectItem value="8th Pass">8th Pass</SelectItem>
                                            <SelectItem value="10th Pass">10th Pass</SelectItem>
                                            <SelectItem value="12th Pass">12th Pass</SelectItem>
                                            <SelectItem value="ITI">ITI</SelectItem>
                                            <SelectItem value="Diploma">Diploma</SelectItem>
                                            <SelectItem value="Graduate">Graduate</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                </div>

                <FormField
                    control={form.control}
                    name="sectorInterest"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Software Domain</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select your domain" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    <SelectItem value="Frontend Development">Frontend Development</SelectItem>
                                    <SelectItem value="Backend Development">Backend Development</SelectItem>
                                    <SelectItem value="Full Stack Development">Full Stack Development</SelectItem>
                                    <SelectItem value="Mobile App Development">Mobile App Development</SelectItem>
                                    <SelectItem value="DevOps & Cloud">DevOps & Cloud</SelectItem>
                                    <SelectItem value="Data Science">Data Science</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormDescription>
                                Choose your preferred specialization in Software Engineering.
                            </FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="priorSkills"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Current Tech Stack / Skills</FormLabel>
                            <FormControl>
                                <Textarea
                                    placeholder="e.g. JavaScript, Python, HTML/CSS, Git"
                                    className="resize-none"
                                    {...field}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                        control={form.control}
                        name="location"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Location</FormLabel>
                                <FormControl>
                                    <Input placeholder="e.g. Delhi, Remote" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="timeAvailability"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Time Availability</FormLabel>
                                <FormControl>
                                    <Input placeholder="e.g. Full-time, Weekends" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>

                <FormField
                    control={form.control}
                    name="careerAspiration"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Career Goal</FormLabel>
                            <FormControl>
                                <Textarea
                                    placeholder="e.g. I want to become a Senior Full Stack Developer at a product company."
                                    className="resize-none"
                                    {...field}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <Button type="submit" className="w-full" disabled={loading}>
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Generate My Career Path
                </Button>
            </form>
        </Form>
    );
}
