/* =====================================================================
   PREMIUM PHYSICS · SITE CONFIGURATION
   ---------------------------------------------------------------------
   Everything you are likely to update lives in this one file:
   the faculty photo, contact details, courses, batch details and fees.
   Edit the values between the quotes, save, and reload the page.
   You never need to touch index.html or the layout to change these.
   ===================================================================== */

window.SITE_CONFIG = {

  /* ---------------------------------------------------------------
     ANALYTICS (optional)
     gtmId : your Google Tag Manager container id, e.g. "GTM-ABC1234".
             Leave "" to load no tracking scripts. Events such as
             whatsapp_click, sim_open and sim_interact are always pushed to
             window.dataLayer so they are ready once GTM / GA4 is added.
     --------------------------------------------------------------- */
  analytics: {
    gtmId: ""
  },

  business: {
    name: "Premium Physics",
    locality: "Secunderabad",
    state: "Telangana",
    postcode: "500017",
    country: "India"
  },

  /* ---------------------------------------------------------------
     WHATSAPP / CONTACT
     number      : digits only, with country code, no + or spaces
     display     : how the number is written on the page
     showNumber  : set to false to hide the number but keep the buttons
     approvedForLaunch : set to true once the number is approved for
                   public use (a reminder only; it does not hide anything)
     --------------------------------------------------------------- */
  whatsapp: {
    number: "919952058912",
    display: "+91 99520 58912",
    showNumber: true,
    approvedForLaunch: false,
    callNote: "Urgent calls only. Please use WhatsApp for routine enquiries.",
    defaultMessage: "Hello, I’d like to enquire about Premium Physics classes. Please share the available batch options, schedules, and fees.",
    // {course} is replaced with the course name
    courseMessage: "Hello, I’d like to enquire about {course} at Premium Physics. Please share the available batch options, schedules, and fees.",
    // {batch} is replaced with the batch option name
    batchMessage: "Hello, I’d like to ask about schedules and fees for {batch} at Premium Physics."
  },

  /* ---------------------------------------------------------------
     FACULTY
     photo.src        : path to the photo, e.g. "assets/images/jithender-reddy.jpg"
                        Leave it as "" to show the physics illustration.
                        Best size: portrait 4:5, about 800 x 1000 px.
     photo.webp       : optional smaller WebP copy of the same photo. Browsers
                        that support WebP load it; others use photo.src.
                        Leave it as "" if you only have a JPG.
     photo.webpSmall  : optional 480 x 600 WebP copy for phones (faster on
                        mobile data). Leave it as "" if you don't have one.
     photo.focalPoint : which part of the photo stays in view when it is
                        cropped, as "x% y%". "50% 30%" keeps the face
                        (upper middle) in frame.
     photo.alt        : a description of the photo for screen readers.
     --------------------------------------------------------------- */
  faculty: {
    name: "Jithender Reddy",
    experience: "16+ years",
    photo: {
      src: "assets/images/jithender-reddy.jpg",
      webp: "assets/images/jithender-reddy.webp",
      webpSmall: "assets/images/jithender-reddy-480.webp",
      focalPoint: "50% 30%",
      alt: "Jithender Reddy, physics faculty at Premium Physics, Secunderabad"
    },
    formerRoles: ["FIITJEE", "Aakash", "Resonance", "Narayana", "TIME"],
    /* IIT Madras affiliation: shown only when text is filled in and
       confirmed is true. */
    iitMadras: {
      text: "BTech, IIT Madras",
      confirmed: true
    },
    /* Other qualifications and memberships, shown as a list in the
       Faculty section after the IIT Madras line. */
    credentials: [
      "BEd",
      "CTET qualified",
      "Member, Indian Association of Physics Teachers (IAPT)"
    ]
  },

  /* ---------------------------------------------------------------
     COURSES (shown in this order)
     --------------------------------------------------------------- */
  courses: [
    {
      id: "jee",
      name: "JEE Physics",
      label: "Engineering entrance",
      summary: "Physics coaching for JEE Main and JEE Advanced.",
      covers: ["JEE Main", "JEE Advanced"]
    },
    {
      id: "neet",
      name: "NEET Physics",
      label: "Medical entrance",
      summary: "Physics coaching for NEET at all preparation levels.",
      covers: ["All preparation levels"]
    },
    {
      id: "ap",
      name: "AP Physics",
      label: "Advanced Placement",
      summary: "Coaching for every AP Physics course.",
      covers: ["AP Physics 1", "AP Physics 2", "AP Physics C: Mechanics", "AP Physics C: Electricity and Magnetism"]
    }
  ],

  /* Offerings waiting for faculty confirmation. Nothing here is shown
     on the site. To publish one, move it into "courses" above. */
  pendingCourses: [
    { name: "Replacement for the former SAT Physics Subject Test", note: "Awaiting faculty confirmation" }
  ],

  /* ---------------------------------------------------------------
     BATCH OPTIONS
     Fill in fee, timings, batchSize and mode when the faculty confirms
     them. Any field left as "" is simply not shown.
     --------------------------------------------------------------- */
  batches: [
    {
      id: "one-on-one",
      name: "Premium one-on-one",
      summary: "Individual attention and time to work through specific doubts.",
      fee: "", timings: "", batchSize: "", mode: ""
    },
    {
      id: "micro-groups",
      name: "Micro-groups",
      summary: "Small-group lessons with interaction and problem discussion.",
      fee: "", timings: "", batchSize: "", mode: ""
    },
    {
      id: "revision",
      name: "Revision courses",
      summary: "Focused review of key concepts and exam-style practice.",
      fee: "", timings: "", batchSize: "", mode: ""
    }
  ]
};
