export default function AuthHeading({ title, subtitle, step }: { title: string; subtitle?: string; step?: number }) {
  return (
    <div className="mb-8">
      {step && (
        <div className="mb-5 flex items-center gap-2" aria-label={`Step ${step} of 3`}>
          {[1, 2, 3].map((s) => (
            <span key={s} className={`h-1.5 flex-1 rounded-full ${s <= step ? "bg-green-600" : "bg-gray-200"}`} />
          ))}
        </div>
      )}
      <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">{title}</h1>
      {subtitle && <p className="mt-2 text-gray-500">{subtitle}</p>}
    </div>
  );
}
