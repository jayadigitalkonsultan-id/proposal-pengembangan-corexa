import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright';
import {PDFDocument,StandardFonts,rgb} from 'pdf-lib';
import {DOMMatrix,ImageData,Path2D} from '@napi-rs/canvas';
Object.assign(globalThis,{DOMMatrix,ImageData,Path2D});
const {getDocument}=await import('pdfjs-dist/legacy/build/pdf.mjs');
const technical=JSON.parse(await fs.readFile('content/technical-details.json','utf8'));
const budget=JSON.parse(await fs.readFile('content/budget.json','utf8'));
const terms=JSON.parse(await fs.readFile('content/commercial-terms.json','utf8'));
assert.equal(budget.total,13000000);
assert.equal(budget.costs.reduce((sum,[,,v])=>sum+v,0),budget.total);
const logo='data:image/png;base64,'+(await fs.readFile('JDK LOGO TERBARU.png')).toString('base64');
const money=v=>'Rp'+v.toLocaleString('id-ID');
const table=(head,rows,cls='')=>`<table class="${cls}"><thead><tr>${head.map(v=>`<th>${v}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const ul=items=>'<ul>'+items.map(v=>'<li>'+v+'</li>').join('')+'</ul>';
const note=(title,text)=>`<aside class="note"><strong>${title}</strong><p>${text}</p></aside>`;
const field=(name,{type='text',height=28,multiline=false,required=false,maxLength=160}={})=>`<div class="pdf-field" data-pdf-field="${name}" data-field-type="${type}" data-multiline="${multiline}" data-required="${required}" data-max-length="${maxLength}" style="height:${height}px"></div>`;
const labeled=(label,name,options={})=>`<div class="form-row"><span>${label}</span>${field(name,options)}</div>`;
const check=(name,label)=>`<div class="check-row">${field(name,{type:'checkbox',height:15})}<span>${label}</span></div>`;
const radio=(name,option,label)=>`<div class="check-row"><div class="pdf-field" data-pdf-field="${name}" data-field-type="radio" data-option="${option}" style="height:15px"></div><span>${label}</span></div>`;
const pages=[];
const add=(id,kicker,title,body,extra='')=>pages.push({id,kicker,title,body,extra});

add('cover','PROPOSAL TEKNIS DAN PENAWARAN BIAYA','Evaluasi, Perbaikan,<br>dan Pengembangan<br><em>Sistem CorExa</em>',`
<p class="cover-purpose">Dukungan sistem ujian berbasis komputer untuk kontinuitas pelaksanaan ujian, integritas jawaban, dan keakuratan penilaian.</p><div class="cover-client"><span>DIAJUKAN KEPADA</span><h3>Program Studi S1 Akuntansi</h3><p>Fakultas Ekonomi dan Bisnis<br>Universitas Pancasila</p></div><div class="cover-stats"><div><span>NILAI PAKET JASA</span><strong>Rp13.000.000</strong></div><div><span>PELAKSANAAN</span><strong>8 minggu</strong></div><div><span>PEMELIHARAAN</span><strong>60 hari</strong></div></div><div class="cover-reference"><p><strong>Dasar permohonan</strong><br>061/UM/Ka.Prodi/FEB/X/2026 · 20 Oktober 2026</p><p><strong>Disusun oleh</strong><br>CV Jaya Digital Konsultan<br>Depok, 4 Desember 2026</p></div><p class="document-status">Kode ${terms.documentCode} · Revisi ${terms.version}<br>Proposal penawaran untuk persetujuan para pihak.</p>`,'cover');

add('surat','PENGAJUAN PENAWARAN','Surat pengantar',`
<div class="letter-meta"><p>Depok, 4 Desember 2026<br>Perihal: Penawaran Evaluasi, Perbaikan, dan Pengembangan Sistem CorExa</p><p>Kepada Yth.<br><strong>Ketua Program Studi S1 Akuntansi</strong><br>Fakultas Ekonomi dan Bisnis Universitas Pancasila</p></div><p>Dengan hormat,</p><p>Menindaklanjuti surat nomor <strong>061/UM/Ka.Prodi/FEB/X/2026</strong> tanggal <strong>20 Oktober 2026</strong>, kami mengajukan penawaran evaluasi, perbaikan, dan pengembangan Sistem CorExa. Penawaran diarahkan pada sepuluh kebutuhan dalam surat, dengan mendahulukan kelancaran ujian, keselamatan jawaban yang tersimpan, dan ketepatan hasil penilaian.</p><p>Nilai paket jasa yang kami ajukan adalah <strong>Rp13.000.000 (tiga belas juta rupiah)</strong>, dengan estimasi pelaksanaan delapan minggu sejak kesiapan akses dan kesepakatan kerja, serta pemeliharaan korektif selama 60 hari kalender sejak berita acara serah terima.</p><p>Proposal ini menjelaskan hasil pekerjaan, metode pelaksanaan, bukti pengujian, rincian biaya, kewajiban para pihak, batas revisi, serta mekanisme perubahan lingkup. Perubahan mayor dikenai biaya tambahan melalui penawaran dan persetujuan tertulis terlebih dahulu. Perbaikan bug pada fungsi yang disepakati termasuk dalam penerimaan dan masa pemeliharaan.</p><p>Kami mengusulkan pembahasan awal untuk menetapkan PIC, menyelaraskan kebijakan ujian, serta memeriksa kesiapan lingkungan uji. Dokumen penawaran dan lampirannya menjadi acuan pembahasan sebelum dituangkan dalam SPK/kontrak atau konfirmasi pelaksanaan yang disepakati.</p><p>Atas perhatian dan kesempatan yang diberikan, kami mengucapkan terima kasih.</p><div class="letter-sign"><p>Hormat kami,<br><strong>CV Jaya Digital Konsultan</strong></p><div class="signature-space">Tanda tangan pejabat perusahaan</div><p><strong>Ryan Wijaya</strong><br>Direktur</p></div><p class="small">Penandatanganan dilakukan oleh pejabat perusahaan yang berwenang.</p>`);

add('daftar-isi','PANDUAN DOKUMEN','Daftar isi','{{TOC}}');

add('ringkasan','RINGKASAN EKSEKUTIF','Tujuan, hasil, dan dasar pekerjaan',`
<p>CorExa digunakan sebagai platform ujian berbasis komputer. Surat permohonan mengidentifikasi hambatan teknis yang perlu dievaluasi agar proses pengerjaan, penyimpanan, dan penilaian berlangsung konsisten. Pendekatan penawaran ialah memperbaiki aplikasi yang tersedia secara bertahap dan membuktikan hasil melalui pengujian bersama.</p>
${table(['Sasaran','Hasil yang dituju'],[['Kontinuitas ujian','Sesi yang sah dapat dipulihkan; durasi 100 menit tidak berubah akibat refresh atau jam perangkat.'],['Integritas jawaban','Jawaban yang telah terkonfirmasi tersimpan di server dapat dibaca kembali dan ditelusuri.'],['Akurasi nilai','Pilihan, kunci, bobot, dan versi soal menghasilkan perhitungan yang sesuai acuan prodi.'],['Kendali administrator','Template data, monitoring tujuh elemen, buku saku, dan pelatihan tersedia.']])}
<h3>Dasar dan acuan kebutuhan</h3><p>Surat 061/UM/Ka.Prodi/FEB/X/2026 tanggal 20 Oktober 2026 menjadi dasar kebutuhan fungsional. Identitas pelaksana mengacu pada PDF company profile dan logo yang diberikan. Rincian rancangan, biaya, jadwal, dan ketentuan komersial dalam proposal merupakan penawaran pelaksanaan.</p>
<h3>Prioritas pelaksanaan</h3>${ul(['Prioritas utama: penyimpanan jawaban, sesi, waktu, penilaian, stabilitas, perubahan IP, dan fungsi monitoring untuk verifikasi.','Kesiapan administrasi: template impor, dokumentasi, dan pelatihan dikerjakan sesuai ketergantungan teknis.','Penerapan dilakukan setelah UAT, pencadangan, kesiapan panduan, dan persetujuan jadwal rilis.'])}
${note('Ukuran keberhasilan','Sepuluh kebutuhan terpetakan ke keluaran; U01–U14 lulus; tidak ada temuan kritis/tinggi yang menyebabkan kehilangan jawaban terkonfirmasi, nilai salah, akses tanpa hak, atau ujian berhenti. Bukti uji dan persetujuan PIC dilampirkan pada serah terima.')}`);

add('perusahaan','PROFIL PELAKSANA','CV Jaya Digital Konsultan',`
<p>CV Jaya Digital Konsultan berkedudukan di Kota Depok. Bidang usaha yang tercantum dalam dokumen perusahaan meliputi pemrograman komputer, pengolahan data, konsultasi komputer, desain komunikasi visual, dan konsultasi manajemen.</p>
${table(['Identitas','Data sesuai dokumen'],[['Nama badan usaha','CV JAYA DIGITAL KONSULTAN'],['Direktur / penanggung jawab','Ryan Wijaya'],['Alamat','Jl. Kartini No. 58, Perumahan Puri Permata Asri Blok B7, RT 003/RW 009, Kel. Depok, Kec. Pancoran Mas, Kota Depok, Jawa Barat 16431'],['Kontak','0878 4174 9082 · jaya.digitalkonsultan@gmail.com'],['NIB / NPWP','1303240128113 / 12.615.625.6-448.000'],['Akta pendirian','Nomor 86, 8 Maret 2024; Notaris Eka Astri Maerisa, S.H., M.H., M.Kn.'],['Pencatatan AHU','AHU-0021068-AH.01.14 Tahun 2024, 11 Maret 2024.'],['Status pada NIB','PMDN / Usaha Mikro; dokumen diterbitkan 13 Maret 2024.']])}
<h3>Bidang usaha pada lampiran NIB</h3><p><strong>62019</strong> Pemrograman Komputer Lainnya; <strong>63111</strong> Pengolahan Data; <strong>74130</strong> Desain Komunikasi Visual/Desain Grafis; <strong>70209</strong> Konsultasi Manajemen Lainnya; <strong>62029</strong> Konsultasi Komputer dan Manajemen Fasilitas Komputer Lainnya.</p>
${note('Transparansi dokumen perusahaan','Sertifikat Standar 13032401281130001 untuk KBLI 62029 tercantum berstatus “Belum terverifikasi” pada PDF terbitan 13 Maret 2024, halaman 12–13. Status disajikan sesuai dokumen sumber dan belum diverifikasi ulang. Dokumen pendukung dapat ditelaah bersama pihak perusahaan.')}
<p class="small">Rincian identitas dan dokumen administrasi dapat dicocokkan dengan company profile yang diberikan. Dokumen tambahan untuk evaluasi penawaran dikoordinasikan melalui PIC perusahaan.</p>`);

add('lingkup-1','MATRIKS PEMENUHAN KEBUTUHAN','Butir 1–5 surat permohonan',table(['Butir','Pekerjaan','Keluaran dan bukti penerimaan'],[
['1. Buku saku administrator','Panduan persiapan, impor, pengaturan ujian, monitoring, insiden, dan pemeriksaan hasil.','Panduan PDF, daftar periksa, dan simulasi penggunaan oleh perwakilan admin.'],
['2. Template peserta dan soal','Template peserta serta soal; validasi kolom, kunci, bobot, duplikasi, pratinjau, dan laporan impor.','Berkas template/contoh; data valid masuk sesuai jumlah; kesalahan ditampilkan per baris.'],
['3. Shuffle pilihan jawaban','Referensi ID pilihan dan penyimpanan pemetaan per percobaan.','Urutan stabil saat refresh/pemulihan; nilai tetap sesuai kunci pada setiap urutan.'],
['4. Pemulihan sesi','Pulihkan percobaan yang sama, jawaban terkonfirmasi, dan waktu akhir; kontrol sesi aktif.','Uji putus jaringan serta buka ulang browser tanpa percobaan baru atau reset waktu.'],
['5. Durasi 100 menit','Waktu mulai dan batas akhir di server; sinkronisasi tampilan dan finalisasi.','Batas akhir = waktu mulai + 100 menit pada konfigurasi acuan; perubahan jam perangkat tidak berpengaruh.']
],'scope-table')+note('Pemilik kebijakan akademik','Prodi mengesahkan aturan penilaian, waktu, perpanjangan akibat insiden, pembatasan peserta, dan penayangan kunci. Pelaksana menerjemahkan kebijakan yang disahkan ke implementasi dan pengujian.'));

add('lingkup-2','MATRIKS PEMENUHAN KEBUTUHAN','Butir 6–10 surat permohonan',table(['Butir','Pekerjaan','Keluaran dan bukti penerimaan'],[
['6. Penyimpanan jawaban','Status terkonfirmasi, antrean coba kembali, kontrol revisi, dan pencegahan duplikasi.','Jawaban berstatus tersimpan memiliki bukti di server; revisi lama tidak menimpa revisi terbaru.'],
['7. Kunci dan penilaian','Validasi kunci, versi soal/kunci, bobot, pembulatan, dan rekonsiliasi nilai.','Hasil sistem cocok dengan seluruh data acuan perhitungan yang disahkan.'],
['8. Stabilitas dan pembatasan','Investigasi keluar sendiri/auto-submit; evaluasi klik kanan, scroll, fokus, timeout, dan error.','Tidak ada finalisasi akibat klik kanan, scroll, atau gangguan jaringan semata; pemicu final tercatat.'],
['9. Perubahan IP address','Validasi identitas dan token; IP sebagai konteks risiko; catat perpindahan jaringan.','Sesi sah tetap dilindungi; perubahan Wi-Fi/hotspot tidak langsung membatalkan ujian.'],
['10. Monitoring administrator','Identitas, soal dikerjakan, pilihan, kunci, benar/salah, nilai akhir, dan riwayat simpan/aktivitas.','Seluruh tujuh elemen tersedia sesuai kewenangan, konsisten dengan data percobaan.']
],'scope-table')+note('Kendala tambahan yang ditindaklanjuti','Kejadian halaman keluar/tertutup sendiri dan pengiriman otomatis sebelum peserta selesai dijadikan skenario investigasi tersendiri. Penyebab ditetapkan berdasarkan reproduksi, log aplikasi, dan hasil pemeriksaan.'));

for(const [id,kicker,title,key] of [
 ['impor','SPESIFIKASI FUNGSIONAL','Template, impor, dan buku saku','impor'],
 ['sesi','RANCANGAN TEKNIS','Pemulihan sesi dan durasi ujian','sesi'],
 ['jawaban','RANCANGAN TEKNIS','Integritas jawaban dan penilaian','jawaban'],
 ['monitoring','RANCANGAN TEKNIS','Monitoring dan pemeriksaan jawaban','monitoring'],
 ['stabilitas','RANCANGAN TEKNIS','Stabilitas, perubahan IP, dan penerapan','stabilitas'],
])add(id,kicker,title,technical[key]);

add('jadwal','ROADMAP PELAKSANAAN','Roadmap delapan minggu dan target hasil',`
${table(['Tahap','Periode','Aktivitas dan hasil'],[['Evaluasi dan penyelarasan','Minggu 1–2','Audit, reproduksi kendala, spesifikasi, kebijakan waktu/nilai, target kapasitas, dan baseline lingkup.'],['Perbaikan inti','Minggu 3–5','Sesi, penyimpanan, timer, shuffle, penilaian, stabilitas, dan perubahan IP; demonstrasi fungsi utama.'],['Verifikasi dan pelatihan','Minggu 6–7','Template dan monitoring, uji integrasi/beban, UAT, revisi minor terkoordinasi, serta pelatihan.'],['Penerapan dan serah terima','Minggu 8','Backup, rilis di luar ujian aktif, smoke test, dokumen hasil, dan BAST.']])}
${table(['Gerbang','Bukti dan keputusan'],[['G1 · Akhir minggu 2','Laporan audit, daftar kebutuhan dan batas lingkup, kebijakan, target uji, serta baseline disetujui PIC.'],['G2 · Setelah fungsi utama siap','Demonstrasi fungsi utama diterima melalui berita acara kemajuan; menjadi dasar termin kedua.'],['G3 · Akhir minggu 7','UAT lulus, retest selesai, dokumen/pelatihan siap, dan tidak ada isu kritis/tinggi.'],['G4 · Minggu 8','Hasil pemeriksaan produksi diterima dan BAST ditandatangani; awal pemeliharaan.']])}
<h3>Dasar perhitungan waktu</h3>${ul(['Delapan minggu adalah rentang pelaksanaan sejak kickoff efektif; bukan janji tanggal selesai sebelum akses dan keputusan tersedia.','PIC ditargetkan memberi review/keputusan dalam dua hari kerja. Keterlambatan akses, data, persetujuan, atau kalender ujian dievaluasi terhadap jalur pekerjaan yang terdampak.','Perubahan mayor, penundaan dari klien, atau ketergantungan pihak ketiga dapat menggeser jadwal setelah dampaknya disampaikan tertulis.','Tidak ada persetujuan atau serah terima yang dianggap terjadi hanya karena klien belum merespons.'])}`);

add('koordinasi','TATA KELOLA PELAKSANAAN','Peran, akses, dan koordinasi',technical['tata-kelola']);
add('uat-1','RENCANA PENGUJIAN','Matriks UAT · bagian 1',technical['uat-1']);
add('uat-2','RENCANA PENGUJIAN','Matriks UAT · bagian 2',technical['uat-2']);
add('keluaran','HASIL DAN DOKUMENTASI','Paket serah terima pekerjaan',technical.keluaran);

add('biaya','PENAWARAN BIAYA','Rincian nilai paket jasa',`
<p>Model penawaran adalah paket pekerjaan pada aplikasi CorExa yang tersedia. Alokasi di bawah mencakup seluruh sepuluh butir surat beserta kegiatan pendukung.</p>
${table(['Paket pekerjaan','Nilai alokasi'],budget.costs.map(([title,,amount])=>[title,money(amount)]),'cost-table')}
<div class="total-box"><span>TOTAL NILAI PAKET JASA</span><strong>${money(budget.total)}</strong></div><p><strong>Terbilang:</strong> tiga belas juta rupiah.</p>
${note('Asumsi anggaran','Satu aplikasi dan satu lingkungan produksi; kode sumber dapat diakses/diubah; satu rangkaian UAT beserta retest dan dua putaran revisi minor terkoordinasi; data soal, kunci, serta kebijakan akademik disediakan prodi.')}
<p class="small">Perangkat, hosting/domain, lisensi pihak ketiga, integrasi baru di luar CorExa, penulisan ulang besar, migrasi historis besar, dan penilaian ulang dengan kebijakan baru berada di luar paket. Perlakuan pajak dikonfirmasi tertulis pada kesepakatan/invoice final; tidak ditambahkan secara sepihak.</p>`);

add('komersial','KETENTUAN KOMERSIAL','Pembayaran dan kesiapan pekerjaan',`
${table(['Termin','Pemicu penagihan','Nilai'],[['50% · Awal pekerjaan','Kesepakatan kerja ditandatangani/dikonfirmasi tertulis dan kickoff dijadwalkan.',money(6500000)],['30% · Kemajuan pekerjaan','Demonstrasi hasil fungsi utama diterima melalui berita acara kemajuan.',money(3900000)],['20% · Serah terima','UAT lulus dan BAST ditandatangani para pihak.',money(2600000)]])}
<h3>Ketentuan penagihan</h3>${ul(['Jangka pembayaran 14 hari kalender sejak invoice benar dan dokumen pendukung lengkap diterima. Kekurangan administrasi diberitahukan agar dapat diperbaiki.','Nilai paket jasa tetap Rp13.000.000 untuk baseline yang disepakati. Pajak, potongan, dan dokumen perpajakan mengikuti status transaksi yang dikonfirmasi tertulis, tanpa asumsi tarif dalam proposal ini.','Pembelian layanan pihak ketiga atau biaya di luar lingkup hanya dilakukan setelah persetujuan tertulis atas spesifikasi, biaya, dan pihak yang membayar.','Jika pembayaran lewat jatuh tempo, pelaksana menyampaikan pengingat. Penundaan pekerjaan nonkritis dapat dilakukan setelah lewat tujuh hari kerja dari jatuh tempo dan pemberitahuan sedikitnya tiga hari kerja; dampak jadwal dibahas bersama.','Penagihan tidak dilakukan dengan menonaktifkan aplikasi produksi, menghapus data akademik, atau menahan akses klien terhadap datanya.'])}
<h3>Syarat kickoff efektif</h3><p>Baseline, PIC berwenang, akses teknis, lingkungan uji, data acuan, kebijakan ujian, kesepakatan administrasi, dan termin awal siap. Jika audit menemukan ketergantungan yang menghalangi lingkup, pelaksana menyampaikan opsi penanganan dan dampaknya sebelum melanjutkan pekerjaan terdampak.</p>
${note('Masa berlaku','Penawaran berlaku sampai 25 Desember 2026. Setelah masa berlaku, nilai dan ketersediaan jadwal dikonfirmasi kembali. Perubahan ketentuan komersial hanya berlaku setelah para pihak menyepakatinya tertulis.')}`);

add('klasifikasi-perubahan','KETENTUAN REVISI DAN LINGKUP','Bug, revisi minor, dan perubahan mayor',`
<p><strong>Baseline</strong> adalah lingkup, alur, spesifikasi, rancangan, aturan nilai/waktu, serta kriteria penerimaan yang disepakati pada G1. Semua permintaan berikutnya dibandingkan terhadap baseline dan keputusan perubahan yang telah disetujui.</p>
${table(['Kategori','Definisi dan contoh','Perlakuan biaya'],[['Perbaikan bug / cacat','Fungsi menyimpang dari spesifikasi atau kriteria yang disepakati; misalnya jawaban terkonfirmasi hilang, formula yang telah disahkan salah diterapkan, atau hak akses bocor.','Termasuk dalam biaya dasar selama penerimaan dan 60 hari pemeliharaan. Tidak dihitung sebagai kuota revisi minor dan tidak dialihkan menjadi perubahan mayor.'],['Revisi minor','Penyesuaian terbatas yang tidak menambah modul, mengubah alur inti, skema data, atau integrasi; misalnya label, urutan kolom, petunjuk, dan tata letak ringan.','Termasuk dua putaran revisi minor terkoordinasi pada tahap UAT, masing-masing berdasarkan satu daftar masukan PIC.'],['Perubahan mayor / tambahan lingkup','Kebutuhan baru atau perombakan terhadap baseline yang menambah/mengubah fungsi, alur, struktur data, integrasi, arsitektur, atau keluaran.','Dikenai biaya tambahan melalui Change Request (CR) dan penawaran tertulis yang disetujui sebelum dikerjakan.']])}
<h3>Contoh perubahan mayor berbayar</h3>${ul(terms.changePolicy.examples)}
${note('Aturan penentuan','Kategori ditetapkan berdasarkan dampak terhadap fungsi dan pekerjaan yang diperlukan, bukan hanya jumlah halaman atau lama perbaikan. Jika ada perbedaan klasifikasi, para pihak membahas bukti terhadap baseline sebelum biaya tambahan ditetapkan.')}`);

add('change-request','PENGENDALIAN PERUBAHAN','Persetujuan biaya tambahan dan jadwal',`
<h3>Proses Change Request (CR)</h3>${table(['Langkah','Kegiatan dan keluaran'],[['Pengajuan','PIC mengirim permintaan tertulis berisi alasan, kebutuhan sebelum/sesudah, prioritas, dan kriteria penerimaan. Gunakan lampiran formulir CR.'],['Analisis','Pelaksana membandingkan dengan baseline, menentukan kategori, ketergantungan, risiko, dan kebutuhan tenaga/pihak ketiga.'],['Penawaran','CR mencantumkan lingkup tambahan, keluaran, biaya tetap, perlakuan pajak, termin, tambahan waktu, serta bagian baseline yang berubah.'],['Persetujuan','PIC berwenang dan pelaksana memberikan persetujuan tertulis atas versi CR yang sama. Permintaan diskusi saja belum merupakan persetujuan biaya.'],['Pelaksanaan','Hanya pekerjaan perubahan yang disetujui mulai dikerjakan. Jadwal dan daftar pekerjaan diperbarui; bagian baseline yang tidak terdampak dapat berlanjut.'],['Verifikasi','Hasil tambahan diuji sesuai kriteria CR, dicatat pada berita acara, dan ditagihkan sesuai termin CR.']])}
<h3>Aturan biaya perubahan</h3>${ul(['Harga perubahan mayor ditawarkan sebagai paket tetap per CR, dengan rincian analisis, pengembangan, pengujian, dokumentasi, penerapan, dan biaya pihak ketiga bila ada.','Tidak ada biaya tambahan otomatis, persentase tambahan sepihak, atau pengerjaan terlebih dahulu yang kemudian ditagihkan tanpa persetujuan.','Permintaan minor di luar dua putaran dapat dikumpulkan untuk dinilai; penagihan hanya jika memang menjadi pekerjaan tambahan dan telah disetujui. Bug tetap mengikuti ketentuan perbaikan tanpa kuota revisi.','Jika CR ditolak atau belum disetujui, pelaksanaan mengacu pada baseline terakhir yang sudah disepakati. Kebutuhan tambahan tidak otomatis menjadi kewajiban paket Rp13 juta.','Perubahan tenggat, biaya, atau ruang lingkup CR hanya berlaku pada bagian yang disebutkan; ketentuan lain tetap mengikuti kesepakatan sebelumnya.'])}
${note('Contoh praktis','Mengganti label “Kumpulkan” menjadi “Selesai” tanpa mengubah proses adalah revisi minor. Menambahkan ujian esai dan pemeriksaan manual adalah perubahan mayor. Memperbaiki skor yang salah karena implementasi tidak sesuai rumus yang disahkan adalah perbaikan bug.')}`);

add('penerimaan-dukungan','PENERIMAAN DAN PEMELIHARAAN','UAT, BAST, dan dukungan operasional',`
<h3>Prosedur penerimaan</h3>${ul(['Pelaksana menyerahkan versi uji, daftar perubahan, skenario, dan bukti pengujian. PIC menjalankan UAT berdasarkan U01–U14 dan kriteria baseline.','Temuan dicatat beserta langkah reproduksi, dampak, prioritas, dan bukti. Masalah kritis/tinggi diselesaikan serta diuji ulang sebelum penerimaan.','Masukan minor dihimpun dalam maksimal dua putaran daftar PIC. Temuan bug tetap diperbaiki sampai memenuhi kriteria, sesuai ketentuan penerimaan/pemeliharaan.','BAST ditandatangani setelah UAT lulus, keluaran diterima, dan hasil pemeriksaan produksi disepakati. Isu minor tersisa hanya diperbolehkan dengan daftar dan tenggat tertulis.','Jika review terlambat, jadwal diatur kembali melalui koordinasi; keterlambatan respons tidak dianggap persetujuan otomatis.'])}
<h3>Pemeliharaan korektif 60 hari kalender sejak BAST</h3><p>Mencakup perbaikan cacat terhadap fungsi yang disepakati, analisis insiden atas perubahan yang diterapkan, dan bantuan operasional. Fitur baru, kebijakan baru, perubahan di luar baseline, serta layanan infrastruktur di luar lingkup mengikuti mekanisme CR.</p>
${table(['Prioritas','Contoh','Target respons awal'],[['Kritis','Ujian terhenti luas; jawaban terkonfirmasi hilang; nilai salah secara sistematis.','Maksimal 2 jam kerja.'],['Tinggi','Fungsi utama terganggu tanpa solusi sementara yang memadai.','Maksimal 4 jam kerja.'],['Normal','Gangguan terbatas, tampilan, atau panduan yang tidak menghentikan alur utama.','Maksimal 1 hari kerja.']])}
<p>Jam layanan Senin–Jumat, 09.00–17.00 WIB, di luar hari libur. Respons awal adalah penerimaan dan triase; estimasi penyelesaian mengikuti diagnosis. Pendampingan ujian di luar jam layanan perlu dijadwalkan bersama sebelum ujian.</p>
${note('Informasi laporan insiden','Sampaikan waktu, kode ujian, ID percobaan, dampak, langkah kejadian, dan bukti yang disamarkan. Kredensial dikirim melalui kanal terpisah. Pelaksana memberikan status, solusi sementara bila tersedia, dan hasil verifikasi perbaikan.')}`);

add('data-hak','KEAMANAN DAN SERAH TERIMA','Data, kode, akses, dan kerahasiaan',`
<h3>Pengelolaan data dan kerahasiaan</h3>${ul(['Data akademik, data peserta, jawaban, dan hasil ujian tetap dalam penguasaan klien. Pemanfaatannya dibatasi untuk pekerjaan yang disepakati.','Akses diberikan sesuai kebutuhan peran; data uji memakai data sintetis/disamarkan bila memungkinkan. Data produksi tidak dipublikasikan atau dipakai sebagai materi promosi tanpa izin klien.','Kedua pihak menjaga kerahasiaan akun, konfigurasi, kode, dan informasi operasional yang diterima dalam pekerjaan. Akses personel mengikuti kebutuhan pelaksanaan.','Retensi log, penyimpanan sementara, dan penghapusan salinan kerja disepakati saat awal pekerjaan; data yang masih diperlukan untuk kewajiban yang disepakati ditangani secara terbatas.','Insiden yang diketahui disampaikan segera kepada PIC, dengan langkah pengamanan dan koordinasi penanganan sesuai dampaknya.'])}
<h3>Hak pemanfaatan hasil pekerjaan</h3><p>Kode perubahan yang dibuat khusus, skrip migrasi, konfigurasi contoh tanpa rahasia, dan dokumentasi diserahkan sesuai daftar keluaran. Setelah pembayaran terkait dilunasi, klien dapat menggunakan dan memelihara hasil spesifik proyek sesuai kesepakatan kerja. Komponen yang telah ada dan komponen pihak ketiga mengikuti kepemilikan/lisensi masing-masing; pembatasan yang relevan diberitahukan dalam paket serah terima.</p>
<h3>Penerapan dan pencadangan</h3>${ul(['Sebelum rilis, backup kode/basis data dan uji pemulihan disiapkan bersama PIC infrastruktur. Jadwal rilis menghindari ujian aktif.','Rollback harus menjaga kompatibilitas skema dan transaksi baru. Pemulihan basis data tidak menimpa jawaban terbaru tanpa rekonsiliasi serta persetujuan PIC.','Akun dan lokasi kode/backup diserahkan melalui kanal yang disepakati. Hak akses personel proyek ditinjau atau dicabut setelah kebutuhan berakhir.'])}
${note('Perubahan oleh pihak lain','Jika gangguan dipicu perubahan pihak lain atau infrastruktur di luar lingkup, penyebab diverifikasi bersama. Hal tersebut tidak otomatis menghapus kewajiban pelaksana atas cacat pada hasil pekerjaannya sendiri. Perbaikan tambahan ditawarkan jika memang berada di luar baseline.')}`);

add('kewajiban-risiko','KETENTUAN PELAKSANAAN','Tanggung jawab, penundaan, dan perubahan keadaan',`
${table(['Pihak','Tanggung jawab utama'],[['Pelaksana','Implementasi sesuai baseline, pengujian, koordinasi progres, pengamanan akses kerja, penyampaian risiko, dokumentasi, dan perbaikan cacat sesuai lingkup.'],['Klien / prodi','PIC berwenang, keputusan akademik, kunci/data acuan, konsolidasi masukan, UAT, persetujuan, serta pembayaran sesuai termin.'],['PIC infrastruktur','Izin akses kode/server, lingkungan uji, kapasitas dan jaringan, backup, jadwal rilis, serta ketersediaan layanan yang dikelola klien.']])}
<h3>Penundaan dan ketergantungan</h3><p>Gangguan jaringan/hosting, keterlambatan akses/data/review, perubahan kalender ujian, atau kejadian di luar kendali yang wajar dicatat dan diberitahukan kepada PIC. Dampak waktu serta rencana pemulihan dibahas tertulis. Penundaan tidak otomatis menjadi biaya tambahan; biaya baru harus mengikuti persetujuan CR.</p>
<h3>Penghentian atau pembatalan</h3><p>Jika salah satu pihak meminta penghentian, status pekerjaan, keluaran, biaya yang telah disetujui, dan pembayaran direkonsiliasi. Klien membayar pekerjaan yang telah terverifikasi dan diserahkan serta komitmen pihak ketiga yang sebelumnya disetujui. Sisa uang muka yang belum terpakai dipertanggungjawabkan dan, bila ada kelebihan setelah rekonsiliasi, dikembalikan paling lambat 14 hari kalender sejak hasil rekonsiliasi disepakati.</p>
<h3>Penyelesaian perbedaan pendapat</h3><p>Perbedaan lingkup, mutu, klasifikasi perubahan, atau administrasi dibahas melalui PIC dan diekskalasikan kepada penanggung jawab masing-masing. Para pihak mengupayakan pembahasan paling lambat sepuluh hari kerja sejak isu diterima. Mekanisme lanjutan dituangkan pada SPK/kontrak; aplikasi dan data tidak dijadikan sarana tekanan penagihan.</p>
${note('Acuan dokumen','SPK/kontrak dan addendum yang ditandatangani menjadi acuan utama. CR yang disetujui mengubah bagian yang disebutkan secara khusus. Proposal yang disetujui, baseline G1, dan berita acara melengkapi rincian pelaksanaan. Jika terdapat ketidakselarasan, para pihak menyelaraskannya tertulis sebelum pekerjaan terkait dilanjutkan.')}`);

add('penutup','PENUTUP DAN REFERENSI','Penawaran yang dapat dievaluasi',`
<p>Proposal ini menghubungkan kebutuhan surat dengan pekerjaan, hasil, pengujian, biaya, dan mekanisme persetujuan. Dengan baseline yang jelas dan evaluasi bertahap, pihak pengguna dapat menilai kemajuan serta memeriksa hasil sebelum menerima penerapan sistem.</p><p>CV Jaya Digital Konsultan mengajukan paket jasa senilai <strong>Rp13.000.000</strong> untuk mendukung CorExa yang lebih stabil dan penilaian yang dapat diverifikasi. Langkah awal ialah konfirmasi penawaran, penunjukan PIC, pemeriksaan akses, dan penetapan kickoff.</p>
<h3>Dokumen acuan</h3>${table(['Sumber','Pemanfaatan'],[['Surat permohonan · 2 halaman','061/UM/Ka.Prodi/FEB/X/2026, 20 Oktober 2026: sepuluh kebutuhan, kendala teknis, dan prioritas.'],['Company profile · 29 halaman','Identitas/kontak, akta, AHU, NIB, KBLI, status Sertifikat Standar pada dokumen, dan NPWP.'],['JDK LOGO TERBARU.png','Logo asli yang disediakan pada folder proyek.']])}
<h3>Lampiran yang dapat diisi</h3>${ul(['Lampiran A: Lembar Persetujuan Proposal, terdiri dari identitas/keputusan dan pengesahan/tanda tangan.','Formulir Change Request tersedia terpisah melalui tombol unduh pada website dan digunakan jika ada permintaan perubahan lingkup.','Kolom teks dan pilihan dapat diisi langsung di PDF. Tanda tangan dibubuhkan pada cetakan atau melalui aplikasi penandatanganan PDF yang digunakan para pihak.'])}
${note('Konfirmasi sebelum pelaksanaan','Audit aplikasi belum dilakukan pada tahap penawaran. Teknologi, kondisi kode, ketersediaan riwayat, dan kapasitas infrastruktur dikonfirmasi saat evaluasi. Ruang lingkup atau biaya tidak berubah sepihak; kebutuhan tambahan mengikuti mekanisme CR.')}
<div class="closing-contact"><strong>CV Jaya Digital Konsultan</strong><p>Ryan Wijaya · Direktur<br>0878 4174 9082<br>jaya.digitalkonsultan@gmail.com<br>Jl. Kartini No. 58, Puri Permata Asri Blok B7, Pancoran Mas, Depok 16431</p></div>`);

add('approval-identitas','LAMPIRAN A · LEMBAR PERSETUJUAN 1/2','Identitas dan keputusan klien',`
<p class="small">Acuan: ${terms.documentCode}, revisi ${terms.version}, tanggal ${terms.date}. Lengkapi lembar ini dan pengesahan pada halaman berikutnya.</p>
${labeled('Nama badan hukum PT','client.institusi',{required:true})}${labeled('Nama penanggung jawab','client.nama',{required:true})}${labeled('Jabatan / dasar kewenangan','client.jabatan',{required:true})}${labeled('Alamat PT / unit kerja','client.alamat')}${labeled('Email / telepon PIC','client.kontak')}${labeled('Nomor PO / SPK (bila ada)','client.spk')}
<h3>Keputusan atas penawaran</h3>${radio('client.keputusan','Setuju','Menyetujui penawaran sesuai dokumen acuan.')}${radio('client.keputusan','Setuju_dengan_catatan','Menyetujui dengan catatan yang harus disepakati tertulis sebelum pekerjaan terdampak dimulai.')}${radio('client.keputusan','Belum_disetujui','Belum menyetujui; memerlukan klarifikasi / pembahasan lanjutan.')}
<h3>Ringkasan yang dikonfirmasi</h3>${table(['Komponen','Penawaran'],[['Harga penawaran awal','Rp15.000.000'],['Penyesuaian hasil negosiasi','Pengurangan Rp2.000.000 dari harga penawaran awal.'],['Harga akhir yang disepakati','Rp13.000.000 (tiga belas juta rupiah). Seluruh termin dihitung dari nilai ini.'],['Lingkup','Sepuluh kebutuhan dalam surat, beserta audit, UAT, dokumentasi, pelatihan, dan penerapan.'],['Jadwal / pemeliharaan','Estimasi 8 minggu sejak kesiapan akses/kesepakatan; 60 hari kalender sejak BAST.'],['Termin','50% Rp6.500.000; 30% Rp3.900.000; 20% Rp2.600.000.'],['Revisi dan perubahan','Dua putaran revisi minor; bug baseline ditangani sesuai ketentuan; perubahan mayor berbayar melalui CR tertulis.']])}
${labeled('Perlakuan pajak / administrasi yang disepakati','client.pajak',{height:35,multiline:true,maxLength:300})}
<p class="small">Tidak ada pilihan yang ditandai secara otomatis. Keputusan dengan catatan belum mengizinkan perubahan biaya/jadwal sampai catatannya disepakati para pihak.</p>`,'form-page');

add('approval-pengesahan','LAMPIRAN A · LEMBAR PERSETUJUAN 2/2','Pernyataan dan pengesahan',`
<p>Saya selaku penanggung jawab yang berwenang telah menelaah proposal ${terms.documentCode}, termasuk lingkup, biaya, penerimaan, pemeliharaan, dan aturan perubahan.</p>
${check('client.memahami_lingkup','Telah memahami lingkup dan batas paket jasa Rp13.000.000 beserta termin pembayarannya.')}
${check('client.memahami_perubahan','Telah memahami bahwa perubahan mayor dikenai biaya tambahan dan memerlukan penawaran serta persetujuan tertulis sebelum dikerjakan.')}
${check('client.memahami_bug','Telah memahami perbedaan revisi minor dengan perbaikan bug terhadap baseline; perbaikan bug tidak mengurangi kuota revisi minor.')}
${check('client.kesiapan_pic','Bersedia menunjuk PIC, menyediakan akses/data yang disepakati, dan berpartisipasi dalam UAT serta serah terima.')}
<h3>Catatan / syarat persetujuan klien</h3>${field('client.catatan',{height:92,multiline:true,maxLength:1500})}
${labeled('Rencana tanggal kickoff','client.kickoff')}${labeled('Tempat / tanggal persetujuan','client.tanggal',{required:true})}
<div class="sign-grid"><div><h3>Pihak Klien</h3><p>Perwakilan PT yang berwenang</p><div class="signature-box">Tanda tangan dan stempel bila digunakan</div><label>Nama lengkap</label>${field('client.nama',{required:true})}<label>Jabatan</label>${field('client.jabatan',{required:true})}</div><div><h3>Pihak Pelaksana</h3><p>CV Jaya Digital Konsultan</p><div class="signature-box">Tanda tangan dan stempel perusahaan</div><p class="sign-name"><strong>Ryan Wijaya</strong><br>Direktur</p></div></div>
${note('Pelaksanaan setelah konfirmasi','Pekerjaan dimulai setelah persetujuan para pihak, penyelesaian catatan bila ada, kesiapan akses, serta administrasi/termin awal sesuai kesepakatan. Lembar ini merupakan persetujuan penawaran, bukan berita acara bahwa pekerjaan telah selesai atau tagihan telah lunas.')}`,'form-page');

add('change-form','FORMULIR CHANGE REQUEST','Permintaan perubahan dan biaya tambahan',`
<p class="small">Acuan baseline: ${terms.documentCode}. Formulir ini dipakai sebelum pekerjaan tambahan dilaksanakan dan dapat dilengkapi lampiran rincian.</p>
<div class="form-two">${labeled('Nomor CR','cr.nomor')}${labeled('Tanggal','cr.tanggal')}</div>${labeled('Nama / jabatan pengusul','cr.pengusul')}
<label class="field-label">Kebutuhan / kondisi sebelum dan sesudah perubahan</label>${field('cr.kebutuhan',{height:68,multiline:true,maxLength:1200})}
<label class="field-label">Hasil analisis, kategori, alasan, dan kriteria penerimaan</label>${field('cr.analisis',{height:68,multiline:true,maxLength:1200})}
<label class="field-label">Pekerjaan tambahan, keluaran, dan bagian baseline yang berubah</label>${field('cr.lingkup',{height:68,multiline:true,maxLength:1200})}
<div class="form-two">${labeled('Biaya tambahan disepakati','cr.biaya')}${labeled('Dampak jadwal / tanggal baru','cr.jadwal')}</div>
${labeled('Pajak / termin tambahan','cr.termin',{height:32,multiline:true,maxLength:300})}
<h3>Keputusan CR</h3>${radio('cr.keputusan','Disetujui','Disetujui sesuai lingkup, biaya, dan jadwal di atas.')}${radio('cr.keputusan','Perlu_klarifikasi','Perlu klarifikasi / belum disetujui.')}${radio('cr.keputusan','Ditolak','Ditolak; pekerjaan mengacu baseline terakhir yang disepakati.')}
<div class="sign-grid compact-sign"><div><strong>Persetujuan Klien</strong><div class="signature-box">Tanda tangan dan tanggal</div>${labeled('Nama / jabatan','cr.penandatangan_klien')}</div><div><strong>Persetujuan Pelaksana</strong><div class="signature-box">Tanda tangan dan tanggal</div>${labeled('Nama / jabatan','cr.penandatangan_pelaksana')}</div></div>
<p class="small">Hanya CR yang disetujui tertulis oleh pihak berwenang yang menjadi dasar pekerjaan dan penagihan tambahan. Perbaikan bug baseline tetap mengikuti ketentuan proposal.</p>`,'form-page');

const css=await fs.readFile('content/formal-proposal.css','utf8');
const toc=table(['Bagian','Halaman'],pages.filter(p=>p.id!=='cover'&&p.id!=='daftar-isi'&&p.id!=='change-form').map(p=>[`<a href="#${p.id}">${p.title.replace(/<[^>]+>/g,' ')}</a>`,String(pages.indexOf(p)+1)]),'toc');
const html=`<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Proposal Formal CorExa | CV Jaya Digital Konsultan</title><style>${css}</style></head><body><div class="screen-tools"><strong>Proposal formal CorExa · Rp13.000.000</strong><div><a href="index.html">Buka proposal web</a><a href="Proposal-CorExa-JDK.pdf" download>Unduh PDF formal</a><a href="Lembar-Persetujuan-CorExa.pdf" download>Lembar persetujuan</a></div></div><main>${pages.map((p,i)=>`<section class="sheet ${p.extra}" id="${p.id}" data-page-index="${i}"><header><div class="logo-window"><img src="${logo}" alt="Jaya Digital Konsultan"></div><div class="company-heading"><strong>CV JAYA DIGITAL KONSULTAN</strong><span>Digital Consulting & Technology Delivery</span><small>jaya.digitalkonsultan@gmail.com · 0878 4174 9082</small></div></header><div class="sheet-heading"><p class="kicker">${p.kicker}</p><h1>${p.title}</h1></div><div class="sheet-content">${p.body.replace('{{TOC}}',toc)}</div><footer><span>${terms.documentCode} · Revisi ${terms.version} · ${terms.date}</span><span data-page-label>Halaman ${i+1} / ${pages.length}</span></footer></section>`).join('')}</main></body></html>`;
await fs.mkdir('artifacts',{recursive:true});
await fs.writeFile('artifacts/formal-print-source.html',html);
const publicHtml=html.replace(/<section class="sheet form-page" id="change-form"[\s\S]*?<\/section>/,'').replaceAll(' / '+pages.length,' / '+(pages.length-1));
await fs.writeFile('formal-proposal.html',publicHtml);
await fs.mkdir('artifacts',{recursive:true});
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
let raw,markers,footerMarkers,signatureMarkers;
try{
 const page=await browser.newPage({viewport:{width:1100,height:1200}});
 await page.goto(pathToFileURL(path.resolve('artifacts/formal-print-source.html')).href);
 await page.emulateMedia({media:'print'});
 signatureMarkers=await page.locator('#surat .signature-space, #approval-pengesahan .sign-grid > div:nth-child(2) .signature-box').evaluateAll(elements=>elements.map(element=>{
  const sheet=element.closest('.sheet'), box=element.getBoundingClientRect(), bounds=sheet.getBoundingClientRect();
  return {page:Number(sheet.dataset.pageIndex),x:box.x-bounds.x,y:box.y-bounds.y,width:box.width,height:box.height,sheetWidth:bounds.width};
 }));
 const layout=await page.evaluate(()=>[...document.querySelectorAll('.sheet')].map(s=>{const content=s.querySelector('.sheet-content').getBoundingClientRect(),footer=s.querySelector('footer').getBoundingClientRect(),rect=s.getBoundingClientRect();return{id:s.id,contentBottom:Math.round(content.bottom-rect.top),footerTop:Math.round(footer.top-rect.top),overflow:content.bottom+7>footer.top||footer.bottom>rect.bottom-12};}));
 await fs.writeFile('artifacts/formal-layout.json',JSON.stringify(layout,null,2));
 const overflows=layout.filter(p=>p.overflow);assert.equal(overflows.length,0,'Formal page overflow: '+JSON.stringify(overflows));
 markers=await page.evaluate(()=>[...document.querySelectorAll('[data-pdf-field]')].map(e=>{const s=e.closest('.sheet'),r=e.getBoundingClientRect(),p=s.getBoundingClientRect();return{name:e.dataset.pdfField,type:e.dataset.fieldType,option:e.dataset.option,multiline:e.dataset.multiline==='true',required:e.dataset.required==='true',maxLength:Number(e.dataset.maxLength||160),page:Number(s.dataset.pageIndex),x:r.left-p.left,y:r.top-p.top,width:r.width,height:r.height,sheetWidth:p.width,sheetHeight:p.height};}));
 footerMarkers=await page.evaluate(()=>[...document.querySelectorAll('[data-page-label]')].map(e=>{const s=e.closest('.sheet'),r=e.getBoundingClientRect(),p=s.getBoundingClientRect();return{page:Number(s.dataset.pageIndex),x:r.left-p.left,y:r.top-p.top,width:r.width,height:r.height,sheetWidth:p.width,sheetHeight:p.height};}));
 raw=await page.pdf({format:'A4',preferCSSPageSize:true,printBackground:true,displayHeaderFooter:false});
 await fs.writeFile('artifacts/formal-raw.pdf',raw);
 for(const id of ['cover','biaya','klasifikasi-perubahan','change-request','approval-identitas','approval-pengesahan','change-form'])await page.locator('#'+id).screenshot({path:`artifacts/formal-${id}.png`});
}finally{await browser.close();}

async function exportWithForms(indices,filename,title,signed=false){
 const pdf=await PDFDocument.create();const original=await PDFDocument.load(raw);
 assert.equal(original.getPageCount(),pages.length,'PDF page count must match formal source');
 for(const copied of await pdf.copyPages(original,indices))pdf.addPage(copied);
 const form=pdf.getForm(),font=await pdf.embedFont(StandardFonts.Helvetica);
 const created=new Map();let widgetCount=0;
 for(const marker of markers){const newIndex=indices.indexOf(marker.page);if(newIndex<0)continue;const page=pdf.getPage(newIndex),scale=page.getWidth()/marker.sheetWidth;
  const rect={x:marker.x*scale,y:page.getHeight()-(marker.y+marker.height)*scale,width:marker.width*scale,height:marker.height*scale,borderWidth:.5,borderColor:rgb(.66,.73,.79),backgroundColor:rgb(1,1,1),textColor:rgb(.12,.22,.32)};
  let f=created.get(marker.name);
  if(!f){f=marker.type==='checkbox'?form.createCheckBox(marker.name):marker.type==='radio'?form.createRadioGroup(marker.name):form.createTextField(marker.name);created.set(marker.name,f);if(marker.required)f.enableRequired();if(marker.type==='text'){f.setMaxLength(marker.maxLength);if(marker.multiline)f.enableMultiline();}}
  if(marker.type==='radio')f.addOptionToPage(marker.option,page,rect);else f.addToPage(page,rect);if(marker.type==='text')f.setFontSize(10);
  widgetCount++;
 }
 form.updateFieldAppearances(font);
 if(signed){
  const signature=await pdf.embedPng(await fs.readFile('TTD-RYAN.png'));
  for(const marker of signatureMarkers){
   const index=indices.indexOf(marker.page);
   if(index<0)continue;
   const page=pdf.getPage(index), scale=page.getWidth()/marker.sheetWidth;
   const size=signature.scaleToFit(115,marker.height*scale-8);
   const y=page.getHeight()-(marker.y+marker.height)*scale;
   const boxWidth=marker.page===1?180:marker.width*scale-4;
   page.drawRectangle({x:marker.x*scale+1,y:y+2,width:boxWidth,height:marker.height*scale-4,color:rgb(1,1,1)});
   page.drawImage(signature,{x:marker.x*scale+(boxWidth-size.width)/2,y:y+(marker.height*scale-size.height)/2,...size});
  }
 }
 if(indices.length!==pages.length){for(let i=0;i<indices.length;i++){const marker=footerMarkers[indices[i]],page=pdf.getPage(i),scale=page.getWidth()/marker.sheetWidth;
  page.drawRectangle({x:marker.x*scale-25,y:page.getHeight()-(marker.y+marker.height)*scale-3,width:marker.width*scale+30,height:marker.height*scale+7,color:rgb(1,1,1)});
  page.drawText(`Halaman ${i+1} / ${indices.length}`,{x:marker.x*scale,y:page.getHeight()-(marker.y+marker.height)*scale+2,size:7,font,color:rgb(.4,.47,.54)});
 }}
 pdf.setTitle(title);pdf.setAuthor('CV Jaya Digital Konsultan');pdf.setSubject(`${terms.documentCode} | Evaluasi, Perbaikan, dan Pengembangan Sistem CorExa`);pdf.setKeywords(['CorExa','Proposal','Rp13.000.000','Perubahan mayor','Persetujuan klien']);pdf.setCreator('Jaya Digital Konsultan - Proposal Export');
 await fs.writeFile(filename,await pdf.save());
 return{file:filename,pages:pdf.getPageCount(),fields:created.size,widgets:widgetCount};
}
const approvalIndices=pages.map((p,i)=>p.id.startsWith('approval-')?i:-1).filter(i=>i>=0);
const crIndices=[pages.findIndex(p=>p.id==='change-form')];
const proposalIndices=pages.map((_,i)=>i).filter(i=>!crIndices.includes(i));
const exports=[];
exports.push(await exportWithForms(proposalIndices,'Proposal-CorExa-JDK.pdf','Proposal Formal CorExa - CV Jaya Digital Konsultan'));
exports.push(await exportWithForms(approvalIndices,'Lembar-Persetujuan-CorExa.pdf','Lembar Persetujuan Proposal CorExa'));
exports.push(await exportWithForms(crIndices,'Form-Perubahan-Lingkup-CorExa.pdf','Formulir Change Request CorExa'));
await exportWithForms([pages.findIndex(p=>p.id==='jadwal')],'Roadmap-CorExa.pdf','Roadmap Pelaksanaan CorExa');
if(process.argv.includes('--signed')){
 await exportWithForms(approvalIndices,'artifacts/Form-Konfirmasi-PT-CorExa-Tertandatangani.pdf','Formulir Konfirmasi PT - CorExa',true);
 await exportWithForms(proposalIndices,'artifacts/Proposal-CorExa-Tertandatangani.pdf','Proposal CorExa - Salinan Bertanda Tangan Pelaksana',true);
}
for(const out of exports){const doc=await getDocument({data:new Uint8Array(await fs.readFile(out.file)),useSystemFonts:true}).promise;assert.equal(doc.numPages,out.pages);let text='';for(let i=1;i<=doc.numPages;i++){const page=await doc.getPage(i),content=(await page.getTextContent()).items.map(v=>v.str).join(' ');assert(content.length>100,`Blank PDF page ${out.file}:${i}`);text+=content+'\n';}if(out.file==='Proposal-CorExa-JDK.pdf'){assert(text.includes('13.000.000'));assert(text.includes('perubahan mayor'));assert(text.includes('U14'));}const parsed=await PDFDocument.load(await fs.readFile(out.file));assert.equal(parsed.getForm().getFields().length,out.fields);}
await fs.writeFile('artifacts/formal-export.json',JSON.stringify({documentCode:terms.documentCode,pageIds:pages.map(p=>p.id),exports,markers},null,2));
console.log(JSON.stringify({formalExports:exports,status:'passed'},null,2));
