/**
 * @param {{
 *   settings: Record<string, any>;
 * }}
 */
export function RichTextSection({settings}) {
  if (!settings.heading && !settings.body) return null;

  return (
    <section
      className={`custom-rich-text custom-rich-text-${settings.contentWidth || 'medium'} custom-align-${settings.alignment || 'left'}`}
      style={{
        backgroundColor: settings.backgroundColor || '#ffffff',
        color: settings.textColor || '#111111',
      }}
    >
      {settings.heading ? <h2>{settings.heading}</h2> : null}
      {settings.body ? <p>{settings.body}</p> : null}
    </section>
  );
}
