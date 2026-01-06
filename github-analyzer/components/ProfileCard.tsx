import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { MapPin, Users, Link as LinkIcon, Activity } from "lucide-react"

export default function ProfileCard({ profile }: { profile: any }) {
    return (
        <Card className="glass-card mb-8 border-none overflow-hidden relative group">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-pink-500 to-emerald-500" />
            <CardContent className="pt-8 pb-8 px-8">
                <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
                    <div className="relative">
                        <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full blur opacity-40 group-hover:opacity-75 transition duration-500"></div>
                        <Avatar className="h-32 w-32 border-4 border-[#151515] relative shadow-2xl">
                            <AvatarImage src={profile.avatar_url} />
                            <AvatarFallback>{profile.name?.charAt(0)}</AvatarFallback>
                        </Avatar>
                    </div>

                    <div className="flex-1 text-center md:text-left space-y-3">
                        <div>
                            <h2 className="text-3xl font-black tracking-tight text-white mb-1">{profile.name}</h2>
                            <p className="text-purple-400 font-medium text-lg">@{profile.login}</p>
                        </div>

                        <p className="max-w-2xl text-gray-400 leading-relaxed text-base">{profile.bio}</p>

                        <div className="flex flex-wrap justify-center md:justify-start gap-6 pt-2">
                            <Badge variant="secondary" className="bg-white/5 hover:bg-white/10 px-3 py-1.5 text-sm gap-2">
                                <Users className="h-4 w-4 text-emerald-400" />
                                {profile.followers} followers
                            </Badge>
                            <Badge variant="secondary" className="bg-white/5 hover:bg-white/10 px-3 py-1.5 text-sm gap-2">
                                <MapPin className="h-4 w-4 text-blue-400" />
                                {profile.location || 'Remote'}
                            </Badge>
                            {profile.blog && (
                                <Badge variant="secondary" className="bg-white/5 hover:bg-white/10 px-3 py-1.5 text-sm gap-2 cursor-pointer transition-colors hover:text-purple-300">
                                    <LinkIcon className="h-4 w-4 text-pink-400" />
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
