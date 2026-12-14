---
title: Basketball Training Academy
order: 5
sport: basketball
menu:
  sub: Weekly skill sessions and camps
  badge: /images/leagues/basketball-factory.png
seo:
  title: Basketball Training Academy | Sports Factory, Tucson
  description: "Basketball Training Academy at Tucson Basketball Factory: weekly skill sessions on Sundays and Tuesdays, $15 drop-in, plus basketball and volleyball camps."
hero:
  photo: /images/slide-academy.jpg
  position: 50% 30%
  badge: /images/leagues/basketball-factory.png
  lede: Our Training Academy offers weekly focused, skill-based instruction for athletes looking to improve their game outside of league play. Through structured sessions led by experienced coaches, players build fundamentals, confidence, and basketball IQ in a supportive, development-driven environment.
  primary: { label: Register, href: "#registration" }
  secondary: { label: Schedule, href: "#schedule" }

sections:
  - type: glance
    label: Academy at a glance
    items:
      - { value: "$15", caption: Drop-in fee }
      - { value: SUN, caption: Sessions 4 to 6 PM, color: white }
      - { value: TUE, caption: Sessions 5 to 7 PM, color: white }
      - { value: 1-12, caption: 1st grade to high school }

  - type: weekly-schedule
    id: schedule
    eyebrow: Weekly
    heading: Schedule
    days:
      - name: Sundays
        sessions:
          - { time: "4:00", ampm: PM, group: 7th grade to high school, meta: 4 to 5 PM, tag: Advanced }
          - { time: "5:00", ampm: PM, group: 2nd to 6th grade, meta: 5 to 6 PM, tag: Basketball }
      - name: Tuesdays
        sessions:
          - { time: "5:00", ampm: PM, group: 1st to 4th grade, meta: 5 to 6 PM, tag: Basketball }
          - { time: "6:00", ampm: PM, group: 4th to 8th grade, meta: 6 to 7 PM, tag: Advanced }
    note: "Please check our [master schedule](/#evaluations) to confirm any changes or updates. Training will not take place on major holidays."

  - type: registration
    id: registration
    eyebrow: Drop in any week
    heading: Registration
    fee: { price: "$15", label: Drop-in fee }
    notice: "*Must provide proof of payment prior to start of session."
    payment: { label: "Acceptable Payment Methods:", methods: "Venmo, Paypal, Zelle or Cash" }
    waiver: liability-waiver          # a file in src/_includes/legal/
    form:
      key: training-academy-registration
      heading: Player registration and waiver
      text: The form asks for the player’s first and last name and birthday, a parent or guardian’s name, email and phone, your address, and a parent or guardian signature on the waiver.
      placeholder: Registration form (Jotform) goes here.

  - type: camps
    id: camps
    eyebrow: Basketball and volleyball
    heading: Camps
    body: |
      Sports Factory camps provide athletes with an opportunity to build skills, gain confidence, and improve their understanding of the game in a fun, high-energy environment. Our camps are designed for players of all skill levels and focus on teaching fundamentals, developing strong habits, and helping athletes grow both on and off the court.

      Throughout each camp, athletes participate in skill stations, competitive drills, small-sided games, and team activities led by experienced coaches who are committed to helping every player improve.

      ### What Athletes Can Expect

      - Fundamental skill development
      - Position-specific training
      - Competitive drills and gameplay
      - Confidence and leadership development
      - A positive, encouraging training environment

      Whether your athlete is new to the sport or looking to sharpen their skills, Sports Factory camps provide the structure, coaching, and energy needed to help them take the next step.

      Join us for upcoming basketball and volleyball camps designed to challenge athletes, build community, and make learning the game exciting.
    paymentHeading: "Accepted Payment:"
    payments:
      - { label: Zelle, value: "[Yabasketballtraining@gmail.com](mailto:Yabasketballtraining@gmail.com)" }
      - { label: Venmo, value: "520-347-0709" }
      - { label: Cash or Check }
    flyer: { src: "", alt: "", placeholder: Next camp flyer }

  - type: register-band
    heading: See you on the court.
    text: "Questions about training or camps? Coach Joe, {phone}."
    button: { label: Register, href: "#registration" }

  - type: more-programs
---
