# Giáo Lý A Tỳ Đàm — Trang học & ôn tập Vi Diệu Pháp

Trang học A Tỳ Đàm (Abhidhamma) bằng tiếng Việt: Tứ Chân Đế, sơ đồ hướng dẫn
cách học, 89/121 Tâm, 52 Tâm sở, 28 Sắc pháp, Niết-bàn và lộ trình tâm, hệ tài
liệu hai lớp (Thắng Pháp Tập Yếu Luận làm bản đồ chính; Bộ Pháp Tụ và Bộ Phân
Tích làm từ điển tra cứu), flashcards, trắc nghiệm có lời giải, thuật ngữ
Pāli–Việt và trợ lý chat DeepSeek ở góc phải dưới.

## Cấu trúc

- `index.html` — toàn bộ trang (HTML/CSS/JS trong một file, không cần build).
- `api/chat.js` — Vercel serverless function gọi DeepSeek. API key chỉ đọc từ
  biến môi trường phía máy chủ, không nằm trong trang web.
- `.env.example` — mẫu biến môi trường (không chứa key thật).

Không có bước build, không có thư viện npm nào cần cài.

## Deploy lên Vercel

1. Đẩy thư mục này lên GitHub (repo `stonrejack/Abhidhamma`).
2. Vào [vercel.com](https://vercel.com), chọn **Add New > Project**, import repo
   trên. Framework Preset để **Other**, không cần Build Command hay Output
   Directory (trang tĩnh + thư mục `api/` được Vercel nhận tự động).
3. Trước hoặc sau lần deploy đầu, vào **Project Settings > Environment
   Variables** và thêm biến:
   - Name: `DEEPSEEK_API_KEY`
   - Value: API key DeepSeek của bạn (lấy tại
     https://platform.deepseek.com/api_keys)
   - Áp dụng cho Production (và Preview nếu muốn).
4. **Quan trọng:** sau khi thêm hoặc sửa biến môi trường, phải **redeploy**
   (Deployments > … > Redeploy) thì function mới nhận key mới.
5. Mở trang, bấm nút **Trợ lý** ở góc phải dưới và hỏi thử. Nếu chưa cấu hình
   key, trợ lý sẽ báo rõ cần thêm `DEEPSEEK_API_KEY` trên Vercel.

Tuyệt đối không dán API key vào `index.html`, vào README hay commit lên GitHub.
Key chỉ nằm trong Environment Variables của Vercel.

## Chạy thử ở máy

Cần Vercel CLI để chạy cả trang tĩnh lẫn function `api/chat.js`:

```bash
npm i -g vercel
cp .env.example .env.local   # rồi điền DEEPSEEK_API_KEY thật vào .env.local
vercel dev
```

`.env.local` đã nằm trong `.gitignore` nên không bị commit. Nếu chỉ mở
`index.html` bằng trình duyệt, phần học vẫn xem được nhưng trợ lý chat sẽ
không gọi được `/api/chat`.

## Lưu ý bảo mật và chi phí

- Trang công khai nghĩa là **bất kỳ ai mở trang cũng hỏi được trợ lý**, và mỗi
  câu hỏi tiêu số dư DeepSeek của chủ trang. Function đã giới hạn độ dài câu
  hỏi, số tin nhắn và `max_tokens`, nhưng đó chỉ là rào cơ bản.
- Nên cân nhắc bật **Vercel Deployment Protection** (Project Settings >
  Deployment Protection) nếu chỉ muốn tự học, hoặc đặt giới hạn chi tiêu /
  theo dõi số dư trên trang quản trị DeepSeek, và thêm rate limit
  (ví dụ Vercel Firewall) nếu trang được chia sẻ rộng.
- Nếu nghi key bị lộ, thu hồi key cũ tại platform.deepseek.com, tạo key mới,
  cập nhật Environment Variables trên Vercel rồi redeploy.

## Hệ tài liệu của trang

- **Bản đồ chính:** Thắng Pháp Tập Yếu Luận (Abhidhammattha-saṅgaha), kèm giảng
  giải của Bhikkhu Bodhi hoặc HT. Tịnh Sự — đọc để nắm khung tổng thể.
- **Từ điển tra cứu chi tiết:** Bộ Pháp Tụ (Dhammasaṅgaṇī) và Bộ Phân Tích
  (Vibhaṅga) — mở đúng đoạn tương ứng để đối chiếu định nghĩa gốc, ví dụ đoạn
  [16]–[65] về Đại thiện tâm (số đoạn có thể lệch theo ấn bản).

Nội dung trên trang được diễn giải lại bằng lời riêng, kèm ghi nguồn và số đoạn
để tra cứu, không sao chép nguyên văn dài từ sách.
