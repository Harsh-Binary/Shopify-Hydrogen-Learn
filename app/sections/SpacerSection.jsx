/**
 * @param {{
 *   settings: Record<string, any>;
 * }}
 */
export function SpacerSection({settings}) {
  return (
    <div
      className="custom-spacer"
      style={{height: `${Number(settings.height) || 40}px`}}
      aria-hidden="true"
    />
  );
}
