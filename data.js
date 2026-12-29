// Data kurasi donghua legal — LianHua Donghua
// Seluruh tautan mengarah ke platform resmi/berlisensi (WeTV, Bstation/Bilibili, iQIYI, Youku).
// Data jumlah penonton mingguan & statistik trending adalah estimasi kurasi untuk tampilan antarmuka.

const LEGAL_PLATFORMS = {
  WeTV: {
    name: "WeTV",
    badge: "WeTV Official",
    homeUrl: "https://wetv.vip/id",
    youtubeUrl: "https://www.youtube.com/@WeTVIndonesia",
    color: "#2ec4b6",
    note: "Tersedia gratis bertahap & VIP resmi Tencent Video (Battle Through the Heavens, Swallowed Star, Soul Land 2, Perfect World)."
  },
  Bstation: {
    name: "Bstation",
    badge: "Bstation / Bilibili",
    homeUrl: "https://www.bilibili.tv/id",
    youtubeUrl: "https://www.youtube.com/@MadeByBilibili",
    color: "#38bdf8",
    note: "Lisensi resmi Bilibili dengan Sub Indo rapi (Link Click, A Record of a Mortal's Journey)."
  },
  Youku: {
    name: "Youku",
    badge: "Youku Official",
    homeUrl: "https://www.youku.tv/",
    youtubeUrl: "https://www.youtube.com/@YOUKUIndonesia",
    color: "#fb923c",
    note: "Tersedia di Youku International & YouTube resmi Youku Indonesia (The Great Journey of Teenagers)."
  },
  iQIYI: {
    name: "iQIYI",
    badge: "iQIYI Official",
    homeUrl: "https://www.iq.com/?lang=id_id",
    youtubeUrl: "https://www.youtube.com/@iQIYI",
    color: "#4ade80",
    note: "Streaming legal iQIYI International Sub Indo untuk judul seperti Against the Gods, The Great Ruler & Dragon Prince Yuan."
  }
};

const RESOLUTIONS = [
  { id: "360p", label: "360p", desc: "Hemat Kuota", width: 640, height: 360, bitrate: "0.7 Mbps", blur: 1.4 },
  { id: "480p", label: "480p", desc: "Kualitas SD", width: 854, height: 480, bitrate: "1.4 Mbps", blur: 0.6 },
  { id: "720p", label: "720p HD", desc: "Maksimal", width: 1280, height: 720, bitrate: "2.4 Mbps", blur: 0 }
];

const DAYS_ID = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const SCHEDULE_DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];

const GENRE_LIST = [
  "Semua",
  "Aksi",
  "Kultivasi",
  "Xianxia",
  "Wuxia",
  "Fantasi",
  "Sci-Fi",
  "Misteri",
  "Thriller",
  "Bela Diri",
  "Petualangan",
  "Romantis",
  "Drama",
  "Komedi",
  "Sejarah",
  "Supernatural"
];

const DONGHUA_CATALOG = [
  {
    id: "battle-through-the-heavens",
    slug: "btth",
    title: "Battle Through the Heavens",
    altTitle: "Doupo Cangqiong",
    hanzi: "斗破苍穹",
    year: 2026,
    season: "Season 5 (Nianfan)",
    type: "3D CGI",
    status: "Ongoing",
    rating: 9.4,
    episodes: 162,
    latestEp: "Ep. 162",
    duration: "22 mnt",
    platform: "WeTV",
    watchUrl: "https://wetv.vip/id/search?q=Battle%20Through%20the%20Heavens",
    studio: "Motion Magic",
    genres: ["Aksi", "Kultivasi", "Fantasi", "Petualangan", "Bela Diri"],
    image: "assets/btth.jpg",
    featured: true,
    accent: "#ff6b35",
    trendingRank: 1,
    trendDelta: "↑ #1",
    weeklyViews: 1480000,
    weeklyViewsLabel: "1,48 jt penonton",
    scheduleDay: "Minggu",
    scheduleTime: "10:00 WIB",
    subIndo: true,
    audio: "Mandarin",
    synopsis:
      "Xiao Yan, mantan jenius klan yang kehilangan kekuatannya selama tiga tahun, bangkit kembali bersama roh alkemis Yao Lao. Dengan Api Surgawi di tangannya, ia menantang sekte-sekte terkuat demi memulihkan kehormatan keluarganya.",
    episodeList: [
      { num: 160, title: "Api Teratai di Puncak Awan", duration: "22:14" },
      { num: 161, title: "Benturan Tiga Tetua Sekte", duration: "21:48" },
      { num: 162, title: "Janji Tiga Tahun yang Terbayar", duration: "23:05" }
    ],
    subtitles: [
      { start: 0, end: 5, id: "Langit Benua Dou Qi mulai memerah di atas Puncak Kabut.", py: "Dou qi dalu de tiankong zai yun feng zhi shang ran hong." },
      { start: 5, end: 11, id: "Xiao Yan: \"Tiga tahun lalu aku dipermalukan, hari ini api ini yang bicara.\"", py: "Xiao Yan: \"San nian qian de chiru, jinri you zhe yihuo lai suan!\"" },
      { start: 11, end: 17, id: "Yao Lao: \"Tenangkan jiwamu. Satukan dua Api Surgawi dengan sempurna.\"", py: "Yao Lao: \"Ningshen jingqi, jiang liang zhong yihuo ronghe weiyi.\"" },
      { start: 17, end: 23, id: "Gelombang energi keemasan membelah awan badai di seluruh lembah.", py: "Jinse de nengliang bo siliele zhengge shangu de leiyun." },
      { start: 23, end: 30, id: "Pratinjau selesai. Lanjutkan episode penuh secara legal di WeTV Official.", py: "Yugao jieshu. Qing qianwang WeTV guanfang guankan zhengpian." }
    ]
  },
  {
    id: "swallowed-star",
    slug: "swallowed-star",
    title: "Swallowed Star",
    altTitle: "Tunshi Xingkong",
    hanzi: "吞噬星空",
    year: 2026,
    season: "Season 4 (Nianfan)",
    type: "3D CGI",
    status: "Ongoing",
    rating: 9.3,
    episodes: 188,
    latestEp: "Ep. 188",
    duration: "21 mnt",
    platform: "WeTV",
    watchUrl: "https://wetv.vip/id/search?q=Swallowed%20Star",
    studio: "Sparkly Key Animation",
    genres: ["Sci-Fi", "Aksi", "Kultivasi", "Petualangan"],
    image: "assets/swallowed-star.jpg",
    featured: true,
    accent: "#38bdf8",
    trendingRank: 2,
    trendDelta: "↑ 2",
    weeklyViews: 1210000,
    weeklyViewsLabel: "1,21 jt penonton",
    scheduleDay: "Selasa",
    scheduleTime: "10:00 WIB",
    subIndo: true,
    audio: "Mandarin",
    synopsis:
      "Pasca bencana virus RR yang mengubah fauna Bumi menjadi monster raksasa, Luo Feng melangkah dari pejuang muda menjadi pelindung galaksi dengan senjata telekinesis dan armor mecha generasi terbaru.",
    episodeList: [
      { num: 186, title: "Gerbang Bintang Sektor Luar", duration: "20:52" },
      { num: 187, title: "Ujian Armada Perak", duration: "21:30" },
      { num: 188, title: "Sinyal dari Peradaban Kuno", duration: "22:11" }
    ],
    subtitles: [
      { start: 0, end: 5, id: "Orbit Bumi, sektor pertahanan 07. Semua bilah terbang aktif.", py: "Diqiu guidao, di 07 fangyu qu. Feidao quanbu jiuxu." },
      { start: 5, end: 11, id: "Babata: \"Luo Feng, energi bintang di depan melebihi batas radar!\"", py: "Babata: \"Luo Feng, qianfang hengxing nengliang chaozai!\"" },
      { start: 11, end: 17, id: "Luo Feng: \"Selama umat manusia masih bertahan, aku tak akan mundur.\"", py: "Luo Feng: \"Zhiyao renlei hai zai, wo jiu juebu houtui.\"" },
      { start: 17, end: 23, id: "Formasi sembilan pedang menembus medan gravitasi di ruang hampa.", py: "Jiu bing feidao chuanpo le xukong zhong de yinli chang." },
      { start: 23, end: 30, id: "Tonton kualitas penuh dan legal di aplikasi atau situs resmi WeTV.", py: "Qing zai WeTV guanfang guankan wanzheng juji." }
    ]
  },
  {
    id: "link-click",
    slug: "link-click",
    title: "Link Click",
    altTitle: "Shiguang Dailiren",
    hanzi: "时光代理人",
    year: 2026,
    season: "Season 3",
    type: "2D",
    status: "Ongoing",
    rating: 9.5,
    episodes: 24,
    latestEp: "Ep. 24",
    duration: "24 mnt",
    platform: "Bstation",
    watchUrl: "https://www.bilibili.tv/id/search-result?q=Link%20Click",
    studio: "Studio LAN",
    genres: ["Misteri", "Thriller", "Supernatural", "Drama"],
    image: "assets/link-click.jpg",
    featured: true,
    accent: "#f59e0b",
    trendingRank: 3,
    trendDelta: "↑ 1",
    weeklyViews: 1090000,
    weeklyViewsLabel: "1,09 jt penonton",
    scheduleDay: "Jumat",
    scheduleTime: "20:00 WIB",
    subIndo: true,
    audio: "Mandarin",
    synopsis:
      "Di sebuah studio foto kecil bernama Time Photo Studio, Cheng Xiaoshi dan Lu Guang memiliki kemampuan rahasia: masuk ke dalam sebuah foto untuk memenuhi permintaan klien—namun dilarang mengubah masa lalu.",
    episodeList: [
      { num: 22, title: "Catatan di Balik Hujan Tengah Malam", duration: "24:10" },
      { num: 23, title: "Dua Belas Jam yang Terbalik", duration: "23:44" },
      { num: 24, title: "Bingkai Terakhir di Atap Kota", duration: "25:18" }
    ],
    subtitles: [
      { start: 0, end: 5, id: "Lu Guang: \"Ingat tiga aturan: jangan ubah masa lalu, jangan tanya masa depan.\"", py: "Lu Guang: \"Jizhu san tiao guize: buyao gaibian guoqu.\"" },
      { start: 5, end: 11, id: "Suara rintik hujan memantulkan bayangan neon di jalan kota tua.", py: "Yusheng yingzhao zhe laojie shang de nihong dengguang." },
      { start: 11, end: 17, id: "Cheng Xiaoshi: \"Satu jepretan lagi... aku cuma ingin menolong mereka!\"", py: "Cheng Xiaoshi: \"Zai yi miao... wo zhi shi xiang jiu tamen!\"" },
      { start: 17, end: 23, id: "Jarum jam emas berdetak mundur. Waktu tinggal tiga menit.", py: "Jinse shizhen kaishi daozhuan, jin sheng san fenzhong." },
      { start: 23, end: 30, id: "Nikmati penayangan resmi Sub Indo di Bstation (Bilibili).", py: "Qing qianwang Bilibili guanfang pingtai guankan." }
    ]
  },
  {
    id: "soul-land-2",
    slug: "soul-land-2",
    title: "Soul Land 2: Peerless Tang Sect",
    altTitle: "Douluo Dalu II",
    hanzi: "斗罗大陆II绝世唐门",
    year: 2026,
    season: "Ongoing",
    type: "3D CGI",
    status: "Ongoing",
    rating: 9.1,
    episodes: 126,
    latestEp: "Ep. 126",
    duration: "21 mnt",
    platform: "WeTV",
    watchUrl: "https://wetv.vip/id/search?q=Soul%20Land%202",
    studio: "Sparkly Key Animation",
    genres: ["Fantasi", "Aksi", "Bela Diri", "Romantis", "Petualangan"],
    image: "assets/soul-land-2.jpg",
    featured: false,
    accent: "#60a5fa",
    trendingRank: 4,
    trendDelta: "↑ 3",
    weeklyViews: 870000,
    weeklyViewsLabel: "870 rb penonton",
    scheduleDay: "Sabtu",
    scheduleTime: "10:00 WIB",
    subIndo: true,
    audio: "Mandarin",
    synopsis:
      "Sepuluh ribu tahun setelah era Tang San, Huo Yuhao bergabung dengan Akademi Shrek untuk membangkitkan kembali kejayaan Sekte Tang lewat kekuatan roh mata dan teknologi alat jiwa.",
    episodeList: [
      { num: 124, title: "Turnamen Akademi Benua", duration: "20:45" },
      { num: 125, title: "Perpaduan Dua Roh Jiwa", duration: "21:18" },
      { num: 126, title: "Cahaya Shrek di Hutan Bintang", duration: "21:54" }
    ],
    subtitles: [
      { start: 0, end: 5, id: "Hutan Bintang Dou berkilau di bawah lindungan cahaya roh.", py: "Xingdou da senlin zai hunli guanghui zhong shanyao." },
      { start: 5, end: 11, id: "Huo Yuhao: \"Sekte Tang mungkin kecil hari ini, tapi semangatnya abadi.\"", py: "Huo Yuhao: \"Tangmen de jingshen yongyuan buhui xiaoshi.\"" },
      { start: 11, end: 17, id: "Cincin roh keemasan muncul mengelilingi tubuh sang pejuang muda.", py: "Jinse hunhuan huanhuan shengqi, zhaoliang zhengpian yekong." },
      { start: 17, end: 23, id: "Rekan setim Shrek maju serempak menghadapi serangan besar.", py: "Shilaike de huoban men bingjian yingzhan qiangdi." },
      { start: 23, end: 30, id: "Tonton episode resminya hanya di platform legal WeTV.", py: "Qing tongguo WeTV guanfang qudao guankan." }
    ]
  },
  {
    id: "perfect-world",
    slug: "perfect-world",
    title: "Perfect World",
    altTitle: "Wanmei Shijie",
    hanzi: "完美世界",
    year: 2026,
    season: "Nianfan",
    type: "3D CGI",
    status: "Ongoing",
    rating: 9.0,
    episodes: 242,
    latestEp: "Ep. 242",
    duration: "21 mnt",
    platform: "WeTV",
    watchUrl: "https://wetv.vip/id/search?q=Perfect%20World",
    studio: "Foch Film",
    genres: ["Fantasi", "Aksi", "Kultivasi", "Petualangan"],
    image: "assets/perfect-world.jpg",
    featured: false,
    accent: "#eab308",
    trendingRank: 5,
    trendDelta: "↓ 1",
    weeklyViews: 810000,
    weeklyViewsLabel: "810 rb penonton",
    scheduleDay: "Senin",
    scheduleTime: "10:00 WIB",
    subIndo: true,
    audio: "Mandarin",
    synopsis:
      "Lahir dari desa batu yang sederhana, Shi Hao memiliki tulang kuno luar biasa. Dari petarung bocah yang jenaka, ia tumbuh menembus badai dunia dewa demi melindungi orang-orang yang dicintainya.",
    episodeList: [
      { num: 240, title: "Tombak Petir di Puncak Badai", duration: "21:00" },
      { num: 241, title: "Rahasia Makam Kuno", duration: "21:33" },
      { num: 242, title: "Gema Guntur Sembilan Langit", duration: "22:02" }
    ],
    subtitles: [
      { start: 0, end: 5, id: "Awan petir bergulung keras saat bayangan binatang purba bangkit.", py: "Leiyun fangun, shanggu xiongshou de shenying fuxian." },
      { start: 5, end: 11, id: "Shi Hao: \"Tak peduli sekuat apa dewa di atas sana, aku tetap bertarung!\"", py: "Shi Hao: \"Buguan shenming you duo qiang, wo dou yao yizhan daodi!\"" },
      { start: 11, end: 17, id: "Kilatan emas menyambar puncak pegunungan tanpa henti.", py: "Jinse shandian siliele tianjie de hei'an." },
      { start: 17, end: 23, id: "Langkah kaki sang pendekar bergema melintasi awan badai.", py: "Shaonian de zhanyi zai fengbao zhong ranshao." },
      { start: 23, end: 30, id: "Dukung kreator dengan menonton legal di WeTV Official.", py: "Zhichi zhengban, qing qianwang WeTV." }
    ]
  },
  {
    id: "mortals-journey",
    slug: "mortals-journey",
    title: "A Record of a Mortal's Journey",
    altTitle: "Fanren Xiu Xian Zhuan",
    hanzi: "凡人修仙传",
    year: 2026,
    season: "Season 3",
    type: "3D CGI",
    status: "Ongoing",
    rating: 9.4,
    episodes: 138,
    latestEp: "Ep. 138",
    duration: "23 mnt",
    platform: "Bstation",
    watchUrl: "https://www.bilibili.tv/id/search-result?q=Mortal%20Journey%20to%20Immortality",
    studio: "Wonder Cat Animation",
    genres: ["Xianxia", "Kultivasi", "Petualangan", "Drama"],
    image: "assets/mortals-journey.jpg",
    featured: false,
    accent: "#10b981",
    trendingRank: 6,
    trendDelta: "Baru",
    weeklyViews: 760000,
    weeklyViewsLabel: "760 rb penonton",
    scheduleDay: "Kamis",
    scheduleTime: "19:00 WIB",
    subIndo: true,
    audio: "Mandarin",
    synopsis:
      "Han Li adalah pemuda desa sederhana dengan akar spiritual biasa. Berkat kewaspadaan tinggi, strategi matang, dan botol giok misterius, ia perlahan mendaki dunia kultivasi yang penuh intrik.",
    episodeList: [
      { num: 136, title: "Alkimia di Lembah Bambu", duration: "22:50" },
      { num: 137, title: "Tujuh Pedang Formasi Giok", duration: "23:12" },
      { num: 138, title: "Kabut Pagi di Negeri Laut", duration: "23:40" }
    ],
    subtitles: [
      { start: 0, end: 5, id: "Pagi yang tenang di atas sungai berkabut Pegunungan Karst.", py: "Chenwu longzhao zhe qingshan bishui zhi jian." },
      { start: 5, end: 11, id: "Han Li: \"Dalam dunia kultivasi, satu langkah salah bisa fatal.\"", py: "Han Li: \"Xiuxian zhi lu, yibu zoucuo bian shi wanjie bufu.\"" },
      { start: 11, end: 17, id: "Cahaya hijau lembut memancar dari formasi pedang giok di udara.", py: "Qingse jianguang zai kongzhong jucheng dazhen." },
      { start: 17, end: 23, id: "Tak ada jalan pintas—hanya kesabaran dan tekad yang tak tergoyahkan.", py: "Weiyou ken chiku, fang neng dengding changsheng." },
      { start: 23, end: 30, id: "Tonton episode resmi Sub Indo di Bstation atau Youku.", py: "Qing zai Bstation huo Youku guanfang guankan." }
    ]
  },
  {
    id: "shrouding-the-heavens",
    slug: "shrouding-the-heavens",
    title: "Shrouding the Heavens",
    altTitle: "Zhe Tian",
    hanzi: "遮天",
    year: 2026,
    season: "Nianfan",
    type: "3D CGI",
    status: "Ongoing",
    rating: 8.9,
    episodes: 108,
    latestEp: "Ep. 108",
    duration: "21 mnt",
    platform: "WeTV",
    watchUrl: "https://wetv.vip/id/search?q=Shrouding%20the%20Heavens",
    studio: "Original Force",
    genres: ["Xianxia", "Sci-Fi", "Petualangan", "Aksi"],
    image: "assets/shrouding-the-heavens.jpg",
    featured: false,
    accent: "#a855f7",
    trendingRank: null,
    weeklyViews: 680000,
    weeklyViewsLabel: "680 rb penonton",
    scheduleDay: "Rabu",
    scheduleTime: "10:00 WIB",
    subIndo: true,
    audio: "Mandarin",
    synopsis:
      "Sembilan naga raksasa menarik peti perunggu kuno melintasi ruang angkasa menuju Gunung Tai. Ye Fan dan teman-temannya terlempar ke bintang asing penuh legenda dan kultivasi kuno.",
    episodeList: [
      { num: 106, title: "Sembilan Naga di Celah Galaksi", duration: "21:10" },
      { num: 107, title: "Warisan Peti Perunggu", duration: "21:28" },
      { num: 108, title: "Gerbang Bintang di Ujung Kabut", duration: "22:01" }
    ],
    subtitles: [
      { start: 0, end: 5, id: "Naga perunggu kuno meluncur menembus lautan bintang.", py: "Jiu long laguan, chuanyue wuyin xingkong." },
      { start: 5, end: 11, id: "Ye Fan: \"Di mana sebenarnya tempat ini? Gerbang bintang itu terbuka!\"", py: "Ye Fan: \"Zhe daodi shi nali? Xingmen dakai le!\"" },
      { start: 11, end: 17, id: "Gerbang emas kuno memancarkan cahaya megah di atas puncak gunung.", py: "Jinse xingmen zai shandian zhi shang shanyao." },
      { start: 17, end: 23, id: "Perjalanan kultivasi lintas galaksi baru saja dimulai.", py: "Kuayue xinghe de xiuxing zhi lu jijiang qicheng." },
      { start: 23, end: 30, id: "Tonton episode penuh resmi Sub Indo di WeTV.", py: "Qing qianwang WeTV guanfang pingtai." }
    ]
  },
  {
    id: "great-journey",
    slug: "great-journey",
    title: "The Great Journey of Teenagers",
    altTitle: "Shaonian Ge Xing",
    hanzi: "少年歌行",
    year: 2025,
    season: "Season 3",
    type: "3D CGI",
    status: "Tamat",
    rating: 9.1,
    episodes: 26,
    latestEp: "Ep. 26 (Tamat)",
    duration: "22 mnt",
    platform: "Youku",
    watchUrl: "https://www.youku.tv/search?q=The%20Great%20Journey%20of%20Teenagers",
    studio: "CG Year",
    genres: ["Wuxia", "Bela Diri", "Komedi", "Petualangan", "Sejarah"],
    image: "assets/great-journey.jpg",
    featured: false,
    accent: "#e11d48",
    trendingRank: null,
    weeklyViews: 640000,
    weeklyViewsLabel: "640 rb penonton",
    scheduleDay: "Rabu",
    scheduleTime: "18:00 WIB",
    subIndo: true,
    audio: "Mandarin",
    synopsis:
      "Xiao Se sang pemilik penginapan pemalas, Lei Wujie yang polos dan berapi-api, serta biksu muda Wu Xin terseret dalam rahasia dunia persilatan yang mengguncang kekaisaran.",
    episodeList: [
      { num: 24, title: "Lentera Merah di Atas Salju", duration: "21:44" },
      { num: 25, title: "Tiga Pendekar Kota Salju", duration: "22:30" },
      { num: 26, title: "Langkah Awal Menuju Ibu Kota", duration: "24:05" }
    ],
    subtitles: [
      { start: 0, end: 5, id: "Salju turun perlahan menerangi lentera merah di atap pagoda.", py: "Feixue piaoluo zai hong denglong yingzhao de wuyan shang." },
      { start: 5, end: 11, id: "Lei Wujie: \"Kita berangkat menuju Kota Salju Yue sekarang!\"", py: "Lei Wujie: \"Women zhe jiu qu Xueyue Cheng!\"" },
      { start: 11, end: 17, id: "Xiao Se: \"Tenang dulu, bayar dulu tagihan penginapanmu.\"", py: "Xiao Se: \"Xian ba wo de fangqian jiele zai shuo.\"" },
      { start: 17, end: 23, id: "Pedang perak berkilau memotong dinginnya angin musim dingin.", py: "Yinjian hanguang huapo dongye de chenji." },
      { start: 23, end: 30, id: "Tersedia legal di Youku International & YouTube resmi Youku.", py: "Qing qianwang Youku guanfang guankan." }
    ]
  }
];
