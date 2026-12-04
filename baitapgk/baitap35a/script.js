// ===== 1. Dữ liệu: 8 biểu tượng (mỗi biểu tượng sẽ có 1 cặp) =====
var BIEU_TUONG = ["🐶", "🐱", "🐭", "🐰", "🦊", "🐻", "🐼", "🐸"];

// ===== 2. Trạng thái của game =====
var theDauTien = null;     // thẻ thứ nhất đang lật
var theThuHai = null;      // thẻ thứ hai đang lật
var khoa = false;          // true: đang chờ lật úp lại, không cho click
var soLuot = 0;            // số lượt lật (mỗi lần lật xong 2 thẻ tính 1 lượt)
var soCapDung = 0;         // số cặp đã ghép đúng

var bangGame = document.getElementById("bang-game");
var oSoLuot = document.getElementById("so-luot");
var bangThang = document.getElementById("chien-thang");
var oLuotCuoi = document.getElementById("luot-cuoi");

// ===== 3. Trộn ngẫu nhiên (Shuffle) bằng thuật toán Fisher-Yates =====
function tronNgauNhien(mang) {
  for (var i = mang.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var tam = mang[i];
    mang[i] = mang[j];
    mang[j] = tam;
  }
  return mang;
}

// ===== 4. Tạo bảng game =====
function taoBang() {
  // Nhân đôi mảng biểu tượng rồi xáo trộn: 8 -> 16 thẻ
  var danhSach = tronNgauNhien(BIEU_TUONG.concat(BIEU_TUONG));

  bangGame.textContent = "";
  danhSach.forEach(function (bieuTuong) {
    var the = document.createElement("button");
    the.type = "button";
    the.className = "the";
    the.dataset.bieuTuong = bieuTuong;

    var trong = document.createElement("div");
    trong.className = "the-trong";

    var matTruoc = document.createElement("div");
    matTruoc.className = "mat mat-truoc";
    matTruoc.textContent = "?";

    var matSau = document.createElement("div");
    matSau.className = "mat mat-sau";
    matSau.textContent = bieuTuong;

    trong.appendChild(matTruoc);
    trong.appendChild(matSau);
    the.appendChild(trong);
    the.addEventListener("click", function () { latThe(the); });
    bangGame.appendChild(the);
  });
}

// ===== 5. Logic lật thẻ =====
function latThe(the) {
  // Bỏ qua nếu: đang khóa, thẻ đã lật, hoặc đã ghép đúng
  if (khoa || the.classList.contains("lat") || the.classList.contains("dung")) {
    return;
  }

  the.classList.add("lat");

  if (theDauTien === null) {          // lật thẻ thứ nhất
    theDauTien = the;
    return;
  }

  theThuHai = the;                    // lật thẻ thứ hai (tối đa 2 thẻ)
  soLuot++;
  oSoLuot.textContent = soLuot;

  if (theDauTien.dataset.bieuTuong === theThuHai.dataset.bieuTuong) {
    // Hai thẻ giống nhau: giữ nguyên trạng thái mở
    theDauTien.classList.add("dung");
    theThuHai.classList.add("dung");
    soCapDung++;
    datLaiLuot();
    kiemTraChienThang();
  } else {
    // Hai thẻ khác nhau: sau 1 giây tự động lật úp lại
    khoa = true;
    setTimeout(function () {
      theDauTien.classList.remove("lat");
      theThuHai.classList.remove("lat");
      datLaiLuot();
      khoa = false;
    }, 1000);
  }
}

function datLaiLuot() {
  theDauTien = null;
  theThuHai = null;
}

// ===== 6. Điều kiện chiến thắng =====
function kiemTraChienThang() {
  if (soCapDung === BIEU_TUONG.length) {
    oLuotCuoi.textContent = soLuot;
    setTimeout(function () { bangThang.hidden = false; }, 600);
  }
}

// ===== 7. Chơi lại =====
function choiLai() {
  theDauTien = null;
  theThuHai = null;
  khoa = false;
  soLuot = 0;
  soCapDung = 0;
  oSoLuot.textContent = "0";
  bangThang.hidden = true;
  taoBang();
}

document.getElementById("nut-choi-lai").addEventListener("click", choiLai);
document.getElementById("nut-choi-lai-2").addEventListener("click", choiLai);

// Bắt đầu game khi tải trang
taoBang();
