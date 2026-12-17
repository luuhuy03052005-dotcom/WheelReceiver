using System;
using Nefarius.ViGEm.Client;
using Nefarius.ViGEm.Client.Targets;
using Nefarius.ViGEm.Client.Targets.Xbox360;
using LanRacingWheel.Bridge.Protocol;

namespace LanRacingWheel.Bridge.Adapters
{
    public sealed class ViGEmGamepadAdapter : IGamepadAdapter
    {
        private ViGEmClient? _client;
        private IXbox360Controller? _controller;
        private bool _disposed;
        private bool _hasSubmitted;
        private short _lastSteering;
        private byte _lastBrake, _lastThrottle;
        private ushort _lastButtons;
        private ulong _lastExtended;

        public bool IsConnected => _controller != null && !_disposed;
        public ControllerState CurrentState { get; private set; } = ControllerState.Neutral;

        public void Initialize()
        {
            if (_controller != null) return;

            try
            {
                _client = new ViGEmClient();
                _controller = _client.CreateXbox360Controller();
                _controller.Connect();
                _hasSubmitted = false;
                ResetToNeutral();
                Console.WriteLine("[ViGEmAdapter] Virtual Xbox 360 controller connected successfully via ViGEmBus.");
            }
            catch (Exception ex)
            {
                string friendly = TranslateViGEmException(ex);
                Console.WriteLine($"[ViGEmAdapter] Warning: {friendly} ({ex.GetType().Name}: {ex.Message})");
                Dispose();
                throw new InvalidOperationException(friendly, ex);
            }
        }

        private static string TranslateViGEmException(Exception ex)
        {
            return ex.GetType().Name switch
            {
                "VigemBusNotFoundException" => "Chưa cài đặt hoặc chưa bật Driver tay cầm Xbox (ViGEmBus) trên máy tính. Hãy mở tab Driver & Hệ thống trên PC để cài đặt.",
                "VigemBusAccessFailedException" => "Không truy cập được Driver ViGEmBus trên máy tính. Hãy khởi động lại ứng dụng PC bằng quyền Quản trị viên.",
                "VigemBusVersionMismatchException" => "Driver ViGEmBus trên máy tính không tương thích phiên bản. Hãy cài đặt lại trong tab Driver & Hệ thống.",
                "VigemNoFreeSlotException" => "Windows đã đầy cổng tay cầm Xbox ảo. Hãy ngắt bớt tay cầm ảo khác.",
                _ when ex.Message.Contains("The operation completed successfully", StringComparison.OrdinalIgnoreCase)
                    => "Driver tay cầm Xbox (ViGEmBus) chưa sẵn sàng trên máy tính. Hãy mở tab Driver & Hệ thống trên PC để cài đặt.",
                _ => $"Lỗi Driver tay cầm Xbox (ViGEmBus): {ex.Message}"
            };
        }

        public void UpdateState(ControllerState state)
        {
            if (_controller == null || _disposed) return;

            CurrentState = state;

            if (_hasSubmitted &&
                _lastSteering == state.Steering &&
                _lastBrake == state.Brake &&
                _lastThrottle == state.Throttle &&
                _lastButtons == state.Buttons &&
                _lastExtended == state.ExtendedButtons)
            {
                return;
            }

            _lastSteering = state.Steering;
            _lastBrake = state.Brake;
            _lastThrottle = state.Throttle;
            _lastButtons = state.Buttons;
            _lastExtended = state.ExtendedButtons;
            _hasSubmitted = true;

            // Map Steering to LeftThumbX (int16: -32768 to 32767)
            _controller.SetAxisValue(Xbox360Axis.LeftThumbX, state.Steering);
            _controller.SetAxisValue(Xbox360Axis.LeftThumbY, 0);

            // Look Left / Right / Back on RightThumb stick (extended bits 59=lookBack, 60=lookLeft, 61=lookRight)
            bool lookLeft = (state.ExtendedButtons & (1UL << 60)) != 0;
            bool lookRight = (state.ExtendedButtons & (1UL << 61)) != 0;
            bool lookBack = (state.ExtendedButtons & (1UL << 59)) != 0;
            short rightX = (lookLeft == lookRight) ? (short)0 : (lookLeft ? short.MinValue : short.MaxValue);
            short rightY = lookBack ? short.MinValue : (short)0;
            _controller.SetAxisValue(Xbox360Axis.RightThumbX, rightX);
            _controller.SetAxisValue(Xbox360Axis.RightThumbY, rightY);

            // Map Brake to LeftTrigger (uint8: 0 to 255)
            _controller.SetSliderValue(Xbox360Slider.LeftTrigger, state.Brake);

            // Map Throttle to RightTrigger (uint8: 0 to 255)
            _controller.SetSliderValue(Xbox360Slider.RightTrigger, state.Throttle);

            // Map Buttons (primary Xbox 360 bitmask + un-bound Xbox native extended bits)
            ushort buttons = state.Buttons;
            bool startBtn = (buttons & 0x0010) != 0 || (state.ExtendedButtons & (1UL << 62)) != 0; // pause
            bool backBtn = (buttons & 0x0020) != 0 || (state.ExtendedButtons & (1UL << 63)) != 0;  // resetVehicle
            bool l3Btn = (buttons & 0x0040) != 0 || (state.ExtendedButtons & (1UL << 25)) != 0;    // horn -> L3
            bool r3Btn = (buttons & 0x0080) != 0;

            _controller.SetButtonState(Xbox360Button.A, (buttons & 0x1000) != 0);
            _controller.SetButtonState(Xbox360Button.B, (buttons & 0x2000) != 0);
            _controller.SetButtonState(Xbox360Button.X, (buttons & 0x4000) != 0);
            _controller.SetButtonState(Xbox360Button.Y, (buttons & 0x8000) != 0);
            _controller.SetButtonState(Xbox360Button.LeftShoulder, (buttons & 0x0100) != 0);
            _controller.SetButtonState(Xbox360Button.RightShoulder, (buttons & 0x0200) != 0);
            _controller.SetButtonState(Xbox360Button.Start, startBtn);
            _controller.SetButtonState(Xbox360Button.Back, backBtn);
            _controller.SetButtonState(Xbox360Button.LeftThumb, l3Btn);
            _controller.SetButtonState(Xbox360Button.RightThumb, r3Btn);

            // DPad buttons for menu / utility / AT gear selection
            _controller.SetButtonState(Xbox360Button.Up, (buttons & 0x0001) != 0);
            _controller.SetButtonState(Xbox360Button.Down, (buttons & 0x0002) != 0);
            _controller.SetButtonState(Xbox360Button.Left, (buttons & 0x0004) != 0);
            _controller.SetButtonState(Xbox360Button.Right, (buttons & 0x0008) != 0);

            _controller.SubmitReport();
        }

        public void ResetToNeutral()
        {
            _hasSubmitted = false;
            UpdateState(ControllerState.Neutral);
        }

        public void Dispose()
        {
            if (_disposed) return;
            ResetToNeutral();
            _disposed = true;

            try
            {
                if (_controller != null)
                {
                    ResetToNeutral();
                    _controller.Disconnect();
                    _controller = null;
                }
                _client?.Dispose();
                _client = null;
            }
            catch
            {
                // Suppress cleanup errors
            }
        }
    }
}
