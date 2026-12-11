import LeadForm from './LeadForm';

export const metadata = {
  title: 'Contact',
  description: 'Book a free design session with Hyde & Harbor — ninety minutes in your home, samples in hand, an honest estimate in writing.',
};

export default function ContactPage() {
  return (
    <>
      <section className="page-hero">
        <h1>Start with a free design session.</h1>
        <p>
          Ninety minutes in your home with a designer: measurements, real samples, and an honest range before
          we leave. No obligation — and if you later want drawings and renderings, that design fee is credited
          in full toward your project.
        </p>
      </section>
      <div className="contact-grid">
        <LeadForm />
        <div>
          <h2 style={{ fontSize: 22, marginBottom: 10 }}>Prefer to write first?</h2>
          <p style={{ color: 'var(--ink2)', lineHeight: 1.65 }}>
            Email <a href="mailto:hello@hydeandharbor.com">hello@hydeandharbor.com</a> with a few phone photos
            of the space and anything you have saved — a Pinterest board, a tile you loved somewhere. We reply
            within one business day.
          </p>
          <h2 style={{ fontSize: 22, margin: '26px 0 10px' }}>Where we work</h2>
          <p style={{ color: 'var(--ink2)', lineHeight: 1.65 }}>
            <strong>Major cities:</strong> Tampa, St. Petersburg, Clearwater, Lakeland, Bradenton and Sarasota.
          </p>
          <p style={{ color: 'var(--ink2)', lineHeight: 1.65 }}>
            <strong>Pinellas suburbs &amp; beaches:</strong> Largo, Pinellas Park, Dunedin, Tarpon Springs,
            Safety Harbor, Seminole, Oldsmar, Madeira Beach, Pass-a-Grille, Treasure Island and Indian Rocks Beach.
          </p>
          <p style={{ color: 'var(--ink2)', lineHeight: 1.65 }}>
            <strong>Hillsborough suburbs:</strong> Brandon, Riverview, Plant City, Temple Terrace, Wesley Chapel,
            Valrico, Apollo Beach, Greater Carrollwood and Lutz.
          </p>
          <p style={{ color: 'var(--ink2)', lineHeight: 1.65 }}>
            <strong>Pasco communities:</strong> New Port Richey, Zephyrhills, Land O&apos; Lakes, Dade City,
            Hudson and Spring Hill.
          </p>
          <p style={{ color: 'var(--ink2)', lineHeight: 1.65 }}>
            <strong>Gulf islands:</strong> Anna Maria Island (Anna Maria, Holmes Beach, Bradenton Beach) and
            Longboat Key.
          </p>
          <p className="form-note">
            Electrical, plumbing and permitted work are completed by our licensed partners, who contract with
            you directly; we coordinate the schedule so it feels like one project.
          </p>
        </div>
      </div>
    </>
  );
}
