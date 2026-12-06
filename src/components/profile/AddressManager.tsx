"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FiMapPin, FiPlus, FiTrash2 } from "react-icons/fi";
import toast from "react-hot-toast";
import { addAddressAction, removeAddressAction } from "@/actions/address.actions";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { Field, Spinner } from "@/components/ui/Common";
import { addressSchema, type AddressInput } from "@/lib/schemas";
import type { Address } from "@/types";

function AddressForm({ onDone }: { onDone: () => void }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AddressInput>({ resolver: zodResolver(addressSchema), defaultValues: { name: "", details: "", phone: "", city: "" } });

  const onSubmit = async (values: AddressInput) => {
    // revalidatePath("/profile") inside the action re-renders the list from the server.
    const result = await addAddressAction(values);
    if (!result.ok) {
      toast.error(result.message);
      return;
    }
    toast.success(result.message ?? "Address added");
    onDone();
  };

  const inputClass = (hasError: boolean) => `input ${hasError ? "input-error" : ""}`;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-4 rounded-xl border border-gray-200 p-5 sm:grid-cols-2">
      <Field label="Name" htmlFor="addr-name" error={errors.name?.message}>
        <input id="addr-name" {...register("name")} className={inputClass(!!errors.name)} placeholder="Home, Work..." />
      </Field>
      <Field label="City" htmlFor="addr-city" error={errors.city?.message}>
        <input id="addr-city" {...register("city")} className={inputClass(!!errors.city)} placeholder="Cairo" />
      </Field>
      <div className="sm:col-span-2">
        <Field label="Details" htmlFor="addr-details" error={errors.details?.message}>
          <input id="addr-details" {...register("details")} className={inputClass(!!errors.details)} placeholder="Street, building, apartment" />
        </Field>
      </div>
      <Field label="Phone" htmlFor="addr-phone" error={errors.phone?.message}>
        <input id="addr-phone" type="tel" {...register("phone")} className={inputClass(!!errors.phone)} placeholder="01012345678" />
      </Field>
      <div className="flex items-end gap-2">
        <button type="submit" className="btn-primary" disabled={isSubmitting}>
          {isSubmitting && <Spinner className="h-4 w-4" />} Save address
        </button>
        <button type="button" className="btn-ghost" onClick={onDone}>Cancel</button>
      </div>
    </form>
  );
}

export default function AddressManager({ addresses }: { addresses: Address[] }) {
  const [adding, setAdding] = useState(false);
  const [toDelete, setToDelete] = useState<Address | null>(null);
  const [isPending, startTransition] = useTransition();

  const confirmDelete = () =>
    startTransition(async () => {
      if (!toDelete) return;
      const result = await removeAddressAction(toDelete._id);
      if (result.ok) toast.success(result.message ?? "Removed");
      else toast.error(result.message);
      setToDelete(null);
    });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900">My addresses</h2>
        {!adding && (
          <button type="button" className="btn-primary" onClick={() => setAdding(true)}>
            <FiPlus /> Add address
          </button>
        )}
      </div>

      {adding && <AddressForm onDone={() => setAdding(false)} />}

      {addresses.length === 0 && !adding && <p className="text-gray-500">You have no saved addresses yet.</p>}

      <ul className="grid gap-4 sm:grid-cols-2">
        {addresses.map((a) => (
          <li key={a._id} className="flex gap-3 rounded-xl border border-gray-200 p-4">
            <FiMapPin className="mt-1 shrink-0 text-green-600" />
            <div className="flex-1 text-sm">
              <p className="font-semibold text-gray-900">{a.name}</p>
              <p className="text-gray-600">{a.details}, {a.city}</p>
              <p className="text-gray-500">{a.phone}</p>
            </div>
            <button type="button" onClick={() => setToDelete(a)} className="h-fit rounded-lg p-2 text-red-500 hover:bg-red-50" aria-label={`Delete ${a.name}`}>
              <FiTrash2 />
            </button>
          </li>
        ))}
      </ul>

      <ConfirmDialog
        open={!!toDelete}
        title="Delete address?"
        message={`"${toDelete?.name}" will be removed from your account.`}
        confirmLabel="Delete"
        loading={isPending}
        onConfirm={confirmDelete}
        onClose={() => setToDelete(null)}
      />
    </div>
  );
}
