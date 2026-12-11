export const metadata = {
  title: 'About',
  description: 'Hyde & Harbor grew out of ten years of finishing Tampa Bay homes. A design studio with one promise: the room you approved, on the schedule we said.',
};

export default function AboutPage() {
  return (
    <>
      <section className="page-hero">
        <h1>A design studio that swings hammers.</h1>
        <p>
          Hyde &amp; Harbor grew out of ten years of designing and remodeling Tampa Bay homes on nights and
          weekends, one referral at a time.
        </p>
      </section>
      <section className="svc-body">
        <p>
          Most remodels go wrong in the gap between the person who drew the room and the person who built it.
          We closed that gap by being both. The designer who chooses your grout color is accountable to the
          installer who sets it, because they answer to the same name.
        </p>
        <h2>What we believe</h2>
        <p>
          Prices belong in the open — our ranges are published on every service page, and your estimate is
          confirmed in writing after a free visit. Schedules are promises, not aspirations. And licensed work
          belongs to licensed hands: our electrical and plumbing partners contract with you directly, and we
          make the whole thing feel like one project.
        </p>
        <h2>Where we work</h2>
        <p>
          The greater Tampa Bay area — South Tampa, Hyde Park, Palma Ceia, Davis Islands, Westchase,
          Carrollwood and Brandon, and across the bay in St. Petersburg, Old Northeast and Snell Isle.
        </p>
      </section>
      <section className="cta-band">
        <h2>Meet us in your favorite room.</h2>
        <p>The design session is free, and we bring the samples.</p>
        <a className="btn-link" href="/contact">Book a free design session</a>
      </section>
    </>
  );
}
