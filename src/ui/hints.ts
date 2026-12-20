import type { Level } from '../engine/types.ts'

/** English for the hints in levels.json, which are Vietnamese. Keyed by the original, so renumbering levels is safe. */
const ENGLISH: Record<string, string> = {
  'Hàm hằng: y luôn bằng một số.': 'Constant function: y is always the same number.',
  'Đi 12 ngang thì phải lên 3.': 'Go 12 across, 3 up.',
  'Hệ số góc âm thì đường đi xuống.': 'A negative slope goes down.',
  'Gốc, cuộn giấy và bồn nằm trên một đường thẳng.': 'You, the paper and the toilet are on one straight line.',
  'Tại x = 6, tia phải nằm giữa y = 1 và y = 2.': 'At x = 6, the stream must be between y = 1 and y = 2.',
  'Luồn dưới mái rồi mới vọt lên: a dương.': 'Sneak under the awning, then shoot up: a is positive.',
  'a âm thì parabol úp xuống.': 'With a negative a, the parabola opens downward.',
  'Dạng đỉnh a(x-h)^2 + k.': 'Vertex form: a(x-h)^2 + k.',
  'Đỉnh parabol phải nằm giữa đầu ông chú và cái quạt.': "The top of the parabola goes between the uncle's head and the fan.",
  'Đường càng thoải càng ít tốn năng lượng.': 'The flatter the curve, the less pee it takes.',
  'abs() tạo góc nhọn chữ V.': 'abs() makes a sharp V.',
  'Cột trên dưới xen kẽ, khoảng cách ≈ π.': 'Poles alternate up and down, about π apart.',
  'a·sin(bx): a là biên độ, b quyết định chu kỳ.': 'a·sin(bx): a is the amplitude, b sets the period.',
  'Xu hướng tăng + dao động.': 'A rising trend plus a wave.',
  'Đi qua (3,3), (6,0), (9,3), (12,0).': 'Go through (3,3), (6,0), (9,3), (12,0).',
  'Gió kéo tia xuống -0.05x². Bù lại đi.': 'The wind pulls the stream down by 0.05x². Make up for it.',
  'Dùng toán tử điều kiện: cond ? a : b': 'Use the conditional operator: cond ? a : b',
  'Sau khi chạm gương, tia quay ngược lại nhưng x vẫn tiếp tục tăng.':
    'After the mirror the stream comes back, but x keeps growing.',
  'Đường thẳng tới quá sớm. Làm đường dài ra để tới đúng lúc quạt hở.':
    'A straight line arrives too early. Take a longer path to meet the gap in the fan.',
  'Bồn di chuyển theo thời gian. Tính thời gian bay = độ dài cung / tốc độ.':
    'The toilet moves over time. Flight time = arc length / speed.',
}

export function hintText({ hint }: Level): string {
  return ENGLISH[hint] ?? hint
}
