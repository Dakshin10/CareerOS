"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Sidebar } from "@/components/ui/Sidebar";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SidebarDrawerProps {
    isOpen: boolean;
    onClose: () => void;
}

export function SidebarDrawer({ isOpen, onClose }: SidebarDrawerProps) {
    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop with Blur */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm"
                    />

                    {/* Drawer Content */}
                    <motion.div
                        initial={{ x: "-100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "-100%" }}
                        transition={{ type: "spring", damping: 25, stiffness: 200 }}
                        className="fixed inset-y-0 left-0 z-50 w-72 bg-card border-r shadow-2xl h-full overflow-hidden"
                    >
                        <div className="absolute top-2 right-2 z-10 md:hidden">
                            <Button variant="ghost" size="icon" onClick={onClose}>
                                <X className="w-5 h-5" />
                            </Button>
                        </div>
                        <div className="h-full">
                            <Sidebar isDrawer={true} />
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
