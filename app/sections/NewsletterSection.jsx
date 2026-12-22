import {useState} from 'react';

/**
 * @param {{
 *   settings: Record<string, any>;
 * }}
 */
export function NewsletterSection({settings}) {
  const [submitted, setSubmitted] = useState(false);

  return (
    <section
      className={`custom-newsletter custom-align-${settings.alignment || 'center'}`}
    >
      {settings.heading ? <h2>{settings.heading}</h2> : null}
      {settings.text ? <p>{settings.text}</p> : null}
      {submitted ? (
        <p>Thanks for subscribing.</p>
      ) : (
        <form
          className="custom-newsletter-form"
          onSubmit={(event) => {
            event.preventDefault();
            setSubmitted(true);
          }}
        >
          <input type="email" name="email" placeholder="Email" required />
          <button type="submit">{settings.buttonLabel || 'Subscribe'}</button>
        </form>
      )}
    </section>
  );
}
