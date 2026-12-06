import { FaRegStar, FaStar, FaStarHalfAlt } from "react-icons/fa";

export default function RatingStars({ value, count, size = "text-sm" }: { value: number; count?: number; size?: string }) {
  return (
    <div className={`flex items-center gap-1 ${size}`}>
      <div className="flex text-amber-400" aria-label={`Rated ${value} out of 5`}>
        {[1, 2, 3, 4, 5].map((i) =>
          value >= i ? <FaStar key={i} /> : value >= i - 0.5 ? <FaStarHalfAlt key={i} /> : <FaRegStar key={i} />
        )}
      </div>
      <span className="text-xs text-gray-500">
        {value?.toFixed(1)}
        {count !== undefined && ` (${count})`}
      </span>
    </div>
  );
}
