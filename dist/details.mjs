export const routePages = {
  '/product-development': [
    'Product development',
    'Build your next release.',
    'We agree on one workflow your users need, then build it in milestones you can review before handover.',
    [
      [
        'Define the release',
        'We agree on what users should be able to do and what can wait for a later release.',
      ],
      [
        'Build around what you have',
        'I review the existing code and integrations so the new work fits your product.',
      ],
      [
        'Review working software',
        'You see the build at each milestone and can try the workflow before we ship.',
      ],
      [
        'Take ownership',
        'At handover, I share the agreed deliverables, deployment access and notes for maintaining the build.',
      ],
    ],
  ],
  '/product-scoping': [
    'Product scoping',
    'Decide what to build first.',
    'Start with an idea, prototype or existing product. Leave with a prioritized plan you can use to decide how to proceed.',
    [
      [
        'Define the goal',
        'We agree on who the product is for, what it needs to do and what constraints matter.',
      ],
      [
        'Prioritize the first release',
        'Identify the essential workflow and move later ideas into a backlog.',
      ],
      [
        'Get a plan you can use',
        'I document the priorities, technical direction, dependencies, risks and implementation estimate.',
      ],
      ['Bring what you already have', 'A short brief, prototype or repository overview is enough to begin.'],
    ],
  ],
  '/process': [
    'How I work',
    'Make the next decision easier at every stage.',
    'Scope, progress and responsibilities stay visible from the first brief through handover.',
    [
      [
        'Discuss the milestone',
        'Tell me where the product is now, what needs to change and who will use it.',
      ],
      [
        'Scope and propose',
        'I outline the deliverables, dependencies, estimate and how we’ll check the work.',
      ],
      ['Agree the terms', 'We confirm scope, payment, ownership, review and support.'],
      ['Review working software', 'You try the build and give feedback as each milestone comes together.'],
      ['Hand over the build', 'I share the agreed documentation, deployment details and access.'],
      ['Plan what follows', 'We discuss support needs and the next release.'],
    ],
  ],
  '/about': [
    'About Yonatan',
    'Hi, I’m Yonatan.',
    'I’m an independent developer who plans, designs and builds websites and apps for founders and small teams.',
    [
      [
        'What I’m building now',
        'Streamlane, a video platform where independent creators publish films and offer memberships. I’m building it on my own, from the database to the screens, and it’s open as a beta. <a href="https://streamlane-nine.vercel.app" target="_blank" rel="noopener">Try Streamlane ↗</a></p><p>Roundwork, a boxing logbook for fighters and coaches that works with Hevy. It’s open as a beta too. <a href="https://roundwork-beta.vercel.app" target="_blank" rel="noopener">Try Roundwork ↗</a>',
      ],
      [
        'How I work',
        'The person making the technical decisions is the person you speak to. I agree the scope, raise risks early, write down decisions and leave you a system others can understand.',
      ],
      [
        'Where I am',
        'I’m based in Addis Ababa, where I’m also studying Computer Science. I work with people anywhere, and we agree on meeting times that suit us both.',
      ],
    ],
  ],
};

export function detail(route) {
  return `<section class="detail-hero section-pad"><p class="detail-kicker">${route[0]}</p><h1>${route[1]}</h1><p>${route[2]}</p><a class="button button-blue" href="/start-a-project">Discuss a project</a></section><section class="detail-body section-pad"><div class="detail-list">${route[3].map((item, index) => `<article class="detail-row" id="detail-${index + 1}"><span>${String(index + 1).padStart(2, '0')}</span><div><h2>${item[0]}</h2><p>${item[1]}</p></div></article>`).join('')}</div><aside class="page-toc"><strong>On this page</strong>${route[3].map((item, index) => `<a href="#detail-${index + 1}">${item[0]}</a>`).join('')}</aside></section>`;
}
