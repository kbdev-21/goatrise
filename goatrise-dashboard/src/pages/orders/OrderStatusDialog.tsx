import { useId, useRef, useState } from "react";
import { isAxiosError } from "axios";
import { Pencil } from "lucide-react";
import { toast } from "sonner";
import type { Order } from "@/api/order/api.ts";
import { useUpdateOrder } from "@/api/order/query-hooks.ts";
import { Button } from "@/components/ui/button.tsx";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog.tsx";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select.tsx";
import { Spinner } from "@/components/ui/spinner.tsx";
import {
  DELIVERY_STATUS_OPTIONS,
  ORDER_STATUS_OPTIONS,
  PAYMENT_STATUS_OPTIONS,
} from "./order-status-options.ts";

type OrderStatuses = Pick<Order, "status" | "paymentStatus" | "deliveryStatus">;

export function OrderStatusDialog({ order }: { order: Order }) {
  const [open, setOpen] = useState(false);
  const [changes, setChanges] = useState<Partial<OrderStatuses>>({});
  const selectDismissPointer = useRef<PointerEvent | null>(null);
  const updateMutation = useUpdateOrder();
  const { isPending, error } = updateMutation;
  const {
    status = order.status,
    paymentStatus = order.paymentStatus,
    deliveryStatus = order.deliveryStatus,
  } = changes;

  const request = {
    status: status !== order.status ? status : undefined,
    paymentStatus: paymentStatus !== order.paymentStatus ? paymentStatus : undefined,
    deliveryStatus: deliveryStatus !== order.deliveryStatus ? deliveryStatus : undefined,
  };
  const canSave = !isPending && Object.values(request).some((value) => value !== undefined);

  function handleSelectDismissPointer(event: PointerEvent) {
    selectDismissPointer.current = event;
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (isPending) return;
        if (next) {
          setChanges({});
          updateMutation.reset();
        }
        setOpen(next);
      }}
    >
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={`Update statuses for order ${order.code}`}
          title="Update statuses"
        >
          <Pencil className="size-3.5" />
        </Button>
      </DialogTrigger>
      <DialogContent
        showCloseButton={!isPending}
        onPointerDownOutside={(event) => {
          // Radix can defer the dialog's outside dismissal until after the select closes.
          if (event.detail.originalEvent === selectDismissPointer.current) {
            event.preventDefault();
          }
        }}
      >
        <DialogHeader>
          <DialogTitle>Update order statuses</DialogTitle>
          <DialogDescription>Order {order.code}</DialogDescription>
        </DialogHeader>
        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (!canSave) return;
            updateMutation.mutate(
              { orderId: order.id, request },
              {
                onSuccess: () => {
                  toast.success(`Updated order ${order.code}`);
                  setOpen(false);
                },
              },
            );
          }}
        >
          <StatusSelect
            label="Order status"
            value={status}
            options={ORDER_STATUS_OPTIONS}
            disabled={isPending}
            onDismissPointer={handleSelectDismissPointer}
            onChange={(status) => setChanges((prev) => ({ ...prev, status }))}
          />
          <StatusSelect
            label="Payment status"
            value={paymentStatus}
            options={PAYMENT_STATUS_OPTIONS}
            disabled={isPending}
            onDismissPointer={handleSelectDismissPointer}
            onChange={(paymentStatus) => setChanges((prev) => ({ ...prev, paymentStatus }))}
          />
          <StatusSelect
            label="Delivery status"
            value={deliveryStatus}
            options={DELIVERY_STATUS_OPTIONS}
            disabled={isPending}
            onDismissPointer={handleSelectDismissPointer}
            onChange={(deliveryStatus) => setChanges((prev) => ({ ...prev, deliveryStatus }))}
          />
          {error && (
            <p role="alert" className="text-destructive">
              {isAxiosError(error) && typeof error.response?.data === "string"
                ? error.response.data
                : "Failed to update order."}
            </p>
          )}
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline" disabled={isPending}>
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" disabled={!canSave}>
              {isPending ? <Spinner /> : null}
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function StatusSelect<T extends string>({
  label,
  value,
  options,
  disabled,
  onDismissPointer,
  onChange,
}: {
  label: string;
  value: T;
  options: { label: string; value: T }[];
  disabled: boolean;
  onDismissPointer: (event: PointerEvent) => void;
  onChange: (value: T) => void;
}) {
  const id = useId();

  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      <Select value={value} disabled={disabled} onValueChange={(value) => onChange(value as T)}>
        <SelectTrigger id={id} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent
          onPointerDownOutside={(event) => onDismissPointer(event.detail.originalEvent)}
        >
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
