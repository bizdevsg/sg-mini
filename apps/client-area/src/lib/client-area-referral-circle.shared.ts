import { PUBLIC_WEBSITE_URL } from "@/lib/env";
import type { AppLocale } from "@/locales";

/**
 * Copy and helpers for the member view of "Referral Solid Circle" (preview
 * only). Balance and lot side come from the dashboard data.
 */

/**
 * The referral code is the member's account number: it is what the upline form
 * submits as `referral_account`. The link points at the website's /r/{code}
 * route, on whatever host NEXT_PUBLIC_WEBSITE_URL names.
 */
export function getReferralShare(account: string) {
  return {
    code: account,
    link: `${PUBLIC_WEBSITE_URL.replace(/\/+$/, "")}/r/${encodeURIComponent(account)}`,
  };
}

export const REFERRAL_HELP_WHATSAPP = "0821 2665 636";
export const REFERRAL_HELP_EMAIL = "opt.mini@solidgold.co.id";

const ID = {
  title: "Referral Solid Circle",
  back: "Kembali ke Program Referral",
  howItWorks: "Cara kerja",
  hero: {
    title: "Satu Koneksi, Lebih Banyak Peluang.",
    description:
      "Bergabung dengan SOLID Circle untuk mengundang teman dan memantau aktivitas referral dalam satu tempat.",
    share: "Bagikan Kode Saya",
  },
  tabs: { summary: "Ringkasan", commission: "Komisi Referral", info: "Info Program" },
  sampleBadge: "Data contoh",
  code: {
    title: "Kode Referral Saya",
    subtitle:
      "Kode ini hanya bisa dipakai oleh 1 teman. Pilih teman yang benar-benar tertarik.",
    label: "Kode Referral Anda",
    copyCode: "Salin Kode",
    orLink: "Atau Bagikan Link",
    copy: "Salin",
    copied: "Tersalin",
    copyFailed: "Gagal menyalin, salin manual.",
    shareText: "Yuk bergabung di SOLID Circle dengan kode referral saya: {code} {link}",
  },
  stats: {
    balance: { label: "Saldo", hint: "Saldo referral" },
    lot: { label: "Total Lot Side", hint: "Akumulasi lot side" },
  },
  materials: {
    title: "Materi Siap Bagikan",
    subtitle: "Bantu teman memahami Solid Gold Berjangka sebelum mendaftar.",
    brochure: { title: "Brosur Digital Solid Gold Berjangka", note: "Kenali sebelum memulai · 9 bab" },
    template: { title: "Template pesan WhatsApp", note: "Teks ajakan siap tempel" },
    banner: { title: "Banner Instagram", note: "Ukuran 1080 × 1080" },
    share: "Bagikan",
    comingSoon: "Segera hadir",
  },
  faq: {
    title: "Kenali Program",
    items: [
      {
        question: "Apa itu Solid Circle?",
        answer:
          "Program ajak-teman untuk nasabah Solid. Setiap nasabah bisa mengundang 1 teman dengan kode referral pribadinya.",
      },
      { question: "Kenapa hanya 1 slot undangan?", answer: "" },
      { question: "Apakah slot bisa diganti?", answer: "" },
      { question: "Kapan komisi tersedia?", answer: "" },
    ],
    pending: "Penjelasan segera tersedia. Hubungi kami lewat WhatsApp.",
  },
  guide: {
    title: "Cara Kerja Solid Circle",
    steps: [
      { name: "Anda", tag: "Punya Akun Live", text: "Dapatkan kode pribadi dan bagikan ke 1 calon nasabah." },
      { name: "Nasabah A", tag: "Undangan langsung", text: "Daftar dengan kode Anda. Setelah punya Akun Live, A dapat kode pribadinya sendiri." },
      { name: "Nasabah B", tag: "Undangan lanjutan", text: "Daftar dengan kode Nasabah A, bukan kode Anda." },
    ],
    noteTitle: "Komisi juga bisa berasal dari undangan lanjutan",
    note: "Jika transaksi Nasabah A dan B memenuhi ketentuan program, lot keduanya dapat diperhitungkan untuk komisi Anda.",
    simulation: {
      title: "Simulasi Komisi",
      unit: "/ lot per klien",
      rows: ["Nasabah A · 1 lot", "Nasabah B · 1 lot"],
      total: "Total simulasi",
      disclaimer: "Hanya ilustrasi. Tarif dan kelayakan lot masih dibahas; nominal ini bukan komisi yang dijanjikan.",
    },
    questions: [
      { question: "Siapa yang dapat kode pribadi?", answer: "Nasabah dengan Akun Live mendapat 1 kode pribadi untuk mengundang 1 calon nasabah secara langsung." },
      { question: "Apa yang dihitung sebagai komisi?", answer: "Dalam simulasi, komisi dihitung dari lot transaksi yang memenuhi syarat, bukan dari jumlah pendaftaran." },
    ],
  },
  help: {
    title: "Butuh Bantuan?",
    description:
      "Halo! Butuh bantuan? Hubungi kami melalui WhatsApp, tim kami siap membantu.",
    chatOnly: "(WA Chat Only)",
    chat: "Chat via WhatsApp",
  },
};

export type ReferralCircleCopy = typeof ID;

const EN: ReferralCircleCopy = {
  title: "Solid Circle Referral",
  back: "Back to the Referral Program",
  howItWorks: "How it works",
  hero: {
    title: "One Connection, More Opportunities.",
    description:
      "Join SOLID Circle to invite a friend and follow your referral activity in one place.",
    share: "Share My Code",
  },
  tabs: { summary: "Summary", commission: "Referral Commission", info: "Program Info" },
  sampleBadge: "Sample data",
  code: {
    title: "My Referral Code",
    subtitle:
      "This code can be used by 1 friend only. Pick a friend who is really interested.",
    label: "Your Referral Code",
    copyCode: "Copy Code",
    orLink: "Or Share a Link",
    copy: "Copy",
    copied: "Copied",
    copyFailed: "Could not copy, please copy it manually.",
    shareText: "Join SOLID Circle with my referral code: {code} {link}",
  },
  stats: {
    balance: { label: "Balance", hint: "Referral balance" },
    lot: { label: "Total Lot Side", hint: "Accumulated lot side" },
  },
  materials: {
    title: "Ready-to-Share Material",
    subtitle: "Help your friend understand Solid Gold Berjangka before signing up.",
    brochure: { title: "Solid Gold Berjangka Digital Brochure", note: "Get to know it first · 9 chapters" },
    template: { title: "WhatsApp message template", note: "Invitation text ready to paste" },
    banner: { title: "Instagram Banner", note: "Size 1080 × 1080" },
    share: "Share",
    comingSoon: "Coming soon",
  },
  faq: {
    title: "About the Program",
    items: [
      {
        question: "What is Solid Circle?",
        answer:
          "A refer-a-friend program for Solid clients. Each client can invite 1 friend with a personal referral code.",
      },
      { question: "Why only 1 invite slot?", answer: "" },
      { question: "Can the slot be changed?", answer: "" },
      { question: "When is commission available?", answer: "" },
    ],
    pending: "An explanation is coming soon. Contact us on WhatsApp.",
  },
  guide: {
    title: "How Solid Circle Works",
    steps: [
      { name: "You", tag: "Have a Live Account", text: "Get your personal code and share it with 1 prospective client." },
      { name: "Client A", tag: "Direct invite", text: "Signs up with your code. Once A has a Live Account, A gets a personal code too." },
      { name: "Client B", tag: "Follow-on invite", text: "Signs up with Client A's code, not yours." },
    ],
    noteTitle: "Commission can also come from follow-on invites",
    note: "If the trades of Clients A and B meet the program terms, the lots of both may count towards your commission.",
    simulation: {
      title: "Commission Simulation",
      unit: "/ lot per client",
      rows: ["Client A · 1 lot", "Client B · 1 lot"],
      total: "Simulation total",
      disclaimer: "Illustration only. The rate and eligible lots are still being discussed; this amount is not a promised commission.",
    },
    questions: [
      { question: "Who gets a personal code?", answer: "A client with a Live Account gets 1 personal code to invite 1 prospective client directly." },
      { question: "What counts towards commission?", answer: "In this simulation, commission is based on eligible traded lots, not on the number of sign-ups." },
    ],
  },
  help: {
    title: "Need Help?",
    description: "Hello! Need help? Contact us on WhatsApp, our team is ready.",
    chatOnly: "(WA Chat Only)",
    chat: "Chat via WhatsApp",
  },
};

export function getReferralCircleCopy(locale: AppLocale): ReferralCircleCopy {
  return locale === "en" ? EN : ID;
}
