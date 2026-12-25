import { initialContent, type Content } from "./content";
import { type GalleryItem, type Project } from "./portfolio";

const about = {
  intro: "I’m Rafi Ramadhana Bukaryo, an Information Systems student at Universitas Negeri Surabaya.",
  bio: "I like following how people use an application, from the first button they press to the data saved behind the scenes.\n\nIn BeliBuku, I connected the catalogue to its database. For theAsianparent redesign, I followed the steps parents take from signing up to finding an article.",
};

const projects: Record<string, Partial<Project>> = {
  nugasspot: {field:"Mobile application", description:"NugasSpot helps students compare internet speed, noise, crowding, and power outlet availability before they head out.", tags:["Map","Location ratings","Moderation"]},
  belibuku: {field:"Full-stack development",description:"I built an online bookshop that connects the catalogue, customer accounts, and shopping cart with an order management dashboard."},
  theasianparent: {field:"UI/UX redesign",description:"I reviewed the navigation and redesigned onboarding, topic selection, and the article feed for parents."},
  "studi-0":{title:"tiket.com website testing",field:"Software testing",description:"I wrote functional test cases using equivalence partitioning and boundary value analysis. For performance testing, I analysed response time, throughput, and error rates."},
  "studi-1":{title:"ERP implementation with Odoo",field:"Information systems",description:"I mapped the business processes in a case study and connected sales, inventory changes, and accounting in Odoo."},
};

const gallery: Record<string, [string,string]> = {
  "daftar.png":["Study spots","Compare study locations, use filters, or switch to the map."],
  "pencarian.png":["Location search","Search by name or address to narrow your results."],
  "lokasi.png":["Ratings and map","Every factor has its own weight. Users can save locations as favourites."],
  "pengukuran.png":["Measurement results","After submitting a reading, users can see the noise and internet quality scores."],
  "moderasi.png":["Admin moderation","Administrators review unverified locations, reports, and claims."],
  "login-hd.png":["Sign in to NugasSpot","HD recreation of the sign-in screen. Download the original to see the source screenshot."],
  "beranda.jpeg":["Shop homepage","Bestsellers appear on the homepage alongside search, offers, and the shopping cart."],
  "katalog.jpeg":["Book catalogue","Visitors can filter by category and look up individual titles."],
  "admin.jpeg":["Admin dashboard","Administrators review sales, schedule discounts, and manage books and orders."],
  "tim.jpeg":["BeliBuku team","The About page introduces the people who built the project."],
  "studi-kasus.jpeg":["App design study","Homepage, topic selection, and product recommendations with their colour palette."],
  "alur-hd.png":["Interface flow · HD recreation","Recreation of eight screens with sample text. The download contains the original design."],
};

const experiences = [
  {role:"Match operations volunteer",organization:"Faculty of Engineering, Universitas Negeri Surabaya",description:"I helped run the futsal matches and worked with the other organisers to keep games on schedule."},
  {title:"Programming course",role:"Participant",description:"I practised building algorithms and programming logic with Thunkable, then learned the basics of HTML, CSS, and JavaScript."},
  {title:"Foundations of leadership training",role:"Participant",description:"I practised discipline, communication, and teamwork, with an emphasis on individual responsibility."},
  {title:"Esports club",role:"Mobile Legends division lead",description:"I led the division for one term, coordinated practice, and helped prepare the team for club events."},
  {title:"Inter-school Mobile Legends tournament",role:"Organiser and host",description:"I set up screens and projectors for the matches, explained the rules, and helped keep the event running smoothly."},
];

const certificateTitles: Record<string,string> = {
  "Siswa Tersertifikasi Gemini": "Gemini Certified Student",
  "CERDIG • Hacking untuk Kebaikan": "CERDIG · Hacking for Good",
  "Pengenalan Kehidupan Kampus Mahasiswa Baru (PKKMB)": "New Student Campus Orientation (PKKMB)",
};
const months: Record<string,string> = {Januari:"January",Februari:"February",Maret:"March",Mei:"May",Juni:"June",Juli:"July",Agustus:"August",Oktober:"October",Desember:"December"};

function translateUnedited<T extends object>(item:T, base:T|undefined, copy:Partial<T>):T {
  const translated={...item};
  for (const key of Object.keys(copy) as (keyof T)[]) {
    const value=copy[key];
    if (value!==undefined && base && JSON.stringify(item[key])===JSON.stringify(base[key])) translated[key]=value;
  }
  return translated;
}

export function englishContent(content: Content): Content {
  return {
    about: {...translateUnedited(content.about, initialContent.about, about), ...content.about.en},
    projects: content.projects.map(project=>{
      const seed=initialContent.projects.find(p=>p.id===project.id);
      const translated=translateUnedited(project,seed,projects[project.id]||{});
      return {...translated,...project.en,gallery:project.gallery.map(item=>{
        const text=gallery[item.image.split("/").pop()||""];
        const original=seed?.gallery.find(shot=>shot.image===item.image);
        return text ? translateUnedited<GalleryItem>(item,original,{title:text[0],caption:text[1]}) : item;
      })};
    }),
    experiences: content.experiences.map(item=>{
      const index=initialContent.experiences.findIndex(seed=>seed.id===item.id);
      return {...translateUnedited(item,initialContent.experiences[index],experiences[index]||{}),...item.en};
    }),
    certificates: content.certificates.map(item=>{
      const title=item.en?.title??certificateTitles[item.title]??item.title;
      const date=item.en?.date??item.date.replace(/[A-Za-z]+/g,word=>months[word]??word);
      const issuer=item.en?.issuer??item.issuer.replace(/^Fakultas Teknik,/, "Faculty of Engineering,").replace(
        "Dinas Komunikasi dan Informatika Provinsi Jawa Timur","East Java Communications and Informatics Office");
      return {...item,title,date,issuer,caption:`${issuer} · ${date}`};
    }),
  };
}
