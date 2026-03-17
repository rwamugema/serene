export function ProductCardSkeleton() {
  return (
    <div className="card-dark p-0 rounded-lg overflow-hidden flex flex-col h-full animate-pulse">
      {/* Image area */}
      <div className="h-48 bg-gray-200 shrink-0 relative">
        {/* Category badge */}
        <div className="absolute top-3 left-3 h-5 w-16 bg-gray-300 rounded" />
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        {/* Title */}
        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
        <div className="h-3 bg-gray-200 rounded w-1/2 mb-3" />
        {/* Description */}
        <div className="space-y-1.5 flex-1 mb-4">
          <div className="h-3 bg-gray-100 rounded w-full" />
          <div className="h-3 bg-gray-100 rounded w-5/6" />
        </div>
        {/* Price */}
        <div className="h-5 bg-gray-200 rounded w-1/3 mb-3" />
        {/* Button */}
        <div className="h-9 bg-gray-200 rounded w-full" />
      </div>
    </div>
  );
}
