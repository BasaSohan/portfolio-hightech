import { profile } from "@/data/content";

const items = [
  "Open to opportunities",
  ...profile.roles,
  "Hyderabad, India",
  "B.Tech CSE @ KMIT",
];

/**
 * Editorial ticker between the hero and the first section. Purely decorative:
 * the same facts sit in the hero badge, roles and profile card.
 */
export function Marquee() {
  const group = (key: string) => (
    <div className="marquee-group" key={key}>
      {[0, 1].map((pass) =>
        items.map((item, i) => (
          <span className="marquee-item" key={`${key}-${pass}-${i}`}>
            <span className="marquee-star" aria-hidden="true">
              ✦
            </span>
            {item}
          </span>
        )),
      )}
    </div>
  );

  return (
    <div className="marquee-band" aria-hidden="true">
      <div className="marquee-track">
        {group("a")}
        {group("b")}
      </div>
      <div className="marquee-track marquee-track--reverse">
        {group("c")}
        {group("d")}
      </div>
    </div>
  );
}
