import type { Invoice } from "@/src/entities/order";
import { Button } from "@/src/shared/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/src/shared/components/ui/tooltip";
import { BACKEND_ROUTES, NEXT_API_BASE_URL } from "@/src/shared/const/backend-routes";
import { cn } from "@/src/shared/lib/utils";
import { Download } from "lucide-react";

interface DownloadInvoiceButtonProps {
  orderId: string;
  state?: string;
  invoice: Invoice | null;
  variant?: React.ComponentProps<typeof Button>["variant"];
  className?: string;
}

const LABEL = "Скачать счёт (PDF)";

export function DownloadInvoiceButton({
  orderId,
  state,
  invoice,
  variant = "default",
  className,
}: DownloadInvoiceButtonProps) {
  if (!invoice) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          {/* * span keeps the tooltip reachable: disabled buttons swallow pointer events */}
          <span tabIndex={0} className={cn("inline-flex", className)}>
            <Button variant={variant} disabled className="w-full">
              <Download />
              {LABEL}
            </Button>
          </span>
        </TooltipTrigger>
        <TooltipContent>Счёт появится, когда менеджер его выставит</TooltipContent>
      </Tooltip>
    );
  }

  return (
    <Button asChild variant={variant} className={className}>
      <a href={`${NEXT_API_BASE_URL}${BACKEND_ROUTES.orderInvoice(orderId, state)}`} download={`schet-${invoice.number}.pdf`}>
        <Download />
        {LABEL}
      </a>
    </Button>
  );
}
