// Trusted editorial content. Screenshots use [asset stem, width, height, alternative].
export const projects = [
  {
    slug: 'streamlane',
    name: 'Streamlane',
    status: 'Independent project · In development',
    description:
      'A video platform I’m building for independent creators to publish films and offer memberships.',
    problem: 'How do you sell access to a video?',
    context:
      'A viewer needs to know what a creator makes and what access costs. The front page shows a $5 demo price and explains the two ways to watch, buying one video or joining a creator for 30 days, before anyone signs in.',
    built:
      'The front page opens with a demo video and its price, which a viewer can unlock without paying or signing in. Search for creators, videos and collections sits below it, so a viewer who remembers a title can go straight to it.',
    mobile:
      'On a phone, the headline and buttons sit under the demo video. The two ways to watch stack one above the other, and the membership row keeps the 30-day access and the Join button together.',
    stack:
      'HTML, CSS and JavaScript for the interface, Supabase for the database and Vercel for hosting. Beta payments use simulated funds.',
    desktop: [
      'streamline-home-desktop',
      1440,
      3050,
      'Streamlane desktop home page: a $5 demo video, the two ways to watch with drawn covers, and an example creator page with a 30-day membership',
    ],
    phone: [
      'streamline-home-mobile',
      621,
      3723,
      'Streamlane on a phone: a $5 demo video, the two ways to watch with drawn covers, and an example creator page',
    ],
    detail: [
      'streamline-coastal-preview',
      1131,
      867,
      'An example Streamlane creator page with a banner, three videos, one priced at $5, and a 30-day membership with a Join button.',
    ],
    detailPhone: ['streamline-membership-mobile', 555, 489, 'Example creator page with a $5 video and a 30-day membership on mobile'],
    feature: 'Membership',
    caption: 'The example creator page shows the videos, a $5 price and the 30-day membership together.',
    live: 'https://streamlane-nine.vercel.app',
  },
  // {slug:'...', name:'...', status:'...', description:'...', problem:'...', context:'...',
  //  built:'...', mobile:'...', stack:'...', desktop:['...',1440,900,'...'],
  //  phone:['...',390,844,'...'], detail:['...',1200,600,'...'], detailPhone:['...',390,400,'...'],
  //  feature:'...', caption:'...', live:'https://...'},
];

function picture([file, width, height, alt], small) {
  const narrow = small
    ? `<source media="(max-width:720px)" type="image/webp" srcset="/assets/${small[0]}.webp" width="${small[1]}" height="${small[2]}">
 <source media="(max-width:720px)" srcset="/assets/${small[0]}.jpg" width="${small[1]}" height="${small[2]}">`
    : '';
  return `<picture>${narrow}<source type="image/webp" srcset="/assets/${file}.webp">
 <img src="/assets/${file}.jpg" width="${width}" height="${height}" alt="${alt}" loading="lazy" decoding="async" draggable="false"></picture>`;
}

function device(p, desktop) {
  const type = desktop ? 'macbook' : 'iphone';
  const [frame, width, height] = desktop ? ['macbook-pro-m6', 1200, 1005] : ['iphone-18-pro-max', 600, 1199];
  return `<div class="${type}-device">
 <img class="device-frame" src="/assets/${frame}-frame.webp" width="${width}" height="${height}" loading="lazy" decoding="async" alt="">
 <div class="${type}-screen">
 ${desktop ? '' : '<div class="phone-topline" aria-hidden="true"><span>9:41</span><span class="phone-battery"></span></div>'}
 <section class="${type}-streamline device-preview" tabindex="0" aria-label="Scroll ${p.name}’s ${desktop ? 'desktop' : 'mobile'} preview">
 ${picture(desktop ? p.desktop : p.phone)}</section>
 ${desktop ? '' : '<div class="phone-nav" aria-hidden="true"><span></span></div>'}
 </div></div>`;
}

export function project(p, home = false) {
  const title = home ? 'featured-work-title' : p.slug + '-title';
  return `<section class="featured-work section-pad" id="${home ? 'featured-work' : p.slug}" aria-labelledby="${title}">
 <div class="featured-work-intro"><div><h2 id="${title}">${p.name}</h2>
 <p class="featured-work-status">${p.status}</p></div>
 <p class="featured-work-description">${p.description}</p></div>
 <div class="views" role="group" aria-label="${p.name} previews" hidden>
 ${['Overview', p.feature, 'Desktop', 'Mobile'].map((label, i) => `<button type="button" aria-pressed="${i === 0}">${label}</button>`).join('')}
 </div>
 <figure class="featured-work-figure">
 <div class="showroom"><div class="studio-scene" data-scene="build"><div class="pair">
 ${device(p, true)}${device(p, false)}</div></div></div>
 <div class="shot" hidden>${picture(p.detail, p.detailPhone)}</div>
 <figcaption aria-live="polite" data-detail="${p.caption}">Scroll inside either screen to explore ${p.name}.</figcaption>
 </figure>
 ${
   home
     ? ''
     : `<div class="featured-work-walkthrough">
 <h3>${p.problem}</h3><p>${p.context}</p>
 <div class="case-layout"><div>
 <h3>What I built</h3><p>${p.built}</p><p>${p.mobile}</p>
 <h3>Stack</h3><p>${p.stack}</p></div>
 <figure tabindex="0" aria-label="Scroll ${p.name} on mobile">${picture(p.phone)}</figure>
 </div></div>`
 }
 <div class="project-links">
 <a class="quiet-link featured-work-link" href="${home ? '/work' : '/start-a-project'}">${home ? 'Read the case study' : 'Discuss your project'}</a>
 <a class="quiet-link featured-work-link" href="${p.live}" target="_blank" rel="noopener">Try the live beta</a>
 </div></section>`;
}
