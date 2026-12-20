import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { User, Phone, ShieldCheck, MapPin } from "lucide-react";
import { PassengerLayout } from "./PassengerLayout";
import { BookingStepper } from "./SeatSelectionPage";
import { Button, Card, Header, Input, PageTransition } from "../../shared/ui";
import { useAppStore } from "../../store/useAppStore";
import { PassengerDetail } from "../../shared/types";
import { useTranslation } from "../../i18n";

export function PassengersPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const buses = useAppStore((s) => s.buses);
  const selectedBusId = useAppStore((s) => s.selectedBusId);
  const selectedSeats = useAppStore((s) => s.selectedSeats);
  const search = useAppStore((s) => s.search);
  const storedPassengers = useAppStore((s) => s.passengerDetails);
  const setPassengerDetails = useAppStore((s) => s.setPassengerDetails);

  const bus = buses.find((b) => b.id === selectedBusId) ?? buses[0];

  const [forms, setForms] = useState<PassengerDetail[]>(() =>
    selectedSeats.map((seatNum, idx) => {
      const existing = storedPassengers.find((p) => p.seatNumber === seatNum);
      const seatObj = bus?.seats.find((s) => s.number === seatNum);
      return (
        existing ?? {
          seatNumber: seatNum,
          name: idx === 0 ? "Ravi Kumar" : "",
          age: idx === 0 ? "26" : "",
          gender: seatObj?.status === "ladies" ? "Female" : "Male",
          mobile: idx === 0 ? "9876543210" : "",
        }
      );
    })
  );

  const [errors, setErrors] = useState<Record<number, Record<string, string>>>({});

  useEffect(() => {
    if (selectedSeats.length === 0) {
      navigate("/buses", { replace: true });
    }
  }, [selectedSeats.length, navigate]);

  const updateField = (
    idx: number,
    field: keyof PassengerDetail,
    value: string
  ) => {
    setForms((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item))
    );
    setErrors((prev) => ({
      ...prev,
      [idx]: { ...(prev[idx] ?? {}), [field]: "" },
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<number, Record<string, string>> = {};
    let valid = true;

    forms.forEach((f, idx) => {
      const rowErr: Record<string, string> = {};
      if (!f.name.trim() || f.name.trim().length < 2) {
        rowErr.name = "Enter passenger full name";
        valid = false;
      }
      const ageNum = Number(f.age);
      if (!f.age || Number.isNaN(ageNum) || ageNum < 1 || ageNum > 105) {
        rowErr.age = "Valid age (1–105)";
        valid = false;
      }
      if (!/^[6-9]\d{9}$/.test(f.mobile.trim())) {
        rowErr.mobile = "Enter 10-digit mobile number";
        valid = false;
      }
      const seatObj = bus?.seats.find((s) => s.number === f.seatNumber);
      if (seatObj?.status === "ladies" && f.gender !== "Female") {
        rowErr.gender = "Ladies seat is reserved for Female passengers";
        valid = false;
      }
      if (Object.keys(rowErr).length > 0) {
        nextErrors[idx] = rowErr;
      }
    });

    setErrors(nextErrors);
    if (!valid) return;

    setPassengerDetails(forms);
    navigate("/book/payment");
  };

  return (
    <PassengerLayout hideBottomNav>
      <PageTransition className="flex flex-1 flex-col bg-app">
        <Header
          title={t("passengers.title")}
          subtitle={`${bus.name} · ${search.from} → ${search.to}`}
          bottomSlot={<BookingStepper activeStep={2} />}
        />

        <form onSubmit={handleSubmit} className="flex-1 space-y-3.5 px-4 py-4">
          <div className="flex items-center justify-between gap-2 rounded-[14px] border border-primary/20 bg-primary-soft/60 px-3.5 py-2.5 text-xs font-semibold text-primary">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              {t("passengers.subtitle")}
            </span>
          </div>

          <div className="flex items-center gap-2 rounded-[14px] border border-line bg-surface px-3.5 py-2.5 text-xs">
            <MapPin className="h-4 w-4 text-primary" />
            <span className="text-muted">Boarding:</span>
            <span className="font-bold text-ink">{search.boardingStop}</span>
          </div>

          {forms.map((passenger, idx) => {
            const seatObj = bus?.seats.find((s) => s.number === passenger.seatNumber);
            const rowErr = errors[idx] ?? {};

            return (
              <Card key={passenger.seatNumber} className="space-y-3">
                <div className="flex items-center justify-between border-b border-line/70 pb-2">
                  <span className="text-sm font-bold text-ink">
                    Passenger {idx + 1} · Seat {passenger.seatNumber}
                  </span>
                  {seatObj?.status === "ladies" && (
                    <span className="rounded-pill bg-ladies px-2.5 py-0.5 text-[10px] font-bold text-ladies-text border border-ladies-border/40">
                      Ladies Seat
                    </span>
                  )}
                </div>

                <Input
                  label={t("passengers.name")}
                  value={passenger.name}
                  onChange={(e) => updateField(idx, "name", e.target.value)}
                  leftIcon={<User className="h-4 w-4" />}
                  placeholder="Enter full name"
                  error={rowErr.name}
                />

                <div className="grid grid-cols-2 gap-2.5">
                  <Input
                    label={t("passengers.age")}
                    type="number"
                    min={1}
                    max={105}
                    value={passenger.age}
                    onChange={(e) => updateField(idx, "age", e.target.value)}
                    placeholder="26"
                    error={rowErr.age}
                  />

                  <div className="space-y-1.5">
                    <label
                      htmlFor={`gender-${idx}`}
                      className="block text-xs font-semibold uppercase tracking-wide text-muted"
                    >
                      {t("passengers.gender")}
                    </label>
                    <select
                      id={`gender-${idx}`}
                      value={passenger.gender}
                      onChange={(e) =>
                        updateField(
                          idx,
                          "gender",
                          e.target.value as PassengerDetail["gender"]
                        )
                      }
                      className="min-h-[46px] w-full rounded-[14px] border border-line bg-surface px-3 text-sm font-medium text-ink focus:border-primary focus:outline-none"
                    >
                      <option value="Male">{t("passengers.male")}</option>
                      <option value="Female">{t("passengers.female")}</option>
                      <option value="Other">{t("passengers.other")}</option>
                    </select>
                    {rowErr.gender && (
                      <p className="text-xs font-medium text-danger">{rowErr.gender}</p>
                    )}
                  </div>
                </div>

                <Input
                  label={t("passengers.mobile")}
                  type="tel"
                  maxLength={10}
                  value={passenger.mobile}
                  onChange={(e) =>
                    updateField(idx, "mobile", e.target.value.replace(/\D/g, ""))
                  }
                  leftIcon={<Phone className="h-4 w-4" />}
                  placeholder="9876543210"
                  error={rowErr.mobile}
                />
              </Card>
            );
          })}

          <div className="pt-2 pb-4">
            <Button type="submit" size="lg" fullWidth>
              {t("passengers.continuePayment")}
            </Button>
          </div>
        </form>
      </PageTransition>
    </PassengerLayout>
  );
}
