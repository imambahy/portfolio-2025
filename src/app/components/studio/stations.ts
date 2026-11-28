import { projects, type Project } from "@/data/projects";
import { education, type EducationStop } from "@/data/education";

// The career as the records of the studio (/studio), in chronological order: each study or project
// carries a banner, a light policy satire tied to it (never naming people, parties or institutions),
// which is the album title on its sleeve (see shop/covers.ts).

export type Station =
  | { kind: "study"; id: string; data: EducationStop; banner: string }
  | { kind: "work"; id: string; no: number; data: Project; banner: string };

const BANNERS: Record<string, string> = {
  gunadarma: "S.KOM DULU, KERJA KEMUDIAN",
  bangkit: "CLOUD UNTUK RAKYAT",
  smile: "KESEHATAN MENTAL BUKAN OPSIONAL",
  certifications: "SERTIFIKAT BUKAN PAJANGAN",
  kicksolution: "SEPATU BERSIH, ANGGARAN BERSIH",
  purwadhika: "BOOTCAMP TANPA LEMBUR (KATANYA)",
  komorebi: "WEBSITE CEPAT, BIROKRASI LAMBAT",
  eventify: "TIKET JANGAN DITIMBUN",
  nginepin: "HARGA SEWA JANGAN NAIK TERUS",
  unicef: "HAK ANAK NOMOR SATU",
  "notch-website": "GAMBAR TAJAM, JANJI JANGAN BURAM",
  diva: "SUARA RAKYAT JANGAN DI-MUTE",
};

// chronological: study and work interleaved by when they started
const ORDER = ["gunadarma", "bangkit", "smile", "certifications", "kicksolution", "purwadhika", "komorebi", "eventify", "nginepin", "unicef", "notch-website", "diva"];

export const STATIONS: Station[] = ORDER.map((id) => {
  const e = education.find((x) => x.id === id);
  if (e) return { kind: "study" as const, id, data: e, banner: BANNERS[id] };
  const i = projects.findIndex((p) => p.id === id);
  return { kind: "work" as const, id, no: i + 1, data: projects[i], banner: BANNERS[id] };
});

export const stationLabel = (s: Station) => (s.kind === "study" ? s.data.name : s.data.title);
