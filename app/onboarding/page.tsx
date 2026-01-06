"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, CheckCircle, User, BookOpen, Target, Sparkles, Languages } from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';

export default function OnboardingPage() {
    const { user, profile } = useAuth();
    const router = useRouter();
    const [step, setStep] = useState(0); // Start at 0 for Language
    const [isLoading, setIsLoading] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        // Step 0: Language
        language: "",

        // Step 1: Basic
        name: "",
        email: "",
        phone: "",
        location: "",

        // Step 2: Education
        qualification10: "",
        qualification12: "",
        degree: "",
        degreeYear: "",

        // Step 3: Goals
        targetRole: "",
        currentSkills: "",
        aspiringSkills: ""
    });

    // Initialize with Auth Data
    useEffect(() => {
        if (profile) {
            setFormData(prev => ({
                ...prev,
                name: profile.name || "",
                email: profile.email || ""
            }));
        }
    }, [profile]);

    const handleChange = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleNext = () => {
        setStep(prev => prev + 1);
    };

    const handleBack = () => {
        setStep(prev => prev - 1);
    };

    const handleComplete = async () => {
        setIsLoading(true);
        try {
            // Save to LocalStorage for prototype persistence
            const userProfile = {
                ...formData,
                isProfileCompleted: true,
                skills: formData.currentSkills.split(',').map(s => s.trim()),
                targetSkills: formData.aspiringSkills.split(',').map(s => s.trim()),
                updatedAt: new Date().toISOString()
            };

            // Save essential bits for other components
            localStorage.setItem("userProfile", JSON.stringify(userProfile));
            localStorage.setItem("userName", formData.name);
            localStorage.setItem("profile_location", formData.location);
            localStorage.setItem("profile_role", formData.targetRole);
            localStorage.setItem("careerTargetRole", formData.targetRole); // CRITICAL: Sync with Dashboard/Learning
            localStorage.setItem("profile_language", formData.language); // Save Language
            localStorage.setItem("profileCompleted", "true");

            // Stimulate a small delay for UX
            await new Promise(resolve => setTimeout(resolve, 1500));

            // Redirect to Dashboard (Background generation will pick up there)
            router.push('/dashboard');
        } catch (error) {
            console.error("Onboarding failed", error);
        } finally {
            setIsLoading(false);
        }
    };

    // --- TRANSLATIONS ---
    const translations = {
        English: {
            steps: ["Choose your Language", "Welcome! Let's get to know you.", "Educational Background", "Career Aspirations"],
            desc: ["Select your preferred language for the CareerOS experience.", "Please verify your personal details so we can create your profile.", "This helps us map qualifications to NSQF standards.", "Tell us where you want to go, and AI will build the path."],
            labels: {
                fullName: "Full Name", email: "Email", phone: "Phone Number", location: "Location",
                class10: "Class 10th School/Board", class12: "Class 12th Stream/Board",
                degree: "Highest Degree", year: "Year Details",
                target: "Target Role / Aspiring Qualification", skills: "Current Skills (Comma separated)",
                aspire: "Skills You Want to Learn (Optional)",
                next: "Next", back: "Back", generate: "Generate My Roadmap"
            },
            placeholders: {
                name: "John Doe", phone: "+91 98765 43210", loc: "City, Country",
                board: "CBSE / ICSE / State Board", stream: "Science / Commerce / Arts",
                deg: "B.Tech, B.Sc, B.Com...", year: "2024",
                role: "e.g. Software Engineer, Data Scientist, Graphic Designer", skill: "HTML, Basic Maths, Communication",
                aspire: "Python, AI, Leadership..."
            }
        },
        Hindi: {
            steps: ["अपनी भाषा चुनें", "स्वागत है! आइए आपको जानते हैं।", "शैक्षिक पृष्ठभूमि", "कैरियर आकांक्षाएं"],
            desc: ["CareerOS अनुभव के लिए अपनी पसंदीदा भाषा चुनें।", "कृपया अपना विवरण सत्यापित करें ताकि हम आपकी प्रोफाइल बना सकें।", "यह हमें आपकी योग्यता को NSQF मानकों से मैप करने में मदद करता है।", "हमें बताएं कि आप क्या बनना चाहते हैं, AI रास्ता बनाएगा।"],
            labels: {
                fullName: "पूरा नाम", email: "ईमेल", phone: "फ़ोन नंबर", location: "स्थान",
                class10: "कक्षा 10वीं स्कूल/बोर्ड", class12: "कक्षा 12वीं स्ट्रीम/बोर्ड",
                degree: "उच्चतम डिग्री", year: "वर्ष विवरण",
                target: "लक्षित भूमिका / आकांक्षा", skills: "वर्तमान कौशल (कोमा से अलग करें)",
                aspire: "कौशल जो आप सीखना चाहते हैं (वैकल्पिक)",
                next: "अगला", back: "पीछे", generate: "मेरा रोडमैप जनरेट करें"
            },
            placeholders: {
                name: "राहुल कुमार", phone: "+91 98765 43210", loc: "दिल्ली, भारत",
                board: "CBSE / ICSE / राज्य बोर्ड", stream: "विज्ञान / वाणिज्य / कला",
                deg: "बी.टेक, बी.एससी, बी.कॉम...", year: "2024",
                role: "जैसे सॉफ्टवेयर इंजीनियर, डेटा साइंटिस्ट", skill: "HTML, गणित",
                aspire: "Python, AI, नेतृत्व..."
            }
        },
        Tamil: {
            steps: ["உங்கள் மொழியைத் தேர்வுசெய்க", "வணக்கம்! உங்களைப் பற்றி அறிந்து கொள்வோம்.", "கல்விப் பின்னணி", "வாழ்க்கை லட்சியங்கள்"],
            desc: ["CareerOS அனுபவத்திற்கு உங்களுக்கு விருப்பமான மொழியைத் தேர்வுசெய்க.", "உங்கள் சுயவிவரத்தை உருவாக்க உங்கள் விவரங்களைச் சரிபார்க்கவும்.", "இது உங்கள் தகுதிகளை NSQF தரநிலைகளுடன் வரைபடமாக்க உதவுகிறது.", "நீங்கள் என்ன ஆக விரும்புகிறீர்கள் என்று சொல்லுங்கள், AI வழியை உருவாக்கும்."],
            labels: {
                fullName: "முழு பெயர்", email: "மின்னஞ்சல்", phone: "தொலைபேசி எண்", location: "இடம்",
                class10: "10 ஆம் வகுப்பு பள்ளி/வாரியம்", class12: "12 ஆம் வகுப்பு பிரிவு/வாரியம்",
                degree: "உயர்ந்த பட்டம்", year: "ஆண்டு விவரங்கள்",
                target: "இலக்கு வேலை / தகுதி", skills: "தற்போதைய திறன்கள் (கற்பிப்புக்குறி)",
                aspire: "நீங்கள் கற்க விரும்பும் திறன்கள்",
                next: "அடுத்து", back: "பின்னால்", generate: "எனது வரைபடத்தை உருவாக்குங்கள்"
            },
            placeholders: {
                name: "சிவா", phone: "+91 98765 43210", loc: "சென்னை, இந்தியா",
                board: "CBSE / ICSE / மாநில வாரியம்", stream: "அறிவியல் / வணிகம் / கலை",
                deg: "பி.டெக், பி.எஸ்சி...", year: "2024",
                role: "எ.கா. மென்பொருள் பொறியாளர்", skill: "HTML, கணிதம்",
                aspire: "Python, AI..."
            }
        }
    };

    // Helper to get current text
    const t = translations[formData.language as keyof typeof translations] || translations.English;

    // Render Steps
    const renderStep0 = () => (
        <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="grid grid-cols-1 gap-4">
                {['English', 'Hindi', 'Tamil'].map((lang) => (
                    <div
                        key={lang}
                        onClick={() => {
                            handleChange('language', lang);
                            localStorage.setItem("profile_language", lang); // Save immediately for global access
                        }}
                        className={`p-4 border rounded-lg cursor-pointer transition-all flex items-center justify-between ${formData.language === lang ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'hover:bg-muted'}`}
                    >
                        <div className="flex items-center gap-3">
                            <Languages className="h-5 w-5 text-muted-foreground" />
                            <span className="font-medium">{lang}</span>
                        </div>
                        {formData.language === lang && <CheckCircle className="h-5 w-5 text-primary" />}
                    </div>
                ))}
            </div>
        </div>
    );

    const renderStep1 = () => (
        <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label>{t.labels.fullName}</Label>
                    <Input value={formData.name} onChange={(e) => handleChange('name', e.target.value)} placeholder={t.placeholders.name} />
                </div>
                <div className="space-y-2">
                    <Label>{t.labels.email}</Label>
                    <Input value={formData.email} disabled className="bg-muted" />
                </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label>{t.labels.phone}</Label>
                    <Input value={formData.phone} onChange={(e) => handleChange('phone', e.target.value)} placeholder={t.placeholders.phone} />
                </div>
                <div className="space-y-2">
                    <Label>{t.labels.location}</Label>
                    <Input value={formData.location} onChange={(e) => handleChange('location', e.target.value)} placeholder={t.placeholders.loc} />
                </div>
            </div>
        </div>
    );

    const renderStep2 = () => (
        <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="space-y-2">
                <Label>{t.labels.class10}</Label>
                <Input value={formData.qualification10} onChange={(e) => handleChange('qualification10', e.target.value)} placeholder={t.placeholders.board} />
            </div>
            <div className="space-y-2">
                <Label>{t.labels.class12}</Label>
                <Input value={formData.qualification12} onChange={(e) => handleChange('qualification12', e.target.value)} placeholder={t.placeholders.stream} />
            </div>
            <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2 space-y-2">
                    <Label>{t.labels.degree}</Label>
                    <Input value={formData.degree} onChange={(e) => handleChange('degree', e.target.value)} placeholder={t.placeholders.deg} />
                </div>
                <div className="space-y-2">
                    <Label>{t.labels.year}</Label>
                    <Input value={formData.degreeYear} onChange={(e) => handleChange('degreeYear', e.target.value)} placeholder={t.placeholders.year} />
                </div>
            </div>
        </div>
    );

    const renderStep3 = () => (
        <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="space-y-2">
                <Label>{t.labels.target}</Label>
                <Input
                    value={formData.targetRole}
                    onChange={(e) => handleChange('targetRole', e.target.value)}
                    placeholder={t.placeholders.role}
                    className="border-primary/50 bg-primary/5"
                />
            </div>
            <div className="space-y-2">
                <Label>{t.labels.skills}</Label>
                <Input
                    value={formData.currentSkills}
                    onChange={(e) => handleChange('currentSkills', e.target.value)}
                    placeholder={t.placeholders.skill}
                />
            </div>
            <div className="space-y-2">
                <Label>{t.labels.aspire}</Label>
                <Input
                    value={formData.aspiringSkills}
                    onChange={(e) => handleChange('aspiringSkills', e.target.value)}
                    placeholder={t.placeholders.aspire}
                />
            </div>
        </div>
    );

    return (
        <div className="min-h-screen flex items-center justify-center bg-muted/20 p-4">
            <Card className="w-full max-w-lg shadow-xl border-border/50">
                <CardHeader>
                    <div className="flex justify-between items-center mb-4">
                        {/* Progress Steps */}
                        <div className="flex gap-2">
                            {[0, 1, 2, 3].map((i) => (
                                <div key={i} className={`h-2 w-12 rounded-full transition-colors ${i <= step ? 'bg-primary' : 'bg-muted'}`} />
                            ))}
                        </div>
                        <span className="text-xs text-muted-foreground">Step {step + 1} of 4</span>
                    </div>
                    <CardTitle className="text-2xl">
                        {t.steps[step]}
                    </CardTitle>
                    <CardDescription>
                        {t.desc[step]}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {step === 0 && renderStep0()}
                    {step === 1 && renderStep1()}
                    {step === 2 && renderStep2()}
                    {step === 3 && renderStep3()}
                </CardContent>
                <CardFooter className="flex justify-between">
                    <Button variant="ghost" onClick={handleBack} disabled={step === 0}>
                        {t.labels.back}
                    </Button>

                    {step < 3 ? (
                        <Button onClick={handleNext} disabled={step === 0 && !formData.language}>{t.labels.next}</Button>
                    ) : (
                        <Button onClick={handleComplete} disabled={isLoading} className="bg-primary text-primary-foreground">
                            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                            {t.labels.generate}
                        </Button>
                    )}
                </CardFooter>
            </Card>
        </div>
    );
}
