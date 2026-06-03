# Magic2T ERP — Data Model Documentation

Tài liệu này đặc tả chi tiết thiết kế Cơ sở dữ liệu (Database Schema) cho hệ thống **Magic2T ERP Mini**, sử dụng **PostgreSQL 17** và **Prisma ORM v6**.

---

## 1. Thiết Kế Hệ Cơ Sở Dữ Liệu Tổng Quan

Hệ thống được thiết kế theo cấu trúc cơ sở dữ liệu quan hệ chặt chẽ, tối ưu hóa tính toàn vẹn dữ liệu (data integrity) bằng các ràng buộc khóa ngoại (foreign key constraints), kiểm tra loại dữ liệu nghiêm ngặt, và hỗ trợ đa tiền tệ (VND/USD) thông qua kiểu dữ liệu `Decimal` (chất lượng tài chính).

### Các quy tắc thiết kế chung:

- **Khóa chính**: Tất cả các bảng sử dụng kiểu dữ liệu `UUID` (v4) làm khóa chính (`id`) nhằm đảm bảo tính phân tán và bảo mật ID.
- **Thời gian lưu trữ**: Mọi bảng đều tự động ghi lại thời điểm tạo (`created_at`) và cập nhật (`updated_at`) sử dụng kiểu dữ liệu `Timestamp` với múi giờ (timestamptz).
- **Tiền tệ & Số lượng**: Không sử dụng kiểu dữ liệu Float/Double cho tiền tệ và số lượng pha chế để tránh sai số dấu phẩy động. Sử dụng kiểu `Decimal(12, 2)` hoặc `Decimal(10, 4)` tùy trường hợp.
- **Đặt tên (Naming Conventions)**:
  - Tên bảng: Sử dụng định dạng `snake_case` ở số nhiều (ví dụ: `users`, `product_variants`).
  - Tên cột: Định dạng `snake_case` (ví dụ: `email_verified`, `output_quantity`).

---

## 2. Các Bài Toán Nghiệp Vụ Cốt Lõi (Core Business Logic Requirements)

### 2.1. Bảo Mật Công Thức Pha Chế (BOM Confidentiality)

- **Yêu cầu:** Các chi nhánh và công nhân vận hành pha chế chỉ được biết quy trình và số lượng tuyệt đối cần nạp cho mẻ đó, không được tiếp cận tỷ lệ phần trăm công thức tổng quát (để tránh rò rỉ công thức độc quyền của hãng Magic2T).
- **Hiện thực hóa trên Data Model:**
  - Bảng cấu hình công thức (`recipes` và `recipe_items`) lưu tỷ lệ pha chế cốt lõi sẽ bị **giới hạn quyền truy cập cực kỳ nghiêm ngặt** bằng chính sách RBAC ở tầng API. Chỉ các tài khoản có vai trò `SUPER_ADMIN` hoặc `ADMIN` (R&D, Ban Giám Đốc) mới có thể đọc/ghi bảng này.
  - Khi một chi nhánh hoặc kho yêu cầu pha chế, họ sẽ tạo một bản ghi trên bảng `production_batches` bằng cách chọn **Sản phẩm đầu ra** và **Số lượng cần sản xuất** (ví dụ: cần 500 chai Nhớt 2T 1L).
  - Backend NestJS sẽ tự động truy vấn công thức gốc của sản phẩm đó, tính toán ra số lượng tuyệt đối cần dùng của từng thành phần (Dầu gốc, Phụ gia A, Phụ gia B, Vỏ chai, Nắp chai, Nhãn dán) cho mẻ 500 chai đó và lưu vào bảng chi tiết `production_batch_items`.
  - Công nhân và chi nhánh chỉ được quyền đọc bảng `production_batches` và `production_batch_items` tương ứng với mẻ đó để thực hiện cân đo đong đếm và quét xác minh mã vạch (Barcode Verification) nguyên liệu. Họ hoàn toàn không biết công thức gốc tỷ lệ phần trăm được cấu hình như thế nào.

### 2.2. Quản Lý Nguyên Vật Liệu Thô, Bao Bì & Công Cụ Đầu Vào

- **Yêu cầu:** Cần theo dõi tồn kho nguyên vật liệu đầu vào (Dầu gốc, phụ gia thô), bao bì tiêu hao (vỏ chai, nắp, nhãn mác, thùng carton) và công cụ dụng cụ (cốc đong, ca nhựa).
- **Hiện thực hóa trên Data Model:**
  - Hệ thống áp dụng thiết kế hợp nhất danh mục hàng hóa (Unified Catalog Design). Mọi thực thể vật lý trong kho đều được khai báo là một `product` trong bảng dữ liệu sản phẩm, phân loại bằng cột `product_type` (Enum `ProductType`):
    - `RAW_MATERIAL` (Nguyên vật liệu thô): Dầu gốc, phụ gia hóa chất (thường lưu kho theo đơn vị Lít, Kg).
    - `PACKAGING` (Bao bì & Tem nhãn): Vỏ chai nhựa 2T, nắp chai, nhãn mác dán thân chai, thùng carton Magic2T (lưu kho theo đơn vị Cái/Cây).
    - `TOOL` (Công cụ dụng cụ): Cốc đong chia vạch, ca rót hóa chất, phễu rót (lưu kho theo đơn vị Cái).
    - `FINISHED_GOOD` (Thành phẩm): Chai nhớt Magic2T hoàn chỉnh đã dán nhãn đóng hộp sẵn sàng xuất bán (lưu kho theo Cái/Thùng).
  - Điều này giúp tái sử dụng toàn bộ hệ thống quản lý kho (`stock_items`, `stock_movements`) để kiểm soát mọi vật tư đầu vào một cách nhất quán:
    - Quản lý hạn mức tồn kho an toàn (`min_quantity`) để tự động cảnh báo khi sắp hết phụ gia hoặc vỏ chai.
    - Quét mã vạch nguyên liệu/bao bì khi đưa vào sản xuất pha chế để tránh nhầm lẫn chủng loại hóa chất (Ví dụ: quét mã phuy dầu gốc để hệ thống xác nhận đúng loại nguyên liệu cần cho mẻ pha chế).

### 2.3. Quy Trình Giới Thiệu Khách Hàng & Đại Lý (Affiliate & B2B Referrals)

- **Yêu cầu:** Hệ thống cần phân biệt rõ hai hình thức giới thiệu khác nhau:
  1. **Giới thiệu mua hàng (B2C Affiliate / KOLs):** Người giới thiệu chia sẻ link/mã cho người tiêu dùng mua hàng lẻ trên Storefront.
  2. **Giới thiệu đại lý mới (B2B Partner Referral):** Một đại lý/nhà nhượng quyền hiện tại giới thiệu một đại lý mới tham gia vào hệ thống phân phối của Magic2T.
- **Hiện thực hóa trên Data Model:**
  - Cả người giới thiệu (Affiliate, KOL, Đại lý hiện tại) đều được cấp một `referral_code` duy nhất thông qua tài khoản `users` có vai trò `PARTNER` hoặc qua hồ sơ `customers` của họ.
  - Khi một tài khoản khách hàng mới được tạo lập, hệ thống sẽ liên kết người giới thiệu qua trường `referred_by_id` (nối đến `users.id` của người giới thiệu).
  - **Phân loại loại hình giới thiệu:** Loại hình giới thiệu được xác định động dựa trên phân loại của khách hàng được giới thiệu (`customer_type`):
    - **Nếu `customer_type = DEALER` hoặc `FRANCHISE`:** Đây là lượt giới thiệu đại lý mới. Hệ thống sẽ ghi nhận mối quan hệ B2B này. Chính sách thưởng/chiết khấu cho đại lý giới thiệu sẽ áp dụng theo cơ chế khác (ví dụ: thưởng một lần khi đại lý mới ký hợp đồng, hoặc chiết khấu % trên tổng doanh số nhập sỉ của đại lý cấp dưới theo chương trình của hãng).

### 2.4. Quy Trình Kiểm Kê & Quản Lý Dòng Tiền (Cash Flow & Accounting)

- **Yêu cầu:** Kế toán phải theo dõi toàn bộ dòng tiền thu (Inflows/Receipts) và chi (Outflows/Payments) phát sinh tự động từ đơn hàng hoặc các khoản chi tiêu vận hành thủ công (mua nguyên liệu, trả lương, chi phí mặt bằng...). Hệ thống cần nắm rõ số dư (Balance) của từng quỹ/tài khoản ngân hàng tại mọi thời điểm.
- **Hiện thực hóa trên Data Model:**
  - **Quản lý Tài khoản nguồn (`bank_accounts`):** Lưu trữ danh sách các tài khoản ngân hàng của doanh nghiệp (Techcombank, Vietcombank) và các quỹ tiền mặt vật lý (`CASH` box). Mỗi tài khoản lưu số dư hiện tại (`balance`) và đơn vị tiền tệ (`VND`/`USD`).
  - **Nhật ký Giao dịch dòng tiền (`cash_transactions`):**
    - Ghi nhận tất cả các giao dịch phát sinh dòng tiền thực tế.
    - Phân loại bằng trường `type` (Enum `CashTransactionType`): `INFLOW` (Thu) vs `OUTFLOW` (Chi).
    - Phân loại mục đích bằng `category` (Enum `CashTransactionCategory`): Thu tiền hàng, Thu hồi nợ, Chi mua dầu gốc/phụ gia, Chi phí vận chuyển, Chi trả lương, v.v.
    - **Cơ chế ghi sổ tự động:** Khi kế toán xác nhận thanh toán đơn hàng (hoàn tất một giao dịch trong `payments` với trạng thái `VERIFIED`), hệ thống tự động tạo một bản ghi `cash_transactions` có type là `INFLOW` và category là `SALE_REVENUE`, đồng thời cộng trực tiếp số tiền giao dịch vào tài khoản `bank_accounts` tương ứng.
    - **Cơ chế ghi sổ thủ công:** Đối với các giao dịch nội bộ như mua phụ gia, chi tiền lương hay trả tiền mặt cho shipper, kế toán sẽ tự tạo một phiếu Chi (`OUTFLOW`) trên bảng `cash_transactions`, chọn tài khoản ngân hàng/quỹ chi tiền, số tiền này sẽ tự động được khấu trừ trực tiếp khỏi `balance` của tài khoản đó.

### 2.5. Quy Trình Quản Lý Công Nợ & Hạn Mức Tín Dụng (Credit & Debt Risk Control)

- **Yêu cầu:** Kế toán phải kiểm soát chặt chẽ rủi ro công nợ phải thu từ khách hàng/đại lý mua sỉ. Cần xác định hạn mức nợ cho phép, đánh giá uy tín tín nhiệm, năng lực trả nợ, tính hợp lệ của khoản nợ (có nằm trong ngân sách dự trù công nợ của công ty hay không) và thực hiện quy trình phê duyệt nghiêm ngặt.
- **Hiện thực hóa trên Data Model:**
  - **Hồ sơ tín dụng khách hàng (`customers`):** Bổ sung các trường đánh giá rủi ro trực tiếp trên hồ sơ khách hàng:
    - `credit_limit` (Decimal): Hạn mức nợ tối đa được phép (ví dụ: Đại lý A chỉ được nợ tối đa 100 triệu VND).
    - `credit_term_days` (Int): Thời hạn nợ tối đa (ví dụ: 30 ngày từ ngày xuất hóa đơn).
    - `credit_rating` (Enum `CreditRating`): Hạng tín nhiệm của khách hàng (`EXCELLENT` - Rất uy tín, `GOOD`, `FAIR`, `RISKY` - Rủi ro cao, `BLOCKED` - Khóa nợ).
    - `repayment_capacity` (Enum `RepaymentCapacity`): Khả năng thanh toán nợ (`HIGH`, `MEDIUM`, `LOW`).
    - `is_credit_eligible` (Boolean): Quyết định nhanh có cho phép mua nợ hay không. Nếu là `false`, hệ thống sẽ chặn không cho đặt hàng công nợ trên Storefront/Portal.
  - **Nhật ký phê duyệt công nợ (`debt_records`):** Mỗi khoản nợ phát sinh từ đơn hàng (hoặc nợ phải trả cho nhà cung cấp nguyên liệu) sẽ tạo một bản ghi trên bảng `debt_records`:
    - `amount` (Decimal) & `due_date` (Timestamptz): Số tiền nợ và hạn trả nợ.
    - `status` (Enum `DebtStatus`): Quy trình phê duyệt gồm các bước `PENDING_APPROVAL` (Chờ duyệt), `APPROVED` (Đã duyệt), `REJECTED` (Bị từ chối), `ACTIVE` (Đang nợ hoạt động), `PAID` (Đã tất toán), `OVERDUE` (Quá hạn), `BAD_DEBT` (Nợ xấu).
    - `reason` (Text): Lý do xin mua nợ (ví dụ: "Đại lý lấy hàng đợt khuyến mãi quý II").
    - `repayment_evaluation` (Text): Kế toán ghi chú đánh giá năng lực hoàn trả của mẻ này.
    - `within_budget` (Boolean): Đánh dấu khoản nợ này có nằm trong quỹ ngân sách dự trù rủi ro công nợ tháng/quý của công ty không.
    - `approved_by_id` & `approved_at`: Định danh kế toán trưởng hoặc người quản trị phê duyệt bảo lãnh khoản nợ này.

### 2.6. Hạch Toán Chi Phí, Lợi Nhuận, Thuế & Khấu Hao Kho (Financial Reconciliation & Costing)

- **Yêu cầu:** Đảm bảo hạch toán chính xác doanh thu, giá vốn hàng bán (COGS), chi phí vận hành (thuê kho, lương, tiếp thị), các loại thuế suất phát sinh, và chi phí hao hụt/khấu hao hàng tồn kho (do hỏng hóc, hết hạn hoặc bay hơi hóa chất tự nhiên).
- **Hiện thực hóa trên Data Model:**
  - **Quản lý Giá vốn & Động Cơ Thuế Suất Linh Hoạt (Dynamic Tax Engine):**
    - Thay vì áp dụng thuế suất cứng, Magic2T xây dựng bảng cấu hình quy tắc thuế suất (`tax_rules`) cho phép tính toán động dựa trên các công thức toán học (`formula_expr`), thay đổi linh hoạt theo thời gian (`effective_from`, `effective_to`), đặc thù sản phẩm (`product_type`, `engine_type`) và các điều kiện bên ngoài.
    - Cấu hình thuế suất `tax_rate` mặc định và giá vốn hiện hành `cost_price` trên từng biến thể thành phẩm (`product_variants`).
    - Khi kết toán đơn hàng, hệ thống nạp các thông tin (đối tượng khách hàng, tỉnh thành giao nhận, thuộc tính sản phẩm) chạy qua Engine thuế để tính ra thuế suất chính xác.
    - Bảng `order_items` sẽ "chốt khóa" cả `cost_price` (giá vốn tại thời điểm bán), `tax_rate` (thuế suất áp dụng từ quy tắc thuế tại thời điểm đó) và `tax_amount` (số tiền thuế dòng hàng = `quantity * unit_price * tax_rate`).
    - Bảng `orders` lưu tổng số tiền thuế `tax_amount` của toàn bộ hóa đơn. Điều này giúp hệ thống truy vấn và tính toán lợi nhuận gộp (`gross_profit = subtotal - total_cogs - total_discount`) của từng đơn hàng, chi nhánh, hoặc theo thời gian thực mà không sợ sai lệch dữ liệu lịch sử khi giá vốn/thuế suất/công thức tính thuế thay đổi trong tương lai.
  - **Khấu hao & Hủy hàng tồn kho (`inventory_depreciations`):**
    - Khi có sự cố hỏng hóc vỏ chai, phụ gia bay hơi, nhớt hết hạn sử dụng hoặc rò rỉ: Thủ kho/kế toán lập phiếu khấu hao/hủy hàng tồn kho lưu vào bảng `inventory_depreciations`.
    - Ghi nhận `original_cost` (giá vốn ban đầu của lượng hàng bị hao hụt) và `depreciated_value` (giá trị hao hụt thực tế, từ một phần đến 100% nếu hủy hoàn toàn).
    - Các phiếu này bắt buộc phải điền `reason` (Lý do khấu hao) và được duyệt bởi người có thẩm quyền (`approved_by_id` nối tới `users.id`).
    - Khi phiếu khấu hao được duyệt, giá trị `depreciated_value` sẽ tự động ghi sổ vào nhật ký dòng tiền `cash_transactions` dưới danh mục chi phí `INVENTORY_DEPRECIATION` (Chi phí khấu hao kho) để đưa thẳng vào báo cáo lỗ lãi (P&L statement) của công ty.

### 2.7. Quy Trình Báo Cáo, Kiểm Toán & Dự Báo Tài Chính (Reporting, Auditing & Financial Projections)

- **Yêu cầu:**
  1. Hỗ trợ truy vấn báo cáo đa chiều: Doanh thu, công nợ, tồn kho phân tích theo vùng địa lý (`shipping_addresses.province`), theo sản phẩm bán chạy, theo đại lý sỉ, và hiệu quả hoạt động của từng chi nhánh/kho hàng.
  2. Lưu vết toàn bộ lịch sử biến động (Audit Trail) suốt vòng đời của sản phẩm, công thức pha chế, điều chỉnh kho và phê duyệt dòng tiền.
  3. Dự báo dòng tiền tương lai, kịch bản biến động (What-If analysis) khi thay đổi giá vốn/thuế suất, và tính toán **doanh thu dự tính** từ lượng nguyên liệu thô hiện có trong kho nếu mang đi pha chế thành phẩm.
- **Hiện thực hóa trên Data Model & Logic truy vấn:**
  - **Lịch sử hoạt động & Kiểm toán (`audit_logs`):**
    - Lưu vết toàn bộ thay đổi dữ liệu của các bảng quan trọng (`products`, `recipes`, `production_batches`, `cash_transactions`).
    - Ghi nhận `action` (hành động), `entity_name`/`entity_id`, và đặc biệt là hai trường `old_values` & `new_values` kiểu JSON để lưu trữ snapshot trạng thái trước và sau khi thay đổi, giúp điều tra vết (audit trail) khi có sai sót hoặc thất thoát.
  - **Báo cáo Phân tích đa chiều:**
    - **Doanh thu theo vùng:** Nhóm đơn hàng `orders` kết hợp với `shipping_addresses` để trích xuất doanh thu theo Tỉnh/Thành phố (`province`).
    - **Sản phẩm bán chạy:** Tổng hợp số lượng bán từ `order_items` nhóm theo `product_variant_id` trong một khoảng thời gian.
    - **Hiệu quả đại lý:** Thống kê tổng tiền hàng từ đơn hàng `orders` của từng `customer_id`.
  - **Tính toán Doanh thu dự tính từ Nguyên liệu thô (Raw Material Valuation):**
    - Hệ thống lấy số lượng tồn kho hiện tại của từng nguyên liệu thô/phụ gia (`stock_items` có sản phẩm loại `RAW_MATERIAL`) tại kho `warehouses`.
    - Dựa vào công thức tỷ lệ pha chế trong bảng `recipes` và `recipe_items`, hệ thống chạy thuật toán tìm **nguyên liệu giới hạn (bottleneck material)** để tính toán ra thể tích tối đa của thành phẩm (`FINISHED_GOOD`) có thể sản xuất.
    - Nhân số lượng thành phẩm tối đa đó với giá bán hiện hành tương ứng trong bảng `product_variants` để cho ra con số **Doanh thu dự tính của nguyên liệu thô**.
  - **Mô phỏng kịch bản (What-If Analysis):**
    - Công cụ báo cáo sử dụng các tham số đầu vào giả lập (ví dụ: Giả sử giá dầu gốc tăng 10%, thuế suất VAT tăng lên 10%, chi phí vận chuyển tăng 15%).
    - Hệ thống sẽ tính lại giả lập giá vốn hàng bán (COGS), thuế đầu ra của đơn hàng giả định, và khấu trừ chi phí vận hành giả định từ dữ liệu lịch sử của 3-6 tháng trước để mô phỏng kịch bản lãi ròng (Net Profit) của doanh nghiệp thay đổi ra sao.

---

## 3. Chi Tiết Các Bảng Dữ Liệu (Database Tables)

### 2.1. Phân Hệ Người Dùng & Phân Quyền (RBAC)

#### Bảng `users`

Bảng lưu trữ tài khoản nhân viên vận hành, quản trị viên và đại lý đối tác.

| Tên cột         | Kiểu dữ liệu (PG) | Prisma Type     | Ràng buộc / Mô tả                                                                                          |
| :-------------- | :---------------- | :-------------- | :--------------------------------------------------------------------------------------------------------- |
| `id`            | UUID              | String          | Khóa chính, mặc định `uuid()`                                                                              |
| `email`         | VARCHAR(255)      | String          | Duy nhất (Unique)                                                                                          |
| `password_hash` | VARCHAR(255)      | String          | Lưu mật khẩu đã mã hóa (bcrypt/argon2)                                                                     |
| `full_name`     | VARCHAR(100)      | String          | Tên đầy đủ nhân viên                                                                                       |
| `phone`         | VARCHAR(20)       | String?         | Số điện thoại liên hệ                                                                                      |
| `role`          | VARCHAR(50)       | UserRole (Enum) | Vai trò phân quyền: `SUPER_ADMIN`, `ADMIN`, `ACCOUNTANT`, `SALES`, `WAREHOUSE`, `CUSTOMER_CARE`, `PARTNER` |
| `is_active`     | BOOLEAN           | Boolean         | Mặc định `true`. Dùng để khóa tài khoản.                                                                   |
| `avatar_url`    | TEXT              | String?         | Đường dẫn ảnh đại diện                                                                                     |
| `referral_code` | VARCHAR(50)       | String?         | Mã giới thiệu tiếp thị liên kết (Affiliate/TikToker). Duy nhất (Unique)                                    |
| `created_at`    | TIMESTAMPTZ       | DateTime        | Mặc định `now()`                                                                                           |
| `updated_at`    | TIMESTAMPTZ       | DateTime        | Tự động cập nhật                                                                                           |

---

### 2.2. Phân Hệ Khách Hàng (Customer Management)

#### Bảng `customers`

Lưu trữ thông tin khách hàng B2C, đại lý sỉ, garage và đối tác nhượng quyền.

| Tên cột               | Kiểu dữ liệu (PG) | Prisma Type              | Ràng buộc / Mô tả                                                                                 |
| :-------------------- | :---------------- | :----------------------- | :------------------------------------------------------------------------------------------------ |
| `id`                  | UUID              | String                   | Khóa chính                                                                                        |
| `full_name`           | VARCHAR(100)      | String                   | Tên khách hàng hoặc tên doanh nghiệp                                                              |
| `identity_number`     | VARCHAR(20)       | String?                  | CMND/CCCD/Mã số thuế                                                                              |
| `phone`               | VARCHAR(20)       | String                   | Duy nhất (Unique)                                                                                 |
| `email`               | VARCHAR(255)      | String?                  | Địa chỉ email liên hệ                                                                             |
| `date_of_birth`       | DATE              | DateTime?                | Ngày sinh (để tặng quà, ưu đãi)                                                                   |
| `residential_address` | TEXT              | String                   | Địa chỉ đăng ký thường trú                                                                        |
| `customer_type`       | VARCHAR(50)       | CustomerType (Enum)      | Phân loại khách hàng: `RETAIL`, `DEALER`, `GARAGE`, `ENTERPRISE`, `FRANCHISE`                     |
| `lead_source`         | VARCHAR(50)       | LeadSource (Enum)?       | Kênh tiếp cận: `TIKTOK`, `ZALO`, `FACEBOOK`, `YOUTUBE`, `EXHIBITION`, `APP`, `DIRECT`, `REFERRAL` |
| `lead_source_ref`     | VARCHAR(100)      | String?                  | ID/Link nguồn (ví dụ: ID TikToker giới thiệu, link chiến dịch)                                    |
| `referred_by_id`      | UUID              | String?                  | Khóa ngoại nối tới `users.id` (Người giới thiệu)                                                  |
| `total_debt`          | DECIMAL(15, 2)    | Decimal                  | Số dư công nợ hiện tại. Mặc định `0.00`                                                           |
| `credit_limit`        | DECIMAL(15, 2)    | Decimal                  | Hạn mức tín dụng tối đa cho phép nợ. Mặc định `0.00`                                              |
| `credit_term_days`    | INTEGER           | Int                      | Số ngày tối đa được phép nợ. Mặc định `30`                                                        |
| `credit_rating`       | VARCHAR(50)       | CreditRating (Enum)      | Xếp hạng uy tín tín dụng: `EXCELLENT`, `GOOD`, `FAIR`, `RISKY`, `BLOCKED`                         |
| `repayment_capacity`  | VARCHAR(50)       | RepaymentCapacity (Enum) | Đánh giá năng lực trả nợ: `HIGH`, `MEDIUM`, `LOW`                                                 |
| `is_credit_eligible`  | BOOLEAN           | Boolean                  | Có được quyền đặt nợ hay không. Mặc định `true`                                                   |
| `currency`            | VARCHAR(10)       | CurrencyCode (Enum)      | Đơn vị tiền tệ quản lý công nợ: `VND`, `USD`                                                      |
| `created_at`          | TIMESTAMPTZ       | DateTime                 | Mặc định `now()`                                                                                  |
| `updated_at`          | TIMESTAMPTZ       | DateTime                 | Tự động cập nhật                                                                                  |

#### Bảng `shipping_addresses`

Khách hàng có thể có nhiều địa chỉ nhận hàng khác nhau.

| Tên cột           | Kiểu dữ liệu (PG) | Prisma Type | Ràng buộc / Mô tả                                     |
| :---------------- | :---------------- | :---------- | :---------------------------------------------------- |
| `id`              | UUID              | String      | Khóa chính                                            |
| `customer_id`     | UUID              | String      | Khóa ngoại nối tới `customers.id` (ON DELETE CASCADE) |
| `recipient_name`  | VARCHAR(100)      | String      | Tên người nhận hàng                                   |
| `recipient_phone` | VARCHAR(20)       | String      | Số điện thoại người nhận                              |
| `address`         | TEXT              | String      | Địa chỉ cụ thể (Số nhà, đường...)                     |
| `ward`            | VARCHAR(100)      | String?     | Phường/Xã                                             |
| `district`        | VARCHAR(100)      | String      | Quận/Huyện                                            |
| `province`        | VARCHAR(100)      | String      | Tỉnh/Thành phố                                        |
| `is_default`      | BOOLEAN           | Boolean     | Có phải địa chỉ mặc định hay không? Mặc định `false`  |
| `created_at`      | TIMESTAMPTZ       | DateTime    | Mặc định `now()`                                      |
| `updated_at`      | TIMESTAMPTZ       | DateTime    | Tự động cập nhật                                      |

---

### 2.3. Phân Hệ Sản Phẩm & Phân Loại (Product Catalog)

#### Bảng `product_categories`

Danh mục sản phẩm đa cấp (hỗ trợ phân cấp cha-con).

| Tên cột       | Kiểu dữ liệu (PG) | Prisma Type                | Ràng buộc / Mô tả                                        |
| :------------ | :---------------- | :------------------------- | :------------------------------------------------------- |
| `id`          | UUID              | String                     | Khóa chính                                               |
| `name`        | VARCHAR(100)      | String                     | Tên danh mục                                             |
| `slug`        | VARCHAR(100)      | String                     | Duy nhất, dùng cho URL thân thiện                        |
| `engine_type` | VARCHAR(50)       | EngineType (Enum)          | Phân loại động cơ: `TWO_STROKE` (2T), `FOUR_STROKE` (4T) |
| `application` | VARCHAR(50)       | ProductApplication (Enum)? | Ứng dụng cụ thể (ví dụ: `CHAINSAW`, `MOTORCYCLE_2T`...)  |
| `parent_id`   | UUID              | String?                    | Khóa ngoại nối chính nó `product_categories.id`          |
| `created_at`  | TIMESTAMPTZ       | DateTime                   | Mặc định `now()`                                         |
| `updated_at`  | TIMESTAMPTZ       | DateTime                   | Tự động cập nhật                                         |

#### Bảng `products`

Thông tin chung của sản phẩm gốc (chưa phân biệt thể tích đóng gói).

| Tên cột              | Kiểu dữ liệu (PG) | Prisma Type        | Ràng buộc / Mô tả                                                                                                                                 |
| :------------------- | :---------------- | :----------------- | :------------------------------------------------------------------------------------------------------------------------------------------------ |
| `id`                 | UUID              | String             | Khóa chính                                                                                                                                        |
| `category_id`        | UUID              | String             | Khóa ngoại nối tới `product_categories.id`                                                                                                        |
| `product_type`       | VARCHAR(50)       | ProductType (Enum) | Phân loại hàng hóa: `FINISHED_GOOD` (Thành phẩm), `RAW_MATERIAL` (Nguyên liệu thô), `PACKAGING` (Bao bì, vỏ chai, nhãn), `TOOL` (Công cụ dụng cụ) |
| `name`               | VARCHAR(255)      | String             | Tên sản phẩm chính                                                                                                                                |
| `slug`               | VARCHAR(255)      | String             | Duy nhất                                                                                                                                          |
| `description`        | TEXT              | String?            | Mô tả chi tiết sản phẩm                                                                                                                           |
| `brand`              | VARCHAR(100)      | String             | Nhãn hiệu (ví dụ: Magic2T)                                                                                                                        |
| `engine_type`        | VARCHAR(50)       | EngineType (Enum)  | Sao chép hoặc xác định lại từ Category                                                                                                            |
| `composition`        | TEXT              | String?            | Thành phần hóa học / nguyên liệu                                                                                                                  |
| `usage_instructions` | TEXT              | String?            | Hướng dẫn sử dụng                                                                                                                                 |
| `mixing_ratio`       | VARCHAR(50)       | String?            | Tỷ lệ pha chế khuyến nghị (ví dụ: 1:50)                                                                                                           |
| `shelf_life_months`  | INTEGER           | Int?               | Hạn sử dụng tính bằng tháng (mặc định 36 hoặc 60)                                                                                                 |
| `image_urls`         | JSONB             | String[]           | Lưu trữ danh sách URL hình ảnh sản phẩm / nhãn                                                                                                    |
| `video_url`          | TEXT              | String?            | URL video review/hướng dẫn                                                                                                                        |
| `is_active`          | BOOLEAN           | Boolean            | Trạng thái hiển thị bán hàng                                                                                                                      |
| `created_at`         | TIMESTAMPTZ       | DateTime           | Mặc định `now()`                                                                                                                                  |
| `updated_at`         | TIMESTAMPTZ       | DateTime           | Tự động cập nhật                                                                                                                                  |

#### Bảng `product_variants`

Phiên bản đóng gói cụ thể (SKU thực tế). Ví dụ: Nhớt Magic2T 2T đóng chai 100ml, 200ml, 1L.

| Tên cột       | Kiểu dữ liệu (PG) | Prisma Type         | Ràng buộc / Mô tả                                    |
| :------------ | :---------------- | :------------------ | :--------------------------------------------------- |
| `id`          | UUID              | String              | Khóa chính                                           |
| `product_id`  | UUID              | String              | Khóa ngoại nối tới `products.id` (ON DELETE CASCADE) |
| `sku`         | VARCHAR(100)      | String              | Stock Keeping Unit, duy nhất (Unique)                |
| `barcode`     | VARCHAR(100)      | String?             | Mã vạch in trên nhãn sản phẩm, duy nhất              |
| `volume`      | DECIMAL(10, 2)    | Decimal             | Dung tích đóng gói                                   |
| `volume_unit` | VARCHAR(20)       | String              | Đơn vị tính dung tích (ml, L)                        |
| `price`       | DECIMAL(12, 2)    | Decimal             | Giá bán lẻ mặc định                                  |
| `cost_price`  | DECIMAL(12, 2)    | Decimal             | Giá vốn nhập/sản xuất hiện hành                      |
| `tax_rate`    | DECIMAL(5, 4)     | Decimal             | Thuế suất mặc định (ví dụ: `0.1000` cho 10% VAT)     |
| `currency`    | VARCHAR(10)       | CurrencyCode (Enum) | Đơn vị tiền tệ giá mặc định (`VND`, `USD`)           |
| `is_active`   | BOOLEAN           | Boolean             | Mặc định `true`                                      |
| `created_at`  | TIMESTAMPTZ       | DateTime            | Mặc định `now()`                                     |
| `updated_at`  | TIMESTAMPTZ       | DateTime            | Tự động cập nhật                                     |

---

### 2.4. Phân Hệ Bảng Giá & Khuyến Mãi (Pricing & Promotions)

#### Bảng `price_lists`

Quy định mức giá cơ sở cho từng phân khúc khách hàng.

| Tên cột              | Kiểu dữ liệu (PG)              | Prisma Type         | Ràng buộc / Mô tả                                                         |
| :------------------- | :----------------------------- | :------------------ | :------------------------------------------------------------------------ |
| `id`                 | UUID                           | String              | Khóa chính                                                                |
| `product_variant_id` | UUID                           | String              | Khóa ngoại nối tới `product_variants.id` (ON DELETE CASCADE)              |
| `customer_type`      | VARCHAR(50)                    | CustomerType (Enum) | Áp dụng cho đối tượng nào                                                 |
| `base_price`         | DECIMAL(12, 2)                 | Decimal             | Mức giá cơ sở được cấu hình                                               |
| `currency`           | VARCHAR(10)                    | CurrencyCode (Enum) | Đồng tiền thanh toán                                                      |
| `created_at`         | TIMESTAMPTZ                    | DateTime            | Mặc định `now()`                                                          |
| `updated_at`         | TIMESTAMPTZ                    | DateTime            | Tự động cập nhật                                                          |
| _Ràng buộc_          | UNIQUE(variant, customer_type) |                     | Một phiên bản sản phẩm chỉ có 1 mức giá nền tương ứng mỗi nhóm khách hàng |

#### Bảng `price_quantity_tiers`

Mức giá chiết khấu lũy tiến dựa theo số lượng mua sỉ (Volume Pricing).

| Tên cột          | Kiểu dữ liệu (PG) | Prisma Type | Ràng buộc / Mô tả                                       |
| :--------------- | :---------------- | :---------- | :------------------------------------------------------ |
| `id`             | UUID              | String      | Khóa chính                                              |
| `price_list_id`  | UUID              | String      | Khóa ngoại nối tới `price_lists.id` (ON DELETE CASCADE) |
| `min_quantity`   | INTEGER           | Int         | Số lượng tối thiểu bắt đầu áp dụng                      |
| `max_quantity`   | INTEGER           | Int?        | Số lượng tối đa của tier này (null = vô cực)            |
| `price_per_unit` | DECIMAL(12, 2)    | Decimal     | Mức giá được áp dụng trong khoảng số lượng này          |
| `created_at`     | TIMESTAMPTZ       | DateTime    | Mặc định `now()`                                        |
| `updated_at`     | TIMESTAMPTZ       | DateTime    | Tự động cập nhật                                        |

#### Bảng `promotions`

Chiến dịch khuyến mãi, mã giảm giá hoặc chương trình tặng kèm quà (ví dụ: tặng "cốc đong").

| Tên cột            | Kiểu dữ liệu (PG) | Prisma Type          | Ràng buộc / Mô tả                                                      |
| :----------------- | :---------------- | :------------------- | :--------------------------------------------------------------------- |
| `id`               | UUID              | String               | Khóa chính                                                             |
| `name`             | VARCHAR(255)      | String               | Tên chương trình khuyến mãi                                            |
| `code`             | VARCHAR(100)      | String?              | Mã giảm giá nhập ở Storefront (Unique nếu có)                          |
| `promotion_type`   | VARCHAR(50)       | PromotionType (Enum) | Loại: `PERCENTAGE_DISCOUNT`, `FIXED_DISCOUNT`, `FREE_SHIPPING`, `GIFT` |
| `value`            | DECIMAL(12, 2)    | Decimal              | Giá trị (ví dụ: phần trăm chiết khấu hoặc số tiền giảm)                |
| `gift_description` | TEXT              | String?              | Tên quà tặng kèm (ví dụ: "Cốc đong Magic2T 100ml")                     |
| `start_date`       | TIMESTAMPTZ       | DateTime             | Ngày bắt đầu hiệu lực                                                  |
| `end_date`         | TIMESTAMPTZ       | DateTime             | Ngày hết hạn                                                           |
| `is_active`        | BOOLEAN           | Boolean              | Trạng thái kích hoạt                                                   |
| `created_at`       | TIMESTAMPTZ       | DateTime             | Mặc định `now()`                                                       |
| `updated_at`       | TIMESTAMPTZ       | DateTime             | Tự động cập nhật                                                       |

#### Bảng `promotion_rules`

Quy luật kiểm tra điều kiện áp dụng khuyến mãi.

| Tên cột         | Kiểu dữ liệu (PG) | Prisma Type          | Ràng buộc / Mô tả                                          |
| :-------------- | :---------------- | :------------------- | :--------------------------------------------------------- |
| `id`            | UUID              | String               | Khóa chính                                                 |
| `promotion_id`  | UUID              | String               | Khóa ngoại kết nối tới `promotions.id` (ON DELETE CASCADE) |
| `min_quantity`  | INTEGER           | Int?                 | Điều kiện số lượng tối thiểu để áp dụng                    |
| `max_quantity`  | INTEGER           | Int?                 | Giới hạn số lượng tối đa áp dụng                           |
| `channel`       | VARCHAR(50)       | OrderChannel (Enum)? | Chỉ áp dụng trên kênh: `STOREFRONT`, `SALES_ASSISTED`...   |
| `customer_type` | VARCHAR(50)       | CustomerType (Enum)? | Chỉ áp dụng cho nhóm khách hàng cụ thể                     |
| `created_at`    | TIMESTAMPTZ       | DateTime             | Mặc định `now()`                                           |

---

### 2.5. Phân Hệ Quản Lý Kho & Tồn Kho (Inventory)

#### Bảng `warehouses`

Hệ thống kho Magic2T hỗ trợ mô hình đa chi nhánh và đa kho.

| Tên cột      | Kiểu dữ liệu (PG) | Prisma Type | Ràng buộc / Mô tả                                                  |
| :----------- | :---------------- | :---------- | :----------------------------------------------------------------- |
| `id`         | UUID              | String      | Khóa chính                                                         |
| `name`       | VARCHAR(100)      | String      | Tên kho hàng (Ví dụ: Kho chính TP.HCM, Kho Đại lý Nhượng Quyền HN) |
| `address`    | TEXT              | String      | Địa chỉ vật lý của kho                                             |
| `is_active`  | BOOLEAN           | Boolean     | Trạng thái sử dụng                                                 |
| `created_at` | TIMESTAMPTZ       | DateTime    | Mặc định `now()`                                                   |
| `updated_at` | TIMESTAMPTZ       | DateTime    | Tự động cập nhật                                                   |

#### Bảng `stock_items`

Số lượng tồn kho thực tế của từng SKU trong từng kho. Hỗ trợ theo dõi theo lô sản xuất (Batch).

| Tên cột              | Kiểu dữ liệu (PG)                 | Prisma Type | Ràng buộc / Mô tả                                                         |
| :------------------- | :-------------------------------- | :---------- | :------------------------------------------------------------------------ |
| `id`                 | UUID                              | String      | Khóa chính                                                                |
| `warehouse_id`       | UUID                              | String      | Khóa ngoại nối tới `warehouses.id`                                        |
| `product_variant_id` | UUID                              | String      | Khóa ngoại nối tới `product_variants.id`                                  |
| `batch_id`           | UUID                              | String?     | Khóa ngoại kết nối tới lô sản xuất `production_batches.id`                |
| `quantity`           | DECIMAL(12, 4)                    | Decimal     | Số lượng tồn kho thực tế hiện tại (hỗ trợ số thập phân cho nguyên liệu)   |
| `min_quantity`       | DECIMAL(12, 4)                    | Decimal     | Ngưỡng báo động tồn kho tối thiểu                                         |
| `created_at`         | TIMESTAMPTZ                       | DateTime    | Mặc định `now()`                                                          |
| `updated_at`         | TIMESTAMPTZ                       | DateTime    | Tự động cập nhật                                                          |
| _Ràng buộc_          | UNIQUE(warehouse, variant, batch) |             | Không có bản ghi trùng lặp cho cùng một SKU trong một lô hàng tại một kho |

#### Bảng `stock_movements`

Ghi lại nhật ký lịch sử nhập, xuất, điều chỉnh, hao hụt kho hàng. Phục vụ đối soát thẻ kho.

| Tên cột              | Kiểu dữ liệu (PG) | Prisma Type              | Ràng buộc / Mô tả                                                                                                               |
| :------------------- | :---------------- | :----------------------- | :------------------------------------------------------------------------------------------------------------------------------ |
| `id`                 | UUID              | String                   | Khóa chính                                                                                                                      |
| `warehouse_id`       | UUID              | String                   | Khóa ngoại nối tới `warehouses.id`                                                                                              |
| `product_variant_id` | UUID              | String                   | Khóa ngoại nối tới `product_variants.id`                                                                                        |
| `batch_id`           | UUID              | String?                  | Lô hàng liên quan                                                                                                               |
| `type`               | VARCHAR(50)       | StockMovementType (Enum) | Loại chuyển động: `PURCHASE_IN`, `PRODUCTION_IN`, `SALE_OUT`, `TRANSFER_IN`, `TRANSFER_OUT`, `ADJUSTMENT`, `RETURN_IN`, `WASTE` |
| `quantity`           | DECIMAL(12, 4)    | Decimal                  | Số lượng biến động (luôn dương, chiều tăng/giảm phụ thuộc vào `type`)                                                           |
| `reference_id`       | UUID              | String?                  | ID tài liệu tham chiếu (ví dụ: ID Đơn hàng xuất, ID Lô sản xuất nhập, ID Phiếu điều kho)                                        |
| `reference_type`     | VARCHAR(100)      | String?                  | Loại tài liệu tham chiếu (ví dụ: "Order", "Batch", "StockTransfer")                                                             |
| `notes`              | TEXT              | String?                  | Lý do nhập xuất kho                                                                                                             |
| `created_by_id`      | UUID              | String                   | Khóa ngoại nối tới `users.id` (Nhân viên thực hiện)                                                                             |
| `created_at`         | TIMESTAMPTZ       | DateTime                 | Mặc định `now()`                                                                                                                |

---

### 2.6. Phân Hệ Pha Chế & Sản Xuất (Manufacturing)

#### Bảng `recipes`

Bảng công thức pha chế (BOM - Bill of Materials) cho các loại dầu nhớt thành phẩm.

| Tên cột                     | Kiểu dữ liệu (PG) | Prisma Type | Ràng buộc / Mô tả                                                     |
| :-------------------------- | :---------------- | :---------- | :-------------------------------------------------------------------- |
| `id`                        | UUID              | String      | Khóa chính                                                            |
| `name`                      | VARCHAR(255)      | String      | Tên công thức pha chế                                                 |
| `output_product_variant_id` | UUID              | String      | Khóa ngoại nối tới `product_variants.id` (Sản phẩm thành phẩm đầu ra) |
| `output_quantity`           | DECIMAL(12, 4)    | Decimal     | Số lượng thành phẩm đầu ra (Ví dụ: Pha chế 1000 lít)                  |
| `notes`                     | TEXT              | String?     | Hướng dẫn pha chế, nhiệt độ, thiết bị                                 |
| `is_active`                 | BOOLEAN           | Boolean     | Công thức còn hoạt động hay không                                     |
| `created_at`                | TIMESTAMPTZ       | DateTime    | Mặc định `now()`                                                      |
| `updated_at`                | TIMESTAMPTZ       | DateTime    | Tự động cập nhật                                                      |

#### Bảng `recipe_items`

Bảng chứa danh sách tỷ lệ nguyên liệu thô (ví dụ: dầu gốc, các chất phụ gia đặc biệt) để cấu thành công thức.

| Tên cột               | Kiểu dữ liệu (PG) | Prisma Type | Ràng buộc / Mô tả                                         |
| :-------------------- | :---------------- | :---------- | :-------------------------------------------------------- |
| `id`                  | UUID              | String      | Khóa chính                                                |
| `recipe_id`           | UUID              | String      | Khóa ngoại nối tới `recipes.id` (ON DELETE CASCADE)       |
| `material_variant_id` | UUID              | String      | Khóa ngoại nối tới `product_variants.id` (Mã nguyên liệu) |
| `quantity`            | DECIMAL(12, 4)    | Decimal     | Số lượng cần dùng                                         |
| `unit`                | VARCHAR(20)       | String      | Đơn vị đo lường (lít, kg, gram)                           |
| `created_at`          | TIMESTAMPTZ       | DateTime    | Mặc định `now()`                                          |
| `updated_at`          | TIMESTAMPTZ       | DateTime    | Tự động cập nhật                                          |

#### Bảng `production_batches`

Bảng theo dõi việc thực hiện sản xuất/pha chế theo từng mẻ thực tế.

| Tên cột            | Kiểu dữ liệu (PG) | Prisma Type             | Ràng buộc / Mô tả                                               |
| :----------------- | :---------------- | :---------------------- | :-------------------------------------------------------------- |
| `id`               | UUID              | String                  | Khóa chính                                                      |
| `batch_number`     | VARCHAR(100)      | String                  | Mã số lô sản xuất (Unique). Ví dụ: `BAT-20260603-0001`          |
| `recipe_id`        | UUID              | String                  | Khóa ngoại nối tới `recipes.id`                                 |
| `status`           | VARCHAR(50)       | ProductionStatus (Enum) | Trạng thái mẻ: `DRAFT`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED` |
| `planned_quantity` | DECIMAL(12, 4)    | Decimal                 | Số lượng dự tính sản xuất thành phẩm                            |
| `actual_quantity`  | DECIMAL(12, 4)    | Decimal                 | Số lượng thành phẩm thực tế nhập kho                            |
| `waste_quantity`   | DECIMAL(12, 4)    | Decimal                 | Số lượng hao hụt nguyên liệu hoặc thành phẩm hỏng               |
| `warehouse_id`     | UUID              | String                  | Kho nhận hàng thành phẩm sau khi hoàn thành                     |
| `started_at`       | TIMESTAMPTZ       | DateTime?               | Thời điểm bắt đầu thực tế                                       |
| `completed_at`     | TIMESTAMPTZ       | DateTime?               | Thời điểm hoàn thành                                            |
| `notes`            | TEXT              | String?                 | Nhật ký vận hành pha chế (sự cố, nhiệt độ...)                   |
| `created_by_id`    | UUID              | String                  | Khóa ngoại nối tới `users.id` (Kỹ sư phụ trách)                 |
| `created_at`       | TIMESTAMPTZ       | DateTime                | Mặc định `now()`                                                |
| `updated_at`       | TIMESTAMPTZ       | DateTime                | Tự động cập nhật                                                |

#### Bảng `production_batch_items`

Chi tiết danh sách nguyên vật liệu, phụ gia, bao bì được phân bổ và thực tế tiêu hao cho từng mẻ pha chế cụ thể. **Lưu ý bảo mật:** Bảng này chỉ lưu lượng tuyệt đối được tính toán tự động ở Backend cho mẻ sản xuất này để công nhân/chi nhánh thực hiện, giúp bảo mật tỷ lệ công thức cốt lõi.

| Tên cột               | Kiểu dữ liệu (PG) | Prisma Type | Ràng buộc / Mô tả                                                               |
| :-------------------- | :---------------- | :---------- | :------------------------------------------------------------------------------ |
| `id`                  | UUID              | String      | Khóa chính                                                                      |
| `batch_id`            | UUID              | String      | Khóa ngoại nối tới `production_batches.id` (ON DELETE CASCADE)                  |
| `material_variant_id` | UUID              | String      | Khóa ngoại nối tới `product_variants.id` (Nguyên liệu thô hoặc Bao bì tiêu hao) |
| `required_quantity`   | DECIMAL(12, 4)    | Decimal     | Số lượng Backend tính toán cần dùng dựa trên công thức                          |
| `actual_quantity`     | DECIMAL(12, 4)    | Decimal     | Số lượng thực tế công nhân đã nạp vào bồn/pha chế                               |
| `is_verified`         | BOOLEAN           | Boolean     | Xác minh đã quét mã vạch thành công của bao bì/phuy chứa nguyên liệu            |
| `scanned_at`          | TIMESTAMPTZ       | DateTime?   | Thời điểm quét mã vạch xác minh                                                 |
| `created_at`          | TIMESTAMPTZ       | DateTime    | Mặc định `now()`                                                                |

---

### 2.7. Phân Hệ Đơn Hàng & Bán Hàng (Sales & Order Processing)

#### Bảng `orders`

Bảng quản lý đơn đặt hàng từ khách hàng hoặc sale lên đơn hộ.

| Tên cột               | Kiểu dữ liệu (PG) | Prisma Type         | Ràng buộc / Mô tả                                                                                                                                                                                                           |
| :-------------------- | :---------------- | :------------------ | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`                  | UUID              | String              | Khóa chính                                                                                                                                                                                                                  |
| `order_number`        | VARCHAR(100)      | String              | Số đơn hàng (Unique). Ví dụ: `ORD-20260603-0001`                                                                                                                                                                            |
| `customer_id`         | UUID              | String              | Khóa ngoại kết nối tới `customers.id`                                                                                                                                                                                       |
| `channel`             | VARCHAR(50)       | OrderChannel (Enum) | Kênh mua: `STOREFRONT`, `SALES_ASSISTED`, `PARTNER_PORTAL`                                                                                                                                                                  |
| `status`              | VARCHAR(50)       | OrderStatus (Enum)  | Trạng thái vòng đời: `DRAFT`, `PENDING_PAYMENT`, `PAYMENT_UPLOADED`, `PAYMENT_VERIFIED`, `PENDING_APPROVAL`, `APPROVED`, `PICKING`, `PICK_VERIFIED`, `PACKED`, `SHIPPED`, `DELIVERED`, `COMPLETED`, `CANCELLED`, `RETURNED` |
| `subtotal`            | DECIMAL(15, 2)    | Decimal             | Tổng tiền hàng gốc chưa giảm                                                                                                                                                                                                |
| `discount_amount`     | DECIMAL(15, 2)    | Decimal             | Số tiền được giảm giá                                                                                                                                                                                                       |
| `tax_amount`          | DECIMAL(15, 2)    | Decimal             | Tổng tiền thuế VAT của đơn hàng                                                                                                                                                                                             |
| `shipping_fee`        | DECIMAL(15, 2)    | Decimal             | Phí giao hàng thực tế                                                                                                                                                                                                       |
| `total_amount`        | DECIMAL(15, 2)    | Decimal             | Số tiền khách phải trả (`subtotal - discount + tax + shipping`)                                                                                                                                                             |
| `currency`            | VARCHAR(10)       | CurrencyCode (Enum) | Tiền tệ thanh toán (`VND`, `USD`)                                                                                                                                                                                           |
| `promotion_id`        | UUID              | String?             | Mã CTKM áp dụng (Khóa ngoại tới `promotions.id`)                                                                                                                                                                            |
| `discount_code`       | VARCHAR(100)      | String?             | Lưu trữ mã coupon thủ công                                                                                                                                                                                                  |
| `shipping_address_id` | UUID              | String              | Khóa ngoại nối tới địa chỉ nhận hàng `shipping_addresses.id`                                                                                                                                                                |
| `notes`               | TEXT              | String?             | Ghi chú của khách hàng hoặc nhân viên sale                                                                                                                                                                                  |
| `created_by_id`       | UUID              | String?             | Nhân viên tạo đơn (Null nếu khách tự đặt qua Storefront PWA)                                                                                                                                                                |
| `approved_by_id`      | UUID              | String?             | Kế toán hoặc Admin phê duyệt đơn (Khóa ngoại `users.id`)                                                                                                                                                                    |
| `approved_at`         | TIMESTAMPTZ       | DateTime?           | Thời điểm phê duyệt                                                                                                                                                                                                         |
| `created_at`          | TIMESTAMPTZ       | DateTime            | Mặc định `now()`                                                                                                                                                                                                            |
| `updated_at`          | TIMESTAMPTZ       | DateTime            | Tự động cập nhật                                                                                                                                                                                                            |

#### Bảng `order_items`

Chi tiết các mặt hàng trong đơn hàng. Có cột kiểm hàng QR/Barcode ở kho.

| Tên cột              | Kiểu dữ liệu (PG) | Prisma Type | Ràng buộc / Mô tả                                    |
| :------------------- | :---------------- | :---------- | :--------------------------------------------------- |
| `id`                 | UUID              | String      | Khóa chính                                           |
| `order_id`           | UUID              | String      | Khóa ngoại nối tới `orders.id` (ON DELETE CASCADE)   |
| `product_variant_id` | UUID              | String      | Khóa ngoại nối tới `product_variants.id`             |
| `quantity`           | INTEGER           | Int         | Số lượng đặt mua                                     |
| `unit_price`         | DECIMAL(12, 2)    | Decimal     | Đơn giá bán lẻ/đại lý áp dụng tại thời điểm đặt hàng |
| `cost_price`         | DECIMAL(12, 2)    | Decimal     | Giá vốn (COGS) ghi nhận lúc đặt hàng                 |
| `discount`           | DECIMAL(12, 2)    | Decimal     | Chiết khấu trực tiếp trên dòng sản phẩm              |
| `tax_rate`           | DECIMAL(5, 4)     | Decimal     | Thuế suất VAT áp dụng lúc mua (ví dụ: 0.10)          |
| `tax_amount`         | DECIMAL(12, 2)    | Decimal     | Tiền thuế VAT dòng hàng (`quantity * price * tax`)   |
| `total_price`        | DECIMAL(15, 2)    | Decimal     | Tổng giá tiền hàng của dòng này (chưa gồm thuế)      |
| `scanned_at`         | TIMESTAMPTZ       | DateTime?   | Thời điểm quét kiểm hàng bằng barcode tại kho        |
| `scan_verified`      | BOOLEAN           | Boolean     | Xác nhận đã quét đủ số lượng. Mặc định `false`       |
| `created_at`         | TIMESTAMPTZ       | DateTime    | Mặc định `now()`                                     |

---

### 2.8. Phân Hệ Thanh Toán (Billing & Payment Proof)

#### Bảng `payments`

Lưu trữ thông tin giao dịch thanh toán của khách hàng, tích hợp đối soát hình ảnh hóa đơn hoặc giao dịch ngân hàng tự động.

| Tên cột                | Kiểu dữ liệu (PG) | Prisma Type          | Ràng buộc / Mô tả                                                       |
| :--------------------- | :---------------- | :------------------- | :---------------------------------------------------------------------- |
| `id`                   | UUID              | String               | Khóa chính                                                              |
| `order_id`             | UUID              | String               | Khóa ngoại kết nối tới `orders.id`                                      |
| `amount`               | DECIMAL(15, 2)    | Decimal              | Số tiền giao dịch thanh toán                                            |
| `currency`             | VARCHAR(10)       | CurrencyCode (Enum)  | Tiền tệ giao dịch                                                       |
| `method`               | VARCHAR(50)       | PaymentMethod (Enum) | Hình thức: `BANK_TRANSFER`, `CASH`, `COD`                               |
| `status`               | VARCHAR(50)       | PaymentStatus (Enum) | Trạng thái: `PENDING`, `UPLOADED`, `VERIFIED`, `REJECTED`, `REFUNDED`   |
| `proof_image_url`      | TEXT              | String?              | URL lưu trữ hình ảnh bill chuyển khoản do khách upload                  |
| `bank_transaction_ref` | VARCHAR(150)      | String?              | Mã tham chiếu giao dịch ngân hàng (FT, Transaction ID để auto đối soát) |
| `verified_by_id`       | UUID              | String?              | Kế toán phê duyệt giao dịch (Khóa ngoại `users.id`)                     |
| `verified_at`          | TIMESTAMPTZ       | DateTime?            | Thời điểm kế toán bấm xác minh                                          |
| `notes`                | TEXT              | String?              | Ghi chú từ chối hoặc lý do chuyển khoản thừa/thiếu                      |
| `created_at`           | TIMESTAMPTZ       | DateTime             | Mặc định `now()`                                                        |
| `updated_at`           | TIMESTAMPTZ       | DateTime             | Tự động cập nhật                                                        |

---

### 2.9. Phân Hệ Vận Chuyển (Logistics & Shipments)

#### Bảng `shipments`

Quản lý giao vận thông qua Viettel Post, GHN, GHTK hoặc giao hàng thủ công bằng xe công ty.

| Tên cột              | Kiểu dữ liệu (PG) | Prisma Type             | Ràng buộc / Mô tả                                                                            |
| :------------------- | :---------------- | :---------------------- | :------------------------------------------------------------------------------------------- |
| `id`                 | UUID              | String                  | Khóa chính                                                                                   |
| `order_id`           | UUID              | String                  | Khóa ngoại kết nối tới `orders.id`                                                           |
| `provider`           | VARCHAR(50)       | ShippingProvider (Enum) | Nhà vận chuyển: `VIETTEL_POST`, `GHN`, `GHTK`, `SPX`, `MANUAL`                               |
| `tracking_number`    | VARCHAR(100)      | String                  | Mã vận đơn được cấp từ bên thứ 3 (Unique)                                                    |
| `status`             | VARCHAR(50)       | ShipmentStatus (Enum)   | Trạng thái giao vận: `PENDING`, `PICKED_UP`, `IN_TRANSIT`, `DELIVERED`, `RETURNED`, `FAILED` |
| `estimated_delivery` | TIMESTAMPTZ       | DateTime?               | Ngày dự kiến giao hàng thành công                                                            |
| `delivered_at`       | TIMESTAMPTZ       | DateTime?               | Thời điểm giao hàng thành công thực tế                                                       |
| `shipping_fee`       | DECIMAL(12, 2)    | Decimal                 | Chi phí vận chuyển thực tế từ hãng                                                           |
| `currency`           | VARCHAR(10)       | CurrencyCode (Enum)     | Đồng tiền chi trả phí vận chuyển                                                             |
| `created_at`         | TIMESTAMPTZ       | DateTime                | Mặc định `now()`                                                                             |
| `updated_at`         | TIMESTAMPTZ       | DateTime                | Tự động cập nhật                                                                             |

---

### 2.10. Phân Hệ Kế Toán & Quản Lý Dòng Tiền (Accounting & Cash Flow)

#### Bảng `bank_accounts`

Lưu trữ thông tin các tài khoản ngân hàng hoặc quỹ tiền mặt vật lý để đối soát dòng tiền.

| Tên cột          | Kiểu dữ liệu (PG) | Prisma Type         | Ràng buộc / Mô tả                                                   |
| :--------------- | :---------------- | :------------------ | :------------------------------------------------------------------ |
| `id`             | UUID              | String              | Khóa chính                                                          |
| `account_name`   | VARCHAR(100)      | String              | Tên tài khoản (ví dụ: Techcombank Công Ty, Quỹ Tiền Mặt Chính)      |
| `bank_name`      | VARCHAR(100)      | String              | Tên ngân hàng (Techcombank, Vietcombank...) hoặc "CASH" đối với quỹ |
| `account_number` | VARCHAR(50)       | String?             | Số tài khoản ngân hàng (bỏ trống đối với quỹ tiền mặt)              |
| `balance`        | DECIMAL(15, 2)    | Decimal             | Số dư khả dụng hiện tại trong tài khoản                             |
| `currency`       | VARCHAR(10)       | CurrencyCode (Enum) | Đơn vị tiền tệ quản lý tài khoản (`VND`, `USD`)                     |
| `is_active`      | BOOLEAN           | Boolean             | Mặc định `true`                                                     |
| `created_at`     | TIMESTAMPTZ       | DateTime            | Mặc định `now()`                                                    |
| `updated_at`     | TIMESTAMPTZ       | DateTime            | Tự động cập nhật                                                    |

#### Bảng `cash_transactions`

Nhật ký chi tiết các giao dịch Thu (Receipt) và Chi (Payment) trong toàn bộ hệ thống doanh nghiệp.

| Tên cột            | Kiểu dữ liệu (PG) | Prisma Type                    | Ràng buộc / Mô tả                                                                                               |
| :----------------- | :---------------- | :----------------------------- | :-------------------------------------------------------------------------------------------------------------- |
| `id`               | UUID              | String                         | Khóa chính                                                                                                      |
| `type`             | VARCHAR(50)       | CashTransactionType (Enum)     | Loại giao dịch: `INFLOW` (Thu), `OUTFLOW` (Chi)                                                                 |
| `category`         | VARCHAR(50)       | CashTransactionCategory (Enum) | Phân loại dòng tiền: `SALE_REVENUE`, `DEBT_RECOVERY`, `MATERIAL_PURCHASE`, `SHIPPING_COST`, `SALARY`, `RENT`... |
| `amount`           | DECIMAL(15, 2)    | Decimal                        | Số tiền giao dịch                                                                                               |
| `currency`         | VARCHAR(10)       | CurrencyCode (Enum)            | Đơn vị tiền tệ giao dịch                                                                                        |
| `transaction_date` | TIMESTAMPTZ       | DateTime                       | Ngày phát sinh giao dịch thực tế                                                                                |
| `reference_id`     | UUID              | String?                        | ID tài liệu đối chiếu (ID Đơn hàng `orders.id`, ID Thanh toán `payments.id`...)                                 |
| `reference_type`   | VARCHAR(100)      | String?                        | Tên bảng đối chiếu (ví dụ: "Order", "Payment", "PurchaseInvoice")                                               |
| `bank_account_id`  | UUID              | String?                        | Khóa ngoại kết nối tới tài khoản chi/nhận tiền `bank_accounts.id`                                               |
| `payment_method`   | VARCHAR(50)       | PaymentMethod (Enum)           | Hình thức giao dịch: `BANK_TRANSFER`, `CASH`...                                                                 |
| `proof_image_url`  | TEXT              | String?                        | Ảnh hóa đơn, chứng từ chi tiêu đính kèm                                                                         |
| `description`      | TEXT              | String                         | Nội dung diễn giải mục đích thu/chi                                                                             |
| `created_by_id`    | UUID              | String                         | Nhân viên lập phiếu (Kế toán hoặc Admin - Khóa ngoại `users.id`)                                                |
| `created_at`       | TIMESTAMPTZ       | DateTime                       | Mặc định `now()`                                                                                                |

#### Bảng `debt_records`

Nhật ký quản lý phê duyệt và theo dõi các khoản nợ phải thu (từ khách hàng) và nợ phải trả (cho nhà cung cấp).

| Tên cột                | Kiểu dữ liệu (PG) | Prisma Type       | Ràng buộc / Mô tả                                                                                  |
| :--------------------- | :---------------- | :---------------- | :------------------------------------------------------------------------------------------------- |
| `id`                   | UUID              | String            | Khóa chính                                                                                         |
| `customer_id`          | UUID              | String            | Khóa ngoại nối tới `customers.id`                                                                  |
| `order_id`             | UUID              | String?           | Khóa ngoại nối tới `orders.id` (nếu nợ phát sinh từ đơn bán hàng)                                  |
| `amount`               | DECIMAL(15, 2)    | Decimal           | Số tiền nợ ghi nhận                                                                                |
| `debt_type`            | VARCHAR(50)       | DebtType (Enum)   | Phân loại nợ: `RECEIVABLE` (Phải thu), `PAYABLE` (Phải trả)                                        |
| `due_date`             | TIMESTAMPTZ       | DateTime          | Hạn cuối thanh toán nợ                                                                             |
| `status`               | VARCHAR(50)       | DebtStatus (Enum) | Trạng thái nợ: `PENDING_APPROVAL`, `APPROVED`, `REJECTED`, `ACTIVE`, `PAID`, `OVERDUE`, `BAD_DEBT` |
| `reason`               | TEXT              | String            | Lý do phát sinh công nợ (lấy hàng nợ, gia hạn...)                                                  |
| `repayment_evaluation` | TEXT              | String?           | Ghi chú đánh giá năng lực hoàn trả của khoản nợ này                                                |
| `within_budget`        | BOOLEAN           | Boolean           | Có nằm trong khoản/hạn mức dự trù rủi ro tài chính của công ty?                                    |
| `approved_by_id`       | UUID              | String?           | Người phê duyệt duyệt công nợ (Khóa ngoại `users.id`)                                              |
| `approved_at`          | TIMESTAMPTZ       | DateTime?         | Thời điểm bấm duyệt                                                                                |
| `notes`                | TEXT              | String?           | Ghi chú bổ sung                                                                                    |
| `created_at`           | TIMESTAMPTZ       | DateTime          | Mặc định `now()`                                                                                   |
| `updated_at`           | TIMESTAMPTZ       | DateTime          | Tự động cập nhật                                                                                   |

#### Bảng `inventory_depreciations`

Nhật ký kiểm kê, khấu hao, hao hụt và hủy bỏ hàng tồn kho (thành phẩm, nguyên vật liệu thô, phụ gia, bao bì).

| Tên cột              | Kiểu dữ liệu (PG) | Prisma Type | Ràng buộc / Mô tả                                                |
| :------------------- | :---------------- | :---------- | :--------------------------------------------------------------- |
| `id`                 | UUID              | String      | Khóa chính                                                       |
| `product_variant_id` | UUID              | String      | Khóa ngoại nối tới `product_variants.id`                         |
| `warehouse_id`       | UUID              | String      | Khóa ngoại nối tới `warehouses.id`                               |
| `quantity`           | DECIMAL(12, 4)    | Decimal     | Số lượng hàng bị khấu hao / hủy bỏ                               |
| `original_cost`      | DECIMAL(15, 2)    | Decimal     | Giá vốn gốc ban đầu của lượng hàng bị khấu hao                   |
| `depreciated_value`  | DECIMAL(15, 2)    | Decimal     | Giá trị khấu hao thực tế ghi nhận (được tính là chi phí mất mát) |
| `reason`             | TEXT              | String      | Lý do hao hụt (hết hạn, bay hơi, hư hỏng vỏ chai, đổ vỡ...)      |
| `reported_by_id`     | UUID              | String      | Người kiểm kho báo cáo (Khóa ngoại `users.id`)                   |
| `approved_by_id`     | UUID              | String?     | Kế toán trưởng hoặc Admin duyệt khấu hao (Khóa ngoại `users.id`) |
| `approved_at`        | TIMESTAMPTZ       | DateTime?   | Thời điểm bấm phê duyệt khấu hao                                 |
| `notes`              | TEXT              | String?     | Ghi chú thêm                                                     |
| `created_at`         | TIMESTAMPTZ       | DateTime    | Mặc định `now()`                                                 |
| `updated_at`         | TIMESTAMPTZ       | DateTime    | Tự động cập nhật                                                 |

#### Bảng `tax_rules`

Bảng lưu trữ các công thức và quy tắc tính thuế suất VAT, thuế tiêu thụ đặc biệt hoặc các loại thuế suất khác áp dụng theo thời gian và đặc thù sản phẩm.

| Tên cột          | Kiểu dữ liệu (PG) | Prisma Type         | Ràng buộc / Mô tả                                         |
| :--------------- | :---------------- | :------------------ | :-------------------------------------------------------- |
| `id`             | UUID              | String              | Khóa chính                                                |
| `name`           | VARCHAR(150)      | String              | Tên quy tắc (ví dụ: VAT thành phẩm 2026, Thuế BVMT nhớt)  |
| `description`    | TEXT              | String?             | Chi tiết quy tắc                                          |
| `product_type`   | VARCHAR(50)       | ProductType (Enum)? | Bộ lọc loại sản phẩm áp dụng (nếu có)                     |
| `engine_type`    | VARCHAR(50)       | EngineType (Enum)?  | Bộ lọc loại động cơ áp dụng (nếu có)                      |
| `formula_expr`   | VARCHAR(255)      | String              | Biểu thức công thức tính thuế (ví dụ: `basePrice * 0.10`) |
| `effective_from` | TIMESTAMPTZ       | DateTime            | Thời điểm bắt đầu có hiệu lực                             |
| `effective_to`   | TIMESTAMPTZ       | DateTime?           | Thời điểm hết hiệu lực (nếu trống là vô hạn)              |
| `is_active`      | BOOLEAN           | Boolean             | Mặc định `true`                                           |
| `created_at`     | TIMESTAMPTZ       | DateTime            | Mặc định `now()`                                          |
| `updated_at`     | TIMESTAMPTZ       | DateTime            | Tự động cập nhật                                          |

#### Bảng `audit_logs`

Nhật ký kiểm toán hệ thống, ghi nhận tất cả hành động thay đổi dữ liệu nhạy cảm liên quan đến sản phẩm, công thức, kho hàng và tài chính.

| Tên cột       | Kiểu dữ liệu (PG) | Prisma Type | Ràng buộc / Mô tả                                                   |
| :------------ | :---------------- | :---------- | :------------------------------------------------------------------ |
| `id`          | UUID              | String      | Khóa chính                                                          |
| `user_id`     | UUID              | String?     | Nhân viên thực hiện hành động (Khóa ngoại `users.id`)               |
| `action`      | VARCHAR(100)      | String      | Hành động thực hiện (ví dụ: `PRODUCT_CREATED`, `RECIPE_UPDATED`...) |
| `entity_name` | VARCHAR(100)      | String      | Tên bảng bị tác động (ví dụ: "Product", "Recipe", "StockItem")      |
| `entity_id`   | UUID              | String      | ID của bản ghi bị tác động                                          |
| `old_values`  | JSONB             | String?     | Giá trị cũ trước khi cập nhật (dưới dạng JSON string/object)        |
| `new_values`  | JSONB             | String?     | Giá trị mới sau khi cập nhật (dưới dạng JSON string/object)         |
| `ip_address`  | VARCHAR(50)       | String?     | Địa chỉ IP của client thực hiện                                     |
| `user_agent`  | TEXT              | String?     | Trình duyệt/Thiết bị của client thực hiện                           |
| `created_at`  | TIMESTAMPTZ       | DateTime    | Mặc định `now()`                                                    |

---

## 3. Lược Đồ Quan Hệ Thực Thể (Entity Relationship Diagram - ERD)

Dưới đây là sơ đồ mối quan hệ giữa các thực thể cốt lõi trong Magic2T ERP:

```mermaid
erDiagram
    users ||--o{ orders : "creates/approves"
    users ||--o{ stock_movements : "logs"
    users ||--o{ production_batches : "manages"
    users ||--o{ payments : "verifies"
    users ||--o{ customers : "refers (affiliate)"
    users ||--o{ cash_transactions : "records"

    bank_accounts ||--o{ cash_transactions : "hosts"
    payments ||--o{ cash_transactions : "settles"

    customers ||--o{ shipping_addresses : "has"
    customers ||--o{ orders : "places"

    shipping_addresses ||--o{ orders : "delivers to"

    product_categories ||--o{ product_categories : "parent/child"
    product_categories ||--o{ products : "contains"

    products ||--o{ product_variants : "has"

    product_variants ||--o{ price_lists : "defines pricing"
    product_variants ||--o{ stock_items : "stored in"
    product_variants ||--o{ stock_movements : "tracks"
    product_variants ||--o{ recipe_items : "used as ingredient"
    product_variants ||--o{ recipes : "output product"
    product_variants ||--o{ order_items : "ordered item"

    price_lists ||--o{ price_quantity_tiers : "has"

    promotions ||--o{ promotion_rules : "restricted by"
    promotions ||--o{ orders : "applied to"

    warehouses ||--o{ stock_items : "houses"
    warehouses ||--o{ stock_movements : "tracks"
    warehouses ||--o{ production_batches : "stores output"

    recipes ||--o{ recipe_items : "composed of"
    recipes ||--o{ production_batches : "used for"

    production_batches ||--o{ production_batch_items : "contains allocation"
    production_batches ||--o{ stock_items : "creates batch stock"

    product_variants ||--o{ production_batch_items : "allocated variant"

    orders ||--o{ order_items : "details"
    orders ||--o{ payments : "paid by"
    orders ||--o{ shipments : "shipped via"
    orders ||--o{ debt_records : "accrues"

    customers ||--o{ debt_records : "owes"
    users ||--o{ debt_records : "approves"
    users ||--o{ inventory_depreciations : "reports/approves"
    users ||--o{ audit_logs : "triggers"

    product_variants ||--o{ inventory_depreciations : "depreciates"
    warehouses ||--o{ inventory_depreciations : "losses"
    tax_rules ||--o{ order_items : "determines rate"
```

---

## 4. Kế Hoạch Hiện Thực Hóa (Prisma Implementation Plan)

Sau khi được phê duyệt, thiết kế này sẽ được chuyển dịch trực tiếp thành Prisma schema tại file `apps/api/prisma/schema.prisma`.

Chúng tôi sẽ sử dụng các tính năng cao cấp của Prisma:

- **`@db.Decimal`**: Đảm bảo số lượng pha chế và giá tiền được chuyển hóa thành kiểu `numeric/decimal` chính xác tuyệt đối trong PostgreSQL.
- **`relation Mode = "foreignKeys"`**: Dùng ràng buộc khóa ngoại cứng ở tầng database nhằm tránh lỗi đồng bộ dữ liệu.
- **Index Optimization**: Thêm index trên các cột tìm kiếm thường xuyên như `sku`, `barcode`, `order_number`, `phone` để đảm bảo hệ thống phản hồi cực nhanh dưới 100ms.
