/**
 * ============================================================================
 * UangKu - Google Apps Script Backend (Code.gs)
 * ============================================================================
 * Database: Google Sheets (5 tabs):
 *   1. Users        : [user_id, nama, email, password, lokasi, uang_saku_awal, budget_harian, target_tabungan]
 *   2. Transaksi    : [id, user_id, tipe, kategori, nominal, tanggal, catatan]
 *   3. Tabungan     : [id, user_id, nominal_setoran, tanggal, catatan]
 *   4. Warung_Murah : [id, nama_warung, kategori_tempat, jarak, harga_mulai, latitude, longitude, image_url]
 *   5. Notifikasi   : [id, user_id, judul, pesan, tipe, tanggal, is_read]
 *
 * Cara Deploy:
 *   1. Buka https://script.google.com atau Google Sheets -> Extensions -> Apps Script
 *   2. Paste seluruh kode ini ke Code.gs
 *   3. Jalankan fungsi seedDummyData() sekali dari editor Apps Script (Run -> seedDummyData)
 *   4. Deploy -> New deployment -> Web app -> Execute as: Me -> Who has access: Anyone
 *   5. Copy Web App URL ke NEXT_PUBLIC_APPS_SCRIPT_URL di .env.local
 * ============================================================================
 */

var SHEETS = {
  USERS: "Users",
  TRANSAKSI: "Transaksi",
  TABUNGAN: "Tabungan",
  WARUNG: "Warung_Murah",
  NOTIFIKASI: "Notifikasi",
};

var HEADERS = {
  Users: [
    "user_id",
    "nama",
    "email",
    "password",
    "lokasi",
    "uang_saku_awal",
    "budget_harian",
    "target_tabungan",
  ],
  Transaksi: [
    "id",
    "user_id",
    "tipe",
    "kategori",
    "nominal",
    "tanggal",
    "catatan",
  ],
  Tabungan: ["id", "user_id", "nominal_setoran", "tanggal", "catatan"],
  Warung_Murah: [
    "id",
    "nama_warung",
    "kategori_tempat",
    "jarak",
    "harga_mulai",
    "latitude",
    "longitude",
    "image_url",
  ],
  Notifikasi: [
    "id",
    "user_id",
    "judul",
    "pesan",
    "tipe",
    "tanggal",
    "is_read",
  ],
};

function getSpreadsheet() {
  return SpreadsheetApp.getActiveSpreadsheet();
}

function getOrCreateSheet(name) {
  var ss = getSpreadsheet();
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    var header = HEADERS[name];
    if (header) {
      sheet.appendRow(header);
      sheet.getRange(1, 1, 1, header.length).setFontWeight("bold");
    }
  } else if (sheet.getLastRow() === 0 && HEADERS[name]) {
    sheet.appendRow(HEADERS[name]);
    sheet.getRange(1, 1, 1, HEADERS[name].length).setFontWeight("bold");
  }
  return sheet;
}

function sheetToObjects(sheet) {
  var values = sheet.getDataRange().getValues();
  if (values.length <= 1) return [];
  var headers = values[0];
  var rows = [];
  for (var i = 1; i < values.length; i++) {
    var rowObj = {};
    var isEmpty = true;
    for (var j = 0; j < headers.length; j++) {
      var val = values[i][j];
      if (val !== "" && val !== null && val !== undefined) {
        isEmpty = false;
      }
      if (val instanceof Date) {
        val = Utilities.formatDate(
          val,
          Session.getScriptTimeZone(),
          "yyyy-MM-dd"
        );
      }
      rowObj[headers[j]] = val;
    }
    if (!isEmpty) {
      rows.push(rowObj);
    }
  }
  return rows;
}

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function generateId(prefix) {
  return (
    prefix +
    "_" +
    new Date().getTime() +
    "_" +
    Math.floor(Math.random() * 1000)
  );
}

function todayISO() {
  return Utilities.formatDate(
    new Date(),
    Session.getScriptTimeZone(),
    "yyyy-MM-dd"
  );
}

function sanitizeUser(user) {
  if (!user) return null;
  return {
    user_id: String(user.user_id),
    nama: String(user.nama || ""),
    email: String(user.email || ""),
    lokasi: String(user.lokasi || "Yogyakarta"),
    uang_saku_awal: Number(user.uang_saku_awal || 0),
    budget_harian: Number(user.budget_harian || 0),
    target_tabungan: Number(user.target_tabungan || 1000000),
  };
}

/**
 * HTTP GET handler
 */
function doGet(e) {
  try {
    var params = (e && e.parameter) || {};
    var action = params.action || "ping";

    switch (action) {
      case "ping":
        return jsonResponse({
          success: true,
          message: "UangKu Apps Script API is running",
        });
      case "get_dashboard":
        return jsonResponse(handleGetDashboard(params));
      case "get_transactions":
        return jsonResponse(handleGetTransactions(params));
      case "get_savings":
        return jsonResponse(handleGetSavings(params));
      case "get_warung":
        return jsonResponse(handleGetWarung(params));
      case "get_notifications":
        return jsonResponse(handleGetNotifications(params));
      default:
        return jsonResponse({
          success: false,
          error: "Unknown GET action: " + action,
        });
    }
  } catch (err) {
    return jsonResponse({
      success: false,
      error: err && err.message ? err.message : String(err),
    });
  }
}

/**
 * HTTP POST handler
 * Catatan: Next.js mengirim body JSON dengan header 'Content-Type': 'text/plain;charset=utf-8'
 * agar terhindar dari CORS preflight OPTIONS di Google Apps Script.
 */
function doPost(e) {
  try {
    var body = {};
    if (e && e.postData && e.postData.contents) {
      body = JSON.parse(e.postData.contents);
    } else if (e && e.parameter) {
      body = e.parameter;
    }

    var action = body.action || "";

    switch (action) {
      case "register":
        return jsonResponse(handleRegister(body));
      case "login":
        return jsonResponse(handleLogin(body));
      case "setup_budget":
        return jsonResponse(handleSetupBudget(body));
      case "get_dashboard":
        return jsonResponse(handleGetDashboard(body));
      case "get_transactions":
        return jsonResponse(handleGetTransactions(body));
      case "add_transaction":
        return jsonResponse(handleAddTransaction(body));
      case "get_savings":
        return jsonResponse(handleGetSavings(body));
      case "add_saving":
        return jsonResponse(handleAddSaving(body));
      case "get_warung":
        return jsonResponse(handleGetWarung(body));
      case "get_notifications":
        return jsonResponse(handleGetNotifications(body));
      case "mark_notification_read":
        return jsonResponse(handleMarkNotificationRead(body));
      default:
        return jsonResponse({
          success: false,
          error: "Unknown POST action: " + action,
        });
    }
  } catch (err) {
    return jsonResponse({
      success: false,
      error: err && err.message ? err.message : String(err),
    });
  }
}

/* ============================================================================
 * HANDLERS
 * ============================================================================ */

function handleRegister(data) {
  var nama = String(data.nama || "").trim();
  var email = String(data.email || "")
    .trim()
    .toLowerCase();
  var password = String(data.password || "");
  var lokasi = String(data.lokasi || "Mahasiswa · Yogyakarta").trim();

  if (!nama || !email || !password) {
    return { success: false, error: "Nama, email, dan password wajib diisi." };
  }

  var sheet = getOrCreateSheet(SHEETS.USERS);
  var users = sheetToObjects(sheet);

  for (var i = 0; i < users.length; i++) {
    if (String(users[i].email).toLowerCase() === email) {
      return { success: false, error: "Email sudah terdaftar." };
    }
  }

  var newUser = {
    user_id: generateId("usr"),
    nama: nama,
    email: email,
    password: password,
    lokasi: lokasi,
    uang_saku_awal: Number(data.uang_saku_awal || 0),
    budget_harian: Number(data.budget_harian || 0),
    target_tabungan: Number(data.target_tabungan || 1000000),
  };

  sheet.appendRow([
    newUser.user_id,
    newUser.nama,
    newUser.email,
    newUser.password,
    newUser.lokasi,
    newUser.uang_saku_awal,
    newUser.budget_harian,
    newUser.target_tabungan,
  ]);

  // Buat notifikasi selamat datang
  var notifSheet = getOrCreateSheet(SHEETS.NOTIFIKASI);
  notifSheet.appendRow([
    generateId("ntf"),
    newUser.user_id,
    "Tips Hemat",
    "Selamat bergabung di UangKu! Catat setiap pengeluaran kecil agar uang sakumu tetap aman hingga akhir bulan.",
    "info",
    todayISO(),
    false,
  ]);

  return {
    success: true,
    data: {
      user: sanitizeUser(newUser),
    },
  };
}

function handleLogin(data) {
  var email = String(data.email || "")
    .trim()
    .toLowerCase();
  var password = String(data.password || "");
  var provider = data.provider || "";

  var sheet = getOrCreateSheet(SHEETS.USERS);
  var users = sheetToObjects(sheet);

  // Mode demo SSO (Google / Apple)
  if (provider === "google" || provider === "apple") {
    if (users.length > 0) {
      return {
        success: true,
        data: { user: sanitizeUser(users[0]) },
      };
    }
  }

  if (!email || !password) {
    return { success: false, error: "Email dan password wajib diisi." };
  }

  for (var i = 0; i < users.length; i++) {
    if (
      String(users[i].email).toLowerCase() === email &&
      String(users[i].password) === password
    ) {
      return {
        success: true,
        data: {
          user: sanitizeUser(users[i]),
        },
      };
    }
  }

  return { success: false, error: "Email atau password salah." };
}

function handleSetupBudget(data) {
  var userId = String(data.user_id || "");
  if (!userId) {
    return { success: false, error: "user_id diperlukan." };
  }

  var sheet = getOrCreateSheet(SHEETS.USERS);
  var values = sheet.getDataRange().getValues();
  var headers = values[0];

  var idxUserId = headers.indexOf("user_id");
  var idxSaku = headers.indexOf("uang_saku_awal");
  var idxBudget = headers.indexOf("budget_harian");
  var idxTarget = headers.indexOf("target_tabungan");
  var idxNama = headers.indexOf("nama");
  var idxLokasi = headers.indexOf("lokasi");

  for (var i = 1; i < values.length; i++) {
    if (String(values[i][idxUserId]) === userId) {
      if (data.uang_saku_awal !== undefined && idxSaku !== -1) {
        sheet
          .getRange(i + 1, idxSaku + 1)
          .setValue(Number(data.uang_saku_awal));
        values[i][idxSaku] = Number(data.uang_saku_awal);
      }
      if (data.budget_harian !== undefined && idxBudget !== -1) {
        sheet
          .getRange(i + 1, idxBudget + 1)
          .setValue(Number(data.budget_harian));
        values[i][idxBudget] = Number(data.budget_harian);
      }
      if (data.target_tabungan !== undefined && idxTarget !== -1) {
        sheet
          .getRange(i + 1, idxTarget + 1)
          .setValue(Number(data.target_tabungan));
        values[i][idxTarget] = Number(data.target_tabungan);
      }
      if (data.nama !== undefined && idxNama !== -1) {
        sheet.getRange(i + 1, idxNama + 1).setValue(String(data.nama));
        values[i][idxNama] = String(data.nama);
      }
      if (data.lokasi !== undefined && idxLokasi !== -1) {
        sheet.getRange(i + 1, idxLokasi + 1).setValue(String(data.lokasi));
        values[i][idxLokasi] = String(data.lokasi);
      }

      var updated = {};
      for (var j = 0; j < headers.length; j++) {
        updated[headers[j]] = values[i][j];
      }

      return {
        success: true,
        data: { user: sanitizeUser(updated) },
      };
    }
  }

  return { success: false, error: "User tidak ditemukan." };
}

function findUserById(userId) {
  var sheet = getOrCreateSheet(SHEETS.USERS);
  var users = sheetToObjects(sheet);
  for (var i = 0; i < users.length; i++) {
    if (String(users[i].user_id) === String(userId)) {
      return users[i];
    }
  }
  return null;
}

function handleGetDashboard(params) {
  var userId = String(params.user_id || "");
  if (!userId) {
    return { success: false, error: "user_id diperlukan." };
  }

  var user = findUserById(userId);
  if (!user) {
    return { success: false, error: "User tidak ditemukan." };
  }

  var txSheet = getOrCreateSheet(SHEETS.TRANSAKSI);
  var allTx = sheetToObjects(txSheet).filter(function (t) {
    return String(t.user_id) === userId;
  });

  var totalPemasukan = 0;
  var totalPengeluaran = 0;
  var today = todayISO();
  var pengeluaranHariIni = 0;

  var now = new Date();
  var currentMonthPrefix = Utilities.formatDate(
    now,
    Session.getScriptTimeZone(),
    "yyyy-MM"
  );
  var pemasukanBulanIni = 0;
  var pengeluaranBulanIni = 0;

  for (var i = 0; i < allTx.length; i++) {
    var tx = allTx[i];
    var nom = Number(tx.nominal || 0);
    var tgl = String(tx.tanggal || "");

    if (tx.tipe === "pemasukan") {
      totalPemasukan += nom;
      if (tgl.indexOf(currentMonthPrefix) === 0) {
        pemasukanBulanIni += nom;
      }
    } else if (tx.tipe === "pengeluaran") {
      totalPengeluaran += nom;
      if (tgl.indexOf(currentMonthPrefix) === 0) {
        pengeluaranBulanIni += nom;
      }
      if (tgl === today) {
        pengeluaranHariIni += nom;
      }
    }
  }

  // Fallback jika semua data berada pada bulan demo (mis. Mei 2025) dan bulan saat ini kosong
  if (pemasukanBulanIni === 0 && pengeluaranBulanIni === 0 && allTx.length > 0) {
    pemasukanBulanIni = totalPemasukan;
    pengeluaranBulanIni = totalPengeluaran;
  }

  // Hitung tabungan
  var savSheet = getOrCreateSheet(SHEETS.TABUNGAN);
  var allSav = sheetToObjects(savSheet).filter(function (s) {
    return String(s.user_id) === userId;
  });
  var totalTabungan = 0;
  for (var k = 0; k < allSav.length; k++) {
    totalTabungan += Number(allSav[k].nominal_setoran || 0);
  }

  // Hitung notifikasi belum dibaca
  var notifSheet = getOrCreateSheet(SHEETS.NOTIFIKASI);
  var unreadCount = sheetToObjects(notifSheet).filter(function (n) {
    return (
      String(n.user_id) === userId &&
      (n.is_read === false || String(n.is_read).toLowerCase() === "false")
    );
  }).length;

  // Urutkan transaksi terbaru
  allTx.sort(function (a, b) {
    return String(b.tanggal).localeCompare(String(a.tanggal));
  });

  var sisaSaldo =
    Number(user.uang_saku_awal || 0) + totalPemasukan - totalPengeluaran;

  return {
    success: true,
    data: {
      user: sanitizeUser(user),
      sisa_saldo: sisaSaldo,
      budget_harian: Number(user.budget_harian || 0),
      pengeluaran_hari_ini: pengeluaranHariIni,
      pemasukan_bulan_ini: pemasukanBulanIni,
      pengeluaran_bulan_ini: pengeluaranBulanIni,
      total_tabungan: totalTabungan,
      unread_notifications: unreadCount,
      recent_transactions: allTx.slice(0, 5),
    },
  };
}

function handleGetTransactions(params) {
  var userId = String(params.user_id || "");
  if (!userId) {
    return { success: false, error: "user_id diperlukan." };
  }

  var sheet = getOrCreateSheet(SHEETS.TRANSAKSI);
  var list = sheetToObjects(sheet).filter(function (t) {
    return String(t.user_id) === userId;
  });

  if (params.tipe && params.tipe !== "semua") {
    list = list.filter(function (t) {
      return String(t.tipe) === String(params.tipe);
    });
  }

  list.sort(function (a, b) {
    return String(b.tanggal).localeCompare(String(a.tanggal));
  });

  return {
    success: true,
    data: { transactions: list },
  };
}

function handleAddTransaction(data) {
  var userId = String(data.user_id || "");
  var tipe = String(data.tipe || "pengeluaran");
  var kategori = String(data.kategori || "Lainnya");
  var nominal = Number(data.nominal || 0);
  var tanggal = String(data.tanggal || todayISO());
  var catatan = String(data.catatan || "");

  if (!userId || nominal <= 0) {
    return {
      success: false,
      error: "user_id dan nominal (> 0) wajib diisi.",
    };
  }

  var sheet = getOrCreateSheet(SHEETS.TRANSAKSI);
  var newTx = {
    id: generateId("trx"),
    user_id: userId,
    tipe: tipe,
    kategori: kategori,
    nominal: nominal,
    tanggal: tanggal,
    catatan: catatan,
  };

  sheet.appendRow([
    newTx.id,
    newTx.user_id,
    newTx.tipe,
    newTx.kategori,
    newTx.nominal,
    newTx.tanggal,
    newTx.catatan,
  ]);

  var warningCreated = false;
  var user = findUserById(userId);
  var notifSheet = getOrCreateSheet(SHEETS.NOTIFIKASI);

  if (tipe === "pengeluaran" && user && Number(user.budget_harian) > 0) {
    var today = todayISO();
    if (tanggal === today) {
      var allTx = sheetToObjects(sheet).filter(function (t) {
        return (
          String(t.user_id) === userId &&
          String(t.tipe) === "pengeluaran" &&
          String(t.tanggal) === today
        );
      });
      var totalToday = 0;
      for (var i = 0; i < allTx.length; i++) {
        totalToday += Number(allTx[i].nominal || 0);
      }

      var budget = Number(user.budget_harian);
      if (totalToday > budget * 0.8) {
        var pct = Math.round((totalToday / budget) * 100);
        notifSheet.appendRow([
          generateId("ntf"),
          userId,
          "Budget Harian Hampir Habis",
          "Pengeluaran hari ini sudah mencapai " +
            pct +
            "% (Rp" +
            totalToday.toLocaleString("id-ID") +
            ") dari budget harian Rp" +
            budget.toLocaleString("id-ID") +
            ". Yuk rem dulu jajanmu!",
          "warning",
          today,
          false,
        ]);
        warningCreated = true;
      }
    }
  } else if (tipe === "pemasukan") {
    notifSheet.appendRow([
      generateId("ntf"),
      userId,
      "Pemasukan Berhasil",
      "Pemasukan " +
        kategori +
        " sebesar Rp" +
        nominal.toLocaleString("id-ID") +
        " berhasil dicatat.",
      "success",
      tanggal,
      false,
    ]);
  }

  return {
    success: true,
    data: {
      transaction: newTx,
      warning_created: warningCreated,
    },
  };
}

function handleGetSavings(params) {
  var userId = String(params.user_id || "");
  if (!userId) {
    return { success: false, error: "user_id diperlukan." };
  }

  var user = findUserById(userId);
  var target = user ? Number(user.target_tabungan || 1000000) : 1000000;

  var sheet = getOrCreateSheet(SHEETS.TABUNGAN);
  var list = sheetToObjects(sheet).filter(function (s) {
    return String(s.user_id) === userId;
  });

  list.sort(function (a, b) {
    return String(b.tanggal).localeCompare(String(a.tanggal));
  });

  var total = 0;
  for (var i = 0; i < list.length; i++) {
    total += Number(list[i].nominal_setoran || 0);
  }

  return {
    success: true,
    data: {
      target_tabungan: target,
      total_terkumpul: total,
      persentase: target > 0 ? Math.min(100, Math.round((total / target) * 100)) : 0,
      riwayat: list,
    },
  };
}

function handleAddSaving(data) {
  var userId = String(data.user_id || "");
  var nominal = Number(data.nominal_setoran || 0);
  var tanggal = String(data.tanggal || todayISO());
  var catatan = String(data.catatan || "Setoran tabungan");

  if (!userId || nominal <= 0) {
    return {
      success: false,
      error: "user_id dan nominal_setoran (> 0) wajib diisi.",
    };
  }

  var sheet = getOrCreateSheet(SHEETS.TABUNGAN);
  var newSav = {
    id: generateId("sav"),
    user_id: userId,
    nominal_setoran: nominal,
    tanggal: tanggal,
    catatan: catatan,
  };

  sheet.appendRow([
    newSav.id,
    newSav.user_id,
    newSav.nominal_setoran,
    newSav.tanggal,
    newSav.catatan,
  ]);

  var notifSheet = getOrCreateSheet(SHEETS.NOTIFIKASI);
  notifSheet.appendRow([
    generateId("ntf"),
    userId,
    "Target Tabungan",
    "Setoran tabungan sebesar Rp" +
      nominal.toLocaleString("id-ID") +
      " berhasil ditambahkan. Terus pertahankan!",
    "success",
    tanggal,
    false,
  ]);

  return {
    success: true,
    data: { saving: newSav },
  };
}

function handleGetWarung(params) {
  var sheet = getOrCreateSheet(SHEETS.WARUNG);
  var list = sheetToObjects(sheet);
  var q = String(params.q || "")
    .trim()
    .toLowerCase();

  if (q) {
    list = list.filter(function (w) {
      return (
        String(w.nama_warung).toLowerCase().indexOf(q) !== -1 ||
        String(w.kategori_tempat).toLowerCase().indexOf(q) !== -1
      );
    });
  }

  return {
    success: true,
    data: { warung: list },
  };
}

function handleGetNotifications(params) {
  var userId = String(params.user_id || "");
  if (!userId) {
    return { success: false, error: "user_id diperlukan." };
  }

  var sheet = getOrCreateSheet(SHEETS.NOTIFIKASI);
  var list = sheetToObjects(sheet).filter(function (n) {
    return String(n.user_id) === userId;
  });

  list.sort(function (a, b) {
    return String(b.tanggal).localeCompare(String(a.tanggal));
  });

  return {
    success: true,
    data: { notifications: list },
  };
}

function handleMarkNotificationRead(data) {
  var notifId = String(data.id || "");
  var sheet = getOrCreateSheet(SHEETS.NOTIFIKASI);
  var values = sheet.getDataRange().getValues();
  var headers = values[0];
  var idxId = headers.indexOf("id");
  var idxRead = headers.indexOf("is_read");

  for (var i = 1; i < values.length; i++) {
    if (String(values[i][idxId]) === notifId) {
      sheet.getRange(i + 1, idxRead + 1).setValue(true);
      return { success: true };
    }
  }
  return { success: false, error: "Notifikasi tidak ditemukan." };
}

/* ============================================================================
 * SEED DUMMY DATA
 * Jalankan fungsi ini sekali di Apps Script Editor untuk mengisi data awal!
 * ============================================================================ */
function seedDummyData() {
  var userSheet = getOrCreateSheet(SHEETS.USERS);
  var txSheet = getOrCreateSheet(SHEETS.TRANSAKSI);
  var savSheet = getOrCreateSheet(SHEETS.TABUNGAN);
  var warungSheet = getOrCreateSheet(SHEETS.WARUNG);
  var notifSheet = getOrCreateSheet(SHEETS.NOTIFIKASI);

  // Bersihkan baris selain header
  [userSheet, txSheet, savSheet, warungSheet, notifSheet].forEach(function (s) {
    if (s.getLastRow() > 1) {
      s.deleteRows(2, s.getLastRow() - 1);
    }
  });

  var demoUserId = "usr_demo_001";

  // 1. Users
  userSheet.appendRow([
    demoUserId,
    "Melia Fransiska Sung",
    "meliafransiska9406@gmail.com",
    "uangku123",
    "Mahasiswa · Yogyakarta",
    200000,
    50000,
    1000000,
  ]);

  // 2. Transaksi (Mei 2025) - Pemasukan: Rp1.500.000, Pengeluaran: Rp200.000, Sisa Saldo: Rp1.500.000
  var transaksiSeed = [
    ["trx_01", demoUserId, "pemasukan", "Uang Saku", 1200000, "2025-05-01", "Uang saku bulanan dari orang tua"],
    ["trx_02", demoUserId, "pengeluaran", "Makanan", 15000, "2025-05-11", "Soto Ayam Pak Sadi"],
    ["trx_03", demoUserId, "pengeluaran", "Transportasi", 12000, "2025-05-11", "Bensin motor"],
    ["trx_04", demoUserId, "pengeluaran", "Nongkrong", 35000, "2025-05-12", "Es kopi susu & roti bakar"],
    ["trx_05", demoUserId, "pemasukan", "Freelance", 250000, "2025-05-13", "Desain poster acara kampus"],
    ["trx_06", demoUserId, "pengeluaran", "Makanan", 28000, "2025-05-13", "Mie Gacoan & dimsum"],
    ["trx_07", demoUserId, "pengeluaran", "Belanja", 45000, "2025-05-14", "Alat tulis & print skripsi"],
    ["trx_08", demoUserId, "pengeluaran", "Makanan", 15000, "2025-05-15", "Nasi Padang"],
    ["trx_09", demoUserId, "pengeluaran", "Transportasi", 15000, "2025-05-15", "Ojek online ke kampus"],
    ["trx_10", demoUserId, "pengeluaran", "Makanan", 10000, "2025-05-16", "Sarapan bubur ayam"],
    ["trx_11", demoUserId, "pemasukan", "Hadiah", 50000, "2025-05-16", "Cashback & hadiah kuis"],
    ["trx_12", demoUserId, "pengeluaran", "Lainnya", 25000, "2025-05-16", "Paket data mingguan"],
  ];
  transaksiSeed.forEach(function (row) {
    txSheet.appendRow(row);
  });

  // 3. Tabungan
  var tabunganSeed = [
    ["sav_01", demoUserId, 150000, "2025-05-02", "Sisihan uang saku awal bulan"],
    ["sav_02", demoUserId, 100000, "2025-05-09", "Tabungan mingguan"],
    ["sav_03", demoUserId, 150000, "2025-05-15", "Bonus hasil freelance"],
  ];
  tabunganSeed.forEach(function (row) {
    savSheet.appendRow(row);
  });

  // 4. Warung_Murah (Yogyakarta)
  var warungSeed = [
    [
      "wrg_01",
      "Warung Soto Pak Marto",
      "Warung Makan",
      "0.6 km",
      10000,
      -7.7707,
      110.3775,
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=80",
    ],
    [
      "wrg_02",
      "Cafe Kopi Klotok Mahasiswa",
      "Cafe Hemat",
      "1.2 km",
      12000,
      -7.7755,
      110.3821,
      "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400&q=80",
    ],
    [
      "wrg_03",
      "Mie Gacoan Gejayan",
      "Mie & Pedas",
      "1.5 km",
      10500,
      -7.7789,
      110.3894,
      "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400&q=80",
    ],
    [
      "wrg_04",
      "Burjo Borneo Pogung",
      "Warmindo 24 Jam",
      "0.4 km",
      8000,
      -7.7648,
      110.3738,
      "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&q=80",
    ],
    [
      "wrg_05",
      "Warteg Bahari Sekip",
      "Prasmanan Murah",
      "0.9 km",
      9000,
      -7.7724,
      110.3702,
      "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&q=80",
    ],
  ];
  warungSeed.forEach(function (row) {
    warungSheet.appendRow(row);
  });

  // 5. Notifikasi
  var notifSeed = [
    [
      "ntf_01",
      demoUserId,
      "Budget Harian Hampir Habis",
      "Pengeluaran hari ini sudah mencapai 85% dari budget harian Rp50.000. Yuk pilih makan di warung hemat!",
      "warning",
      "2025-05-16",
      false,
    ],
    [
      "ntf_02",
      demoUserId,
      "Tips Hemat",
      "Masak nasi sendiri di kos dan beli lauk di warteg bisa menghemat hingga Rp300.000 per bulan!",
      "info",
      "2025-05-15",
      false,
    ],
    [
      "ntf_03",
      demoUserId,
      "Target Tabungan",
      "Progress tabunganmu sudah mencapai 40% (Rp400.000 dari Rp1.000.000). Sedikit lagi setengah jalan!",
      "success",
      "2025-05-15",
      true,
    ],
    [
      "ntf_04",
      demoUserId,
      "Pemasukan Berhasil",
      "Pemasukan Hadiah sebesar Rp50.000 berhasil dicatat ke saldo UangKu.",
      "success",
      "2025-05-16",
      true,
    ],
  ];
  notifSeed.forEach(function (row) {
    notifSheet.appendRow(row);
  });

  return "Seed dummy data berhasil!";
}
