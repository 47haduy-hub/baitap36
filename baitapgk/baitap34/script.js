// ===== 1. Dữ liệu: mảng JavaScript chứa các sản phẩm (ít nhất 5) =====
var sanPham = [
  { icon: "💻", ten: "Laptop Dell XPS 13",        gia: 28500000, mota: "Mỏng nhẹ, màn hình 13 inch" },
  { icon: "📱", ten: "Điện thoại iPhone 15",      gia: 22900000, mota: "Chip A16, camera 48MP" },
  { icon: "🎧", ten: "Tai nghe Sony WH-1000XM5",  gia: 7490000,  mota: "Chống ồn chủ động" },
  { icon: "⌨️", ten: "Bàn phím cơ Keychron K2",   gia: 2190000,  mota: "Kết nối Bluetooth, switch cơ" },
  { icon: "🖱️", ten: "Chuột Logitech MX Master 3", gia: 2490000, mota: "Chuột không dây cho văn phòng" },
  { icon: "🖥️", ten: "Màn hình LG 27 inch",       gia: 4590000,  mota: "Độ phân giải 2K, tấm nền IPS" }
];

// ===== 2. Chuẩn hóa chuỗi để tìm kiếm: không phân biệt hoa thường (và dấu tiếng Việt) =====
function chuanHoa(chuoi) {
  return chuoi
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")   // bỏ dấu
    .replace(/đ/g, "d");
}

// Tối ưu: chuẩn hóa tên sản phẩm MỘT LẦN khi tải trang, không làm lại ở mỗi lần gõ phím
sanPham.forEach(function (sp) {
  sp.tenChuanHoa = chuanHoa(sp.ten);
});

// ===== 3. Hiển thị danh sách ra trang =====
function dinhDangGia(gia) {
  return gia.toLocaleString("vi-VN") + " đ";
}

function hienThi(danhSach) {
  var khung = document.getElementById("danhsach");
  khung.textContent = "";                       // xóa nội dung cũ

  danhSach.forEach(function (sp) {
    var the = document.createElement("div");
    the.className = "the";

    var icon = document.createElement("div");
    icon.className = "icon";
    icon.textContent = sp.icon;

    var ten = document.createElement("h3");
    ten.textContent = sp.ten;

    var mota = document.createElement("p");
    mota.className = "mota";
    mota.textContent = sp.mota;

    var gia = document.createElement("div");
    gia.className = "gia";
    gia.textContent = dinhDangGia(sp.gia);

    the.appendChild(icon);
    the.appendChild(ten);
    the.appendChild(mota);
    the.appendChild(gia);
    khung.appendChild(the);
  });
}

// ===== 4. Tìm kiếm theo tên sản phẩm =====
function timKiem() {
  var tuKhoaGoc = document.getElementById("o-tim").value.trim();
  var thongBao = document.getElementById("thongbao");

  // Ô tìm kiếm trống: hiển thị tất cả
  if (tuKhoaGoc === "") {
    thongBao.textContent = "";
    hienThi(sanPham);
    return;
  }

  var tuKhoa = chuanHoa(tuKhoaGoc);
  var ketQua = sanPham.filter(function (sp) {
    return sp.tenChuanHoa.indexOf(tuKhoa) !== -1;
  });

  if (ketQua.length === 0) {
    hienThi([]);
    // Dùng textContent (không dùng innerHTML) để chuỗi người dùng nhập chỉ là văn bản, tránh injection
    thongBao.textContent = 'Không tìm thấy sản phẩm nào với từ khóa "' + tuKhoaGoc + '"';
  } else {
    thongBao.textContent = "";
    hienThi(ketQua);
  }
}

// ===== 5. Gắn sự kiện và hiển thị ban đầu =====
document.getElementById("o-tim").addEventListener("input", timKiem);
hienThi(sanPham);
