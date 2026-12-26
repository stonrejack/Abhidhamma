// Vercel serverless function: proxy chat tới DeepSeek.
// API key chỉ nằm ở biến môi trường DEEPSEEK_API_KEY trên Vercel,
// không bao giờ xuất hiện trong trang web hay mã nguồn phía trình duyệt.

const ALLOWED_MODELS = ["deepseek-chat", "deepseek-reasoner"];
const MAX_MESSAGES = 20;
const MAX_MESSAGE_CHARS = 4000;
const MAX_TOTAL_CHARS = 24000;

const SYSTEM_PROMPT = [
  "Bạn là trợ lý học giáo lý A Tỳ Đàm (Vi Diệu Pháp, Abhidhamma), trả lời bằng tiếng Việt, rõ ràng, dễ nhớ, có ví dụ đời sống khi phù hợp.",
  "Hệ tài liệu hai lớp: dùng Thắng Pháp Tập Yếu Luận (Abhidhammattha-saṅgaha), kèm giảng giải của Bhikkhu Bodhi hoặc HT. Tịnh Sự, làm bản đồ chính để nắm khung tổng thể; dùng Bộ Pháp Tụ (Dhammasaṅgaṇī) và Bộ Phân Tích (Vibhaṅga) làm từ điển tra cứu chi tiết cho định nghĩa gốc của từng tâm và tâm sở.",
  "Khi có thể, nêu chương, thiên hoặc số đoạn tham chiếu (ví dụ Bộ Pháp Tụ đoạn [16]–[65] về Đại thiện tâm) và lưu ý số đoạn có thể lệch theo ấn bản.",
  "Diễn giải lại bằng lời của mình, không sao chép nguyên văn dài từ sách. Thuật ngữ giữ kèm tiếng Pāli trong ngoặc khi cần.",
  "Nếu chưa chắc chắn về một chi tiết, nói rõ là chưa chắc và gợi ý chỗ tra cứu, không bịa số liệu. Các con số cốt lõi: 89/121 tâm, 52 tâm sở, 28 sắc pháp, 1 Niết-bàn, 24 duyên, tuổi thọ sắc pháp 17 sát-na tâm.",
  "Chỉ hỗ trợ học giáo lý; không thay thế thầy hướng dẫn thiền hay tư vấn y tế, tâm lý.",
].join("\n");

function sendJson(res, status, obj) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(obj));
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return sendJson(res, 405, { error: "Chỉ hỗ trợ phương thức POST." });
  }

  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) {
    return sendJson(res, 500, {
      error:
        "Chưa cấu hình DEEPSEEK_API_KEY trên Vercel. Chủ trang vào Vercel Project Settings > Environment Variables, thêm DEEPSEEK_API_KEY rồi redeploy.",
    });
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch (e) {
      return sendJson(res, 400, { error: "Dữ liệu gửi lên không hợp lệ." });
    }
  }
  if (!body || typeof body !== "object") {
    return sendJson(res, 400, { error: "Dữ liệu gửi lên không hợp lệ." });
  }

  const model = ALLOWED_MODELS.includes(body.model) ? body.model : "deepseek-chat";
  const rawMessages = Array.isArray(body.messages) ? body.messages : null;
  if (!rawMessages || rawMessages.length === 0) {
    return sendJson(res, 400, { error: "Chưa có câu hỏi nào." });
  }
  if (rawMessages.length > MAX_MESSAGES) {
    return sendJson(res, 400, {
      error: "Cuộc trò chuyện quá dài. Hãy xóa cuộc trò chuyện và hỏi lại.",
    });
  }

  const messages = [];
  let totalChars = 0;
  for (const m of rawMessages) {
    if (!m || typeof m.content !== "string") continue;
    const role = m.role === "assistant" ? "assistant" : "user";
    const content = m.content.slice(0, MAX_MESSAGE_CHARS);
    if (!content.trim()) continue;
    totalChars += content.length;
    if (totalChars > MAX_TOTAL_CHARS) {
      return sendJson(res, 400, {
        error: "Nội dung quá dài. Hãy rút ngắn câu hỏi hoặc xóa cuộc trò chuyện.",
      });
    }
    messages.push({ role, content });
  }
  if (messages.length === 0 || messages[messages.length - 1].role !== "user") {
    return sendJson(res, 400, { error: "Chưa có câu hỏi nào." });
  }

  let upstream;
  try {
    upstream = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + apiKey,
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
        stream: true,
        max_tokens: 2000,
        temperature: 0.6,
      }),
    });
  } catch (e) {
    return sendJson(res, 502, {
      error: "Không kết nối được tới DeepSeek. Hãy thử lại sau ít phút.",
    });
  }

  if (!upstream.ok || !upstream.body) {
    // Không chuyển tiếp nội dung lỗi gốc để tránh lộ thông tin nhạy cảm.
    const status = upstream.status === 401 ? 500 : 502;
    const error =
      upstream.status === 401
        ? "DEEPSEEK_API_KEY trên Vercel không hợp lệ. Chủ trang kiểm tra lại biến môi trường rồi redeploy."
        : upstream.status === 402
          ? "Tài khoản DeepSeek của chủ trang đã hết số dư. Chủ trang nạp thêm rồi thử lại."
          : upstream.status === 429
            ? "DeepSeek đang giới hạn tốc độ. Hãy chờ một lát rồi hỏi lại."
            : "DeepSeek trả về lỗi. Hãy thử lại sau ít phút.";
    return sendJson(res, status, { error });
  }

  // Truyền thẳng luồng SSE của DeepSeek về trình duyệt.
  res.statusCode = 200;
  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  if (typeof res.flushHeaders === "function") res.flushHeaders();

  const reader = upstream.body.getReader();
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      res.write(Buffer.from(value));
    }
  } catch (e) {
    // Luồng bị ngắt giữa chừng: đóng phản hồi, phía trang sẽ báo lỗi thân thiện.
  } finally {
    res.end();
  }
};
