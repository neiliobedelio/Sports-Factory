---
# Program page. Everything on this page comes from the fields below; the look comes from
# src/_includes/layouts/program.njk and the section blocks in src/_includes/blocks/.
title: Basketball Development League
order: 2                         # position in the Programs menu and "More programs"
sport: basketball                # basketball or volleyball (sets the tag colour)
menu:
  sub: Pre-K to high school, 4-on-4
  moreSub: Grades Pre-K to high school, 4-on-4   # optional: card text under "More programs" if different
  badge: /images/leagues/basketball-factory.png
seo:
  title: Basketball Development League | Sports Factory, Tucson
  description: "Tucson Basketball Factory Development League: 4-on-4 youth basketball with small rosters, 7 practices, 6 games and championship medals."
hero:
  photo: /images/hero.webp
  position: 50% 33.5404%
  badge: /images/leagues/basketball-factory.png
  lede: Development League is designed for newer and developing players who want to build confidence, sharpen their fundamentals, and have a great time on the court.
  primary: { label: Register, form: basketball-league-registration }
  secondary: { label: See schedule, href: "#schedule" }

sections:
  - type: glance
    label: League at a glance
    items:
      - { value: 4v4, caption: "4-on-4 format, intentionally small rosters" }
      - { value: "7", caption: Skill-building practices }
      - { value: "6", caption: Competitive games }
      - { value: "2", caption: Medals for runner-up and league champions }

  - type: about
    eyebrow: Tucson Basketball Factory
    heading: Built for newer and developing players.
    body: |
      Our 4-on-4 format, intentionally small rosters, and experienced coaching staff ensure every player gets maximum touches, fast-paced game play, and focused skill development all season long.

      ### Your league registration includes:

      - 7 skill-building practices
      - 6 competitive games
      - Championship experience with medals for runner-up and league champions

      This is the perfect entry point for young athletes ready to grow, compete, and fall in love with the game of basketball.
    flyers:
      - { src: /images/flyers/basketball-league.png, alt: "Winter basketball development league flyer: starts January 16, schedule and divisions" }

  - type: exposure-schedule
    event: basketball-development-league

  - type: exposure-standings
    event: basketball-development-league

  - type: rosters
    roster: basketball-development-league

  - type: register-band
    heading: Ready to play?
    text: "Register online in a few minutes. Questions? Coach Joe, {phone}."
    button: { label: Register here, form: basketball-league-registration }

  - type: more-programs
---
