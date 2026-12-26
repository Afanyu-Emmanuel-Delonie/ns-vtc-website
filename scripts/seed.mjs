// Seeds Firestore with sample jobs and applications for local/dev use.
//
// Usage:
//   1. Create an admin user in Firebase Console (Auth > Users) — rules require
//      a signed-in user to write jobs.
//   2. Put NEXT_PUBLIC_FIREBASE_* vars plus ADMIN_EMAIL and ADMIN_PASSWORD into .env.local.
//   3. Run: npm run seed

import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";
import { getFirestore, doc, setDoc, serverTimestamp } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

if (!firebaseConfig.projectId) {
  throw new Error("Missing NEXT_PUBLIC_FIREBASE_* env vars. Copy .env.example to .env.local and fill it in.");
}
if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
  throw new Error("Missing ADMIN_EMAIL / ADMIN_PASSWORD env vars. Add them to .env.local — they must match an existing Firebase Auth user.");
}

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const jobs = [
  {
    slug: "welder-abc-construction",
    kind: "Job",
    title: "Welder",
    employer: "ABC Construction Ltd",
    location: "Bugesera",
    length: "Permanent",
    pay: "120,000 RWF/month",
    closingDate: "2027-01-20",
    aboutWork: "ABC Construction Ltd is hiring a welder to join their site team working on structural steel and fabrication for a commercial building project in Bugesera.",
    whatYouNeed: [
      "NS-VTC Welding trade certificate or equivalent",
      "1+ years practical welding experience",
      "Comfortable working on an active construction site",
    ],
    accommodationTransport: "",
  },
  {
    slug: "masonry-internship-private",
    kind: "Internship",
    title: "Masonry Site Internship",
    employer: "",
    location: "Nyamata",
    length: "3 months",
    pay: "",
    closingDate: "2027-02-10",
    aboutWork: "A 3-month, hands-on internship placing a recent masonry graduate with a private residential building contractor to gain real site experience under supervision.",
    whatYouNeed: [
      "NS-VTC Masonry trade certificate",
      "Willingness to learn and follow site safety rules",
    ],
    accommodationTransport: "Transport allowance provided",
  },
  {
    slug: "carpenter-greenhill-builders",
    kind: "Job",
    title: "Carpenter",
    employer: "Greenhill Builders",
    location: "Rwamagana",
    length: "Permanent",
    pay: "",
    closingDate: "2027-01-05",
    aboutWork: "Greenhill Builders needs a carpenter for framing, formwork and finishing carpentry on residential and small commercial sites.",
    whatYouNeed: [
      "NS-VTC Carpentry trade certificate",
      "2+ years site carpentry experience",
    ],
    accommodationTransport: "",
  },
  {
    slug: "tailoring-internship-kimironko",
    kind: "Internship",
    title: "Tailoring Workshop Internship",
    employer: "Kimironko Fashion House",
    location: "Kigali",
    length: "2 months",
    pay: "Unpaid",
    closingDate: "2027-01-12",
    aboutWork: "A 2-month internship at Kimironko Fashion House, supporting pattern cutting, machine sewing and garment finishing for made-to-order clients.",
    whatYouNeed: [
      "NS-VTC Tailoring trade certificate",
      "Own basic sewing tools an advantage",
    ],
    accommodationTransport: "",
  },
  {
    slug: "scaffolder-steelframe-rwanda",
    kind: "Job",
    title: "Scaffolder",
    employer: "SteelFrame Rwanda",
    location: "Bugesera",
    length: "6 months",
    pay: "100,000 RWF/month",
    closingDate: "2027-02-28",
    aboutWork: "SteelFrame Rwanda is building out a scaffolding crew for a 6-month industrial site project and needs certified scaffolders.",
    whatYouNeed: [
      "Scaffolding short course certificate",
      "Comfortable working at height",
    ],
    accommodationTransport: "Accommodation provided on site",
  },
  {
    slug: "hse-officer-internship-private",
    kind: "Internship",
    title: "HSE Officer Internship",
    employer: "",
    location: "Bugesera",
    length: "3 months",
    pay: "",
    closingDate: "2027-03-15",
    aboutWork: "A 3-month internship supporting a site HSE officer with daily inspections, toolbox talks and incident reporting on an active construction site.",
    whatYouNeed: [
      "NS-VTC HSE certificate",
      "Strong attention to detail",
    ],
    accommodationTransport: "",
  },
];

const applications = [
  {
    id: "seed-application-1",
    firstName: "Jean",
    lastName: "Uwimana",
    phone: "+250788000001",
    email: "jean.uwimana@example.com",
    district: "Bugesera",
    province: "Eastern Province",
    course: "Welding (6 Months)",
    accommodation: "Yes",
    message: "Looking forward to the next intake.",
  },
  {
    id: "seed-application-2",
    firstName: "Marie",
    lastName: "Mukamana",
    phone: "+250788000002",
    email: "",
    district: "Nyagatare",
    province: "Eastern Province",
    course: "Tailoring (6 Months)",
    accommodation: "Not sure yet",
    message: "",
  },
];

async function main() {
  console.log(`Signing in as ${ADMIN_EMAIL}...`);
  await signInWithEmailAndPassword(auth, ADMIN_EMAIL, ADMIN_PASSWORD);

  console.log(`Seeding ${jobs.length} jobs...`);
  for (const { slug, ...data } of jobs) {
    await setDoc(doc(db, "jobs", slug), { ...data, archived: false, updatedAt: serverTimestamp() });
  }

  console.log(`Seeding ${applications.length} applications...`);
  for (const { id, ...data } of applications) {
    await setDoc(doc(db, "applications", id), { ...data, createdAt: serverTimestamp() });
  }

  console.log("Done.");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
