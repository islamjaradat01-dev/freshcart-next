import { FiCreditCard, FiHeadphones, FiRefreshCw, FiTruck } from "react-icons/fi";

const FEATURES = [
  { icon: FiTruck, title: "Free delivery", text: "On orders over 500 EGP" },
  { icon: FiCreditCard, title: "Secure payment", text: "Card or cash on delivery" },
  { icon: FiRefreshCw, title: "Easy returns", text: "14 days return policy" },
  { icon: FiHeadphones, title: "24/7 support", text: "We are here to help" },
];

export default function FeaturesStrip() {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {FEATURES.map(({ icon: Icon, title, text }) => (
        <div key={title} className="card flex items-center gap-3 p-4">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-green-50 text-xl text-green-600">
            <Icon />
          </span>
          <div>
            <p className="text-sm font-semibold text-gray-900">{title}</p>
            <p className="text-xs text-gray-500">{text}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
