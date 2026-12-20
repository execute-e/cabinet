"use client";

import { ANSWER_MAX_LENGTH, validateAnswer, type Manager, type OrderItem } from "@/src/entities/order";
import { Button } from "@/src/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/src/shared/components/ui/dialog";
import { Textarea } from "@/src/shared/components/ui/textarea";
import { MessageSquareReply } from "lucide-react";
import { useState } from "react";
import { ApiError } from "@/src/shared/api/lib/api-error";
import { cn } from "@/src/shared/lib/utils";
import { toast } from "sonner";
import { useAnswerClarification } from "../hooks/useAnswerClarification";

interface AnswerClarificationButtonProps {
  orderId: string;
  items: OrderItem[];
  manager: Manager;
  className?: string;
  // * custom trigger lets the same dialog open from the inline question, not only from the header CTA
  trigger?: React.ReactNode;
}

export function AnswerClarificationButton({ orderId, items, manager, className, trigger }: AnswerClarificationButtonProps) {
  const [open, setOpen] = useState(false);
  const [answer, setAnswer] = useState("");
  // * show the validation error only after the first submit, not while the buyer is still typing
  const [touched, setTouched] = useState(false);
  const { mutate, isPending, isError, error: submitError, reset } = useAnswerClarification(orderId);
  const validationError = validateAnswer(answer);
  const shownError = touched ? validationError : null;
  // * set only when a paste really overflowed; reaching the limit by typing cuts nothing
  const [truncated, setTruncated] = useState(false);

  const questions = items.filter((i) => i.status === "clarification");

  // * browsers normalize CRLF to LF on insert, so compare the normalized length with the free space
  const checkOverflow = (el: HTMLTextAreaElement, incoming: string) => {
    const free = ANSWER_MAX_LENGTH - (el.value.length - (el.selectionEnd - el.selectionStart));
    if (incoming.replace(/\r\n/g, "\n").length > free) setTruncated(true);
  };

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) {
      reset();
      setTouched(false);
      setTruncated(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (validationError) return;
    mutate(answer.trim(), {
      onSuccess: () => {
        toast.success("Ответ отправлен менеджеру");
        setAnswer("");
        setTouched(false);
        setTruncated(false);
        setOpen(false);
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button className={className}>
            <MessageSquareReply />
            Ответить менеджеру
          </Button>
        )}
      </DialogTrigger>
      {/* * long answers or many questions must scroll inside the viewport, not push the dialog off-screen */}
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
        <form onSubmit={handleSubmit} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Уточнение по заявке</DialogTitle>
            <DialogDescription>Ответьте на вопросы менеджера, чтобы мы продолжили подбор.</DialogDescription>
          </DialogHeader>
          <ul className="grid gap-3">
            {questions.map((item) => (
              <li key={item.id} className="rounded-md bg-warning-soft p-3 text-sm">
                <p className="font-medium">{item.clientName}</p>
                {item.note && <p className="mt-1 text-muted-foreground">{item.note}</p>}
              </li>
            ))}
          </ul>
          <Textarea
            value={answer}
            onChange={(e) => {
              setAnswer(e.target.value);
              if (e.target.value.length < ANSWER_MAX_LENGTH) setTruncated(false);
            }}
            onPaste={(e) => checkOverflow(e.currentTarget, e.clipboardData.getData("text"))}
            onDrop={(e) => checkOverflow(e.currentTarget, e.dataTransfer.getData("text"))}
            disabled={isPending}
            placeholder="Ваш ответ"
            aria-label="Ваш ответ"
            rows={4}
            maxLength={ANSWER_MAX_LENGTH}
            aria-invalid={Boolean(shownError)}
            aria-describedby="answer-hint"
            className="max-h-60 overflow-y-auto"
          />
          <div id="answer-hint" className="-mt-2 flex justify-between gap-3 text-xs">
            <p role={shownError ? "alert" : undefined} className="text-destructive">
              {shownError}
            </p>
            <p
              className={cn(
                "shrink-0 tabular-nums text-muted-foreground",
                answer.length >= ANSWER_MAX_LENGTH * 0.9
                  ? "font-medium text-destructive"
                  : answer.length >= ANSWER_MAX_LENGTH * 0.8 && "font-medium text-warning",
              )}
            >
              {answer.length} / {ANSWER_MAX_LENGTH}
            </p>
          </div>
          {/* * maxLength silently cuts pasted text; a long answer is usually a conversation, so offer the phone */}
          {truncated && (
            <p role="status" className="rounded-md bg-warning-soft px-3 py-2 text-sm text-warning">
              Кажется, ответ получается слишком длинным, и часть текста могла не поместиться. Проще обсудить
              голосом: позвоните менеджеру по номеру{" "}
              <a
                href={`tel:${manager.phone.replace(/[^\d+]/g, "")}`}
                className="font-medium whitespace-nowrap underline underline-offset-2"
              >
                {manager.phone}
              </a>
              .
            </p>
          )}
          {isError && (
            <p role="alert" className="text-sm text-destructive">
              {submitError instanceof ApiError && submitError.status === 400
                ? submitError.message
                : "Не удалось отправить ответ. Попробуйте ещё раз."}
            </p>
          )}
          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Отправляем…" : "Отправить"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
