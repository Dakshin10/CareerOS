"use client";

import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { MapPin, Users, Link as LinkIcon } from "lucide-react"

export default function GitHubProfileCard({ profile }: { profile: any }) {
    return (
        <Card className="mb-8 border overflow-hidden relative group bg-card">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />
            <CardContent className="pt-8 pb-8 px-8">
                <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
                    <div className="relative">
                        <div className="absolute -inset-1 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full blur opacity-40 group-hover:opacity-75 transition duration-500"></div>
                        <Avatar className="h-32 w-32 border-4 border-background relative shadow-2xl">
                            <AvatarImage src={profile.avatar_url} />
                            <AvatarFallback className="bg-gradient-to-tr from-indigo-500 to-purple-500 text-white text-2xl">
                                {profile.name?.charAt(0)}
                            </AvatarFallback>
                        </Avatar>
                    </div>

                    <div className="flex-1 text-center md:text-left space-y-3">
                        <div>
                            <h2 className="text-3xl font-black tracking-tight text-foreground mb-1">{profile.name}</h2>
                            <p className="text-indigo-500 dark:text-indigo-400 font-medium text-lg">@{profile.login}</p>
                        </div>

                        <p className="max-w-2xl text-muted-foreground leading-relaxed text-base">{profile.bio}</p>

                        <div className="flex flex-wrap justify-center md:justify-start gap-6 pt-2">
                            <Badge variant="secondary" className="px-3 py-1.5 text-sm gap-2">
                                <Users className="h-4 w-4 text-emerald-500" />
                                {profile.followers} followers
                            </Badge>
                            <Badge variant="secondary" className="px-3 py-1.5 text-sm gap-2">
                                <MapPin className="h-4 w-4 text-blue-500" />
                                {profile.location || 'Remote'}
                            </Badge>
                            {profile.blog && (
                                <Badge variant="secondary" className="px-3 py-1.5 text-sm gap-2 cursor-pointer transition-colors hover:text-indigo-500">
                                    <LinkIcon className="h-4 w-4 text-pink-500" />
                                    <a href={profile.blog} target="_blank" rel="noreferrer">{profile.blog}</a>
                                </Badge>
                            )}
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
