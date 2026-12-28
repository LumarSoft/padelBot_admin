"use client";

import { ExternalLink } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { NewYearConfetti } from "@/features/dashboard/components/new-year-confetti";
import { useNewYearGreeting } from "@/features/dashboard/hooks/use-new-year-greeting";
import { LUMARSOFT } from "@/lib/contact";
import { cn } from "@/lib/utils";

/** The New Year greeting, on entering the panel. */
export function NewYearGreeting() {
  const { open, close } = useNewYearGreeting();

  return (
    <Dialog open={open} onOpenChange={(next) => !next && close()}>
      <DialogContent showCloseButton={false} className="overflow-hidden px-6 pt-14 pb-5 text-center sm:max-w-sm">
        <NewYearConfetti />
        <p className="text-5xl font-bold tracking-tight text-primary tabular-nums">2027</p>
        <DialogHeader className="items-center gap-2 text-center sm:text-center">
          <DialogTitle className="text-xl font-semibold">¡Feliz año nuevo!</DialogTitle>
          <DialogDescription className="text-balance">
            Gracias por trabajar con Lumarsoft. Te deseamos un gran 2027.
          </DialogDescription>
        </DialogHeader>
        <div className="mt-2 flex flex-col gap-1">
          <Button size="lg" className="w-full" onClick={close}>
            Continuar
          </Button>
          <a
            href={LUMARSOFT.website}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(buttonVariants({ variant: "link" }), "w-full")}
          >
            lumarsoft.com
            <ExternalLink aria-hidden className="size-3.5" />
          </a>
        </div>
      </DialogContent>
    </Dialog>
  );
}
