import DivineScene from './DivineScene.jsx';
import { WEDDING } from '../config/wedding.js';

export default function DivineBlessing() {
  return (
    <section
      className="section blessing-section"
      aria-labelledby="blessing-heading"
    >
      <div className="blessing-backdrop" aria-hidden="true">
        <img
          src={WEDDING.assets.kailashBg}
          alt="Mount Kailash under celestial moonlight"
          className="blessing-kailash-img parallax-kailash"
        />
        <div className="blessing-mist-drift" />
        <div className="blessing-scrim" />
      </div>

      <DivineScene variant="blessing" />

      <div className="container blessing-container">
        <div className="blessing-card glass-panel reveal-up">
          <div className="blessing-emblem" aria-hidden="true">
            <img
              src={WEDDING.assets.shivaParvatiTogether}
              alt="Shiva and Parvati on Mount Kailash"
              className="blessing-thumb"
            />
          </div>

          <p className="eyebrow">DIVINE BLESSING · SHIVA &amp; SHAKTI</p>
          <h2 id="blessing-heading" className="blessing-heading">
            {WEDDING.blessing.divineHeading}
          </h2>
          <p className="blessing-body">{WEDDING.blessing.divineBody}</p>
          <p className="blessing-deity">
            Blessed by {WEDDING.blessing.deity}
          </p>
        </div>
      </div>
    </section>
  );
}
