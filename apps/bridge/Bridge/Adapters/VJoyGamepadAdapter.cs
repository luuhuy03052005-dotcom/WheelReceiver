using System;
using System.Diagnostics;
using System.Threading;
using LanRacingWheel.Bridge.Protocol;
using CoreDX.vJoy.Wrapper;

namespace LanRacingWheel.Bridge.Adapters
{
    public sealed class VJoyGamepadAdapter : IGamepadAdapter
    {
        private const double AtomicKeepaliveMs = 250.0;

        private readonly object _reportLock = new();
        private VJoyControllerManager? _manager;
        private IVJoyController? _controller;
        private IAtomicVJoyController? _atomic;
        private Timer? _keepaliveTimer;
        private bool _disposed;
        private long _axisMax = 32767;
        private byte _lastGearMode;
        private readonly bool[] _buttonCache = new bool[129];
        private bool _hasCache;
        private int? _lastX, _lastY, _lastZ, _lastRx;
        private uint _lastB0, _lastB1, _lastB2, _lastB3;
        private bool _hasAtomicCommitted;
        private long _lastAtomicCommitTs;

        public bool IsConnected => _controller != null && !_controller.HasRelinquished && !_disposed;
        public ControllerState CurrentState { get; private set; } = ControllerState.Neutral;
        public int ButtonCount => (int)(_controller?.ButtonCount ?? 0);

        public VJoyGamepadAdapter(IVJoyController? controller = null)
        {
            _controller = controller;
            _atomic = controller as IAtomicVJoyController;
            if (_controller != null)
            {
                _axisMax = _controller.AxisMaxValue ?? 32767L;
                if (_axisMax <= 0) _axisMax = 32767;
            }
        }

        public void Initialize()
        {
            if (_controller != null) return;

            try
            {
                // Prefer NativeVJoyController which loads the PC's installed vJoyInterface.dll matching the active kernel driver (e.g. v2.2.2.0)
                var native = NativeVJoyController.Acquire(1);
                _controller = native;
                _atomic = native;

                if (_controller.ButtonCount < 70)
                {
                    Console.WriteLine($"[VJoyAdapter] WARNING: vJoy Device 1 has {_controller.ButtonCount}/70 buttons. Configure 70 or more buttons to expose all 64 semantic actions plus primary buttons.");
                }

                _axisMax = _controller.AxisMaxValue ?? 32767L;
                if (_axisMax <= 0) _axisMax = 32767;

                ResetToNeutral();
                // Background keepalive ensures newly launched games or Games Controls menus never read stale Windows HID 50% (32767) defaults while idle/paused.
                _keepaliveTimer = new Timer(OnKeepaliveTick, null, 250, 250);
                Console.WriteLine($"[VJoyAdapter] vJoy Device 1 connected successfully ({_controller.ButtonCount} buttons). Max Axis: " + _axisMax);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[VJoyAdapter] Failed to initialize vJoy: {ex.Message}");
                Dispose();
                throw;
            }
        }

        private void OnKeepaliveTick(object? _)
        {
            lock (_reportLock)
            {
                if (_disposed || _atomic == null || _controller == null || _controller.HasRelinquished || !_hasAtomicCommitted)
                {
                    return;
                }
                if (Stopwatch.GetElapsedTime(_lastAtomicCommitTs).TotalMilliseconds < AtomicKeepaliveMs - 10)
                {
                    return;
                }
                int neutralX = (int)Math.Clamp(Math.Round(32768L * (double)_axisMax / 65535.0), 0, _axisMax);
                _atomic.CommitReport(_lastX ?? neutralX, _lastY ?? 0, _lastZ ?? 0, _lastRx ?? 0, _lastB0, _lastB1, _lastB2, _lastB3);
                _lastAtomicCommitTs = Stopwatch.GetTimestamp();
            }
        }

        public void UpdateState(ControllerState state)
        {
            lock (_reportLock)
            {
                if (_controller == null || _disposed || _controller.HasRelinquished) return;

                // When transmission mode changes between active modes, release old buttons so held inputs do not morph
                bool modeChanged = _lastGearMode != state.GearMode;
                if (modeChanged)
                {
                    if (_lastGearMode != 0 && _atomic == null) ReleaseAllButtons();
                    _lastGearMode = state.GearMode;
                }

                CurrentState = state;

                // Map Steering to Axis X with symmetric rounding (eliminates center truncation bias)
                long steeringNorm = (long)state.Steering + 32768L; // 0 to 65535
                int vJoyX = (int)Math.Clamp(Math.Round(steeringNorm * (double)_axisMax / 65535.0), 0, _axisMax);

                // Throttle (Y Axis), Brake (Z Axis), Clutch (Rx Axis)
                int vJoyY = (int)Math.Clamp(Math.Round((long)state.Throttle * (double)_axisMax / 255.0), 0, _axisMax);
                int vJoyZ = (int)Math.Clamp(Math.Round((long)state.Brake * (double)_axisMax / 255.0), 0, _axisMax);
                int vJoyRx = (int)Math.Clamp(Math.Round((long)state.Clutch * (double)_axisMax / 255.0), 0, _axisMax);

                ushort buttons = state.Buttons;
                bool park = (buttons & 0x0001) != 0 || (state.ExtendedButtons & (1UL << 7)) != 0;
                bool rev = (buttons & 0x0002) != 0 || (state.ExtendedButtons & (1UL << 6)) != 0;
                bool neutral = (buttons & 0x0004) != 0 || (state.ExtendedButtons & (1UL << 9)) != 0;
                bool drive = (buttons & 0x0008) != 0 || (state.ExtendedButtons & (1UL << 8)) != 0;
                bool handbrake = (buttons & 0x1000) != 0 || (state.ExtendedButtons & (1UL << 34)) != 0;
                bool camera = (buttons & 0x0200) != 0 || (state.ExtendedButtons & (1UL << 58)) != 0;
                bool shiftUp = (buttons & 0x2000) != 0;
                bool shiftDown = (buttons & 0x4000) != 0;
                bool nitro = (buttons & 0x8000) != 0;
                bool clutchBtn = (buttons & 0x0100) != 0;

                if (_atomic != null)
                {
                    uint b0 = 0, b1 = 0, b2 = 0, b3 = 0;
                    int maxBtns = _controller.ButtonCount;

                    void SetBit(uint buttonId, bool pressed)
                    {
                        if (!pressed || buttonId < 1 || buttonId > maxBtns || buttonId > 128) return;
                        uint idx = buttonId - 1;
                        if (idx < 32) b0 |= (1u << (int)idx);
                        else if (idx < 64) b1 |= (1u << (int)(idx - 32));
                        else if (idx < 96) b2 |= (1u << (int)(idx - 64));
                        else b3 |= (1u << (int)(idx - 96));
                    }

                    if (maxBtns >= 16)
                    {
                        for (int i = 0; i < 10; i++)
                        {
                            bool pressed = (state.ExtendedButtons & (1UL << i)) != 0;
                            if (i == 6) pressed = rev;
                            else if (i == 7) pressed = park;
                            else if (i == 8) pressed = drive;
                            else if (i == 9) pressed = neutral;
                            SetBit((uint)(i + 1), pressed);
                        }

                        SetBit(11, handbrake);
                        SetBit(12, shiftUp);
                        SetBit(13, shiftDown);
                        SetBit(14, nitro);
                        SetBit(15, camera);
                        SetBit(16, clutchBtn);

                        for (int i = 10; i < 64; i++)
                        {
                            if (i == 34 || i == 58) continue;
                            SetBit((uint)(i + 7), (state.ExtendedButtons & (1UL << i)) != 0);
                        }
                    }
                    else
                    {
                        if (state.GearMode == 4)
                        {
                            for (int i = 0; i < 6; i++) SetBit((uint)(i + 1), (state.ExtendedButtons & (1UL << i)) != 0);
                            SetBit(7, rev);
                            SetBit(8, handbrake);
                        }
                        else if (state.GearMode == 1)
                        {
                            SetBit(1, handbrake);
                            SetBit(2, camera);
                            SetBit(3, nitro);
                            SetBit(5, park);
                            SetBit(6, rev);
                            SetBit(7, neutral);
                            SetBit(8, drive);
                        }
                        else
                        {
                            SetBit(1, handbrake);
                            SetBit(2, shiftUp);
                            SetBit(3, shiftDown);
                            SetBit(4, nitro);
                            SetBit(5, camera);
                            SetBit(6, state.GearMode == 3 && clutchBtn);
                        }
                    }

                    bool changed = !_hasAtomicCommitted ||
                        _lastX != vJoyX || _lastY != vJoyY || _lastZ != vJoyZ || _lastRx != vJoyRx ||
                        _lastB0 != b0 || _lastB1 != b1 || _lastB2 != b2 || _lastB3 != b3;

                    bool keepaliveDue = _hasAtomicCommitted &&
                        Stopwatch.GetElapsedTime(_lastAtomicCommitTs).TotalMilliseconds >= AtomicKeepaliveMs;

                    if (changed || keepaliveDue)
                    {
                        _atomic.CommitReport(vJoyX, vJoyY, vJoyZ, vJoyRx, b0, b1, b2, b3);
                        _lastX = vJoyX;
                        _lastY = vJoyY;
                        _lastZ = vJoyZ;
                        _lastRx = vJoyRx;
                        _lastB0 = b0;
                        _lastB1 = b1;
                        _lastB2 = b2;
                        _lastB3 = b3;
                        _hasAtomicCommitted = true;
                        _lastAtomicCommitTs = Stopwatch.GetTimestamp();
                    }
                    return;
                }

                // Legacy / test IVJoyController path (delta-throttled per axis and button)
                if (_controller.HasAxisX && _lastX != vJoyX) { _controller.SetAxisX(vJoyX); _lastX = vJoyX; }
                if (_controller.HasAxisY && _lastY != vJoyY) { _controller.SetAxisY(vJoyY); _lastY = vJoyY; }
                if (_controller.HasAxisZ && _lastZ != vJoyZ) { _controller.SetAxisZ(vJoyZ); _lastZ = vJoyZ; }
                if (_controller.HasAxisRx && _lastRx != vJoyRx) { _controller.SetAxisRx(vJoyRx); _lastRx = vJoyRx; }

                if (_controller.ButtonCount >= 16)
                {
                    // Buttons 1-10: Transmission gears
                    for (int i = 0; i < 10; i++)
                    {
                        bool pressed = (state.ExtendedButtons & (1UL << i)) != 0;
                        if (i == 6) pressed = rev;
                        else if (i == 7) pressed = park;
                        else if (i == 8) pressed = drive;
                        else if (i == 9) pressed = neutral;

                        UpdateButton((uint)(i + 1), pressed);
                    }

                    // Buttons 11-16: Canonical primary buttons
                    UpdateButton(11, handbrake); // Canonical Button 11 for Handbrake / parkingBrake
                    UpdateButton(12, shiftUp);   // Shift Up
                    UpdateButton(13, shiftDown); // Shift Down
                    UpdateButton(14, nitro);     // Nitro
                    UpdateButton(15, camera);    // Canonical Button 15 for Camera / cameraPrimary
                    UpdateButton(16, clutchBtn); // Clutch

                    // Buttons 17-70: Auxiliary actions (excluding index 34 and index 58)
                    for (int i = 10; i < 64; i++)
                    {
                        if (i == 34 || i == 58) continue; // Handled canonically on buttons 11 and 15
                        uint buttonId = (uint)(i + 7);
                        bool pressed = (state.ExtendedButtons & (1UL << i)) != 0;
                        UpdateButton(buttonId, pressed);
                    }
                }
                else
                {
                    // Compact mode for standard 8-button vJoy devices (no colliding OR between nitro and camera)
                    if (state.GearMode == 4) // Mode H
                    {
                        for (int i = 0; i < 6; i++) UpdateButton((uint)(i + 1), (state.ExtendedButtons & (1UL << i)) != 0);
                        UpdateButton(7, rev);
                        UpdateButton(8, handbrake);
                    }
                    else if (state.GearMode == 1) // Mode AT
                    {
                        UpdateButton(1, handbrake);
                        UpdateButton(2, camera);
                        UpdateButton(3, nitro);
                        UpdateButton(4, false); // Reserved
                        UpdateButton(5, park);
                        UpdateButton(6, rev);
                        UpdateButton(7, neutral);
                        UpdateButton(8, drive);
                    }
                    else // Mode MT / MTC
                    {
                        UpdateButton(1, handbrake);
                        UpdateButton(2, shiftUp);
                        UpdateButton(3, shiftDown);
                        UpdateButton(4, nitro);
                        UpdateButton(5, camera);
                        UpdateButton(6, state.GearMode == 3 ? clutchBtn : false);
                        UpdateButton(7, false);
                        UpdateButton(8, false);
                    }
                }
                _hasCache = true;
            }
        }

        private void UpdateButton(uint buttonId, bool pressed)
        {
            if (_controller == null) return;
            if (buttonId < 1 || buttonId > _controller.ButtonCount) return;

            if (_hasCache && buttonId < _buttonCache.Length && _buttonCache[buttonId] == pressed)
            {
                return;
            }

            if (pressed)
                _controller.PressButton(buttonId);
            else
                _controller.ReleaseButton(buttonId);

            if (buttonId < _buttonCache.Length)
            {
                _buttonCache[buttonId] = pressed;
            }
        }

        public void ReleaseAllButtons()
        {
            lock (_reportLock)
            {
                if (_controller == null) return;
                if (_atomic != null)
                {
                    int neutralX = (int)Math.Clamp(Math.Round(32768L * (double)_axisMax / 65535.0), 0, _axisMax);
                    _atomic.CommitReport(_lastX ?? neutralX, _lastY ?? 0, _lastZ ?? 0, _lastRx ?? 0, 0, 0, 0, 0);
                    _lastB0 = _lastB1 = _lastB2 = _lastB3 = 0;
                    _hasAtomicCommitted = true;
                    _lastAtomicCommitTs = Stopwatch.GetTimestamp();
                    return;
                }
                for (uint b = 1; b <= _controller.ButtonCount; b++)
                {
                    if (!_hasCache || b >= _buttonCache.Length || _buttonCache[b])
                    {
                        _controller.ReleaseButton(b);
                    }
                    if (b < _buttonCache.Length) _buttonCache[b] = false;
                }
                _hasCache = true;
            }
        }

        public void ResetToNeutral()
        {
            lock (_reportLock)
            {
                if (_controller == null || _disposed) return;
                _lastX = _lastY = _lastZ = _lastRx = null;
                _hasAtomicCommitted = false;
                if (_atomic == null)
                {
                    ReleaseAllButtons();
                }
                UpdateState(ControllerState.Neutral);
            }
        }

        public void Dispose()
        {
            lock (_reportLock)
            {
                if (_disposed) return;
                try { _keepaliveTimer?.Dispose(); } catch { }
                _keepaliveTimer = null;
                ResetToNeutral();
                _disposed = true;

                try
                {
                    if (_controller != null)
                    {
                        if (_manager != null)
                            _manager.RelinquishController(_controller);
                        else
                            _controller.Dispose();
                        _controller = null;
                        _atomic = null;
                    }
                    if (_manager != null)
                    {
                        _manager.Dispose();
                        _manager = null;
                    }
                }
                catch
                {
                    // Suppress cleanup errors
                }
            }
        }
    }
}
