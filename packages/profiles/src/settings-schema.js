// Single source of truth for controller steering, pedal, and UI settings shared across
// Phone Controller, Gateway, and Windows Desktop Receiver.

export const STEER_RANGE_PRESETS = Object.freeze([360, 540, 720, 900, 1080]);

export const BACKENDS = Object.freeze([
  Object.freeze({ id: 'xinput', label: 'Tay cầm Xbox (XInput)' }),
  Object.freeze({ id: 'vjoy', label: 'Vô-lăng ảo (vJoy 70 nút)' })
]);

export const STEERING_INPUT_MODES = Object.freeze([
  Object.freeze({ id: 'wheel', icon: '🛞', label: 'Vô-lăng xoay' }),
  Object.freeze({ id: 'joystick', icon: '🕹️', label: 'Cần gạt Joystick' }),
  Object.freeze({ id: 'buttons', icon: '◀▶', label: 'Nút bấm Trái / Phải (◀ ▶)' })
]);

export const WHEEL_LAYOUT_OPTIONS = Object.freeze([
  Object.freeze({ id: 'left', label: 'Bên trái' }),
  Object.freeze({ id: 'right', label: 'Bên phải' })
]);

export const SEND_RATE_OPTIONS = Object.freeze([
  Object.freeze({ id: 60, label: '60 Hz' }),
  Object.freeze({ id: 120, label: '120 Hz' })
]);

export const CONTROL_SETTING_DEFINITIONS = Object.freeze([
  Object.freeze({
    key: 'steeringRangeDeg',
    group: 'steering',
    label: 'Góc xoay vô-lăng',
    hint: '900°–1080° hợp xe tải/lái thật; 360°–540° hợp đua xe/Drift.',
    type: 'range',
    min: 90,
    max: 1080,
    step: 30,
    uiScale: 1,
    unit: '°',
    defaultValue: 900,
    presets: STEER_RANGE_PRESETS
  }),
  Object.freeze({
    key: 'steeringDeadzone',
    group: 'steering',
    label: 'Độ rơ tâm vô-lăng',
    hint: 'Để 0% cho nhạy ngay; tăng 1–3% nếu muốn giữ thẳng xe đầm hơn.',
    type: 'range',
    min: 0,
    max: 0.2,
    step: 0.01,
    uiScale: 100,
    unit: '%',
    defaultValue: 0
  }),
  Object.freeze({
    key: 'steeringOutside',
    group: 'steering',
    label: 'Giới hạn hết lái',
    hint: 'Để 100% dùng hết vòng xoay; giảm xuống để đánh hết lái nhanh hơn.',
    type: 'range',
    min: 0.5,
    max: 1.0,
    step: 0.01,
    uiScale: 100,
    unit: '%',
    defaultValue: 1.0
  }),
  Object.freeze({
    key: 'steeringCurve',
    group: 'steering',
    label: 'Độ nhạy quanh tâm',
    hint: '1.0 cân bằng; <1.0 bẻ lái gắt; >1.0 êm dịu ở góc nhỏ.',
    type: 'range',
    min: 0.5,
    max: 2.5,
    step: 0.1,
    uiScale: 1,
    decimals: 1,
    unit: '',
    defaultValue: 1
  }),
  Object.freeze({
    key: 'autoCenterMs',
    group: 'steering',
    label: 'Tốc độ tự trả lái',
    hint: 'Thời gian vô-lăng tự hồi về 0° khi thả tay.',
    type: 'range',
    min: 100,
    max: 1200,
    step: 50,
    uiScale: 1,
    unit: ' ms',
    defaultValue: 400
  }),
  Object.freeze({
    key: 'steeringInputMode',
    group: 'steering',
    label: 'Kiểu điều khiển lái (Xbox)',
    type: 'select',
    valueType: 'string',
    options: STEERING_INPUT_MODES,
    defaultValue: 'wheel',
    xinputOnly: true
  }),
  Object.freeze({
    key: 'buttonSteerRampMs',
    group: 'steering',
    label: 'Độ mượt nút Trái/Phải',
    type: 'range',
    min: 0,
    max: 400,
    step: 20,
    uiScale: 1,
    unit: ' ms',
    defaultValue: 120,
    xinputOnly: true
  }),
  Object.freeze({
    key: 'steeringInvert',
    group: 'steering',
    label: 'Đảo chiều đánh lái',
    type: 'boolean',
    defaultValue: false
  }),
  Object.freeze({
    key: 'pedalDeadzone',
    group: 'pedals',
    label: 'Vùng trễ đầu bàn đạp',
    hint: 'Mức chạm nhẹ ban đầu trước khi nhận ga hoặc phanh.',
    type: 'range',
    min: 0,
    max: 0.2,
    step: 0.01,
    uiScale: 100,
    unit: '%',
    defaultValue: 0.01
  }),
  Object.freeze({
    key: 'pedalOutside',
    group: 'pedals',
    label: 'Ngưỡng đạt 100% bàn đạp',
    hint: 'Để 99–100% đi hết hành trình; giảm xuống để đạp hết ga sớm hơn.',
    type: 'range',
    min: 0.6,
    max: 1.0,
    step: 0.01,
    uiScale: 100,
    unit: '%',
    defaultValue: 0.99
  }),
  Object.freeze({
    key: 'pedalCurve',
    group: 'pedals',
    label: 'Độ êm chân ga / phanh',
    hint: '1.0 cân bằng; >1.0 ga đầu êm; <1.0 bốc ga sớm.',
    type: 'range',
    min: 0.5,
    max: 2.5,
    step: 0.1,
    uiScale: 1,
    decimals: 1,
    unit: '',
    defaultValue: 1.0
  }),
  Object.freeze({
    key: 'clutchThreshold',
    group: 'pedals',
    label: 'Ngưỡng cắt côn',
    hint: 'Chỉ dùng cho hộp số sàn có côn.',
    type: 'range',
    min: 0.1,
    max: 0.9,
    step: 0.01,
    uiScale: 100,
    unit: '%',
    defaultValue: 0.5,
    clutchOnly: true
  }),
  Object.freeze({
    key: 'wheelLayout',
    group: 'experience',
    label: 'Vị trí vô-lăng',
    type: 'select',
    valueType: 'string',
    options: WHEEL_LAYOUT_OPTIONS,
    defaultValue: 'left'
  }),
  Object.freeze({
    key: 'sendRateHz',
    group: 'experience',
    label: 'Tốc độ gửi tín hiệu',
    type: 'select',
    valueType: 'number',
    options: SEND_RATE_OPTIONS,
    defaultValue: 60
  }),
  Object.freeze({
    key: 'hapticEnabled',
    group: 'experience',
    label: 'Rung nhẹ khi bấm nút (điện thoại)',
    type: 'boolean',
    defaultValue: true
  }),
  Object.freeze({
    key: 'showButtonHints',
    group: 'experience',
    label: 'Hiện số nút trên phím',
    type: 'boolean',
    defaultValue: true
  })
]);

export const CONTROL_SETTING_SCHEMA = Object.freeze(
  Object.fromEntries(CONTROL_SETTING_DEFINITIONS.map(def => [def.key, def]))
);

export const DEFAULT_CONTROL_SETTINGS = Object.freeze(
  Object.fromEntries(CONTROL_SETTING_DEFINITIONS.map(def => [def.key, def.defaultValue]))
);

const clampFinite = (raw, fallback, min, max) => {
  const num = Number(raw);
  return Number.isFinite(num) ? Math.max(min, Math.min(max, num)) : fallback;
};

export function validateControlSettings(input = {}, base = DEFAULT_CONTROL_SETTINGS) {
  const src = input && typeof input === 'object' ? input : {};
  const baseline = base && typeof base === 'object' ? base : DEFAULT_CONTROL_SETTINGS;
  const out = {};

  for (const def of CONTROL_SETTING_DEFINITIONS) {
    const raw = def.key in src ? src[def.key] : (def.key in baseline ? baseline[def.key] : def.defaultValue);
    if (def.type === 'range') {
      const clamped = clampFinite(raw, def.defaultValue, def.min, def.max);
      out[def.key] = def.decimals ? Number(clamped.toFixed(def.decimals)) : Math.round(clamped * 1000) / 1000;
    } else if (def.type === 'select') {
      const allowed = def.options.map(opt => opt.id);
      const coerced = def.valueType === 'number' ? Number(raw) : String(raw ?? '');
      const fallback = allowed.includes(baseline[def.key]) ? baseline[def.key] : def.defaultValue;
      out[def.key] = allowed.includes(coerced) ? coerced : fallback;
    } else if (def.type === 'boolean') {
      const fallback = typeof baseline[def.key] === 'boolean' ? baseline[def.key] : def.defaultValue;
      out[def.key] = typeof raw === 'boolean' ? raw : fallback;
    }
  }

  out.steeringOutside = Math.max(Number((out.steeringDeadzone + 0.05).toFixed(2)), out.steeringOutside);
  out.pedalOutside = Math.max(Number((out.pedalDeadzone + 0.05).toFixed(2)), out.pedalOutside);

  return out;
}

export function formatControlSettingValue(defOrKey, rawValue) {
  const def = typeof defOrKey === 'string' ? CONTROL_SETTING_SCHEMA[defOrKey] : defOrKey;
  if (!def) return String(rawValue ?? '');
  if (def.type === 'range') {
    const val = clampFinite(rawValue, def.defaultValue, def.min, def.max);
    const scaled = val * (def.uiScale || 1);
    const text = def.decimals ? scaled.toFixed(def.decimals) : String(Math.round(scaled));
    return `${text}${def.unit || ''}`;
  }
  if (def.type === 'select') {
    const matched = def.options.find(opt => String(opt.id) === String(rawValue));
    return matched ? matched.label : String(rawValue ?? '');
  }
  return rawValue ? 'Bật' : 'Tắt';
}
