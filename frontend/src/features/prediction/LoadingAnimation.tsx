export function LoadingAnimation() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] px-6">
      <div className="text-center">
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-4 h-4 bg-orange-brand rounded-sm animate-pulse" style={{ animationDelay: "0ms", animationDuration: "600ms" }} />
          <div className="w-4 h-4 bg-orange-brand rounded-sm animate-pulse" style={{ animationDelay: "150ms", animationDuration: "600ms" }} />
          <div className="w-4 h-4 bg-orange-brand rounded-sm animate-pulse" style={{ animationDelay: "300ms", animationDuration: "600ms" }} />
          <div className="w-4 h-4 bg-orange-brand rounded-sm animate-pulse" style={{ animationDelay: "450ms", animationDuration: "600ms" }} />
        </div>
        <p className="text-base text-white-text font-medium">
          AI is analyzing property data...
        </p>
        <p className="text-xs text-gray-text mt-2">
          Please wait while we process your request
        </p>
      </div>
    </div>
  );
}