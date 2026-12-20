"use client";

import type { OrderItem } from "@/src/entities/order";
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
import { toast } from "sonner";
import { useAnswerClarification } from "../hooks/useAnswerClarification";

interface AnswerClarificationButtonProps {
  orderId: string;
  items: OrderItem[];
  className?: string;
  // * custom trigger lets the same dialog open from the inline question, not only from the header CTA
  trigger?: React.ReactNode;
}

export function AnswerClarificationButton({ orderId, items, className, trigger }: AnswerClarificationButtonProps) {
  const [open, setOpen] = useState(false);
  const [answer, setAnswer] = useState("");
  const { mutate, isPending, isError, reset } = useAnswerClarification(orderId);

  const questions = items.filter((i) => i.status === "clarification");

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) reset();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!answer.trim()) return;
    mutate(answer.trim(), {
      onSuccess: () => {
        toast.success("Ответ отправлен менеджеру");
        setAnswer("");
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
      <DialogContent>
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
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Ваш ответ"
            aria-label="Ваш ответ"
            rows={4}
            required
          />
          {isError && (
            <p role="alert" className="text-sm text-destructive">
              Не удалось отправить ответ. Попробуйте ещё раз.
            </p>
          )}
          <DialogFooter>
            <Button type="submit" disabled={isPending || !answer.trim()}>
              {isPending ? "Отправляем…" : "Отправить"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
