"use client";

import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  CalendarDays,
  Leaf,
  MapPin,
  RotateCcw,
  Send,
  Sparkles,
  Sprout,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { askHarvestAssistant } from "@/services/ai";
import { ApiRequestError, type ApiErrorKind } from "@/services/api";
import { formatBDT, formatDate } from "@/lib/format";
import type { AssistantBatch } from "@/types/api";
import { cn } from "@/lib/utils";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  batches?: AssistantBatch[];
  error?: boolean;
  errorKind?: ApiErrorKind;
  retryPrompt?: string;
};

const RETRYABLE: ApiErrorKind[] = ["network", "provider", "rate_limit", "server"];

function friendlyError(error: unknown): { text: string; kind: ApiErrorKind } {
  if (error instanceof ApiRequestError) {
    return { text: error.message, kind: error.kind };
  }
  return {
    text: error instanceof Error ? error.message : "Something went wrong. Please try again.",
    kind: "unknown",
  };
}

const SUGGESTIONS = [
  "Which mangoes are available?",
  "Find vegetables in my district.",
  "I need 20 kg of potatoes.",
  "What crops are in season?",
];

const WELCOME =
  "Salam! I'm the KrishiHaat Harvest Assistant. Tell me what you need — a crop, quantity and district — and I'll find real open harvests from our growers.";

export function HarvestAssistantChat() {
  const reduceMotion = useReducedMotion();
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: "welcome", role: "assistant", text: WELCOME },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

  const send = async (text: string) => {
    const message = text.trim();
    if (!message || loading) return;
    if (message.length > 500) {
      toast.error("Please keep your message under 500 characters");
      return;
    }

    setMessages((current) => [
      ...current,
      { id: `u-${Date.now()}`, role: "user", text: message },
    ]);
    setInput("");
    setLoading(true);

    try {
      const result = await askHarvestAssistant(message);
      setMessages((current) => [
        ...current,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: result.answer,
          batches: result.batches,
        },
      ]);
    } catch (error) {
      const { text, kind } = friendlyError(error);
      toast.error(text);
      setMessages((current) => [
        ...current,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          text,
          error: true,
          errorKind: kind,
          retryPrompt: RETRYABLE.includes(kind) ? message : undefined,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const clear = () => {
    if (loading) return;
    setMessages([{ id: `welcome-${Date.now()}`, role: "assistant", text: WELCOME }]);
    setInput("");
    toast.success("Conversation cleared");
  };

  return (
    <div className="mx-auto flex h-[min(78vh,760px)] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border bg-card card-shadow">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b bg-secondary/40 px-4 py-3 sm:px-5">
        <div className="flex items-center gap-3">
          <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Leaf className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-semibold">KrishiHaat Harvest Assistant</p>
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
              Powered by Gemini · grounded in live batches
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={clear}
          disabled={loading}
          aria-label="Clear conversation"
        >
          <RotateCcw aria-hidden="true" />
          <span className="hidden sm:inline">Clear</span>
        </Button>
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-5 overflow-y-auto px-4 py-5 sm:px-6" aria-live="polite">
        {messages.map((message) => (
          <motion.div
            key={message.id}
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className={cn("flex gap-3", message.role === "user" && "flex-row-reverse")}
          >
            <Avatar className="size-8 shrink-0">
              <AvatarFallback className={message.role === "assistant" ? "bg-primary text-primary-foreground" : "bg-secondary"}>
                {message.role === "assistant" ? <Sprout className="size-4" aria-hidden="true" /> : <UserRound className="size-4" aria-hidden="true" />}
              </AvatarFallback>
            </Avatar>
            <div className={cn("max-w-[85%] space-y-3", message.role === "user" && "text-right")}>
              <div
                className={cn(
                  "inline-block rounded-2xl px-4 py-3 text-left text-sm leading-relaxed",
                  message.role === "user"
                    ? "rounded-tr-sm bg-primary text-primary-foreground"
                    : message.error
                      ? "rounded-tl-sm border border-destructive/30 bg-destructive/5 text-foreground"
                      : "rounded-tl-sm bg-secondary text-foreground",
                )}
              >
                <p>{message.text}</p>
                {message.error && message.retryPrompt ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="mt-3"
                    disabled={loading}
                    onClick={() => void send(message.retryPrompt!)}
                  >
                    Try again
                  </Button>
                ) : null}
              </div>
              {message.role === "assistant" && !message.error &&
              message.batches && message.batches.length === 0 ? (
                <p className="text-xs text-muted-foreground">No matching open harvests right now.</p>
              ) : null}
              {message.batches && message.batches.length > 0 ? (
                <div className="space-y-2 text-left">
                  {message.batches.slice(0, 5).map((batch) => (
                    <RecommendationCard key={batch.id} batch={batch} />
                  ))}
                </div>
              ) : null}
            </div>
          </motion.div>
        ))}

        {loading ? (
          <div className="flex gap-3">
            <Avatar className="size-8 shrink-0">
              <AvatarFallback className="bg-primary text-primary-foreground">
                <Sprout className="size-4" aria-hidden="true" />
              </AvatarFallback>
            </Avatar>
            <div className="w-full max-w-md space-y-2">
              <Skeleton className="h-4 w-4/5 rounded-lg" />
              <Skeleton className="h-4 w-3/5 rounded-lg" />
              <Skeleton className="h-16 w-full rounded-xl" />
            </div>
          </div>
        ) : null}
        <div ref={endRef} />
      </div>

      {/* Suggestions */}
      {messages.length <= 1 ? (
        <div className="flex flex-wrap gap-2 border-t px-4 py-3 sm:px-6">
          {SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              disabled={loading}
              onClick={() => void send(suggestion)}
              className="rounded-full border bg-background px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary disabled:opacity-50"
            >
              {suggestion}
            </button>
          ))}
        </div>
      ) : null}

      {/* Composer */}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void send(input);
        }}
        className="flex items-center gap-2 border-t p-3 sm:p-4"
      >
        <Input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask about mangoes, potatoes, your district…"
          aria-label="Message the harvest assistant"
          maxLength={500}
          disabled={loading}
          className="rounded-full"
        />
        <Button type="submit" size="icon" disabled={loading || !input.trim()} aria-label="Send message">
          {loading ? (
            <Sparkles className="animate-pulse" aria-hidden="true" />
          ) : (
            <Send aria-hidden="true" />
          )}
        </Button>
      </form>
    </div>
  );
}

function RecommendationCard({ batch }: { batch: AssistantBatch }) {
  return (
    <Card className="overflow-hidden transition-all hover:border-primary/40">
      <div className="flex flex-wrap items-center justify-between gap-3 p-3">
        <div className="min-w-0 space-y-1">
          <p className="truncate text-sm font-semibold">{batch.title}</p>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Sprout className="size-3" aria-hidden="true" /> {batch.cropName}
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-3" aria-hidden="true" /> {batch.district}
            </span>
            <span className="inline-flex items-center gap-1">
              <CalendarDays className="size-3" aria-hidden="true" /> {formatDate(batch.harvestDate)}
            </span>
          </p>
          <p className="text-xs text-muted-foreground">
            {batch.availableKg} kg available · {formatBDT(batch.pricePerKg)}/kg · {batch.farmName}
          </p>
        </div>
        <Button asChild size="sm" variant="outline">
          <Link href={batch.link || `/batches/${batch.id}`}>
            View batch
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </Card>
  );
}
