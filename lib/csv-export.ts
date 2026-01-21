export function exportToCSV<T>(data: T[], filename: string, headers?: string[]) {
  if (data.length === 0) {
    console.warn("No data to export")
    return
  }

  // Get keys from first object if headers not provided
  const keys = headers || Object.keys(data[0] as Record<string, unknown>)

  // Create CSV content
  const csvContent = [
    keys.join(","),
    ...data.map((row) =>
      keys
        .map((key) => {
          const value = (row as Record<string, unknown>)[key]
          // Handle special characters and quotes
          if (typeof value === "string" && (value.includes(",") || value.includes('"'))) {
            return `"${value.replace(/"/g, '""')}"`
          }
          return value ?? ""
        })
        .join(","),
    ),
  ].join("\n")

  // Create blob and download
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
  const link = document.createElement("a")
  const url = URL.createObjectURL(blob)

  link.setAttribute("href", url)
  link.setAttribute("download", `${filename}-${new Date().toISOString().split("T")[0]}.csv`)
  link.style.visibility = "hidden"

  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}
