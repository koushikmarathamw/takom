import type { ApplicationWithDetails } from "@/lib/types/database"

interface PropertyDetailsSectionProps {
  propertyDetails: ApplicationWithDetails["property_details"]
}

export default function PropertyDetailsSection({ propertyDetails }: PropertyDetailsSectionProps) {
  if (!propertyDetails) {
    return (
      <div className="bg-card text-card-foreground rounded-lg border border-border p-6">
        <h2 className="text-xl font-semibold mb-4">Property Details</h2>
        <p className="text-muted-foreground text-center py-4">Property details not provided</p>
      </div>
    )
  }

  const formatValue = (value: number | string | null | undefined, suffix: string = "") => {
    if (value === null || value === undefined) return "Not provided"
    return `${value}${suffix}`
  }

  return (
    <div className="bg-card text-card-foreground rounded-lg border border-border p-6">
      <h2 className="text-xl font-semibold mb-4">Property Details</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <div>
          <p className="text-sm text-muted-foreground">Size</p>
          <p className="font-medium">{formatValue(propertyDetails.size, " sq ft")}</p>
        </div>
        <div>
          <p className="text-sm text-muted-foreground">Floors</p>
          <p className="font-medium">{formatValue(propertyDetails.floors)}</p>
        </div>
        <div>
          <p className="text-sm text-muted-foreground">Ownership Type</p>
          <p className="font-medium capitalize">{formatValue(propertyDetails.ownership_type)}</p>
        </div>
        <div>
          <p className="text-sm text-muted-foreground">Bedrooms</p>
          <p className="font-medium">{formatValue(propertyDetails.bedrooms)}</p>
        </div>
        <div>
          <p className="text-sm text-muted-foreground">Bathrooms</p>
          <p className="font-medium">{formatValue(propertyDetails.bathrooms)}</p>
        </div>
        <div>
          <p className="text-sm text-muted-foreground">Expected Capacity</p>
          <p className="font-medium">{formatValue(propertyDetails.expected_capacity, " guests")}</p>
        </div>
      </div>

      {propertyDetails.location_address && (
        <div className="mb-6">
          <p className="text-sm text-muted-foreground mb-1">Location Address</p>
          <p className="font-medium">{propertyDetails.location_address}</p>
        </div>
      )}

      {propertyDetails.latitude && propertyDetails.longitude && (
        <div className="mb-6">
          <p className="text-sm text-muted-foreground mb-1">Coordinates</p>
          <p className="font-medium font-mono text-sm">
            {propertyDetails.latitude}, {propertyDetails.longitude}
          </p>
        </div>
      )}

      {/* Amenities Section */}
      <div>
        <p className="text-sm text-muted-foreground mb-2">Amenities</p>
        {propertyDetails.amenities && propertyDetails.amenities.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {propertyDetails.amenities.map((amenity, index) => (
              <span
                key={index}
                className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary/10 text-primary border border-primary/20"
              >
                {amenity}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground">No amenities listed</p>
        )}
      </div>
    </div>
  )
}
