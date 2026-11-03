/** Lets an Email button preselect a team member in the on-page rating form. */
export const PICK_EVENT = "scarab:pick-staff";

export function pickRecipient(staffId: string) {
  window.dispatchEvent(new CustomEvent<string>(PICK_EVENT, { detail: staffId }));
  document.getElementById("feedback-heading")?.scrollIntoView({ behavior: "smooth" });
}

/** Adds an id once, keeping the existing selection. */
export function addRecipient(ids: string[], id: string): string[] {
  return ids.includes(id) ? ids : [...ids, id];
}
