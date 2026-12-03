import { useMemo, useState } from "react";
import { CalendarDays, Eye, Plus, Search, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useOrders } from "@/api/order/query-hooks.ts";
import type { FindOrdersParams, OrderDeliveryStatus, OrderPaymentStatus, OrderStatus } from "@/api/order/api.ts";
import type { Address, SalesChannel } from "@/core/types.ts";
import { COUNTRIES } from "@/constant/countries.ts";
import { formatPriceVn } from "@/core/utils.ts";
import { Button } from "@/components/ui/button.tsx";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog.tsx";
import { Spinner } from "@/components/ui/spinner.tsx";
import { Input } from "@/components/ui/input.tsx";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select.tsx";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table.tsx";
import { SalesChannelBadge } from "@/components/shared/sales-channel-badge.tsx";
import { OrderStatusBadge } from "@/components/shared/order-status-badge.tsx";
import { OrderPaymentStatusBadge } from "@/components/shared/order-payment-status-badge.tsx";
import { OrderDeliveryStatusBadge } from "@/components/shared/order-delivery-status-badge.tsx";
import { DELIVERY_STATUS_OPTIONS, ORDER_STATUS_OPTIONS, PAYMENT_STATUS_OPTIONS } from "./order-status-options.ts";
import { OrderStatusDialog } from "./OrderStatusDialog.tsx";

const PAGE_SIZE = 20;
const CHANNEL_ALL = "ALL";
const STATUS_ALL = "ALL";
const EMPTY_DATE_RANGE = { from: "", to: "" };

const CHANNEL_OPTIONS: { label: string; value: SalesChannel }[] = [
  { label: "Website", value: "WEBSITE" },
  { label: "Instagram", value: "INSTAGRAM" },
  { label: "Facebook", value: "FACEBOOK" },
  { label: "TikTok", value: "TIKTOK" },
  { label: "Shopee", value: "SHOPEE" },
  { label: "Referral", value: "REFERRAL" },
  { label: "Other", value: "OTHER" },
];

const SORT_OPTIONS: { label: string; value: string }[] = [
  { label: "Newest", value: "createdAt:DESC" },
  { label: "Oldest", value: "createdAt:ASC" },
  { label: "Total (high→low)", value: "totalAmount:DESC" },
  { label: "Total (low→high)", value: "totalAmount:ASC" },
];

export default function OrdersPage() {
  // ----- query states (mirror backend /api/orders filters) -----
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [channel, setChannel] = useState<SalesChannel | typeof CHANNEL_ALL>(CHANNEL_ALL);
  const [status, setStatus] = useState<OrderStatus | typeof STATUS_ALL>(STATUS_ALL);
  const [paymentStatus, setPaymentStatus] = useState<OrderPaymentStatus | typeof STATUS_ALL>(STATUS_ALL);
  const [deliveryStatus, setDeliveryStatus] = useState<OrderDeliveryStatus | typeof STATUS_ALL>(STATUS_ALL);
  const [dateRange, setDateRange] = useState(EMPTY_DATE_RANGE);
  const [draftRange, setDraftRange] = useState(EMPTY_DATE_RANGE);
  const [dateDialogOpen, setDateDialogOpen] = useState(false);
  const [sort, setSort] = useState<string>("createdAt:DESC");
  const [offset, setOffset] = useState(0);

  const navigate = useNavigate();

  // chỉ search khi nhấn Enter, không gọi request mỗi lần gõ
  function commitSearch() {
    setSearch(searchInput.trim());
    setOffset(0);
  }

  const dateRangeActive = Boolean(dateRange.from || dateRange.to);
  const invalidDateRange = Boolean(draftRange.from && draftRange.to && draftRange.from > draftRange.to);

  const params = useMemo<FindOrdersParams>(
    () => ({
      search: search || undefined,
      channel: channel === CHANNEL_ALL ? undefined : channel,
      status: status === STATUS_ALL ? undefined : status,
      paymentStatus: paymentStatus === STATUS_ALL ? undefined : paymentStatus,
      deliveryStatus: deliveryStatus === STATUS_ALL ? undefined : deliveryStatus,
      from: dateRange.from ? new Date(`${dateRange.from}T00:00:00`).toISOString() : undefined,
      to: dateRange.to ? new Date(`${dateRange.to}T23:59:59.999`).toISOString() : undefined,
      sort,
      offset,
      limit: PAGE_SIZE,
    }),
    [search, channel, status, paymentStatus, deliveryStatus, dateRange, sort, offset],
  );

  const ordersQuery = useOrders(params);

  const page = Math.floor(offset / PAGE_SIZE) + 1;
  const hasPrevious = offset > 0;
  const hasNext = (ordersQuery.data?.length ?? 0) === PAGE_SIZE;

  return (
    <div className="flex min-h-svh flex-col gap-4 p-6">
      {/* ----- header ----- */}
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-medium">Orders</h1>
        <Button onClick={() => navigate("/orders/create")}>
          <Plus className="size-4" />
          New Order
        </Button>
      </div>

      {/* ----- filters ----- */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:w-auto sm:max-w-xs sm:flex-[1_1_12rem]">
          <Input
            placeholder="Search code, name, phone or email..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitSearch();
            }}
            className="bg-card pr-9"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={commitSearch}
            aria-label="Search"
            className="absolute top-1/2 right-1 size-7 -translate-y-1/2"
          >
            <Search className="size-3.5" />
          </Button>
        </div>

        <Select
          value={channel}
          onValueChange={(value) => {
            setChannel(value as SalesChannel | typeof CHANNEL_ALL);
            setOffset(0);
          }}
        >
          <SelectTrigger className="w-40 bg-card">
            <SelectValue placeholder="Channel" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={CHANNEL_ALL}>All channels</SelectItem>
            {CHANNEL_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={status}
          onValueChange={(value) => {
            setStatus(value as OrderStatus | typeof STATUS_ALL);
            setOffset(0);
          }}
        >
          <SelectTrigger className="w-40 bg-card">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={STATUS_ALL}>All statuses</SelectItem>
            {ORDER_STATUS_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={paymentStatus}
          onValueChange={(value) => {
            setPaymentStatus(value as OrderPaymentStatus | typeof STATUS_ALL);
            setOffset(0);
          }}
        >
          <SelectTrigger aria-label="Payment status" className="w-44 bg-card">
            <SelectValue placeholder="Payment status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={STATUS_ALL}>All payment statuses</SelectItem>
            {PAYMENT_STATUS_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={deliveryStatus}
          onValueChange={(value) => {
            setDeliveryStatus(value as OrderDeliveryStatus | typeof STATUS_ALL);
            setOffset(0);
          }}
        >
          <SelectTrigger aria-label="Delivery status" className="w-44 bg-card">
            <SelectValue placeholder="Delivery status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={STATUS_ALL}>All delivery statuses</SelectItem>
            {DELIVERY_STATUS_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={sort}
          onValueChange={(value) => {
            setSort(value);
            setOffset(0);
          }}
        >
          <SelectTrigger className="w-44 bg-card">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Dialog
          open={dateDialogOpen}
          onOpenChange={(open) => {
            if (open) setDraftRange(dateRange);
            setDateDialogOpen(open);
          }}
        >
          <div className="bg-card ml-auto flex shrink-0 items-center rounded-md border">
            <DialogTrigger asChild>
              <Button type="button" variant="ghost">
                <CalendarDays className="size-4" />
                {formatDateRange(dateRange)}
              </Button>
            </DialogTrigger>
            {dateRangeActive && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Clear date range"
                className="mr-1 size-6 shrink-0"
                onClick={() => {
                  setDateRange(EMPTY_DATE_RANGE);
                  setOffset(0);
                }}
              >
                <X className="size-3.5" />
              </Button>
            )}
          </div>

          <DialogContent>
            <DialogHeader>
              <DialogTitle>Order date range</DialogTitle>
              <DialogDescription>Set a start date, an end date, or both.</DialogDescription>
            </DialogHeader>
            <form
              className="flex flex-col gap-3"
              onSubmit={(event) => {
                event.preventDefault();
                if (invalidDateRange) return;
                setDateRange(draftRange);
                setOffset(0);
                setDateDialogOpen(false);
              }}
            >
              <label className="flex flex-col gap-1">
                <span className="text-muted-foreground text-xs">From</span>
                <Input
                  type="date"
                  value={draftRange.from}
                  max={draftRange.to || "9999-12-31"}
                  onChange={(event) => setDraftRange({ ...draftRange, from: event.target.value })}
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-muted-foreground text-xs">To</span>
                <Input
                  type="date"
                  value={draftRange.to}
                  min={draftRange.from || undefined}
                  max="9999-12-31"
                  aria-invalid={invalidDateRange || undefined}
                  aria-describedby={invalidDateRange ? "order-date-range-error" : undefined}
                  onChange={(event) => setDraftRange({ ...draftRange, to: event.target.value })}
                />
              </label>
              {invalidDateRange && (
                <p id="order-date-range-error" role="alert" className="text-destructive">
                  End date must be on or after start date.
                </p>
              )}
              <DialogFooter>
                <Button type="submit" disabled={invalidDateRange}>Apply</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* ----- table ----- */}
      {ordersQuery.isLoading ? (
        <div className="bg-card flex items-center justify-center rounded-md border p-6">
          <Spinner className="text-muted-foreground" />
        </div>
      ) : (
        <div className="bg-card rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Address</TableHead>
                <TableHead>Items</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Channel</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Note</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ordersQuery.isError ? (
                <TableRow>
                  <TableCell colSpan={10} className="text-destructive text-center">
                    Failed to load orders.
                  </TableCell>
                </TableRow>
              ) : !ordersQuery.data || ordersQuery.data.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} className="text-muted-foreground text-center">
                    No orders found.
                  </TableCell>
                </TableRow>
              ) : (
                ordersQuery.data.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-mono text-xs">
                      <div className="flex flex-col gap-0.5">
                        <span
                          className="cursor-pointer hover:underline"
                          onClick={() => navigate(`/orders/${order.id}`)}
                        >
                          {order.code}
                        </span>
                        {order.platformOrderId && (
                          <span
                            className="text-muted-foreground"
                            title={`Platform order ID: ${order.platformOrderId}`}
                          >
                            {order.platformOrderId}
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-0.5">
                        <span className="font-medium">{order.customerName}</span>
                        <span className="text-muted-foreground text-xs">
                          {order.customerEmail || "None"}
                        </span>
                        <span className="text-muted-foreground text-xs">
                          {order.customerPhoneNum || "None"}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span
                        className="block max-w-32 truncate text-xs 2xl:max-w-48"
                        title={formatAddress(order.customerAddress)}
                      >
                        {formatAddress(order.customerAddress)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex max-w-56 flex-col gap-0.5">
                        {order.lines.map((line) => (
                          <span
                            key={line.id}
                            className="truncate text-xs"
                            title={`${line.snapItem.name} × ${line.quantity}`}
                          >
                            {line.snapItem.name}
                            <span className="text-muted-foreground"> × {line.quantity}</span>
                          </span>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>{formatPriceVn(order.totalAmount)}</TableCell>
                    <TableCell>
                      <SalesChannelBadge channel={order.channel} />
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground text-xs">Status:</span>
                          <OrderStatusBadge status={order.status} />
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground text-xs">Payment:</span>
                          <OrderPaymentStatusBadge status={order.paymentStatus} />
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground text-xs">Delivery:</span>
                          <OrderDeliveryStatusBadge status={order.deliveryStatus} />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span
                        className="block max-w-24 truncate text-xs"
                        title={order.note ?? undefined}
                      >
                        {order.note || "—"}
                      </span>
                    </TableCell>
                    <TableCell>
                      {new Date(order.createdAt).toLocaleString("en-GB")}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <OrderStatusDialog order={order} />
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="View order"
                          title="View order"
                          onClick={() => navigate(`/orders/${order.id}`)}
                        >
                          <Eye className="size-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      )}

      {/* ----- pagination ----- */}
      <div className="flex items-center justify-between">
        <span className="text-muted-foreground text-xs">
          Page {page}
          {ordersQuery.isFetching ? " · updating..." : ""}
        </span>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={!hasPrevious || ordersQuery.isFetching}
            onClick={() => setOffset((prev) => Math.max(0, prev - PAGE_SIZE))}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={!hasNext || ordersQuery.isFetching}
            onClick={() => setOffset((prev) => prev + PAGE_SIZE)}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}

function formatDateRange({ from, to }: typeof EMPTY_DATE_RANGE): string {
  const start = from.split("-").reverse().join("/");
  const end = to.split("-").reverse().join("/");
  if (start && end) return `${start} → ${end}`;
  if (start) return `From ${start}`;
  if (end) return `Until ${end}`;
  return "Date range";
}

function formatAddress(address: Address | null): string {
  if (!address) return "—";
  const country =
    COUNTRIES[address.countryCode as keyof typeof COUNTRIES]?.viName ?? address.countryCode;
  return [address.address, address.provinceName, country].filter(Boolean).join(", ");
}

