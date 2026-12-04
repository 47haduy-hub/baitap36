// ===== 1. Cấu hình =====
// Mặc định 10 phút = 600 giây. Có thể thử nhanh bằng cách thêm ?giay=15 vào cuối địa chỉ trang.
var THAM_SO = new URLSearchParams(window.location.search);
var TONG_GIAY = parseInt(THAM_SO.get("giay")) || 600;
var TONG_MS = TONG_GIAY * 1000;

// ===== 2. Các phần tử trên trang =====
var oDongHo = document.getElementById("dong-ho");
var oTienTrinh = document.getElementById("tien-trinh");
var oTrangThaiGio = document.getElementById("trang-thai-gio");
var modal = document.getElementById("modal");
var nutBatDau = document.getElementById("nut-bat-dau");
var nutTamDung = document.getElementById("nut-tam-dung");

// ===== 3. Trạng thái =====
var idInterval = null;      // CHỈ có tối đa 1 interval, lưu id để còn hủy
var conLaiMs = TONG_MS;     // thời gian còn lại (mili giây)
var thoiDiemKetThuc = 0;    // mốc thời gian (timestamp) khi đồng hồ về 0
var lechMayChu = 0;         // chênh lệch giữa giờ máy chủ và giờ máy tính (ms)

// Giờ hiện tại đã hiệu chỉnh theo máy chủ
function bayGio() {
  return Date.now() + lechMayChu;
}

// ===== 4. Đồng bộ thời gian với server (tích hợp Domain/Hosting) =====
// Gửi yêu cầu HEAD tới chính trang web và đọc tiêu đề "Date" mà máy chủ (Netlify) trả về.
function dongBoGioMayChu() {
  var luc1 = Date.now();
  fetch(window.location.href, { method: "HEAD", cache: "no-store" })
    .then(function (phanHoi) {
      var luc2 = Date.now();
      var tieuDeDate = phanHoi.headers.get("Date");
      if (!tieuDeDate) { throw new Error("Không có tiêu đề Date"); }

      var gioMayChu = new Date(tieuDeDate).getTime();
      var doTreMotChieu = (luc2 - luc1) / 2;           // ước lượng độ trễ mạng
      lechMayChu = gioMayChu + doTreMotChieu - luc2;

      oTrangThaiGio.textContent =
        "Đã đồng bộ với giờ máy chủ (lệch " + Math.round(lechMayChu) + " ms so với máy tính)";
    })
    .catch(function () {
      // Chạy file trực tiếp trên máy (file://) hoặc bị chặn: dùng giờ máy tính
      lechMayChu = 0;
      oTrangThaiGio.textContent = "Đang dùng giờ của máy tính (chưa đồng bộ máy chủ)";
    });
}

// ===== 5. Hiển thị MM:SS =====
function hai(so) {
  return so < 10 ? "0" + so : String(so);
}

function hienThi() {
  var tongGiay = Math.ceil(conLaiMs / 1000);
  var phut = Math.floor(tongGiay / 60);
  var giay = tongGiay % 60;
  oDongHo.textContent = hai(phut) + ":" + hai(giay);

  // Thanh tiến trình
  oTienTrinh.style.width = (conLaiMs / TONG_MS * 100) + "%";

  // Còn dưới 1 phút: bật animation cảnh báo
  var duoiMotPhut = tongGiay < 60 && conLaiMs > 0;
  document.body.classList.toggle("canh-bao", duoiMotPhut);
}

// ===== 6. Vòng cập nhật (chạy bởi setInterval) =====
function capNhat() {
  conLaiMs = thoiDiemKetThuc - bayGio();   // tính theo mốc thời gian, không "trừ dần"
  if (conLaiMs <= 0) {
    hetGio();
  } else {
    hienThi();
  }
}

function dungInterval() {
  if (idInterval !== null) {
    clearInterval(idInterval);              // hủy interval -> không bị chạy ngầm, không rò rỉ bộ nhớ
    idInterval = null;
  }
}

// ===== 7. Các chức năng =====
function batDau() {
  if (idInterval !== null) { return; }      // đang chạy rồi thì không tạo thêm interval
  if (conLaiMs <= 0) { conLaiMs = TONG_MS; }

  thoiDiemKetThuc = bayGio() + conLaiMs;
  idInterval = setInterval(capNhat, 250);
  nutBatDau.disabled = true;
  capNhat();
}

function tamDung() {
  if (idInterval === null) { return; }
  conLaiMs = thoiDiemKetThuc - bayGio();    // lưu phần thời gian còn lại
  dungInterval();
  nutBatDau.disabled = false;
  nutBatDau.textContent = "Tiếp tục";
  hienThi();
}

function datLai() {
  dungInterval();
  conLaiMs = TONG_MS;
  modal.hidden = true;
  nutBatDau.disabled = false;
  nutBatDau.textContent = "Bắt đầu";
  hienThi();
}

function hetGio() {
  dungInterval();                           // hết giờ: hủy interval ngay
  conLaiMs = 0;
  hienThi();
  nutBatDau.disabled = false;
  nutBatDau.textContent = "Bắt đầu lại";
  modal.hidden = false;                     // hiển thị modal thông báo
}

// ===== 8. Gắn sự kiện =====
nutBatDau.addEventListener("click", batDau);
nutTamDung.addEventListener("click", tamDung);
document.getElementById("nut-dat-lai").addEventListener("click", datLai);
document.getElementById("nut-dong-modal").addEventListener("click", function () {
  modal.hidden = true;
});

// Tab bị ẩn thì trình duyệt làm chậm timer; khi quay lại tính lại ngay theo mốc thời gian
document.addEventListener("visibilitychange", function () {
  if (!document.hidden && idInterval !== null) { capNhat(); }
});

// Rời trang: dọn interval để tránh rò rỉ
window.addEventListener("pagehide", dungInterval);

// ===== 9. Khởi động =====
hienThi();
dongBoGioMayChu();
