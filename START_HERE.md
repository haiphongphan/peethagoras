# Peethagoras: bắt đầu với Claude Code

*Math, but make it piss.* Người chơi gõ f(x), tia nước tiểu đi theo đồ thị và phải trúng bồn. Game có 20 màn, độ khó tăng dần. Lưới toạ độ bật/tắt được.

## 1. Chuẩn bị (chỉ làm một lần)

```bash
# giải nén bộ kit này thành thư mục dự án
cd peethagoras
git init

# kết nối Figma MCP (file .mcp.json đã có sẵn, chỉ cần đăng nhập)
claude
# trong Claude Code gõ:  /mcp  → chọn figma → Authenticate → Allow access
```

`docs/FIGMA.md` đã điền sẵn link file Figma và node id của từng màn hình, từng map, từng component (kể cả nút bật/tắt lưới). Bạn không cần điền gì thêm.

## 2. Các file trong kit

| File | Dùng để |
|---|---|
| `CLAUDE.md` | Claude Code tự đọc mỗi phiên: tên game, stack, kiến trúc, quy tắc làm việc |
| `docs/GAME_RULES.md` | Luật chơi chính xác, **đường cong độ khó**, **bật/tắt lưới**, cách tính sao |
| `docs/ART_DIRECTION.md` | Màu, font, kiểu tia nước, theme 4 thế giới, cách vẽ vật cản, câu chữ tục |
| `docs/FIGMA.md` | Link Figma, node id, cấu trúc layer của map, công thức toạ độ → pixel |
| `docs/ROADMAP.md` | Các milestone M0 → M5 |
| `src/levels/levels.json` | 20 map theo thứ tự chơi: toạ độ, năng lượng, mốc sao, độ khó, lời giải mẫu |
| `src/levels/figma-nodes.json` | Bảng tra node Figma cho code dùng |
| `scripts/build_levels.py` | Sinh `levels.json`: sắp thứ tự độ khó, tính năng lượng và sao, mô phỏng xác nhận cả 20 lời giải đều thắng |
| `scripts/map_geometry.py` + `scripts/figma_draw_world.js` | Công cụ vẽ map lên Figma, dùng lại khi sửa hoặc thêm map |
| `.claude/commands/*.md` | Lệnh tắt: `/milestone`, `/figma-screen`, `/figma-map`, `/new-level` |

## 3. Độ khó tăng dần (đã có sẵn trong data)

Mỗi màn khó hơn màn trước nhờ 4 "núm vặn". Cả 4 đều do `scripts/build_levels.py` tính, không ai sửa tay:

1. **Mỗi màn dạy thêm một ý mới**:
   - Thế giới 1: hằng số → hệ số góc → hệ số góc âm → thẳng hàng → canh chính xác.
   - Thế giới 2: x² → ax²+bx → dạng đỉnh → khe hẹp → tiết kiệm.
   - Thế giới 3: abs → sin → a·sin(bx) → xu hướng + sóng → tổng hợp.
   - Thế giới 4: gió → hàm từng khúc → gương → canh giờ → tất cả.
2. **Năng lượng siết dần** từ 160% xuống 112% so với lời giải mẫu. Màn boss (x-5) bị siết thêm, nên bắn vồng bừa là cạn nước.
3. **Mốc 2 sao siết dần** từ 115% xuống 105%.
4. **Nét đứt xem trước khi gõ ngắn dần**: thế giới 1 thấy 4 đơn vị, thế giới 2 thấy 3, thế giới 3 thấy 2, thế giới 4 thấy 1, trùm cuối không thấy gì.

Phân hạng: Tutorial (1–3) → Easy (4–8) → Medium (9–14) → Hard (15–19) → Final (20). Qua màn trước (≥ 1 sao) mới mở màn sau.

## 4. Prompt theo từng bước

Mỗi prompt dưới đây dán vào một phiên mới, hoặc gõ `/clear` trước khi dán.

### Bước 1: Khung dự án + engine (M0 + M1)

```
Đọc CLAUDE.md, docs/GAME_RULES.md, docs/ROADMAP.md, src/levels/levels.json và scripts/build_levels.py.

Đây là game Peethagoras: người chơi nhập f(x), tia nước tiểu đi theo đồ thị. Hôm nay làm M0 (scaffold, package name "peethagoras") và M1 (engine thuần TypeScript, chưa có UI).

Yêu cầu quan trọng:
- Engine trong src/engine phải cho kết quả thắng/thua giống hệt scripts/build_levels.py với mọi lời giải mẫu trong levels.json.
- Parse bằng mathjs với scope bị giới hạn, tuyệt đối không dùng eval.
- Viết tests/levels.test.ts kiểm tra cả 20 level, các test "lời giải ngây thơ phải thua", và các test đường cong độ khó ghi trong ROADMAP (rank 1..20, energyFactor giảm dần, previewUnits giảm dần, boss chặt hơn hai màn bên cạnh).
- Type Level phải có trường difficulty { rank, tier, boss, previewUnits, energyFactor }.
- Thêm script npm run verify:levels in bảng kết quả và dòng ALL OK.

Trước khi code, trình bày plan và cấu trúc file cho tôi duyệt.
```

### Bước 2: Màn chơi giống Figma + bật/tắt lưới (M2)

```
/milestone M2
Đọc thêm docs/FIGMA.md và docs/ART_DIRECTION.md.
- Export 10 component trong section "Map kit / components" (node 7:295) ra SVG vào src/assets/sprites/.
- Vẽ playfield theo đúng công thức px = 150 + 54x, py = 660 − 54y trên canvas thiết kế 1280×900.
- Lưới toạ độ là một lớp riêng, bật/tắt được: nút GRID trên HUD (component Toggle / Grid, node 15:196), phím tắt G, và lưu lựa chọn trong src/store/settings.ts (localStorage bọc try/catch). Tắt lưới chỉ ẩn các đường kẻ; trục, vạch chia và số vẫn giữ. Lưới không ảnh hưởng va chạm, năng lượng hay sao.
- Nét đứt xem trước khi gõ chỉ dài đúng difficulty.previewUnits của màn đó.
Xong thì chạy /figma-map 1-5 và /figma-map 2-4 để so với Figma, rồi chụp một màn ở trạng thái GRID ON và GRID OFF cho tôi xem.
```

### Bước 3: UI từ Figma + tiến trình theo độ khó (M3)

```
/figma-screen Gameplay
```

Làm lần lượt các màn còn lại: `Main Menu`, `World Map`, `Win modal`, `Lose modal`. Sau đó:

```
/milestone M3
- Lưu tiến độ, mở khoá theo luật trong docs/GAME_RULES.md > Difficulty curve (≥ 1 sao mở màn sau, thắng boss mở thế giới sau).
- World Map hiện tier của từng màn (Tutorial/Easy/Medium/Hard/Final) và biểu tượng đầu lâu ở màn boss.
- Settings có công tắc Grid dùng chung store với nút trên HUD.
- Thắng khi đang tắt lưới thì hiện huy hiệu "EYEBALLED IT" trên Win modal và lưu theo từng màn.
- Mọi chữ hiển thị dùng tên Peethagoras và lấy từ bảng copy trong docs/ART_DIRECTION.md.
```

### Bước 4: Hiệu ứng (M4)

```
/milestone M4
Tia nước tiểu cần có cảm giác lỏng: giọt rơi theo đường đi, tóe vàng khi chạm đích hoặc vật cản, vũng nước lan ra, ruồi bay quanh bồn. Thanh BLADDER PRESSURE tụt theo đúng độ dài cung. Màn boss có intro "BOSS: hold it in" trước khi chơi.
```

### Khi muốn thêm map mới

```
/new-level parabol chui dưới gầm cầu, thế giới 2, có 2 cuộn giấy
```

Claude sẽ tự chọn chỗ chèn màn mới vào đường cong độ khó, chạy lại `build_levels.py` để đánh số và tính năng lượng, rồi vẽ map lên Figma.

## 5. Mẹo

- Mỗi milestone nên làm trong một phiên riêng. Xong thì commit rồi `/clear`, để context luôn gọn.
- Nếu Claude bắt đầu tự sửa luật chơi hoặc chỉnh tay năng lượng và sao trong `levels.json`, nhắc nó: "luật nằm trong docs/GAME_RULES.md, độ khó do scripts/build_levels.py sinh ra".
- Layer `DEV overlays` trong Figma (tia lời giải, hitbox, chip lời giải) chỉ để kiểm tra map. Không được vẽ chúng vào game.
- Khi đổi toạ độ map, chạy `python3 scripts/build_levels.py` (hoặc `npm run verify:levels` sau M1) trước khi commit.
