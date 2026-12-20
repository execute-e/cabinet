"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Check, Copy } from "lucide-react";
import { Button } from "@/src/shared/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/src/shared/components/ui/card";
import type { Order } from "@/src/entities/order";

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);

  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1500);
    } catch {
      // * clipboard can be blocked (insecure context)
      toast.error("Не удалось скопировать");
    }
  };

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      onClick={copy}
      aria-label={`Скопировать: ${label}`}
    >
      {copied ? <Check /> : <Copy />}
    </Button>
  );
}

function Row({ label, value, href }: { label: string; value: string; href?: string }) {
  return (
    <div className="flex items-start gap-1">
      <div className="min-w-0">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="break-words text-sm">
          {href ? (
            <a href={href} className="underline underline-offset-2">
              {value}
            </a>
          ) : (
            value
          )}
        </dd>
      </div>
      <CopyButton value={value} label={label} />
    </div>
  );
}

export function Requisites({ order }: { order: Order }) {
  const { payer, manager } = order;
  return (
    <Card>
      <CardHeader>
        <CardTitle>Реквизиты</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        {payer.isFictional && (
          <p className="rounded-md bg-warning-soft px-3 py-2 text-sm text-warning">{payer.note}</p>
        )}
        <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Row label="Плательщик" value={payer.name} />
          </div>
          <Row label="ИНН" value={payer.inn} />
          <Row label="КПП" value={payer.kpp} />
          <Row label="Адрес" value={payer.address} />
          <Row label="Email" value={payer.email} />
        </dl>
        <div className="border-t pt-4">
          <h3 className="mb-2 text-sm font-medium">Ваш менеджер</h3>
          <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
            <Row label="Имя" value={manager.name} />
            <Row
              label="Телефон"
              value={manager.phone}
              href={`tel:${manager.phone.replace(/[^\d+]/g, "")}`}
            />
            <Row label="Email" value={manager.email} href={`mailto:${manager.email}`} />
          </dl>
        </div>
      </CardContent>
    </Card>
  );
}
