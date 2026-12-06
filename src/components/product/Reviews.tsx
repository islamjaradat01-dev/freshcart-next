"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FaStar } from "react-icons/fa";
import { FiEdit2, FiTrash2 } from "react-icons/fi";
import toast from "react-hot-toast";
import RatingStars from "@/components/ui/RatingStars";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { Spinner } from "@/components/ui/Common";
import { addReviewAction, deleteReviewAction, updateReviewAction } from "@/actions/review.actions";
import { reviewSchema, type ReviewInput } from "@/lib/schemas";
import { formatDate } from "@/lib/utils";
import type { Review } from "@/types";

interface Props {
  productId: string;
  reviews: Review[];
  currentUserId?: string;
}

function StarPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1 text-2xl" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          onMouseEnter={() => setHover(star)}
          className={(hover || value) >= star ? "text-amber-400" : "text-gray-300"}
          aria-label={`${star} star${star > 1 ? "s" : ""}`}
        >
          <FaStar />
        </button>
      ))}
    </div>
  );
}

function ReviewForm({
  productId,
  editing,
  onDone,
}: {
  productId: string;
  editing?: Review;
  onDone: () => void;
}) {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ReviewInput>({
    resolver: zodResolver(reviewSchema),
    defaultValues: { rating: editing?.rating ?? 0, review: editing?.review ?? "" },
  });

  const onSubmit = async (values: ReviewInput) => {
    // Server Action -> revalidatePath(`/products/${id}`) so the list below refreshes from the server.
    const result = editing
      ? await updateReviewAction(editing._id, productId, values)
      : await addReviewAction(productId, values);
    if (!result.ok) {
      toast.error(result.message);
      return;
    }
    toast.success(result.message ?? "Saved");
    reset({ rating: 0, review: "" });
    onDone();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="card space-y-4 p-5">
      <h3 className="font-semibold text-gray-900">{editing ? "Edit your review" : "Write a review"}</h3>
      <div>
        <StarPicker value={watch("rating")} onChange={(v) => setValue("rating", v, { shouldValidate: true })} />
        {errors.rating && <p className="field-error">{errors.rating.message}</p>}
      </div>
      <div>
        <textarea {...register("review")} rows={4} className={`input ${errors.review ? "input-error" : ""}`} placeholder="What did you like or dislike?" aria-label="Your review" />
        {errors.review && <p className="field-error">{errors.review.message}</p>}
      </div>
      <div className="flex gap-2">
        <button type="submit" className="btn-primary" disabled={isSubmitting}>
          {isSubmitting && <Spinner className="h-4 w-4" />} {editing ? "Save changes" : "Submit review"}
        </button>
        {editing && <button type="button" className="btn-ghost" onClick={onDone}>Cancel</button>}
      </div>
    </form>
  );
}

export default function Reviews({ productId, reviews, currentUserId }: Props) {
  const pathname = usePathname();
  const [editing, setEditing] = useState<Review | undefined>();
  const [deleting, setDeleting] = useState<Review | undefined>();
  const [isPending, startTransition] = useTransition();

  const confirmDelete = () =>
    startTransition(async () => {
      if (!deleting) return;
      const result = await deleteReviewAction(deleting._id, productId);
      if (result.ok) toast.success(result.message ?? "Deleted");
      else toast.error(result.message);
      setDeleting(undefined);
    });

  const average = reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0;

  return (
    <section id="reviews" className="grid gap-8 lg:grid-cols-[1fr_1.4fr]">
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-gray-900">Customer reviews</h2>
        <div className="flex items-center gap-3">
          <span className="text-4xl font-extrabold">{average.toFixed(1)}</span>
          <div>
            <RatingStars value={average} />
            <p className="text-sm text-gray-500">{reviews.length} reviews</p>
          </div>
        </div>
        {currentUserId ? (
          <ReviewForm key={editing?._id ?? "new"} productId={productId} editing={editing} onDone={() => setEditing(undefined)} />
        ) : (
          <p className="card p-5 text-sm text-gray-600">
            <Link href={`/login?callbackUrl=${encodeURIComponent(pathname)}`} className="font-semibold text-green-700 hover:underline">Log in</Link> to write a review.
          </p>
        )}
      </div>

      <div className="space-y-4">
        {reviews.length === 0 && <p className="text-gray-500">No reviews yet. Be the first to review this product!</p>}
        {reviews.map((review) => (
          <article key={review._id} className="card p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-green-100 font-bold text-green-700">
                  {review.user?.name?.[0]?.toUpperCase() ?? "U"}
                </span>
                <div>
                  <p className="font-semibold text-gray-900">{review.user?.name}</p>
                  <p className="text-xs text-gray-500">{formatDate(review.createdAt)}</p>
                </div>
              </div>
              {review.user?._id === currentUserId && (
                <div className="flex gap-1">
                  <button type="button" onClick={() => setEditing(review)} className="rounded p-2 text-gray-500 hover:bg-gray-100" aria-label="Edit review"><FiEdit2 /></button>
                  <button type="button" onClick={() => setDeleting(review)} className="rounded p-2 text-red-500 hover:bg-red-50" aria-label="Delete review"><FiTrash2 /></button>
                </div>
              )}
            </div>
            <div className="mt-3"><RatingStars value={review.rating} /></div>
            <p className="mt-2 text-gray-700">{review.review}</p>
          </article>
        ))}
      </div>

      <ConfirmDialog
        open={!!deleting}
        title="Delete review?"
        message="This review will be removed permanently."
        confirmLabel="Delete"
        loading={isPending}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(undefined)}
      />
    </section>
  );
}
