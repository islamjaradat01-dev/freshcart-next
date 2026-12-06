import Link from "next/link";
import { FiShoppingCart } from "react-icons/fi";

export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2 text-2xl font-extrabold tracking-tight" aria-label="FreshCart home">
      <span className="grid h-9 w-9 place-items-center rounded-lg bg-green-600 text-white">
        <FiShoppingCart className="h-5 w-5" />
      </span>
      <span className={light ? "text-white" : "text-gray-900"}>
        Fresh<span className="text-green-600">Cart</span>
      </span>
    </Link>
  );
}
