import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Smartphone, CreditCard, Landmark, ShieldCheck } from "lucide-react";
import { PassengerLayout } from "./PassengerLayout";
import { BookingStepper } from "./SeatSelectionPage";
import { Button, Card, Chip, Header, PageTransition } from "../../shared/ui";
import { useAppStore } from "../../store/useAppStore";
import { api } from "../../shared/api/client";
import { useMutation } from "../../shared/api/query";
import { Booking } from "../../shared/types";
import { useTranslation } from "../../i18n";
import clsx from "clsx";

export function PaymentPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const buses = useAppStore((s) => s.buses);
  const selectedBusId = useAppStore((s) => s.selectedBusId);
  const selectedSeats = useAppStore((s) => s.selectedSeats);
  const search = useAppStore((s) => s.search);
  const addToast = useAppStore((s) => s.addToast);

  const [method, setMethod] = useState<Booking["paymentMethod"]>("UPI");

  const bus = buses.find((b) => b.id === selectedBusId) ?? buses[0];
  const totalFare = bus.fare * selectedSeats.length;

  useEffect(() => {
    if (selectedSeats.length === 0) {
      navigate("/buses", { replace: true });
    }
  }, [selectedSeats.length, navigate]);

  const payMutation = useMutation({
    mutationFn: (m: Booking["paymentMethod"]) => api.createBooking(m),
    onSuccess: () => {
      addToast("Booking confirmed! Ticket added to My Bookings.", "success");
      navigate("/booking/confirmed");
    },
    onError: (err) => {
      addToast(err.message, "error");
    },
  });

  const methods: Array<{
    id: Booking["paymentMethod"];
    label: string;
    hint: string;
    icon: React.ReactNode;
  }> = [
    {
      id: "UPI",
      label: t("payment.upi"),
      hint: "Instant zero-fee approval",
      icon: <Smartphone className="h-5 w-5" />,
    },
    {
      id: "Card",
      label: t("payment.card"),
      hint: "RuPay · Visa · Mastercard",
      icon: <CreditCard className="h-5 w-5" />,
    },
    {
      id: "NetBanking",
      label: t("payment.netbanking"),
      hint: "SBI · HDFC · ICICI · Andhra Bank",
      icon: <Landmark className="h-5 w-5" />,
    },
  ];

  return (
    <PassengerLayout hideBottomNav>
      <PageTransition className="flex flex-1 flex-col bg-app">
        <Header
          title={t("payment.title")}
          subtitle={`${search.from} → ${search.to}`}
          bottomSlot={<BookingStepper activeStep={3} />}
        />

        <div className="flex-1 space-y-4 px-4 py-4">
          {/* Fare Summary */}
          <Card className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-ink">{t("payment.fareSummary")}</h2>
              <div className="flex flex-wrap gap-1">
                {selectedSeats.map((s) => (
                  <Chip key={s} variant="soft">
                    Seat {s}
                  </Chip>
                ))}
              </div>
            </div>

            <div className="space-y-2 border-t border-line/70 pt-2.5 text-xs">
              <div className="flex justify-between text-muted">
                <span>
                  {t("payment.baseFare")} ({selectedSeats.length} × ₹{bus.fare})
                </span>
                <span className="font-semibold text-ink">₹{totalFare}</span>
              </div>
              <div className="flex justify-between text-muted">
                <span>{t("payment.convenienceFee")}</span>
                <span className="font-bold text-success">{t("payment.free")}</span>
              </div>
              <div className="flex justify-between border-t border-dashed border-line pt-2 text-sm font-extrabold text-ink">
                <span>{t("payment.totalPayable")}</span>
                <span className="text-primary">₹{totalFare}</span>
              </div>
            </div>
          </Card>

          {/* Mock Payment Methods */}
          <Card className="space-y-2.5">
            <h2 className="text-sm font-bold text-ink">{t("payment.selectMethod")}</h2>

            <div className="space-y-2" role="radiogroup" aria-label={t("payment.selectMethod")}>
              {methods.map((item) => {
                const active = method === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setMethod(item.id)}
                    className={clsx(
                      "flex min-h-[58px] w-full items-center justify-between gap-3 rounded-[14px] border p-3 text-left transition",
                      active
                        ? "border-primary bg-primary-soft/60"
                        : "border-line bg-surface hover:bg-surface-subtle"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={clsx(
                          "flex h-10 w-10 items-center justify-center rounded-[12px]",
                          active
                            ? "bg-primary text-white"
                            : "bg-surface-subtle text-primary"
                        )}
                      >
                        {item.icon}
                      </span>
                      <div>
                        <p className="text-sm font-bold text-ink">{item.label}</p>
                        <p className="text-[11px] text-muted">{item.hint}</p>
                      </div>
                    </div>
                    <span
                      className={clsx(
                        "h-5 w-5 rounded-full border-2 flex items-center justify-center",
                        active ? "border-primary" : "border-muted/40"
                      )}
                    >
                      {active && <span className="h-2.5 w-2.5 rounded-full bg-primary" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </Card>

          <div className="flex items-center justify-center gap-1.5 text-xs text-muted">
            <ShieldCheck className="h-4 w-4 text-success" />
            <span>Simulated Smart APSRTC Checkout · Safe & Instant</span>
          </div>
        </div>

        <div className="sticky bottom-0 border-t border-line bg-surface p-4 shadow-sheet">
          <Button
            size="lg"
            fullWidth
            loading={payMutation.isPending}
            onClick={() => payMutation.mutate(method)}
          >
            {payMutation.isPending
              ? t("payment.processing")
              : t("payment.payNow", { amount: totalFare })}
          </Button>
        </div>
      </PageTransition>
    </PassengerLayout>
  );
}
