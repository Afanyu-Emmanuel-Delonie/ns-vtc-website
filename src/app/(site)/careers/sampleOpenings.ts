// Static sample openings for previewing the careers design before real
// jobs/internships exist in the backend. Used only as a fallback when the
// live data source returns none. Delete this file (and its usages) once
// real openings are flowing in.

export type Opening = {
  id: string;
  kind: "Job" | "Internship";
  title: string;
  employer: string;
  location: string;
  workType: string;
  length: string;
  startDate: string;
  pay: string;
  peopleNeeded: string;
  closingDate: string;
  aboutWork: string;
  whatYouWillDo: string[];
  whatYouNeed: string[];
  goodToHave: string[];
  whatsOffered: string[];
  archived: boolean;
};

export const sampleOpenings: Opening[] = [
  {
    id: "welder-abc-construction",
    kind: "Job",
    title: "Welder",
    employer: "ABC Construction Ltd",
    location: "Bugesera",
    workType: "Full time",
    length: "Permanent",
    startDate: "2027-02-01",
    pay: "120,000 RWF/month",
    peopleNeeded: "2",
    closingDate: "2027-01-20",
    aboutWork: "ABC Construction Ltd is hiring welders to join their site team working on structural steel and fabrication for a commercial building project in Bugesera.",
    whatYouWillDo: [
      "Read engineering drawings and mark cutting and welding lines",
      "Set up and operate arc and MIG welding equipment safely",
      "Fabricate and join structural steel components on site",
      "Inspect finished welds for quality and strength",
    ],
    whatYouNeed: [
      "NS-VTC Welding trade certificate or equivalent",
      "1+ years practical welding experience",
      "Comfortable working on an active construction site",
    ],
    goodToHave: [
      "Experience with stainless steel welding",
    ],
    whatsOffered: [
      "Transport allowance",
      "PPE provided",
    ],
    archived: false,
  },
  {
    id: "masonry-internship-private",
    kind: "Internship",
    title: "Masonry Site Internship",
    employer: "",
    location: "Nyamata",
    workType: "Full time",
    length: "3 months",
    startDate: "2027-03-01",
    pay: "",
    peopleNeeded: "1",
    closingDate: "2027-02-10",
    aboutWork: "A 3-month, hands-on internship placing a recent masonry graduate with a private residential building contractor to gain real site experience under supervision.",
    whatYouWillDo: [
      "Mix and lay blocks under a site supervisor's guidance",
      "Prepare mortar and plaster to the required mix",
      "Help set out walls and check levels and alignment",
      "Keep the work area tidy and follow site safety rules",
    ],
    whatYouNeed: [
      "NS-VTC Masonry trade certificate",
      "Willingness to learn and follow site safety rules",
    ],
    goodToHave: [],
    whatsOffered: [
      "Transport allowance",
    ],
    archived: false,
  },
  {
    id: "carpenter-greenhill-builders",
    kind: "Job",
    title: "Carpenter",
    employer: "Greenhill Builders",
    location: "Rwamagana",
    workType: "Full time",
    length: "Permanent",
    startDate: "2027-01-15",
    pay: "",
    peopleNeeded: "1",
    closingDate: "2027-01-05",
    aboutWork: "Greenhill Builders needs a carpenter for framing, formwork and finishing carpentry on residential and small commercial sites.",
    whatYouWillDo: [
      "Build and fix formwork, roof framing and timber structures",
      "Measure, cut and join timber to drawings and site instructions",
      "Fit doors, windows and finishing carpentry",
    ],
    whatYouNeed: [
      "NS-VTC Carpentry trade certificate",
      "2+ years site carpentry experience",
    ],
    goodToHave: [
      "Experience with roof framing",
    ],
    whatsOffered: [],
    archived: false,
  },
  {
    id: "tailoring-internship-kimironko",
    kind: "Internship",
    title: "Tailoring Workshop Internship",
    employer: "Kimironko Fashion House",
    location: "Kigali",
    workType: "Part time",
    length: "2 months",
    startDate: "2027-02-01",
    pay: "Unpaid",
    peopleNeeded: "1",
    closingDate: "2027-01-12",
    aboutWork: "A 2-month internship at Kimironko Fashion House, supporting pattern cutting, machine sewing and garment finishing for made-to-order clients.",
    whatYouWillDo: [
      "Cut patterns from client measurements",
      "Operate industrial sewing machines to assemble garments",
      "Finish seams, hems and fittings to a high standard",
    ],
    whatYouNeed: [
      "NS-VTC Tailoring trade certificate",
      "Own basic sewing tools an advantage",
    ],
    goodToHave: [],
    whatsOffered: [
      "Meals on working days",
    ],
    archived: false,
  },
  {
    id: "scaffolder-steelframe-rwanda",
    kind: "Job",
    title: "Scaffolder",
    employer: "SteelFrame Rwanda",
    location: "Bugesera",
    workType: "Contract",
    length: "6 months",
    startDate: "2027-03-10",
    pay: "100,000 RWF/month",
    peopleNeeded: "4",
    closingDate: "2027-02-28",
    aboutWork: "SteelFrame Rwanda is building out a scaffolding crew for a 6-month industrial site project and needs certified scaffolders.",
    whatYouWillDo: [
      "Erect, alter and dismantle scaffolding structures safely",
      "Inspect scaffolding for stability before each shift",
      "Work with the site team to plan access for other trades",
    ],
    whatYouNeed: [
      "Scaffolding short course certificate",
      "Comfortable working at height",
    ],
    goodToHave: [
      "Experience on industrial sites",
    ],
    whatsOffered: [
      "Accommodation provided on site",
      "PPE provided",
    ],
    archived: false,
  },
  {
    id: "hse-officer-internship-private",
    kind: "Internship",
    title: "HSE Officer Internship",
    employer: "",
    location: "Bugesera",
    workType: "Full time",
    length: "3 months",
    startDate: "2027-04-01",
    pay: "",
    peopleNeeded: "1",
    closingDate: "2027-03-15",
    aboutWork: "A 3-month internship supporting a site HSE officer with daily inspections, toolbox talks and incident reporting on an active construction site.",
    whatYouWillDo: [
      "Carry out daily site safety walkarounds with the HSE officer",
      "Help deliver toolbox talks to site workers",
      "Record and file incident and near-miss reports",
    ],
    whatYouNeed: [
      "NS-VTC HSE certificate",
      "Strong attention to detail",
    ],
    goodToHave: [],
    whatsOffered: [],
    archived: false,
  },
];
