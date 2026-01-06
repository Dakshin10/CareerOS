import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { MapPin, Users, Link as LinkIcon, Activity } from "lucide-react"

export default function ProfileCard({ profile }: { profile: any }) {
    return (
        <Card className="glass-card mb-8 border-border overflow-hidden relative group">
            <CardContent className="pt-8 pb-8 px-8">
                <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
                    <div className="relative">
                        <Avatar className="h-32 w-32 border-4 border-border relative shadow-xl">
                            <AvatarImage src={profile.avatar_url} />
                            <AvatarFallback>{profile.name?.charAt(0)}</AvatarFallback>
                        </Avatar>
                    </div>

                    <div className="flex-1 text-center md:text-left space-y-3">
                        <div>
                            <h2 className="text-3xl font-black tracking-tight text-foreground mb-1">{profile.name}</h2>
                            <p className="text-primary font-medium text-lg">@{profile.login}</p>
                        </div>

                        <p className="max-w-2xl text-muted-foreground leading-relaxed text-base">{profile.bio}</p>

                        <div className="flex flex-wrap justify-center md:justify-start gap-6 pt-2">
                            <Badge variant="secondary" className="bg-muted hover:bg-muted/80 px-3 py-1.5 text-sm gap-2">
                                <Users className="h-4 w-4 text-emerald-500" />
                                {profile.followers} followers
                            </Badge>
                            <Badge variant="secondary" className="bg-muted hover:bg-muted/80 px-3 py-1.5 text-sm gap-2">
                                <MapPin className="h-4 w-4 text-blue-500" />
                                {profile.location || 'Remote'}
                            </Badge>
                            {profile.blog && (
                                <Badge variant="secondary" className="bg-muted hover:bg-muted/80 px-3 py-1.5 text-sm gap-2 cursor-pointer transition-colors hover:text-primary">
                                    <LinkIcon className="h-4 w-4 text-blue-500" />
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


