# **KỊCH BẢN LÀM VIỆC VỚI KHÁCH HÀNG**

## **Dự án ERP mini cho doanh nghiệp dầu nhớt / hóa chất / nhượng quyền**

---

# **1\. Mục tiêu buổi làm việc**

## **Mục tiêu chính**

- Hiểu mô hình kinh doanh
- Hiểu quy trình vận hành thực tế
- Xác định pain point
- Xác định phạm vi MVP phù hợp
- Đánh giá độ phức tạp dự án
- Đưa ra roadmap & estimate sơ bộ

---

# **2\. Opening — Mở đầu buổi trao đổi**

## **Script mở đầu**

“Trước tiên em muốn hiểu rõ quy trình vận hành thực tế của bên mình để:

- xác định các vấn đề hiện tại
- phần nào nên ưu tiên số hóa trước
- và phạm vi MVP phù hợp nhất cho giai đoạn đầu.

Vì ERP là hệ thống liên quan trực tiếp tới vận hành doanh nghiệp nên em muốn đi từ quy trình thực tế trước, sau đó mới define module và estimate để tránh thiếu hoặc dư tính năng.”

---

# **3\. Tìm hiểu business tổng quát**

## **Hỏi khách**

### **Công ty hiện tại đang hoạt động theo mô hình nào?** Dầu nhớt, mua phi téc, trộn hóa chất đơn giản thành chai bé. Có dán nhãn công bố

### **Khách hàng chính là:**

- đại lý
- doanh nghiệp
- chi nhánh nhượng quyền

---

### **Hiện tại quy trình vận hành đang dùng:**

- Excel, Zalo, Facebook, Tiktok

---

### **Điều gì hiện tại đang gây khó khăn nhất?**

- tồn kho
- thất thoát
- tổng hợp báo cáo
- công nợ
- quản lý đơn hàng
- đối tác đặt hàng

---

# **4\. Khai thác workflow thực tế**

## **Script**

“Anh/chị có thể mô tả giúp em một workflow thực tế từ lúc nhập nguyên liệu tới lúc bán ra được không?”

---

# **5\. Story tổng quát cần khai thác**

## **Bước 1 — Nhập nguyên liệu**

### **Hỏi:**

- nhập dầu/hóa chất như thế nào? Nhập khẩu chính ngạch, có giấy tờ
- có nhiều nhà cung cấp không? Có một vài, nhưng có thể thêm nhà cung cấp sau này
- có phiếu nhập không? Có
- có kiểm tra chất lượng không? Có
- có tracking lô/batch không? Có

---

## **Bước 2 — Sản xuất / pha chế**

### **Hỏi:**

- hiện có công thức pha chế không? Có
- có nhiều công thức không? Có
- có tracking hao hụt không?: chiết qua bình chứa
- có cần quản lý batch sản xuất không? Có
- có cần biết nguyên liệu nào dùng cho lô nào không? Có

---

## **Bước 3 — Đóng chai**

### **Hỏi:**

- có nhiều dung tích không? Có
- có barcode không? Có
- có in tem nhãn không? Có
- có quản lý serial/lô không? Có

---

## **Bước 4 — Bán hàng**

### **Hỏi:**

- hiện đơn hàng được tạo như thế nào? tự tạo bằng tay, chuyển khoản cọc đi đơn
- ai xác nhận đơn? kế toán sau khi nhận tiền cọc sẽ duyệt đơn
- kho xử lý thế nào?: có nhiều kho
- có công nợ không?: có công nợ
- có nhiều bảng giá không?: có chiết khấu giảm giá

---

## **Bước 5 — Đối tác / nhượng quyền**

---

### **Đặt qua trang**

### **Hỏi:**

- đối tác hiện đặt hàng bằng gì?
  - Đặt qua trang web đặt hàng
- đối tác có cần:
  - xem giá? có
  - xem lịch sử đơn? có
  - xem công nợ? có
  - theo dõi trạng thái giao hàng? có

---

### **Hỏi cực kỳ quan trọng:**

“Mỗi đối tác có cần hệ thống quản lý riêng không, hay chủ yếu là cổng đặt hàng và theo dõi đơn?” Với đối tác là đại lý thì họ là khách hàng thôi. Còn với đói tác là chi nhánh nhượng quyền. Họ cũng là admin và có quyền quản lý tệp khách hàng riêng.

---

# **6\. Kế toán**

---

### **Hỏi:**

- hiện tại dùng MISA/Fast hay Excel? Excel
- chỉ cần:
  - công nợ
  - thu chi
  - báo cáo cơ bản

---

# **7\. Kho & tồn kho**

### **Hỏi:**

- có bao nhiêu kho? nhiều kho
- có nhiều chi nhánh không? nhiều chi nhánh
- có thường lệch tồn kho không? có lệch
- có kiểm kho định kỳ không? Có
- có cảnh báo tồn kho thấp không? Có

---

# **8\. Reporting & Dashboard**

---

### **Hỏi:**

- mỗi sáng muốn xem gì?  
  doanh thu, công nợ, tồn kho: theo vùng, sản phẩm bán chạy. Xuất ra excel
- doanh thu?
- công nợ?
- tồn kho?
- sản phẩm bán chạy?
- doanh số từng đại lý?

---

### **Hỏi:**

- có cần export Excel không? có chứ
- có cần dashboard trực quan không? có

---

# **9\. User & Permission**

### **Hỏi:**

admin  
kế toán  
nhân viên bán hàng  
nhân viên kho  
khách hàng

nhận đặt cọc, chuyển khoản, kế toán duyệt, xuất kho  
bổ sung thêm luồng duyệt admin bằng tay ko qua kế toán

- có những role nào?
  - owner
  - sales
  - warehouse
  - accountant
  - đối tác
- ai được xem gì?
- ai được sửa gì?
- có approval flow không?

---

# **10\. Technical Questions**

### **Hỏi:**

- bao nhiêu user sử dụng? 10-20 nhân viên, vài trăm
- có bao nhiêu đối tác dự kiến? chưa rõ
- có cần dùng trên điện thoại không? có
- web responsive có phù hợp không? có
- có cần offline không? không

---

---

# **12\. Scope MVP nên đề xuất**

## **Phase 1 — MVP**

### **Bao gồm:**

- quản lý user & phân quyền
- quản lý sản phẩm
- quản lý kho cơ bản
- quản lý đơn hàng
- cổng đặt hàng cho đối tác
- dashboard & báo cáo cơ bản
- export Excel
- Kế toán: đơn giản

---

### **Chưa bao gồm:**

- accounting full
- manufacturing advanced
- workflow automation phức tạp
- mobile native app
- hệ thống ERP riêng cho từng franchise

---
