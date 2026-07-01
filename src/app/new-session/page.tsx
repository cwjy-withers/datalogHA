"use client";

import { useState, useEffect } from "react";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Save, CheckCircle2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { formSchema, type FormValues } from "@/lib/schemas";
import { Step1PatientInfo } from "@/components/form/Step1PatientInfo";
import { Step2Situation } from "@/components/form/Step2Situation";
import { Step3ClinicalData } from "@/components/form/Step3ClinicalData";
import { ModeToggle } from "@/components/mode-toggle";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
// import { PDFReport } from "@/components/PDFReport";
// import dynamic from "next/dynamic";

// const PDFDownloadLink = dynamic(
//     () => import("@react-pdf/renderer").then((mod) => mod.PDFDownloadLink),
//     {
//         ssr: false,
//         loading: () => <Button variant="outline" disabled>Laddar PDF...</Button>,
//     }
// );

const steps = [
    { id: 1, title: "Patientidentifikation", description: "Grundläggande uppgifter om patienten" },
    { id: 2, title: "Situationsbedömning", description: "Bedömning av hörapparatsanvändning i olika situationer" },
    { id: 3, title: "Kliniska Data", description: "Teknisk datalogging och hörselstatus" },
];

export default function NewSessionPage() {
    const router = useRouter();
    const [currentStep, setCurrentStep] = useState(1);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [hasSubmitted, setHasSubmitted] = useState(false);
    const [submittedData, setSubmittedData] = useState<FormValues | null>(null);

    // Warning Modal State
    const [showWarning, setShowWarning] = useState(false);
    const [pendingSubmitData, setPendingSubmitData] = useState<FormValues | null>(null);

    const form = useForm<FormValues>({
        // @ts-expect-error Resolver type mismatch due to optional fields
        resolver: zodResolver(formSchema),
        defaultValues: {
            patientId: "",
            ageGroup: "0-6",
            birthYear: "",
            situationalRatings: {},
            basnedsattningLeft: false,
            basnedsattningRight: false,
            diskantnedsattningLeft: false,
            diskantnedsattningRight: false,
            flatLossLeft: false,
            flatLossRight: false,
            // Initialize optionals as empty strings to keep inputs controlled
            usageTimeLeft: "",
            usageTimeRight: "",
            hnsGradeLeft: "",
            hnsGradeRight: "",
            hnsTypeLeft: "",
            hnsTypeRight: "",
            haTypeLeft: "",
            haTypeRight: "",
            estimatedUsageTimeLeft: "",
            estimatedUsageTimeRight: "",
            // Hour/minute inputs (UI only — combined before submit)
            usageTimeLeftHours: "",
            usageTimeLeftMinutes: "",
            usageTimeRightHours: "",
            usageTimeRightMinutes: "",
            estimatedUsageTimeLeftHours: "",
            estimatedUsageTimeLeftMinutes: "",
            estimatedUsageTimeRightHours: "",
            estimatedUsageTimeRightMinutes: "",
        },
        mode: "onChange",
    });

    const { trigger, handleSubmit, getValues, reset } = form;

    useEffect(() => {
        const fetchDuplicateSession = async () => {
            const params = new URLSearchParams(window.location.search);
            const duplicateFrom = params.get("duplicateFrom");
            if (!duplicateFrom) return;

            try {
                const res = await fetch(`/api/sessions/${duplicateFrom}`);
                if (!res.ok) return;
                const data = await res.json();
                
                // Keep the current date, but copy the patient data
                const currentVals = getValues();
                
                reset({
                    ...currentVals,
                    patientId: data.patient.customId,
                    ageGroup: data.ageGroup,
                    birthYear: data.birthYear || "",
                    basnedsattningLeft: data.basnedsattningLeft,
                    basnedsattningRight: data.basnedsattningRight,
                    diskantnedsattningLeft: data.diskantnedsattningLeft,
                    diskantnedsattningRight: data.diskantnedsattningRight,
                    flatLossLeft: data.flatLossLeft,
                    flatLossRight: data.flatLossRight,
                    symmetricalHearingLoss: data.symmetricalHearingLoss,
                    hnsGradeLeft: data.hnsGradeLeft || "",
                    hnsGradeRight: data.hnsGradeRight || "",
                    hnsTypeLeft: data.hnsTypeLeft || "",
                    hnsTypeRight: data.hnsTypeRight || "",
                    haTypeLeft: data.haTypeLeft || "",
                    haTypeRight: data.haTypeRight || "",
                });
            } catch (err) {
                console.error("Failed to load session to duplicate:", err);
            }
        };

        fetchDuplicateSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const nextStep = async () => {
        let isValid = false;

        if (currentStep === 1) {
            isValid = await trigger(["patientId", "date", "ageGroup", "birthYear"]);
        } else if (currentStep === 2) {
            // Step 2 validation is loose (not all ratings required), so we proceed
            isValid = true;
        }

        if (isValid) {
            setCurrentStep((prev) => Math.min(prev + 1, steps.length));
            window.scrollTo(0, 0);
        }
    };

    const prevStep = () => {
        setCurrentStep((prev) => Math.max(prev - 1, 1));
        window.scrollTo(0, 0);
    };

    const isFieldEmpty = (val: any) => {
        return val === undefined || val === null || val === "" || val === "---";
    };

    const handlePreSubmit = async (data: FormValues) => {
        // Run full form validation first
        const isValid = await trigger();
        if (!isValid) return;

        // Check for empty fields
        const allSituations = data.ageGroup === "0-6"
            // eslint-disable-next-line @typescript-eslint/no-var-requires
            ? require('@/lib/schemas').situationsAge0to6
            // eslint-disable-next-line @typescript-eslint/no-var-requires
            : require('@/lib/schemas').situationsAge7to18;

        let hasEmptyFields = false;

        // Check Situational Ratings
        for (const sit of allSituations) {
            if (isFieldEmpty(data.situationalRatings[sit])) {
                hasEmptyFields = true;
                break;
            }
        }

        // Check Clinical Data
        // Usage time: consider filled if at least one of hours or minutes is non-zero
        const hasTime = (h: string | undefined, m: string | undefined) =>
            (parseFloat(h || "0") || 0) > 0 || (parseFloat(m || "0") || 0) > 0;

        const usageTimesFilled = [
            hasTime(data.usageTimeLeftHours,           data.usageTimeLeftMinutes),
            hasTime(data.usageTimeRightHours,          data.usageTimeRightMinutes),
            hasTime(data.estimatedUsageTimeLeftHours,  data.estimatedUsageTimeLeftMinutes),
            hasTime(data.estimatedUsageTimeRightHours, data.estimatedUsageTimeRightMinutes),
        ];

        const otherClinicalFields = [
            data.hnsGradeLeft, data.hnsGradeRight,
            data.hnsTypeLeft,  data.hnsTypeRight,
            data.haTypeLeft,   data.haTypeRight,
        ];

        if (!hasEmptyFields && (
            usageTimesFilled.some((filled) => !filled) ||
            otherClinicalFields.some(isFieldEmpty)
        )) {
            hasEmptyFields = true;
        }

        if (hasEmptyFields) {
            setPendingSubmitData(data);
            setShowWarning(true);
        } else {
            // All good, submit directly
            onSubmit(data);
        }
    };

    // Combine hours + minutes into a decimal hour string (e.g. 1h 30min → "1.50")
    const combineTime = (hours: string, minutes: string): string => {
        const h = parseFloat(hours) || 0;
        const m = parseFloat(minutes) || 0;
        if (h === 0 && m === 0) return "";
        return (h + m / 60).toFixed(2);
    };

    const onSubmit = async (data: FormValues) => {
        setShowWarning(false);
        setIsSubmitting(true);

        // Combine hour/minute inputs into decimal values before sending
        const payload = {
            ...data,
            usageTimeLeft:           combineTime(data.usageTimeLeftHours ?? "",           data.usageTimeLeftMinutes ?? ""),
            usageTimeRight:          combineTime(data.usageTimeRightHours ?? "",          data.usageTimeRightMinutes ?? ""),
            estimatedUsageTimeLeft:  combineTime(data.estimatedUsageTimeLeftHours ?? "",  data.estimatedUsageTimeLeftMinutes ?? ""),
            estimatedUsageTimeRight: combineTime(data.estimatedUsageTimeRightHours ?? "", data.estimatedUsageTimeRightMinutes ?? ""),
        };

        try {
            const response = await fetch("/api/sessions", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                throw new Error("Failed to save session");
            }

            const result = await response.json();
            console.log("Saved session:", result);

            setSubmittedData(data);
            setHasSubmitted(true);
            // Optional: Refresh or redirect
            // router.push("/history"); // If we want to redirect
        } catch (error) {
            console.error("Error submitting form:", error);
            alert("Ett fel inträffade när sessionen skulle sparas.");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (hasSubmitted && submittedData) {
        return (
            <div className="space-y-8 max-w-4xl mx-auto">
                <div className="flex flex-col items-center justify-center py-20 text-center space-y-6 bg-surface border border-outline-variant rounded-xl shadow-sm">
                    <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                        <CheckCircle2 className="h-10 w-10" />
                    </div>
                    <div className="space-y-2 px-6">
                        <h1 className="text-3xl font-bold tracking-tight text-on-surface">Session Sparad!</h1>
                        <p className="text-on-surface-variant text-lg">
                            Sessionen för patient <strong>{submittedData.patientId}</strong> har registrerats i databasen och lagts till i Excel-loggen.
                        </p>
                    </div>
                    
                    <div className="p-4 bg-muted/50 rounded-md text-sm text-center mx-6">
                        <p className="font-semibold">PDF-export är inaktiverad i denna version.</p>
                        <p>All data har sparats till Master Excel-filen.</p>
                    </div>

                    <div className="flex flex-wrap gap-4 justify-center pt-4">
                        <Button variant="outline" size="lg" className="h-12 px-8 border-outline-variant hover:bg-surface-container-high" onClick={() => router.push("/")}>
                            Gå till startsidan
                        </Button>
                        <Button size="lg" className="h-12 px-8 bg-primary text-on-primary hover:bg-primary/90" onClick={() => window.location.reload()}>
                            Ny session
                        </Button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8 max-w-5xl mx-auto">
            {/* Page Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-4xl font-bold tracking-tight text-on-surface">Ny Session</h1>
                    <p className="text-body-md text-on-surface-variant">
                        Steg {currentStep} av {steps.length}: {steps[currentStep - 1].title}
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" onClick={() => router.push("/")} className="border-outline-variant hover:bg-surface-container-high">
                        Avbryt
                    </Button>
                </div>
            </div>

            {/* Stepper UI */}
            <div className="relative">
                <div className="absolute top-5 left-0 w-full h-0.5 bg-surface-container-highest z-0 hidden sm:block" />
                <div className="relative z-10 flex justify-between">
                    {[1, 2, 3].map((s) => (
                        <div key={s} className="flex flex-col items-center gap-2">
                            <div
                                className={cn(
                                    "h-10 w-10 rounded-full flex items-center justify-center font-bold transition-all border-2",
                                    currentStep === s
                                        ? "bg-primary border-primary text-on-primary scale-110 shadow-sm"
                                        : currentStep > s
                                            ? "bg-primary-container border-primary-container text-on-primary-container"
                                            : "bg-surface border-outline-variant text-on-surface-variant"
                                )}
                            >
                                {currentStep > s ? <CheckCircle2 className="h-5 w-5" /> : s}
                            </div>
                            <span
                                className={cn(
                                    "text-xs font-bold hidden sm:block",
                                    currentStep === s ? "text-primary" : "text-on-surface-variant"
                                )}
                            >
                                {s === 1 ? "Patientinfo" : s === 2 ? "Bedömning" : "Klinisk Data"}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Form Content */}
            <Card className="border border-outline-variant shadow-sm bg-surface overflow-hidden rounded-xl">
                <CardHeader className="bg-primary/5 border-b border-primary/20 px-8 py-6">
                    <div className="flex items-center gap-2 mb-1">
                        <div className="w-1 h-6 bg-primary rounded-full"></div>
                        <CardTitle className="text-xl font-bold text-on-surface">{steps[currentStep - 1].title}</CardTitle>
                    </div>
                    <CardDescription className="text-on-surface-variant ml-3">{steps[currentStep - 1].description}</CardDescription>
                </CardHeader>
                <CardContent className="p-8">
                    <FormProvider {...form}>
                        <form onSubmit={handleSubmit(handlePreSubmit as any)} className="space-y-8">
                            {currentStep === 1 && <Step1PatientInfo />}
                            {currentStep === 2 && <Step2Situation />}
                            {currentStep === 3 && <Step3ClinicalData />}
                        </form>
                    </FormProvider>
                </CardContent>
                <CardFooter className="flex justify-between border-t border-outline-variant bg-surface-container-lowest p-6 px-8">
                    <Button
                        variant="outline"
                        onClick={prevStep}
                        disabled={currentStep === 1}
                        className="border-outline-variant hover:bg-surface-container-high"
                    >
                        <ChevronLeft className="mr-2 h-4 w-4" />
                        Tillbaka
                    </Button>

                    {currentStep < steps.length ? (
                        <Button onClick={nextStep} className="bg-primary text-on-primary hover:bg-primary/90 px-8">
                            Nästa
                            <ChevronRight className="ml-2 h-4 w-4" />
                        </Button>
                    ) : (
                        <Button 
                            onClick={handleSubmit(handlePreSubmit as any)} 
                            disabled={isSubmitting} 
                            className="bg-primary text-on-primary hover:bg-primary/90 px-8 font-bold"
                        >
                            {isSubmitting ? "Sparar..." : "Spara Session"}
                            {!isSubmitting && <Save className="ml-2 h-4 w-4" />}
                        </Button>
                    )}
                </CardFooter>
            </Card>

            {/* Warning Modal */}
            <AlertDialog open={showWarning} onOpenChange={setShowWarning}>
                <AlertDialogContent className="bg-surface border-outline-variant">
                    <AlertDialogHeader>
                        <AlertDialogTitle className="text-on-surface">Varning: Ofullständiga uppgifter</AlertDialogTitle>
                        <AlertDialogDescription className="text-on-surface-variant">
                            Vissa fält har inte fyllts i (t.ex. situationer, klinisk data eller val av hörapparat).
                            Är du säker på att du vill fortsätta ändå och spara blanka värden?
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => setShowWarning(false)} className="border-outline-variant">Avbryt</AlertDialogCancel>
                        <AlertDialogAction 
                            onClick={() => {
                                if (pendingSubmitData) {
                                    onSubmit(pendingSubmitData);
                                }
                            }}
                            className="bg-primary text-on-primary hover:bg-primary/90"
                        >
                            Fortsätt ändå
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
