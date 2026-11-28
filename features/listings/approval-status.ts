/** Status a newly published listing gets for the current setting. */
export function initialListingStatus(
  requireApproval: boolean
): "pending" | "active" {
  return requireApproval ? "pending" : "active";
}
