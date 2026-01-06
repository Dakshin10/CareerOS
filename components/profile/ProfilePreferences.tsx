"use client";

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function ProfilePreferences() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Learning Preferences</CardTitle>
                <CardDescription>Customize your learning journey to fit your lifestyle.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-2">
                    <Label>Preferred Learning Mode</Label>
                    <RadioGroup defaultValue="hybrid" className="flex flex-col space-y-1">
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="online" id="online" />
                            <Label htmlFor="online">Online Only (Self-paced)</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="offline" id="offline" />
                            <Label htmlFor="offline">Offline (Training Center)</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="hybrid" id="hybrid" />
                            <Label htmlFor="hybrid">Hybrid (Best for skill demos)</Label>
                        </div>
                    </RadioGroup>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label>Learning Pace</Label>
                        <Select defaultValue="medium">
                            <SelectTrigger>
                                <SelectValue placeholder="Select pace" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="fast">Fast Track (4-6 hours/day)</SelectItem>
                                <SelectItem value="medium">Standard (2-3 hours/day)</SelectItem>
                                <SelectItem value="slow">Weekend Only</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Preferred Job Location</Label>
                        <Select defaultValue="city">
                            <SelectTrigger>
                                <SelectValue placeholder="Select location" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="local">Within my District</SelectItem>
                                <SelectItem value="city">Metro City</SelectItem>
                                <SelectItem value="pan-india">Anywhere in India</SelectItem>
                                <SelectItem value="remote">Remote / Work from Home</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
