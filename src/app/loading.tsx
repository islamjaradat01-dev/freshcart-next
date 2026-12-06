// Shown automatically (React Suspense) while a Server Component page is fetching its data.
export default function Loading() {
  return (
    <div className="container-x grid min-h-[50vh] place-items-center">
      <div className="flex flex-col items-center gap-3 text-green-600">
        <span className="h-12 w-12 animate-spin rounded-full border-4 border-green-200 border-t-green-600" />
        <p className="text-sm text-gray-500">Loading...</p>
      </div>
    </div>
  );
}
