import type { Dictionary } from "@blocknote/core";
import { en } from "@blocknote/core/locales";

const BASIC_GROUP = "Teks";
const STRUCTURE_GROUP = "Struktur";
const MEDIA_GROUP = "Media";

export const SECTION_BREAK_ITEM = {
  title: "Pemisah bagian",
  subtext: "Mulai komponen teks baru, tidak tampil ke mahasiswa",
  aliases: ["pemisah", "bagian", "section", "break"],
  group: STRUCTURE_GROUP,
};

export const articleEditorDictionary: Dictionary = {
  ...en,
  slash_menu: {
    ...en.slash_menu,
    paragraph: {
      title: "Paragraf",
      subtext: "Teks biasa",
      aliases: [...en.slash_menu.paragraph.aliases, "paragraf", "teks"],
      group: BASIC_GROUP,
    },
    heading: {
      title: "Heading 1",
      subtext: "Judul bagian utama",
      aliases: [...en.slash_menu.heading.aliases, "judul"],
      group: BASIC_GROUP,
    },
    heading_2: {
      title: "Heading 2",
      subtext: "Judul subbagian",
      aliases: [...en.slash_menu.heading_2.aliases, "judul", "subjudul"],
      group: BASIC_GROUP,
    },
    heading_3: {
      title: "Heading 3",
      subtext: "Judul kecil",
      aliases: [...en.slash_menu.heading_3.aliases, "judul", "subjudul"],
      group: BASIC_GROUP,
    },
    bullet_list: {
      title: "Bullet list",
      subtext: "Daftar tanpa urutan",
      aliases: [...en.slash_menu.bullet_list.aliases, "daftar", "poin"],
      group: BASIC_GROUP,
    },
    numbered_list: {
      title: "Numbered list",
      subtext: "Daftar bernomor",
      aliases: [...en.slash_menu.numbered_list.aliases, "daftar", "nomor", "urutan"],
      group: BASIC_GROUP,
    },
    check_list: {
      title: "Checklist",
      subtext: "Daftar dengan kotak centang",
      aliases: [...en.slash_menu.check_list.aliases, "centang", "tugas"],
      group: BASIC_GROUP,
    },
    quote: {
      title: "Quote",
      subtext: "Kutipan atau catatan",
      aliases: [...en.slash_menu.quote.aliases, "kutipan", "catatan"],
      group: BASIC_GROUP,
    },
    code_block: {
      title: "Code block",
      subtext: "Kode dengan syntax highlight",
      aliases: [...en.slash_menu.code_block.aliases, "kode"],
      group: STRUCTURE_GROUP,
    },
    table: {
      title: "Tabel",
      subtext: "Tabel dengan baris judul",
      aliases: [...en.slash_menu.table.aliases, "tabel"],
      group: STRUCTURE_GROUP,
    },
    divider: {
      title: "Divider",
      subtext: "Garis pemisah yang tampil ke mahasiswa",
      aliases: [...en.slash_menu.divider.aliases, "garis"],
      group: STRUCTURE_GROUP,
    },
    image: {
      title: "Gambar",
      subtext: "Dari pustaka gambar atau URL",
      aliases: [...en.slash_menu.image.aliases, "gambar", "foto"],
      group: MEDIA_GROUP,
    },
    video: {
      title: "Video YouTube",
      subtext: "Sematkan video dari URL YouTube",
      aliases: [...en.slash_menu.video.aliases, "youtube"],
      group: MEDIA_GROUP,
    },
  },
  placeholders: {
    ...en.placeholders,
    default: "Ketik '/' untuk menyisipkan blok",
    heading: "Judul",
    bulletListItem: "Daftar",
    numberedListItem: "Daftar",
    checkListItem: "Daftar",
    markdown: "Markdown mentah",
    emptyDocument: "Mulai menulis materi, atau ketik '/' untuk menyisipkan blok",
  },
  side_menu: {
    add_block_label: "Tambah blok",
    drag_handle_label: "Seret untuk memindah, klik untuk menu",
  },
  drag_handle: {
    ...en.drag_handle,
    delete_menuitem: "Hapus",
  },
  table_handle: {
    ...en.table_handle,
    delete_column_menuitem: "Hapus kolom",
    delete_row_menuitem: "Hapus baris",
    add_left_menuitem: "Tambah kolom di kiri",
    add_right_menuitem: "Tambah kolom di kanan",
    add_above_menuitem: "Tambah baris di atas",
    add_below_menuitem: "Tambah baris di bawah",
  },
  suggestion_menu: {
    no_items_title: "Tidak ada blok yang cocok",
  },
  formatting_toolbar: {
    ...en.formatting_toolbar,
    bold: { tooltip: "Tebal", secondary_tooltip: "Mod+B" },
    italic: { tooltip: "Miring", secondary_tooltip: "Mod+I" },
    strike: { tooltip: "Coret", secondary_tooltip: "Mod+Shift+S" },
    code: { tooltip: "Kode inline", secondary_tooltip: "Mod+E" },
    link: { tooltip: "Tautan", secondary_tooltip: "Mod+K" },
  },
  link_toolbar: {
    delete: { tooltip: "Hapus tautan" },
    edit: { text: "Ubah tautan", tooltip: "Ubah" },
    open: { tooltip: "Buka di tab baru" },
    form: { title_placeholder: "Teks tautan", url_placeholder: "URL tautan" },
  },
};
