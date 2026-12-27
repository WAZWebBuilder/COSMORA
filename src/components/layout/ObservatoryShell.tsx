"use client";

import { createContext, useContext, useState } from "react";
import { FloatingNav } from "@/components/navigation/FloatingNav";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { CosmoAssistant } from "@/components/assistant/CosmoAssistant";
import { ObservatoryProvider } from "@/components/observatory/ObservatoryProvider";

interface AssistantContextValue {
  openAssistant: () => void;
}

const AssistantContext = createContext<AssistantContextValue>({
  openAssistant: () => {},
});

export function useCosmoAssistant() {
  return useContext(AssistantContext);
}

export function ObservatoryShell({ children }: { children: React.ReactNode }) {
  const [assistantOpen, setAssistantOpen] = useState(false);

  return (
    <ObservatoryProvider>
      <AssistantContext.Provider value={{ openAssistant: () => setAssistantOpen(true) }}>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-[#70C8FF] focus:px-4 focus:py-2 focus:text-xs focus:font-mono-hud focus:text-[#070B16]"
        >
          Skip to main content
        </a>

        <FloatingNav onOpenAssistant={() => setAssistantOpen(true)} />

        <div id="main-content" className="flex-1 flex flex-col">
          {children}
        </div>

        <SiteFooter />
        <CosmoAssistant open={assistantOpen} onOpenChange={setAssistantOpen} />
      </AssistantContext.Provider>
    </ObservatoryProvider>
  );
}
