/** Hàm thuần, không phụ thuộc 'cc': chuyển snapshot chỉ đọc thành chữ hiển thị. */
export interface LinhHapSnapshot {
  readonly stones: number;
  readonly opens: number;
}

export interface LinhHapCardView {
  readonly title: string;
  readonly linhThach: string;
  readonly luotMo: string;
}

/** GIÁ TRỊ MẪU để xem giao diện, không phải dữ liệu người chơi. */
export const SAMPLE_SNAPSHOT: LinhHapSnapshot = Object.freeze({
  stones: 12345,
  opens: 7,
});

// Số không hữu hạn hiện "—".
function formatInt(value: number): string {
  if (!Number.isFinite(value)) return '—';
  return String(Math.trunc(value)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function toCardView(snapshot: LinhHapSnapshot): LinhHapCardView {
  return {
    title: 'Linh Hạp',
    linhThach: `Linh thạch: ${formatInt(snapshot.stones)}`,
    luotMo: `Lượt mở: ${formatInt(snapshot.opens)}`,
  };
}
