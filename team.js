export function team(full = false) {
  const roles = [
    {
      "role": "Station operations",
      "bio": "We compare each proposed detour with station opening hours and the times staff can unlock a gate.",
      "photo": "portraits/station-operations.webp"
    },
    {
      "role": "Access research",
      "bio": "We follow the journey from pavement to platform, including the stretches between lifts that a schematic can miss.",
      "photo": "portraits/access-research.webp"
    },
    {
      "role": "Passenger information",
      "bio": "We test whether a passenger arriving at a closed entrance can follow the directions without knowing the station.",
      "photo": "portraits/passenger-information.webp"
    },
    {
      "role": "Network modelling",
      "bio": "We connect changes in lift service to every route that depends on that lift, including transfers between lines.",
      "photo": "portraits/network-modelling.webp"
    }
  ]
  const heading = full ? 'h1' : 'h2'
  const subheading = full ? 'h2' : 'h3'
  return `<section class="people-study ${full ? 'people-page' : 'people-preview'}" aria-label="StationAccord team">
    <div class="people-wrap">
      <div class="people-heading">
        <p class="people-label">StationAccord team</p>
        <${heading}>A route for every passenger</${heading}>
      </div>
      <div class="people-row">
        ${roles.map(({role, bio, photo}) => `
          <article>
            <div class="people-photo"><img src="${photo}" alt="" width="502" height="502" loading="lazy" decoding="async"></div>
            <div class="people-text">
              <${subheading}>${role}</${subheading}>
              ${full ? `<p>${bio}</p>` : ''}
            </div>
          </article>`).join('')}
      </div>
      <div class="people-tail">
        <small>Illustrative portraits</small>
        <a href="${full ? '#about' : '#team'}">${full ? 'About StationAccord' : 'Explore the team'} <span aria-hidden="true">→</span></a>
      </div>
    </div>
  </section>`
}
