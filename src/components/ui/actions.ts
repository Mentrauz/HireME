export type ActionVariant = "primary" | "secondary" | "quiet";

/** Shared visual treatment for actions. Add layout, size, and shape at the call site. */
export function actionClass(variant: ActionVariant): string {
  return `action action-${variant}`;
}
