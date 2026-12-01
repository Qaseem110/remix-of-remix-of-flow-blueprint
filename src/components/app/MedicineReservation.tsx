import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useSession, useStore, useActiveMember, memberOf, saveCareItem, useCareItems, type Medicine } from "@/lib/store";
import { toast } from "sonner";

export function MedicineReservation({ medicine }: { medicine: Medicine }) {
  const user = useSession();
  const member = useActiveMember();
  const state = useStore((s) => s);
  const items = useCareItems();
  const [rx, setRx] = useState("none");
  const [quantity, setQuantity] = useState("");
  const [busy, setBusy] = useState(false);
  const reserved = items.some((item) => item.ownerId === user?.id && item.kind === "reservation" && item.data.medicineId === medicine.id && String(item.data.memberId ?? "") === (member ?? "") && !["Cancelled", "Archived", "Unavailable", "Collected"].includes(String(item.data.status)));
  const prescriptions = state.consultations.filter((consultation) => consultation.patientId === user?.id && consultation.prescription.length && memberOf(state.appointments.find((appointment) => appointment.id === consultation.appointmentId)) === member);

  if (!user) return <Button size="sm" variant="outline" asChild><Link to="/login">Sign in to reserve</Link></Button>;
  if (user.role !== "patient") return <Button size="sm" variant="outline" disabled>Patient account required</Button>;

  return (
    <div className="max-w-xs space-y-2">
      {!reserved && <>
        <Label htmlFor={`quantity-${medicine.id}`}>Quantity required *</Label>
        <Input id={`quantity-${medicine.id}`} type="number" min="1" max={medicine.quantity} step="1" required value={quantity} onChange={(event) => setQuantity(event.target.value)} />
      </>}
      {!reserved && medicine.prescriptionRequired && (
        <Select value={rx} onValueChange={setRx}>
          <SelectTrigger aria-label={`Prescription for ${medicine.name}`}><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="none">Select prescription</SelectItem>
            {prescriptions.map((consultation) => <SelectItem key={consultation.appointmentId} value={consultation.appointmentId}>{state.users.find((user) => user.id === consultation.doctorId)?.name} · {consultation.completedAt?.slice(0, 10) ?? consultation.diagnosis}</SelectItem>)}
          </SelectContent>
        </Select>
      )}
      <Button
        size="sm"
        variant="outline"
        disabled={reserved || busy || !Number.isInteger(Number(quantity)) || Number(quantity) < 1 || (medicine.quantity !== undefined && Number(quantity) > medicine.quantity) || (medicine.prescriptionRequired && rx === "none")}
        onClick={async () => {
          setBusy(true);
          try {
            await saveCareItem("reservation", {
              title: medicine.name,
              details: `${medicine.strength} · ${medicine.prescriptionRequired ? "Prescription must be verified before pickup" : "Pickup subject to pharmacy confirmation"}`,
              medicineId: medicine.id,
              appointmentId: rx === "none" ? "" : rx,
              prescriptionRequired: medicine.prescriptionRequired ?? false,
              quantity: Number(quantity),
              status: "Requested",
              memberId: member ?? "",
              memberName: member ? state.patients.find((patient) => patient.userId === user.id)?.members?.find((person) => person.id === member)?.name ?? "Patient" : user.name,
            }, medicine.pharmacyId);
            toast.success("Medicine reserved");
          } catch (error) {
            toast.error((error as Error).message);
          } finally {
            setBusy(false);
          }
        }}
      >
        {reserved ? "Reserved" : busy ? "Reserving…" : "Reserve medicine"}
      </Button>
    </div>
  );
}
